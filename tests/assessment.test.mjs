import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {normalize} from '../server/catalog.mjs';
import {seed} from '../server/seed.mjs';
import {catalog,loadPage} from '../server/queries.mjs';
import {assessmentPage,assessmentWrite,practiceReport} from '../server/assessment.mjs';
import {practiceStats,reviewPage,reviewStamp,quizOf} from '../server/practice-review.mjs';
import {socialWrite} from '../server/social.mjs';
import {issueWrite,issuePage} from '../server/issues.mjs';
import {importQuestions,sourceFor} from '../server/question-import.mjs';
import {questionTemplate,parseQuestionTable} from '../lib/question-import.mjs';
import {circuitSVG,circuitTemplates,validateCircuitBlocks} from '../lib/circuit-diagram.mjs';
import {renderMarkdown,renderQuestionMarkdown} from '../server/render.mjs';
import {review,propose} from '../server/workflow.mjs';
const actor=(id,role='student')=>({id,role});
const learner=actor(2),other=actor(3),staff=actor(4,'reviewer');
function fixture(){
 const db=new DatabaseSync(':memory:');db.exec('PRAGMA foreign_keys=ON');db.function('search_text',{deterministic:true},normalize);
 for(const name of readdirSync('migrations').filter(x=>x.endsWith('.sql')).sort()){
   db.exec(readFileSync('migrations/'+name,'utf8'));if(name==='001_initial.sql')seed(db);
 }
 for(let i=2;i<=4;i++)db.prepare('INSERT INTO users(id,name,email,role) VALUES(?,?,?,?)').run(i,'Member '+i,'m'+i+'@example.test',i===4?'reviewer':'student');
 const scope=db.prepare("SELECT DISTINCT r.field,r.course,r.topic FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.kind='question' AND r.title LIKE 'آمادگی مدار ۱ — %' AND r.topic NOT IN ('خازن','سلف','مدار RC','مدار RL','مدار RLC','تقویت‌کننده عملیاتی','تبدیل لاپلاس')").all();
 const featured={field:scope[0].field,course:scope[0].course,midtermChapters:['first'],chapters:[{id:'first',topics:scope.map(r=>r.topic)}]};
 db.catalog={featured,courses:[featured],getCourse:()=>featured};
 return db;
}
test('original circuit sprint, metadata filters, vector markup and hostile SVG label escaping',async()=>{
 const db=fixture();try{
   const q=await catalog(db,{track:'university',format:'quiz',source:'original'},'question');assert.equal(q.total,34);assert.ok(q.items.every(x=>x.has_quiz===1&&x.track==='university'));
   const mid=await catalog(db,{midterm:'1',track:'university',format:'quiz'},'question');assert.ok(mid.total>=20&&mid.total<34);
   const rows=db.prepare("SELECT r.body,r.solution,r.quiz FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.kind='question' AND r.title LIKE 'آمادگی مدار ۱ — %'").all();assert.equal(rows.length,34);
   for(const r of rows){assert.ok(r.solution.length>20);const q=JSON.parse(r.quiz);assert.equal(new Set(q.choices).size,4);assert.ok(q.correct>=1&&q.correct<=4);validateCircuitBlocks(r.body);validateCircuitBlocks(r.solution);}
   const svg=circuitSVG({...circuitTemplates.divider,parts:[...circuitTemplates.divider.parts,{type:'label',x:200,y:40,label:'<script>alert(1)</script>'}]});
   assert.ok(svg.includes('&lt;script&gt;'));assert.ok(!svg.includes('<script>'));assert.throws(()=>circuitSVG({width:200,height:200,parts:[{type:'script'}]}));
   const body=rows.find(r=>r.body.includes('\x60\x60\x60circuit')).body;assert.ok(renderMarkdown(body).includes('class="circuit-figure"'));
   assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 }finally{db.close();}
});
test('private timed tests: saved answers, no key before submission, deadline, raw report and repeat review',async()=>{
 const db=fixture();try{
  const result=await assessmentWrite(db,learner,'test-start',0,{count:3,minutes:20,negative:'1',midterm:'1',track:'university'});
  assert.equal(result.count,3);const path=['test',String(result.id)];
  const p=(await assessmentPage(db,'test',path,{ui:'fa'},learner)).testData;
  assert.equal(p.report,null);assert.ok(p.items.every(x=>!Object.hasOwn(x,'correct')&&!Object.hasOwn(x,'solutionHtml')&&!Object.hasOwn(x,'quiz')));
  await assert.rejects(assessmentPage(db,'test',path,{},other));
  await assert.rejects(assessmentWrite(db,other,'test-answer',result.id,{position:1,choice:1}));
  const keys=p.items.map(x=>JSON.parse(db.prepare('SELECT quiz FROM revisions WHERE id=?').get(x.revisionId).quiz).correct);
  await assessmentWrite(db,learner,'test-answer',result.id,{position:1,choice:keys[0]});
  await assessmentWrite(db,learner,'test-answer',result.id,{position:2,choice:keys[1]===1?2:1});
  db.prepare("UPDATE practice_tests SET started_at='2000-01-01 00:00:00',ends_at='2000-01-01 00:01:00' WHERE id=?").run(result.id);
  await assert.rejects(assessmentWrite(db,learner,'test-answer',result.id,{position:3,choice:keys[2]}));
  await assessmentWrite(db,learner,'test-submit',result.id,{});
  const done=(await assessmentPage(db,'test',path,{},learner)).testData;
  assert.deepEqual([done.report.correct,done.report.wrong,done.report.blank,done.report.percent],[1,1,1,22.2]);assert.ok(done.items.every(x=>x.correct&&x.solutionHtml));
  assert.equal((await practiceStats(db,learner.id)).unresolved,1);assert.equal((await practiceStats(db,other.id)).total,0);
  assert.equal((await reviewPage(db,learner,{mode:'wrong'})).items.length,1);
  const target=p.items[1];const answer=await socialWrite(db,learner,'attempt',target.entryId,{revisionId:target.revisionId,choice:keys[1]});
  assert.equal(answer.points,0);assert.equal((await practiceStats(db,learner.id)).unresolved,0);assert.equal((await practiceStats(db,learner.id)).solved,2);
  assert.equal((await reviewPage(db,learner,{mode:'history'})).items.length,1);
  const before=db.prepare('SELECT due_at,streak FROM practice_review WHERE user_id=? AND entry_id=?').get(learner.id,target.entryId);
  await socialWrite(db,learner,'attempt',target.entryId,{revisionId:target.revisionId,choice:keys[1]});
  assert.deepEqual(db.prepare('SELECT due_at,streak FROM practice_review WHERE user_id=? AND entry_id=?').get(learner.id,target.entryId),before);
  await assessmentWrite(db,learner,'test-submit',result.id,{});assert.equal((await practiceStats(db,learner.id)).attempts,4);
  assert.equal((await loadPage(db,['profile',String(learner.id)],{},learner)).questionStats.solved,2);
  assert.equal((await loadPage(db,['profile',String(learner.id)],{},other)).questionStats,undefined);
 }finally{db.close();}
});
test('public issues: revision linkage, independent role actions, comments, timeline and moderation',async()=>{
 const db=fixture();try{
  const eid=db.prepare("SELECT e.id FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.kind='question' AND r.quiz<>'' LIMIT 1").get().id;
  await assert.rejects(issueWrite(db,learner,'issue-create',0,{title:'Check',body:'Explain',label:'answer',entryId:eid}));
  const p=await issueWrite(db,learner,'issue-create',0,{title:'Check',body:'Explain',label:'answer',entryId:eid,public:'yes'});
  const path=['issue',String(p.id)];assert.equal((await issuePage(db,'issue',path,{},null)).issues.issue.entry_id,eid);
  await assert.rejects(issueWrite(db,other,'issue-state',p.id,{status:'closed'}));
  await assert.rejects(issueWrite(db,learner,'issue-state',p.id,{status:'resolved'}));
  await issueWrite(db,other,'issue-comment',p.id,{body:'Public reasoning'});
  await issueWrite(db,staff,'issue-assign',p.id,{self:true});
  await issueWrite(db,staff,'issue-state',p.id,{status:'in-progress'});
  await assert.rejects(issueWrite(db,staff,'issue-state',p.id,{status:'resolved'}));
  await issueWrite(db,staff,'issue-state',p.id,{status:'resolved',note:'Checked with revision'});
  const data=(await issuePage(db,'issue',path,{},null)).issues;
  assert.equal(data.issue.status,'resolved');assert.equal(data.comments.length,1);assert.equal(data.events.length,4);assert.equal(data.issue.assignee_id,staff.id);
  await assert.rejects(issueWrite(db,learner,'issue-comment',p.id,{body:'closed'}));
  await issueWrite(db,staff,'issue-state',p.id,{status:'hidden',note:'Moderation'});
  await assert.rejects(issuePage(db,'issue',path,{},null));
  assert.equal((await issuePage(db,'issues',[],{status:'all'},null)).issues.total,0);
 }finally{db.close();}
});
test('CSV import: validation, atomic duplicate rejection, source metadata, pending-only and independent approval',async()=>{
 const db=fixture();try{
  const sample=questionTemplate();assert.equal(parseQuestionTable(sample).length,1);await assert.rejects(importQuestions(db,learner,{table:sample,rightsConfirmed:false}));
  const p=await importQuestions(db,learner,{table:sample,rightsConfirmed:true});assert.equal(p.count,1);
  const row=p.items[0];assert.equal(db.prepare('SELECT current_id FROM entries WHERE id=?').get(row.entryId).current_id,null);
  assert.equal((await sourceFor(db,row.id)).source_kind,'original');
  assert.equal((await catalog(db,{q:'نمونه تمرین'},'question')).items.some(x=>x.id===row.entryId),false);
  const [header,line]=sample.trim().split('\n');const fresh=line.replace('نمونه تمرین','تمرین جدید');
  const before=db.prepare('SELECT count(*) AS n FROM entries').get().n;
  await assert.rejects(importQuestions(db,learner,{table:header+'\n'+fresh+'\n'+line,rightsConfirmed:true}));
  assert.equal(db.prepare('SELECT count(*) AS n FROM entries').get().n,before);
  await assert.rejects(review(db,learner,row.id,'approved',''));
  await review(db,staff,row.id,'approved','');
  assert.equal((await catalog(db,{q:'نمونه تمرین',track:'university'},'question')).items.some(x=>x.id===row.entryId),true);
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 }finally{db.close();}
});

