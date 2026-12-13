import {fixtureCatalog} from './catalog-fixture.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {seed} from '../server/seed.mjs';
import {seedDemo} from '../server/demo-seed.mjs';
import {classPage,classFile,adaptivePage} from '../server/classroom.mjs';
import {networkPage,classDiscussion} from '../server/network.mjs';
import {collaborativeSuggestions,leaderboard,loadSocialPage} from '../server/social.mjs';
import {authenticate,viewer} from '../server/auth.mjs';
import {normalize} from '../server/catalog.mjs';

test('isolated synthetic workspace: all migrations, real auth, collaboration and access controls',async()=>{
 const db=new DatabaseSync(':memory:');db.catalog=fixtureCatalog;
 try{
  db.exec('PRAGMA foreign_keys=ON');db.function('search_text',{deterministic:true},normalize);
  for(const name of readdirSync('migrations').filter(x=>x.endsWith('.sql')).sort()){
    db.exec(readFileSync('migrations/'+name,'utf8'));
    if(name==='001_initial.sql')seed(db);
  }
  const password=randomBytes(18).toString('base64url');
  const data=await seedDemo(db,{password});
  assert.equal(data.accounts.length,26);
  assert.equal(data.counts.classrooms,3);
  assert.equal(data.counts.classroom_members,24);
  assert.equal(data.counts.class_materials,9);
  assert.equal(data.counts.class_assignments,9);
  assert.equal(data.counts.class_submissions,30);
  assert.equal(data.counts.class_grade_events,12);
  assert.equal(data.counts.class_sessions,9);
  assert.equal(data.counts.discussion_posts,15);
  assert.equal(data.counts.opportunities,10);
  assert.equal(data.counts.friendships,12);
  assert.ok(data.accounts.every(a=>a.email.endsWith('@unipedia.invalid')));
  const c=data.cohorts[0],student=c.students[0],teacher=c.teacher;
  const req={headers:{},socket:{remoteAddress:'local-test'}},headers={};
  const res={setHeader(k,v){headers[k]=v;}};
  await authenticate(db,req,res,{email:student.email,password},false);
  assert.equal((await viewer(db,{headers:{cookie:headers['Set-Cookie'].split(';')[0]}})).id,student.id);
  const collab=await collaborativeSuggestions(db,student.id);
  assert.ok(collab.some(a=>a.id===c.articles[2].id),'shared behaviour must produce a collaborative suggestion');
  assert.equal((await collaborativeSuggestions(db,c.students[5].id)).length,0);
  const adaptive=(await adaptivePage(db,student)).adaptive;
  assert.ok(adaptive.suggestions.some(s=>s.id===c.questions[1].id),'unattempted same-topic question');
  assert.ok((await leaderboard(db,student.id)).learning.length>0);
  assert.equal((await loadSocialPage(db,'community',[],{},student)).community.friends.length,4);
  const page=(await classPage(db,c.classId,teacher,{tab:'assignments',assignment:String(c.assignments[0])})).classroom;
  const submission=page.submissions.find(s=>s.student_id===student.id);
  assert.ok(submission&&submission.score!==null&&submission.file_name);
  assert.equal((await classFile(db,student,submission.id)).bytes.subarray(0,4).toString(),'%PDF');
  await assert.rejects(classFile(db,c.students[1],submission.id));
  await assert.rejects(classPage(db,c.classId,data.outsider,{}));
  await assert.rejects(networkPage(db,'discussion',['discussion',String(c.privatePost)],{},data.outsider));
  assert.equal((await classDiscussion(db,c.classId,student,{})).posts.length,2);
  assert.equal((await networkPage(db,'forums',[],{},null)).network.posts.length,9);
  assert.equal((await networkPage(db,'opportunities',[],{},null)).network.opportunities.length,8);
  assert.equal((await networkPage(db,'network-reports',[],{},data.reviewer)).network.reports.length,4);
  assert.equal(db.prepare("SELECT count(*) AS n FROM revisions WHERE status='pending'").get().n,3);
  await assert.rejects(seedDemo(db,{password}),/non-empty/);
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 }finally{db.close();}
});
