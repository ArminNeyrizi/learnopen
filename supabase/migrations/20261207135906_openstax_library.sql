SET LOCAL search_path=unipedia,pg_catalog;
CREATE TABLE openstax_books (
 slug text PRIMARY KEY, title text NOT NULL, state text NOT NULL,
 reader_slug text NOT NULL, version text NOT NULL, field text NOT NULL,
 license_url text NOT NULL, authors text NOT NULL, outline text NOT NULL,
 source_url text NOT NULL, page_count integer NOT NULL CHECK(page_count>=0)
);
CREATE TABLE openstax_items (
 book_slug text NOT NULL REFERENCES openstax_books(slug), source_id text NOT NULL,
 page_slug text NOT NULL, version text NOT NULL,
 entry_id integer NOT NULL UNIQUE REFERENCES entries(id),
 revision_id integer NOT NULL UNIQUE REFERENCES revisions(id),
 has_answer integer NOT NULL CHECK(has_answer IN (0,1)),
 PRIMARY KEY(book_slug,source_id)
);
CREATE INDEX openstax_items_page ON openstax_items(book_slug,page_slug);

ALTER TABLE openstax_books ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON openstax_books FROM PUBLIC,anon,authenticated;
GRANT SELECT ON openstax_books TO unipedia_web;
CREATE POLICY backend_read ON openstax_books FOR SELECT TO unipedia_web USING(true);
ALTER TABLE openstax_items ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON openstax_items FROM PUBLIC,anon,authenticated;
GRANT SELECT ON openstax_items TO unipedia_web;
CREATE POLICY backend_read ON openstax_items FOR SELECT TO unipedia_web USING(true);
