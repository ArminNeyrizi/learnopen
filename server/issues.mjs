import {requireThat,textValue} from './errors.mjs';
import {isReviewer,normalize} from './catalog.mjs';
import {transaction} from './runtime.mjs';
const all=(db,q,...a)=>db.prepare(q).all(...a),one=(db,q,...a)=>db.prepare(q).get(...a),run=(db,q,...a)=>db.prepare(q).run(...a);
export const issueActions=['issue-create','issue-comment','issue-state','issue-assign'];
export const issueLabels=['scientific','answer','diagram','content','bug','feature','other'];
const states=['open','in-progress','resolved','closed'];
const columns='i.id,i.author_id,i.revision_id,i.assignee_id,i.title,i.body,i.label,i.status,i.created_at,u.name AS author,a.name AS assignee,r.title AS entry_title,r.entry_id';
const join=' FROM knowledge_issues i JOIN users u ON u.id=i.author_id LEFT JOIN users a ON a.id=i.assignee_id LEFT JOIN revisions r ON r.id=i.revision_id';
async function item(db,id,user){
 requireThat(Number.isSafeInteger(id)&&id>0,'missing',404);
 const row=await one(db,'SELECT '+columns+join+" WHERE i.id=? AND (i.status<>'hidden' OR ?=1)",id,isReviewer(user?.role)?1:0);requireThat(row,'missing',404);return row;
}
const event=(db,id,actor,action,note='')=>run(db,'INSERT INTO knowledge_issue_events(issue_id,actor_id,action,note) VALUES(?,?,?,?)',id,actor,action,note);
export async function issueWrite(db,user,action,id,data){
 requireThat(user,'signin',401);
 return transaction(db,async()=>{
  if(action==='issue-create'){
   const title=textValue(data.title,160),body=textValue(data.body,6000),label=textValue(data.label,20);
   requireThat(issueLabels.includes(label),'invalid_fields');
   requireThat(data.public==='yes'||data.public===true,'invalid_fields');
   let revision=null;
   if(data.entryId){const eid=Number(data.entryId);requireThat(Number.isSafeInteger(eid)&&eid>0,'invalid_fields');const r=await one(db,"SELECT r.id FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.id=? AND r.status='approved'",eid);requireThat(r,'missing',404);revision=r.id;}
   const open=await one(db,"SELECT count(*) AS n FROM knowledge_issues WHERE author_id=? AND status IN('open','in-progress')",user.id);requireThat(Number(open.n)<30,'rate_limit',429);
   const row=await one(db,'INSERT INTO knowledge_issues(author_id,revision_id,title,body,label) VALUES(?,?,?,?,?) RETURNING id',user.id,revision,title,body,label);
   await event(db,row.id,user.id,'opened');return {id:row.id};
  }
  const row=await item(db,id,user);
  const staff=isReviewer(user.role),owner=user.id===row.author_id;
  if(action==='issue-comment'){
   requireThat(['open','in-progress'].includes(row.status),'conflict',409);
   const count=await one(db,'SELECT count(*) AS n FROM knowledge_issue_comments WHERE issue_id=?',id);requireThat(Number(count.n)<150,'rate_limit',429);
   await run(db,'INSERT INTO knowledge_issue_comments(issue_id,author_id,body) VALUES(?,?,?)',id,user.id,textValue(data.body,4000));return {ok:true};
  }
  if(action==='issue-state'){
   const status=textValue(data.status,20),note=textValue(data.note,1000,false);
   requireThat(staff?[...states,'hidden'].includes(status):owner&&((status==='closed'&&['open','in-progress'].includes(row.status))||(status==='open'&&row.status==='closed')),'forbidden',403);
   requireThat(row.status!==status,'conflict',409);
   if(status==='resolved'||status==='hidden')requireThat(note.length>0,'invalid_fields');
   await run(db,'UPDATE knowledge_issues SET status=? WHERE id=?',status,id);await event(db,id,user.id,status,note);return {ok:true};
  }
  if(action==='issue-assign'){
   requireThat(staff&&row.status!=='hidden'&&['open','in-progress'].includes(row.status),'forbidden',403);
   const self=data.self===true;requireThat(typeof data.self==='boolean','invalid_fields');
   await run(db,'UPDATE knowledge_issues SET assignee_id=? WHERE id=?',self?user.id:null,id);
   await event(db,id,user.id,self?'assigned':'unassigned');return {ok:true};
  }
  requireThat(false,'missing',404);
 });
}
export async function issuePage(db,view,path,query,user){
 const staff=isReviewer(user?.role);
 if(view==='issue'){
   const issue=await item(db,Number(path[1]),user),comments=await all(db,'SELECT c.id,c.body,c.created_at,c.author_id,u.name AS author FROM knowledge_issue_comments c JOIN users u ON u.id=c.author_id WHERE c.issue_id=? ORDER BY c.id LIMIT 150',issue.id);
   const events=await all(db,'SELECT e.id,e.action,e.note,e.created_at,e.actor_id,u.name AS actor FROM knowledge_issue_events e JOIN users u ON u.id=e.actor_id WHERE e.issue_id=? ORDER BY e.id DESC LIMIT 150',issue.id);
   return {view,issues:{issue,comments,events,staff,owner:user?.id===issue.author_id}};
 }
 const status=[...states,'all',...(staff?['hidden']:[])].includes(query.status)?query.status:'open';
 const label=issueLabels.includes(query.label)?query.label:'',q=normalize(query.q).slice(0,120),page=Math.max(1,Math.min(10000,parseInt(query.page,10)||1));
 const where=[],args=[];
 if(status==='all')where.push("i.status<>'hidden'");else if(status==='open')where.push("i.status IN('open','in-progress')");else {where.push('i.status=?');args.push(status);}
 if(label){where.push('i.label=?');args.push(label);}
 if(q){where.push("instr(search_text(i.title||' '||i.body),?)>0");args.push(q);}
 let linked=null;
 if(query.entry&&/^\d+$/.test(query.entry)){const eid=Number(query.entry);if(Number.isSafeInteger(eid)&&eid>0){where.push('r.entry_id=?');args.push(eid);linked=await one(db,"SELECT e.id,r.title FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.id=? AND r.status='approved'",eid)||null;}}
 const base=join+' WHERE '+where.join(' AND ');
 const total=Number((await one(db,'SELECT count(*) AS n'+base,...args)).n);
 const items=await all(db,'SELECT '+columns+base+' ORDER BY i.id DESC LIMIT 18 OFFSET ?',...args,(page-1)*18);
 return {view,issues:{items,status,label,linked,page,total,staff}};
}
