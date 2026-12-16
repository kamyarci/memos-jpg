import Link from "next/link";
import { Plus } from "lucide-react";

import { PhotoGrid } from "@/components/admin/photos/PhotoGrid";
import { requireAdmin } from "@/services/auth.service";
import { getArchivePhotos } from "@/services/photo.service";

export default async function PhotosPage() {
  await requireAdmin();

  const photos = await getArchivePhotos();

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
          className="inline-flex items-center gap-3 bg-ink px-5 py-3 text-sm text-white hover:opacity-80"
        >
          <Plus size={17} strokeWidth={1.5} />
          Add photographs
        </Link>
      </header>

      {photos.length > 0 ? (
        <PhotoGrid photos={photos} />
      ) : (
        <p className="py-16 font-serif text-3xl text-muted italic">
          No photographs yet.
        </p>
      )}
    </main>
  );
}
