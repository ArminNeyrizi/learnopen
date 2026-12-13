import {fixtureCatalog} from './catalog-fixture.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {normalize} from '../server/catalog.mjs';
import {catalog,loadPage} from '../server/queries.mjs';
import {ontologyDirectory,entryTags,ontologyFilter} from '../server/ontology.mjs';
import {learningPlans,planWrite,skillCheck} from '../server/learning-plans.mjs';
import {opportunityInput} from '../server/career-market.mjs';
const actor=id=>({id,role:'student'});
function fixture(){
 const db=new DatabaseSync(':memory:');db.catalog=fixtureCatalog;db.exec('PRAGMA foreign_keys=ON');db.function('search_text',{deterministic:true},normalize);
 for(const f of ['001_initial.sql','002_review_events.sql','003_quiz.sql','004_social_learning.sql','009_classroom_network.sql','012_career_marketplace.sql'])db.exec(readFileSync('migrations/'+f,'utf8'));
 for(let i=1;i<=2;i++)db.prepare('INSERT INTO users(id,name,email) VALUES(?,?,?)').run(i,'Member '+i,'m'+i+'@example.test');
 const rows=[['آشنایی با نظریهٔ گراف','computing','ساختمان داده','article','approved'],['مشتق و نرخ تغییر','math','ریاضی عمومی ۱','article','approved'],['احتمال شرطی و قاعدهٔ بیز','statistics','احتمال مقدماتی','article','approved'],['قانون اهم','electrical','مدار الکتریکی ۱','article','approved'],['تمرین مشتق','math','ریاضی عمومی ۱','question','approved'],['مقاله پنهان','math','ریاضی عمومی ۱','article','pending']];
 for(const [i,[title,field,course,kind,status]] of rows.entries()){
   const id=i+1;db.prepare('INSERT INTO entries(id,kind,creator_id,demo) VALUES(?,?,1,0)').run(id,kind);
   db.prepare("INSERT INTO revisions(id,entry_id,author_id,status,title,summary,body,field,course,topic,language) VALUES(?,?,1,?,?,'Summary','Body',?,?,?,'fa')").run(id,id,status,title,field,course,title);
   db.prepare('UPDATE entries SET current_id=? WHERE id=?').run(id,id);
 }
 db.prepare("INSERT INTO member_preferences(user_id,goal,personalize,share_rank) VALUES(1,'devops',1,0)").run();
 db.exec(readFileSync('migrations/014_dynamic_ontology.sql','utf8'));return db;
}
test('shared knowledge: faceted counts, aliases, many-to-many links, approved-only content and legacy filters',async()=>{
 const db=fixture();try{
   const o=await ontologyDirectory(db);assert.equal(o.tags.length,20);
   assert.equal(o.tags.filter(t=>t.kind==='discipline').length,12);
   assert.ok(o.tags.find(t=>t.slug==='circuits-1').aliases.includes('مدار ۱'));
   const graph=await entryTags(db,1);
   for(const slug of ['computer-science','mathematics','industrial-engineering','computer-engineering','data-structures'])assert.ok(graph.some(t=>t.slug===slug),slug);
   assert.deepEqual((await entryTags(db,6)),[]);
   const math=await ontologyDirectory(db,'mathematics');assert.equal(math.selected.articles,3);assert.equal(math.selected.questions,1);
   const any=await catalog(db,{disciplines:'mathematics,computer-science'},'article');
   assert.equal(any.total,3);assert.equal(new Set(any.items.map(x=>x.id)).size,3);
   const intersection=await catalog(db,{disciplines:'mathematics,computer-science',lessons:'data-structures'},'article');
   assert.deepEqual(intersection.items.map(x=>x.id),[1]);
   assert.equal((await catalog(db,{field:'math',course:'ریاضی عمومی ۱'},'article')).total,1);
   assert.equal((await catalog(db,{disciplines:'unknown'},'article')).total,0);
   assert.deepEqual(ontologyFilter('mathematics,mathematics,evil SQL,computer-science'),['mathematics','computer-science']);
   const page=await loadPage(db,['tag','mathematics'],{},null);assert.equal(page.ontology.selected.slug,'mathematics');
   await assert.rejects(ontologyDirectory(db,'unknown'));
   // Changing a tag name does not change content membership.
   db.prepare("UPDATE ontology_tags SET title='ریاضیات جدید' WHERE slug='mathematics'").run();
   assert.equal((await catalog(db,{disciplines:'mathematics'},'article')).total,3);
   assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 }finally{db.close();}
});
test('private multi-goal plan, preserved preferences, shared self-checks and real next steps',async()=>{
 const db=fixture();try{
   const first=await learningPlans(db,actor(1));assert.equal(first.paths.length,28);assert.equal(first.primary,'devops');
   assert.ok(first.paths.find(p=>p.slug==='devops').saved);
   assert.ok(first.paths.find(p=>p.slug==='mathematics').available>0);
   await planWrite(db,actor(1),'path-save',{slug:'mlops'});
   await planWrite(db,actor(1),'path-primary',{slug:'office-admin'});
   const prefs=db.prepare('SELECT goal,personalize,share_rank FROM member_preferences WHERE user_id=1').get();
   assert.equal(prefs.goal,'office-admin');assert.equal(prefs.personalize,1);assert.equal(prefs.share_rank,0);
   await planWrite(db,actor(1),'skill-check',{skill:'git',checked:true});
   const a=await learningPlans(db,actor(1));const mine=a.paths.filter(p=>p.saved);
   assert.equal(mine.length,3);assert.equal(mine.filter(p=>p.primary).length,1);
   for(const slug of ['devops','mlops'])assert.ok(mine.find(p=>p.slug===slug).units.some(u=>u.key==='skill:git'&&u.done));
   const b=await learningPlans(db,actor(2));assert.equal(b.paths.filter(p=>p.saved).length,0);assert.ok(b.paths.every(p=>p.done===0));assert.equal(await skillCheck(db,actor(2),'git'),false);
   assert.ok((await learningPlans(db,null)).paths.every(p=>!p.saved&&p.done===0));
   await assert.rejects(planWrite(db,null,'path-save',{slug:'devops'}));
   await assert.rejects(planWrite(db,actor(1),'path-save',{slug:'unknown'}));
   await assert.rejects(planWrite(db,actor(1),'skill-check',{skill:'git',checked:'yes'}));
   await planWrite(db,actor(1),'skill-check',{skill:'git',checked:false});assert.equal(await skillCheck(db,actor(1),'git'),false);
   db.prepare('INSERT INTO learning_reads(user_id,entry_id) VALUES(1,1)').run();
   const math=(await learningPlans(db,actor(1),'mathematics')).paths[0];assert.ok(math.units.some(u=>u.key==='entry:1'&&u.done));assert.ok(math.next?.available);
   await planWrite(db,actor(1),'path-remove',{slug:'office-admin'});
   assert.equal(db.prepare('SELECT goal FROM member_preferences WHERE user_id=1').get().goal,'');
   assert.equal((await learningPlans(db,actor(1))).paths.filter(p=>p.saved).length,2);
 }finally{db.close();}
});
test('one project can require multiple occupation tags without duplicate skills',()=>{
 const input={structured:'1',realListing:'yes',careerSlugs:['graphic-designer','video-editor'],requiredSkills:['design-foundations','video-story'],requiredCompetencies:['graphic-designer-identity','video-editor-edit'],responsibilities:'Campaign',deliverables:'Media',acceptance:'Review',currency:'IRT',budgetMin:100,budgetMax:200,durationDays:7};
 const spec=opportunityInput(input,'project',fixtureCatalog);
 assert.equal(spec.requirements.filter(r=>r.type==='career').length,2);
 assert.equal(spec.requirements.filter(r=>r.type==='skill').length,2);
 assert.throws(()=>opportunityInput({...input,requiredCompetencies:['devops-delivery']},'project',fixtureCatalog));
 const legacy=opportunityInput({...input,careerSlugs:[],careerSlug:'graphic-designer',requiredCompetencies:[]},'project',fixtureCatalog);
 assert.equal(legacy.requirements.filter(r=>r.type==='career').length,1);
});
