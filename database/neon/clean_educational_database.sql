-- LearnOpen educational database, isolated from other products.
-- PostgreSQL only. Run once against an EMPTY target database.
-- The live clean database has already been created and populated.
-- This is a manual migration, not an application's SQLite migration.
-- Requires the source database's learnopen_v2 and unipedia schemas.
-- Use a securely supplied psql variable source_url for a READ-ONLY connection
-- to the source. Never commit credentials or educational content.
\set ON_ERROR_STOP on
BEGIN;
CREATE EXTENSION IF NOT EXISTS dblink WITH SCHEMA public;

-- Structure
CREATE SCHEMA catalog;

CREATE SCHEMA knowledge;

CREATE SCHEMA learning;

CREATE SCHEMA content;

CREATE TABLE catalog.sources (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, slug text UNIQUE NOT NULL, title text NOT NULL, url text, source_kind text NOT NULL CHECK(source_kind IN ('official_registry','legacy_database','official_curriculum','other')), note text, created_at timestamptz NOT NULL DEFAULT now());

CREATE TABLE knowledge.nodes (slug text PRIMARY KEY, kind text NOT NULL CHECK(kind IN ('discipline','course','topic','concept','resource')), title_fa text NOT NULL CHECK(length(trim(title_fa))>0), title_en text, description_fa text, description_en text, legacy_status text, source_id bigint NOT NULL REFERENCES catalog.sources(id), created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(slug,kind));

CREATE TABLE knowledge.aliases (node_slug text NOT NULL REFERENCES knowledge.nodes(slug) ON DELETE CASCADE, alias text NOT NULL CHECK(length(trim(alias))>0), PRIMARY KEY(node_slug,alias));

CREATE TABLE knowledge.relation_types (predicate text PRIMARY KEY, description text NOT NULL, is_symmetric_edge boolean NOT NULL DEFAULT false, acyclic boolean NOT NULL DEFAULT false);

CREATE TABLE knowledge.relations (from_slug text NOT NULL REFERENCES knowledge.nodes(slug), to_slug text NOT NULL REFERENCES knowledge.nodes(slug), predicate text NOT NULL REFERENCES knowledge.relation_types(predicate), source_id bigint NOT NULL REFERENCES catalog.sources(id), review_status text NOT NULL DEFAULT 'pending' CHECK(review_status IN ('pending','verified','legacy')), PRIMARY KEY(from_slug,to_slug,predicate), CHECK(from_slug<>to_slug));

CREATE INDEX knowledge_edges_target_idx ON knowledge.relations(to_slug,predicate);

CREATE FUNCTION knowledge.validate_relation() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,knowledge AS $$ DECLARE is_symmetric boolean; is_acyclic boolean; BEGIN SELECT is_symmetric_edge,acyclic INTO is_symmetric,is_acyclic FROM relation_types WHERE predicate=NEW.predicate; IF is_symmetric AND NEW.from_slug>=NEW.to_slug THEN RAISE EXCEPTION 'Symmetric edges must be stored in ascending slug order'; END IF; IF is_acyclic THEN PERFORM pg_advisory_xact_lock(hashtext('learnopen_clean.graph.'||NEW.predicate)); IF EXISTS (WITH RECURSIVE reach(slug) AS (SELECT NEW.to_slug UNION SELECT e.to_slug FROM relations e JOIN reach r ON e.from_slug=r.slug WHERE e.predicate=NEW.predicate AND NOT (TG_OP='UPDATE' AND e.from_slug=OLD.from_slug AND e.to_slug=OLD.to_slug AND e.predicate=OLD.predicate)) SELECT 1 FROM reach WHERE slug=NEW.from_slug) THEN RAISE EXCEPTION 'Cycle in % relation',NEW.predicate; END IF; END IF; RETURN NEW; END $$;

CREATE TRIGGER validate_edge BEFORE INSERT OR UPDATE ON knowledge.relations FOR EACH ROW EXECUTE FUNCTION knowledge.validate_relation();

