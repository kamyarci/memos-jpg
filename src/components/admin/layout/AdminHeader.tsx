import Link from "next/link";

import { logout } from "@/actions/auth.actions";

export function AdminHeader() {
  return (
    <header className="flex items-center justify-between px-6 py-8">
      <Link
        href="/admin"
        className="font-sans text-3xl font-bold tracking-tight"
      >
        memos.jpg
      </Link>

      <form action={logout}>
        <button
          type="submit"
          className="cursor-pointer font-mono text-xs hover:underline"
        >
          sign out →
        </button>
      </form>
    </header>
  );
}
