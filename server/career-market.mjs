import {requireThat,textValue} from './errors.mjs';
import {getCareer,getSkill,getCompetency,careerSkills,careers,skills,skillCareers,referenceLinks,skillReferences} from './career-catalog.mjs';
import {one,all,run,validId,intId,now,blocked,field} from './classroom.mjs';
export const marketplaceActions=['project-propose','project-withdraw','project-decide'];
export function catalogChoices(){return {careers:careers.map(c=>({slug:c.slug,title:c.title,en:c.en,group:c.group,skillIds:careerSkills(c).map(s=>s.id),competencies:c.competencies.map(x=>({id:x.id,title:x.title,en:x.en}))})),skills:skills.map(s=>({id:s.id,title:s.title,en:s.en}))};}
function ids(value,max){
 if(value==null||value==='')return [];
 let a=value;if(typeof a==='string'){try{a=JSON.parse(a)}catch{requireThat(false,'invalid_fields')}}
 requireThat(Array.isArray(a)&&a.length<=max&&a.every(x=>typeof x==='string'&&/^[a-z0-9-]{1,100}$/.test(x)),'invalid_fields');
 return [...new Set(a)];
}
const integer=(v,min,max)=>{requireThat(v!==''&&v!=null,'invalid_fields');const n=Number(v);requireThat(Number.isSafeInteger(n)&&n>=min&&n<=max,'invalid_fields');return n;};
export function opportunityInput(data,kind){
 const structured=data.structured==='1'||data.structured===true||data.careerSlug||data.careerSlugs||data.requiredSkills||data.preferredSkills||data.requiredCompetencies;
 if(!structured)return null; // Legacy collaboration listings remain valid and non-biddable.
 requireThat(data.realListing==='yes'||data.realListing===true,'invalid_fields');
 const legacy=textValue(data.careerSlug,100,false);
 const careerSlugs=[...new Set([...ids(data.careerSlugs,8),...(legacy?[legacy]:[])])];
 requireThat(careerSlugs.length<=8&&careerSlugs.every(x=>getCareer(x)),'invalid_fields');
 const req=ids(data.requiredSkills,30),pref=ids(data.preferredSkills,30),competences=ids(data.requiredCompetencies,12);
 requireThat(req.length+pref.length<=30&&req.every(x=>!pref.includes(x)),'invalid_fields');
 requireThat([...req,...pref].every(x=>getSkill(x))&&competences.every(x=>getCompetency(x)&&(!careerSlugs.length||careerSlugs.includes(getCompetency(x).careerSlug))),'invalid_fields');
 requireThat(careerSlugs.length||req.length||pref.length||competences.length,'invalid_fields');
 const responsibilities=field(data,'responsibilities',5000,true);
 const deliverables=field(data,'deliverables',5000,kind==='project');
 const acceptance=field(data,'acceptance',4000,kind==='project');
 let currency=null,min=null,max=null,days=null;
 if(kind==='project'){
   currency=field(data,'currency',3);requireThat(['IRT','USD','EUR'].includes(currency),'invalid_fields');
   min=integer(data.budgetMin,1,2000000000);max=integer(data.budgetMax,min,2000000000);
   days=integer(data.durationDays,1,365);
 }
 const requirements=[...careerSlugs.map(slug=>({type:'career',slug,priority:'required'})),...req.map(x=>({type:'skill',slug:x,priority:'required'})),...pref.map(x=>({type:'skill',slug:x,priority:'preferred'})),...competences.map(x=>({type:'competency',slug:x,priority:'required'}))];
 return {responsibilities,deliverables,acceptance,currency,min,max,days,requirements};
}
export async function saveOpportunitySpec(db,id,spec){
 if(!spec)return;
 await run(db,'INSERT INTO opportunity_specs(opportunity_id,responsibilities,deliverables,acceptance,currency,budget_min,budget_max,duration_days) VALUES(?,?,?,?,?,?,?,?)',id,spec.responsibilities,spec.deliverables,spec.acceptance,spec.currency,spec.min,spec.max,spec.days);
 for(const r of spec.requirements)await run(db,'INSERT INTO opportunity_requirements(opportunity_id,entity_type,entity_slug,priority) VALUES(?,?,?,?)',id,r.type,r.slug,r.priority);
}
export async function enrichOpportunities(db,items){
 if(!items.length)return items;
 const params=items.map(o=>o.id),marks=params.map(()=>'?').join(',');
 const specs=await all(db,'SELECT * FROM opportunity_specs WHERE opportunity_id IN ('+marks+')',...params);
 const reqs=await all(db,'SELECT r.*,e.title FROM opportunity_requirements r JOIN career_entities e ON e.entity_type=r.entity_type AND e.entity_slug=r.entity_slug WHERE r.opportunity_id IN ('+marks+') ORDER BY CASE r.entity_type WHEN \'career\' THEN 0 WHEN \'skill\' THEN 1 ELSE 2 END,r.priority,r.entity_slug',...params);
 return items.map(o=>({...o,spec:specs.find(s=>s.opportunity_id===o.id)||null,requirements:reqs.filter(r=>r.opportunity_id===o.id)}));
}
async function projectRow(db,id,user){
 requireThat(validId(id),'missing',404);
 const row=await one(db,"SELECT o.id,o.kind,o.author_id,o.status,o.expires_at,s.currency,s.budget_min,s.budget_max,s.duration_days FROM opportunities o JOIN opportunity_specs s ON s.opportunity_id=o.id WHERE o.id=? AND o.kind='project' AND o.status<>'hidden' AND s.currency IS NOT NULL",id);
 requireThat(row&&(!user||!(await blocked(db,user.id,row.author_id))),'missing',404);
 return row;
}
export async function projectAction(db,user,action,id,data){
 requireThat(user&&validId(user.id),'signin',401);
 const p=await projectRow(db,id,user);
 if(action==='project-propose'){
   requireThat(p.author_id!==user.id,'forbidden',403);
   requireThat(p.status==='open'&&p.expires_at>now(),'conflict',409);
   const amount=integer(data.amount,1,2000000000),days=integer(data.durationDays,1,365),message=field(data,'message',5000);
   const prior=await one(db,'SELECT status FROM project_proposals WHERE opportunity_id=? AND applicant_id=?',id,user.id);
   requireThat(!prior||prior.status==='pending'||prior.status==='withdrawn','conflict',409);
   const n=await one(db,"SELECT count(*) AS n FROM project_proposals WHERE opportunity_id=?",id);
   requireThat(prior||Number(n.n)<200,'rate_limit',429);
   await run(db,"INSERT INTO project_proposals(opportunity_id,applicant_id,amount,duration_days,message) VALUES(?,?,?,?,?) ON CONFLICT(opportunity_id,applicant_id) DO UPDATE SET amount=excluded.amount,duration_days=excluded.duration_days,message=excluded.message,status='pending',created_at=CURRENT_TIMESTAMP",id,user.id,amount,days,message);
   return {ok:true};
 }
 if(action==='project-withdraw'){
   const prior=await one(db,'SELECT status FROM project_proposals WHERE opportunity_id=? AND applicant_id=?',id,user.id);
   requireThat(prior?.status==='pending','conflict',409);
   await run(db,"UPDATE project_proposals SET status='withdrawn' WHERE opportunity_id=? AND applicant_id=?",id,user.id);return {ok:true};
 }
 if(action==='project-decide'){
   requireThat(p.author_id===user.id,'forbidden',403);
   requireThat(p.status==='open'&&p.expires_at>now(),'conflict',409);
   const applicant=intId(data.applicantId),decision=field(data,'decision',20);
   requireThat(['accepted','declined'].includes(decision),'invalid_fields');
   requireThat(!(await blocked(db,user.id,applicant)),'forbidden',403);
   const prior=await one(db,"SELECT applicant_id FROM project_proposals WHERE opportunity_id=? AND applicant_id=? AND status='pending'",id,applicant);
   requireThat(prior,'missing',404);
   await run(db,'UPDATE project_proposals SET status=? WHERE opportunity_id=? AND applicant_id=?',decision,id,applicant);
   if(decision==='accepted'){
     await run(db,"UPDATE project_proposals SET status='declined' WHERE opportunity_id=? AND status='pending'",id);
     await run(db,"UPDATE opportunities SET status='closed' WHERE id=?",id);
   }
   return {ok:true};
 }
 requireThat(false,'missing',404);
}
export async function opportunityDetail(db,row,user){
 const [item]=await enrichOpportunities(db,[row]);
 const uid=user?.id||0,owner=uid===row.author_id;
 let proposals=[];
 if(item.kind==='project'&&item.spec?.currency&&user){
   // Never include proposal text or quotes in the public list or another applicant's SSR payload.
   const where=owner?" AND NOT EXISTS(SELECT 1 FROM member_blocks b WHERE (b.user_id=? AND b.target_id=p.applicant_id) OR (b.target_id=? AND b.user_id=p.applicant_id))":" AND p.applicant_id=?";
   proposals=await all(db,'SELECT p.applicant_id,u.name AS applicant,p.amount,p.duration_days,p.message,p.status,p.created_at FROM project_proposals p JOIN users u ON u.id=p.applicant_id WHERE p.opportunity_id=?'+where+' ORDER BY p.created_at DESC,p.applicant_id LIMIT 200',row.id,uid,...(owner?[uid]:[]));
 }
 return {opportunity:item,proposals,owner,open:row.status==='open'&&row.expires_at>now()};
}
const wikiRelated={
 'scheduling':['آشنایی با نظریهٔ گراف'],
 'ml-evaluation':['احتمال شرطی و قاعدهٔ بیز'],
 'python-data':['احتمال شرطی و قاعدهٔ بیز'],
 'model-serving':['احتمال شرطی و قاعدهٔ بیز'],
 'financial-analysis':['مشتق و نرخ تغییر'],
 'analytics':['احتمال شرطی و قاعدهٔ بیز'],
 'networking':['آشنایی با نظریهٔ گراف'],
 'construction-planning':['انتگرال معین و مساحت']
};
export function marketExamples(query,kind){
 const list=careers.filter(c=>(!query.career||c.slug===query.career)&&(!query.skill||careerSkills(c).some(s=>s.id===query.skill))&&(!query.competency||c.competencies.some(x=>x.id===query.competency)));
 return list.map(c=>({slug:c.slug,title:c.title,en:c.en,group:c.group,job:c.job,project:c.project,skillCount:careerSkills(c).length}));
}
export async function careerPage(db,view,id,query){
 if(view==='skills')return {view,careerData:{skills:skills.map(s=>({id:s.id,title:s.title,en:s.en})),catalog:catalogChoices()}};
 if(view==='skill'){
   const s=getSkill(id);requireThat(s,'missing',404);
   const titles=wikiRelated[id]||[];
   const articles=titles.length?await all(db,"SELECT e.id,r.title,r.summary FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.kind='article' AND r.status='approved' AND r.title IN ("+titles.map(()=>'?').join(',')+")",...titles):[];
   return {view,careerData:{skill:s,relatedSkills:s.prerequisites.map(getSkill).filter(Boolean).map(x=>({id:x.id,title:x.title,en:x.en})),roles:skillCareers(id).map(c=>({slug:c.slug,title:c.title,en:c.en})),articles,source:skillReferences[id]||''}};
 }
 if(view==='competency'){
   const c=getCompetency(id);requireThat(c,'missing',404);
   return {view,careerData:{competency:c,career:getCareer(c.careerSlug),skills:c.skillIds.map(getSkill).filter(Boolean).map(s=>({id:s.id,title:s.title,en:s.en}))}};
 }
 if(view==='career'){
   const c=getCareer(id);requireThat(c,'missing',404);
   return {view,careerData:{career:c,skills:careerSkills(c).map(s=>({id:s.id,title:s.title,en:s.en})),sources:referenceLinks[id]||[],example:['job','project'].includes(query.example)?query.example:''}};
 }
 requireThat(false,'missing',404);
}
