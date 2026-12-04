CREATE TABLE review_events (
  id INTEGER PRIMARY KEY,
  revision_id INTEGER NOT NULL REFERENCES revisions(id),
  actor_id INTEGER NOT NULL REFERENCES users(id),
  action TEXT NOT NULL CHECK(action IN ('submitted','resubmitted','approved','changes','rejected')),
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX events_by_revision ON review_events(revision_id,id);
INSERT INTO review_events(revision_id,actor_id,action,created_at)
  SELECT id,author_id,'submitted',created_at FROM revisions;
INSERT INTO review_events(revision_id,actor_id,action,note,created_at)
  SELECT id,reviewer_id,status,feedback,reviewed_at FROM revisions WHERE reviewer_id IS NOT NULL AND reviewed_at IS NOT NULL;
