import {recordPractice} from './practice-review.mjs';
import { requireThat, textValue } from './errors.mjs';
import { normalize, isReviewer } from './catalog.mjs';
import { transaction } from './runtime.mjs';
import { getLearningPath, learningPaths } from './learning-paths.mjs';

export const reportReasons = ['scientific','copyright','inappropriate','spam','duplicate','other'];
const number = value => Number(value || 0);
const validId = id => Number.isSafeInteger(id) && id > 0;
const stamp = () => new Date().toISOString().slice(0,19).replace('T',' ');
const all = (db,sql,...params) => db.prepare(sql).all(...params);
const one = (db,sql,...params) => db.prepare(sql).get(...params);
const run = (db,sql,...params) => db.prepare(sql).run(...params);
const defaultPrefs = {goal:'',personalize:0,share_rank:0};
export async function preferences(db,id) {
  return (await one(db,'SELECT goal,personalize,share_rank FROM member_preferences WHERE user_id=?',id)) || {...defaultPrefs};
}
async function currentEntry(db,id) {
  requireThat(validId(id),'missing',404);
  const r=await one(db,"SELECT e.id AS entry_id,e.creator_id,e.kind,e.current_id,r.author_id,r.quiz FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.id=? AND r.status='approved'",id);
  requireThat(r,'missing',404);
  return r;
}
export async function feedbackSummary(db,revisionId,userId) {
  const sums=await one(db,"SELECT COALESCE(SUM(CASE WHEN value=1 THEN 1 ELSE 0 END),0) AS likes,COALESCE(SUM(CASE WHEN value=-1 THEN 1 ELSE 0 END),0) AS dislikes FROM content_reactions WHERE revision_id=?",revisionId);
  const mine=userId ? await one(db,'SELECT value FROM content_reactions WHERE revision_id=? AND user_id=?',revisionId,userId):null;
  const report=userId ? await one(db,'SELECT status FROM content_reports WHERE revision_id=? AND user_id=?',revisionId,userId):null;
  return {likes:number(sums.likes),dislikes:number(sums.dislikes),mine:number(mine?.value),reported:Boolean(report)};
}
export async function entryActivity(db,item,user) {
  const feedback=await feedbackSummary(db,item.id,user?.id);
  const read=user&&item.kind==='article'?await one(db,'SELECT entry_id FROM learning_reads WHERE user_id=? AND entry_id=?',user.id,item.entry_id):null;
  const attempt=user&&item.kind==='question'?await one(db,'SELECT correct,revision_id FROM practice_attempts WHERE user_id=? AND entry_id=?',user.id,item.entry_id):null;
  return {feedback,read:Boolean(read),attempt:attempt?{correct:Number(attempt.correct),revision_id:attempt.revision_id}:null};
}
async function blockState(db,actor,target) {
  const rows=await all(db,'SELECT user_id FROM member_blocks WHERE (user_id=? AND target_id=?) OR (user_id=? AND target_id=?)',actor,target,target,actor);
  return {own:rows.some(r=>r.user_id===actor),other:rows.some(r=>r.user_id===target)};
}
export async function connectionState(db,actor,target) {
  if(!actor||actor===target)return 'none';
  const block=await blockState(db,actor,target);
  if(block.own)return 'blocked';
  if(block.other)return 'unavailable';
  const f=await one(db,'SELECT sender_id,status FROM friendships WHERE user_low=? AND user_high=?',Math.min(actor,target),Math.max(actor,target));
  if(!f)return 'none';
  return f.status==='accepted'?'accepted':f.sender_id===actor?'outgoing':'incoming';
}
async function friendChange(db,user,target,action) {
  requireThat(validId(target)&&target!==user.id,'invalid_fields');
  requireThat(['request','accept','decline','remove','block','unblock'].includes(action),'invalid_fields');
  return transaction(db,async()=>{
    requireThat(await one(db,'SELECT id FROM users WHERE id=? AND email IS NOT NULL',target),'missing',404);
    const lo=Math.min(user.id,target),hi=Math.max(user.id,target);
    const blocked=await blockState(db,user.id,target);
    const f=await one(db,'SELECT sender_id,status FROM friendships WHERE user_low=? AND user_high=?',lo,hi);
    if(action==='block'){
      await run(db,'INSERT INTO member_blocks(user_id,target_id) VALUES(?,?) ON CONFLICT(user_id,target_id) DO NOTHING',user.id,target);
      await run(db,'DELETE FROM friendships WHERE user_low=? AND user_high=?',lo,hi);
    }else if(action==='unblock'){
      await run(db,'DELETE FROM member_blocks WHERE user_id=? AND target_id=?',user.id,target);
    }else{
      requireThat(!blocked.own&&!blocked.other,'forbidden',403);
      if(action==='request'){
        if(!f) await run(db,"INSERT INTO friendships(user_low,user_high,sender_id,status) VALUES(?,?,?,'pending')",lo,hi,user.id);
      }else if(action==='accept'){
        requireThat(f&&f.status==='pending'&&f.sender_id!==user.id,'conflict',409);
        await run(db,"UPDATE friendships SET status='accepted' WHERE user_low=? AND user_high=?",lo,hi);
      }else if(action==='decline'){
        requireThat(f&&f.status==='pending','conflict',409);
        await run(db,'DELETE FROM friendships WHERE user_low=? AND user_high=?',lo,hi);
      }else{
        requireThat(f,'conflict',409);
        await run(db,'DELETE FROM friendships WHERE user_low=? AND user_high=?',lo,hi);
      }
    }
    return {state:await connectionState(db,user.id,target)};
  });
}
export const socialActions = ['reaction','report-content','report-review','friend','preferences','read','attempt'];
export async function socialWrite(db,user,action,id,data) {
  requireThat(user&&validId(user.id),'signin',401);
  if(action==='preferences'){
    const goal=textValue(data.goal,64,false);
    requireThat(!goal||getLearningPath(goal),'invalid_fields');
    requireThat(typeof data.personalize==='boolean'&&typeof data.shareRank==='boolean','invalid_fields');
    await run(db,'INSERT INTO member_preferences(user_id,goal,personalize,share_rank) VALUES(?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET goal=excluded.goal,personalize=excluded.personalize,share_rank=excluded.share_rank',user.id,goal,data.personalize?1:0,data.shareRank?1:0);
    return {ok:true};
  }
  if(action==='friend')return friendChange(db,user,id,textValue(data.action,16));
  if(action==='report-review'){
    requireThat(isReviewer(user.role),'forbidden',403);
    const decision=data.decision;
    requireThat(['resolved','dismissed'].includes(decision),'invalid_fields');
    const note=textValue(data.note,500);
    return transaction(db,async()=>{
      const report=await one(db,"SELECT p.user_id,p.status,r.author_id,e.creator_id FROM content_reports p JOIN revisions r ON r.id=p.revision_id JOIN entries e ON e.id=r.entry_id WHERE p.id=?",id);
      requireThat(report,'missing',404);
      requireThat(report.status==='open','conflict',409);
      requireThat(![report.user_id,report.author_id,report.creator_id].includes(user.id),'self_review',403);
      await run(db,'UPDATE content_reports SET status=?,resolved_by=?,resolved_at=?,resolution=? WHERE id=?',decision,user.id,stamp(),note,id);
      return {ok:true};
    });
  }
  return transaction(db,async()=>{
    const entry=await currentEntry(db,id);
    if(action==='read'){
      requireThat(entry.kind==='article'&&typeof data.completed==='boolean','invalid_fields');
      if(data.completed)await run(db,'INSERT INTO learning_reads(user_id,entry_id) VALUES(?,?) ON CONFLICT(user_id,entry_id) DO NOTHING',user.id,id);
      else await run(db,'DELETE FROM learning_reads WHERE user_id=? AND entry_id=?',user.id,id);
      return {read:data.completed};
    }
    requireThat(Number(data.revisionId)===entry.current_id,'conflict',409);
    if(action==='reaction'){
      requireThat(entry.author_id!==user.id&&entry.creator_id!==user.id,'forbidden',403);
      requireThat([-1,0,1].includes(data.value),'invalid_fields');
      if(data.value===0)await run(db,'DELETE FROM content_reactions WHERE user_id=? AND revision_id=?',user.id,entry.current_id);
      else await run(db,'INSERT INTO content_reactions(user_id,revision_id,value) VALUES(?,?,?) ON CONFLICT(user_id,revision_id) DO UPDATE SET value=excluded.value',user.id,entry.current_id,data.value);
      return await feedbackSummary(db,entry.current_id,user.id);
    }
    if(action==='report-content'){
      const reason=textValue(data.reason,32),note=textValue(data.note,500,false);
      requireThat(reportReasons.includes(reason),'invalid_fields');
      await run(db,'INSERT INTO content_reports(user_id,revision_id,reason,note) VALUES(?,?,?,?) ON CONFLICT(user_id,revision_id) DO NOTHING',user.id,entry.current_id,reason,note);
      return {reported:true};
    }
    if(action==='attempt'){
      requireThat(entry.kind==='question'&&entry.quiz&&Number.isInteger(data.choice)&&data.choice>=1&&data.choice<=4,'invalid_fields');
      let quiz;try{quiz=JSON.parse(entry.quiz);}catch{}
      requireThat(quiz&&Array.isArray(quiz.choices)&&quiz.choices.length===4&&Number.isInteger(quiz.correct)&&quiz.correct>=1&&quiz.correct<=4,'invalid_fields');
      const correct=data.choice===quiz.correct;
      if(entry.author_id===user.id||entry.creator_id===user.id)return {correct,recorded:false,first:false,points:0};
      await recordPractice(db,user.id,id,entry.current_id,correct);
      const saved=await one(db,'SELECT correct FROM practice_attempts WHERE user_id=? AND entry_id=?',user.id,id);
      if(saved)return {correct,recorded:true,first:false,points:0};
      await run(db,'INSERT INTO practice_attempts(user_id,entry_id,revision_id,correct) VALUES(?,?,?,?)',user.id,id,entry.current_id,correct?1:0);
      return {correct,recorded:true,first:true,points:correct?5:0};
    }
    requireThat(false,'missing',404);
  });
}
const scoreSQL=[
 "SELECT u.id,u.name,",
 "CAST((SELECT COUNT(*) FROM learning_reads l WHERE l.user_id=u.id) AS INTEGER) AS reads,",
 "CAST((SELECT COUNT(*) FROM practice_attempts a WHERE a.user_id=u.id) AS INTEGER) AS attempts,",
 "CAST((SELECT COUNT(*) FROM practice_attempts a WHERE a.user_id=u.id AND a.correct=1) AS INTEGER) AS correct,",
 "CAST((SELECT COUNT(*) FROM entries e WHERE e.creator_id=u.id AND e.kind='question' AND e.demo=0 AND e.current_id IS NOT NULL) AS INTEGER) AS questions,",
 "CAST((SELECT COUNT(*) FROM entries e WHERE e.creator_id=u.id AND e.kind='article' AND e.demo=0 AND e.current_id IS NOT NULL) AS INTEGER) AS articles,",
 "CAST((SELECT COUNT(DISTINCT r.entry_id) FROM revisions r JOIN entries e ON e.id=r.entry_id WHERE r.author_id=u.id AND r.status='approved' AND e.creator_id<>u.id AND e.current_id IS NOT NULL AND e.demo=0) AS INTEGER) AS edits",
 "FROM users u"
].join(' ');
function scores(row) {
  if(!row)return {reads:0,attempts:0,correct:0,questions:0,articles:0,edits:0,learningXP:0,contributionXP:0};
  const {reads,attempts,correct,questions,articles,edits}=row;
  return {reads:number(reads),attempts:number(attempts),correct:number(correct),questions:number(questions),articles:number(articles),edits:number(edits),
    learningXP:5*number(correct),contributionXP:20*number(questions)+30*number(articles)+5*number(edits)};
}
export async function memberScore(db,id) { return scores(await one(db,scoreSQL+' WHERE u.id=?',id)); }
function ranked(rows,key) {
  const sorted=rows.filter(x=>x[key]>0).sort((a,b)=>b[key]-a[key]||a.id-b.id);
  let rank=0,previous=null;
  return sorted.map((x,i)=>{if(x[key]!==previous){rank=i+1;previous=x[key];}return {id:x.id,name:x.name,points:x[key],rank};});
}
export async function leaderboard(db,viewerId) {
  const users=await all(db,scoreSQL+" WHERE u.email IS NOT NULL AND EXISTS (SELECT 1 FROM member_preferences p WHERE p.user_id=u.id AND p.share_rank=1)");
  const rows=users.map(r=>({id:r.id,name:r.name,...scores(r)}));
  const learning=ranked(rows,'learningXP'),contribution=ranked(rows,'contributionXP');
  return {learning:learning.slice(0,50),contribution:contribution.slice(0,50),myLearning:learning.find(x=>x.id===viewerId)?.rank??null,myContribution:contribution.find(x=>x.id===viewerId)?.rank??null};
}
async function activitySeries(db,id) {
  const days=Array.from({length:7},(_,i)=>new Date(Date.now()-(6-i)*86400000).toISOString().slice(0,10));
  const reads=await all(db,'SELECT substr(recorded_at,1,10) AS day,COUNT(*) AS n FROM learning_reads WHERE user_id=? AND recorded_at>=? GROUP BY substr(recorded_at,1,10)',id,days[0]);
  const attempts=await all(db,'SELECT substr(recorded_at,1,10) AS day,COUNT(*) AS n FROM practice_attempts WHERE user_id=? AND recorded_at>=? GROUP BY substr(recorded_at,1,10)',id,days[0]);
  return days.map(day=>({day,reads:number(reads.find(x=>x.day===day)?.n),attempts:number(attempts.find(x=>x.day===day)?.n)}));
}
const conceptSQL="SELECT e.id,r.title,r.topic,r.course,r.field,e.kind FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved'";
export async function pathContent(db,path) {
  const titles=[...new Set(path.sections.flatMap(s=>s.topics))];
  const rows=await all(db,conceptSQL+" AND e.kind='article' AND r.title IN ("+titles.map(()=>'?').join(',')+") ORDER BY e.id",...titles);
  const indexed=new Map();for(const r of rows)if(!indexed.has(r.title))indexed.set(r.title,r);
  return path.sections.map(s=>({...s,topics:s.topics.map(title=>({title,entry:indexed.get(title)||null}))}));
}
// Opt-in positive-signal user-user filtering: two shared items and at least
// three distinct opt-in neighbours for each suggestion. Never reveal neighbours.
const collaborativeSQL=[
 "WITH positive AS (",
 "SELECT l.user_id,l.entry_id FROM learning_reads l JOIN member_preferences p ON p.user_id=l.user_id AND p.personalize=1",
 "JOIN entries e ON e.id=l.entry_id JOIN revisions r ON r.id=e.current_id AND r.status='approved'",
 "UNION",
 "SELECT v.user_id,e.id FROM content_reactions v JOIN member_preferences p ON p.user_id=v.user_id AND p.personalize=1",
 "JOIN entries e ON e.current_id=v.revision_id JOIN revisions r ON r.id=e.current_id AND r.status='approved' WHERE v.value=1",
 "UNION",
 "SELECT a.user_id,a.entry_id FROM practice_attempts a JOIN member_preferences p ON p.user_id=a.user_id AND p.personalize=1",
 "JOIN entries e ON e.id=a.entry_id JOIN revisions r ON r.id=e.current_id AND r.status='approved' WHERE a.correct=1",
 "), mine AS (SELECT entry_id FROM positive WHERE user_id=?),",
 "neighbours AS (SELECT p.user_id FROM positive p JOIN mine m ON m.entry_id=p.entry_id",
 "WHERE p.user_id<>? AND NOT EXISTS(SELECT 1 FROM member_blocks b WHERE (b.user_id=? AND b.target_id=p.user_id) OR (b.target_id=? AND b.user_id=p.user_id))",
 "GROUP BY p.user_id HAVING COUNT(*)>=2),",
 "candidates AS (SELECT p.entry_id,COUNT(*) AS n FROM positive p JOIN neighbours b ON b.user_id=p.user_id",
 "WHERE NOT EXISTS(SELECT 1 FROM mine m WHERE m.entry_id=p.entry_id)",
 "GROUP BY p.entry_id HAVING COUNT(*)>=3)",
 "SELECT e.id,r.title,r.topic,r.course,r.field,e.kind FROM candidates c JOIN entries e ON e.id=c.entry_id",
 "JOIN revisions r ON r.id=e.current_id AND r.status='approved'",
 "WHERE e.creator_id<>? AND NOT EXISTS(SELECT 1 FROM content_reactions v WHERE v.user_id=? AND v.revision_id=e.current_id AND v.value=-1)",
 "ORDER BY c.n DESC,e.id LIMIT 8"
].join(' ');
export async function collaborativeSuggestions(db,id) {
  const pref=await preferences(db,id);if(!pref.personalize)return [];
  return await all(db,collaborativeSQL,id,id,id,id,id,id);
}
async function goalSuggestions(db,pref,id) {
  const path=getLearningPath(pref.goal);
  if(!path)return [];
  const sections=await pathContent(db,path);
  const read=await all(db,'SELECT entry_id FROM learning_reads WHERE user_id=?',id);
  const dislikes=await all(db,"SELECT e.id FROM content_reactions v JOIN entries e ON e.current_id=v.revision_id WHERE v.user_id=? AND v.value=-1",id);
  const excluded=new Set([...read.map(x=>x.entry_id),...dislikes.map(x=>x.id)]);
  return sections.flatMap(s=>s.topics.map(t=>t.entry)).filter(x=>x&&!excluded.has(x.id)).slice(0,8);
}
async function friendList(db,id) {
  return await all(db,"SELECT u.id,u.name,u.role,COALESCE(a.headline,'') AS headline,COALESCE(a.accent,'aurora') AS accent,CASE WHEN length(COALESCE(a.avatar_data,''))>0 THEN 1 ELSE 0 END AS has_avatar,f.status,f.sender_id FROM friendships f JOIN users u ON u.id=CASE WHEN f.user_low=? THEN f.user_high ELSE f.user_low END LEFT JOIN profile_appearance a ON a.user_id=u.id WHERE f.user_low=? OR f.user_high=? ORDER BY f.status,u.name,u.id",id,id,id);
}
export async function profileSocial(db,profileId,user) {
  const member=await one(db,'SELECT id FROM users WHERE id=? AND email IS NOT NULL',profileId);
  if(!member)return {isMember:false,state:'none',score:null};
  const pref=await preferences(db,profileId);
  const s=pref.share_rank||user?.id===profileId?await memberScore(db,profileId):null;
  return {isMember:true,state:await connectionState(db,user?.id,profileId),score:s?{learningXP:s.learningXP,contributionXP:s.contributionXP}:null};
}
export async function loadSocialPage(db,view,path,query,user) {
  if(view==='paths')return {view,paths:learningPaths};
  if(view==='path'){
    const selected=getLearningPath(path[1]);requireThat(selected,'missing',404);
    return {view,learningPath:selected,pathSections:await pathContent(db,selected)};
  }
  if(view==='leaderboard')return {view,leaderboard:await leaderboard(db,user?.id)};
  requireThat(user,'signin',401);
  if(view==='dashboard'){
    const prefs=await preferences(db,user.id);
    const score=await memberScore(db,user.id);
    const board=await leaderboard(db,user.id);
    const collaborative=await collaborativeSuggestions(db,user.id);
    const goal=await goalSuggestions(db,prefs,user.id);
    const seen=new Set(collaborative.map(x=>x.id));
    return {view,dashboard:{preferences:prefs,score,series:await activitySeries(db,user.id),
      friends:(await friendList(db,user.id)).filter(f=>f.status==='accepted').length,
      recommendations:[...collaborative.map(x=>({...x,source:'collaborative'})),...goal.filter(x=>!seen.has(x.id)).map(x=>({...x,source:'goal'}))].slice(0,8),
      myLearning:board.myLearning,myContribution:board.myContribution}};
  }
  if(view==='community'){
    const friends=await friendList(db,user.id);
    const blocked=await all(db,"SELECT u.id,u.name,u.role,COALESCE(a.headline,'') AS headline,COALESCE(a.accent,'aurora') AS accent,CASE WHEN length(COALESCE(a.avatar_data,''))>0 THEN 1 ELSE 0 END AS has_avatar FROM member_blocks b JOIN users u ON u.id=b.target_id LEFT JOIN profile_appearance a ON a.user_id=u.id WHERE b.user_id=? ORDER BY u.name LIMIT 100",user.id);
    const q=normalize(query.q).slice(0,60);
    const page=Math.min(10000,Math.max(1,parseInt(query.page,10)||1));
    const visible="u.email IS NOT NULL AND u.id<>? AND NOT EXISTS(SELECT 1 FROM member_blocks b WHERE (b.user_id=? AND b.target_id=u.id) OR (b.target_id=? AND b.user_id=u.id))";
    const relation="CASE WHEN f.status='accepted' THEN 'accepted' WHEN f.sender_id=? THEN 'outgoing' WHEN f.status='pending' THEN 'incoming' ELSE 'none' END AS state";
    const join=" FROM users u LEFT JOIN profile_appearance a ON a.user_id=u.id LEFT JOIN friendships f ON ((f.user_low=u.id AND f.user_high=?) OR (f.user_high=u.id AND f.user_low=?)) WHERE "+visible;
    const search=q.length>0?" AND instr(search_text(u.name||' '||COALESCE(a.headline,'')||' '||COALESCE(u.bio,'')),?)>0":"";
    const list=await all(db,"SELECT u.id,u.name,u.role,COALESCE(a.headline,'') AS headline,COALESCE(a.accent,'aurora') AS accent,CASE WHEN length(COALESCE(a.avatar_data,''))>0 THEN 1 ELSE 0 END AS has_avatar,"+relation+join+(search||" AND f.status IS NULL")+" ORDER BY u.created_at DESC,u.id DESC LIMIT 25 OFFSET ?",user.id,user.id,user.id,user.id,user.id,user.id,...(search?[q]:[]),(page-1)*24);
    const more=list.length>24;
    const found=q?list.slice(0,24):[];
    const discover=q?[]:list.slice(0,24);
    const activity=await all(db,"SELECT e.id,r.title,e.kind,r.course,u.id AS member_id,u.name FROM entries e JOIN revisions r ON r.id=e.current_id JOIN users u ON u.id=e.creator_id WHERE e.demo=0 AND r.status='approved' AND EXISTS(SELECT 1 FROM friendships f WHERE f.status='accepted' AND ((f.user_low=? AND f.user_high=u.id) OR (f.user_high=? AND f.user_low=u.id))) ORDER BY r.reviewed_at DESC,e.id DESC LIMIT 12",user.id,user.id);
    return {view,community:{friends,blocked,found,discover,activity,page,more}};
  }
  if(view==='reports'){
    requireThat(isReviewer(user.role),'forbidden',403);
    const items=await all(db,"SELECT p.id,p.reason,p.note,p.status,p.created_at,r.id AS revision_id,r.title,e.id AS entry_id,CASE WHEN p.user_id=? OR r.author_id=? OR e.creator_id=? THEN 0 ELSE 1 END AS can_review FROM content_reports p JOIN revisions r ON r.id=p.revision_id JOIN entries e ON e.id=r.entry_id WHERE p.status='open' ORDER BY p.id LIMIT 100",user.id,user.id,user.id);
    return {view,items};
  }
  requireThat(false,'missing',404);
}
