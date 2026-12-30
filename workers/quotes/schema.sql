CREATE TABLE IF NOT EXISTS receipts (
 digest TEXT PRIMARY KEY, ref TEXT NOT NULL, sent INTEGER NOT NULL DEFAULT 0,
 created INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX IF NOT EXISTS receipts_age ON receipts(created);
