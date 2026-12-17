import Link from "next/link";
import { Plus } from "lucide-react";

import { PhotoGrid } from "@/components/admin/photos/PhotoGrid";
import { StorageUsage } from "@/components/admin/photos/StorageUsage";
import { requireAdmin } from "@/services/auth.service";
import { getArchivePhotos } from "@/services/photo.service";

export const maxDuration = 60;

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

          <div className="mt-8 flex justify-center">
            <StorageUsage />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="px-6 pt-6 pb-16 max-[500px]:px-4 max-[500px]:pt-3 max-[500px]:pb-12">
      <PhotoGrid photos={photos} storage={<StorageUsage />} />
    </main>
  );
}
