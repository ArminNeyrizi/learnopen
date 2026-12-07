-- Render the :records parameter as a bound JSONB value in the importing client.
-- Run one batch in a transaction. The lock serializes retries and creation of the import identity.
SET LOCAL search_path=unipedia,pg_catalog;
SELECT pg_advisory_xact_lock(129144611,41);
INSERT INTO users(name,role,bio)
SELECT 'LearnOpen / OpenStax import','contributor','Source imports for independent editorial review.'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email IS NULL AND name='LearnOpen / OpenStax import');
WITH incoming AS (
 SELECT * FROM jsonb_to_recordset(:records) AS x(book text,key text,page text,version text,kind text,title text,topic text,body text,solution text,quiz text,number text,ref text)
), prepared AS MATERIALIZED (
 SELECT x.*,b.field,b.title AS course,b.license_url,b.authors,b.source_url,
   (SELECT id FROM users WHERE name='LearnOpen / OpenStax import' AND email IS NULL) AS actor,
   nextval(pg_get_serial_sequence('entries','id'))::int AS eid,
   nextval(pg_get_serial_sequence('revisions','id'))::int AS rid
 FROM incoming x JOIN openstax_books b ON b.slug=x.book AND b.version=x.version
 WHERE NOT EXISTS (SELECT 1 FROM openstax_items i WHERE i.book_slug=x.book AND i.source_id=x.key)
), new_entries AS (
 INSERT INTO entries(id,kind,creator_id) SELECT eid,kind,actor FROM prepared RETURNING id
), new_revisions AS (
 INSERT INTO revisions(id,entry_id,author_id,status,title,summary,body,solution,field,course,topic,language,refs,difficulty,quiz)
 SELECT p.rid,e.id,p.actor,'pending',p.title,left(p.course||' · '||p.topic,360),p.body,p.solution,p.field,p.course,p.topic,'en',
   'OpenStax · '||p.course||' | '||p.ref||chr(10)||'Authors and attribution | '||p.source_url||chr(10)||'Source license (adapted to Markdown) | '||p.license_url,'unrated',p.quiz
 FROM prepared p JOIN new_entries e ON e.id=p.eid RETURNING id,entry_id
), saved AS (
 INSERT INTO openstax_items(book_slug,source_id,page_slug,version,entry_id,revision_id,has_answer)
 SELECT p.book,p.key,p.page,p.version,r.entry_id,r.id,(p.solution<>'')::int FROM prepared p JOIN new_revisions r ON r.id=p.rid RETURNING revision_id
), provenance AS (
 INSERT INTO question_sources(revision_id,track,source_kind,source_label,source_url,question_number,rights_note)
 SELECT r.id,'university','licensed',p.course,p.ref,p.number,'OpenStax. Adapted to Markdown. '||p.license_url
 FROM prepared p JOIN new_revisions r ON r.id=p.rid WHERE p.kind='question'
), events AS (
 INSERT INTO review_events(revision_id,actor_id,action,note)
 SELECT r.id,p.actor,'submitted','OpenStax · '||p.version FROM prepared p JOIN new_revisions r ON r.id=p.rid
), tagged AS (
 INSERT INTO entry_ontology_tags(entry_id,tag_slug)
 SELECT p.eid,t.slug FROM prepared p JOIN new_entries e ON e.id=p.eid JOIN ontology_tags t ON t.slug='os-'||p.book
)
SELECT count(*) AS inserted FROM saved;
