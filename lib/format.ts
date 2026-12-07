// Small display helpers shared by pages.

/** "2026-11-03" -> "Tue, Nov 3, 2026". Parsed as a calendar date (no time zone shift). */
export function formatDate(isoDate: string, opts: { weekday?: boolean; year?: boolean } = {}) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString("en-US", {
    timeZone: "UTC",
    weekday: opts.weekday === false ? undefined : "short",
    month: "short",
    day: "numeric",
    year: opts.year === false ? undefined : "numeric",
  });
}

/** Minnesota ZIP codes run from 55001 to 56763. */
export function isMinnesotaZip(zip: string | null): boolean | null {
  if (!zip) return null;
  const n = Number(zip.slice(0, 5));
  if (!Number.isFinite(n)) return null;
  return n >= 55001 && n <= 56763;
}

export function fullName(fname: string, lname: string | null) {
  return lname ? `${fname} ${lname}` : fname;
}

export function initials(fname: string, lname: string | null) {
  return (fname[0] + (lname?.[0] ?? "")).toUpperCase();
}

/** Pounds with at most one decimal place: 40.5 -> "40.5 lb", 60 -> "60 lb". */
export function formatPounds(lb: number) {
  return `${Math.round(lb * 10) / 10} lb`;
}

/** Join class names, skipping falsy values. */
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
