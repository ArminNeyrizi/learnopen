import {randomBytes,createHash} from 'node:crypto';
import {requireThat,textValue} from './errors.mjs';
import {transaction} from './runtime.mjs';
import {preferences} from './social.mjs';

export const classViews=['classrooms','classroom','adaptive'];
export const classActions=['class-create','class-join','class-invite','class-member','class-archive','class-material','class-material-remove','class-assignment','class-assignment-close','class-submit','class-grade','class-session','class-session-cancel'];
export const one=(db,sql,...params)=>db.prepare(sql).get(...params);
export const all=(db,sql,...params)=>db.prepare(sql).all(...params);
export const run=(db,sql,...params)=>db.prepare(sql).run(...params);
export const validId=id=>Number.isSafeInteger(id)&&id>0;
export const intId=x=>{const n=Number(x);requireThat(validId(n),'invalid_fields');return n;};
export const now=()=>new Date().toISOString();
export const field=(data,key,max,required=true)=>textValue(data[key],max,required);
export const hash=s=>createHash('sha256').update(s).digest('hex');
export function instant(value){
  requireThat(typeof value==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d)$/.test(value),'invalid_fields');
  const d=new Date(value);requireThat(Number.isFinite(d.getTime()),'invalid_fields');return d.toISOString();
}
export async function classAccess(db,id,user,staff=false,active=false){
  requireThat(user&&validId(user.id),'signin',401);
  requireThat(validId(id),'missing',404);
  const c=await one(db,"SELECT c.*,m.role,u.name AS teacher FROM classrooms c JOIN classroom_members m ON m.classroom_id=c.id AND m.user_id=? AND m.status='active' JOIN users u ON u.id=c.owner_id WHERE c.id=?",user.id,id);
  requireThat(c,'missing',404);
  requireThat(!staff||['teacher','assistant'].includes(c.role),'forbidden',403);
  requireThat(!active||c.status==='active','conflict',409);
  return c;
}
export async function blocked(db,a,b){
  return Boolean(await one(db,'SELECT user_id FROM member_blocks WHERE (user_id=? AND target_id=?) OR (user_id=? AND target_id=?)',a,b,b,a));
}
async function owner(db,id,user,active=true){
  const c=await classAccess(db,id,user,true,active);
  requireThat(c.owner_id===user.id&&c.role==='teacher','forbidden',403);return c;
}
const insert=(db,sql,...params)=>one(db,sql+' RETURNING id',...params);
const maxClasses=50;
/** @param {{bytes:Buffer,filename:string,mime:string}|null} [attachment] */
export async function classWrite(db,user,action,id,data,attachment=null){
  requireThat(user&&validId(user.id),'signin',401);
  return transaction(db,async()=>{
    if(action==='class-create'){
      const title=field(data,'title',120),desc=field(data,'description',2500,false),term=field(data,'term',80,false);
      const n=await one(db,"SELECT count(*) AS n FROM classrooms WHERE owner_id=? AND status='active'",user.id);
      requireThat(Number(n.n)<maxClasses,'rate_limit',429);
      const c=await insert(db,'INSERT INTO classrooms(owner_id,title,description,term) VALUES(?,?,?,?)',user.id,title,desc,term);
      await run(db,"INSERT INTO classroom_members(classroom_id,user_id,role) VALUES(?,?,'teacher')",c.id,user.id);
      return {id:c.id};
    }
    if(action==='class-join'){
      const token=field(data,'code',64).toLowerCase();
      requireThat(/^[a-f0-9]{32}$/.test(token),'invalid_fields');
      const c=await one(db,"SELECT c.id,c.owner_id FROM classroom_invitations i JOIN classrooms c ON c.id=i.classroom_id WHERE i.digest=? AND i.active=1 AND i.expires_at>? AND c.status='active'",hash(token),now());
      requireThat(c,'missing',404);
      const prior=await one(db,'SELECT status,role FROM classroom_members WHERE classroom_id=? AND user_id=?',c.id,user.id);
      if(prior?.status==='active')return {id:c.id};
      requireThat(!prior&&!(await blocked(db,user.id,c.owner_id)),'forbidden',403);
      const n=await one(db,"SELECT count(*) AS n FROM classroom_members WHERE classroom_id=? AND status='active'",c.id);
      requireThat(Number(n.n)<200,'conflict',409);
      await run(db,"INSERT INTO classroom_members(classroom_id,user_id,role) VALUES(?,?,'student')",c.id,user.id);
      return {id:c.id};
    }
    if(action==='class-invite'){
      await owner(db,id,user);
      if(data.revoke===true){await run(db,'UPDATE classroom_invitations SET active=0 WHERE classroom_id=?',id);return {ok:true};}
      const code=randomBytes(16).toString('hex'),expires=new Date(Date.now()+7*86400000).toISOString();
      await run(db,"INSERT INTO classroom_invitations(classroom_id,digest,expires_at,active) VALUES(?,?,?,1) ON CONFLICT(classroom_id) DO UPDATE SET digest=excluded.digest,expires_at=excluded.expires_at,active=1",id,hash(code),expires);
      return {code,expires};
    }
    if(action==='class-member'){
      const c=await classAccess(db,id,user,false,true);
      const target=intId(data.userId);
      const op=field(data,'action',20);
      requireThat(target!==c.owner_id,'forbidden',403);
      if(op==='leave'){requireThat(target===user.id,'forbidden',403);}
      else{await owner(db,id,user);requireThat(['remove','restore','assistant','student'].includes(op),'invalid_fields');}
      const m=await one(db,'SELECT role,status FROM classroom_members WHERE classroom_id=? AND user_id=?',id,target);
      requireThat(m,'missing',404);
      if(op==='remove'||op==='leave')await run(db,"UPDATE classroom_members SET status='removed' WHERE classroom_id=? AND user_id=?",id,target);
      else if(op==='restore'){requireThat(!(await blocked(db,target,c.owner_id)),'forbidden',403);const n=await one(db,"SELECT count(*) AS n FROM classroom_members WHERE classroom_id=? AND status='active'",id);requireThat(Number(n.n)<200,'conflict',409);await run(db,"UPDATE classroom_members SET status='active',role='student' WHERE classroom_id=? AND user_id=?",id,target);}
      else{requireThat(m.status==='active','conflict',409);await run(db,'UPDATE classroom_members SET role=? WHERE classroom_id=? AND user_id=?',op,id,target);}
      return {ok:true};
    }
    if(action==='class-archive'){
      await owner(db,id,user,false);
      const status=data.restore===true?'active':'archived';
      await run(db,'UPDATE classrooms SET status=? WHERE id=?',status,id);
      await run(db,'UPDATE classroom_invitations SET active=0 WHERE classroom_id=?',id);
      return {ok:true};
    }
    if(action==='class-material'){
      await classAccess(db,id,user,true,true);
      const entry=intId(data.entryId),module=field(data,'module',100),note=field(data,'note',1500,false);
      const r=await one(db,"SELECT r.id FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.id=? AND e.kind='article' AND r.status='approved'",entry);
      requireThat(r,'missing',404);
      const n=await one(db,'SELECT COALESCE(MAX(position),-1)+1 AS n FROM class_materials WHERE classroom_id=?',id);
      requireThat(Number(n.n)<1000,'conflict',409);
      await run(db,"INSERT INTO class_materials(classroom_id,revision_id,module,note,position) VALUES(?,?,?,?,?) ON CONFLICT(classroom_id,revision_id) DO NOTHING",id,r.id,module,note,Number(n.n));
      return {ok:true};
    }
    if(action==='class-material-remove'){
      await classAccess(db,id,user,true,true);
      await run(db,'DELETE FROM class_materials WHERE classroom_id=? AND id=?',id,intId(data.materialId));return {ok:true};
    }
    if(action==='class-assignment'){
      await classAccess(db,id,user,true,true);
      const title=field(data,'title',160),body=field(data,'body',18000),due=instant(data.dueAt),max=Number(data.maxPoints);
      requireThat(due>now()&&Number.isInteger(max)&&max>=1&&max<=1000,'invalid_fields');
      const n=await one(db,'SELECT count(*) AS n FROM class_assignments WHERE classroom_id=?',id);requireThat(Number(n.n)<200,'rate_limit',429);
      const a=await insert(db,'INSERT INTO class_assignments(classroom_id,title,body,due_at,max_points) VALUES(?,?,?,?,?)',id,title,body,due,max);
      return {id:a.id};
    }
    if(action==='class-assignment-close'){
      await classAccess(db,id,user,true,true);
      await run(db,"UPDATE class_assignments SET status='closed' WHERE id=? AND classroom_id=?",intId(data.assignmentId),id);
      return {ok:true};
    }
    if(action==='class-submit'){
      const c=await classAccess(db,id,user,false,true);requireThat(c.role==='student','forbidden',403);
      const a=await one(db,"SELECT id,due_at,status FROM class_assignments WHERE id=? AND classroom_id=?",intId(data.assignmentId),id);
      requireThat(a,'missing',404);requireThat(a.status==='published'&&a.due_at>=now(),'conflict',409);
      const body=field(data,'body',18000,false);
      requireThat(body||attachment,'invalid_fields');
      const previous=await one(db,'SELECT score FROM class_submissions WHERE assignment_id=? AND student_id=?',a.id,user.id);
      requireThat(!previous||previous.score===null,'conflict',409);
      requireThat(!attachment||attachment.bytes.length<=2*1024*1024,'too_large',413);
      await run(db,"INSERT INTO class_submissions(assignment_id,student_id,body,file_data,file_name,file_mime,submitted_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(assignment_id,student_id) DO UPDATE SET body=excluded.body,file_data=excluded.file_data,file_name=excluded.file_name,file_mime=excluded.file_mime,submitted_at=excluded.submitted_at",a.id,user.id,body,attachment?attachment.bytes.toString('base64'):'',attachment?.filename||'',attachment?.mime||'',now());
      return {ok:true};
    }
    if(action==='class-grade'){
      await classAccess(db,id,user,true,true);
      const s=await one(db,'SELECT s.id,a.max_points FROM class_submissions s JOIN class_assignments a ON a.id=s.assignment_id WHERE s.id=? AND a.classroom_id=?',intId(data.submissionId),id);
      requireThat(s,'missing',404);
      requireThat(data.score!==''&&data.score!==null&&data.score!==undefined,'invalid_fields');
      const score=Number(data.score),feedback=field(data,'feedback',6000,false);
      requireThat(Number.isFinite(score)&&score>=0&&score<=Number(s.max_points)&&Math.abs(Math.round(score*100)-score*100)<1e-7,'invalid_fields');
      await run(db,'UPDATE class_submissions SET score=?,feedback=?,graded_by=?,graded_at=? WHERE id=?',score,feedback,user.id,now(),s.id);
      await run(db,'INSERT INTO class_grade_events(submission_id,actor_id,score,feedback) VALUES(?,?,?,?)',s.id,user.id,score,feedback);
      return {ok:true};
    }
    if(action==='class-session'){
      await classAccess(db,id,user,true,true);
      const title=field(data,'title',120),start=instant(data.startsAt),end=instant(data.endsAt),url=field(data,'meetUrl',250,false);
      requireThat(start>now()&&end>start&&new Date(end)-new Date(start)<=86400000,'invalid_fields');
      requireThat(!url||/^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/.test(url),'invalid_fields');
      const n=await one(db,'SELECT count(*) AS n FROM class_sessions WHERE classroom_id=?',id);requireThat(Number(n.n)<300,'rate_limit',429);
      await run(db,'INSERT INTO class_sessions(classroom_id,title,starts_at,ends_at,meet_url) VALUES(?,?,?,?,?)',id,title,start,end,url);return {ok:true};
    }
    if(action==='class-session-cancel'){
      await classAccess(db,id,user,true,true);
      await run(db,"UPDATE class_sessions SET status='cancelled' WHERE classroom_id=? AND id=?",id,intId(data.sessionId));return {ok:true};
    }
    requireThat(false,'missing',404);
  });
}
export async function classFile(db,user,id){
  return transaction(db,async()=>{
    requireThat(user,'signin',401);
    const s=await one(db,"SELECT s.student_id,s.file_data,s.file_name,s.file_mime,a.classroom_id FROM class_submissions s JOIN class_assignments a ON a.id=s.assignment_id WHERE s.id=? AND length(s.file_data)>0",id);
    requireThat(s,'missing',404);
    const c=await classAccess(db,s.classroom_id,user);
    requireThat(c.role!=='student'||s.student_id===user.id,'missing',404);
    return {bytes:Buffer.from(s.file_data,'base64'),filename:s.file_name,mime:s.file_mime};
  });
}
export async function classList(db,user){
  return all(db,"SELECT c.id,c.title,c.description,c.term,c.status,m.role,u.name AS teacher,(SELECT count(*) FROM classroom_members a WHERE a.classroom_id=c.id AND a.status='active') AS members FROM classrooms c JOIN classroom_members m ON m.classroom_id=c.id AND m.user_id=? AND m.status='active' JOIN users u ON u.id=c.owner_id ORDER BY c.status,c.id DESC LIMIT 100",user.id);
}
export async function classPage(db,id,user,query){
  return transaction(db,async()=>{
    const c=await classAccess(db,id,user);
    const staff=c.role!=='student',own=c.owner_id===user.id;
    const tab=['overview','materials','assignments','sessions','people','discussion','grades'].includes(query.tab)?query.tab:'overview';
    const materials=await all(db,"SELECT m.id,m.revision_id,m.module,m.note,r.entry_id,r.title,r.summary FROM class_materials m JOIN revisions r ON r.id=m.revision_id AND r.status='approved' WHERE m.classroom_id=? ORDER BY m.position,m.id",id);
    const assignmentId=query.assignment?intId(query.assignment):null;
    const submissionPage=Math.max(1,Math.min(10000,parseInt(query.page,10)||1));
    const assignments=await all(db,"SELECT a.id,a.title,a.due_at,a.max_points,a.status,a.created_at,"+(tab==='assignments'?"a.body":"' ' AS body")+",(SELECT count(*) FROM class_submissions s WHERE s.assignment_id=a.id) AS submission_count FROM class_assignments a WHERE a.classroom_id=? ORDER BY a.due_at,a.id",id);
    if(assignmentId)requireThat(assignments.some(a=>a.id===assignmentId),'missing',404);
    // Counts for individual tasks are not sent to students.
    if(!staff)for(const a of assignments)delete a.submission_count;
    const subSql="SELECT s.id,s.assignment_id,s.student_id,u.name,s.body,s.file_name,s.submitted_at,s.score,s.feedback,s.graded_at FROM class_submissions s JOIN class_assignments a ON a.id=s.assignment_id JOIN users u ON u.id=s.student_id WHERE a.classroom_id=?";
    const submissions=tab!=='assignments'&&tab!=='grades'?[]:staff?(assignmentId?await all(db,subSql+' AND a.id=? ORDER BY u.name,s.id LIMIT 30 OFFSET ?',id,assignmentId,(submissionPage-1)*30):[]):await all(db,subSql+' AND s.student_id=? ORDER BY a.id',id,user.id);
    const sessions=await all(db,'SELECT * FROM class_sessions WHERE classroom_id=? ORDER BY starts_at DESC LIMIT 100',id);
    const members=await all(db,"SELECT m.user_id,m.role,m.status,u.name FROM classroom_members m JOIN users u ON u.id=m.user_id WHERE m.classroom_id=? "+(own?'':"AND m.status='active' ")+"ORDER BY CASE m.role WHEN 'teacher' THEN 0 WHEN 'assistant' THEN 1 ELSE 2 END,u.name LIMIT 250",id);
    const invite=own?await one(db,'SELECT active,expires_at FROM classroom_invitations WHERE classroom_id=?',id):null;
    const q=typeof query.q==='string'?query.q.trim().slice(0,100):'';
    const available=staff&&tab==='materials'?await all(db,"SELECT e.id,r.title,r.course FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.kind='article' AND r.status='approved' "+(q?"AND instr(lower(r.title||' '||r.course),lower(?))>0 ":"")+"ORDER BY r.course,r.title LIMIT 100",...(q?[q]:[])):[];
    return {view:'classroom',classroom:{...c,tab,staff,own,materials,assignments,submissions,sessions,members,invite:invite||null,available,assignmentId,submissionPage}};
  });
}
export async function adaptivePage(db,user){
  const pref=await preferences(db,user.id);
  if(!pref.personalize)return {view:'adaptive',adaptive:{enabled:false,topics:[],suggestions:[],goal:pref.goal}};
  // Explicit first attempts are limited evidence, not mastery estimates.
  const topics=await all(db,"SELECT r.field,r.course,r.topic,count(*) AS attempts,SUM(p.correct) AS correct FROM practice_attempts p JOIN revisions r ON r.id=p.revision_id WHERE p.user_id=? GROUP BY r.field,r.course,r.topic ORDER BY SUM(CASE WHEN p.correct=0 THEN 1 ELSE 0 END) DESC,r.course,r.topic LIMIT 20",user.id);
  const weak=topics.filter(x=>Number(x.correct)<Number(x.attempts)).slice(0,5);
  const suggestions=[];
  const seen=new Set();
  for(const w of weak){
    const cards=await all(db,"SELECT e.id,e.kind,r.title,r.course,r.topic FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND r.field=? AND r.course=? AND r.topic=? AND NOT EXISTS(SELECT 1 FROM content_reactions v WHERE v.user_id=? AND v.revision_id=e.current_id AND v.value=-1) AND (e.kind='article' OR NOT EXISTS(SELECT 1 FROM practice_attempts p WHERE p.user_id=? AND p.entry_id=e.id)) ORDER BY CASE WHEN e.kind='article' THEN 0 ELSE 1 END,e.id LIMIT 4",w.field,w.course,w.topic,user.id,user.id);
    for(const card of cards)if(!seen.has(card.id)){seen.add(card.id);suggestions.push({...card,reason:card.kind==='article'?'review':'practice'});}
  }
  return {view:'adaptive',adaptive:{enabled:true,topics:topics.map(x=>({...x,attempts:Number(x.attempts),correct:Number(x.correct)})),suggestions:suggestions.slice(0,16),goal:pref.goal}};
}
