import type { Metadata } from "next";
import { Suspense } from "react";
import { PrintButton } from "@/components/kiosk/print-button";
import { QrPosters } from "@/components/qr-posters";

export const metadata: Metadata = { title: "QR codes" };

export default function WelcomeQrPage() {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="text-2xl font-bold">Printable QR codes</h1>
          <p className="text-sm text-muted">Post these at the entrance so people can check in on their own phones.</p>
        </div>
        <PrintButton />
      </div>
      <Suspense>
        <QrPosters />
      </Suspense>
    </div>
  );
}
