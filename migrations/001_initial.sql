CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE COLLATE NOCASE,
  password TEXT,
  role TEXT NOT NULL DEFAULT 'student' CHECK(role IN ('student','contributor','reviewer','admin')),
  bio TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE sessions (
  token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), expires INTEGER NOT NULL
);
CREATE INDEX session_expiry ON sessions(expires);
CREATE TABLE rate_limits (bucket TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE entries (
  id INTEGER PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('article','question')),
  creator_id INTEGER NOT NULL REFERENCES users(id), demo INTEGER NOT NULL DEFAULT 0,
  current_id INTEGER REFERENCES revisions(id)
);
CREATE TABLE files (
  id INTEGER PRIMARY KEY, filename TEXT NOT NULL, mime TEXT NOT NULL, bytes BLOB NOT NULL
);
CREATE TABLE revisions (
  id INTEGER PRIMARY KEY, entry_id INTEGER NOT NULL REFERENCES entries(id),
  author_id INTEGER NOT NULL REFERENCES users(id), base_id INTEGER REFERENCES revisions(id),
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','changes')),
  title TEXT NOT NULL, summary TEXT NOT NULL, body TEXT NOT NULL, solution TEXT NOT NULL DEFAULT '',
  field TEXT NOT NULL, course TEXT NOT NULL, topic TEXT NOT NULL, language TEXT NOT NULL CHECK(language IN ('fa','en')),
  refs TEXT NOT NULL DEFAULT '', file_id INTEGER REFERENCES files(id), difficulty TEXT NOT NULL DEFAULT 'medium',
  reviewer_id INTEGER REFERENCES users(id), feedback TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, reviewed_at TEXT
);
CREATE INDEX revision_history ON revisions(entry_id,status,id);
CREATE INDEX review_queue ON revisions(status,id);
CREATE INDEX author_work ON revisions(author_id,id);
