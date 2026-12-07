import type { Metadata } from "next";
import { NeighborKiosk } from "@/components/kiosk/neighbor-kiosk";

export const metadata: Metadata = { title: "Neighbor check-in" };

export default function NeighborKioskPage() {
  return <NeighborKiosk />;
}
