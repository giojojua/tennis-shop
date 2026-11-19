import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { Db } from "./db-types";
import { ensureSchema } from "./schema";

// Cloudflare D1 (SQLite). In production and branch previews it's the Worker's DB binding;
// under `next dev` / `next start` OpenNext hands us a local copy kept in .wrangler/state.

let ready: Promise<Db> | undefined;

/** The database, with its tables created on first use. */
export function getDb(): Promise<Db> {
  ready ??= (async () => {
    const { env } = await getCloudflareContext({ async: true });
    const db = (env as unknown as { DB?: Db }).DB; // the D1 binding in wrangler.jsonc
    // Branch previews have no database yet (see "previews" in wrangler.jsonc): the forms say "Something went wrong"
    if (!db) throw new Error("No D1 database bound as DB");
    await ensureSchema(db);
    return db;
  })().catch((e) => {
    ready = undefined; // try again on the next request
    throw e;
  });
  return ready;
}
