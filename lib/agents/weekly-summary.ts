// Weekly summary: a RULE-BASED reporting agent (no machine learning, no paid API).
//
//   Perceive: run SQL to measure one week (visits, donations, volunteer hours, stock).
//   Decide:   apply if-then rules to pick what is worth saying
//             (e.g. "if visits rose by 10% or more, mention the increase").
//   Act:      fill sentence templates to produce a short report anyone can paste
//             into a newsletter or email.
import "server-only";
import { query, TODAY_SQL } from "@/lib/db";
import { formatDate } from "@/lib/format";

const LOW_STOCK_LB = 20;

export type WeekFacts = {
  weekStart: string;
  weekEnd: string;
  isCurrentWeek: boolean;
  households: number;
  people: number;
  firstVisits: number;
  prevHouseholds: number;
  rescues: number;
  pounds: number;
  prevPounds: number;
  topPartner: { name: string; pounds: number } | null;
  topFood: { name: string; pounds: number } | null;
  volunteerHours: number;
  volunteers: number;
  topVolunteer: { name: string; hours: number } | null;
  lowStock: string[];
  renewalsDue: number;
};

export type WeeklyReport = {
  facts: WeekFacts;
  headline: string;
  paragraphs: string[];
  highlights: { tone: "good" | "watch" | "info"; text: string }[];
  rulesFired: string[]; // which rules produced output (shown for transparency)
};

/** Monday of the week containing `date` (or of the latest week with activity). */
export async function resolveWeek(requested?: string): Promise<{ weekStart: string; latest: string; thisWeek: string }> {
  const [row] = await query<{ this_week: string; latest: string }>(`
    SELECT date_trunc('week', ${TODAY_SQL})::date::text AS this_week,
           date_trunc('week', GREATEST(
             (SELECT MAX(date) FROM public."Neighbor_Sign_In"),
             (SELECT MAX((date_time AT TIME ZONE 'America/Chicago')::date) FROM public."Rescues"),
             (SELECT MAX(date) FROM public."Volunteer_Visits")))::date::text AS latest`);
  // Default: this week if anything happened yet, otherwise the latest week with activity.
  let weekStart = row.latest && row.latest < row.this_week ? row.latest : row.this_week;
  if (requested && /^\d{4}-\d{2}-\d{2}$/.test(requested)) {
    const [m] = await query<{ monday: string }>(`SELECT date_trunc('week', $1::date)::date::text AS monday`, [requested]);
    weekStart = m.monday;
  }
  return { weekStart, latest: row.latest ?? row.this_week, thisWeek: row.this_week };
}

