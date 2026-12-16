import { Gallery } from "@/components/gallery/Gallery";
import { getPublishedPhotos } from "@/services/photo.service";

export const revalidate = 300;

export default async function Home() {
  const photos = await getPublishedPhotos();

  return (
    <main className="px-4 pb-12 sm:px-6 lg:px-8">
      <Gallery photos={photos} />
    </main>
  );
}
