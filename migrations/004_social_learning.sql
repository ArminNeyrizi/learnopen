CREATE TABLE member_preferences (
  user_id INTEGER PRIMARY KEY REFERENCES users(id),
  goal TEXT NOT NULL DEFAULT '',
  personalize INTEGER NOT NULL DEFAULT 0 CHECK(personalize IN (0,1)),
  share_rank INTEGER NOT NULL DEFAULT 0 CHECK(share_rank IN (0,1))
);
CREATE TABLE content_reactions (
  user_id INTEGER NOT NULL REFERENCES users(id),
  revision_id INTEGER NOT NULL REFERENCES revisions(id),
  value INTEGER NOT NULL CHECK(value IN (-1,1)),
  PRIMARY KEY(user_id,revision_id)
);
CREATE INDEX reaction_revision ON content_reactions(revision_id,value);
CREATE TABLE content_reports (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  revision_id INTEGER NOT NULL REFERENCES revisions(id),
  reason TEXT NOT NULL CHECK(reason IN ('scientific','copyright','inappropriate','spam','duplicate','other')),
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','resolved','dismissed')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_by INTEGER REFERENCES users(id),
  resolved_at TEXT,
  resolution TEXT NOT NULL DEFAULT '',
  UNIQUE(user_id,revision_id)
);
CREATE INDEX report_queue ON content_reports(status,id);
CREATE TABLE friendships (
  user_low INTEGER NOT NULL REFERENCES users(id),
  user_high INTEGER NOT NULL REFERENCES users(id),
  sender_id INTEGER NOT NULL REFERENCES users(id),
  status TEXT NOT NULL CHECK(status IN ('pending','accepted')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(user_low,user_high),
  CHECK(user_low<user_high),
  CHECK(sender_id=user_low OR sender_id=user_high)
);
CREATE INDEX friendship_high ON friendships(user_high,status);
CREATE TABLE member_blocks (
  user_id INTEGER NOT NULL REFERENCES users(id),
  target_id INTEGER NOT NULL REFERENCES users(id),
  PRIMARY KEY(user_id,target_id),
  CHECK(user_id<>target_id)
);
CREATE INDEX block_target ON member_blocks(target_id);
CREATE TABLE learning_reads (
  user_id INTEGER NOT NULL REFERENCES users(id),
  entry_id INTEGER NOT NULL REFERENCES entries(id),
  recorded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(user_id,entry_id)
);
CREATE INDEX reads_by_entry ON learning_reads(entry_id);
CREATE TABLE practice_attempts (
  user_id INTEGER NOT NULL REFERENCES users(id),
  entry_id INTEGER NOT NULL REFERENCES entries(id),
  revision_id INTEGER NOT NULL REFERENCES revisions(id),
  correct INTEGER NOT NULL CHECK(correct IN (0,1)),
  recorded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(user_id,entry_id)
);
CREATE INDEX attempts_by_revision ON practice_attempts(revision_id);