async function gatherFacts(weekStart: string, thisWeek: string): Promise<WeekFacts> {
  const p = [weekStart];
  const W = `$1::date`;
  const NEXT = `($1::date + 7)`;
  const PREV = `($1::date - 7)`;
  const [[visits], [prev], [rescue], [prevRescue], partners, foods, [vol], vols, low, [renew]] = await Promise.all([
    query<{ households: number; people: number; first_visits: number }>(
      `WITH latest AS (
         SELECT DISTINCT ON (household_id) household_id, total_num_people
         FROM public."Enrollment" ORDER BY household_id, date DESC, enroll_id DESC)
       SELECT COUNT(*)::int AS households,
              COALESCE(SUM(l.total_num_people), 0)::int AS people,
              COUNT(*) FILTER (WHERE s.first_sign_in)::int AS first_visits
       FROM public."Neighbor_Sign_In" s LEFT JOIN latest l ON l.household_id = s.household_id
       WHERE s.date >= ${W} AND s.date < ${NEXT}`,
      p,
    ),
    query<{ households: number }>(
      `SELECT COUNT(*)::int AS households FROM public."Neighbor_Sign_In" WHERE date >= ${PREV} AND date < ${W}`,
      p,
    ),
    query<{ rescues: number; pounds: number }>(
      `SELECT COUNT(DISTINCT r.rescue_id)::int AS rescues, COALESCE(SUM(ri.quantity), 0)::float8 AS pounds
       FROM public."Rescues" r LEFT JOIN public."Rescue_item" ri ON ri.rescue_id = r.rescue_id
       WHERE (r.date_time AT TIME ZONE 'America/Chicago')::date >= ${W}
         AND (r.date_time AT TIME ZONE 'America/Chicago')::date < ${NEXT}`,
      p,
    ),
    query<{ pounds: number }>(
      `SELECT COALESCE(SUM(ri.quantity), 0)::float8 AS pounds
       FROM public."Rescues" r JOIN public."Rescue_item" ri ON ri.rescue_id = r.rescue_id
       WHERE (r.date_time AT TIME ZONE 'America/Chicago')::date >= ${PREV}
         AND (r.date_time AT TIME ZONE 'America/Chicago')::date < ${W}`,
      p,
    ),
    query<{ name: string; pounds: number }>(
      `SELECT pa.name, SUM(ri.quantity)::float8 AS pounds
       FROM public."Rescues" r
       JOIN public."Partners" pa ON pa.partner_id = r.partner_id
       JOIN public."Rescue_item" ri ON ri.rescue_id = r.rescue_id
       WHERE (r.date_time AT TIME ZONE 'America/Chicago')::date >= ${W}
         AND (r.date_time AT TIME ZONE 'America/Chicago')::date < ${NEXT}
       GROUP BY pa.name ORDER BY pounds DESC LIMIT 1`,
      p,
    ),
    query<{ name: string; pounds: number }>(
      `SELECT f.name, SUM(ri.quantity)::float8 AS pounds
       FROM public."Rescues" r
       JOIN public."Rescue_item" ri ON ri.rescue_id = r.rescue_id
       JOIN public."Food_Types" f ON f.food_id = ri.food_id
       WHERE (r.date_time AT TIME ZONE 'America/Chicago')::date >= ${W}
         AND (r.date_time AT TIME ZONE 'America/Chicago')::date < ${NEXT}
       GROUP BY f.name ORDER BY pounds DESC LIMIT 1`,
      p,
    ),
    query<{ hours: number; volunteers: number }>(
      `SELECT COALESCE(SUM(hours), 0)::float8 AS hours, COUNT(DISTINCT v_id)::int AS volunteers
       FROM public."Volunteer_Visits" WHERE date >= ${W} AND date < ${NEXT}`,
      p,
    ),
    query<{ name: string; hours: number }>(
      `SELECT v.fname AS name, SUM(vv.hours)::float8 AS hours
       FROM public."Volunteer_Visits" vv JOIN public."Volunteers" v ON v.v_id = vv.v_id
       WHERE vv.date >= ${W} AND vv.date < ${NEXT}
       GROUP BY v.v_id, v.fname ORDER BY hours DESC, v.fname LIMIT 1`,
      p,
    ),
    query<{ name: string }>(
      `WITH latest AS (
         SELECT DISTINCT ON (food_id) food_id, quantity FROM public."Inventory"
         ORDER BY food_id, date_time DESC, inv_id DESC)
       SELECT f.name FROM public."Food_Types" f LEFT JOIN latest l ON l.food_id = f.food_id
       WHERE COALESCE(l.quantity, 0) <= ${LOW_STOCK_LB} ORDER BY f.name`,
    ),
    query<{ due: number }>(
      `WITH latest AS (
         SELECT DISTINCT ON (household_id) household_id, date FROM public."Enrollment"
         ORDER BY household_id, date DESC, enroll_id DESC)
       SELECT COUNT(*)::int AS due FROM latest
       WHERE (date + INTERVAL '1 year')::date BETWEEN ${TODAY_SQL} AND ${TODAY_SQL} + 30`,
    ),
  ]);

  const [end] = await query<{ d: string }>(`SELECT ($1::date + 6)::text AS d`, p);
  return {
    weekStart,
    weekEnd: end.d,
    isCurrentWeek: weekStart === thisWeek,
    households: visits.households,
    people: visits.people,
    firstVisits: visits.first_visits,
    prevHouseholds: prev.households,
    rescues: rescue.rescues,
    pounds: rescue.pounds,
    prevPounds: prevRescue.pounds,
    topPartner: partners[0] ?? null,
    topFood: foods[0] ?? null,
    volunteerHours: vol.hours,
    volunteers: vol.volunteers,
    topVolunteer: vols[0] ?? null,
    lowStock: low.map((l) => l.name),
    renewalsDue: renew.due,
  };
}

const lb = (n: number) => `${Math.round(n * 10) / 10} lb`;
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const list = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

/** Percent change, or null when there is no baseline to compare with. */
function change(now: number, before: number): number | null {
  if (before === 0) return null;
  return Math.round(((now - before) / before) * 100);
}

