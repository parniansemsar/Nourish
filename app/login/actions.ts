"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { STAFF_COOKIE, staffToken } from "@/lib/auth";

/** Only allow redirects back into this site (never to another domain). */
function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" && value !== "/" ? value : "/dashboard";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}

export async function loginAction(_: string | null, formData: FormData): Promise<string | null> {
  const expected = await staffToken();
  const next = safeNext(formData.get("next"));
  if (expected === null) redirect(next); // no passcode configured: nothing to check

  const passcode = String(formData.get("passcode") ?? "");
  if (passcode !== process.env.STAFF_PASSCODE) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return "That passcode isn’t right.";
  }
  (await cookies()).set(STAFF_COOKIE, expected, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12, // one 12-hour shift
  });
  redirect(next);
}

export async function logoutAction() {
  (await cookies()).delete(STAFF_COOKIE);
  redirect("/welcome");
}
