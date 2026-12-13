import {fixtureCatalog} from './catalog-fixture.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {catalogScope} from '../server/catalog-scope.mjs';
import {studyPage,questionNavigation} from '../server/question-study.mjs';
const circuitCourse=fixtureCatalog.featured;

const filters={field:circuitCourse.field,course:circuitCourse.course,midterm:'1',format:'quiz',track:'university'};
function fixture(){
 const db=new DatabaseSync(':memory:');db.catalog=fixtureCatalog;
 db.exec("CREATE TABLE entries(id INTEGER PRIMARY KEY,kind TEXT,current_id INTEGER);CREATE TABLE revisions(id INTEGER PRIMARY KEY,title TEXT,summary TEXT,body TEXT,solution TEXT,field TEXT,course TEXT,topic TEXT,language TEXT,difficulty TEXT,quiz TEXT,status TEXT,reviewed_at TEXT);CREATE TABLE question_sources(revision_id INTEGER PRIMARY KEY,track TEXT,source_kind TEXT,exam_year INTEGER);CREATE TABLE practice_review(user_id INTEGER,entry_id INTEGER,revision_id INTEGER,last_correct INTEGER,due_at TEXT,PRIMARY KEY(user_id,entry_id));");
 const add=(id,topic,difficulty='easy',kind='question',status='approved',quiz='{}')=>{
  db.prepare('INSERT INTO entries VALUES(?,?,?)').run(id,kind,id);
  db.prepare('INSERT INTO revisions VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)').run(id,'Example '+id,'','Example','Solution',filters.field,filters.course,topic,'fa',difficulty,quiz,status,'2026-01-01');
  if(kind==='question')db.prepare('INSERT INTO question_sources VALUES(?,?,?,?)').run(id,'university','original',1405);
 };
 const a=circuitCourse.chapters[0].topics[0],b=circuitCourse.chapters[1].topics[0],late=circuitCourse.chapters[3].topics[0];
 for(let id=1;id<=22;id++)add(id,id<=11?a:b,id%2?'hard':'easy');
 add(30,a,'easy','article');add(31,a,'easy','question','pending');add(32,late);add(33,a,'easy','question','approved','');
 return db;
}
function item(db,id){return db.prepare('SELECT r.*,e.id AS entry_id FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.id=?').get(id);}
test('study and bank sequences preserve scope, boundaries, and source metadata',async()=>{
 const db=fixture();try{
  const d=await studyPage(db,filters,null);
  assert.equal(d.total,22);assert.equal(d.topics.length,2);assert.equal(d.recommended.id,2);
  assert.equal(d.written,0);assert.equal(d.fresh,22);
  let id=d.topics[0].startId,previous=null;
  for(let i=1;i<=d.total;i++){
   const nav=await questionNavigation(db,item(db,id),{...filters,practice:'study'});
   assert.equal(nav.position,i);assert.equal(nav.total,d.total);assert.equal(nav.previous?.id??null,previous);assert.equal(nav.filters.midterm,'1');assert.equal(nav.mode,'study');
   if(i===1)assert.equal(nav.reference.id,30);
   previous=id;id=nav.next?.id??null;
  }
  assert.equal(id,null);
  const scope=catalogScope(filters,'question',db.catalog);
  const bank=db.prepare('SELECT e.id FROM entries e JOIN revisions r ON r.id=e.current_id '+scope.questionJoin+scope.where+' ORDER BY r.reviewed_at DESC,r.id DESC').all(...scope.args);
  const nav=await questionNavigation(db,item(db,bank[17].id),{...filters,practice:'bank'});
  assert.equal(nav.position,18);assert.equal(nav.next.id,bank[18].id);assert.equal(nav.total,22);
  const fallback=await questionNavigation(db,item(db,2),{course:'missing',practice:'bank'});
  assert.equal(fallback.contextLost,true);assert.equal(fallback.filters.course,filters.course);
  assert.equal((await studyPage(db,{},null)).selected,false);
  assert.equal((await studyPage(db,{course:'missing'},null)).recommended,null);
  assert.equal((await studyPage(db,{...filters,format:'written'},null)).written,1);
 }finally{db.close();}
});
test('review priority is explicit, current-version aware, and private',async()=>{
 const db=fixture();try{
  const insert=db.prepare('INSERT INTO practice_review VALUES(?,?,?,?,?)');
  insert.run(1,21,21,0,'2000-01-01 00:00:00');insert.run(1,20,20,1,'2000-01-01 00:00:00');insert.run(1,19,19,1,'2999-01-01 00:00:00');insert.run(2,2,2,0,'2000-01-01 00:00:00');
  const normal=await studyPage(db,filters,{id:1});
  assert.equal(normal.recommended.id,2);assert.equal(normal.reviewFirst,false);
  const review=await studyPage(db,{...filters,priority:'review'},{id:1});
  assert.equal(review.reviewFirst,true);assert.equal(review.retry,1);assert.equal(review.due,1);assert.equal(review.correct,1);assert.equal(review.recommended.id,21);
  const other=await studyPage(db,{...filters,priority:'review'},{id:2});
  assert.equal(other.retry,1);assert.equal(other.recommended.id,2);
  const guest=await studyPage(db,{...filters,priority:'review'},null);
  assert.equal(guest.retry,0);assert.equal(guest.due,0);assert.equal(guest.reviewFirst,false);
 }finally{db.close();}
});
