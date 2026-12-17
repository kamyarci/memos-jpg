import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/LoginForm";
import { getAdmin } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "𓍊 𓋼 𓍊",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function LoginPage() {
  const admin = await getAdmin();

  if (admin) {
    redirect("/admin/photos");
  }

  return (
    <main className="flex min-h-dvh items-center justify-center px-6 py-10">
      <div className="w-full max-w-[360px]">
        <div className="mb-10">
          <h1 className="font-sans text-5xl font-bold tracking-[-0.07em] max-[400px]:text-4xl">
            memos.jpg
          </h1>

          <p className="mt-3 font-mono text-xs text-muted">[private access]</p>
        </div>

        <LoginForm />

        <Link
          href="/"
          className="mt-8 block w-fit font-mono text-xs text-muted hover:text-ink"
        >
          back to gallery
        </Link>
      </div>
    </main>
  );
}
