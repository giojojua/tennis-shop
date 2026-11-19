// A tiny Cloudflare D1 look-alike on Node's built-in SQLite, for testing src/lib/accounts.ts.
import { DatabaseSync } from "node:sqlite";
import type { Db, Statement } from "@/lib/db-types";

export function sqliteDb(): Db {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON");
  const statement = (sql: string, values: unknown[] = []): Statement & { exec(): unknown } => ({
    bind: (...v: unknown[]) => statement(sql, v),
    first: async <T,>() => (sqlite.prepare(sql).get(...(values as never[])) as T) ?? null,
    all: async <T,>() => ({ results: sqlite.prepare(sql).all(...(values as never[])) as T[] }),
    run: async () => sqlite.prepare(sql).run(...(values as never[])),
    exec: () => sqlite.prepare(sql).run(...(values as never[])),
  });
  return {
    prepare: (sql) => statement(sql),
    batch: async (statements) => {
      sqlite.exec("BEGIN");
      try {
        const out = statements.map((s) => (s as ReturnType<typeof statement>).exec());
        sqlite.exec("COMMIT");
        return out;
      } catch (e) {
        sqlite.exec("ROLLBACK");
        throw e;
      }
    },
  };
}
