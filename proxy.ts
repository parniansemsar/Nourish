// Runs before every staff page loads. Without a valid staff cookie the
// visitor is sent to /login. The public kiosk (/welcome) and the login page
// are excluded by the matcher below. Server Actions also re-check on their own.
import { NextResponse, type NextRequest } from "next/server";
import { isStaffCookieValid, STAFF_COOKIE } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  // The home page is public: it forwards visitors to the welcome kiosk.
  if (request.nextUrl.pathname === "/") return NextResponse.next();
  if (await isStaffCookieValid(request.cookies.get(STAFF_COOKIE)?.value)) {
    return NextResponse.next();
  }
  const login = new URL("/login", request.url);
  login.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(login);
}

export const config = {
  // Everything except the kiosk, login, Next.js internals and static files.
  matcher: ["/((?!welcome|login|_next/|favicon.ico|.*\\.[a-z0-9]+$).*)"],
};
