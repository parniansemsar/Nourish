// Data functions for volunteers, partners, rescues (donations), inventory,
// foods & cultures, and the dashboard.
import "server-only";
import { getPool, query, TODAY_SQL } from "@/lib/db";
import { UserError, withTransaction } from "@/lib/data/households";

// The latest running balance for every food (Inventory stores snapshots).
const LATEST_INVENTORY = `
  SELECT DISTINCT ON (food_id) food_id, quantity, date_time
  FROM public."Inventory"
  ORDER BY food_id, date_time DESC, inv_id DESC`;

/* ----------------------------- Volunteers ----------------------------- */

export type VolunteerRow = {
  v_id: number;
  fname: string;
  lname: string | null;
  phone_num: string | null;
  email: string | null;
  total_hours: number;
  visits: number;
  last_visit: string | null;
  hours_30d: number;
};

export async function listVolunteers(): Promise<VolunteerRow[]> {
  return query<VolunteerRow>(`
    SELECT v.v_id, v.fname, v.lname, v.phone_num, v.email,
           COALESCE(SUM(vv.hours), 0)::float8 AS total_hours,
           COUNT(vv.date)::int AS visits,
           MAX(vv.date) AS last_visit,
           COALESCE(SUM(vv.hours) FILTER (WHERE vv.date >= ${TODAY_SQL} - 30), 0)::float8 AS hours_30d
    FROM public."Volunteers" v
    LEFT JOIN public."Volunteer_Visits" vv ON vv.v_id = v.v_id
    GROUP BY v.v_id
    ORDER BY total_hours DESC, v.fname`);
}

export async function recentVolunteerVisits() {
  return query<{ v_id: number; fname: string; lname: string | null; date: string; hours: number }>(`
    SELECT vv.v_id, v.fname, v.lname, vv.date, vv.hours::float8 AS hours
    FROM public."Volunteer_Visits" vv JOIN public."Volunteers" v ON v.v_id = vv.v_id
    ORDER BY vv.date DESC, v.fname LIMIT 8`);
}

/** Volunteers sign in with their phone number (from our requirements). */
export async function logVolunteerHours(phone: string, date: string, hours: number) {
  const digits = phone.replace(/\D/g, "");
  const matches = await query<{ v_id: number; fname: string }>(
    `SELECT v_id, fname FROM public."Volunteers" WHERE regexp_replace(phone_num, '\\D', '', 'g') = $1`,
    [digits],
  );
  if (matches.length === 0) throw new UserError("No volunteer has that phone number. Add them first.");
  if (matches.length > 1) throw new UserError("More than one volunteer has that phone number.");
  const { v_id, fname } = matches[0];
  const result = await getPool().query(
    `INSERT INTO public."Volunteer_Visits" (v_id, date, hours) VALUES ($1, $2, $3)
     ON CONFLICT (v_id, date) DO NOTHING`,
    [v_id, date, hours],
  );
  if (!result.rowCount) throw new UserError(`${fname} already has hours logged for that date.`);
  return fname;
}

export async function addVolunteer(v: { fname: string; lname: string | null; phone_num: string; email: string | null }) {
  // The schema doesn't make volunteer phones unique, but sign-in relies on it.
  const digits = v.phone_num.replace(/\D/g, "");
  const dup = await query(
    `SELECT 1 FROM public."Volunteers" WHERE regexp_replace(phone_num, '\\D', '', 'g') = $1`,
    [digits],
  );
  if (dup.length) throw new UserError("A volunteer with that phone number already exists.");
  await query(
    `INSERT INTO public."Volunteers" (fname, lname, phone_num, email) VALUES ($1, $2, $3, $4)`,
    [v.fname, v.lname, v.phone_num, v.email],
  );
}

/* ------------------------- Partners & rescues ------------------------- */

export type Partner = { partner_id: number; name: string; rescues: number; total_lbs: number; last_rescue: string | null };

export async function listPartners(): Promise<Partner[]> {
  return query<Partner>(`
    SELECT p.partner_id, p.name,
           COUNT(DISTINCT r.rescue_id)::int AS rescues,
           COALESCE(SUM(ri.quantity), 0)::float8 AS total_lbs,
           MAX((r.date_time AT TIME ZONE 'America/Chicago')::date)::text AS last_rescue
    FROM public."Partners" p
    LEFT JOIN public."Rescues" r ON r.partner_id = p.partner_id
    LEFT JOIN public."Rescue_item" ri ON ri.rescue_id = r.rescue_id
    GROUP BY p.partner_id
    ORDER BY total_lbs DESC, p.name`);
}

export async function addPartner(name: string) {
  const dup = await query(`SELECT 1 FROM public."Partners" WHERE lower(name) = lower($1)`, [name]);
  if (dup.length) throw new UserError("That partner already exists.");
  await query(`INSERT INTO public."Partners" (name) VALUES ($1)`, [name]);
}

