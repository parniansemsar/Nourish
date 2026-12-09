// Printable QR posters for the neighbor and volunteer kiosk pages.
// The links are built from the address the site is being served at, so the
// codes are correct on the live Vercel site.
import { headers } from "next/headers";
import QRCode from "qrcode";

export async function QrPosters() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const origin = `${proto}://${host}`;

  const posters = [
    { title: "Here for food?", text: "Scan to check in", url: `${origin}/welcome/neighbor`, color: "#ee0979" },
    { title: "Volunteering?", text: "Scan to sign in", url: `${origin}/welcome/volunteer`, color: "#009537" },
  ];
  const svgs = await Promise.all(
    posters.map((p) => QRCode.toString(p.url, { type: "svg", margin: 1, color: { dark: "#161616", light: "#ffffff" } })),
  );

  return (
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
  );
}
