import type { AdminPhoto } from "@/types/photo";

export function applyOrder(photos: AdminPhoto[], ids: string[] | null) {
  if (!ids) return photos;

  const places = new Map(ids.map((id, index) => [id, index]));

  return photos.toSorted(
    (a, b) =>
      (places.get(a.id) ?? ids.length) - (places.get(b.id) ?? ids.length),
  );
}

export function getUsedTags(photos: AdminPhoto[]) {
  const uses = new Map<string, number>();

  for (const tag of photos.flatMap(({ details }) => details.tags)) {
    uses.set(tag, (uses.get(tag) ?? 0) + 1);
  }

  return [...uses]
    .sort(([a, usesA], [b, usesB]) => usesB - usesA || a.localeCompare(b))
    .map(([tag]) => tag);
}
