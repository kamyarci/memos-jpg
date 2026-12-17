import { randomBytes } from "node:crypto";

import sharp from "sharp";
import { expect, test } from "vitest";

import { optimizedPhotoBytes } from "@/data/storage-limits";
import { InvalidImageError, optimizeImage } from "@/services/image.service";

const create = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: "teal" } });

test("turns a photo into a WebP of up to 2048px without metadata", async () => {
  const input = await create(3000, 1500)
    .withExif({ IFD0: { Copyright: "private" } })
    .jpeg()
    .toBuffer();
  const result = await optimizeImage(input);
  const metadata = await sharp(result.data).metadata();

  expect(metadata).toMatchObject({ format: "webp", width: 2048, height: 1024 });
  expect(metadata.exif).toBeUndefined();
  expect(result.sizeBytes).toBe(result.data.byteLength);
});

test("applies the camera rotation", async () => {
  const input = await create(600, 400)
    .withMetadata({ orientation: 6 })
    .jpeg()
    .toBuffer();

  expect(await optimizeImage(input)).toMatchObject({ width: 400, height: 600 });
});

test.each([
  ["text", async () => Buffer.from("hello")],
  ["a small image", () => create(100, 400).png().toBuffer()],
  ["an unsupported format", () => create(300, 300).tiff().toBuffer()],
  [
    "a truncated image",
    async () => (await create(900, 900).png().toBuffer()).subarray(0, 900),
  ],
])("refuses %s", async (_, input) => {
  await expect(optimizeImage(await input())).rejects.toThrow(InvalidImageError);
});

const createNoise = (side: number) =>
  sharp(randomBytes(side * side * 3), {
    raw: { width: side, height: side, channels: 3 },
  })
    .png()
    .toBuffer();

test("never returns more than the space reserved for the final image", async () => {
  await expect(optimizeImage(await createNoise(2048))).rejects.toThrow(
    "larger than 3 MB",
  );

  const { sizeBytes } = await optimizeImage(await createNoise(1500));

  expect(sizeBytes).toBeLessThanOrEqual(optimizedPhotoBytes);
});
