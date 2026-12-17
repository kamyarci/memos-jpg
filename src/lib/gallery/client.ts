import type { GalleryRoll } from "@/types/gallery";

export async function fetchRoll(roll: number): Promise<GalleryRoll> {
  const response = await fetch(`/api/gallery/${roll}`);

  if (!response.ok) {
    throw new Error("Unable to load photographs.");
  }

  return response.json();
}
