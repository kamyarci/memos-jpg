import Link from "next/link";

import { requireAdmin } from "@/services/auth.service";
import { getArchiveSummary } from "@/services/photo.service";

export default async function AdminPage() {
  await requireAdmin();

  const { total, published, drafts } = await getArchiveSummary();

  return (
    <main className="px-6 pt-4 pb-8">
      <p className="font-mono text-xs text-muted">[private archive]</p>

      <h1 className="mt-4 font-serif text-5xl italic">Your photographs.</h1>

      <p className="mt-6 font-mono text-xs">
        {total} photographs / {published} published / {drafts} drafts
      </p>

      <nav
        aria-label="Admin"
        className="mt-10 flex flex-col items-start gap-3 font-mono text-xs"
      >
        <Link href="/admin/photos" className="hover:underline">
          view photographs →
        </Link>
        <Link href="/admin/photos/new" className="hover:underline">
          add photographs →
        </Link>
      </nav>
    </main>
  );
}
