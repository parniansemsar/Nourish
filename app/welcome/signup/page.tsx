import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { listCultures } from "@/lib/data/households";
import { SignupForm } from "@/components/kiosk/signup-form";

export const metadata: Metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="mx-auto h-96 w-full max-w-2xl animate-pulse rounded-[2rem] bg-line/60" />}>
      <Signup />
    </Suspense>
  );
}

async function Signup() {
  await connection();
  const cultures = await listCultures();
  return <SignupForm cultures={cultures} />;
}
