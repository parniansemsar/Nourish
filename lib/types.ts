// Shared TypeScript types. Each one mirrors a table (or a query result)
// in the Nourish database, so pages and data functions agree on shapes.

/** One row of a household search (matched on phone, name or proxy name). */
export type HouseholdSearchResult = {
  household_id: number;
  fname: string;
  lname: string | null;
  phone_no: string;
  /** Set when the match came from a proxy's name rather than the household. */
  matched_proxy: string | null;
};

/** Latest row of the "Enrollment" table for a household. */
export type Enrollment = {
  enroll_id: number;
  date: string; // YYYY-MM-DD
  num_children: number | null;
  num_adults: number | null;
  num_seniors: number | null;
  total_num_people: number | null;
  zipcode: string | null;
};

export type Proxy = { fname: string; lname: string };

/** A food linked to one of the household's cultures, with current stock. */
export type CulturalFood = {
  food_id: number;
  name: string;
  is_organic: boolean | null;
  pounds_in_stock: number;
};

export type CultureWithFoods = {
  culture_id: number;
  name: string;
  foods: CulturalFood[];
};

/** Why a household can or cannot check in right now. */
export type Eligibility =
  | { status: "eligible"; expiresOn: string }
  | { status: "visited_this_week"; lastVisit: string; expiresOn: string }
  | { status: "expired"; expiredOn: string }
  | { status: "not_enrolled" };

/** Everything the check-in screen needs about one household. */
export type CheckInDetails = {
  household_id: number;
  fname: string;
  lname: string | null;
  phone_no: string;
  immunocomp: boolean | null;
  enrollment: Enrollment | null;
  eligibility: Eligibility;
  isFirstVisit: boolean;
  totalVisits: number;
  recentVisits: string[]; // YYYY-MM-DD, newest first
  proxies: Proxy[];
  cultures: CultureWithFoods[];
  today: string;
};

/** A row in the "checked in this week" list. */
export type RecentSignIn = {
  household_id: number;
  fname: string;
  lname: string | null;
  date: string;
  first_sign_in: boolean | null;
  total_num_people: number | null;
};

/** Result returned by any form action. */
export type ActionResult = { ok: true; message: string } | { ok: false; message: string };
