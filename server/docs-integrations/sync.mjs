import {collectFumadocs} from './fumadocs.mjs';

export const adapters=Object.freeze({fumadocs:collectFumadocs});
const now=()=>new Date().toISOString().replace('T',' ').slice(0,19);

// The caller provides a transaction and an approved DB configuration; adapters
// never receive a database handle, and cannot choose a publisher or space.
export async function applySnapshot(db,config,items){
  if(!items.length||new Set(items.map(x=>x.canonical)).size!==items.length)throw new Error('Invalid snapshot');
  const existing=await db.prepare('SELECT document_id,canonical_url,digest,active FROM documentation_integration_pages WHERE space_id=?').all(config.space_id);
  const map=new Map(existing.map(x=>[x.canonical_url,x]));
  let added=0,updated=0,unchanged=0,withdrawn=0;
  let position=Number((await db.prepare('SELECT COALESCE(MAX(position),-1) AS n FROM documents WHERE space_id=?').get(config.space_id)).n)+1;
  for(const item of items){
    let current=map.get(item.canonical);
    if(current&&current.digest===item.digest&&Number(current.active)===1){unchanged++;continue;}
    if(!current){
      const collision=await db.prepare('SELECT id FROM documents WHERE space_id=? AND slug=?').get(config.space_id,item.slug);
      if(collision)throw new Error('Unmapped document collision; operator review required');
      const created=await db.prepare('INSERT INTO documents(space_id,slug,section,position) VALUES(?,?,?,?) RETURNING id').get(config.space_id,item.slug,item.section,position++);
      await db.prepare('INSERT INTO documentation_integration_pages(space_id,canonical_url,document_id,digest,active) VALUES(?,?,?,?,1)').run(config.space_id,item.canonical,created.id,item.digest);
      current={document_id:created.id};added++;
    }else{
      await db.prepare('UPDATE documentation_integration_pages SET digest=?,active=1 WHERE space_id=? AND canonical_url=?').run(item.digest,config.space_id,item.canonical);
      // Preserve stable URLs and positions, but follow source section labels.
      // Existing native document slugs and section hierarchy stay stable.
      updated++;
    }
    const version=Number((await db.prepare('SELECT COALESCE(MAX(version),0) AS n FROM document_revisions WHERE document_id=?').get(current.document_id)).n)+1;
    await db.prepare('INSERT INTO document_revisions(document_id,version,title,summary,body,published_at) VALUES(?,?,?,?,?,?)').run(current.document_id,version,item.title,item.summary,item.body,now());
  }
  const seen=new Set(items.map(x=>x.canonical));
  // An absent page in a complete snapshot gets a tombstone revision. Preserve
  // earlier versions for auditing without displaying withdrawn text as current.
  for(const page of existing){
    if(Number(page.active)!==1||seen.has(page.canonical_url))continue;
    const last=await db.prepare('SELECT version,title FROM document_revisions WHERE document_id=? ORDER BY version DESC LIMIT 1').get(page.document_id);
    await db.prepare('INSERT INTO document_revisions(document_id,version,title,summary,body,published_at) VALUES(?,?,?,?,?,?)').run(page.document_id,Number(last.version)+1,last.title,'Source page withdrawn / صفحه در فهرست منبع نیست','این صفحه دیگر در فهرست مستندات منبع موجود نیست. برای مطالعه نسخه فعلی به [منبع اصلی]('+page.canonical_url+') مراجعه کنید.',now());
    await db.prepare('UPDATE documentation_integration_pages SET active=0 WHERE space_id=? AND canonical_url=?').run(config.space_id,page.canonical_url);
    withdrawn++;
  }
  return {added,updated,unchanged,withdrawn};
}
export async function synchronize(config,{transaction,read}){
  if(Number(config.enabled)!==1||!Object.hasOwn(adapters,config.provider))throw new Error('Integration not approved or disabled');
  const items=await adapters[config.provider](config,{read});
  // No network access inside the write transaction.
  return transaction(async db=>{
    const current=await db.prepare('SELECT space_id,provider,index_url,docs_prefix,proof_token,enabled,generation FROM documentation_integrations WHERE space_id=?').get(config.space_id);
    if(!current||Number(current.enabled)!==1||Number(current.generation)!==Number(config.generation)||['provider','index_url','docs_prefix','proof_token'].some(k=>current[k]!==config[k]))throw new Error('Integration changed during fetch');
    const result=await applySnapshot(db,current,items);
    await db.prepare('UPDATE documentation_integrations SET last_success_at=?,last_attempt_at=?,last_result=?,generation=generation+1 WHERE space_id=?').run(now(),now(),JSON.stringify(result),config.space_id);
    return result;
  });
}
