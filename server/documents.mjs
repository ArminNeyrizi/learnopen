import { requireThat } from './errors.mjs';
import { renderMarkdown } from './render.mjs';

// The first release is intentionally read-only for application users.
// A revision is an immutable published snapshot. Draft spaces are never returned.
export async function publishedSpaces(db,ownerId) {
  const rows=await db.prepare(
    "SELECT s.id,s.slug,s.title,s.description,s.license,(SELECT COUNT(*) FROM documents d WHERE d.space_id=s.id AND EXISTS (SELECT 1 FROM document_revisions v WHERE v.document_id=d.id)) AS page_count FROM document_spaces s WHERE s.owner_id=? AND s.status='published' ORDER BY s.id"
  ).all(ownerId);
  return rows.filter(x=>Number(x.page_count)>0).map(x=>({...x,page_count:Number(x.page_count)}));
}
export async function profileDocuments(db,ownerId,query,spaces) {
  if(!spaces.length){
    requireThat(!query.space&&!query.doc,'missing',404);
    return {space:null,pages:[],selected:null};
  }
  const space=query.space?spaces.find(s=>s.slug===query.space):spaces[0];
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
  return {space,pages,selected:{...selected,html:renderMarkdown(revision.body,{locale:query.ui==='en'?'en':'fa'})}};
}
