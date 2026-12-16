import Link from "next/link";

import { PhotoUploader } from "@/components/admin/photos/PhotoUploader";
import { requireAdmin } from "@/services/auth.service";

export default async function NewPhotosPage() {
  await requireAdmin();

  return (
    <main className="mx-auto w-full max-w-[480px] px-6 pt-12 pb-16 sm:pt-20">
      <div className="mb-8">
        <h1 className="font-sans text-4xl font-bold tracking-[-0.06em]">
          Upload photographs
        </h1>
      </div>

      <PhotoUploader />

      <Link
        href="/admin/photos"
        className="mt-8 block w-fit font-mono text-xs text-muted hover:text-ink"
      >
        ← back to photographs
      </Link>
    </main>
  );
}