export type RescueRow = {
  rescue_id: number;
  partner: string | null;
  date: string;
  total_lbs: number;
  items: { name: string; quantity: number }[];
};

export async function listRescues(limit = 20): Promise<RescueRow[]> {
  return query<RescueRow>(
    `
    SELECT r.rescue_id, p.name AS partner,
           (r.date_time AT TIME ZONE 'America/Chicago')::date::text AS date,
           COALESCE(SUM(ri.quantity), 0)::float8 AS total_lbs,
           COALESCE(json_agg(json_build_object('name', f.name, 'quantity', ri.quantity)
                    ORDER BY ri.quantity DESC) FILTER (WHERE ri.food_id IS NOT NULL), '[]') AS items
    FROM public."Rescues" r
    LEFT JOIN public."Partners" p ON p.partner_id = r.partner_id
    LEFT JOIN public."Rescue_item" ri ON ri.rescue_id = r.rescue_id
    LEFT JOIN public."Food_Types" f ON f.food_id = ri.food_id
    GROUP BY r.rescue_id, p.name
    ORDER BY r.date_time DESC, r.rescue_id DESC
    LIMIT $1`,
    [limit],
  );
}

/**
 * Record a donation and its items in one transaction. The existing database
 * trigger (add_donated_food_to_inventory) adds each item to Inventory.
 */
export async function logRescue(partnerId: number, items: { food_id: number; quantity: number }[]) {
  return withTransaction(async (client) => {
    const { rows } = await client.query<{ rescue_id: number }>(
      `INSERT INTO public."Rescues" (partner_id) VALUES ($1) RETURNING rescue_id`,
      [partnerId],
    );
    const rescueId = rows[0].rescue_id;
    for (const item of items) {
      await client.query(
        `INSERT INTO public."Rescue_item" (rescue_id, food_id, quantity) VALUES ($1, $2, $3)`,
        [rescueId, item.food_id, item.quantity],
      );
    }
    return rescueId;
  });
}

/* ------------------------------ Inventory ----------------------------- */

export type StockRow = {
  food_id: number;
  name: string;
  is_organic: boolean | null;
  pounds: number;
  updated: string | null;
  cultures: string[];
  history: number[]; // running balance, oldest first
};

export async function getStock(): Promise<StockRow[]> {
  return query<StockRow>(`
    WITH latest AS (${LATEST_INVENTORY})
    SELECT f.food_id, f.name, f.is_organic,
           COALESCE(l.quantity, 0)::float8 AS pounds,
           (l.date_time AT TIME ZONE 'America/Chicago')::date::text AS updated,
           COALESCE((SELECT array_agg(c.name ORDER BY c.name)
                     FROM public."Cultural_Foods" cf JOIN public."Culture" c ON c.culture_id = cf.culture_id
                     WHERE cf.food_id = f.food_id), '{}') AS cultures,
           COALESCE((SELECT array_agg(i.quantity::float8 ORDER BY i.date_time, i.inv_id)
                     FROM public."Inventory" i WHERE i.food_id = f.food_id), '{}') AS history
    FROM public."Food_Types" f
    LEFT JOIN latest l ON l.food_id = f.food_id
    ORDER BY pounds DESC, f.name`);
}

/**
 * Record a stock count after food is handed out (or counted). Adds a NEW
 * "Inventory" row with the pounds on the shelf now; earlier rows stay as
 * history, and every page reads the newest row as the current amount.
 */
export async function setStock(foodId: number, pounds: number): Promise<string> {
  const rows = await query<{ name: string }>(
    `SELECT name FROM public."Food_Types" WHERE food_id = $1`,
    [foodId],
  );
  if (!rows[0]) throw new UserError("That food no longer exists.");
  await query(`INSERT INTO public."Inventory" (food_id, quantity) VALUES ($1, $2)`, [foodId, pounds]);
  return rows[0].name;
}

/* --------------------------- Foods & cultures -------------------------- */

export async function getFoodCultureMatrix() {
  const [foods, cultures, links] = await Promise.all([
    query<{ food_id: number; name: string; is_organic: boolean | null }>(
      `SELECT food_id, name, is_organic FROM public."Food_Types" ORDER BY name`,
    ),
    query<{ culture_id: number; name: string; households: number }>(
      `SELECT c.culture_id, c.name,
              (SELECT COUNT(*)::int FROM public."Neighbor_Cultures" nc WHERE nc.culture_id = c.culture_id) AS households
       FROM public."Culture" c ORDER BY c.name`,
    ),
    query<{ culture_id: number; food_id: number }>(`SELECT culture_id, food_id FROM public."Cultural_Foods"`),
  ]);
  return { foods, cultures, links: links.map((l) => `${l.culture_id}:${l.food_id}`) };
}

