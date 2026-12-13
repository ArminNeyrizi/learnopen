import {requireThat,textValue} from './errors.mjs';
import {restrictToBook} from './openstax.mjs';
import {fields,normalize} from './catalog.mjs';
import {transaction} from './runtime.mjs';
import {quizOf,recordPractice,practiceStats,reviewPage,reviewStamp} from './practice-review.mjs';
import {renderQuestionMarkdown} from './render.mjs';
import {courseFor,examTopics} from './courses.mjs';
import {ontologyFilter,tagPredicate} from './ontology.mjs';
const all=(db,q,...a)=>db.prepare(q).all(...a),one=(db,q,...a)=>db.prepare(q).get(...a),run=(db,q,...a)=>db.prepare(q).run(...a);
export const assessmentActions=['test-start','test-answer','test-submit'];
function int(v,low,high){const n=Number(v);requireThat(v!==''&&v!=null&&Number.isInteger(n)&&n>=low&&n<=high,'invalid_fields');return n;}
const owned=async(db,id,user)=>{requireThat(Number.isSafeInteger(id)&&id>0,'missing',404);const test=await one(db,'SELECT * FROM practice_tests WHERE id=? AND user_id=?',id,user.id);requireThat(test,'missing',404);return test;};
async function itemsOf(db,id){return all(db,'SELECT p.position,p.choice,p.revision_id,r.entry_id,r.title,r.body,r.solution,r.quiz,r.course,r.topic,r.difficulty,r.language,r.author_id,e.creator_id,e.current_id,f.mime AS attachment_mime FROM practice_test_items p JOIN revisions r ON r.id=p.revision_id JOIN entries e ON e.id=r.entry_id LEFT JOIN files f ON f.id=r.file_id WHERE p.test_id=? ORDER BY p.position',id);}
export function practiceReport(rows,negative){
 const group=new Map();let correct=0,wrong=0,blank=0;
 for(const r of rows){
   const q=quizOf(r.quiz);requireThat(q,'invalid_fields');
   const c=r.choice===q.correct,w=r.choice>0&&!c;correct+=c?1:0;wrong+=w?1:0;blank+=r.choice===0?1:0;
   const key=r.course+'\n'+r.topic;
   const g=group.get(key)||{course:r.course,topic:r.topic,total:0,correct:0,wrong:0,blank:0};
   g.total++;g.correct+=c?1:0;g.wrong+=w?1:0;g.blank+=r.choice===0?1:0;group.set(key,g);
 }
 const percentage=(c,w,n)=>n?Math.round(1000*(c-(negative?w/3:0))/n)/10:0;
 return {total:rows.length,correct,wrong,blank,percent:percentage(correct,wrong,rows.length),topics:[...group.values()].map(g=>({...g,percent:percentage(g.correct,g.wrong,g.total)}))};
}
export async function assessmentWrite(db,user,action,id,data){
 requireThat(user,'signin',401);
 return transaction(db,async()=>{
  if(action==='test-start'){
   const count=int(data.count,1,30),minutes=int(data.minutes,1,180),negative=data.negative==='1'||data.negative===true?1:0;
   const field=textValue(data.field,30,false),course=textValue(data.course,100,false),topic=textValue(data.topic,100,false),difficulty=textValue(data.difficulty,20,false);
   requireThat(!field||Object.hasOwn(fields,field),'invalid_fields');requireThat(!difficulty||['easy','medium','hard'].includes(difficulty),'invalid_fields');
   const active=await one(db,'SELECT count(*) AS n FROM practice_tests WHERE user_id=? AND submitted_at IS NULL AND ends_at>?',user.id,reviewStamp());
   requireThat(Number(active.n)<5,'conflict',409);
   const filters=["e.kind='question'","r.status='approved'","r.quiz<>''"],args=[];
   const track=textValue(data.track,20,false);requireThat(!track||['general','university','konkur','masters'].includes(track),'invalid_fields');
   if(track){filters.push("COALESCE(qs.track,'general')=?");args.push(track);}
   const year=textValue(data.year,4,false),source=textValue(data.source,20,false),language=textValue(data.language,2,false);
   requireThat(!year||/^1[34]\d{2}$/.test(year),'invalid_fields');requireThat(!source||['original','official','licensed','other'].includes(source),'invalid_fields');requireThat(!language||['fa','en'].includes(language),'invalid_fields');
   if(year){filters.push('qs.exam_year=?');args.push(Number(year));}if(source){filters.push("COALESCE(qs.source_kind,'other')=?");args.push(source);}if(language){filters.push('r.language=?');args.push(language);}
   const search=normalize(data.q).slice(0,200);if(search){filters.push("instr(search_text(r.title||' '||r.summary||' '||r.body||' '||r.course||' '||r.topic||' '||r.solution),?)>0");args.push(search);}
   for(const [k,v] of [['field',field],['course',course],['topic',topic],['difficulty',difficulty]])if(v){filters.push('r.'+k+'=?');args.push(v);}
   if(data.midterm==='1'||data.midterm===true){
     const syllabus=courseFor(db.catalog,data);
     const midtermTopics=syllabus?examTopics(syllabus):[];
     requireThat(midtermTopics.length,'invalid_fields');
     filters.push('r.field=?','r.course=?','r.topic IN ('+midtermTopics.map(()=>'?').join(',')+')');args.push(syllabus.field,syllabus.course,...midtermTopics);}
   for(const [k,kind] of [['disciplines','discipline'],['lessons','course']]){const slugs=ontologyFilter(data[k]);if(slugs.length){filters.push(tagPredicate(slugs,kind));args.push(...slugs);}}
   restrictToBook(data,filters,args);
   const rows=(await all(db,'SELECT r.id,r.quiz FROM entries e JOIN revisions r ON r.id=e.current_id LEFT JOIN question_sources qs ON qs.revision_id=r.id WHERE '+filters.join(' AND ')+' ORDER BY RANDOM() LIMIT 120',...args)).filter(r=>quizOf(r.quiz)).slice(0,count);
   requireThat(rows.length>0,'invalid_fields');
   const title=textValue(data.title,120,false)||((data.midterm==='1'||data.midterm===true)?'آزمون میان‌ترم '+courseFor(db.catalog,data).course:course||'آزمون تمرینی');
   const start=reviewStamp(),ends=reviewStamp(Date.now()+minutes*60000);
   const row=await one(db,'INSERT INTO practice_tests(user_id,title,started_at,ends_at,negative) VALUES(?,?,?,?,?) RETURNING id',user.id,title,start,ends,negative);
   for(const [i,r] of rows.entries())await run(db,'INSERT INTO practice_test_items(test_id,position,revision_id) VALUES(?,?,?)',row.id,i+1,r.id);
   return {id:row.id,count:rows.length};
  }
  const test=await owned(db,id,user);
  if(action==='test-answer'){
   requireThat(!test.submitted_at&&test.ends_at>=reviewStamp(),'conflict',409);
   const position=int(data.position,1,30),choice=int(data.choice,0,4);
   const item=await one(db,'SELECT p.position,r.quiz FROM practice_test_items p JOIN revisions r ON r.id=p.revision_id WHERE p.test_id=? AND p.position=?',id,position);requireThat(item,'missing',404);
   const quiz=quizOf(item.quiz);requireThat(quiz&&choice<=quiz.choices.length,'invalid_fields');
   await run(db,'UPDATE practice_test_items SET choice=? WHERE test_id=? AND position=?',choice,id,position);
   return {ok:true,choice,position};
  }
  if(action==='test-submit'){
   if(test.submitted_at)return {ok:true};
   const rows=await itemsOf(db,id);
   for(const r of rows){
    if(r.choice===0||r.current_id!==r.revision_id||r.creator_id===user.id||r.author_id===user.id)continue;
    const q=quizOf(r.quiz);requireThat(q,'invalid_fields');
    const correct=r.choice===q.correct;
    await run(db,'INSERT INTO practice_attempts(user_id,entry_id,revision_id,correct) VALUES(?,?,?,?) ON CONFLICT(user_id,entry_id) DO NOTHING',user.id,r.entry_id,r.revision_id,correct?1:0);
    await recordPractice(db,user.id,r.entry_id,r.revision_id,correct);
   }
   await run(db,'UPDATE practice_tests SET submitted_at=? WHERE id=? AND user_id=?',reviewStamp(),id,user.id);
   return {ok:true};
  }
  requireThat(false,'missing',404);
 });
}
export async function assessmentPage(db,view,path,query,user){
 if(view==='review-questions')return {view,reviewQuestions:await reviewPage(db,user,query)};
 if(view==='test'){
   const test=await owned(db,Number(path[1]),user),rows=await itemsOf(db,test.id),finished=!!test.submitted_at,locale=query.ui==='en'?'en':'fa';
   // Expose only choices, not answer keys or solutions, before submission.
   const items=rows.map(r=>{
     const quiz=quizOf(r.quiz);requireThat(quiz,'invalid_fields');
     const render=value=>renderQuestionMarkdown(value,{locale,revisionId:r.revision_id,hasImage:['image/png','image/jpeg'].includes(r.attachment_mime)});
     return {position:r.position,revisionId:r.revision_id,entryId:r.entry_id,title:r.title,course:r.course,topic:r.topic,difficulty:r.difficulty,language:r.language,format:quiz.format||'single',html:render(r.body),choices:quiz.choices,choicesHtml:quiz.choices.map(render),...(quiz.passage?{passageHtml:render(quiz.passage)}:{}),choice:r.choice,...(finished?{correct:quiz.correct,solutionHtml:render(r.solution)}:{})};
   });
   return {view,testData:{...test,serverNow:reviewStamp(),items,report:finished?practiceReport(rows,!!test.negative):null}};
 }
 const courses=await all(db,"SELECT r.field,r.course,r.topic,count(*) AS n FROM entries e JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND e.kind='question' AND r.quiz<>'' GROUP BY r.field,r.course,r.topic ORDER BY r.field,r.course,r.topic");
 const history=user?await all(db,"SELECT t.id,t.title,t.started_at,t.ends_at,t.submitted_at,t.negative,CAST((SELECT COUNT(*) FROM practice_test_items p WHERE p.test_id=t.id) AS INTEGER) AS n,CAST((SELECT COUNT(*) FROM practice_test_items p WHERE p.test_id=t.id AND p.choice>0) AS INTEGER) AS answered FROM practice_tests t WHERE t.user_id=? ORDER BY t.id DESC LIMIT 50",user.id):[];
 return {view,assessment:{courses,history,stats:user?await practiceStats(db,user.id):null}};
}
