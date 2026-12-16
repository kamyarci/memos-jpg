"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

import { logout } from "@/actions/auth.actions";

const navigation = [
  {
    label: "photographs",
    href: "/admin/photos",
  },
];

export function AdminHeader() {
  const pathname = usePathname();

  return (
    <header className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-6 px-6 py-7 sm:grid-cols-[1fr_auto_1fr]">
      <Link
        href="/admin/photos"
        className="justify-self-start font-sans text-3xl font-bold tracking-tight"
      >
        memos.jpg
      </Link>

      <nav
        aria-label="Admin navigation"
        className="col-span-2 row-start-2 flex items-center gap-7 text-sm sm:col-span-1 sm:col-start-2 sm:row-start-1"
      >
        {navigation.map(({ label, href }) => {
          const isActive = pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`transition-colors ${
                isActive
                  ? "text-ink underline decoration-1 underline-offset-8"
                  : "text-muted hover:text-ink"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      <form
        action={logout}
        className="col-start-2 row-start-1 justify-self-end sm:col-start-3"
      >
        <button
          type="submit"
          className="-my-3 flex cursor-pointer items-center gap-2 py-3 font-mono text-xs text-muted hover:text-ink"
        >
          sign out
          <ArrowUpRight size={15} strokeWidth={1.5} />
        </button>
      </form>
    </header>
  );
}
