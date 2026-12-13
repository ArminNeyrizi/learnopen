import {fixtureCatalog} from './catalog-fixture.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
const {careers,skills,competencies,getSkill,getCareer,careerSkills,learningPaths,getLearningPath}=fixtureCatalog;
import {careerPage,opportunityInput} from '../server/career-market.mjs';
import {networkWrite,networkPage} from '../server/network.mjs';
const actor=id=>({id,role:'student'});
const employer=actor(1),worker=actor(2),other=actor(3),outsider=actor(4);
const future=()=>new Date(Date.now()+86400000).toISOString();
function fixture(){
 const db=new DatabaseSync(':memory:');db.catalog=fixtureCatalog;db.exec('PRAGMA foreign_keys=ON');
 for(const f of ['001_initial.sql','002_review_events.sql','003_quiz.sql','004_social_learning.sql','009_classroom_network.sql','012_career_marketplace.sql'])db.exec(readFileSync('migrations/'+f,'utf8'));
 for(let i=1;i<=4;i++)db.prepare('INSERT INTO users(id,name,email) VALUES(?,?,?)').run(i,'Member '+i,'m'+i+'@example.test');
 return db;
}
function listing(kind='project',extra={}){
 return {structured:'1',realListing:'yes',kind,title:'Authorized project test',organization:'Synthetic test fixture',location:'Remote',description:'Fixture only',responsibilities:'Create a document',careerSlug:'office-admin',requiredSkills:['documents','spreadsheet'],preferredSkills:['digital-security'],requiredCompetencies:['office-admin-office-digital'],currency:'IRT',budgetMin:100,budgetMax:200,durationDays:7,deliverables:'Document and workbook',acceptance:'Correct formulas and readable layout',expiresAt:future(),...extra};
}
test('career catalog has unique IDs, all 15 paths, complete learning content and valid acyclic prerequisites',async()=>{
 assert.equal(careers.length,15);assert.equal(skills.length,56);assert.equal(competencies.length,30);
 assert.equal(new Set(skills.map(s=>s.id)).size,skills.length);
 assert.equal(new Set(competencies.map(c=>c.id)).size,competencies.length);
 assert.equal(new Set(learningPaths.map(c=>c.slug)).size,learningPaths.length);
 function visit(id,stack){assert.ok(getSkill(id));assert.ok(!stack.has(id),'cycle '+id);for(const p of getSkill(id).prerequisites)visit(p,new Set([...stack,id]));}
 for(const s of skills){assert.ok(s.lesson.length>40&&s.example&&s.exercise&&s.criteria);visit(s.id,new Set());}
 for(const c of careers){
  assert.ok(getLearningPath(c.slug));assert.ok(c.responsibilities.length>=3&&c.job.brief&&c.project.deliverables&&c.project.acceptance);
  for(const s of c.sections)for(const id of s.skillIds)assert.ok(getSkill(id));
  for(const k of c.competencies){assert.ok(k.evidence);for(const id of k.skillIds)assert.ok(getSkill(id));}
  assert.equal(new Set(careerSkills(c).map(s=>s.id)).size,careerSkills(c).length);
 }
 const office=careerSkills(getCareer('office-admin')).map(s=>s.id);
 for(const id of ['computer-basics','online-essentials','documents','spreadsheet','presentations','databases','digital-security','teamwork','ai-literacy','office-workflow'])assert.ok(office.includes(id),id);
 const db=fixture();try{
   assert.equal(db.prepare('SELECT count(*) AS n FROM career_entities').get().n,101);
   const detail=(await careerPage(db,'skill','spreadsheet',{})).careerData;
   assert.ok(detail.roles.some(r=>r.slug==='office-admin')&&detail.roles.some(r=>r.slug==='accountant'));
   assert.equal((await careerPage(db,'competency','office-admin-office-digital',{})).careerData.career.slug,'office-admin');
   assert.equal((await networkPage(db,'projects',[],{examples:'1'},null)).network.examples.length,15);
   assert.equal((await networkPage(db,'opportunities',[],{examples:'1'},null)).network.examples.length,15);
   assert.equal((await networkPage(db,'opportunities',[],{},null)).network.opportunities.length,0);
 }finally{db.close();}
});
test('requirements are real entities; public filtering; no fabricated live listing or invalid structured requirement',async()=>{
 const db=fixture();try{
   await assert.rejects(networkWrite(db,employer,'opportunity-create',0,listing('job',{realListing:'no'})));
   await assert.rejects(networkWrite(db,employer,'opportunity-create',0,listing('job',{requiredSkills:['unknown']})));
   await assert.rejects(networkWrite(db,employer,'opportunity-create',0,listing('job',{requiredSkills:['spreadsheet'],preferredSkills:['spreadsheet']})));
   await assert.rejects(networkWrite(db,employer,'opportunity-create',0,listing('job',{requiredCompetencies:['devops-delivery']})));
   const o=await networkWrite(db,employer,'opportunity-create',0,listing('job'));
   const item=(await networkPage(db,'opportunity',['opportunity',String(o.id)],{},null)).network.opportunity;
   assert.equal(item.requirements.length,5);assert.equal(item.spec.currency,null);
   assert.equal(item.requirements.find(r=>r.entity_slug==='spreadsheet').priority,'required');
   assert.equal(item.requirements.find(r=>r.entity_slug==='digital-security').priority,'preferred');
   assert.equal((await networkPage(db,'opportunities',[],{career:'office-admin',skill:'spreadsheet'},null)).network.opportunities.length,1);
   assert.equal((await networkPage(db,'opportunities',[],{career:'devops'},null)).network.opportunities.length,0);
   assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 }finally{db.close();}
});
test('project quote privacy, owner decision, single award, closed projects and legacy collaboration',async()=>{
 const db=fixture();try{
   await assert.rejects(networkWrite(db,employer,'opportunity-create',0,listing('project',{budgetMax:10})));
   const p=await networkWrite(db,employer,'opportunity-create',0,listing());
   const path=['opportunity',String(p.id)];
   const bid={amount:150,durationDays:5,message:'Private evidence'};
   await assert.rejects(networkWrite(db,employer,'project-propose',p.id,bid));
   await networkWrite(db,worker,'project-propose',p.id,bid);
   await networkWrite(db,other,'project-propose',p.id,{...bid,message:'Other confidential bid'});
   const view=async user=>(await networkPage(db,'opportunity',path,{},user)).network;
   assert.equal((await view(null)).proposals.length,0);
   assert.equal((await view(outsider)).proposals.length,0);
   assert.equal((await view(worker)).proposals.length,1);
   assert.equal((await view(worker)).proposals[0].message,'Private evidence');
   assert.equal((await view(employer)).proposals.length,2);
   assert.ok(!JSON.stringify((await networkPage(db,'projects',[],{},null)).network.opportunities).includes('Private evidence'));
   await assert.rejects(networkWrite(db,worker,'project-decide',p.id,{applicantId:other.id,decision:'accepted'}));
   await networkWrite(db,worker,'project-withdraw',p.id,{});
   assert.equal((await view(worker)).proposals[0].status,'withdrawn');
   await networkWrite(db,worker,'project-propose',p.id,{...bid,amount:160});
   await networkWrite(db,employer,'project-decide',p.id,{applicantId:worker.id,decision:'accepted'});
   assert.equal((await view(worker)).proposals[0].status,'accepted');
   assert.equal((await view(other)).proposals[0].status,'declined');
   assert.equal((await view(employer)).open,false);
   assert.equal((await networkPage(db,'projects',[],{},null)).network.opportunities.length,0);
   await assert.rejects(networkWrite(db,employer,'project-decide',p.id,{applicantId:other.id,decision:'accepted'}));
   await assert.rejects(networkWrite(db,outsider,'project-propose',p.id,bid));
   const legacy=await networkWrite(db,employer,'opportunity-create',0,{kind:'project',title:'Collaboration',organization:'Fixture',location:'Remote',description:'Legacy',expiresAt:future()});
   assert.equal((await networkPage(db,'opportunity',['opportunity',String(legacy.id)],{},null)).network.opportunity.spec,null);
   await assert.rejects(networkWrite(db,worker,'project-propose',legacy.id,bid));
   assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
 }finally{db.close();}
});

test('published catalog uses latest visible revision and ignores drafts and future records',async()=>{
 const {publishedCatalog}=await import('../server/career-catalog.mjs');
 const {fixtureRows}=await import('./catalog-fixture.mjs');
 const db=new DatabaseSync(':memory:');
 try {
   db.function('now',()=>10);
   db.exec('CREATE TABLE catalog_revisions(kind,slug,version,position,payload,published_at)');
   const insert=db.prepare('INSERT INTO catalog_revisions VALUES (?,?,?,?,?,?)');
   for(const [i,row] of fixtureRows.entries())insert.run(row.kind,row.slug,1,i,JSON.stringify(row.payload),1);
   for(const [version,time] of [[2,5],[3,null],[4,11]])insert.run('page','guide',version,0,JSON.stringify({slug:'guide',version}),time);
   assert.equal((await publishedCatalog(db)).pages.guide.version,2);
   insert.run('page','guide',5,0,JSON.stringify({slug:'guide',version:5}),9);
   assert.equal((await publishedCatalog(db)).pages.guide.version,5);
 }finally{db.close()}
});
