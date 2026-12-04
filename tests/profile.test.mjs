import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import sharp from 'sharp';
import {saveProfile,profileDetails,profileAvatar,cleanAvatar} from '../server/profile.mjs';
import {loadPage} from '../server/queries.mjs';
function fixture(){
 const db=new DatabaseSync(':memory:');db.exec('PRAGMA foreign_keys=ON');
 for(const f of ['001_initial.sql','002_review_events.sql','003_quiz.sql','004_social_learning.sql','005_profile_appearance.sql','006_profile_documents.sql','007_document_projects.sql'])db.exec(readFileSync('migrations/'+f,'utf8'));
 db.prepare('INSERT INTO users(id,name,email) VALUES(?,?,?)').run(1,'Original',null);
 db.prepare('INSERT INTO users(id,name,email) VALUES(?,?,?)').run(2,'Member','member@example.test');
 db.prepare('INSERT INTO users(id,name,email) VALUES(?,?,?)').run(3,'Friend','friend@example.test');
 db.prepare("INSERT INTO entries(id,kind,creator_id,demo) VALUES(1,'article',2,1)").run();
 db.prepare("INSERT INTO revisions(id,entry_id,author_id,status,title,summary,body,field,course,topic,language) VALUES(1,1,1,'approved','Shared article','Summary','Body','math','Course','Topic','fa')").run();
 db.prepare('UPDATE entries SET current_id=1 WHERE id=1').run();
 db.prepare("INSERT INTO friendships(user_low,user_high,sender_id,status) VALUES(2,3,2,'accepted')").run();
 return db;
}
test('credited creator appears on profile without rewriting initial revision; connections private',async()=>{
 const db=fixture();
 const publicPage=await loadPage(db,['profile','2'],{},null);
 assert.equal(publicPage.items[0].creator_name,'Member');
 assert.equal(publicPage.items[0].author,'Original');
 assert.equal(publicPage.profileDetails.counts.articles,1);
 assert.equal(publicPage.profileDetails.friendsCount,null);
 assert.deepEqual(publicPage.profileDetails.friends,[]);
 const own=await profileDetails(db,2,{id:2});
 assert.equal(own.friendsCount,1);assert.equal(own.friends[0].id,3);
 await saveProfile(db,{id:2},{name:'Member',bio:'Bio',headline:'Learner',accent:'ocean',showConnections:'1'},null);
 const after=await profileDetails(db,2,null);
 assert.equal(after.friendsCount,1);assert.deepEqual(after.friends,[]);assert.equal(after.appearance.accent,'ocean');
 db.close();
});
test('photo sanitized, canonical WebP, owner update and removal',async()=>{
 const db=fixture();
 const bytes=await sharp({create:{width:24,height:30,channels:3,background:'#38a'}}).png().toBuffer();
 const avatar=await cleanAvatar({bytes,mimeType:'image/png'});
 await saveProfile(db,{id:2},{name:'Member',bio:'Bio',headline:'Learner',accent:'violet',showConnections:'0'},avatar);
 const meta=await sharp(await profileAvatar(db,2)).metadata();
 assert.equal(meta.format,'webp');assert.equal(meta.width,256);assert.equal(meta.height,256);
 assert.equal((await profileDetails(db,2,null)).appearance.has_avatar,1);
 assert.equal(Object.hasOwn((await profileDetails(db,2,null)).appearance,'avatar_data'),false);
 await assert.rejects(cleanAvatar({bytes,mimeType:'image/svg+xml'}));
 await saveProfile(db,{id:2},{name:'Member',bio:'Bio',headline:'Learner',accent:'violet',showConnections:'0',removeAvatar:'1'},null);
 await assert.rejects(profileAvatar(db,2));db.close();
});