CREATE TABLE catalog.universities (slug text PRIMARY KEY,title_fa text NOT NULL,title_en text,website text);

CREATE TABLE catalog.faculties (slug text PRIMARY KEY, university_slug text NOT NULL REFERENCES catalog.universities(slug),title_fa text NOT NULL,title_en text);

CREATE TABLE catalog.degree_levels (slug text PRIMARY KEY,title_fa text NOT NULL,title_en text NOT NULL);

CREATE TABLE catalog.disciplines (slug text PRIMARY KEY, node_kind text NOT NULL DEFAULT 'discipline' CHECK(node_kind='discipline'), status text NOT NULL CHECK(status IN ('active','inactive')), FOREIGN KEY(slug,node_kind) REFERENCES knowledge.nodes(slug,kind), sort_order int NOT NULL UNIQUE CHECK(sort_order>0));

CREATE TABLE catalog.programs (slug text PRIMARY KEY, faculty_slug text NOT NULL REFERENCES catalog.faculties(slug), discipline_slug text NOT NULL REFERENCES catalog.disciplines(slug), degree_slug text NOT NULL REFERENCES catalog.degree_levels(slug), official_title_fa text NOT NULL, official_status text NOT NULL CHECK(official_status IN ('active','inactive')), specialization_fa text, UNIQUE(faculty_slug,degree_slug,official_title_fa));

CREATE INDEX programs_discipline_idx ON catalog.programs(discipline_slug);

CREATE TABLE catalog.curricula (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,program_slug text NOT NULL REFERENCES catalog.programs(slug), approval_authority text NOT NULL,approval_date_raw text NOT NULL,source_id bigint NOT NULL REFERENCES catalog.sources(id),official_pdf_url text, detail_status text NOT NULL DEFAULT 'not_imported' CHECK(detail_status IN ('not_imported','draft','verified')), UNIQUE(program_slug,approval_date_raw,approval_authority));

CREATE TABLE catalog.courses (slug text PRIMARY KEY,node_kind text NOT NULL DEFAULT 'course' CHECK(node_kind='course'), FOREIGN KEY(slug,node_kind) REFERENCES knowledge.nodes(slug,kind));

CREATE TABLE catalog.curriculum_courses (curriculum_id bigint NOT NULL REFERENCES catalog.curricula(id),course_slug text NOT NULL REFERENCES catalog.courses(slug),official_course_code text,credits numeric CHECK(credits>=0),semester int CHECK(semester>0),requirement_type text CHECK(requirement_type IN ('required','elective','general','foundation','specialized')), PRIMARY KEY(curriculum_id,course_slug));

CREATE INDEX curriculum_courses_course_idx ON catalog.curriculum_courses(course_slug);

CREATE TABLE learning.paths (slug text PRIMARY KEY,discipline_slug text NOT NULL UNIQUE REFERENCES catalog.disciplines(slug),source_id bigint NOT NULL REFERENCES catalog.sources(id),readiness text NOT NULL CHECK(readiness IN ('planned','draft','verified')));

CREATE TABLE learning.sections (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,path_slug text NOT NULL REFERENCES learning.paths(slug),position int NOT NULL CHECK(position>0),title_fa text NOT NULL,title_en text, UNIQUE(path_slug,position));

CREATE TABLE learning.items (section_id bigint NOT NULL REFERENCES learning.sections(id),position int NOT NULL CHECK(position>0),label text NOT NULL,node_slug text REFERENCES knowledge.nodes(slug),PRIMARY KEY(section_id,position));

CREATE VIEW catalog.academic_catalog AS SELECT d.slug,n.title_fa,n.title_en,d.status,d.sort_order,p.slug AS path_slug,p.readiness FROM catalog.disciplines d JOIN knowledge.nodes n ON n.slug=d.slug JOIN learning.paths p ON p.discipline_slug=d.slug;

CREATE VIEW catalog.active_academic_catalog AS SELECT * FROM catalog.academic_catalog WHERE status='active';

