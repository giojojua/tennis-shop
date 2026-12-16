import type { Db } from "./db-types";

/**
 * Every table the app needs, safe to run again. Same result as migrations/0001 + 0002.
 * `name` stays as the full name ("first last") so older code and queries keep working.
 */
export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, password_hash TEXT NOT NULL, created_at INTEGER NOT NULL, first_name TEXT NOT NULL DEFAULT '', last_name TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id)`,
  `CREATE TABLE IF NOT EXISTS login_attempts (email TEXT NOT NULL, at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS login_attempts_email ON login_attempts(email, at)`,
];

/**
 * 0002: first and last name. Accounts made before it have only `name`; the first word becomes the
 * first name and the rest the last name (people can correct it on their profile).
 */
export const NAMES_UPGRADE = [
  `ALTER TABLE users ADD COLUMN first_name TEXT NOT NULL DEFAULT ''`,
  `ALTER TABLE users ADD COLUMN last_name TEXT NOT NULL DEFAULT ''`,
  `UPDATE users SET
     first_name = CASE WHEN instr(trim(name), ' ') > 0 THEN substr(trim(name), 1, instr(trim(name), ' ') - 1) ELSE trim(name) END,
     last_name = CASE WHEN instr(trim(name), ' ') > 0 THEN trim(substr(trim(name), instr(trim(name), ' ') + 1)) ELSE '' END
   WHERE first_name = ''`,
];

export async function ensureSchema(db: Db) {
  await db.batch(SCHEMA.map((sql) => db.prepare(sql)));
  // A database made before 0002 has the users table without the name columns: add them once
  try {
    await db.prepare("SELECT first_name FROM users LIMIT 0").all();
  } catch {
    try {
      await db.batch(NAMES_UPGRADE.map((sql) => db.prepare(sql)));
    } catch (e) {
      // Another request just did it
      if (!String(e).includes("duplicate column")) throw e;
    }
  }
}
