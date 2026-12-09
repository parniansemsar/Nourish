// Fair-share planner: a CONSTRAINT SATISFACTION (CSP) agent.
//
// Question it answers: "If we hand out X% of our stock this week, how should
// we split it between the households that are currently enrolled?"
//
//   Variables:  every 2-lb unit of food we plan to hand out (e.g. "Rice #3").
//   Domains:    the households that may receive that unit, plus RESERVE
//               (keep it on the shelf).
//   Constraints (hard):
//     C1 culture   - a unit only goes to a household whose cultures include that
//                    food, or the food belongs to no culture (apples, milk...),
//                    or the household listed no cultures.
//     C2 capacity  - a household gets at most its fair share, which is
//                    proportional to household size.
//     C3 minimum   - every household gets at least MIN_RATIO of its fair share.
//     C4 variety   - no single food makes up more than half of one basket.
//   Soft preference: organic units are offered to immunocompromised households first.
//
// Search: backtracking with MRV (most constrained unit first), value ordering
// (neediest household first) and forward checking (prune as soon as some
// household can no longer reach its minimum). If no solution is found within
// the node limit, the agent relaxes C3 step by step and says so.
//
// The planner only SUGGESTS. It never writes to the database.
import "server-only";
import { query, TODAY_SQL } from "@/lib/db";

export const UNIT_LB = 2;
const NODE_LIMIT = 50_000;
const RESERVE = -1;

type Household = {
  household_id: number;
  name: string;
  size: number;
  immunocomp: boolean;
  cultures: string[];
  allowed: Set<number>; // food ids this household may receive (C1)
};
type Food = { food_id: number; name: string; organic: boolean; stock: number; cultures: string[] };
type Unit = { food: Food; index: number };

export type PlanBasket = {
  household_id: number;
  name: string;
  size: number;
  immunocomp: boolean;
  cultures: string[];
  targetLb: number;
  minLb: number;
  items: { name: string; organic: boolean; lb: number }[];
  totalLb: number;
};

export type Plan = {
  sharePct: number;
  organicFirst: boolean;
  households: PlanBasket[];
  reserve: { name: string; lb: number }[];
  stats: {
    variables: number;
    householdsPlanned: number;
    nodes: number;
    backtracks: number;
    minRatioUsed: number;
    relaxations: string[];
    ms: number;
    solved: boolean;
  };
};

async function loadProblem() {
  const [households, foods] = await Promise.all([
    query<{ household_id: number; fname: string; lname: string | null; size: number; immunocomp: boolean | null; cultures: string[]; allowed: number[] }>(`
      WITH latest AS (
        SELECT DISTINCT ON (household_id) household_id, date, total_num_people
        FROM public."Enrollment" ORDER BY household_id, date DESC, enroll_id DESC)
      SELECT n.household_id, n.fname, n.lname, GREATEST(COALESCE(l.total_num_people, 1), 1)::int AS size, n.immunocomp,
             COALESCE((SELECT array_agg(c.name ORDER BY c.name) FROM public."Neighbor_Cultures" nc
                       JOIN public."Culture" c ON c.culture_id = nc.culture_id
                       WHERE nc.household_id = n.household_id), '{}') AS cultures,
             COALESCE((SELECT array_agg(DISTINCT cf.food_id) FROM public."Neighbor_Cultures" nc
                       JOIN public."Cultural_Foods" cf ON cf.culture_id = nc.culture_id
                       WHERE nc.household_id = n.household_id), '{}') AS allowed
      FROM public."Neighbor" n JOIN latest l ON l.household_id = n.household_id
      WHERE l.date >= ${TODAY_SQL} - INTERVAL '1 year'
      ORDER BY n.household_id`),
    query<{ food_id: number; name: string; is_organic: boolean | null; stock: number; cultures: string[] }>(`
      WITH latest AS (
        SELECT DISTINCT ON (food_id) food_id, quantity FROM public."Inventory"
        ORDER BY food_id, date_time DESC, inv_id DESC)
      SELECT f.food_id, f.name, f.is_organic, COALESCE(l.quantity, 0)::float8 AS stock,
             COALESCE((SELECT array_agg(c.name) FROM public."Cultural_Foods" cf
                       JOIN public."Culture" c ON c.culture_id = cf.culture_id
                       WHERE cf.food_id = f.food_id), '{}') AS cultures
      FROM public."Food_Types" f LEFT JOIN latest l ON l.food_id = f.food_id
      ORDER BY f.name`),
  ]);

  const foodList: Food[] = foods.map((f) => ({
    food_id: f.food_id,
    name: f.name,
    organic: !!f.is_organic,
    stock: f.stock,
    cultures: f.cultures,
  }));
  const generalFoods = foodList.filter((f) => f.cultures.length === 0).map((f) => f.food_id);

  const hh: Household[] = households.map((h) => ({
    household_id: h.household_id,
    name: h.lname ? `${h.fname} ${h.lname}` : h.fname,
    size: h.size,
    immunocomp: !!h.immunocomp,
    cultures: h.cultures,
    // C1: cultural foods + foods tied to no culture; no cultures listed -> everything.
    allowed: new Set(h.cultures.length ? [...h.allowed, ...generalFoods] : foodList.map((f) => f.food_id)),
  }));
  return { households: hh, foods: foodList };
}

