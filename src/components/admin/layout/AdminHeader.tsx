"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

import { logout } from "@/actions/auth.actions";

const navigation = [
  {
    label: "Photographs",
    href: "/admin/photos",
  },
];

export function AdminHeader() {
  const pathname = usePathname();

  return (
    <header className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-6 px-6 py-7 md:grid-cols-[1fr_auto_1fr]">
      <Link
        href="/admin/photos"
        className="justify-self-start font-sans text-3xl font-bold tracking-tight"
      >
        memos.jpg
      </Link>

      <nav
        aria-label="Admin navigation"
        className="col-span-2 row-start-2 flex items-center gap-7 text-sm md:col-span-1 md:col-start-2 md:row-start-1"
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
        className="col-start-2 row-start-1 justify-self-end md:col-start-3"
      >
        <button
          type="submit"
          className="flex cursor-pointer items-center gap-2 font-mono text-xs text-muted hover:text-ink"
        >
          sign out
          <ArrowUpRight size={15} strokeWidth={1.5} />
        </button>
      </form>
    </header>
  );
}
