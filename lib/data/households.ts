// Data functions for the Households page: list, details, enrollment and edits.
import "server-only";
import type { PoolClient } from "pg";
import { getPool, query, TODAY_SQL } from "@/lib/db";

export type HouseholdRow = {
  household_id: number;
  fname: string;
  lname: string | null;
  phone_no: string;
  immunocomp: boolean | null;
  latest_enrollment: string | null;
  total_num_people: number | null;
  zipcode: string | null;
  is_current: boolean;
  last_visit: string | null;
  visits: number;
  proxies: number;
};

export type Culture = { culture_id: number; name: string };

export type HouseholdDetail = {
  household_id: number;
  fname: string;
  lname: string | null;
  phone_no: string;
  immunocomp: boolean | null;
  enrollments: {
    enroll_id: number;
    date: string;
    expires_on: string;
    is_current: boolean;
    num_children: number | null;
    num_adults: number | null;
    num_seniors: number | null;
    total_num_people: number | null;
    zipcode: string | null;
  }[];
  proxies: { fname: string; lname: string }[];
  cultureIds: number[];
  visits: { date: string; first_sign_in: boolean | null }[];
};

/** All households (optionally filtered), with their latest enrollment. */
export async function listHouseholds(search = ""): Promise<HouseholdRow[]> {
  const text = search.trim();
  const digits = text.replace(/\D/g, "");
  return query<HouseholdRow>(
    `
    WITH latest AS (
      SELECT DISTINCT ON (household_id) household_id, date, total_num_people, zipcode
      FROM public."Enrollment"
      ORDER BY household_id, date DESC, enroll_id DESC
    )
    SELECT n.household_id, n.fname, n.lname, n.phone_no, n.immunocomp,
           l.date AS latest_enrollment, l.total_num_people, l.zipcode,
           COALESCE(l.date >= ${TODAY_SQL} - INTERVAL '1 year', false) AS is_current,
           (SELECT MAX(s.date) FROM public."Neighbor_Sign_In" s WHERE s.household_id = n.household_id) AS last_visit,
           (SELECT COUNT(*)::int FROM public."Neighbor_Sign_In" s WHERE s.household_id = n.household_id) AS visits,
           (SELECT COUNT(*)::int FROM public."Proxy" p WHERE p.household_id = n.household_id) AS proxies
    FROM public."Neighbor" n
    LEFT JOIN latest l ON l.household_id = n.household_id
    WHERE $1 = ''
       OR (n.fname || ' ' || COALESCE(n.lname, '')) ILIKE '%' || $1 || '%'
       OR ($2 <> '' AND regexp_replace(n.phone_no, '\\D', '', 'g') LIKE '%' || $2 || '%')
    ORDER BY n.lname NULLS LAST, n.fname
    `,
    [text, digits.length >= 3 ? digits : ""],
  );
}

export async function listCultures(): Promise<Culture[]> {
  return query<Culture>(`SELECT culture_id, name FROM public."Culture" ORDER BY name`);
}

export async function getHousehold(id: number): Promise<HouseholdDetail | null> {
  const [n] = await query<Omit<HouseholdDetail, "enrollments" | "proxies" | "cultureIds" | "visits">>(
    `SELECT household_id, fname, lname, phone_no, immunocomp FROM public."Neighbor" WHERE household_id = $1`,
    [id],
  );
  if (!n) return null;
  const [enrollments, proxies, cultures, visits] = await Promise.all([
    query<HouseholdDetail["enrollments"][number]>(
      `SELECT enroll_id, date, (date + INTERVAL '1 year')::date::text AS expires_on,
              date >= ${TODAY_SQL} - INTERVAL '1 year' AS is_current,
              num_children, num_adults, num_seniors, total_num_people, zipcode
       FROM public."Enrollment" WHERE household_id = $1 ORDER BY date DESC, enroll_id DESC`,
      [id],
    ),
    query<{ fname: string; lname: string }>(
      `SELECT fname, lname FROM public."Proxy" WHERE household_id = $1 ORDER BY fname`,
      [id],
    ),
    query<{ culture_id: number }>(
      `SELECT culture_id FROM public."Neighbor_Cultures" WHERE household_id = $1`,
      [id],
    ),
    query<{ date: string; first_sign_in: boolean | null }>(
      `SELECT date, first_sign_in FROM public."Neighbor_Sign_In" WHERE household_id = $1 ORDER BY date DESC`,
      [id],
    ),
  ]);
  return { ...n, enrollments, proxies, cultureIds: cultures.map((c) => c.culture_id), visits };
}

