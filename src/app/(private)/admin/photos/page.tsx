import Link from "next/link";
import { Plus } from "lucide-react";

import { PhotoGrid } from "@/components/admin/photos/PhotoGrid";
import { StorageUsage } from "@/components/admin/photos/StorageUsage";
import { MessageScreen } from "@/components/ui/MessageScreen";
import { requireAdmin } from "@/services/auth.service";
import { getAdminPhotos } from "@/services/photo.service";

export const maxDuration = 60;

export default async function PhotosPage() {
  await requireAdmin();

  const photos = await getAdminPhotos();

  if (photos.length === 0) {
    return (
      <MessageScreen title="No photographs yet.">
        <Link
          href="/admin/photos/new"
          className="mt-8 flex w-full items-center justify-center gap-3 bg-ink px-4 py-3 font-mono text-sm text-surface hover:opacity-80"
        >
          <Plus size={17} strokeWidth={1.5} />
          add photographs
        </Link>

        <div className="mt-8 flex justify-center">
          <StorageUsage />
        </div>
      </MessageScreen>
    );
  }

  return (
    <main className="px-6 pt-6 pb-16 max-[500px]:px-4 max-[500px]:pt-3 max-[500px]:pb-12">
      <PhotoGrid photos={photos} storage={<StorageUsage />} />
    </main>
  );
}
