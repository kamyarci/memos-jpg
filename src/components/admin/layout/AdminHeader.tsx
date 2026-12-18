"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

import { logout } from "@/actions/auth.actions";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { adminNavigation } from "@/data/navigation";

export function AdminHeader() {
  const pathname = usePathname();

  return (
    <header className="grid grid-cols-[1fr_auto_1fr] items-center gap-x-6 gap-y-5 px-6 py-7 max-[500px]:grid-cols-[1fr_auto] max-[500px]:px-4 max-[500px]:py-5">
      <Link
        href="/"
        className="font-sans text-3xl font-bold tracking-tight max-[500px]:text-2xl"
      >
        memos.jpg
      </Link>

      <nav
        aria-label="Admin navigation"
        className="flex items-center gap-7 text-sm max-[500px]:col-span-2 max-[500px]:row-start-2"
      >
        {adminNavigation.map(({ label, href }) => {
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

      <div className="flex items-center gap-5 justify-self-end max-[500px]:col-start-2 max-[500px]:row-start-1">
        <ThemeToggle />

        <form action={logout}>
          <button
            type="submit"
            className="-my-3 flex cursor-pointer items-center gap-2 py-3 font-mono text-xs text-muted hover:text-ink"
          >
            sign out
            <ArrowUpRight size={15} strokeWidth={1.5} />
          </button>
        </form>
      </div>
    </header>
  );
}
