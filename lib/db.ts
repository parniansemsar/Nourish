// Postgres connection pool, shared by every server-side data function.
//
// The connection string comes from the DATABASE_URL environment variable
// (see .env.example). This file is only ever imported by server code, so the
// password never reaches the browser.
import "server-only";
import { Pool, types } from "pg";

// Return DATE columns as plain "YYYY-MM-DD" strings instead of JS Date
// objects. A JS Date would be shifted by the server's time zone, which can
// turn "2026-11-03" into "2026-11-02" on screen.
types.setTypeParser(types.builtins.DATE, (value) => value);

declare global {
  // Re-use one pool across hot reloads in development.
  var __nourishPool: Pool | undefined;
}

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env.local and fill in your database details.",
    );
  }
  // AWS RDS requires SSL. Local databases usually don't support it.
  const useSsl = /sslmode=(require|verify-ca|verify-full)/.test(connectionString);
  return new Pool({
    connectionString: connectionString.replace(/[?&]sslmode=[^&]*/, ""),
    ssl: useSsl ? { rejectUnauthorized: false } : undefined,
    max: 5,
  });
}

export function getPool(): Pool {
  if (!globalThis.__nourishPool) globalThis.__nourishPool = createPool();
  return globalThis.__nourishPool;
}

/** Run a single query and return its rows. */
export async function query<T>(text: string, params: unknown[] = []): Promise<T[]> {
  const result = await getPool().query(text, params);
  return result.rows as T[];
}

/**
 * The food shelf's local calendar date, computed by Postgres so the app,
 * the database and the eligibility rules all agree on what "today" is.
 */
export const TODAY_SQL = "(now() AT TIME ZONE 'America/Chicago')::date";
