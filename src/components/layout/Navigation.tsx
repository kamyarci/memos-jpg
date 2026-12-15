"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { navigation } from "@/data/navigation";

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main navigation"
      className="flex items-center gap-5 font-mono text-xs lg:gap-8"
    >
      {navigation.map(({ label, href }) => {
        const isActive = pathname === href;

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={isActive ? "text-ink" : "text-muted hover:text-ink"}
          >
            <span className={isActive ? "visible" : "invisible"}>[</span>
            {label}
            <span className={isActive ? "visible" : "invisible"}>]</span>
          </Link>
        );
      })}
    </nav>
  );
}