export async function setCulturalFood(cultureId: number, foodId: number, linked: boolean) {
  if (linked) {
    await query(
      `INSERT INTO public."Cultural_Foods" (culture_id, food_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [cultureId, foodId],
    );
  } else {
    await query(`DELETE FROM public."Cultural_Foods" WHERE culture_id = $1 AND food_id = $2`, [cultureId, foodId]);
  }
}

export async function addFood(name: string, isOrganic: boolean) {
  const dup = await query(`SELECT 1 FROM public."Food_Types" WHERE lower(name) = lower($1)`, [name]);
  if (dup.length) throw new UserError("That food already exists.");
  await query(`INSERT INTO public."Food_Types" (name, is_organic) VALUES ($1, $2)`, [name, isOrganic]);
}

export async function addCulture(name: string) {
  const dup = await query(`SELECT 1 FROM public."Culture" WHERE lower(name) = lower($1)`, [name]);
  if (dup.length) throw new UserError("That culture already exists.");
  await query(`INSERT INTO public."Culture" (name) VALUES ($1)`, [name]);
}

export async function listFoods() {
  return query<{ food_id: number; name: string; is_organic: boolean | null }>(
    `SELECT food_id, name, is_organic FROM public."Food_Types" ORDER BY name`,
  );
}

/* ------------------------------ Dashboard ----------------------------- */

export async function getDashboard() {
  const [summary] = await query<{
    today: string;
    week_start: string;
    households_week: number;
    people_week: number;
    households_total: number;
    households_current: number;
    lbs_30d: number;
    lbs_in_stock: number;
    volunteer_hours_30d: number;
    active_volunteers_30d: number;
  }>(`
    WITH latest_enroll AS (
      SELECT DISTINCT ON (household_id) household_id, date, total_num_people
      FROM public."Enrollment" ORDER BY household_id, date DESC, enroll_id DESC
    ), latest_inv AS (${LATEST_INVENTORY})
    SELECT ${TODAY_SQL}::text AS today,
           date_trunc('week', ${TODAY_SQL})::date::text AS week_start,
           (SELECT COUNT(*)::int FROM public."Neighbor_Sign_In"
             WHERE date >= date_trunc('week', ${TODAY_SQL})) AS households_week,
           (SELECT COALESCE(SUM(le.total_num_people), 0)::int FROM public."Neighbor_Sign_In" s
             JOIN latest_enroll le ON le.household_id = s.household_id
             WHERE s.date >= date_trunc('week', ${TODAY_SQL})) AS people_week,
           (SELECT COUNT(*)::int FROM public."Neighbor") AS households_total,
           (SELECT COUNT(*)::int FROM latest_enroll WHERE date >= ${TODAY_SQL} - INTERVAL '1 year') AS households_current,
           (SELECT COALESCE(SUM(ri.quantity), 0)::float8 FROM public."Rescue_item" ri
             JOIN public."Rescues" r ON r.rescue_id = ri.rescue_id
             WHERE r.date_time >= now() - INTERVAL '30 days') AS lbs_30d,
           (SELECT COALESCE(SUM(quantity), 0)::float8 FROM latest_inv) AS lbs_in_stock,
           (SELECT COALESCE(SUM(hours), 0)::float8 FROM public."Volunteer_Visits"
             WHERE date >= ${TODAY_SQL} - 30) AS volunteer_hours_30d,
           (SELECT COUNT(DISTINCT v_id)::int FROM public."Volunteer_Visits"
             WHERE date >= ${TODAY_SQL} - 30) AS active_volunteers_30d`);

  // Visits per week for the last 8 weeks (including empty weeks).
  const weekly = await query<{ week_start: string; households: number }>(`
    SELECT w::date::text AS week_start,
           (SELECT COUNT(*)::int FROM public."Neighbor_Sign_In" s
             WHERE date_trunc('week', s.date) = w) AS households
    FROM generate_series(date_trunc('week', ${TODAY_SQL}) - INTERVAL '7 weeks',
                         date_trunc('week', ${TODAY_SQL}), INTERVAL '1 week') AS w
    ORDER BY w`);

  // Enrollments that expired recently or expire within 30 days.
  const renewals = await query<{
    household_id: number;
    fname: string;
    lname: string | null;
    expires_on: string;
    expired: boolean;
  }>(`
    WITH latest AS (
      SELECT DISTINCT ON (household_id) household_id, date
      FROM public."Enrollment" ORDER BY household_id, date DESC, enroll_id DESC
    )
    SELECT n.household_id, n.fname, n.lname,
           (l.date + INTERVAL '1 year')::date::text AS expires_on,
           (l.date + INTERVAL '1 year')::date < ${TODAY_SQL} AS expired
    FROM latest l JOIN public."Neighbor" n ON n.household_id = l.household_id
    WHERE (l.date + INTERVAL '1 year')::date < ${TODAY_SQL} + 30
    ORDER BY expires_on`);

  return { summary, weekly, renewals };
}
