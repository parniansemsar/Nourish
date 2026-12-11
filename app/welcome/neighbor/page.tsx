import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { listCultures } from "@/lib/data/households";
import { NeighborKiosk } from "@/components/kiosk/neighbor-kiosk";

export const metadata: Metadata = { title: "Neighbor check-in" };

export default function NeighborKioskPage() {
  return (
    <Suspense fallback={<div className="mx-auto h-96 w-full max-w-xl animate-pulse rounded-[2rem] bg-line/60" />}>
      <Neighbor />
    </Suspense>
  );
}

// The culture list is needed if an expired household renews from this screen.
async function Neighbor() {
  await connection();
  const cultures = await listCultures();
  return <NeighborKiosk cultures={cultures} />;
}
