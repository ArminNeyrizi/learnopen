-- PostgreSQL-only, additive educational core V2.
-- Manual structural migration; do not place in the SQLite auto-migrations directory.
-- Requires the existing unipedia schema. Test on a database branch first.
-- This structural migration was applied to the Neon database already.
-- The official program catalog, learning paths, and educational content live in the database, not Git.
-- On a fresh target, seed/import authorized content through the database separately.
-- Do not rerun this CREATE migration on a database where learnopen_v2 already exists.
BEGIN;

CREATE SCHEMA learnopen_v2;

CREATE TABLE learnopen_v2.sources (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, slug text UNIQUE NOT NULL, title text NOT NULL, url text, source_kind text NOT NULL CHECK(source_kind IN ('official_registry','legacy_database','official_curriculum','other')), note text, created_at timestamptz NOT NULL DEFAULT now());

CREATE TABLE learnopen_v2.knowledge_nodes (slug text PRIMARY KEY, kind text NOT NULL CHECK(kind IN ('discipline','course','topic','concept','resource')), title_fa text NOT NULL CHECK(length(trim(title_fa))>0), title_en text, description_fa text, description_en text, legacy_status text, source_id bigint NOT NULL REFERENCES learnopen_v2.sources(id), created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(slug,kind));

CREATE TABLE learnopen_v2.node_aliases (node_slug text NOT NULL REFERENCES learnopen_v2.knowledge_nodes(slug) ON DELETE CASCADE, alias text NOT NULL CHECK(length(trim(alias))>0), PRIMARY KEY(node_slug,alias));

CREATE TABLE learnopen_v2.edge_types (predicate text PRIMARY KEY, description text NOT NULL, is_symmetric_edge boolean NOT NULL DEFAULT false, acyclic boolean NOT NULL DEFAULT false);

CREATE TABLE learnopen_v2.knowledge_edges (from_slug text NOT NULL REFERENCES learnopen_v2.knowledge_nodes(slug), to_slug text NOT NULL REFERENCES learnopen_v2.knowledge_nodes(slug), predicate text NOT NULL REFERENCES learnopen_v2.edge_types(predicate), source_id bigint NOT NULL REFERENCES learnopen_v2.sources(id), review_status text NOT NULL DEFAULT 'pending' CHECK(review_status IN ('pending','verified','legacy')), PRIMARY KEY(from_slug,to_slug,predicate), CHECK(from_slug<>to_slug));

CREATE INDEX knowledge_edges_target_idx ON learnopen_v2.knowledge_edges(to_slug,predicate);

CREATE FUNCTION learnopen_v2.validate_edge() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,learnopen_v2 AS $$ DECLARE is_symmetric boolean; is_acyclic boolean; BEGIN SELECT is_symmetric_edge,acyclic INTO is_symmetric,is_acyclic FROM edge_types WHERE predicate=NEW.predicate; IF is_symmetric AND NEW.from_slug>=NEW.to_slug THEN RAISE EXCEPTION 'Symmetric edges must be stored in ascending slug order'; END IF; IF is_acyclic THEN PERFORM pg_advisory_xact_lock(hashtext('learnopen_v2.graph.'||NEW.predicate)); IF EXISTS (WITH RECURSIVE reach(slug) AS (SELECT NEW.to_slug UNION SELECT e.to_slug FROM knowledge_edges e JOIN reach r ON e.from_slug=r.slug WHERE e.predicate=NEW.predicate AND NOT (TG_OP='UPDATE' AND e.from_slug=OLD.from_slug AND e.to_slug=OLD.to_slug AND e.predicate=OLD.predicate)) SELECT 1 FROM reach WHERE slug=NEW.from_slug) THEN RAISE EXCEPTION 'Cycle in % relation',NEW.predicate; END IF; END IF; RETURN NEW; END $$;

CREATE TRIGGER validate_edge BEFORE INSERT OR UPDATE ON learnopen_v2.knowledge_edges FOR EACH ROW EXECUTE FUNCTION learnopen_v2.validate_edge();

CREATE TABLE learnopen_v2.universities (slug text PRIMARY KEY,title_fa text NOT NULL,title_en text,website text);

CREATE TABLE learnopen_v2.faculties (slug text PRIMARY KEY, university_slug text NOT NULL REFERENCES learnopen_v2.universities(slug),title_fa text NOT NULL,title_en text);

CREATE TABLE learnopen_v2.degree_levels (slug text PRIMARY KEY,title_fa text NOT NULL,title_en text NOT NULL);

CREATE TABLE learnopen_v2.disciplines (slug text PRIMARY KEY, node_kind text NOT NULL DEFAULT 'discipline' CHECK(node_kind='discipline'), status text NOT NULL CHECK(status IN ('active','inactive')), FOREIGN KEY(slug,node_kind) REFERENCES learnopen_v2.knowledge_nodes(slug,kind), sort_order int NOT NULL UNIQUE CHECK(sort_order>0));

