import {catalogScope} from './catalog-scope.mjs';
import {circuitCourse} from './courses.mjs';
import {reviewStamp} from './practice-review.mjs';
import {questionFilters} from '../lib/question-scope.mjs';

const listing=' FROM entries e JOIN revisions r ON r.id=e.current_id ';
const literal=v=>"'"+String(v).replaceAll("'","''")+"'";
const topics=circuitCourse.chapters.flatMap(c=>c.topics);
const topicRank="CASE WHEN r.field="+literal(circuitCourse.field)+" AND r.course="+literal(circuitCourse.course)+" THEN CASE r.topic "+topics.map((v,i)=>"WHEN "+literal(v)+" THEN "+i).join(" ")+" ELSE 1000 END ELSE 1000 END";
const difficultyRank="CASE r.difficulty WHEN 'easy' THEN 0 WHEN 'medium' THEN 1 WHEN 'hard' THEN 2 ELSE 3 END";
const syllabusOrder='r.field,r.course,'+topicRank+',r.topic,'+difficultyRank+',e.id';
const bankOrder='r.reviewed_at DESC,r.id DESC';
const rank={retry:0,due:1,fresh:2,written:3,correct:4};
function studyFilters(query){
 const filters=questionFilters(query);
 if(filters.midterm==='1'){filters.field=circuitCourse.field;filters.course=circuitCourse.course;}
 return filters;
}
const num=n=>Number(n||0);

export async function studyPage(db,query,user){
 const filters=studyFilters(query);
 const courses=(await db.prepare("SELECT r.field,r.course,count(*) AS n"+listing+"WHERE r.status='approved' AND e.kind='question' GROUP BY r.field,r.course ORDER BY r.field,r.course").all()).map(v=>({...v,n:num(v.n)}));
 // Review-first is an explicit choice, not implicit cross-user personalization.
 const reviewFirst=Boolean(user&&query.priority==='review');
 const result={filters,courses,selected:Boolean(filters.course),reviewFirst,topics:[],recommended:null,total:0,interactive:0,correct:0,retry:0,due:0,fresh:0,written:0};
 if(!result.selected)return result;
 const {where,args,questionJoin}=catalogScope(filters,'question');
 const state="CASE WHEN r.quiz='' THEN 'written' WHEN p.entry_id IS NULL THEN 'fresh' WHEN p.revision_id<>r.id OR p.last_correct=0 THEN 'retry' WHEN p.due_at<=? THEN 'due' ELSE 'correct' END";
 const order=reviewFirst?"CASE state WHEN 'retry' THEN 0 WHEN 'due' THEN 1 WHEN 'fresh' THEN 2 WHEN 'written' THEN 3 ELSE 4 END,difficulty_rank,id":"difficulty_rank,id";
 const sql="WITH candidates AS (SELECT e.id,r.title,r.field,r.course,r.topic,"+topicRank+" AS topic_rank,"+difficultyRank+" AS difficulty_rank,"+state+" AS state"+listing+questionJoin+" LEFT JOIN practice_review p ON p.entry_id=e.id AND p.user_id=? "+where+"), ranked AS (SELECT *,ROW_NUMBER() OVER(PARTITION BY field,course,topic ORDER BY "+order+") AS pick,ROW_NUMBER() OVER(PARTITION BY field,course,topic ORDER BY difficulty_rank,id) AS start_pick FROM candidates) SELECT field,course,topic,topic_rank,COUNT(id) AS total,SUM(CASE WHEN state='written' THEN 1 ELSE 0 END) AS written,SUM(CASE WHEN state='fresh' THEN 1 ELSE 0 END) AS fresh,SUM(CASE WHEN state='retry' THEN 1 ELSE 0 END) AS retry,SUM(CASE WHEN state='due' THEN 1 ELSE 0 END) AS due,SUM(CASE WHEN state='correct' THEN 1 ELSE 0 END) AS correct,MAX(CASE WHEN pick=1 THEN id END) AS first_id,MAX(CASE WHEN pick=1 THEN title END) AS first_title,MAX(CASE WHEN pick=1 THEN state END) AS first_state,MAX(CASE WHEN start_pick=1 THEN id END) AS start_id FROM ranked GROUP BY field,course,topic,topic_rank ORDER BY field,course,topic_rank,topic";
 const rows=await db.prepare(sql).all(reviewStamp(),user?.id||0,...args);
 result.topics=rows.map(r=>{
  const chapter=r.field===circuitCourse.field&&r.course===circuitCourse.course?circuitCourse.chapters.find(c=>c.topics.includes(r.topic)):null;
  const item={field:r.field,course:r.course,topic:r.topic,chapter:chapter?.title||'',chapterEn:chapter?.en||'',firstId:num(r.first_id),firstTitle:r.first_title,firstState:r.first_state,startId:num(r.start_id),total:num(r.total),written:num(r.written),fresh:num(r.fresh),retry:num(r.retry),due:num(r.due),correct:num(r.correct)};
  for(const key of ['total','written','fresh','retry','due','correct'])result[key]+=item[key];
  return item;
 });
 result.interactive=result.total-result.written;
 const recommended=(reviewFirst?[...result.topics].sort((a,b)=>rank[a.firstState]-rank[b.firstState]):result.topics)[0];
 if(recommended)result.recommended={id:recommended.firstId,title:recommended.firstTitle,topic:recommended.topic,state:recommended.firstState};
 return result;
}

export async function questionNavigation(db,item,query){
 const requested=['bank','study'].includes(query.practice)?query.practice:null;
 const defaultFilters={field:item.field,course:item.course};
 let mode=requested||'study',filters=requested?questionFilters(query):defaultFilters,contextLost=false;
 // Do not normalize bank filters differently from the bank itself.
 if(mode==='study')filters=studyFilters(filters);
 const lookup=async()=>{
   const {where,args,questionJoin}=catalogScope(filters,'question');
   const order=mode==='bank'?bankOrder:syllabusOrder;
   return db.prepare("WITH ordered AS (SELECT e.id,ROW_NUMBER() OVER(ORDER BY "+order+") AS position,COUNT(e.id) OVER() AS total,LAG(e.id) OVER(ORDER BY "+order+") AS previous_id,LEAD(e.id) OVER(ORDER BY "+order+") AS next_id,LAG(r.title) OVER(ORDER BY "+order+") AS previous_title,LEAD(r.title) OVER(ORDER BY "+order+") AS next_title"+listing+questionJoin+where+") SELECT * FROM ordered WHERE id=?").get(...args,item.entry_id);
 };
 let row=await lookup();
 if(!row&&requested){contextLost=true;mode='study';filters=defaultFilters;row=await lookup();}
 if(!row)return null;
 const reference=await db.prepare("SELECT e.id,r.title"+listing+"WHERE e.kind='article' AND r.status='approved' AND r.field=? AND r.course=? AND r.topic=? ORDER BY CASE WHEN r.language=? THEN 0 ELSE 1 END,e.id LIMIT 1").get(item.field,item.course,item.topic,item.language);
 return {mode,filters,contextLost,reviewFirst:query.priority==='review',position:num(row.position),total:num(row.total),previous:row.previous_id?{id:num(row.previous_id),title:row.previous_title}:null,next:row.next_id?{id:num(row.next_id),title:row.next_title}:null,reference:reference?{id:num(reference.id),title:reference.title}:null};
}
