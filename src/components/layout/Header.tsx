import Link from "next/link";

import { Navigation } from "@/components/layout/Navigation";

export function Header() {
  return (
    <header className="flex items-center justify-between gap-4 px-8 py-6 max-[1050px]:px-6 max-[500px]:px-4 max-[400px]:flex-col max-[400px]:items-start max-[400px]:py-5">
      <Link
        href="/"
        className="font-sans text-3xl font-bold tracking-[-0.06em] max-[500px]:text-2xl"
      >
        memos.jpg
      </Link>

      <Navigation />
    </header>
  );
}
