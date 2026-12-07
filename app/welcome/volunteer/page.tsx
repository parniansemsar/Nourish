import type { Metadata } from "next";
import { VolunteerKiosk } from "@/components/kiosk/volunteer-kiosk";

export const metadata: Metadata = { title: "Volunteer sign-in" };

export default function VolunteerKioskPage() {
  return <VolunteerKiosk />;
}
