// Called inside the caller's transaction; first-attempt XP remains immutable.
const one=(db,q,...a)=>db.prepare(q).get(...a),run=(db,q,...a)=>db.prepare(q).run(...a);
export const reviewStamp=(ms=Date.now())=>new Date(ms).toISOString().slice(0,19).replace('T',' ');
export function quizOf(raw){
 try{
  const q=JSON.parse(raw||''),format=q?.format??'single';
  if(!['single','true-false','reading'].includes(format)||!Array.isArray(q.choices)||q.choices.length<2||q.choices.length>4)return null;
  if(!q.choices.every(x=>typeof x==='string'&&x.trim().length>0&&x.length<=1600)||new Set(q.choices.map(x=>x.trim())).size!==q.choices.length)return null;
  if(!Number.isInteger(q.correct)||q.correct<1||q.correct>q.choices.length)return null;
  if(format==='true-false'&&q.choices.length!==2)return null;
  if(format==='reading'&&(typeof q.passage!=='string'||!q.passage.trim()||q.passage.length>12000))return null;
  if(format!=='reading'&&q.passage)return null;
  return {choices:q.choices,correct:q.correct,...(q.format?{format}:{}),...(format==='reading'?{passage:q.passage}:{})};
 }catch{}
 return null;
}
export async function recordPractice(db,userId,entryId,revisionId,correct){
 const old=await one(db,'SELECT * FROM practice_review WHERE user_id=? AND entry_id=?',userId,entryId);
 const stamp=reviewStamp(),same=old?.revision_id===revisionId,early=Boolean(correct&&same&&old.last_correct===1&&old.due_at>stamp);
 const streak=correct?(early?Number(old.streak||1):(same?Number(old.streak||0):0)+1):0;
 const delay=correct?[1,3,7,14][Math.min(3,Math.max(0,streak-1))]:0;
 const due=early?old.due_at:reviewStamp(Date.now()+delay*86400000);
 const attempts=Math.min(1000000,Number(old?.attempts||0)+1),mistakes=Math.min(attempts,Number(old?.mistakes||0)+(correct?0:1));
 await run(db,'INSERT INTO practice_review(user_id,entry_id,revision_id,last_correct,ever_correct,attempts,mistakes,streak,due_at,last_at) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(user_id,entry_id) DO UPDATE SET revision_id=excluded.revision_id,last_correct=excluded.last_correct,ever_correct=excluded.ever_correct,attempts=excluded.attempts,mistakes=excluded.mistakes,streak=excluded.streak,due_at=excluded.due_at,last_at=excluded.last_at',userId,entryId,revisionId,correct?1:0,correct||old?.ever_correct?1:0,attempts,mistakes,Math.min(1000000,streak),due,stamp);
 return {due,streak};
}
export async function practiceStats(db,id){
 const s=await one(db,"SELECT count(*) AS total,COALESCE(SUM(CASE WHEN p.ever_correct=1 THEN 1 ELSE 0 END),0) AS solved,COALESCE(SUM(p.attempts),0) AS attempts,COALESCE(SUM(CASE WHEN p.mistakes>0 THEN 1 ELSE 0 END),0) AS ever_wrong,COALESCE(SUM(CASE WHEN p.last_correct=0 OR p.revision_id<>e.current_id THEN 1 ELSE 0 END),0) AS unresolved,COALESCE(SUM(CASE WHEN p.due_at<=? OR p.revision_id<>e.current_id THEN 1 ELSE 0 END),0) AS due FROM practice_review p JOIN entries e ON e.id=p.entry_id JOIN revisions r ON r.id=e.current_id WHERE p.user_id=? AND r.status='approved'",reviewStamp(),id);
 return {total:Number(s.total),solved:Number(s.solved),attempts:Number(s.attempts),everWrong:Number(s.ever_wrong),unresolved:Number(s.unresolved),due:Number(s.due)};
}
export async function reviewPage(db,user,query){
 const mode=['due','wrong','history','all'].includes(query.mode)?query.mode:'due';
 const page=Math.min(10000,Math.max(1,parseInt(query.page,10)||1));
 const filter=mode==='due'?" AND (p.due_at<=? OR p.revision_id<>e.current_id)":mode==='wrong'?" AND (p.last_correct=0 OR p.revision_id<>e.current_id)":mode==='history'?" AND p.mistakes>0":"";
 const args=[user.id,...(mode==='due'?[reviewStamp()]:[])];
 const join=" FROM practice_review p JOIN entries e ON e.id=p.entry_id JOIN revisions r ON r.id=e.current_id WHERE p.user_id=? AND r.status='approved'"+filter;
 const total=Number((await one(db,'SELECT count(*) AS n'+join,...args)).n);
 const items=await db.prepare("SELECT e.id,r.title,r.course,r.topic,r.difficulty,p.attempts,p.mistakes,p.last_correct,p.ever_correct,p.streak,p.due_at,p.last_at,CASE WHEN p.revision_id<>e.current_id THEN 1 ELSE 0 END AS changed"+join+" ORDER BY p.due_at,p.entry_id LIMIT 18 OFFSET ?").all(...args,(page-1)*18);
 return {mode,page,total,items,stats:await practiceStats(db,user.id)};
}
