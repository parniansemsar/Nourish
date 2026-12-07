import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/ui";
import { CheckInPanel } from "@/components/check-in/check-in-panel";
import { ThisWeek, ThisWeekSkeleton } from "@/components/check-in/this-week";

export const metadata: Metadata = { title: "Check-in" };

export default function CheckInPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader eyebrow="Front desk · Fighting Hunger. Feeding Hope." title="Neighbor check-in">
        Households may visit once a week with an enrollment from the past year.
      </PageHeader>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <CheckInPanel />
        <aside>
          <Suspense fallback={<ThisWeekSkeleton />}>
            <ThisWeek />
          </Suspense>
        </aside>
      </div>
    </div>
  );
}
