// Data functions for the neighbor check-in screen.
//
// Business rules (from our requirements):
//   * A household may visit only if its latest enrollment is within the last year.
//   * A household may visit at most once per calendar week (weeks start Monday,
//     matching test 6 in db/nourish_test_cases.sql).
//   * The household is identified by phone number; proxies may pick up for it.
//   * first_sign_in is TRUE only for a household's very first visit.
import "server-only";
import { getPool, query, TODAY_SQL } from "@/lib/db";
import type {
  CheckInDetails,
  CultureWithFoods,
  CulturalFood,
  Eligibility,
  Enrollment,
  HouseholdSearchResult,
  Proxy,
  RecentSignIn,
} from "@/lib/types";

/**
 * Find households by phone number (any digits), household name, or the
 * name of one of their proxies. Returns at most 8 matches.
 */
export async function searchHouseholds(term: string): Promise<HouseholdSearchResult[]> {
  const text = term.trim();
  if (text.length < 2) return [];
  const digits = text.replace(/\D/g, "");

  return query<HouseholdSearchResult>(
    `
    SELECT DISTINCT ON (n.household_id)
           n.household_id, n.fname, n.lname, n.phone_no,
           CASE WHEN (n.fname || ' ' || COALESCE(n.lname, '')) ILIKE $1
                  OR ($2 <> '' AND regexp_replace(n.phone_no, '\\D', '', 'g') LIKE $2)
                THEN NULL
                ELSE p.fname || ' ' || COALESCE(p.lname, '')
           END AS matched_proxy
    FROM public."Neighbor" n
    LEFT JOIN public."Proxy" p ON p.household_id = n.household_id
    WHERE (n.fname || ' ' || COALESCE(n.lname, '')) ILIKE $1
       OR ($2 <> '' AND regexp_replace(n.phone_no, '\\D', '', 'g') LIKE $2)
       OR (p.fname || ' ' || COALESCE(p.lname, '')) ILIKE $1
    ORDER BY n.household_id,
             -- prefer a direct match over a proxy match for the same household
             ((n.fname || ' ' || COALESCE(n.lname, '')) ILIKE $1) DESC,
             -- otherwise show the proxy whose name actually matched
             ((p.fname || ' ' || COALESCE(p.lname, '')) ILIKE $1) DESC NULLS LAST
    LIMIT 8
    `,
    [`%${text}%`, digits.length >= 3 ? `%${digits}%` : ""],
  );
}

/** Work out eligibility from the latest enrollment and this week's visits. */
function computeEligibility(
  latest: (Enrollment & { expires_on: string; is_current: boolean }) | null,
  visitThisWeek: string | null,
): Eligibility {
  if (!latest) return { status: "not_enrolled" };
  if (!latest.is_current) return { status: "expired", expiredOn: latest.expires_on };
  if (visitThisWeek) {
    return { status: "visited_this_week", lastVisit: visitThisWeek, expiresOn: latest.expires_on };
  }
  return { status: "eligible", expiresOn: latest.expires_on };
}

/** Load everything the check-in panel shows for one household. */
export async function getCheckInDetails(householdId: number): Promise<CheckInDetails | null> {
  const [neighbor] = await query<{
    household_id: number;
    fname: string;
    lname: string | null;
    phone_no: string;
    immunocomp: boolean | null;
    today: string;
  }>(
    `SELECT household_id, fname, lname, phone_no, immunocomp, ${TODAY_SQL}::text AS today
     FROM public."Neighbor" WHERE household_id = $1`,
    [householdId],
  );
  if (!neighbor) return null;

  // Run the remaining independent queries in parallel.
  const [enrollments, visits, proxies, cultureFoods] = await Promise.all([
    // Latest enrollment, plus whether it is still within one year.
    query<Enrollment & { expires_on: string; is_current: boolean }>(
      `SELECT enroll_id, date, num_children, num_adults, num_seniors,
              total_num_people, zipcode,
              (date + INTERVAL '1 year')::date::text AS expires_on,
              date >= ${TODAY_SQL} - INTERVAL '1 year' AS is_current
       FROM public."Enrollment"
       WHERE household_id = $1
       ORDER BY date DESC, enroll_id DESC
       LIMIT 1`,
      [householdId],
    ),
    // Visit history, newest first, flagging visits in the current week.
    query<{ date: string; this_week: boolean }>(
      `SELECT date,
              date_trunc('week', date) = date_trunc('week', ${TODAY_SQL}) AS this_week
       FROM public."Neighbor_Sign_In"
       WHERE household_id = $1
       ORDER BY date DESC`,
      [householdId],
    ),
    query<Proxy>(
      `SELECT fname, lname FROM public."Proxy" WHERE household_id = $1 ORDER BY fname`,
      [householdId],
    ),
    // The household's cultures and each culture's foods, with the latest
    // inventory balance for each food (Inventory stores running balances).
    query<{ culture_id: number; culture_name: string } & Partial<CulturalFood>>(
      `WITH latest_inventory AS (
         SELECT DISTINCT ON (food_id) food_id, quantity
         FROM public."Inventory"
         ORDER BY food_id, date_time DESC, inv_id DESC
       )
       SELECT c.culture_id, c.name AS culture_name,
              f.food_id, f.name, f.is_organic,
              COALESCE(li.quantity, 0)::float8 AS pounds_in_stock
       FROM public."Neighbor_Cultures" nc
       JOIN public."Culture" c ON c.culture_id = nc.culture_id
       LEFT JOIN public."Cultural_Foods" cf ON cf.culture_id = c.culture_id
       LEFT JOIN public."Food_Types" f ON f.food_id = cf.food_id
       LEFT JOIN latest_inventory li ON li.food_id = f.food_id
       WHERE nc.household_id = $1
       ORDER BY c.name, pounds_in_stock DESC, f.name`,
      [householdId],
    ),
  ]);

  // Group the flat culture/food rows into one entry per culture.
  const cultures: CultureWithFoods[] = [];
  for (const row of cultureFoods) {
    let culture = cultures.find((c) => c.culture_id === row.culture_id);
    if (!culture) {
      culture = { culture_id: row.culture_id, name: row.culture_name, foods: [] };
      cultures.push(culture);
    }
    if (row.food_id != null && row.name) {
      culture.foods.push({
        food_id: row.food_id,
        name: row.name,
        is_organic: row.is_organic ?? null,
        pounds_in_stock: Number(row.pounds_in_stock ?? 0),
      });
    }
  }

  const latest = enrollments[0] ?? null;
  const visitThisWeek = visits.find((v) => v.this_week)?.date ?? null;

  return {
    ...neighbor,
    enrollment: latest
      ? {
          enroll_id: latest.enroll_id,
          date: latest.date,
          num_children: latest.num_children,
          num_adults: latest.num_adults,
          num_seniors: latest.num_seniors,
          total_num_people: latest.total_num_people,
          zipcode: latest.zipcode,
        }
      : null,
    eligibility: computeEligibility(latest, visitThisWeek),
    isFirstVisit: visits.length === 0,
    totalVisits: visits.length,
    recentVisits: visits.slice(0, 6).map((v) => v.date),
    proxies,
    cultures,
  };
}

