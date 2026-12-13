import {buildCatalog} from '../server/career-catalog.mjs';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';

// Keep only foreign-key identifiers in common with the deployed catalog.
const db=new DatabaseSync(':memory:');
for(const f of ['001_initial.sql','002_review_events.sql','003_quiz.sql','004_social_learning.sql','009_classroom_network.sql','012_career_marketplace.sql'])db.exec(readFileSync('migrations/'+f,'utf8'));
const entities=db.prepare('SELECT entity_type,entity_slug FROM career_entities').all();
db.close();
const keys=kind=>entities.filter(r=>r.entity_type===kind).map(r=>r.entity_slug);
const rows=[];
const add=(kind,slug,fields)=>rows.push({kind,slug,payload:{slug,title:slug,en:slug,...fields}});
for(const id of keys('skill'))add('skill',id,{id,lesson:'Synthetic lesson used for an isolated catalog test.',example:'Example',exercise:'Task',criteria:'Criterion',prerequisites:[]});
for(const slug of keys('career')){
 const skillIds=slug==='office-admin'?['computer-basics','online-essentials','documents','spreadsheet','presentations','databases','digital-security','teamwork','ai-literacy','office-workflow']:slug==='accountant'?['spreadsheet']:['git'];
 const competencies=keys('competency').filter(id=>id.startsWith(slug+'-')).map(id=>({id,title:id,en:id,skillIds,evidence:'Test'}));
 add('career',slug,{sections:[{skillIds}],competencies,responsibilities:['A','B','C'],job:{brief:'Test'},project:{deliverables:'A',acceptance:'B'}});
 add('path',slug,{kind:'career',sections:[]});
}
for(let i=0;i<13;i++)add('path',['mathematics','electrical-engineering','computer-engineering'][i]||'test-'+i,{kind:'academic',sections:[{topics:['آشنایی با نظریهٔ گراف','مشتق و نرخ تغییر']}]});
add('course','sample',{field:'electrical',course:'Sample',midtermChapters:['1','2','3'],chapters:['1','2','3','4'].map(id=>({id,title:id,en:id,topics:['Topic '+id]}))});
const sample=['نمونه','Sample'];
const sampleCourse=rows.find(x=>x.kind==='course').payload;
for(const key of ['label','title','description','notice','mapTitle','preset','scope'])sampleCourse[key]=sample;
sampleCourse.shortcuts=[];
add('page','home',{featured:'sample',label:sample,title:sample,intro:sample,alt:sample,caption:sample,figure:'Demo',image:'/art/torus-wireframe.svg',featureTitle:sample,featureText:sample});
add('page','guide',{title:sample,sections:[]});
add('page','circuit-equivalents',{copy:Array(35).fill(sample)});
export const fixtureRows=rows;
export const fixtureCatalog=buildCatalog(rows);
