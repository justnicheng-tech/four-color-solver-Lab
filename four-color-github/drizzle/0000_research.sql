CREATE TABLE research (
 id TEXT NOT NULL,
 revision INTEGER NOT NULL,
 title TEXT NOT NULL,
 category TEXT NOT NULL,
 status TEXT NOT NULL,
 body TEXT NOT NULL,
 evidence TEXT NOT NULL DEFAULT '',
 author TEXT NOT NULL,
 created_at TEXT NOT NULL,
 change_note TEXT NOT NULL DEFAULT '',
 PRIMARY KEY(id, revision)
);
