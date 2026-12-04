import {requireThat} from './errors.mjs';
import {transaction} from './runtime.mjs';
import {learningPaths,getLearningPath} from './learning-paths.mjs';
import {getCareer,getSkill,careerSkills} from './career-catalog.mjs';
const all=(db,q,...a)=>db.prepare(q).all(...a);
const one=(db,q,...a)=>db.prepare(q).get(...a);
const run=(db,q,...a)=>db.prepare(q).run(...a);
export const planActions=['path-save','path-remove','path-primary','skill-check'];
export async function planWrite(db,user,action,data){
 requireThat(user,'signin',401);
 return transaction(db,async()=>{
  if(action==='skill-check'){
    const s=getSkill(data.skill);requireThat(s,'invalid_fields');
    requireThat(typeof data.checked==='boolean','invalid_fields');
    if(data.checked)await run(db,'INSERT INTO member_skill_checks(user_id,skill_slug) VALUES(?,?) ON CONFLICT(user_id,skill_slug) DO NOTHING',user.id,s.id);
    else await run(db,'DELETE FROM member_skill_checks WHERE user_id=? AND skill_slug=?',user.id,s.id);
    return {checked:data.checked};
  }
  const p=getLearningPath(data.slug);requireThat(p,'invalid_fields');
  if(action==='path-remove'){
    await run(db,'DELETE FROM member_learning_goals WHERE user_id=? AND path_slug=?',user.id,p.slug);
    await run(db,"UPDATE member_preferences SET goal='' WHERE user_id=? AND goal=?",user.id,p.slug);
    return {saved:false};
  }
  requireThat(action==='path-save'||action==='path-primary','missing',404);
  const old=await one(db,'SELECT path_slug FROM member_learning_goals WHERE user_id=? AND path_slug=?',user.id,p.slug);
  const n=await one(db,'SELECT count(*) AS n FROM member_learning_goals WHERE user_id=?',user.id);
  requireThat(old||Number(n.n)<20,'rate_limit',429);
  await run(db,'INSERT INTO member_learning_goals(user_id,path_slug) VALUES(?,?) ON CONFLICT(user_id,path_slug) DO NOTHING',user.id,p.slug);
  if(action==='path-primary')await run(db,'INSERT INTO member_preferences(user_id,goal) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET goal=excluded.goal',user.id,p.slug);
  return {saved:true,primary:action==='path-primary'};
 });
}
// Supporting practice units are explicitly mapped, not claimed to be
// equivalent to academic concepts or accredited course requirements.
const support={
 mathematics:['analytics'],physics:['spreadsheet'],statistics:['python-data','analytics'],'computer-science':['git','linux','python-data'],'computer-engineering':['git','linux','networking'],'electrical-engineering':['spreadsheet','project-scope'],'industrial-engineering':['analytics','scheduling','spreadsheet'],architecture:['architectural-drawing','cad-bim','space-planning'],'civil-engineering':['construction-docs','construction-planning','construction-quality'],'business-management':['market-research','business-model','project-scope'],'accounting-finance':['accounting-basics','spreadsheet','financial-statements'],'visual-communication':['design-foundations','vector-design','image-editing'],'software-engineering':['git','linux','containers','cicd']
};
const roleAliases={
 'graphic-designer':['طراح گرافیک','Graphic design'],'content-creator':['کانتنت کریتور','Content production'],'seo-specialist':['SEO','Search engine optimization'],'digital-marketer':['دیجیتال مارکتینگ','Digital marketing'],'video-editor':['تدوینگر','تدوین ویدیو'],'devops':['مهندسی دواپس','DevOps'],'mlops':['عملیات یادگیری ماشین','MLOps'],'project-manager':['مدیریت پروژه','PM'],'architecture-specialist':['کارشناس طراحی معماری'],'accountant':['حسابداری'],'salesperson':['فروش','Sales'],'senior-financial-specialist':['کارشناس مالی','Finance'],'office-admin':['امور اداری','ICDL','کارشناس اداری'],'construction-execution-engineer':['مجری ساختمان','مدیریت اجرا'],'business-development':['توسعه بازار','BD'],'software-engineering':['برنامه نویسی','مهندسی نرم افزار']
};
// Explicitly recorded reads and personal self-checks only, never inferred mastery.
export async function learningPlans(db,user,only=''){
 const paths=only?learningPaths.filter(p=>p.slug===only):learningPaths;
 const pref=user?await one(db,'SELECT goal FROM member_preferences WHERE user_id=?',user.id):null;
 const saved=user?await all(db,'SELECT path_slug FROM member_learning_goals WHERE user_id=?',user.id):[];
 const checked=user?await all(db,'SELECT skill_slug FROM member_skill_checks WHERE user_id=?',user.id):[];
 const read=user?await all(db,'SELECT entry_id FROM learning_reads WHERE user_id=?',user.id):[];
 const readIds=new Set(read.map(x=>x.entry_id)),checkedIds=new Set(checked.map(x=>x.skill_slug));
 const savedIds=new Set([...saved.map(x=>x.path_slug),...(pref?.goal?[pref.goal]:[])]);
 const titles=[...new Set(paths.filter(p=>!getCareer(p.slug)).flatMap(p=>p.sections.flatMap(s=>s.topics)))];
 const articles=titles.length?await all(db,"SELECT e.id,r.title FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.kind='article' AND r.status='approved' AND r.title IN ("+titles.map(()=>'?').join(',')+") ORDER BY e.id",...titles):[];
 const indexed=new Map();for(const a of articles)if(!indexed.has(a.title))indexed.set(a.title,a.id);
 const links=await all(db,'SELECT l.career_slug,t.slug,t.title,t.en FROM ontology_career_links l JOIN ontology_tags t ON t.slug=l.tag_slug WHERE t.status<>\'historical\' ORDER BY t.title');
 // Related academic views are navigational suggestions, not official program prerequisites.
 const related=await all(db,"SELECT slug,title,en FROM ontology_tags WHERE kind='discipline' AND status<>'historical'");
 const aliases=await all(db,'SELECT tag_slug,alias FROM ontology_aliases');
 const summaries=paths.map(p=>{
   const c=getCareer(p.slug);
   const skillUnit=s=>({key:'skill:'+s.id,title:s.title,en:s.en,route:'skill/'+s.id,available:true,done:checkedIds.has(s.id)});
   const units=c?careerSkills(c).map(skillUnit):
    [...new Set(p.sections.flatMap(s=>s.topics))].map(title=>{const id=indexed.get(title);return {key:id?'entry:'+id:'planned:'+title,title,en:title,route:id?'entry/'+id:'',available:!!id,done:!!id&&readIds.has(id)};});
   if(!c)units.push(...(support[p.slug]||[]).map(getSkill).filter(Boolean).map(skillUnit));
   const tags=c?links.filter(l=>l.career_slug===p.slug).map(({slug,title,en})=>({slug,title,en})):related.filter(t=>t.slug===p.slug);
   const available=units.filter(u=>u.available),done=available.filter(u=>u.done).length;
   // For skills, prefer an available unfinished prerequisite of the first unit.
   const byKey=new Map(units.map(u=>[u.key,u]));
   function first(u,seen=new Set()){
     if(!u||seen.has(u.key))return u;
     seen.add(u.key);
     const s=u.key.startsWith('skill:')?getSkill(u.key.slice(6)):null;
     const prior=s?.prerequisites.map(id=>byKey.get('skill:'+id)).find(v=>v&&!v.done);
     return prior?first(prior,seen):u;
   }
   const next=first(available.find(u=>!u.done))||null;
   return {slug:p.slug,kind:p.kind,title:c?.title||p.title,en:c?.en||p.en,description:c?.description||p.description,enDescription:p.enDescription,group:c?.group||(p.kind==='academic'?'academic':'technology'),aliases:[...(roleAliases[p.slug]||[]),...aliases.filter(a=>a.tag_slug===p.slug).map(a=>a.alias)],tags,units,available:available.length,total:units.length,done,next,saved:savedIds.has(p.slug),primary:pref?.goal===p.slug};
 });
 return {paths:summaries,primary:pref?.goal||'',signedIn:!!user};
}
export async function skillCheck(db,user,skill){
 return user?!!(await one(db,'SELECT skill_slug FROM member_skill_checks WHERE user_id=? AND skill_slug=?',user.id,skill)):false;
}
