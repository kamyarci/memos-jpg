import Link from "next/link";

import { PhotoUploader } from "@/components/admin/photos/PhotoUploader";
import { requireAdmin } from "@/services/auth.service";

export default async function NewPhotosPage() {
  await requireAdmin();

  return (
    <main className="mx-auto max-w-5xl px-6 pt-4 pb-12">
      <Link
        href="/admin/photos"
        className="font-mono text-xs text-muted hover:text-ink"
      >
        ← photographs
      </Link>

      <h1 className="mt-4 mb-8 font-serif text-5xl italic">New photographs.</h1>

      <PhotoUploader />
    </main>
  );
}
