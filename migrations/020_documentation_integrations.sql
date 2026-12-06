-- Local application schema. Registration is operator-managed in the MVP.
CREATE TABLE documentation_integrations (
 space_id INTEGER PRIMARY KEY REFERENCES document_spaces(id),
 provider TEXT NOT NULL CHECK(provider IN ('fumadocs')),
 index_url TEXT NOT NULL,
 docs_prefix TEXT NOT NULL,
 proof_token TEXT NOT NULL CHECK(length(proof_token)=64),
 enabled INTEGER NOT NULL DEFAULT 0 CHECK(enabled IN (0,1)),
 generation INTEGER NOT NULL DEFAULT 0 CHECK(generation>=0),
 last_attempt_at TEXT,
 last_success_at TEXT,
 last_result TEXT NOT NULL DEFAULT ''
);
CREATE TABLE documentation_integration_pages (
 space_id INTEGER NOT NULL REFERENCES documentation_integrations(space_id),
 canonical_url TEXT NOT NULL,
 document_id INTEGER NOT NULL UNIQUE REFERENCES documents(id),
 digest TEXT NOT NULL CHECK(length(digest)=64),
 active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
 PRIMARY KEY(space_id,canonical_url)
);
