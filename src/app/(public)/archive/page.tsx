import type { Metadata } from "next";

import { PhotoIndex } from "@/components/gallery/PhotoIndex";
import { getPublishedPhotos } from "@/services/photo.service";

export const metadata: Metadata = {
  title: "index | memos.jpg",
};

export const revalidate = 300;

export default async function IndexPage() {
  const photos = await getPublishedPhotos();

  return (
    <main className="px-4 pb-12 sm:px-6 lg:px-8">
      <PhotoIndex photos={photos} />
    </main>
  );
}
