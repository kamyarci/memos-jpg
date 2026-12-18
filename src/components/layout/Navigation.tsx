"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { navigation } from "@/data/navigation";

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main navigation"
      className="flex items-center gap-8 font-mono text-xs max-[1050px]:gap-5 max-[400px]:w-full max-[400px]:justify-between max-[400px]:gap-0"
    >
      {navigation.map(({ label, href }) => {
        const isActive = pathname === href;

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`${isActive ? "text-ink" : "text-muted hover:text-ink"}`}
          >
            <span className={isActive ? "visible" : "invisible"}>[</span>
            {label}
            <span className={isActive ? "visible" : "invisible"}>]</span>
          </Link>
        );
      })}

      <ThemeToggle />
    </nav>
  );
}
