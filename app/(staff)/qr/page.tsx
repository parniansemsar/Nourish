import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, Skeleton } from "@/components/ui";
import { PrintButton } from "@/components/kiosk/print-button";
import { QrPosters } from "@/components/qr-posters";

export const metadata: Metadata = { title: "QR codes" };

// Staff page (with the sidebar) for printing the kiosk QR codes.
export default function QrPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="print:hidden">
        <PageHeader eyebrow="Fighting Hunger. Feeding Hope." title="QR codes">
          Post these at the entrance so neighbors and volunteers can check in on their own phones.
        </PageHeader>
        <div className="mb-6 flex justify-end">
          <PrintButton />
        </div>
      </div>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <QrPosters />
      </Suspense>
    </div>
  );
}