CREATE VIEW knowledge.neighbors AS SELECT from_slug,to_slug,predicate,review_status FROM knowledge.relations UNION ALL SELECT e.to_slug,e.from_slug,e.predicate,e.review_status FROM knowledge.relations e JOIN knowledge.relation_types t ON t.predicate=e.predicate WHERE t.is_symmetric_edge;

CREATE TABLE content.contributors (id bigint PRIMARY KEY, attribution_status text NOT NULL DEFAULT 'unresolved_legacy' CHECK(attribution_status IN ('unresolved_legacy','resolved')) );

CREATE TABLE content.attachments (id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY, filename text NOT NULL, mime_type text NOT NULL, file_bytes bytea, storage_key text);

CREATE TABLE content.entries (id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY, kind text NOT NULL CHECK(kind IN ('question','article')), creator_id bigint NOT NULL REFERENCES content.contributors(id), is_demo boolean NOT NULL DEFAULT false, UNIQUE(id,kind));

CREATE TABLE content.revisions (id bigint GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY, entry_id bigint NOT NULL REFERENCES content.entries(id), author_id bigint NOT NULL REFERENCES content.contributors(id), base_revision_id bigint, status text NOT NULL CHECK(status IN ('pending','approved','rejected','changes')), title text NOT NULL CHECK(btrim(title)<>''), summary text, body text NOT NULL CHECK(btrim(body)<>''), solution text, language text NOT NULL CHECK(language IN ('fa','en')), references_text text, attachment_id bigint REFERENCES content.attachments(id), difficulty text NOT NULL CHECK(difficulty IN ('unrated','easy','medium','hard')), reviewer_id bigint REFERENCES content.contributors(id), feedback text, created_at timestamptz NOT NULL, reviewed_at timestamptz, quiz jsonb CHECK(quiz IS NULL OR jsonb_typeof(quiz)='object'), UNIQUE(entry_id,id), UNIQUE(entry_id,id,status), FOREIGN KEY(entry_id,base_revision_id) REFERENCES content.revisions(entry_id,id) DEFERRABLE INITIALLY DEFERRED, CHECK(id<>base_revision_id));

CREATE INDEX revisions_entry_idx ON content.revisions(entry_id,status,id DESC);

CREATE TABLE content.revision_classification (revision_id bigint PRIMARY KEY REFERENCES content.revisions(id), legacy_field text, legacy_course text, legacy_topic text);

CREATE TABLE content.publications (entry_id bigint PRIMARY KEY,revision_id bigint NOT NULL UNIQUE, approval_status text NOT NULL DEFAULT 'approved' CHECK(approval_status='approved'), FOREIGN KEY(entry_id,revision_id,approval_status) REFERENCES content.revisions(entry_id,id,status));

CREATE TABLE content.entry_nodes (entry_id bigint NOT NULL REFERENCES content.entries(id),node_slug text NOT NULL REFERENCES knowledge.nodes(slug),PRIMARY KEY(entry_id,node_slug));

CREATE INDEX entry_nodes_node_idx ON content.entry_nodes(node_slug,entry_id);

CREATE TABLE content.books (slug text PRIMARY KEY, node_slug text NOT NULL UNIQUE REFERENCES knowledge.nodes(slug),title text NOT NULL, lifecycle text NOT NULL CHECK(lifecycle IN ('live','retired','deprecated','coming_soon')),reader_slug text NOT NULL, edition text NOT NULL,subject_label text,license_url text,authors_text text,outline jsonb NOT NULL,source_url text,page_count integer NOT NULL CHECK(page_count>=0));

CREATE TABLE content.book_items (book_slug text NOT NULL REFERENCES content.books(slug),source_item_id text NOT NULL, page_slug text NOT NULL,edition text NOT NULL,entry_id bigint NOT NULL UNIQUE REFERENCES content.entries(id),revision_id bigint, legacy_revision_id bigint NOT NULL UNIQUE,has_answer boolean NOT NULL,PRIMARY KEY(book_slug,source_item_id),FOREIGN KEY(entry_id,revision_id) REFERENCES content.revisions(entry_id,id));

