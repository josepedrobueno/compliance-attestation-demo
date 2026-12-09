import fs from "fs";
import path from "path";
import Database from "better-sqlite3";
import { resetAndSeed, SEED_VERSION } from "./seed";

export type SqlDatabase = Database.Database;

const globalForDb = globalThis as unknown as { northbridgeDb?: SqlDatabase };

export function databasePath(): string {
  return process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "compliance.sqlite");
}

export function openDatabase(filename: string): SqlDatabase {
  if (filename !== ":memory:") {
    fs.mkdirSync(path.dirname(filename), { recursive: true });
  }
  const db = new Database(filename);
  db.pragma("foreign_keys = ON");
  if (filename !== ":memory:") db.pragma("journal_mode = WAL");
  return db;
}

export function migrate(db: SqlDatabase): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL UNIQUE CHECK (role IN ('site_owner', 'lead', 'reviewer', 'privacy_contact')),
      title TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sites (
      id INTEGER PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      department TEXT NOT NULL CHECK (department IN ('Retail', 'Marketing', 'Support', 'Corporate')),
      city TEXT NOT NULL,
      owner_user_id INTEGER NOT NULL REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS programs (
      id INTEGER PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      summary TEXT NOT NULL,
      obligation TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS program_sites (
      program_id INTEGER NOT NULL REFERENCES programs(id),
      site_id INTEGER NOT NULL REFERENCES sites(id),
      PRIMARY KEY (program_id, site_id)
    );

    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY,
      program_id INTEGER NOT NULL REFERENCES programs(id),
      site_id INTEGER NOT NULL REFERENCES sites(id),
      type TEXT NOT NULL CHECK (type IN ('attestation', 'exception', 'exemption')),
      justification TEXT NOT NULL,
      exception_end_date TEXT,
      blocking INTEGER NOT NULL DEFAULT 0 CHECK (blocking IN (0, 1)),
      submitted_by_user_id INTEGER NOT NULL REFERENCES users(id),
      submitted_at TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected', 'superseded', 'expired')),
      decision_by_user_id INTEGER REFERENCES users(id),
      decision_comment TEXT,
      decision_at TEXT,
      expires_at TEXT,
      superseded_by_submission_id INTEGER REFERENCES submissions(id),
      superseded_by_user_id INTEGER REFERENCES users(id),
      superseded_at TEXT
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_submissions_scope
      ON submissions (program_id, site_id, submitted_at, id);
  `);
}

export function getDb(): SqlDatabase {
  if (!globalForDb.northbridgeDb) {
    const db = openDatabase(databasePath());
    migrate(db);
    const row = db.prepare("SELECT value FROM app_settings WHERE key = 'seed_version'").get() as
      | { value: string }
      | undefined;
    if (!row || row.value !== SEED_VERSION) resetAndSeed(db);
    globalForDb.northbridgeDb = db;
  }
  return globalForDb.northbridgeDb;
}
