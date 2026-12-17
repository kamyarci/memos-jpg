import type { EditorialItem } from "@/types/gallery";

const emptyRatio = 1.5;

export function getColumns(items: EditorialItem[]) {
  if (items.length === 1) return "minmax(0, 1fr)";

  return items
    .map((item) => {
      const ratio =
        item === null
          ? emptyRatio
          : typeof item === "string"
            ? 0.95
            : item.width / item.height;

      return `minmax(0, ${ratio}fr)`;
    })
    .join(" ");
}
