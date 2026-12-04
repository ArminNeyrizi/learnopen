SET LOCAL search_path=unipedia,pg_catalog;
CREATE TABLE profile_appearance (
  user_id INTEGER PRIMARY KEY REFERENCES users(id),
  headline TEXT NOT NULL DEFAULT '' CHECK(length(headline)<=100),
  accent TEXT NOT NULL DEFAULT 'aurora' CHECK(accent IN ('aurora','ocean','sunset','violet','forest','graphite')),
  avatar_data TEXT NOT NULL DEFAULT '' CHECK(length(avatar_data)<=175000),
  show_connections INTEGER NOT NULL DEFAULT 0 CHECK(show_connections IN (0,1))
);
ALTER TABLE unipedia.profile_appearance ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE unipedia.profile_appearance FROM PUBLIC,anon,authenticated;
DO $profile_role$
BEGIN
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='unipedia_web') THEN
   GRANT SELECT,INSERT,UPDATE ON unipedia.profile_appearance TO unipedia_web;
   CREATE POLICY backend_access ON unipedia.profile_appearance FOR ALL TO unipedia_web USING (true) WITH CHECK (true);
 END IF;
END $profile_role$;
