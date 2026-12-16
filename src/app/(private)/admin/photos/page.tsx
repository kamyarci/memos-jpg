import Link from "next/link";
import { Plus } from "lucide-react";

import { PhotoGrid } from "@/components/admin/photos/PhotoGrid";
import { requireAdmin } from "@/services/auth.service";
import { getArchivePhotos } from "@/services/photo.service";

export default async function PhotosPage() {
  await requireAdmin();

  const photos = await getArchivePhotos();

  if (photos.length === 0) {
    return (
      <main className="flex min-h-[65dvh] items-center justify-center px-6">
        <div className="w-full max-w-[360px]">
          <h1 className="font-sans text-4xl font-bold tracking-[-0.06em]">
            No photographs yet.
          </h1>

          <Link
            href="/admin/photos/new"
            className="mt-8 flex w-full items-center justify-center gap-3 bg-ink px-4 py-3 font-mono text-sm text-white hover:opacity-80"
          >
            <Plus size={17} strokeWidth={1.5} />
            add photographs
          </Link>
        </div>
      </main>
    );
  }

  const published = photos.filter((photo) => photo.isPublished).length;

  const drafts = photos.length - published;

  return (
    <main className="px-6 pt-6 pb-16">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="font-mono text-xs text-muted">
          {String(photos.length).padStart(2, "0")} total
          {" / "}
          {String(published).padStart(2, "0")} published
          {" / "}
          {String(drafts).padStart(2, "0")} drafts
        </p>

        <Link
          href="/admin/photos/new"
          className="inline-flex items-center gap-3 bg-ink px-5 py-3 font-mono text-xs text-white hover:opacity-80"
        >
          <Plus size={17} strokeWidth={1.5} />
          add photographs
        </Link>
      </header>

      <PhotoGrid photos={photos} />
    </main>
  );
}
