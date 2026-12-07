// Used inside staff Server Actions. Server Actions can be called directly
// (not only from our pages), so each one checks the staff cookie itself
// instead of trusting that the page it came from was protected.
import "server-only";
import { cookies } from "next/headers";
import { isStaffCookieValid, STAFF_COOKIE } from "@/lib/auth";

export async function isStaff(): Promise<boolean> {
  const jar = await cookies();
  return isStaffCookieValid(jar.get(STAFF_COOKIE)?.value);
}
