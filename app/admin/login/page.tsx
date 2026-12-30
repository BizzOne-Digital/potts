import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAdmin } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ expired?: string }> }) {
  if (await getAdmin()) redirect("/admin/dashboard");
  const { expired } = await searchParams;
  return (
    <main className="grid min-h-dvh place-items-center bg-deep px-5 py-12">
      <div className="w-full max-w-md rounded-xl bg-white p-7 shadow-lift sm:p-9">
        <Image src="/brand/logo.svg" alt="Potts Radio & Scanner Programming" width={916} height={268} unoptimized loading="eager" className="h-auto w-56" />
        <h1 className="mt-7 mb-5 text-2xl">Admin sign in</h1>
        <LoginForm notice={expired ? "Your session has expired. Please sign in again." : ""} />
      </div>
    </main>
  );
}
