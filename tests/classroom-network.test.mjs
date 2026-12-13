import {fixtureCatalog} from './catalog-fixture.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {classWrite,classPage,classFile,adaptivePage} from '../server/classroom.mjs';
import {networkWrite,networkPage,classDiscussion} from '../server/network.mjs';
const actor=(id,role='student')=>({id,role});
const teacher=actor(1),student=actor(2),outsider=actor(3),other=actor(4),reviewer=actor(5,'reviewer');
const future=()=>new Date(Date.now()+86400000).toISOString();
function fixture(){
 const db=new DatabaseSync(':memory:');db.catalog=fixtureCatalog;
 db.exec('PRAGMA foreign_keys=ON');
 for(const f of ['001_initial.sql','002_review_events.sql','003_quiz.sql','004_social_learning.sql','009_classroom_network.sql','012_career_marketplace.sql'])db.exec(readFileSync('migrations/'+f,'utf8'));
 for(let i=1;i<=5;i++)db.prepare('INSERT INTO users(id,name,email) VALUES(?,?,?)').run(i,'Member '+i,'m'+i+'@example.test');
 for(let i=1;i<=3;i++){
  db.prepare('INSERT INTO entries(id,kind,creator_id,demo) VALUES(?,?,1,0)').run(i,i===1?'article':'question');
  db.prepare("INSERT INTO revisions(id,entry_id,author_id,status,title,summary,body,field,course,topic,language) VALUES(?,?,1,'approved',?,'Summary','Body','math','Course','Topic','fa')").run(i,i,'Topic '+i);
  db.prepare('UPDATE entries SET current_id=? WHERE id=?').run(i,i);
 }
 return db;
}
async function classroom(db){
 const c=await classWrite(db,teacher,'class-create',0,{title:'Circuits',description:'Private',term:'Fall'});
 const invite=await classWrite(db,teacher,'class-invite',c.id,{});
 await classWrite(db,student,'class-join',0,{code:invite.code});
 return {id:c.id,code:invite.code};
}
test('private class membership, pinned materials, revocable invite and role checks',async()=>{
 const db=fixture();try{
  const c=await classroom(db);
  assert.notEqual(db.prepare('SELECT digest FROM classroom_invitations').get().digest,c.code);
  await assert.rejects(classPage(db,c.id,outsider,{}));
  await assert.rejects(classWrite(db,student,'class-invite',c.id,{}));
  await assert.rejects(classWrite(db,student,'class-material',c.id,{entryId:1,module:'One'}));
  await classWrite(db,teacher,'class-material',c.id,{entryId:1,module:'One'});
  assert.equal((await classPage(db,c.id,student,{tab:'materials'})).classroom.materials[0].revision_id,1);
  const rotate=await classWrite(db,teacher,'class-invite',c.id,{});
  await assert.rejects(classWrite(db,outsider,'class-join',0,{code:c.code}));
  await classWrite(db,other,'class-join',0,{code:rotate.code});
  await classWrite(db,teacher,'class-member',c.id,{userId:2,action:'remove'});
  await assert.rejects(classPage(db,c.id,student,{}));
  await assert.rejects(classWrite(db,student,'class-join',0,{code:rotate.code}));
  await classWrite(db,teacher,'class-member',c.id,{userId:2,action:'restore'});
  assert.equal((await classPage(db,c.id,student,{})).classroom.role,'student');
 }finally{db.close();}
});
test('submission isolation, private downloads, grade validation and audit',async()=>{
 const db=fixture();try{
  const c=await classroom(db);
  await classWrite(db,other,'class-join',0,{code:c.code});
  const a=await classWrite(db,teacher,'class-assignment',c.id,{title:'Exercise',body:'Solve it',dueAt:future(),maxPoints:20});
  const file={bytes:Buffer.from('fixture'),filename:'document.pdf',mime:'application/pdf'};
  await classWrite(db,student,'class-submit',c.id,{assignmentId:a.id,body:'My answer'},file);
  const s=(await classPage(db,c.id,teacher,{tab:'assignments',assignment:String(a.id)})).classroom.submissions[0];
  assert.ok(s);assert.equal(s.file_data,undefined);
  assert.equal((await classPage(db,c.id,other,{tab:'grades'})).classroom.submissions.length,0);
  await assert.rejects(classFile(db,other,s.id));
  await assert.rejects(classFile(db,outsider,s.id));
  assert.equal((await classFile(db,student,s.id)).bytes.toString(),'fixture');
  await assert.rejects(classWrite(db,student,'class-grade',c.id,{submissionId:s.id,score:20}));
  await assert.rejects(classWrite(db,teacher,'class-grade',c.id,{submissionId:s.id,score:21}));
  await classWrite(db,teacher,'class-grade',c.id,{submissionId:s.id,score:17.1,feedback:'Good'});
  assert.equal((await classPage(db,c.id,student,{tab:'grades'})).classroom.submissions[0].score,17.1);
  assert.equal(db.prepare('SELECT count(*) AS n FROM class_grade_events').get().n,1);
  await assert.rejects(classWrite(db,student,'class-submit',c.id,{assignmentId:a.id,body:'Changed'}));
 }finally{db.close();}
});
test('class posts are not public; reports scoped; reply and vote checks',async()=>{
 const db=fixture();try{
  const c=await classroom(db);
  const p=await networkWrite(db,student,'network-post',0,{classId:c.id,kind:'question',title:'Private',body:'Confidential question'});
  assert.equal((await networkPage(db,'forums',[],{},outsider)).network.posts.length,0);
  await assert.rejects(networkPage(db,'discussion',['discussion',String(p.id)],{},outsider));
  await assert.rejects(networkWrite(db,outsider,'network-reply',p.id,{body:'No'}));
  const r=await networkWrite(db,teacher,'network-reply',p.id,{body:'Answer'});
  await networkWrite(db,student,'network-accept',p.id,{replyId:r.id});
  await networkWrite(db,teacher,'network-vote',p.id,{value:1});
  await networkWrite(db,teacher,'network-vote',p.id,{value:1});
  assert.equal(Number((await classDiscussion(db,c.id,teacher,{})).posts[0].votes),1);
  await networkWrite(db,teacher,'network-report',p.id,{targetType:'post',reason:'incorrect'});
  const report=(await classDiscussion(db,c.id,teacher,{})).reports[0];
  assert.equal((await networkPage(db,'network-reports',[],{},reviewer)).network.reports.length,0);
  await assert.rejects(networkWrite(db,reviewer,'network-review',report.id,{decision:'removed'}));
  await networkWrite(db,teacher,'network-review',report.id,{decision:'removed'});
  assert.equal((await classDiscussion(db,c.id,student,{})).posts.length,0);
 }finally{db.close();}
});
test('opportunities and opt-in practice suggestions',async()=>{
 const db=fixture();try{
  const o=await networkWrite(db,teacher,'opportunity-create',0,{kind:'research',title:'Research project',organization:'Team',location:'Remote',description:'Research',skills:'Math',applyUrl:'https://example.test/research',expiresAt:future()});
  assert.equal((await networkPage(db,'opportunities',[],{kind:'research'},student)).network.opportunities.length,1);
  await assert.rejects(networkWrite(db,student,'opportunity-close',o.id,{}));
  await networkWrite(db,teacher,'opportunity-close',o.id,{});
  assert.equal((await networkPage(db,'opportunities',[],{},student)).network.opportunities.length,0);
  assert.equal((await adaptivePage(db,student)).adaptive.enabled,false);
  db.prepare("INSERT INTO member_preferences(user_id,personalize) VALUES(?,1)").run(student.id);
  db.prepare("INSERT INTO practice_attempts(user_id,entry_id,revision_id,correct) VALUES(?,?,?,0)").run(student.id,2,2);
  const a=(await adaptivePage(db,student)).adaptive;
  assert.equal(a.topics[0].correct,0);
  assert.deepEqual(a.suggestions.map(x=>x.id),[1,3]);
 }finally{db.close();}
});