CREATE TABLE content.question_sources (legacy_revision_id bigint PRIMARY KEY,entry_id bigint NOT NULL,entry_kind text NOT NULL DEFAULT 'question' CHECK(entry_kind='question'),revision_id bigint,track text NOT NULL CHECK(track IN ('general','university','konkur','masters')),source_kind text NOT NULL CHECK(source_kind IN ('original','official','licensed','other')),exam_year smallint CHECK(exam_year BETWEEN 1300 AND 1500),source_label text,source_url text,question_number text,rights_note text,FOREIGN KEY(entry_id,entry_kind) REFERENCES content.entries(id,kind),FOREIGN KEY(entry_id,revision_id) REFERENCES content.revisions(entry_id,id));

CREATE INDEX question_sources_entry_idx ON content.question_sources(entry_id);

CREATE VIEW content.inventory AS SELECT e.id,e.kind,e.is_demo,CASE WHEN p.entry_id IS NOT NULL THEN 'published' WHEN EXISTS(SELECT 1 FROM content.revisions r WHERE r.entry_id=e.id AND r.status='pending') THEN 'pending_review' WHEN EXISTS(SELECT 1 FROM content.revisions r WHERE r.entry_id=e.id) THEN 'unpublished' ELSE 'missing_revision' END AS state,p.revision_id AS published_revision_id FROM content.entries e LEFT JOIN content.publications p ON p.entry_id=e.id;

CREATE VIEW content.published_content AS SELECT e.id AS entry_id,e.kind,r.id AS revision_id,r.title,r.summary,r.body,r.solution,r.language,r.difficulty,r.quiz,r.created_at,r.reviewed_at FROM content.publications p JOIN content.entries e ON e.id=p.entry_id JOIN content.revisions r ON r.id=p.revision_id;

CREATE VIEW content.quality_summary AS SELECT kind,state,count(*) AS records FROM content.inventory GROUP BY kind,state;

