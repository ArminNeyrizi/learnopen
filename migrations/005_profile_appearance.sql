CREATE TABLE profile_appearance (
  user_id INTEGER PRIMARY KEY REFERENCES users(id),
  headline TEXT NOT NULL DEFAULT '' CHECK(length(headline)<=100),
  accent TEXT NOT NULL DEFAULT 'aurora' CHECK(accent IN ('aurora','ocean','sunset','violet','forest','graphite')),
  avatar_data TEXT NOT NULL DEFAULT '' CHECK(length(avatar_data)<=175000),
  show_connections INTEGER NOT NULL DEFAULT 0 CHECK(show_connections IN (0,1))
);
