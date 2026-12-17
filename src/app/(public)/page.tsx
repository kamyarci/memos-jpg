import { Gallery } from "@/components/gallery/Gallery";
import { getPublishedPhotos } from "@/services/photo.service";

export const revalidate = 300;

export default async function Home() {
  const photos = await getPublishedPhotos();

  return (
    <main className="px-8 pb-12 max-[1050px]:px-6 max-[500px]:px-4">
      <Gallery photos={photos} />
    </main>
  );
}
