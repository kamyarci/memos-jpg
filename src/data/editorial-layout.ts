export const editorialRows = [
  ["01", "intro", "02"],
  ["03", "04"],
  ["05", "06", "07"],
  ["08", "09", "10"],
  ["11", "12", "note"],
  ["13", "14", "15"],
  ["16", "17"],
  ["horizontal", "18", "19", "20", "21", "22"],
  ["23", "24", "25", "26"],
] as const;

const photosPerRoll = 26;

export function getEditorialRows(photoCount: number): string[][] {
  const rows: string[][] = editorialRows.map((row) => [...row]);

  for (let start = photosPerRoll; start < photoCount; start += photosPerRoll) {
    for (const row of editorialRows) {
      rows.push(
        row
          .filter((item) => item !== "intro" && item !== "note")
          .map((item) =>
            item === "horizontal"
              ? item
              : String(Number(item) + start).padStart(2, "0"),
          ),
      );
    }
  }

  return rows;
}
