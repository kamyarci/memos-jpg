import type { Album } from "@/types/gallery";
import type { Photo } from "@/types/photo";

export function createAlbums(photos: Photo[]): Album[] {
  const albums = new Map<string, Album>();

  for (const photo of photos) {
    const tags = [...new Set(photo.tags)];

    const groups = tags.length
      ? tags.map((tag) => ({
          id: `tag:${tag}`,
          name: tag,
        }))
      : [{ id: "untagged", name: "uncategorized" }];

    for (const group of groups) {
      const existing = albums.get(group.id);

      if (existing) {
        existing.photos.push(photo);
      } else {
        albums.set(group.id, {
          ...group,
          photos: [photo],
        });
      }
    }
  }

  return [...albums.values()].sort((a, b) => {
    if (a.id === "untagged") return 1;
    if (b.id === "untagged") return -1;

    return a.name.localeCompare(b.name);
  });
}
