import assert from 'node:assert/strict';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {checkedUrl,publicIPv4,parseIndex,collectFumadocs} from '../server/docs-integrations/fumadocs.mjs';
import {synchronize} from '../server/docs-integrations/sync.mjs';

const origin='https://publisher.example.org';
const config={space_id:1,provider:'fumadocs',index_url:origin+'/llms.txt',docs_prefix:'/docs',proof_token:'a'.repeat(64),enabled:1,generation:0};
const proof='unipedia-docs:'+config.proof_token+'\n';
const index='# Docs\n\n## Guide\n- [Overview](/docs.md): Intro\n- [Mission](/docs/mission.md): Purpose\n';
function fixture({list=index,mission='# Mission\n\nLearning for everyone.',ownerProof=proof,fail=false}={}){
  return async url=>{
    if(url===origin+'/.well-known/unipedia-docs.txt')return ownerProof;
    if(url===origin+'/llms.txt')return list;
    if(url===origin+'/docs.md')return '# Overview\n\n[Mission](/docs/mission)';
    if(url===origin+'/docs/mission.md'){if(fail)throw Error('Network failed');return mission;}
    throw Error('Unexpected request: '+url);
  };
}
function database(){
  const db=new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys=ON; CREATE TABLE document_spaces(id INTEGER PRIMARY KEY); CREATE TABLE documents(id INTEGER PRIMARY KEY,space_id INTEGER NOT NULL REFERENCES document_spaces(id),slug TEXT NOT NULL,section TEXT NOT NULL,position INTEGER NOT NULL,UNIQUE(space_id,slug),UNIQUE(space_id,position)); CREATE TABLE document_revisions(document_id INTEGER NOT NULL REFERENCES documents(id),version INTEGER NOT NULL,title TEXT NOT NULL,summary TEXT NOT NULL,body TEXT NOT NULL,published_at TEXT NOT NULL,PRIMARY KEY(document_id,version)); INSERT INTO document_spaces VALUES (1),(2);');
  db.exec(readFileSync(new URL('../migrations/020_documentation_integrations.sql',import.meta.url),'utf8'));
  db.prepare('INSERT INTO documentation_integrations(space_id,provider,index_url,docs_prefix,proof_token,enabled) VALUES(?,?,?,?,?,1)').run(1,'fumadocs',config.index_url,config.docs_prefix,config.proof_token);
  db.exec("INSERT INTO documents VALUES(7,1,'index','Existing/Overview',0),(8,1,'mission','Existing/Strategy',1),(9,2,'other','Other',0); INSERT INTO document_revisions VALUES(7,1,'Old index','','Original index','2026-01-01'),(8,1,'Old mission','','Original mission','2026-01-01'),(9,1,'Unrelated','','Unrelated','2026-01-01');");
  db.prepare('INSERT INTO documentation_integration_pages(space_id,canonical_url,document_id,digest) VALUES(?,?,?,?)').run(1,origin+'/docs',7,'0'.repeat(64));
  db.prepare('INSERT INTO documentation_integration_pages(space_id,canonical_url,document_id,digest) VALUES(?,?,?,?)').run(1,origin+'/docs/mission',8,'0'.repeat(64));
  const transaction=async fn=>{db.exec('BEGIN IMMEDIATE');try{const r=await fn(db);db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}};
  const get=()=>({...db.prepare('SELECT * FROM documentation_integrations WHERE space_id=1').get()});
  return {db,transaction,get};
}
test('HTTPS origin, DNS and path validation reject private or foreign addresses',()=>{
  for(const ip of ['127.0.0.1','10.1.2.3','169.254.169.254','192.168.1.2','100.64.1.1','::1','198.18.0.1','203.0.113.1'])assert.equal(publicIPv4(ip),false);
  assert.equal(publicIPv4('8.8.8.8'),true);
  for(const url of ['http://publisher.example.org','https://127.0.0.1','https://u:p@publisher.example.org','https://publisher.example.org:8443','https://publisher.example.org/a%2fb','https://other.example.org/docs.md'])assert.throws(()=>checkedUrl(url,origin));
  assert.equal(checkedUrl('/docs.md',origin).href,origin+'/docs.md');
});
test('index uses canonical page identities, filters foreign URLs, and deduplicates',()=>{
  const rows=parseIndex(index+'- [Duplicate](/docs/mission)\n- [Other](https://other.example.org/docs/other.md)\n- [Out of scope](/private/a.md)\n',config.index_url,'/docs');
  assert.deepEqual(rows.map(x=>x.canonical),[origin+'/docs',origin+'/docs/mission']);
  assert.throws(()=>parseIndex('# Empty',config.index_url,'/docs'));
});
test('publisher proof is mandatory and a partial source never becomes a snapshot',async()=>{
  await assert.rejects(collectFumadocs(config,{read:fixture({ownerProof:'wrong'})}),/authorization/);
  await assert.rejects(collectFumadocs(config,{read:fixture({fail:true})}),/Network failed/);
  const items=await collectFumadocs(config,{read:fixture()});
  assert.equal(items.length,2);
  assert.match(items[0].body,/https:\/\/publisher.example.org\/docs\/mission/);
  assert.match(items[1].digest,/^[a-f0-9]{64}$/);
});
test('adopts existing documents, preserves revision history and avoids duplicate writes',async()=>{
  const {db,transaction,get}=database();
  try{
    assert.deepEqual(await synchronize(get(),{transaction,read:fixture()}),{added:0,updated:2,unchanged:0,withdrawn:0});
    assert.deepEqual(await synchronize(get(),{transaction,read:fixture()}),{added:0,updated:0,unchanged:2,withdrawn:0});
    assert.equal(db.prepare('SELECT count(*) n FROM documents').get().n,3);
    assert.deepEqual(db.prepare('SELECT version FROM document_revisions WHERE document_id=8 ORDER BY version').all().map(r=>r.version),[1,2]);
    assert.equal(db.prepare('SELECT section FROM documents WHERE id=8').get().section,'Existing/Strategy');
    assert.equal(db.prepare('SELECT body FROM document_revisions WHERE document_id=9').get().body,'Unrelated');
    const changed=fixture({mission:'# Mission\n\nUpdated content.'});
    assert.deepEqual(await synchronize(get(),{transaction,read:changed}),{added:0,updated:1,unchanged:1,withdrawn:0});
    assert.equal(db.prepare('SELECT max(version) v FROM document_revisions WHERE document_id=8').get().v,3);
    const stale={...get(),generation:0};
    await assert.rejects(synchronize(stale,{transaction,read:changed}),/changed during fetch/);
    await assert.rejects(synchronize(get(),{transaction,read:fixture({fail:true})}),/Network failed/);
    assert.equal(db.prepare('SELECT max(version) v FROM document_revisions WHERE document_id=8').get().v,3);
    const withdrawn=fixture({list:index.split('- [Mission]')[0]});
    assert.deepEqual(await synchronize(get(),{transaction,read:withdrawn}),{added:0,updated:0,unchanged:1,withdrawn:1});
    assert.equal(db.prepare('SELECT active FROM documentation_integration_pages WHERE document_id=8').get().active,0);
    assert.deepEqual(await synchronize(get(),{transaction,read:changed}),{added:0,updated:1,unchanged:1,withdrawn:0});
    assert.equal(db.prepare('SELECT active FROM documentation_integration_pages WHERE document_id=8').get().active,1);
    assert.equal(db.prepare('SELECT max(version) v FROM document_revisions WHERE document_id=8').get().v,5);
  }finally{db.close();}
});
