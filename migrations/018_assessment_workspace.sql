CREATE TABLE practice_review (
 user_id INTEGER NOT NULL REFERENCES users(id), entry_id INTEGER NOT NULL REFERENCES entries(id), revision_id INTEGER NOT NULL REFERENCES revisions(id),
 last_correct INTEGER NOT NULL CHECK(last_correct IN(0,1)), ever_correct INTEGER NOT NULL CHECK(ever_correct IN(0,1)),
 attempts INTEGER NOT NULL CHECK(attempts>=1), mistakes INTEGER NOT NULL CHECK(mistakes>=0 AND mistakes<=attempts),
 streak INTEGER NOT NULL CHECK(streak>=0), due_at TEXT NOT NULL, last_at TEXT NOT NULL,
 PRIMARY KEY(user_id,entry_id)
);
CREATE INDEX practice_review_due ON practice_review(user_id,due_at,entry_id);
INSERT INTO practice_review(user_id,entry_id,revision_id,last_correct,ever_correct,attempts,mistakes,streak,due_at,last_at)
SELECT user_id,entry_id,revision_id,correct,correct,1,1-correct,correct,recorded_at,recorded_at FROM practice_attempts;
CREATE TABLE practice_tests (
 id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), title TEXT NOT NULL,
 started_at TEXT NOT NULL, ends_at TEXT NOT NULL, submitted_at TEXT,
 negative INTEGER NOT NULL DEFAULT 1 CHECK(negative IN(0,1)),
 CHECK(ends_at>started_at)
);
CREATE INDEX practice_tests_owner ON practice_tests(user_id,id);
CREATE TABLE practice_test_items (
 test_id INTEGER NOT NULL REFERENCES practice_tests(id), position INTEGER NOT NULL CHECK(position BETWEEN 1 AND 30),
 revision_id INTEGER NOT NULL REFERENCES revisions(id),
 choice INTEGER NOT NULL DEFAULT 0 CHECK(choice BETWEEN 0 AND 4),
 PRIMARY KEY(test_id,position), UNIQUE(test_id,revision_id)
);
CREATE TABLE knowledge_issues (
 id INTEGER PRIMARY KEY, author_id INTEGER NOT NULL REFERENCES users(id), revision_id INTEGER REFERENCES revisions(id), assignee_id INTEGER REFERENCES users(id),
 title TEXT NOT NULL, body TEXT NOT NULL,
 label TEXT NOT NULL CHECK(label IN('scientific','answer','diagram','content','bug','feature','other')),
 status TEXT NOT NULL DEFAULT 'open' CHECK(status IN('open','in-progress','resolved','closed','hidden')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX knowledge_issues_status ON knowledge_issues(status,id);
CREATE INDEX knowledge_issues_revision ON knowledge_issues(revision_id,id);
CREATE TABLE knowledge_issue_comments (
 id INTEGER PRIMARY KEY, issue_id INTEGER NOT NULL REFERENCES knowledge_issues(id), author_id INTEGER NOT NULL REFERENCES users(id), body TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX knowledge_issue_comments_by_issue ON knowledge_issue_comments(issue_id,id);
CREATE TABLE knowledge_issue_events (
 id INTEGER PRIMARY KEY, issue_id INTEGER NOT NULL REFERENCES knowledge_issues(id), actor_id INTEGER NOT NULL REFERENCES users(id),
 action TEXT NOT NULL CHECK(action IN('opened','open','in-progress','resolved','closed','hidden','assigned','unassigned')),
 note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX knowledge_issue_events_by_issue ON knowledge_issue_events(issue_id,id);
CREATE TABLE question_sources (
 revision_id INTEGER PRIMARY KEY REFERENCES revisions(id),
 track TEXT NOT NULL CHECK(track IN('general','university','konkur','masters')),
 source_kind TEXT NOT NULL CHECK(source_kind IN('original','official','licensed','other')),
 exam_year INTEGER CHECK(exam_year IS NULL OR exam_year BETWEEN 1300 AND 1500),
 source_label TEXT NOT NULL DEFAULT '', source_url TEXT NOT NULL DEFAULT '', question_number TEXT NOT NULL DEFAULT '', rights_note TEXT NOT NULL DEFAULT ''
);
CREATE INDEX question_sources_track ON question_sources(track,exam_year,revision_id);
INSERT INTO question_sources(revision_id,track,source_kind,source_label,rights_note)
SELECT r.id,'university',CASE WHEN r.title LIKE 'آمادگی مدار ۱ — %' THEN 'original' ELSE 'other' END,
CASE WHEN r.title LIKE 'آمادگی مدار ۱ — %' THEN 'تمرین تألیفی یونی‌پدیا' ELSE 'محتوای پایلوت مدار ۱' END,
CASE WHEN r.title LIKE 'آمادگی مدار ۱ — %' THEN 'تمرین تألیفی؛ سؤال رسمی آزمون نیست.' ELSE 'محتوای آموزشی موجود؛ منشأ آزمون رسمی احراز نشده.' END
FROM entries e JOIN revisions r ON r.id=e.current_id WHERE e.kind='question' AND r.status='approved' AND r.field='electrical' AND r.course='مدار الکتریکی ۱';
