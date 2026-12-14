"use server";
// Server Actions for every form outside check-in. Each one validates its
// input with zod, calls a data function, turns errors into friendly
// messages, and refreshes the affected pages.
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/lib/types";
import { isStaff } from "@/lib/require-staff";
import {
  addProxy,
  createHousehold,
  friendlyDbError,
  removeProxy,
  renewEnrollment,
  setCultures,
  updateNeighbor,
  UserError,
} from "@/lib/data/households";
import {
  addCulture,
  addFood,
  addPartner,
  addVolunteer,
  logRescue,
  logVolunteerHours,
  setCulturalFood,
  setStock,
} from "@/lib/data/operations";

/* ------------------------------ helpers ------------------------------- */

const text = (max = 60) => z.string().trim().min(1, "is required").max(max);
const optionalText = (max = 60) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v));
const phone = z
  .string()
  .trim()
  .refine((v) => v.replace(/\D/g, "").length === 10, "must have 10 digits")
  .transform((v) => {
    const d = v.replace(/\D/g, "");
    return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`; // store as 651-555-0101
  });
const count = z.coerce.number().int("must be a whole number").min(0, "can't be negative").max(30);
const zip = z
  .string()
  .trim()
  .refine((v) => v === "" || /^\d{5}$/.test(v), "must be 5 digits")
  .transform((v) => (v === "" ? null : v));
const id = z.coerce.number().int().positive();

const LABELS: Record<string, string> = {
  fname: "First name",
  lname: "Last name",
  phone_no: "Phone",
  phone: "Phone",
  phone_num: "Phone",
  num_children: "Children",
  num_adults: "Adults",
  num_seniors: "Seniors",
  zipcode: "ZIP code",
  hours: "Hours",
  date: "Date",
  name: "Name",
  email: "Email",
  partner_id: "Partner",
  pounds: "Pounds",
};

function firstIssue(error: z.ZodError): string {
  const issue = error.issues[0];
  const field = LABELS[String(issue.path[0])] ?? "A field";
  return `${field} ${issue.message}.`;
}

/** Run a mutation and turn any error into an ActionResult. */
async function run(work: () => Promise<string>, paths: string[]): Promise<ActionResult> {
  if (!(await isStaff())) return { ok: false, message: "Your staff session has ended. Please sign in again." };
  try {
    const message = await work();
    for (const p of paths) revalidatePath(p);
    return { ok: true, message };
  } catch (error) {
    if (error instanceof UserError) return { ok: false, message: error.message };
    const friendly = friendlyDbError(error);
    if (friendly) return { ok: false, message: friendly };
    console.error(error);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
}

const form = (fd: FormData) => Object.fromEntries(fd.entries());

const enrollmentSchema = z
  .object({ num_children: count, num_adults: count, num_seniors: count, zipcode: zip })
  .refine((e) => e.num_children + e.num_adults + e.num_seniors > 0, {
    message: "must include at least one person",
    path: ["num_adults"],
  });

/* ----------------------------- households ----------------------------- */

export async function createHouseholdAction(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const parsed = z
    .object({ fname: text(), lname: optionalText(), phone_no: phone })
    .and(enrollmentSchema)
    .safeParse(form(fd));
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };
  const d = parsed.data;

  const cultureIds = fd.getAll("culture").map(Number).filter(Number.isInteger);
  const proxies = [0, 1]
    .map((i) => ({ fname: String(fd.get(`proxy_fname_${i}`) ?? "").trim(), lname: String(fd.get(`proxy_lname_${i}`) ?? "").trim() }))
    .filter((p) => p.fname && p.lname);

  return run(async () => {
    const newId = await createHousehold({
      fname: d.fname,
      lname: d.lname,
      phone_no: d.phone_no,
      immunocomp: fd.get("immunocomp") === "on",
      enrollment: d,
      cultureIds,
      proxies,
    });
    return `Enrolled ${d.fname} as household #${newId}.`;
  }, ["/households", "/check-in", "/dashboard"]);
}

export async function renewEnrollmentAction(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const parsed = z.object({ household_id: id }).and(enrollmentSchema).safeParse(form(fd));
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };
  return run(async () => {
    await renewEnrollment(parsed.data.household_id, parsed.data);
    return "Enrollment renewed for another year.";
  }, ["/households", "/check-in", "/dashboard"]);
}

export async function updateNeighborAction(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const parsed = z
    .object({ household_id: id, fname: text(), lname: optionalText(), phone_no: phone })
    .safeParse(form(fd));
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };
  const d = parsed.data;
  return run(async () => {
    await updateNeighbor(d.household_id, { ...d, immunocomp: fd.get("immunocomp") === "on" });
    return "Contact details saved.";
  }, ["/households", "/check-in"]);
}

export async function setCulturesAction(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const parsed = z.object({ household_id: id }).safeParse(form(fd));
  if (!parsed.success) return { ok: false, message: "Invalid household." };
  const cultureIds = fd.getAll("culture").map(Number).filter(Number.isInteger);
  return run(async () => {
    await setCultures(parsed.data.household_id, cultureIds);
    return "Preferences saved.";
  }, ["/households", "/check-in"]);
}

export async function addProxyAction(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const parsed = z.object({ household_id: id, fname: text(), lname: text() }).safeParse(form(fd));
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };
  const d = parsed.data;
  return run(async () => {
    await addProxy(d.household_id, d.fname, d.lname);
    return `Added ${d.fname} ${d.lname}.`;
  }, ["/households", "/check-in"]);
}

