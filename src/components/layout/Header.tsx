import Link from "next/link";

import { Navigation } from "@/components/layout/Navigation";

export function Header() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="font-sans text-3xl font-bold tracking-[-0.06em]"
      >
        memos.jpg
      </Link>

      <Navigation />
    </header>
  );
}
