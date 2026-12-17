import { expect, test } from "vitest";

import { rollSchema } from "@/schemas/gallery.schema";
import { photoDetailsSchema } from "@/schemas/photo.schema";
import { prepareUploadSchema } from "@/schemas/upload.schema";

test("turns empty fields into null and cleans the tags", () => {
  expect(
    photoDetailsSchema.parse({
      alt: " beach ",
      camera: "  ",
      takenYear: "2024",
      takenMonth: "9",
      tags: "Praia, praia,  Santa   Cruz ,",
    }),
  ).toEqual({
    alt: "beach",
    description: null,
    camera: null,
    film: null,
    location: null,
    takenYear: 2024,
    takenMonth: 9,
    tags: ["praia", "santa cruz"],
  });
});

test.each([
  ["a month without a year", { takenMonth: "9" }],
  ["a month that does not exist", { takenYear: "2024", takenMonth: "13" }],
  [
    "more than 12 tags",
    { tags: Array.from({ length: 13 }, (_, i) => `t${i}`) },
  ],
  ["a long tag", { tags: "a".repeat(41) }],
])("refuses %s", (_, details) => {
  expect(photoDetailsSchema.safeParse(details).success).toBe(false);
});

test.each([
  ["another type", { type: "image/gif", size: 10 }],
  ["an empty file", { type: "image/jpeg", size: 0 }],
  ["a file over 40 MB", { type: "image/jpeg", size: 40 * 1024 * 1024 + 1 }],
])("refuses to prepare %s", (_, upload) => {
  expect(prepareUploadSchema.safeParse(upload).success).toBe(false);
});

test("reads the number of a roll", () => {
  expect(rollSchema.parse("12")).toBe(12);
});

test.each(["0", "01", "1.5", "-1", "1e3", "1000", "abc", ""])(
  "refuses the roll %j",
  (roll) => {
    expect(rollSchema.safeParse(roll).success).toBe(false);
  },
);
