// Staff passcode. Visitors only see /welcome; everything else needs the
// passcode set in STAFF_PASSCODE (in .env.local, and in Vercel's settings).
//
// The browser keeps a cookie holding a SHA-256 hash of the passcode, never
// the passcode itself. If STAFF_PASSCODE is not set, the staff pages stay
// open (handy for local development) and a warning is logged.

export const STAFF_COOKIE = "nourish_staff";

async function sha256(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** The cookie value that proves someone entered the right passcode. */
export async function staffToken(): Promise<string | null> {
  const passcode = process.env.STAFF_PASSCODE;
  if (!passcode) return null;
  return sha256(`nourish-staff:${passcode}`);
}

/** True when the passcode is not configured, or the cookie matches it. */
export async function isStaffCookieValid(cookieValue: string | undefined): Promise<boolean> {
  const expected = await staffToken();
  if (expected === null) return true;
  return cookieValue === expected;
}

export function passcodeConfigured() {
  return Boolean(process.env.STAFF_PASSCODE);
}
