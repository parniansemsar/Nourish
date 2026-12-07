import type { Metadata } from "next";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/amatic-sc/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Nourish", template: "%s · Nourish" },
  description: "Check-ins, enrollment, donations and inventory for the Nourish food shelf.",
};

// Root layout shared by the staff app and the public welcome kiosk.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
