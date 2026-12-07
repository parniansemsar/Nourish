import { Sidebar } from "@/components/sidebar";
import { passcodeConfigured } from "@/lib/auth";

// Layout for staff pages only: sidebar + content. The proxy (proxy.ts)
// makes sure only people with the staff passcode reach these pages.
export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar protectedMode={passcodeConfigured()} />
      <main className="min-w-0 flex-1 px-5 py-8 md:px-10 md:py-10">{children}</main>
    </div>
  );
}