/** Thrown for problems the person filling in the form can fix. */
export class UserError extends Error {}

/** Translate database errors into messages a volunteer understands. */
export function friendlyDbError(error: unknown): string | null {
  const e = error as { code?: string; constraint?: string };
  if (e?.code === "23505" && e.constraint === "unique_neighbor_phone") {
    return "Another household already uses that phone number.";
  }
  if (e?.code === "23505") return "That record already exists.";
  if (e?.code === "23503") return "That record refers to something that no longer exists.";
  return null;
}

async function withTransaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
export { withTransaction };

export type EnrollmentInput = {
  num_children: number;
  num_adults: number;
  num_seniors: number;
  zipcode: string | null;
};

/** Enroll a brand-new household: neighbor, first enrollment, cultures and proxies together. */
export async function createHousehold(input: {
  fname: string;
  lname: string | null;
  phone_no: string;
  immunocomp: boolean;
  enrollment: EnrollmentInput;
  cultureIds: number[];
  proxies: { fname: string; lname: string }[];
}): Promise<number> {
  return withTransaction(async (client) => {
    const { rows } = await client.query<{ household_id: number }>(
      `INSERT INTO public."Neighbor" (fname, lname, phone_no, immunocomp)
       VALUES ($1, $2, $3, $4) RETURNING household_id`,
      [input.fname, input.lname, input.phone_no, input.immunocomp],
    );
    const id = rows[0].household_id;
    await insertEnrollment(client, id, input.enrollment);
    for (const cultureId of input.cultureIds) {
      await client.query(
        `INSERT INTO public."Neighbor_Cultures" (household_id, culture_id) VALUES ($1, $2)`,
        [id, cultureId],
      );
    }
    for (const p of input.proxies) {
      await client.query(
        `INSERT INTO public."Proxy" (household_id, fname, lname) VALUES ($1, $2, $3)
         ON CONFLICT DO NOTHING`,
        [id, p.fname, p.lname],
      );
    }
    return id;
  });
}

async function insertEnrollment(client: PoolClient, householdId: number, e: EnrollmentInput) {
  // The total is always computed from its parts, so it can never disagree with them
  // (this is what test 5 in db/nourish_test_cases.sql checks).
  await client.query(
    `INSERT INTO public."Enrollment"
       (date, household_id, num_children, num_adults, num_seniors, total_num_people, zipcode)
     VALUES (${TODAY_SQL}, $1, $2, $3, $4, $5, $6)`,
    [householdId, e.num_children, e.num_adults, e.num_seniors, e.num_children + e.num_adults + e.num_seniors, e.zipcode],
  );
}

/** Renew a household's enrollment with today's date. */
export async function renewEnrollment(householdId: number, e: EnrollmentInput) {
  await withTransaction(async (client) => {
    const exists = await client.query(`SELECT 1 FROM public."Neighbor" WHERE household_id = $1`, [householdId]);
    if (!exists.rowCount) throw new UserError("That household no longer exists.");
    const today = await client.query(
      `SELECT 1 FROM public."Enrollment" WHERE household_id = $1 AND date = ${TODAY_SQL}`,
      [householdId],
    );
    if (today.rowCount) throw new UserError("This household already enrolled today.");
    await insertEnrollment(client, householdId, e);
  });
}

