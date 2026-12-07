import type { Metadata } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { AlertTriangle } from "lucide-react";
import { PrintButton } from "@/components/kiosk/print-button";

export const metadata: Metadata = { title: "QR codes" };

export default function QrPage() {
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
        <Posters />
      </Suspense>
    </div>
  );
}

async function Posters() {
  // Build links from the address this site is being served at, so the codes
  // are right on localhost and on the deployed Vercel site alike.
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const origin = `${proto}://${host}`;
  const isLocal = /^(localhost|127\.|\[::1\])/.test(host);

  const posters = [
    { title: "Here for food?", text: "Scan to check in", url: `${origin}/welcome/neighbor`, color: "#ee0979" },
    { title: "Volunteering?", text: "Scan to sign in", url: `${origin}/welcome/volunteer`, color: "#009537" },
  ];
  const svgs = await Promise.all(
    posters.map((p) => QRCode.toString(p.url, { type: "svg", margin: 1, color: { dark: "#161616", light: "#ffffff" } })),
  );

  return (
    <>
      {isLocal && (
        <p className="mb-6 flex items-start gap-2 rounded-2xl border border-sun-100 bg-sun-50 p-4 text-sm text-sun-700 print:hidden">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          These codes point to {host}, which only works on this computer. After the site is deployed, open this page on the
          live site and print it from there.
        </p>
      )}
      <div className="grid gap-6 md:grid-cols-2 print:grid-cols-2">
        {posters.map((p, i) => (
          <section key={p.url} className="break-inside-avoid rounded-[2rem] border border-line bg-paper p-8 text-center shadow-card print:shadow-none">
            <p className="font-hand text-4xl font-bold tracking-wider text-leaf-500 uppercase">Nourish</p>
            <h2 className="font-hand mt-2 text-6xl leading-none font-bold tracking-wide uppercase" style={{ color: p.color }}>
              {p.title}
            </h2>
            <p className="mt-2 text-lg font-medium">{p.text}</p>
            <div
              className="mx-auto mt-5 w-56 rounded-2xl border-4 p-2"
              style={{ borderColor: p.color }}
              role="img"
              aria-label={`QR code for ${p.url}`}
              dangerouslySetInnerHTML={{ __html: svgs[i] }}
            />
            <p className="mt-4 text-xs break-all text-muted">{p.url}</p>
            <p className="mt-3 text-sm font-medium text-navy-500">Fighting Hunger. Feeding Hope.</p>
          </section>
        ))}
      </div>
    </>
  );
}
