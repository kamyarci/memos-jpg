import { Gallery } from "@/components/gallery/Gallery";
import { photos } from "@/data/photos";

export default function Home() {
  return (
    <main className="px-4 pb-12 sm:px-6 lg:px-8">
      <Gallery photos={photos} />
    </main>
  );
}
