CREATE TABLE users (
 id TEXT PRIMARY KEY, alias TEXT UNIQUE NOT NULL, role TEXT NOT NULL CHECK(role IN ('student','reviewer')),
 active INTEGER NOT NULL DEFAULT 1 CHECK(active IN(0,1)),
 founder INTEGER NOT NULL DEFAULT 0 CHECK(founder IN(0,1) AND (founder=0 OR role='student'))
) STRICT;
CREATE TABLE notices (
 person TEXT NOT NULL REFERENCES users, revision TEXT NOT NULL,
 language TEXT NOT NULL CHECK(language IN ('en','ar')), accepted TEXT NOT NULL,
 PRIMARY KEY(person,revision)
) STRICT;
CREATE TABLE profiles (
 person TEXT PRIMARY KEY REFERENCES users, country TEXT NOT NULL, campus TEXT NOT NULL,
 subject TEXT NOT NULL, degree TEXT NOT NULL, version INTEGER NOT NULL CHECK(version>0)
) STRICT;
CREATE TABLE cases (
 id TEXT PRIMARY KEY, person TEXT UNIQUE NOT NULL REFERENCES users,
 term TEXT NOT NULL, reason TEXT NOT NULL, scope TEXT NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('draft','submitted','withdrawn')),
 version INTEGER NOT NULL CHECK(version>0), changed TEXT NOT NULL
) STRICT;
CREATE TABLE submissions (
 record TEXT PRIMARY KEY REFERENCES cases, revision INTEGER NOT NULL,
 snapshot TEXT NOT NULL CHECK(json_valid(snapshot)), submitted TEXT NOT NULL
) STRICT;
CREATE TABLE assignments (
 record TEXT NOT NULL REFERENCES cases, reviewer TEXT NOT NULL REFERENCES users,
 revision INTEGER NOT NULL, PRIMARY KEY(record,reviewer)
) STRICT;
CREATE INDEX reviewer_list ON assignments(reviewer,record);
CREATE TABLE conflicts (
 record TEXT NOT NULL REFERENCES cases, reviewer TEXT NOT NULL REFERENCES users,
 PRIMARY KEY(record,reviewer)
) STRICT;
CREATE TABLE receipts (
 person TEXT NOT NULL REFERENCES users, operation TEXT NOT NULL,
 digest TEXT NOT NULL, result TEXT NOT NULL, PRIMARY KEY(person,operation)
) STRICT;
CREATE TABLE audit (
 sequence INTEGER PRIMARY KEY, at TEXT NOT NULL, actor TEXT REFERENCES users,
 event TEXT NOT NULL, entity TEXT, outcome TEXT NOT NULL CHECK(outcome IN ('ok','denied'))
) STRICT;
