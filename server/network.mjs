import {requireThat} from './errors.mjs';
import {transaction} from './runtime.mjs';
import {isReviewer} from './catalog.mjs';
import {one,all,run,validId,intId,now,field,instant,classAccess,blocked} from './classroom.mjs';
import {marketplaceActions,projectAction,opportunityInput,saveOpportunitySpec,enrichOpportunities,opportunityDetail,catalogChoices,marketExamples} from './career-market.mjs';
export const networkViews=['forums','discussion','opportunities','projects','opportunity','network-reports'];
export const networkActions=['network-post','network-reply','network-vote','network-accept','network-hide','network-lock','opportunity-create','opportunity-close','network-report','network-review',...marketplaceActions];
export const categories=['general','math','physics','computing','statistics','electrical','career'];
export const opportunityKinds=['job','internship','research','scholarship','project'];
const reasons=['spam','abuse','incorrect','copyright','fraud','other'];
const memberId=u=>u?.id||0;
async function postAccess(db,id,user,write=false){
  requireThat(validId(id),'missing',404);
  const p=await one(db,"SELECT p.*,u.name AS author FROM discussion_posts p JOIN users u ON u.id=p.author_id WHERE p.id=? AND p.status<>'hidden'",id);
  requireThat(p,'missing',404);
  if(p.classroom_id)await classAccess(db,p.classroom_id,user,false,write);
  if(write)requireThat(user&&p.status==='visible'&&!(await blocked(db,user.id,p.author_id)),'forbidden',403);
  else if(user)requireThat(!(await blocked(db,user.id,p.author_id))||p.author_id===user.id,'missing',404);
  return p;
}
async function opportunity(db,id,user){
  const row=await one(db,"SELECT o.*,u.name AS author FROM opportunities o JOIN users u ON u.id=o.author_id WHERE o.id=? AND o.status<>'hidden'",id);
  requireThat(row&&(!user||!(await blocked(db,user.id,row.author_id))),'missing',404);
  return row;
}
async function moderator(db,user,classId){
  if(classId){await classAccess(db,classId,user,true);return;}
  requireThat(isReviewer(user?.role),'forbidden',403);
}
const insert=(db,sql,...params)=>one(db,sql+' RETURNING id',...params);
export async function networkWrite(db,user,action,id,data){
  requireThat(user&&validId(user.id),'signin',401);
  return transaction(db,async()=>{
    if(marketplaceActions.includes(action))return projectAction(db,user,action,id,data);
    if(action==='network-post'){
      const classId=data.classId?intId(data.classId):null;
      const kind=field(data,'kind',20),category=classId?'classroom':field(data,'category',20);
      requireThat(['question','discussion','resource','announcement'].includes(kind),'invalid_fields');
      if(classId)await classAccess(db,classId,user,kind==='announcement',true);
      else requireThat(categories.includes(category)&&kind!=='announcement','invalid_fields');
      const entry=data.entryId?intId(data.entryId):null;
      if(entry)requireThat(await one(db,"SELECT e.id FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.id=? AND r.status='approved'",entry),'missing',404);
      const p=await insert(db,'INSERT INTO discussion_posts(classroom_id,author_id,category,kind,title,body,entry_id) VALUES(?,?,?,?,?,?,?)',classId,user.id,category,kind,field(data,'title',180),field(data,'body',12000),entry);
      return {id:p.id};
    }
    if(action==='network-reply'){
      const p=await postAccess(db,id,user,true);
      const parent=data.parentId?intId(data.parentId):null;
      if(parent){
        const r=await one(db,"SELECT id,parent_id,author_id FROM discussion_replies WHERE id=? AND post_id=? AND status='visible'",parent,p.id);
        requireThat(r&&!r.parent_id&&!(await blocked(db,user.id,r.author_id)),'forbidden',403);
      }
      const n=await one(db,'SELECT count(*) AS n FROM discussion_replies WHERE post_id=?',id);
      requireThat(Number(n.n)<300,'conflict',409);
      const r=await insert(db,'INSERT INTO discussion_replies(post_id,author_id,parent_id,body) VALUES(?,?,?,?)',id,user.id,parent,field(data,'body',8000));
      return {id:r.id};
    }
    if(action==='network-vote'){
      const p=await postAccess(db,id,user,true);
      requireThat(p.author_id!==user.id,'forbidden',403);
      const value=Number(data.value);requireThat([-1,0,1].includes(value),'invalid_fields');
      if(value===0)await run(db,'DELETE FROM discussion_votes WHERE post_id=? AND user_id=?',id,user.id);
      else await run(db,'INSERT INTO discussion_votes(post_id,user_id,value) VALUES(?,?,?) ON CONFLICT(post_id,user_id) DO UPDATE SET value=excluded.value',id,user.id,value);
      return {ok:true};
    }
    if(action==='network-accept'){
      const p=await postAccess(db,id,user,true);
      requireThat(p.author_id===user.id&&p.kind==='question','forbidden',403);
      const reply=data.replyId?intId(data.replyId):null;
      if(reply){const r=await one(db,"SELECT author_id FROM discussion_replies WHERE id=? AND post_id=? AND status='visible'",reply,id);requireThat(r&&!(await blocked(db,user.id,r.author_id)),'missing',404);}
      await run(db,'UPDATE discussion_posts SET accepted_reply_id=? WHERE id=?',reply,id);return {ok:true};
    }
    if(action==='network-lock'){
      const p=await postAccess(db,id,user);await moderator(db,user,p.classroom_id);
      await run(db,"UPDATE discussion_posts SET status=? WHERE id=?",data.unlock===true?'visible':'locked',id);return {ok:true};
    }
    if(action==='network-hide'){
      const kind=field(data,'targetType',20);
      if(kind==='post'){
        const p=await postAccess(db,id,user);
        if(p.author_id!==user.id)await moderator(db,user,p.classroom_id);
        await run(db,"UPDATE discussion_posts SET status='hidden' WHERE id=?",id);
        return {classId:p.classroom_id};
      }
      requireThat(kind==='reply','invalid_fields');
      const r=await one(db,"SELECT post_id,author_id FROM discussion_replies WHERE id=? AND status='visible'",id);
      requireThat(r,'missing',404);
      const p=await postAccess(db,r.post_id,user);
      if(r.author_id!==user.id)await moderator(db,user,p.classroom_id);
      await run(db,"UPDATE discussion_replies SET status='hidden' WHERE id=?",id);
      await run(db,'UPDATE discussion_posts SET accepted_reply_id=NULL WHERE id=? AND accepted_reply_id=?',p.id,id);
      return {ok:true};
    }
    if(action==='opportunity-create'){
      const kind=field(data,'kind',20);requireThat(opportunityKinds.includes(kind),'invalid_fields');
      const spec=opportunityInput(data,kind,db.catalog);
      const expires=instant(data.expiresAt);requireThat(expires>now()&&new Date(expires)-Date.now()<=180*86400000,'invalid_fields');
      const url=field(data,'applyUrl',500,false);
      if(url){
        let u;try{u=new URL(url)}catch{}
        requireThat(u&&u.protocol==='https:'&&!u.username&&!u.password&&u.hostname.includes('.')&&u.hostname!=='localhost','invalid_fields');
      }
      const n=await one(db,"SELECT count(*) AS n FROM opportunities WHERE author_id=? AND status='open' AND expires_at>?",user.id,now());requireThat(Number(n.n)<15,'rate_limit',429);
      const p=await insert(db,'INSERT INTO opportunities(author_id,kind,title,organization,location,description,skills,apply_url,expires_at) VALUES(?,?,?,?,?,?,?,?,?)',user.id,kind,field(data,'title',160),field(data,'organization',120),field(data,'location',120),field(data,'description',10000),field(data,'skills',500,false),url,expires);
      await saveOpportunitySpec(db,p.id,spec);
      return {id:p.id};
    }
    if(action==='opportunity-close'){
      const row=await opportunity(db,id,user);requireThat(row.author_id===user.id,'forbidden',403);
      await run(db,"UPDATE opportunities SET status='closed' WHERE id=?",id);
      await run(db,"UPDATE project_proposals SET status='declined' WHERE opportunity_id=? AND status='pending'",id);
      return {ok:true};
    }
    if(action==='network-report'){
      const type=field(data,'targetType',20),reason=field(data,'reason',20);requireThat(reasons.includes(reason),'invalid_fields');
      let classId=null;
      if(type==='post'){const p=await postAccess(db,id,user);classId=p.classroom_id;requireThat(p.author_id!==user.id,'forbidden',403);}
      else if(type==='reply'){const r=await one(db,"SELECT post_id,author_id FROM discussion_replies WHERE id=? AND status='visible'",id);requireThat(r&&r.author_id!==user.id,'missing',404);const p=await postAccess(db,r.post_id,user);classId=p.classroom_id;}
      else if(type==='opportunity'){const p=await opportunity(db,id,user);requireThat(p.author_id!==user.id,'forbidden',403);}
      else requireThat(false,'invalid_fields');
      await run(db,'INSERT INTO network_reports(reporter_id,target_type,target_id,classroom_id,reason) VALUES(?,?,?,?,?) ON CONFLICT(reporter_id,target_type,target_id) DO NOTHING',user.id,type,id,classId,reason);return {ok:true};
    }
    if(action==='network-review'){
      const r=await one(db,"SELECT * FROM network_reports WHERE id=? AND status='pending'",id);requireThat(r,'missing',404);
      await moderator(db,user,r.classroom_id);
      const decision=field(data,'decision',20);requireThat(['dismissed','removed'].includes(decision),'invalid_fields');
      if(decision==='removed'){
        if(r.target_type==='post')await run(db,"UPDATE discussion_posts SET status='hidden' WHERE id=?",r.target_id);
        else if(r.target_type==='reply'){
          await run(db,"UPDATE discussion_replies SET status='hidden' WHERE id=?",r.target_id);
          await run(db,'UPDATE discussion_posts SET accepted_reply_id=NULL WHERE accepted_reply_id=?',r.target_id);
        }else await run(db,"UPDATE opportunities SET status='hidden' WHERE id=?",r.target_id);
      }
      await run(db,"UPDATE network_reports SET status=? WHERE id=?",decision,id);return {ok:true};
    }
    requireThat(false,'missing',404);
  });
}
const nonblocked=" AND NOT EXISTS(SELECT 1 FROM member_blocks b WHERE (b.user_id=? AND b.target_id=p.author_id) OR (b.target_id=? AND b.user_id=p.author_id))";
const postColumns="p.id,p.classroom_id,p.author_id,u.name AS author,p.category,p.kind,p.title,p.body,p.entry_id,p.status,p.accepted_reply_id,p.created_at,COALESCE((SELECT SUM(v.value) FROM discussion_votes v WHERE v.post_id=p.id),0) AS votes,COALESCE((SELECT value FROM discussion_votes v WHERE v.post_id=p.id AND v.user_id=?),0) AS mine,(SELECT count(*) FROM discussion_replies r WHERE r.post_id=p.id AND r.status='visible') AS replies";
export async function posts(db,user,query,classId=null){
  const uid=memberId(user);
  let where=classId?'p.classroom_id=?':'p.classroom_id IS NULL';
  const args=[uid,...(classId?[classId]:[]),uid,uid];
  where+=" AND p.status<>'hidden'"+nonblocked;
  if(!classId&&categories.includes(query.category)){where+=' AND p.category=?';args.push(query.category);}
  if(!classId&&validId(Number(query.entry))){where+=' AND p.entry_id=?';args.push(Number(query.entry));}
  if(query.sort==='unanswered')where+=" AND p.kind='question' AND NOT EXISTS(SELECT 1 FROM discussion_replies r WHERE r.post_id=p.id AND r.status='visible')";
  const order=query.sort==='top'?'votes DESC,p.id DESC':'p.id DESC';
  const page=Math.min(10000,Math.max(1,parseInt(query.page,10)||1));
  return all(db,"SELECT "+postColumns+" FROM discussion_posts p JOIN users u ON u.id=p.author_id WHERE "+where+" ORDER BY "+order+" LIMIT 30 OFFSET ?",...args,(page-1)*30);
}
async function reports(db,user,classId=null){
  await moderator(db,user,classId);
  return all(db,"SELECT r.id,r.target_type,r.target_id,r.reason,r.created_at,CASE r.target_type WHEN 'post' THEN (SELECT title FROM discussion_posts WHERE id=r.target_id) WHEN 'reply' THEN (SELECT body FROM discussion_replies WHERE id=r.target_id) ELSE (SELECT title FROM opportunities WHERE id=r.target_id) END AS target FROM network_reports r WHERE r.status='pending' AND "+(classId?'r.classroom_id=?':'r.classroom_id IS NULL')+' ORDER BY r.id LIMIT 100',...(classId?[classId]:[]));
}
export async function classDiscussion(db,id,user,query){
  return transaction(db,async()=>{
    const c=await classAccess(db,id,user);
    return {posts:await posts(db,user,query,id),reports:c.role!=='student'?await reports(db,user,id):[]};
  });
}
export async function networkPage(db,view,path,query,user){
  if(view==='forums')return {view,network:{posts:await posts(db,user,query),category:categories.includes(query.category)?query.category:'',sort:['new','top','unanswered'].includes(query.sort)?query.sort:'new'}};
  if(view==='discussion')return transaction(db,async()=>{
    const id=Number(path[1]),p=await postAccess(db,id,user);
    const uid=memberId(user);
    const post=await one(db,"SELECT "+postColumns+" FROM discussion_posts p JOIN users u ON u.id=p.author_id WHERE p.id=?",uid,id);
    const replies=await all(db,"SELECT r.id,r.author_id,u.name AS author,r.parent_id,r.body,r.created_at FROM discussion_replies r JOIN users u ON u.id=r.author_id WHERE r.post_id=? AND r.status='visible' AND NOT EXISTS(SELECT 1 FROM member_blocks b WHERE (b.user_id=? AND b.target_id=r.author_id) OR (b.target_id=? AND b.user_id=r.author_id)) ORDER BY r.id LIMIT 300",id,uid,uid);
    const c=p.classroom_id?await classAccess(db,p.classroom_id,user):null;
    const mod=c?c.role!=='student':isReviewer(user?.role);
    const entry=p.entry_id?await one(db,"SELECT e.id,r.title FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.id=? AND r.status='approved'",p.entry_id):null;
    return {view,network:{post,replies,moderator:Boolean(mod),entry:entry||null,readOnly:p.status==='locked'||c?.status==='archived',classTitle:c?.title||''}};
  });
  if(view==='opportunity')return transaction(db,async()=>({view,network:await opportunityDetail(db,await opportunity(db,Number(path[1]),user),user)}));
  if(view==='opportunities'||view==='projects'){
    const {getCareer,getSkill,getCompetency}=db.catalog;
    const uid=memberId(user),kind=view==='projects'?'project':opportunityKinds.includes(query.kind)?query.kind:'';
    const own=query.mine==='1'&&user;
    if(query.examples==='1')return {view,network:{kind:view==='projects'?'project':'job',exampleMode:true,examples:marketExamples(query,kind,db.catalog),catalog:catalogChoices(db.catalog),career:query.career||'',skill:query.skill||'',competency:query.competency||''}};
    const condition=own?'o.author_id=? AND o.status<>\'hidden\'':"o.status='open' AND o.expires_at>?";
    const career=getCareer(query.career)?query.career:'';
    const skill=getSkill(query.skill)?query.skill:'';
    const competency=getCompetency(query.competency)?query.competency:'';
    const filter=[...(career?[['career',career]]:[]),...(skill?[['skill',skill]]:[]),...(competency?[['competency',competency]]:[])];
    const reqFilter=filter.map(()=>" AND EXISTS(SELECT 1 FROM opportunity_requirements r WHERE r.opportunity_id=o.id AND r.entity_type=? AND r.entity_slug=?)").join('');
    const args=[own?uid:now(),uid,uid,...(kind?[kind]:[]),...filter.flat()];
    const page=Math.min(10000,Math.max(1,parseInt(query.page,10)||1));
    const items=await all(db,"SELECT o.*,u.name AS author FROM opportunities o JOIN users u ON u.id=o.author_id WHERE "+condition+" AND NOT EXISTS(SELECT 1 FROM member_blocks b WHERE (b.user_id=? AND b.target_id=o.author_id) OR (b.target_id=? AND b.user_id=o.author_id)) "+(kind?'AND o.kind=? ':'')+reqFilter+" ORDER BY o.id DESC LIMIT 30 OFFSET ?",...args,(page-1)*30);
    return {view,network:{opportunities:await enrichOpportunities(db,items),kind,mine:Boolean(own),career,skill,competency,catalog:catalogChoices(db.catalog),template:getCareer(query.template)||null}};
  }
  if(view==='network-reports')return {view,network:{reports:await reports(db,user)}};
  requireThat(false,'missing',404);
}