test('rich question Markdown: formulas, multiline code, raster attachment and safe image restriction',()=>{
 const html=renderQuestionMarkdown('مقدار $I=2$ است.\n\n![شکل مدار](attachment)\n\n'+String.fromCharCode(96).repeat(3)+'python\nprint(2)\n'+String.fromCharCode(96).repeat(3),{revisionId:117,hasImage:true});
 assert.match(html,/class="katex"/);assert.match(html,/src="\/api\/question-image\/117"/);assert.match(html,/alt="شکل مدار"/);assert.match(html,/question-code-block/);assert.match(html,/language-python/);
 const hostile=renderQuestionMarkdown('![tracker](https://evil.example/track.png)\n\n<script>alert(1)</script>',{revisionId:117,hasImage:true});
 assert.doesNotMatch(hostile,/<img|<script>/);assert.doesNotMatch(renderQuestionMarkdown('![image](attachment)',{revisionId:117,hasImage:false}),/<img/);
 assert.doesNotMatch(renderMarkdown('![image](attachment)'),/<img/);
});
test('typed question specs preserve legacy quizzes, validate options and score reading and true/false',async()=>{
 const db=fixture();try{
  assert.ok(quizOf(JSON.stringify({choices:['A','B','C','D'],correct:4})));
  assert.equal(quizOf(JSON.stringify({format:'true-false',choices:['True','False'],correct:3})),null);
  assert.equal(quizOf(JSON.stringify({format:'reading',choices:['A','B'],correct:1})),null);
  const spec={format:'reading',passage:'A circuit has $V=4$.',choices:['$I=2$','Two'],correct:1};
  const base={kind:'question',title:'Reading pilot test',summary:'Reading pilot',body:'Choose the correct expression.',solution:'The first answer is correct.',field:'electrical',course:'Rich question QA',topic:'Reading',language:'en',difficulty:'easy',refs:''};
  const created=await propose(db,learner,{...base,questionSpec:JSON.stringify(spec)},null);
  await review(db,staff,created.id,'approved','');
  const createdTF=await propose(db,learner,{...base,title:'True false pilot test',questionSpec:JSON.stringify({format:'true-false',choices:['True','False'],correct:2})},null);
  await review(db,staff,createdTF.id,'approved','');
  const started=await assessmentWrite(db,other,'test-start',0,{course:base.course,count:2,minutes:20,negative:'0'});
  const path=['test',String(started.id)];
  const page=(await assessmentPage(db,'test',path,{ui:'fa'},other)).testData;
  assert.equal(page.items.length,2);
  const reading=page.items.find(x=>x.format==='reading'),tf=page.items.find(x=>x.format==='true-false');
  assert.match(reading.passageHtml,/katex/);assert.match(reading.choicesHtml[0],/katex/);assert.equal(tf.choices.length,2);
  assert.ok(page.items.every(x=>!Object.hasOwn(x,'correct')&&!Object.hasOwn(x,'solutionHtml')&&!Object.hasOwn(x,'quiz')));
  await assert.rejects(assessmentWrite(db,other,'test-answer',started.id,{position:tf.position,choice:3}));
  await assessmentWrite(db,other,'test-answer',started.id,{position:reading.position,choice:1});
  await assessmentWrite(db,other,'test-answer',started.id,{position:tf.position,choice:2});
  await assessmentWrite(db,other,'test-submit',started.id,{});
  const done=(await assessmentPage(db,'test',path,{},other)).testData;
  assert.equal(done.report.correct,2);assert.equal(done.report.percent,100);
 }finally{db.close();}
});
