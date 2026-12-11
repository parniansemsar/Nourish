import { redirect } from "next/navigation";

// The site's main address opens the visitor welcome page.
// Staff reach their dashboard through "Staff sign in" (/dashboard).
export default function Home() {
  redirect("/welcome");
}
