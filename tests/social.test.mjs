import {fixtureCatalog} from './catalog-fixture.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {normalize} from '../server/catalog.mjs';
import {socialWrite,entryActivity,memberScore,leaderboard,collaborativeSuggestions,connectionState,loadSocialPage,profileSocial} from '../server/social.mjs';
function fixture(){
 const db=new DatabaseSync(':memory:');db.catalog=fixtureCatalog;
 db.exec('PRAGMA foreign_keys=ON');db.function('search_text',{deterministic:true},normalize);
 for(const file of ['001_initial.sql','002_review_events.sql','003_quiz.sql','004_social_learning.sql','005_profile_appearance.sql','018_assessment_workspace.sql'])db.exec(readFileSync('migrations/'+file,'utf8'));
 for(let i=1;i<=6;i++)db.prepare('INSERT INTO users(id,name,email) VALUES(?,?,?)').run(i,'Member '+i,'m'+i+'@example.test');
 const add=(id,kind,author,demo=0,quiz='')=>{
   db.prepare('INSERT INTO entries(id,kind,creator_id,demo) VALUES(?,?,?,?)').run(id,kind,author,demo);
   db.prepare("INSERT INTO revisions(id,entry_id,author_id,status,title,summary,body,field,course,topic,language,quiz) VALUES(?,?,?,'approved',?,'Summary','Body','math','Course','Topic','fa',?)").run(id,id,author,'Topic '+id,quiz);
   db.prepare('UPDATE entries SET current_id=? WHERE id=?').run(id,id);
 };
 add(1,'article',6);add(2,'article',6);add(3,'article',6);add(4,'question',6,0,JSON.stringify({choices:['a','b','c','d'],correct:2}));
 return db;
}
const user=(id,role='student')=>({id,role});
test('one revision vote, switching and own-content rejection; reports private and independent',async()=>{
 const db=fixture();
 assert.equal((await socialWrite(db,user(1),'reaction',1,{revisionId:1,value:1})).likes,1);
 assert.equal((await socialWrite(db,user(1),'reaction',1,{revisionId:1,value:1})).likes,1);
 const switched=await socialWrite(db,user(1),'reaction',1,{revisionId:1,value:-1});
 assert.deepEqual([switched.likes,switched.dislikes],[0,1]);
 await assert.rejects(socialWrite(db,user(6),'reaction',1,{revisionId:1,value:1}));
 await assert.rejects(socialWrite(db,user(1),'reaction',1,{revisionId:2,value:1}));
 await socialWrite(db,user(1),'report-content',1,{revisionId:1,reason:'scientific',note:'check'});
 await socialWrite(db,user(1),'report-content',1,{revisionId:1,reason:'scientific',note:'check'});
 assert.equal(db.prepare('SELECT count(*) n FROM content_reports').get().n,1);
 await assert.rejects(loadSocialPage(db,'reports',[],{},user(2)));
 await assert.rejects(socialWrite(db,user(6,'reviewer'),'report-review',1,{decision:'resolved',note:'self'}));
 await socialWrite(db,user(2,'reviewer'),'report-review',1,{decision:'resolved',note:'checked'});
 db.close();
});
test('friendship requires acceptance, blocking removes and prevents requests',async()=>{
 const db=fixture();
 assert.equal((await socialWrite(db,user(1),'friend',2,{action:'request'})).state,'outgoing');
 await assert.rejects(socialWrite(db,user(1),'friend',2,{action:'accept'}));
 assert.equal((await socialWrite(db,user(2),'friend',1,{action:'accept'})).state,'accepted');
 await socialWrite(db,user(1),'friend',2,{action:'block'});
 assert.equal(await connectionState(db,2,1),'unavailable');
 await assert.rejects(socialWrite(db,user(2),'friend',1,{action:'request'}));
 await socialWrite(db,user(1),'friend',2,{action:'unblock'});
 assert.equal(await connectionState(db,2,1),'none');db.close();
});
test('first attempt only, author score and opt-in rank',async()=>{
 const db=fixture();
 const a=await socialWrite(db,user(1),'attempt',4,{revisionId:4,choice:2});
 assert.equal(a.points,5);
 assert.equal((await socialWrite(db,user(1),'attempt',4,{revisionId:4,choice:2})).points,0);
 assert.equal((await memberScore(db,1)).learningXP,5);
 assert.equal((await socialWrite(db,user(6),'attempt',4,{revisionId:4,choice:2})).points,0);
 assert.equal((await leaderboard(db,1)).learning.length,0);
 await socialWrite(db,user(1),'preferences',0,{goal:'devops',personalize:false,shareRank:true});
 assert.equal((await leaderboard(db,1)).learning[0].id,1);db.close();
});
test('collaborative suggestions respect opt-in, overlap, distinct peers and blocks',async()=>{
 const db=fixture();
 for(let i=1;i<=4;i++){await socialWrite(db,user(i),'preferences',0,{goal:'',personalize:true,shareRank:false});for(const id of [1,2])await socialWrite(db,user(i),'read',id,{completed:true});if(i!==1)await socialWrite(db,user(i),'read',3,{completed:true});}
 assert.deepEqual((await collaborativeSuggestions(db,1)).map(x=>x.id),[3]);
 await socialWrite(db,user(4),'preferences',0,{goal:'',personalize:false,shareRank:false});
 assert.deepEqual(await collaborativeSuggestions(db,1),[]);
 db.close();
});

test('network discovery is useful without a search and excludes blocked members and seed identities',async()=>{
 const db=fixture();try{
   db.prepare("INSERT INTO users(name) VALUES('Seed publisher')").run();
   db.prepare("INSERT INTO profile_appearance(user_id,headline,accent) VALUES(2,'مدرس مدار','ocean')").run();
   let page=(await loadSocialPage(db,'community',[],{},user(1))).community;
   assert.equal(page.discover.length,5);
   assert.ok(page.discover.every(m=>m.id!==1));
   assert.equal(page.discover.find(m=>m.id===2).headline,'مدرس مدار');
   page=(await loadSocialPage(db,'community',[],{q:'مدار'},user(1))).community;
   assert.deepEqual(page.found.map(m=>m.id),[2]);
   assert.equal(page.found[0].state,'none');
   await socialWrite(db,user(1),'friend',2,{action:'request'});
   page=(await loadSocialPage(db,'community',[],{q:'Member 2'},user(1))).community;
   assert.equal(page.found[0].state,'outgoing');
   await socialWrite(db,user(2),'friend',1,{action:'accept'});
   page=(await loadSocialPage(db,'community',[],{},user(1))).community;
   assert.equal(page.friends[0].status,'accepted');
   assert.ok(!page.discover.some(m=>m.id===2));
   await socialWrite(db,user(2),'friend',1,{action:'block'});
   page=(await loadSocialPage(db,'community',[],{q:'Member 2'},user(1))).community;
   assert.equal(page.found.length,0);
 }finally{db.close();}
});
