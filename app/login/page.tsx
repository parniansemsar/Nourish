import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Staff sign in" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="bg-nourish-gradient grid min-h-screen place-items-center px-5 py-10">
      <div className="w-full max-w-sm rounded-3xl bg-paper p-8 shadow-2xl">
        <p className="font-hand text-5xl font-bold tracking-wider text-leaf-500 uppercase">Nourish</p>
        <h1 className="mt-2 text-xl font-semibold">Staff sign in</h1>
        <p className="mt-1 text-sm text-muted">Enter the staff passcode to open the volunteer tools.</p>
        <Suspense>
          <LoginForm searchParams={searchParams} />
        </Suspense>
        <Link href="/welcome" className="mt-6 block text-center text-sm font-medium text-berry-600 hover:text-berry-700">
          Visiting Nourish? Go to the welcome kiosk →
        </Link>
      </div>
    </div>
  );
}
