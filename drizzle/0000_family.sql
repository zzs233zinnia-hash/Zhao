CREATE TABLE family_records (
 house TEXT NOT NULL,
 kind TEXT NOT NULL,
 id TEXT NOT NULL,
 version INTEGER NOT NULL,
 data TEXT NOT NULL,
 PRIMARY KEY (house, kind, id)
);