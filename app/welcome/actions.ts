"use server";
// Public Server Actions for the welcome kiosk. They return short codes rather
// than sentences, so the kiosk can show each message in the visitor's language.
// Anyone can call these, so
// they reveal as little as possible: only a first name and last initial,
// never household details, other phone numbers or visit history.
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { query, TODAY_SQL } from "@/lib/db";
import { getCheckInDetails, recordCheckIn } from "@/lib/data/check-in";
import { logVolunteerHours } from "@/lib/data/operations";
import { UserError } from "@/lib/data/households";

const phoneSchema = z.string().refine((v) => v.replace(/\D/g, "").length === 10);

export type KioskLookup =
  | { kind: "eligible"; name: string; firstVisit: boolean }
  | { kind: "visited"; name: string }
  | { kind: "expired"; name: string }
  | { kind: "needs_help"; name: string }
  | { kind: "not_found" }
  | { kind: "error"; code: "digits" | "error" };

export type KioskCheckIn =
  | { ok: true; name: string; firstVisit: boolean; foods: { name: string; organic: boolean }[] }
  | { ok: false; code: "digits" | "not_found" | "see_volunteer" | "error" };

export type KioskVolunteer = { ok: true; name: string } | { ok: false; code: "input" | "already" | "not_found" | "error" };

/** "Emily Johnson" -> "Emily J." */
const shortName = (fname: string, lname: string | null) => (lname ? `${fname} ${lname[0]}.` : fname);

async function findHousehold(phone: string) {
  const digits = phone.replace(/\D/g, "");
  const [row] = await query<{ household_id: number }>(
    `SELECT household_id FROM public."Neighbor" WHERE regexp_replace(phone_no, '\\D', '', 'g') = $1`,
    [digits],
  );
  return row?.household_id ?? null;
}

export async function kioskLookupAction(phone: string): Promise<KioskLookup> {
  if (!phoneSchema.safeParse(phone).success) return { kind: "error", code: "digits" };
  try {
    const id = await findHousehold(phone);
    if (!id) return { kind: "not_found" };
    const d = await getCheckInDetails(id);
    if (!d) return { kind: "not_found" };
    const name = shortName(d.fname, d.lname);
    switch (d.eligibility.status) {
      case "eligible":
        return { kind: "eligible", name, firstVisit: d.isFirstVisit };
      case "visited_this_week":
        return { kind: "visited", name };
      default:
        return d.eligibility.status === "expired" ? { kind: "expired", name } : { kind: "needs_help", name };
    }
  } catch (error) {
    console.error(error);
    return { kind: "error", code: "error" };
  }
}

export async function kioskCheckInAction(phone: string): Promise<KioskCheckIn> {
  if (!phoneSchema.safeParse(phone).success) return { ok: false, code: "digits" };
  try {
    const id = await findHousehold(phone);
    if (!id) return { ok: false, code: "not_found" };
    // recordCheckIn re-checks enrollment and the once-a-week rule itself.
    const result = await recordCheckIn(id);
    if (!result.ok) return { ok: false, code: "see_volunteer" };

    const d = await getCheckInDetails(id);
    const foods = new Map<string, boolean>();
    for (const c of d?.cultures ?? []) {
      for (const f of c.foods) if (f.pounds_in_stock > 0) foods.set(f.name, !!f.is_organic);
    }
    revalidatePath("/check-in");
    revalidatePath("/dashboard");
    return {
      ok: true,
      name: d ? shortName(d.fname, d.lname) : "friend",
      firstVisit: result.firstVisit,
      foods: [...foods].slice(0, 8).map(([name, organic]) => ({ name, organic })),
    };
  } catch (error) {
    console.error(error);
    return { ok: false, code: "error" };
  }
}

export async function kioskVolunteerAction(
  phone: string,
  hours: number,
): Promise<KioskVolunteer> {
  const parsed = z.object({ phone: phoneSchema, hours: z.number().positive().max(12) }).safeParse({ phone, hours });
  if (!parsed.success) return { ok: false, code: "input" };
  try {
    const [{ today }] = await query<{ today: string }>(`SELECT ${TODAY_SQL}::text AS today`);
    const name = await logVolunteerHours(phone, today, hours);
    revalidatePath("/volunteers");
    revalidatePath("/dashboard");
    return { ok: true, name };
  } catch (error) {
    if (error instanceof UserError) {
      // Don't confirm whether a phone number belongs to a volunteer.
      return { ok: false, code: error.message.includes("already") ? "already" : "not_found" };
    }
    console.error(error);
    return { ok: false, code: "error" };
  }
}