/**
 * Record today's visit. Every rule is checked again inside a transaction,
 * so the database stays correct even if two volunteers click at once or
 * someone calls this without using the page.
 */
export async function recordCheckIn(
  householdId: number,
): Promise<{ ok: true; firstVisit: boolean; date: string } | { ok: false; reason: string }> {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");

    // Lock the household row so simultaneous check-ins for it run one at a time.
    const household = await client.query(
      `SELECT household_id FROM public."Neighbor" WHERE household_id = $1 FOR UPDATE`,
      [householdId],
    );
    if (household.rowCount === 0) {
      await client.query("ROLLBACK");
      return { ok: false, reason: "That household no longer exists." };
    }

    const { rows } = await client.query<{
      today: string;
      enrolled: boolean;
      visited_this_week: boolean;
      any_visit: boolean;
    }>(
      `SELECT ${TODAY_SQL}::text AS today,
              EXISTS (SELECT 1 FROM public."Enrollment"
                      WHERE household_id = $1
                        AND date <= ${TODAY_SQL}
                        AND date >= ${TODAY_SQL} - INTERVAL '1 year') AS enrolled,
              EXISTS (SELECT 1 FROM public."Neighbor_Sign_In"
                      WHERE household_id = $1
                        AND date_trunc('week', date) = date_trunc('week', ${TODAY_SQL})) AS visited_this_week,
              EXISTS (SELECT 1 FROM public."Neighbor_Sign_In"
                      WHERE household_id = $1) AS any_visit`,
      [householdId],
    );
    const state = rows[0];

    if (!state.enrolled) {
      await client.query("ROLLBACK");
      return { ok: false, reason: "This household needs to renew its enrollment before visiting." };
    }
    if (state.visited_this_week) {
      await client.query("ROLLBACK");
      return { ok: false, reason: "This household has already visited this week." };
    }

    await client.query(
      `INSERT INTO public."Neighbor_Sign_In" (household_id, date, first_sign_in)
       VALUES ($1, ${TODAY_SQL}, $2)`,
      [householdId, !state.any_visit],
    );
    await client.query("COMMIT");
    return { ok: true, firstVisit: !state.any_visit, date: state.today };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

/** Households that have checked in during the current week, newest first. */
export async function getSignInsThisWeek(): Promise<{
  weekStart: string;
  today: string;
  signIns: RecentSignIn[];
}> {
  const [week] = await query<{ week_start: string; today: string }>(
    `SELECT date_trunc('week', ${TODAY_SQL})::date::text AS week_start, ${TODAY_SQL}::text AS today`,
  );
  const signIns = await query<RecentSignIn>(
    `SELECT s.household_id, n.fname, n.lname, s.date, s.first_sign_in,
            (SELECT e.total_num_people FROM public."Enrollment" e
             WHERE e.household_id = s.household_id
             ORDER BY e.date DESC, e.enroll_id DESC LIMIT 1) AS total_num_people
     FROM public."Neighbor_Sign_In" s
     JOIN public."Neighbor" n ON n.household_id = s.household_id
     WHERE s.date >= $1::date
     ORDER BY s.date DESC, n.fname`,
    [week.week_start],
  );
  return { weekStart: week.week_start, today: week.today, signIns };
}
