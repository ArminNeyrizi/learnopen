CREATE TABLE classrooms (
 id INTEGER PRIMARY KEY, owner_id INTEGER NOT NULL REFERENCES users(id),
 title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', term TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','archived')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE classroom_members (
 classroom_id INTEGER NOT NULL REFERENCES classrooms(id),
 user_id INTEGER NOT NULL REFERENCES users(id),
 role TEXT NOT NULL CHECK(role IN ('teacher','assistant','student')),
 status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','removed')),
 joined_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(classroom_id,user_id)
);
CREATE INDEX classroom_members_user ON classroom_members(user_id,status);
CREATE TABLE classroom_invitations (
 classroom_id INTEGER PRIMARY KEY REFERENCES classrooms(id),
 digest TEXT NOT NULL UNIQUE, expires_at TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1))
);
CREATE TABLE class_materials (
 id INTEGER PRIMARY KEY, classroom_id INTEGER NOT NULL REFERENCES classrooms(id),
 revision_id INTEGER NOT NULL REFERENCES revisions(id), module TEXT NOT NULL, note TEXT NOT NULL DEFAULT '',
 position INTEGER NOT NULL CHECK(position>=0), UNIQUE(classroom_id,revision_id)
);
CREATE TABLE class_assignments (
 id INTEGER PRIMARY KEY, classroom_id INTEGER NOT NULL REFERENCES classrooms(id),
 title TEXT NOT NULL, body TEXT NOT NULL, due_at TEXT NOT NULL,
 max_points INTEGER NOT NULL CHECK(max_points BETWEEN 1 AND 1000),
 status TEXT NOT NULL DEFAULT 'published' CHECK(status IN ('published','closed')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE class_submissions (
 id INTEGER PRIMARY KEY, assignment_id INTEGER NOT NULL REFERENCES class_assignments(id),
 student_id INTEGER NOT NULL REFERENCES users(id), body TEXT NOT NULL DEFAULT '',
 file_data TEXT NOT NULL DEFAULT '' CHECK(length(file_data)<=2796204),
 file_name TEXT NOT NULL DEFAULT '', file_mime TEXT NOT NULL DEFAULT '',
 submitted_at TEXT NOT NULL, score REAL, feedback TEXT NOT NULL DEFAULT '',
 graded_by INTEGER REFERENCES users(id), graded_at TEXT,
 UNIQUE(assignment_id,student_id), CHECK(score IS NULL OR score>=0)
);
CREATE TABLE class_grade_events (
 id INTEGER PRIMARY KEY, submission_id INTEGER NOT NULL REFERENCES class_submissions(id),
 actor_id INTEGER NOT NULL REFERENCES users(id), score REAL NOT NULL, feedback TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE class_sessions (
 id INTEGER PRIMARY KEY, classroom_id INTEGER NOT NULL REFERENCES classrooms(id),
 title TEXT NOT NULL, starts_at TEXT NOT NULL, ends_at TEXT NOT NULL, meet_url TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL DEFAULT 'scheduled' CHECK(status IN ('scheduled','cancelled'))
);
CREATE TABLE discussion_posts (
 id INTEGER PRIMARY KEY, classroom_id INTEGER REFERENCES classrooms(id),
 author_id INTEGER NOT NULL REFERENCES users(id),
 category TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('question','discussion','resource','announcement')),
 title TEXT NOT NULL, body TEXT NOT NULL, entry_id INTEGER REFERENCES entries(id),
 status TEXT NOT NULL DEFAULT 'visible' CHECK(status IN ('visible','hidden','locked')),
 accepted_reply_id INTEGER,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX discussions_scope ON discussion_posts(classroom_id,status,id);
CREATE TABLE discussion_replies (
 id INTEGER PRIMARY KEY, post_id INTEGER NOT NULL REFERENCES discussion_posts(id),
 author_id INTEGER NOT NULL REFERENCES users(id), parent_id INTEGER REFERENCES discussion_replies(id),
 body TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'visible' CHECK(status IN ('visible','hidden')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX discussion_replies_post ON discussion_replies(post_id,id);
CREATE TABLE discussion_votes (
 post_id INTEGER NOT NULL REFERENCES discussion_posts(id), user_id INTEGER NOT NULL REFERENCES users(id),
 value INTEGER NOT NULL CHECK(value IN (-1,1)), PRIMARY KEY(post_id,user_id)
);
CREATE TABLE opportunities (
 id INTEGER PRIMARY KEY, author_id INTEGER NOT NULL REFERENCES users(id),
 kind TEXT NOT NULL CHECK(kind IN ('job','internship','research','scholarship','project')),
 title TEXT NOT NULL, organization TEXT NOT NULL, location TEXT NOT NULL, description TEXT NOT NULL,
 skills TEXT NOT NULL DEFAULT '', apply_url TEXT NOT NULL DEFAULT '', expires_at TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','closed','hidden')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE network_reports (
 id INTEGER PRIMARY KEY, reporter_id INTEGER NOT NULL REFERENCES users(id),
 target_type TEXT NOT NULL CHECK(target_type IN ('post','reply','opportunity')),
 target_id INTEGER NOT NULL, classroom_id INTEGER REFERENCES classrooms(id),
 reason TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','dismissed','removed')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE(reporter_id,target_type,target_id)
);
CREATE INDEX network_reports_scope ON network_reports(classroom_id,status,id);
