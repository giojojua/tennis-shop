// The part of Cloudflare D1's API the app uses. D1Database matches it, and so does
// the small SQLite stand-in the unit tests use (tests/unit/sqlite-d1.ts).

export interface Statement {
  bind(...values: unknown[]): Statement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}

export interface Db {
  prepare(sql: string): Statement;
  batch(statements: Statement[]): Promise<unknown[]>;
}
