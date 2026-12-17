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
    <main className="px-8 pb-12 max-[1050px]:px-6 max-[500px]:px-4">
      <PhotoIndex photos={photos} />
    </main>
  );
}
