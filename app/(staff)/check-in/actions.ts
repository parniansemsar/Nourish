"use server";
// Server Actions for the check-in page. The browser calls these like normal
// functions; Next.js runs them on the server, where the database lives.
// Every input is validated with zod because actions can be called directly.
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCheckInDetails, recordCheckIn, searchHouseholds } from "@/lib/data/check-in";
import type { ActionResult, CheckInDetails, HouseholdSearchResult } from "@/lib/types";
import { isStaff } from "@/lib/require-staff";

const searchSchema = z.string().max(60);
const householdIdSchema = z.number().int().positive();

export async function searchAction(term: string): Promise<HouseholdSearchResult[]> {
  if (!(await isStaff())) return [];
  const parsed = searchSchema.safeParse(term);
  if (!parsed.success) return [];
  return searchHouseholds(parsed.data);
}

export async function detailsAction(householdId: number): Promise<CheckInDetails | null> {
  if (!(await isStaff())) return null;
  const parsed = householdIdSchema.safeParse(householdId);
  if (!parsed.success) return null;
  return getCheckInDetails(parsed.data);
}

export async function checkInAction(householdId: number): Promise<ActionResult> {
  if (!(await isStaff())) return { ok: false, message: "Your staff session has ended. Please sign in again." };
  const parsed = householdIdSchema.safeParse(householdId);
  if (!parsed.success) return { ok: false, message: "Invalid household." };

  try {
    const result = await recordCheckIn(parsed.data);
    if (!result.ok) return { ok: false, message: result.reason };
    // Refresh the "this week" list on the page.
    revalidatePath("/check-in");
    return {
      ok: true,
      message: result.firstVisit ? "Checked in. Welcome to their first visit!" : "Checked in.",
    };
  } catch (error) {
    console.error("Check-in failed", error);
    return { ok: false, message: "Something went wrong saving the visit. Please try again." };
  }
}
