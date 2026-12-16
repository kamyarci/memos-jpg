import Link from "next/link";

import { PhotoGrid } from "@/components/admin/photos/PhotoGrid";
import { requireAdmin } from "@/services/auth.service";
import { getArchivePhotos } from "@/services/photo.service";

export default async function PhotosPage() {
  await requireAdmin();

  const photos = await getArchivePhotos();

  return (
    <main className="px-6 pt-4 pb-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-5xl italic">Photographs.</h1>

        <Link
          href="/admin/photos/new"
          className="font-mono text-xs hover:underline"
        >
          add photographs →
        </Link>
      </div>

      {photos.length > 0 ? (
        <PhotoGrid photos={photos} />
      ) : (
        <p className="font-mono text-xs text-muted">nothing here yet.</p>
      )}
    </main>
  );
}