/** The rules. Each one looks at the facts and may add a sentence or a highlight. */
function applyRules(f: WeekFacts): Omit<WeeklyReport, "facts"> {
  const fired: string[] = [];
  const highlights: WeeklyReport["highlights"] = [];
  const visitText: string[] = [];
  const foodText: string[] = [];
  const peopleText: string[] = [];

  // --- Rule group 1: households served ---
  if (f.households === 0) {
    fired.push("R1 no visits");
    visitText.push("No households checked in this week.");
  } else {
    fired.push("R1 visits");
    visitText.push(
      `Nourish served ${plural(f.households, "household")}${f.people ? `, feeding about ${plural(f.people, "person", "people")}` : ""}.`,
    );
    const pct = change(f.households, f.prevHouseholds);
    if (pct !== null && pct >= 10) {
      fired.push("R2 visits up ≥10%");
      visitText.push(`That is ${pct}% more than the week before.`);
      highlights.push({ tone: "info", text: `Visits up ${pct}% from last week. Plan for more food next week.` });
    } else if (pct !== null && pct <= -10) {
      fired.push("R3 visits down ≥10%");
      visitText.push(`That is ${Math.abs(pct)}% fewer than the week before.`);
    }
    if (f.firstVisits > 0) {
      fired.push("R4 first visits");
      visitText.push(`${plural(f.firstVisits, "household")} visited for the first time. Welcome!`);
      highlights.push({ tone: "good", text: `${plural(f.firstVisits, "new household")} this week.` });
    }
  }

  // --- Rule group 2: food rescue ---
  if (f.rescues === 0) {
    fired.push("R5 no rescues");
    foodText.push("No food rescues were logged.");
    highlights.push({ tone: "watch", text: "No donations logged this week. Check in with partners." });
  } else {
    fired.push("R5 rescues");
    foodText.push(`Partners donated ${lb(f.pounds)} of food across ${plural(f.rescues, "rescue")}.`);
    if (f.topPartner) {
      fired.push("R6 top partner");
      foodText.push(`Thank you to ${f.topPartner.name}, who gave the most (${lb(f.topPartner.pounds)}).`);
    }
    if (f.topFood && f.topFood.pounds >= f.pounds * 0.3) {
      fired.push("R7 dominant food ≥30%");
      foodText.push(`${f.topFood.name} made up the largest share of donations.`);
    }
    const pct = change(f.pounds, f.prevPounds);
    if (pct !== null && Math.abs(pct) >= 25) {
      fired.push("R8 donations changed ≥25%");
      foodText.push(`Donations were ${pct > 0 ? "up" : "down"} ${Math.abs(pct)}% compared with last week.`);
    }
  }

  // --- Rule group 3: stock (only meaningful for the current week) ---
  if (f.isCurrentWeek && f.lowStock.length) {
    fired.push("R9 low stock");
    foodText.push(`Running low on ${list(f.lowStock)}.`);
    highlights.push({ tone: "watch", text: `Low stock (≤ ${LOW_STOCK_LB} lb): ${list(f.lowStock)}.` });
  }

  // --- Rule group 4: volunteers ---
  if (f.volunteers > 0) {
    fired.push("R10 volunteers");
    peopleText.push(
      `${plural(f.volunteers, "volunteer")} gave ${Math.round(f.volunteerHours * 10) / 10} hours of their time.`,
    );
    if (f.topVolunteer && f.volunteers > 1) {
      fired.push("R11 top volunteer");
      peopleText.push(`Special thanks to ${f.topVolunteer.name} (${f.topVolunteer.hours} hours).`);
    }
  } else {
    fired.push("R10 no volunteers");
    highlights.push({ tone: "watch", text: "No volunteer hours logged this week." });
  }

  // --- Rule group 5: upcoming renewals ---
  if (f.isCurrentWeek && f.renewalsDue > 0) {
    fired.push("R12 renewals due");
    highlights.push({ tone: "info", text: `${plural(f.renewalsDue, "household")} must renew enrollment in the next 30 days.` });
  }

  // Headline rule: lead with the most important fact.
  const range = `${formatDate(f.weekStart, { weekday: false, year: false })} – ${formatDate(f.weekEnd, { weekday: false })}`;
  const headline =
    f.households > 0
      ? `Week of ${range}: ${plural(f.households, "household")} served, ${lb(f.pounds)} rescued`
      : `Week of ${range}: a quiet week`;

  return {
    headline,
    paragraphs: [visitText, foodText, peopleText].map((s) => s.join(" ")).filter(Boolean),
    highlights,
    rulesFired: fired,
  };
}

export async function buildWeeklyReport(requested?: string) {
  const { weekStart, latest, thisWeek } = await resolveWeek(requested);
  const facts = await gatherFacts(weekStart, thisWeek);
  const [nav] = await query<{ prev: string; next: string }>(
    `SELECT ($1::date - 7)::text AS prev, ($1::date + 7)::text AS next`,
    [weekStart],
  );
  return {
    report: { facts, ...applyRules(facts) } satisfies WeeklyReport,
    prevWeek: nav.prev,
    nextWeek: nav.next <= thisWeek ? nav.next : null,
    latest,
  };
}