/** One full CSP search with a given minimum ratio (C3). */
function solve(households: Household[], units: Unit[], minRatio: number, organicFirst: boolean) {
  const totalSize = households.reduce((s, h) => s + h.size, 0);
  const n = units.length;
  const target = households.map((h) => (n * h.size) / totalSize); // in units
  const maxU = target.map((t) => Math.ceil(t)); // C2
  const minU = target.map((t) => Math.floor(t * minRatio)); // C3
  const varietyMax = maxU.map((m) => Math.max(1, Math.ceil(m / 2))); // C4

  const assignment = new Array<number>(n).fill(Number.NaN); // household index or RESERVE
  const count = new Array<number>(households.length).fill(0);
  const perFood = households.map(() => new Map<number, number>());
  let nodes = 0;
  let backtracks = 0;

  /** Values still legal for unit u under C1, C2 and C4. */
  const legal = (u: number): number[] => {
    const food = units[u].food;
    const out: number[] = [];
    households.forEach((h, i) => {
      if (!h.allowed.has(food.food_id)) return; // C1
      if (count[i] >= maxU[i]) return; // C2
      if ((perFood[i].get(food.food_id) ?? 0) >= varietyMax[i]) return; // C4
      out.push(i);
    });
    return out;
  };

  /** Forward check for C3: can every household still reach its minimum? */
  const minimumsReachable = (): boolean => {
    const possible = new Array<number>(households.length).fill(0);
    for (let u = 0; u < n; u++) {
      if (!Number.isNaN(assignment[u])) continue;
      for (const i of legal(u)) possible[i]++;
    }
    return households.every((_, i) => count[i] + possible[i] >= minU[i]);
  };

  const backtrack = (assigned: number): boolean => {
    if (++nodes > NODE_LIMIT) return false;
    if (assigned === n) return households.every((_, i) => count[i] >= minU[i]);

    // MRV: pick the unassigned unit with the fewest legal households.
    let best = -1;
    let bestValues: number[] = [];
    for (let u = 0; u < n; u++) {
      if (!Number.isNaN(assignment[u])) continue;
      const values = legal(u);
      if (best === -1 || values.length < bestValues.length) {
        best = u;
        bestValues = values;
        if (values.length === 0) break;
      }
    }

    // Value ordering: neediest household first (furthest below its fair share);
    // organic units go to immunocompromised households first if enabled.
    const food = units[best].food;
    const ordered = [...bestValues].sort((a, b) => {
      if (organicFirst && food.organic && households[a].immunocomp !== households[b].immunocomp) {
        return households[a].immunocomp ? -1 : 1;
      }
      return target[b] - count[b] - (target[a] - count[a]);
    });

    for (const i of [...ordered, RESERVE]) {
      assignment[best] = i;
      if (i !== RESERVE) {
        count[i]++;
        perFood[i].set(food.food_id, (perFood[i].get(food.food_id) ?? 0) + 1);
      }
      if (minimumsReachable() && backtrack(assigned + 1)) return true;
      if (i !== RESERVE) {
        count[i]--;
        perFood[i].set(food.food_id, (perFood[i].get(food.food_id) ?? 0) - 1);
      }
      assignment[best] = Number.NaN;
      if (nodes > NODE_LIMIT) return false;
    }
    backtracks++;
    return false;
  };

  const solved = backtrack(0);
  return { solved, assignment, nodes, backtracks, target, minU };
}

