import { requireThat } from './errors.mjs';
import { renderMarkdown,wikiTarget } from './render.mjs';

// Keep the stored slug and all prior URLs compatible while emitting the new brand URL.
const projectAlias=(ownerId,slug)=>Number(ownerId)===1&&slug==='unipedia-software'?'learnopen-software':slug;

// Public, read-only project packages. Never expose a draft project's spaces.
export async function publishedSpaces(db,ownerId) {
  const rows=await db.prepare(
    "SELECT s.id,s.slug,s.title,s.description,s.license,s.project_id,p.slug AS project_slug,p.title AS project_title,p.description AS project_description,p.kind AS project_kind,(SELECT COUNT(*) FROM documents d WHERE d.space_id=s.id AND EXISTS (SELECT 1 FROM document_revisions v WHERE v.document_id=d.id)) AS page_count FROM document_spaces s LEFT JOIN projects p ON p.id=s.project_id AND p.owner_id=s.owner_id AND p.status='published' WHERE s.owner_id=? AND s.status='published' AND (s.project_id IS NULL OR p.id IS NOT NULL) ORDER BY COALESCE(p.id,s.id),s.id"
  ).all(ownerId);
  return rows.filter(x=>Number(x.page_count)>0).map(x=>({...x,project_slug:projectAlias(ownerId,x.project_slug),page_count:Number(x.page_count)}));
}
const appPaths=new Set(['dashboard','community','leaderboard','questions','articles','subjects','paths','classrooms','forums','opportunities','projects','skills','adaptive','assessments','review-questions','issues','diagram','question-import']);
async function resolveLinks(db,body,locale,ownerId,space,pages){
  const targets=[...new Set(Array.from(body.matchAll(/\[\[([^\[\]\n]{1,120})\]\]/g),m=>wikiTarget(m[1],true).target))].slice(0,200);
  const documentLinks=new Map();
  for(const p of pages){
    const params=new URLSearchParams({tab:'documents',space:space.slug,doc:p.slug});
    if(space.project_slug)params.set('project',space.project_slug);
    documentLinks.set('doc:'+p.slug,'/'+locale+'/profile/'+ownerId+'?'+params.toString());
  }
  for(const target of targets.filter(t=>t.startsWith('app:'))){
    const route=target.slice(4);
    const {getLearningPath,getSkill,getCompetency,resolveCourse}=db.catalog;
    if(appPaths.has(route)||(route.startsWith('course/')&&resolveCourse(route.slice(7)))||(route.startsWith('path/')&&getLearningPath(route.slice(5)))||(route.startsWith('skill/')&&getSkill(route.slice(6)))||(route.startsWith('competency/')&&getCompetency(route.slice(11)))||(/^tag\/[a-z0-9-]{1,70}$/.test(route)))documentLinks.set(target,'/'+locale+'/'+route);
  }
  const terms=targets.filter(t=>t&&!t.startsWith('doc:')&&!t.startsWith('app:'));
  const concepts=new Map();
  if(terms.length){
    const rows=await db.prepare("SELECT e.id,r.title FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.kind='article' AND r.status='approved' AND r.title IN ("+terms.map(()=>'?').join(',')+") ORDER BY e.id").all(...terms);
    for(const row of rows)if(!concepts.has(row.title))concepts.set(row.title,'/'+locale+'/entry/'+row.id);
  }
  return {documentLinks,concepts};
}
export async function profileDocuments(db,ownerId,query,spaces) {
  if(!query.project&&!query.space&&!query.doc)return {space:null,pages:[],selected:null};
  requireThat(spaces.length,'missing',404);
  const scoped=query.project?spaces.filter(s=>projectAlias(ownerId,s.project_slug)===projectAlias(ownerId,query.project)):spaces;
  const space=query.space?scoped.find(s=>s.slug===query.space):scoped[0];
  requireThat(space,'missing',404);
  const pages=await db.prepare(
    "SELECT d.slug,d.section,d.position,v.version,v.title,v.summary,v.published_at FROM documents d JOIN document_revisions v ON v.document_id=d.id AND v.version=(SELECT MAX(a.version) FROM document_revisions a WHERE a.document_id=d.id) WHERE d.space_id=? ORDER BY d.position,d.id"
  ).all(space.id);
  const selected=query.doc?pages.find(p=>p.slug===query.doc):pages[0];
  requireThat(selected,'missing',404);
  const revision=await db.prepare(
    "SELECT v.body FROM documents d JOIN document_revisions v ON v.document_id=d.id WHERE d.space_id=? AND d.slug=? AND v.version=?"
  ).get(space.id,selected.slug,selected.version);
  requireThat(revision,'missing',404);
  const locale=query.ui==='en'?'en':'fa';
  const env=await resolveLinks(db,revision.body,locale,ownerId,space,pages);
  const headings=[];
  const html=renderMarkdown(revision.body,{locale,...env,headings});
  return {space,pages,selected:{...selected,html,headings}};
}
