CREATE TABLE IF NOT EXISTS unipedia.catalog_revisions (
  kind text NOT NULL CHECK (kind IN ('course','path','career','skill','page')),
  slug text NOT NULL CHECK (slug ~ '^[a-z0-9-]+$'),
  version integer NOT NULL CHECK (version > 0),
  position integer NOT NULL,
  payload jsonb NOT NULL CHECK (jsonb_typeof(payload)='object'),
  source_commit text NOT NULL,
  published_at timestamptz,
  PRIMARY KEY(kind,slug,version)
);
