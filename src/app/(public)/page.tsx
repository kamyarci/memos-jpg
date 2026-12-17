import { Gallery } from "@/components/gallery/Gallery";
import { getPublicPhotoPage } from "@/services/photo.service";

export const revalidate = 3600;

export default async function Home() {
  const initialRoll = await getPublicPhotoPage();

  return (
    <main className="px-8 pb-12 max-[1050px]:px-6 max-[500px]:px-4">
      <Gallery initialRoll={initialRoll} />
    </main>
  );
}