-- Source data import (one consistent read-only source snapshot)
SELECT dblink_connect('legacy', :'source_url');
SELECT dblink_exec('legacy','BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
INSERT INTO catalog.sources OVERRIDING SYSTEM VALUE SELECT (jsonb_populate_record(NULL::catalog.sources,x.payload)).* FROM dblink('legacy','SELECT to_jsonb(t) FROM learnopen_v2.sources t') AS x(payload jsonb);

INSERT INTO knowledge.nodes  SELECT (jsonb_populate_record(NULL::knowledge.nodes,x.payload)).* FROM dblink('legacy','SELECT to_jsonb(t) FROM learnopen_v2.knowledge_nodes t') AS x(payload jsonb);

INSERT INTO knowledge.aliases  SELECT (jsonb_populate_record(NULL::knowledge.aliases,x.payload)).* FROM dblink('legacy','SELECT to_jsonb(t) FROM learnopen_v2.node_aliases t') AS x(payload jsonb);

INSERT INTO knowledge.relation_types  SELECT (jsonb_populate_record(NULL::knowledge.relation_types,x.payload)).* FROM dblink('legacy','SELECT to_jsonb(t) FROM learnopen_v2.edge_types t') AS x(payload jsonb);

INSERT INTO knowledge.relations  SELECT (jsonb_populate_record(NULL::knowledge.relations,x.payload)).* FROM dblink('legacy','SELECT to_jsonb(t) FROM learnopen_v2.knowledge_edges t') AS x(payload jsonb);

INSERT INTO catalog.universities  SELECT (jsonb_populate_record(NULL::catalog.universities,x.payload)).* FROM dblink('legacy','SELECT to_jsonb(t) FROM learnopen_v2.universities t') AS x(payload jsonb);

INSERT INTO catalog.faculties  SELECT (jsonb_populate_record(NULL::catalog.faculties,x.payload)).* FROM dblink('legacy','SELECT to_jsonb(t) FROM learnopen_v2.faculties t') AS x(payload jsonb);

INSERT INTO catalog.degree_levels  SELECT (jsonb_populate_record(NULL::catalog.degree_levels,x.payload)).* FROM dblink('legacy','SELECT to_jsonb(t) FROM learnopen_v2.degree_levels t') AS x(payload jsonb);

INSERT INTO catalog.disciplines  SELECT (jsonb_populate_record(NULL::catalog.disciplines,x.payload)).* FROM dblink('legacy','SELECT to_jsonb(t) FROM learnopen_v2.disciplines t') AS x(payload jsonb);

INSERT INTO catalog.programs  SELECT (jsonb_populate_record(NULL::catalog.programs,x.payload)).* FROM dblink('legacy','SELECT to_jsonb(t) FROM learnopen_v2.programs t') AS x(payload jsonb);

INSERT INTO catalog.curricula OVERRIDING SYSTEM VALUE SELECT (jsonb_populate_record(NULL::catalog.curricula,x.payload)).* FROM dblink('legacy','SELECT to_jsonb(t) FROM learnopen_v2.curriculums t') AS x(payload jsonb);

INSERT INTO catalog.courses  SELECT (jsonb_populate_record(NULL::catalog.courses,x.payload)).* FROM dblink('legacy','SELECT to_jsonb(t) FROM learnopen_v2.courses t') AS x(payload jsonb);

INSERT INTO catalog.curriculum_courses  SELECT (jsonb_populate_record(NULL::catalog.curriculum_courses,x.payload)).* FROM dblink('legacy','SELECT to_jsonb(t) FROM learnopen_v2.curriculum_courses t') AS x(payload jsonb);

INSERT INTO learning.paths  SELECT (jsonb_populate_record(NULL::learning.paths,x.payload)).* FROM dblink('legacy','SELECT to_jsonb(t) FROM learnopen_v2.learning_paths t') AS x(payload jsonb);

INSERT INTO learning.sections OVERRIDING SYSTEM VALUE SELECT (jsonb_populate_record(NULL::learning.sections,x.payload)).* FROM dblink('legacy','SELECT to_jsonb(t) FROM learnopen_v2.path_sections t') AS x(payload jsonb);

INSERT INTO learning.items  SELECT (jsonb_populate_record(NULL::learning.items,x.payload)).* FROM dblink('legacy','SELECT to_jsonb(t) FROM learnopen_v2.path_items t') AS x(payload jsonb);

INSERT INTO knowledge.nodes(slug,kind,title_fa,title_en,legacy_status,source_id) SELECT 'os-'||x.slug,'resource',x.title,x.title,x.state,(SELECT id FROM catalog.sources WHERE slug='legacy-unipedia') FROM dblink('legacy','SELECT slug,title,state FROM unipedia.openstax_books') AS x(slug text,title text,state text) ON CONFLICT(slug) DO NOTHING;

INSERT INTO content.contributors(id) SELECT id FROM dblink('legacy','SELECT creator_id AS id FROM unipedia.entries UNION SELECT author_id FROM unipedia.revisions UNION SELECT reviewer_id FROM unipedia.revisions WHERE reviewer_id IS NOT NULL') AS x(id bigint);

INSERT INTO content.attachments(id,filename,mime_type,file_bytes,storage_key) SELECT * FROM dblink('legacy','SELECT id,filename,mime,bytes,object_key FROM unipedia.files') AS x(id bigint,filename text,mime_type text,file_bytes bytea,storage_key text);

INSERT INTO content.entries(id,kind,creator_id,is_demo) SELECT * FROM dblink('legacy','SELECT id,kind,creator_id,(demo=1) FROM unipedia.entries') AS x(id bigint,kind text,creator_id bigint,is_demo boolean);

INSERT INTO content.revisions(id,entry_id,author_id,base_revision_id,status,title,summary,body,solution,language,references_text,attachment_id,difficulty,reviewer_id,feedback,created_at,reviewed_at,quiz) SELECT * FROM dblink('legacy','SELECT id,entry_id,author_id,base_id,status,title,NULLIF(summary,''''),body,NULLIF(solution,''''),language,NULLIF(refs,''''),file_id,difficulty,reviewer_id,NULLIF(feedback,''''),created_at::timestamptz,reviewed_at::timestamptz,NULLIF(quiz,'''')::jsonb FROM unipedia.revisions') AS x(id bigint,entry_id bigint,author_id bigint,base_revision_id bigint,status text,title text,summary text,body text,solution text,language text,references_text text,attachment_id bigint,difficulty text,reviewer_id bigint,feedback text,created_at timestamptz,reviewed_at timestamptz,quiz jsonb);

INSERT INTO content.revision_classification SELECT * FROM dblink('legacy','SELECT id,NULLIF(field,''''),NULLIF(course,''''),NULLIF(topic,'''') FROM unipedia.revisions') AS x(revision_id bigint,legacy_field text,legacy_course text,legacy_topic text);

INSERT INTO content.publications(entry_id,revision_id) SELECT * FROM dblink('legacy','SELECT id,current_id FROM unipedia.entries WHERE current_id IS NOT NULL') AS x(entry_id bigint,revision_id bigint);

INSERT INTO content.entry_nodes SELECT * FROM dblink('legacy','SELECT entry_id,node_slug FROM learnopen_v2.all_content_node_links') AS x(entry_id bigint,node_slug text);

INSERT INTO content.books(slug,node_slug,title,lifecycle,reader_slug,edition,subject_label,license_url,authors_text,outline,source_url,page_count) SELECT * FROM dblink('legacy','SELECT slug,''os-''||slug,title,state,reader_slug,version,field,license_url,authors,outline::jsonb,source_url,page_count FROM unipedia.openstax_books') AS x(slug text,node_slug text,title text,lifecycle text,reader_slug text,edition text,subject_label text,license_url text,authors_text text,outline jsonb,source_url text,page_count int);

INSERT INTO content.book_items(book_slug,source_item_id,page_slug,edition,entry_id,revision_id,legacy_revision_id,has_answer) SELECT * FROM dblink('legacy','SELECT i.book_slug,i.source_id,i.page_slug,i.version,i.entry_id,r.id,i.revision_id,(i.has_answer=1) FROM unipedia.openstax_items i LEFT JOIN unipedia.revisions r ON r.id=i.revision_id') AS x(book_slug text,source_item_id text,page_slug text,edition text,entry_id bigint,revision_id bigint,legacy_revision_id bigint,has_answer boolean);

INSERT INTO content.question_sources(legacy_revision_id,entry_id,revision_id,track,source_kind,exam_year,source_label,source_url,question_number,rights_note) SELECT * FROM dblink('legacy','SELECT s.revision_id,COALESCE(r.entry_id,i.entry_id),r.id,s.track,s.source_kind,s.exam_year,s.source_label,s.source_url,s.question_number,s.rights_note FROM unipedia.question_sources s LEFT JOIN unipedia.revisions r ON r.id=s.revision_id LEFT JOIN unipedia.openstax_items i ON i.revision_id=s.revision_id') AS x(legacy_revision_id bigint,entry_id bigint,revision_id bigint,track text,source_kind text,exam_year smallint,source_label text,source_url text,question_number text,rights_note text);

-- Data normalization and read views
INSERT INTO knowledge.nodes(slug,kind,title_fa,legacy_status,source_id) SELECT 'topic-'||md5(normalized), 'topic', min(label), 'legacy-draft', (SELECT id FROM catalog.sources WHERE slug='legacy-unipedia') FROM (SELECT i.label,lower(regexp_replace(btrim(translate(i.label,'يك','یک')),'[[:space:]]+',' ','g')) normalized FROM learning.items i WHERE i.node_slug IS NULL) labels GROUP BY normalized ON CONFLICT(slug) DO NOTHING;

UPDATE learning.items i SET node_slug=COALESCE((SELECT CASE WHEN count(*)=1 THEN min(n.slug) END FROM knowledge.nodes n WHERE n.kind IN ('course','concept') AND (lower(regexp_replace(btrim(translate(n.title_fa,'يك','یک')),'[[:space:]]+',' ','g'))=lower(regexp_replace(btrim(translate(i.label,'يك','یک')),'[[:space:]]+',' ','g')) OR lower(btrim(n.title_en))=lower(btrim(i.label)))), 'topic-'||md5(lower(regexp_replace(btrim(translate(i.label,'يك','یک')),'[[:space:]]+',' ','g')))) WHERE i.node_slug IS NULL;

ALTER TABLE learning.items ALTER COLUMN node_slug SET NOT NULL;

SELECT setval(pg_get_serial_sequence('catalog.sources','id'),(SELECT max(id) FROM catalog.sources),true);

SELECT setval(pg_get_serial_sequence('catalog.curricula','id'),(SELECT max(id) FROM catalog.curricula),true);

SELECT setval(pg_get_serial_sequence('learning.sections','id'),(SELECT max(id) FROM learning.sections),true);

SELECT setval(pg_get_serial_sequence('content.entries','id'),(SELECT max(id) FROM content.entries),true);

SELECT setval(pg_get_serial_sequence('content.revisions','id'),(SELECT max(id) FROM content.revisions),true);

SELECT setval(pg_get_serial_sequence('content.attachments','id'),(SELECT max(id) FROM content.attachments),true);

CREATE VIEW learning.path_outline AS SELECT p.slug AS path_slug,d.status AS discipline_status,p.readiness,s.position AS section_position,s.title_fa AS section_title,i.position AS item_position,i.label,n.slug AS node_slug,n.kind AS node_kind,n.legacy_status FROM learning.paths p JOIN catalog.disciplines d ON d.slug=p.discipline_slug LEFT JOIN learning.sections s ON s.path_slug=p.slug LEFT JOIN learning.items i ON i.section_id=s.id LEFT JOIN knowledge.nodes n ON n.slug=i.node_slug;

CREATE VIEW catalog.program_inventory AS SELECT u.title_fa AS university,f.title_fa AS faculty,p.official_title_fa AS program,d.status AS learnopen_status,p.official_status,l.title_fa AS degree,c.approval_authority,c.approval_date_raw,c.detail_status,c.official_pdf_url FROM catalog.programs p JOIN catalog.faculties f ON f.slug=p.faculty_slug JOIN catalog.universities u ON u.slug=f.university_slug JOIN catalog.disciplines d ON d.slug=p.discipline_slug JOIN catalog.degree_levels l ON l.slug=p.degree_slug LEFT JOIN catalog.curricula c ON c.program_slug=p.slug;

CREATE VIEW content.import_exceptions AS SELECT e.id AS entry_id,'missing_revision'::text AS issue FROM content.entries e WHERE NOT EXISTS (SELECT 1 FROM content.revisions r WHERE r.entry_id=e.id) UNION ALL SELECT s.entry_id,'source_revision_missing' FROM content.question_sources s WHERE s.revision_id IS NULL UNION ALL SELECT i.entry_id,'book_item_revision_missing' FROM content.book_items i WHERE i.revision_id IS NULL;

-- Validate record counts before finalizing.
DO $$
DECLARE old_entries bigint; old_revisions bigint; old_links bigint;
BEGIN
  SELECT n INTO old_entries FROM dblink('legacy','SELECT count(*) FROM unipedia.entries') AS x(n bigint);
  SELECT n INTO old_revisions FROM dblink('legacy','SELECT count(*) FROM unipedia.revisions') AS x(n bigint);
  SELECT n INTO old_links FROM dblink('legacy','SELECT count(*) FROM learnopen_v2.all_content_node_links') AS x(n bigint);
  IF old_entries<>(SELECT count(*) FROM content.entries) OR old_revisions<>(SELECT count(*) FROM content.revisions) OR old_links<>(SELECT count(*) FROM content.entry_nodes) THEN
    RAISE EXCEPTION 'Source and target counts differ';
  END IF;
END $$;
SELECT dblink_exec('legacy','COMMIT');
SELECT dblink_disconnect('legacy');
COMMIT;