export async function updateNeighbor(
  householdId: number,
  data: { fname: string; lname: string | null; phone_no: string; immunocomp: boolean },
) {
  await query(
    `UPDATE public."Neighbor" SET fname = $2, lname = $3, phone_no = $4, immunocomp = $5
     WHERE household_id = $1`,
    [householdId, data.fname, data.lname, data.phone_no, data.immunocomp],
  );
}

/** Replace the household's cultural preferences with the given list. */
export async function setCultures(householdId: number, cultureIds: number[]) {
  await withTransaction(async (client) => {
    await client.query(`DELETE FROM public."Neighbor_Cultures" WHERE household_id = $1`, [householdId]);
    for (const cultureId of cultureIds) {
      await client.query(
        `INSERT INTO public."Neighbor_Cultures" (household_id, culture_id) VALUES ($1, $2)`,
        [householdId, cultureId],
      );
    }
  });
}

export async function addProxy(householdId: number, fname: string, lname: string) {
  const result = await getPool().query(
    `INSERT INTO public."Proxy" (household_id, fname, lname) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
    [householdId, fname, lname],
  );
  if (!result.rowCount) throw new UserError(`${fname} ${lname} is already a proxy for this household.`);
}

export async function removeProxy(householdId: number, fname: string, lname: string) {
  await query(`DELETE FROM public."Proxy" WHERE household_id = $1 AND fname = $2 AND lname = $3`, [
    householdId,
    fname,
    lname,
  ]);
}

/** Why a kiosk renewal was refused (shown to the visitor as a translated message). */
export class RenewError extends Error {
  constructor(public code: "not_found" | "name_mismatch" | "already_current") {
    super(code);
  }
}

/**
 * A visitor renews an expired enrollment at the kiosk. Adds a NEW row to
 * "Enrollment" (new enroll_id, same household_id, dated today); earlier rows
 * stay as history. The first name must match the one on file for the phone
 * number, so someone who only knows a phone number can't change a household.
 */
export async function renewFromKiosk(input: {
  phone: string;
  fname: string;
  enrollment: EnrollmentInput;
  proxies: { fname: string; lname: string }[];
  cultureIds: number[];
  immunocomp: boolean;
}): Promise<{ fname: string; lname: string | null }> {
  return withTransaction(async (client) => {
    const digits = input.phone.replace(/\D/g, "");
    const { rows } = await client.query<{ household_id: number; fname: string; lname: string | null }>(
      `SELECT household_id, fname, lname FROM public."Neighbor"
       WHERE regexp_replace(phone_no, '\\D', '', 'g') = $1
       FOR UPDATE`,
      [digits],
    );
    const household = rows[0];
    if (!household) throw new RenewError("not_found");
    if (household.fname.trim().toLowerCase() !== input.fname.trim().toLowerCase()) {
      throw new RenewError("name_mismatch");
    }
    const current = await client.query(
      `SELECT 1 FROM public."Enrollment"
       WHERE household_id = $1 AND date >= ${TODAY_SQL} - INTERVAL '1 year'`,
      [household.household_id],
    );
    if (current.rowCount) throw new RenewError("already_current");

    await insertEnrollment(client, household.household_id, input.enrollment);
    for (const p of input.proxies) {
      await client.query(
        `INSERT INTO public."Proxy" (household_id, fname, lname) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
        [household.household_id, p.fname, p.lname],
      );
    }
    if (input.cultureIds.length) {
      await client.query(`DELETE FROM public."Neighbor_Cultures" WHERE household_id = $1`, [household.household_id]);
      for (const cultureId of input.cultureIds) {
        await client.query(
          `INSERT INTO public."Neighbor_Cultures" (household_id, culture_id) VALUES ($1, $2)`,
          [household.household_id, cultureId],
        );
      }
    }
    if (input.immunocomp) {
      await client.query(`UPDATE public."Neighbor" SET immunocomp = true WHERE household_id = $1`, [household.household_id]);
    }
    return { fname: household.fname, lname: household.lname };
  });
}
