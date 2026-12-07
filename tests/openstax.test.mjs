import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import test from 'node:test';
import {openstaxLibrary,restrictToBook} from '../server/openstax.mjs';

test('book contents use the current reviewed revision and keep pending entries private', async()=>{
  const db=new DatabaseSync(':memory:');
  try {
    db.exec(`CREATE TABLE entries(id INTEGER PRIMARY KEY,kind TEXT,current_id INTEGER);
      CREATE TABLE revisions(id INTEGER PRIMARY KEY,status TEXT);
      CREATE TABLE ontology_career_links(tag_slug TEXT,entity_type TEXT,career_slug TEXT);
      CREATE TABLE career_entities(entity_type TEXT,entity_slug TEXT,title TEXT);`);
    db.exec(readFileSync('migrations/023_openstax_library.sql','utf8'));
    db.exec(`INSERT INTO openstax_books VALUES('sample','Sample','live','sample','1','math','','','[]','https://example.org',1);
      INSERT INTO revisions VALUES(1,'pending'),(2,'approved'),(3,'approved');
      INSERT INTO entries VALUES(1,'article',NULL),(2,'question',3);
      INSERT INTO openstax_items VALUES('sample','p','section','1',1,1,0),('sample','q','section','1',2,2,1);`);
    const data=await openstaxLibrary(db,'sample');
    assert.deepEqual(data.published.map(x=>[x.kind,x.entry_id,x.n]),[['question',2,1]]);
    assert.equal((await openstaxLibrary(db)).books.length,1);
    await assert.rejects(openstaxLibrary(db,'unknown'),e=>e.status===404);
    const filters=[],args=[];
    restrictToBook({book:'sample',bookPage:'section'},filters,args);
    assert.equal(db.prepare('SELECT count(*) n FROM entries e WHERE '+filters.join(' AND ')).get(...args).n,2);
    assert.equal(db.prepare('SELECT count(*) n FROM entries e WHERE '+filters.join(' AND ')).get('sample','elsewhere').n,0);
  } finally {db.close();}
});
