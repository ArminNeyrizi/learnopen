import {quizOf} from './practice-review.mjs';
import {parseQuestionTable} from '../lib/question-import.mjs';
import {validateCircuitBlocks} from '../lib/circuit-diagram.mjs';
import {requireThat,textValue} from './errors.mjs';
import {fields,normalize} from './catalog.mjs';
import {transaction} from './runtime.mjs';
import {references} from './workflow.mjs';
export const tracks=['general','university','konkur','masters'];
export const sourceKinds=['original','official','licensed','other'];
const one=(db,q,...a)=>db.prepare(q).get(...a),run=(db,q,...a)=>db.prepare(q).run(...a);
export function importRows(source){
 let rows;try{rows=parseQuestionTable(source);}catch{requireThat(false,'invalid_fields');}
 const seen=new Set();
 return rows.map(row=>{
   const title=textValue(row.title,160),body=textValue(row.body,24000),solution=textValue(row.solution,12000);
   const summary=textValue(row.summary||title,360),field=row.field,course=textValue(row.course,100),topic=textValue(row.topic,100);
   const difficulty=row.difficulty||'medium',language=row.language||'fa';
   requireThat(Object.hasOwn(fields,field)&&['easy','medium','hard'].includes(difficulty)&&['fa','en'].includes(language),'invalid_fields');
   try{validateCircuitBlocks(body);validateCircuitBlocks(solution);}catch{requireThat(false,'invalid_fields');}
   const choices=[1,2,3,4].map(i=>textValue(row['choice'+i],400,false)),correct=Number(row.correct||0);
   const count=choices.filter(Boolean).length;
   requireThat((count===0&&!correct)||(count>=2&&choices.slice(0,count).every(Boolean)&&choices.slice(count).every(c=>!c)),'invalid_fields');
   const spec=count?quizOf(JSON.stringify({choices:choices.slice(0,count),correct})):null;
   requireThat(!count||spec,'invalid_fields');
   if(spec)try{for(const choice of spec.choices)validateCircuitBlocks(choice);}catch{requireThat(false,'invalid_fields');}
   const quiz=spec?JSON.stringify(spec):'';
   const track=row.track||'general',sourceKind=row.source_kind||'original';
   requireThat(tracks.includes(track)&&sourceKinds.includes(sourceKind),'invalid_fields');
   const year=row.exam_year?Number(row.exam_year):null;
   requireThat(year===null||Number.isInteger(year)&&year>=1300&&year<=1500,'invalid_fields');
   const sourceLabel=textValue(row.source_label,160,false),sourceUrl=textValue(row.source_url,500,false),number=textValue(row.question_number,40,false),rights=textValue(row.rights_note,500);
   if(sourceUrl){let u;try{u=new URL(sourceUrl);}catch{}requireThat(u&&u.protocol==='https:'&&!u.username&&!u.password,'invalid_refs');}
   if(sourceKind==='official')requireThat(['konkur','masters','university'].includes(track)&&year&&sourceLabel&&sourceUrl&&number,'invalid_fields');
   if(sourceKind==='licensed')requireThat(sourceLabel&&sourceUrl,'invalid_fields');
   const refs=sourceUrl?references(sourceUrl):'';
   const key=normalize([field,course,title,body].join('\n'));requireThat(!seen.has(key),'conflict',409);seen.add(key);
   return {title,body,solution,summary,field,course,topic,difficulty,language,quiz,track,sourceKind,year,sourceLabel,sourceUrl,number,rights,refs};
 });
}
export async function importQuestions(db,user,data){
 requireThat(user,'signin',401);
 requireThat(data.rightsConfirmed===true,'invalid_fields');
 const rows=importRows(data.table);
 return transaction(db,async()=>{
  const results=[];
  for(const r of rows){
   const existing=await one(db,"SELECT r.id FROM revisions r JOIN entries e ON e.id=r.entry_id WHERE e.kind='question' AND r.field=? AND r.course=? AND r.title=? AND r.body=? AND r.status IN ('pending','approved','changes') LIMIT 1",r.field,r.course,r.title,r.body);
   requireThat(!existing,'conflict',409);
   if(r.sourceKind==='official'){
     const same=await one(db,"SELECT s.revision_id FROM question_sources s JOIN revisions v ON v.id=s.revision_id WHERE s.track=? AND s.exam_year=? AND s.source_label=? AND s.question_number=? AND s.source_kind='official' AND v.status IN('pending','approved','changes') LIMIT 1",r.track,r.year,r.sourceLabel,r.number);
     requireThat(!same,'conflict',409);
   }
   const entry=await one(db,"INSERT INTO entries(kind,creator_id) VALUES('question',?) RETURNING id",user.id);
   const rev=await one(db,"INSERT INTO revisions(entry_id,author_id,status,title,summary,body,solution,field,course,topic,language,refs,difficulty,quiz) VALUES(?,?,'pending',?,?,?,?,?,?,?,?,?,?,?) RETURNING id",entry.id,user.id,r.title,r.summary,r.body,r.solution,r.field,r.course,r.topic,r.language,r.refs,r.difficulty,r.quiz);
   await run(db,'INSERT INTO question_sources(revision_id,track,source_kind,exam_year,source_label,source_url,question_number,rights_note) VALUES(?,?,?,?,?,?,?,?)',rev.id,r.track,r.sourceKind,r.year,r.sourceLabel,r.sourceUrl,r.number,r.rights);
   await run(db,"INSERT INTO review_events(revision_id,actor_id,action,note) VALUES(?,?,'submitted','Batch import; source declaration requires review')",rev.id,user.id);
   results.push({id:rev.id,entryId:entry.id,title:r.title});
  }
  return {count:results.length,items:results};
 });
}
export async function sourceFor(db,revisionId){
 return (await one(db,'SELECT track,source_kind,exam_year,source_label,source_url,question_number,rights_note FROM question_sources WHERE revision_id=?',revisionId))||null;
}