export async function removeProxyAction(householdId: number, fname: string, lname: string): Promise<ActionResult> {
  const parsed = z.object({ householdId: id, fname: text(), lname: text() }).safeParse({ householdId, fname, lname });
  if (!parsed.success) return { ok: false, message: "Invalid proxy." };
  return run(async () => {
    await removeProxy(householdId, fname, lname);
    return `Removed ${fname} ${lname}.`;
  }, ["/households", "/check-in"]);
}

/* ----------------------------- volunteers ----------------------------- */

export async function logHoursAction(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const parsed = z
    .object({
      phone: z.string().trim().refine((v) => v.replace(/\D/g, "").length === 10, "must have 10 digits"),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "is required"),
      hours: z.coerce.number().positive("must be more than 0").max(16, "can't be more than 16"),
    })
    .safeParse(form(fd));
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };
  const d = parsed.data;
  return run(async () => {
    const name = await logVolunteerHours(d.phone, d.date, d.hours);
    return `Thanks, ${name}! ${d.hours} hours logged.`;
  }, ["/volunteers", "/dashboard"]);
}

export async function addVolunteerAction(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const parsed = z
    .object({
      fname: text(),
      lname: optionalText(),
      phone_num: phone,
      email: z
        .string()
        .trim()
        .refine((v) => v === "" || z.email().safeParse(v).success, "isn't a valid address")
        .transform((v) => (v === "" ? null : v)),
    })
    .safeParse(form(fd));
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };
  return run(async () => {
    await addVolunteer(parsed.data);
    return `Welcome, ${parsed.data.fname}!`;
  }, ["/volunteers"]);
}

/* ------------------------------ rescues ------------------------------- */

export async function logRescueAction(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const partner = id.safeParse(fd.get("partner_id"));
  if (!partner.success) return { ok: false, message: "Choose a partner." };

  // Item rows arrive as food_id[] / quantity[] pairs. Same food twice is combined.
  const foods = fd.getAll("food_id").map(String);
  const quantities = fd.getAll("quantity").map(String);
  const totals = new Map<number, number>();
  for (let i = 0; i < foods.length; i++) {
    if (!foods[i] && !quantities[i]) continue;
    const food = Number(foods[i]);
    const qty = Number(quantities[i]);
    if (!Number.isInteger(food) || food <= 0) return { ok: false, message: `Row ${i + 1}: choose a food.` };
    if (!(qty > 0) || qty > 5000) return { ok: false, message: `Row ${i + 1}: pounds must be between 0 and 5000.` };
    totals.set(food, (totals.get(food) ?? 0) + qty);
  }
  if (totals.size === 0) return { ok: false, message: "Add at least one food item." };

  const items = [...totals].map(([food_id, quantity]) => ({ food_id, quantity }));
  const pounds = items.reduce((s, i) => s + i.quantity, 0);
  return run(async () => {
    const rescueId = await logRescue(partner.data, items);
    return `Rescue #${rescueId} saved: ${Math.round(pounds * 10) / 10} lb added to inventory.`;
  }, ["/rescues", "/inventory", "/check-in", "/dashboard"]);
}

export async function addPartnerAction(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const parsed = z.object({ name: text(80) }).safeParse(form(fd));
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };
  return run(async () => {
    await addPartner(parsed.data.name);
    return `Added ${parsed.data.name}.`;
  }, ["/rescues"]);
}

/* -------------------------- foods & cultures -------------------------- */

export async function toggleCulturalFoodAction(cultureId: number, foodId: number, linked: boolean): Promise<ActionResult> {
  const parsed = z.object({ cultureId: id, foodId: id, linked: z.boolean() }).safeParse({ cultureId, foodId, linked });
  if (!parsed.success) return { ok: false, message: "Invalid selection." };
  return run(async () => {
    await setCulturalFood(cultureId, foodId, linked);
    return "Saved.";
  }, ["/foods", "/check-in", "/inventory"]);
}

export async function addFoodAction(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const parsed = z.object({ name: text() }).safeParse(form(fd));
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };
  return run(async () => {
    await addFood(parsed.data.name, fd.get("is_organic") === "on");
    return `Added ${parsed.data.name}.`;
  }, ["/foods", "/inventory", "/rescues"]);
}

export async function addCultureAction(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const parsed = z.object({ name: text() }).safeParse(form(fd));
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };
  return run(async () => {
    await addCulture(parsed.data.name);
    return `Added ${parsed.data.name}.`;
  }, ["/foods", "/households"]);
}

/* ------------------------------ inventory ----------------------------- */

/** Staff set the pounds on the shelf now (e.g. after a distribution). */
export async function setStockAction(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const parsed = z
    .object({
      food_id: id,
      // An empty box must not silently become 0 lb.
      pounds: z
        .string()
        .trim()
        .min(1, "is required")
        .transform(Number)
        .pipe(z.number("must be a number").min(0, "can't be negative").max(100000, "is too large")),
    })
    .safeParse(form(fd));
  if (!parsed.success) return { ok: false, message: firstIssue(parsed.error) };
  const { food_id, pounds } = parsed.data;
  const rounded = Math.round(pounds * 10) / 10;
  return run(async () => {
    const name = await setStock(food_id, rounded);
    return `${name} set to ${rounded} lb.`;
  }, ["/inventory", "/dashboard", "/check-in", "/planner", "/report"]);
}
