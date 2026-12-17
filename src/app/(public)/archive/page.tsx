import type { Metadata } from "next";

import { PhotoArchive } from "@/components/gallery/PhotoArchive";
import { getPublicPhotos } from "@/services/photo.service";

export const metadata: Metadata = {
  title: "⊹ ࣪ ˖ archive 𓂃 𓇼",
};

export const revalidate = 3600;

export default async function ArchivePage() {
  const photos = await getPublicPhotos();

  return (
    <main className="px-8 pb-12 max-[1050px]:px-6 max-[500px]:px-4">
      <PhotoArchive photos={photos} />
    </main>
  );
}
