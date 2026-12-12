CREATE TABLE IF NOT EXISTS research_tasks (
 id TEXT NOT NULL,
 revision INTEGER NOT NULL,
 payload TEXT NOT NULL,
 PRIMARY KEY(id, revision)
);
