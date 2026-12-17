import { photographsPerRoll } from "@/data/gallery-pagination";
import { formatNumber } from "@/lib/format";

const editorialRows = [
  ["01", "intro", "02"],
  ["03", "04"],
  ["05", "06", "07"],
  ["08", "09", "10"],
  ["11", "12", "note"],
  ["13", "14", "15"],
  ["16", "17"],
  ["horizontal", "18", "19", "20", "21", "22"],
  ["23", "24", "25", "26"],
  ["27", "28"],
  ["29", "30", "31"],
  ["32", "33"],
  ["34", "35", "36"],
] as const;

export function getEditorialRows(photoCount: number): string[][] {
  const rows: string[][] = [];

  for (let start = 0; start < photoCount; start += photographsPerRoll) {
    for (const row of editorialRows) {
      const items = row
        .filter((item) => start === 0 || (item !== "intro" && item !== "note"))
        .map((item) =>
          item === "horizontal" || item === "intro" || item === "note"
            ? item
            : formatNumber(Number(item) + start),
        );

      const hasPhoto = items.some(
        (item) => Number(item) > 0 && Number(item) <= photoCount,
      );

      if (hasPhoto) rows.push(items);
    }
  }

  return rows;
}