CREATE TABLE learnopen_v2.programs (slug text PRIMARY KEY, faculty_slug text NOT NULL REFERENCES learnopen_v2.faculties(slug), discipline_slug text NOT NULL REFERENCES learnopen_v2.disciplines(slug), degree_slug text NOT NULL REFERENCES learnopen_v2.degree_levels(slug), official_title_fa text NOT NULL, official_status text NOT NULL CHECK(official_status IN ('active','inactive')), specialization_fa text, UNIQUE(faculty_slug,degree_slug,official_title_fa));

CREATE INDEX programs_discipline_idx ON learnopen_v2.programs(discipline_slug);

CREATE TABLE learnopen_v2.curriculums (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,program_slug text NOT NULL REFERENCES learnopen_v2.programs(slug), approval_authority text NOT NULL,approval_date_raw text NOT NULL,source_id bigint NOT NULL REFERENCES learnopen_v2.sources(id),official_pdf_url text, detail_status text NOT NULL DEFAULT 'not_imported' CHECK(detail_status IN ('not_imported','draft','verified')), UNIQUE(program_slug,approval_date_raw,approval_authority));

CREATE TABLE learnopen_v2.courses (slug text PRIMARY KEY,node_kind text NOT NULL DEFAULT 'course' CHECK(node_kind='course'), FOREIGN KEY(slug,node_kind) REFERENCES learnopen_v2.knowledge_nodes(slug,kind));

CREATE TABLE learnopen_v2.curriculum_courses (curriculum_id bigint NOT NULL REFERENCES learnopen_v2.curriculums(id),course_slug text NOT NULL REFERENCES learnopen_v2.courses(slug),official_course_code text,credits numeric CHECK(credits>=0),semester int CHECK(semester>0),requirement_type text CHECK(requirement_type IN ('required','elective','general','foundation','specialized')), PRIMARY KEY(curriculum_id,course_slug));

CREATE INDEX curriculum_courses_course_idx ON learnopen_v2.curriculum_courses(course_slug);

CREATE TABLE learnopen_v2.learning_paths (slug text PRIMARY KEY,discipline_slug text NOT NULL UNIQUE REFERENCES learnopen_v2.disciplines(slug),source_id bigint NOT NULL REFERENCES learnopen_v2.sources(id),readiness text NOT NULL CHECK(readiness IN ('planned','draft','verified')));

CREATE TABLE learnopen_v2.path_sections (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,path_slug text NOT NULL REFERENCES learnopen_v2.learning_paths(slug),position int NOT NULL CHECK(position>0),title_fa text NOT NULL,title_en text, UNIQUE(path_slug,position));

CREATE TABLE learnopen_v2.path_items (section_id bigint NOT NULL REFERENCES learnopen_v2.path_sections(id),position int NOT NULL CHECK(position>0),label text NOT NULL,node_slug text REFERENCES learnopen_v2.knowledge_nodes(slug),PRIMARY KEY(section_id,position));

CREATE TABLE learnopen_v2.content_node_links (entry_id integer NOT NULL REFERENCES unipedia.entries(id) ON DELETE CASCADE,node_slug text NOT NULL REFERENCES learnopen_v2.knowledge_nodes(slug),PRIMARY KEY(entry_id,node_slug));

CREATE INDEX content_node_links_node_idx ON learnopen_v2.content_node_links(node_slug);

CREATE VIEW learnopen_v2.all_content_node_links AS SELECT x.entry_id,x.tag_slug AS node_slug FROM unipedia.entry_ontology_tags x JOIN learnopen_v2.knowledge_nodes n ON n.slug=x.tag_slug JOIN unipedia.entries e ON e.id=x.entry_id UNION SELECT entry_id,node_slug FROM learnopen_v2.content_node_links;

CREATE VIEW learnopen_v2.academic_catalog AS SELECT d.slug,n.title_fa,n.title_en,d.status,d.sort_order,p.slug AS path_slug,p.readiness FROM learnopen_v2.disciplines d JOIN learnopen_v2.knowledge_nodes n ON n.slug=d.slug JOIN learnopen_v2.learning_paths p ON p.discipline_slug=d.slug;

CREATE VIEW learnopen_v2.active_academic_catalog AS SELECT * FROM learnopen_v2.academic_catalog WHERE status='active';

CREATE VIEW learnopen_v2.graph_neighbors AS SELECT from_slug,to_slug,predicate,review_status FROM learnopen_v2.knowledge_edges UNION ALL SELECT e.to_slug,e.from_slug,e.predicate,e.review_status FROM learnopen_v2.knowledge_edges e JOIN learnopen_v2.edge_types t ON t.predicate=e.predicate WHERE t.is_symmetric_edge;

COMMIT;
