import {requireThat} from './errors.mjs';
import {normalize} from './catalog.mjs';
import {getCareer} from './career-catalog.mjs';
import {getLearningPath,learningPaths} from './learning-paths.mjs';

const all=(db,q,...a)=>db.prepare(q).all(...a);
const one=(db,q,...a)=>db.prepare(q).get(...a);
const membership="(t.legacy_field<>'' AND t.legacy_field=r.field AND (t.legacy_course='' OR t.legacy_course=r.course) OR EXISTS(SELECT 1 FROM entry_ontology_tags x WHERE x.entry_id=e.id AND x.tag_slug=t.slug))";
export function ontologyFilter(value){
 const slugs=String(value||'').split(',').filter(s=>/^[a-z0-9-]{1,70}$/.test(s)).slice(0,8);
 return [...new Set(slugs)];
}
export function tagPredicate(slugs,kind){
 if(!slugs.length)return '';
 return "EXISTS(SELECT 1 FROM ontology_tags t WHERE t.kind='"+kind+"' AND t.slug IN ("+slugs.map(()=>'?').join(',')+") AND "+membership+")";
}
export async function entryTags(db,id){
 return all(db,"SELECT DISTINCT t.slug,t.title,t.en,t.kind,t.status FROM ontology_tags t JOIN entries e ON e.id=? JOIN revisions r ON r.id=e.current_id WHERE r.status='approved' AND "+membership+" ORDER BY t.kind,t.title",id);
}
export const disciplinePath={mathematics:'mathematics',physics:'physics',statistics:'statistics','computer-science':'computer-science','computer-engineering':'computer-engineering','electrical-engineering':'electrical-engineering','industrial-engineering':'industrial-engineering',architecture:'architecture','civil-engineering':'civil-engineering','business-management':'business-management','accounting-finance':'accounting-finance','visual-communication':'visual-communication'};
export async function ontologyDirectory(db,slug=''){
 const tags=await all(db,"SELECT slug,kind,title,en,description,description_en,status,legacy_field,legacy_course FROM ontology_tags ORDER BY kind,title");
 const aliases=await all(db,"SELECT tag_slug,alias FROM ontology_aliases ORDER BY alias");
 const relations=await all(db,"SELECT from_slug,to_slug,predicate FROM ontology_relations ORDER BY from_slug,to_slug");
 const links=await all(db,"SELECT tag_slug,career_slug FROM ontology_career_links ORDER BY tag_slug,career_slug");
 // Count distinct approved entries, not revisions or relations. Legacy source mappings
 // automatically include future approved entries with matching course/field.
 const counts=await all(db,"SELECT t.slug,e.kind,count(*) AS n FROM entries e JOIN revisions r ON r.id=e.current_id JOIN ontology_tags t ON "+membership+" WHERE r.status='approved' GROUP BY t.slug,e.kind");
 const result=tags.map(t=>({...t,aliases:aliases.filter(a=>a.tag_slug===t.slug).map(a=>a.alias),articles:Number(counts.find(c=>c.slug===t.slug&&c.kind==='article')?.n||0),questions:Number(counts.find(c=>c.slug===t.slug&&c.kind==='question')?.n||0),careerSlugs:links.filter(l=>l.tag_slug===t.slug).map(l=>l.career_slug)}));
 const node=result.find(t=>t.slug===slug);
 if(slug)requireThat(node,'missing',404);
 const selected=node?{...node,related:relations.filter(r=>r.from_slug===slug||r.to_slug===slug).map(r=>({slug:r.from_slug===slug?r.to_slug:r.from_slug,predicate:r.predicate})),paths:[...(disciplinePath[slug]&&getLearningPath(disciplinePath[slug])?[disciplinePath[slug]]:[]),...node.careerSlugs].map(getLearningPath).filter(Boolean).map(p=>({slug:p.slug,title:p.title,en:p.en})),topics:await all(db,"SELECT r.topic,e.kind,count(*) AS n FROM entries e JOIN revisions r ON r.id=e.current_id JOIN ontology_tags t ON t.slug=? AND "+membership+" WHERE r.status='approved' GROUP BY r.topic,e.kind ORDER BY r.topic,e.kind LIMIT 200",slug),examples:await all(db,"SELECT e.id,r.title,r.summary FROM entries e JOIN revisions r ON r.id=e.current_id JOIN ontology_tags t ON t.slug=? AND "+membership+" WHERE r.status='approved' AND e.kind='article' ORDER BY e.id LIMIT 8",slug)}:null;
 return {tags:result,relations,selected};
}