export async function planFairShare(sharePct: number, organicFirst: boolean): Promise<Plan> {
  const started = Date.now();
  const { households, foods } = await loadProblem();

  // Variables: the 2-lb units we plan to hand out this week.
  const units: Unit[] = [];
  for (const food of foods) {
    const count = Math.floor((food.stock * sharePct) / 100 / UNIT_LB);
    for (let k = 0; k < count; k++) units.push({ food, index: k });
  }

  // Try the strict minimum first, then relax C3 in steps if needed.
  const relaxations: string[] = [];
  let result = solve(households, units, 0.8, organicFirst);
  let minRatio = 0.8;
  let totalNodes = result.nodes;
  let totalBacktracks = result.backtracks;
  for (const r of [0.6, 0.4, 0.2, 0]) {
    if (result.solved || households.length === 0) break;
    relaxations.push(`No plan gave every household ${Math.round(minRatio * 100)}% of its share; relaxed to ${Math.round(r * 100)}%.`);
    minRatio = r;
    result = solve(households, units, r, organicFirst);
    totalNodes += result.nodes;
    totalBacktracks += result.backtracks;
  }

  const baskets: PlanBasket[] = households.map((h, i) => {
    const byFood = new Map<string, { name: string; organic: boolean; lb: number }>();
    units.forEach((u, k) => {
      if (result.assignment[k] !== i) return;
      const item = byFood.get(u.food.name) ?? { name: u.food.name, organic: u.food.organic, lb: 0 };
      item.lb += UNIT_LB;
      byFood.set(u.food.name, item);
    });
    const items = [...byFood.values()].sort((a, b) => b.lb - a.lb);
    return {
      household_id: h.household_id,
      name: h.name,
      size: h.size,
      immunocomp: h.immunocomp,
      cultures: h.cultures,
      targetLb: Math.round(result.target[i] * UNIT_LB * 10) / 10,
      minLb: result.minU[i] * UNIT_LB,
      items,
      totalLb: items.reduce((s, x) => s + x.lb, 0),
    };
  });

  const reserveByFood = new Map<string, number>();
  for (const f of foods) {
    const handedOut = units.filter((u, k) => u.food === f && result.assignment[k] !== RESERVE && !Number.isNaN(result.assignment[k])).length;
    const left = f.stock - handedOut * UNIT_LB;
    if (left > 0.05) reserveByFood.set(f.name, Math.round(left * 10) / 10);
  }

  return {
    sharePct,
    organicFirst,
    households: baskets,
    reserve: [...reserveByFood].map(([name, lb]) => ({ name, lb })).sort((a, b) => b.lb - a.lb),
    stats: {
      variables: units.length,
      householdsPlanned: households.length,
      nodes: totalNodes,
      backtracks: totalBacktracks,
      minRatioUsed: minRatio,
      relaxations,
      ms: Date.now() - started,
      solved: result.solved,
    },
  };
}
