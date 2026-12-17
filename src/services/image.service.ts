import "server-only";

import sharp from "sharp";

import { optimizedPhotoBytes } from "@/data/storage-limits";
import { formatStorage } from "@/lib/format";

const acceptedFormats = new Set(["jpeg", "png", "webp"]);
const maxInputPixels = 100_000_000;
const minSide = 200;
const maxOutputSide = 2048;
const webpQuality = 85;

export class InvalidImageError extends Error {}

export async function optimizeImage(input: Uint8Array) {
  const image = sharp(input, {
    limitInputPixels: maxInputPixels,
    failOn: "error",
  });

  const metadata = await image.metadata().catch(() => {
    throw new InvalidImageError("This file is not a readable image.");
  });

  if (!acceptedFormats.has(metadata.format)) {
    throw new InvalidImageError("Use a JPEG, PNG or WebP image.");
  }

  if ((metadata.pages ?? 1) > 1) {
    throw new InvalidImageError("Animated images are not supported.");
  }

  if (Math.min(metadata.width, metadata.height) < minSide) {
    throw new InvalidImageError(
      `The image must be at least ${minSide}px on each side.`,
    );
  }

  if (metadata.width * metadata.height > maxInputPixels) {
    throw new InvalidImageError("The image is larger than 100 megapixels.");
  }

  const { data, info } = await image
    .autoOrient()
    .resize({
      width: maxOutputSide,
      height: maxOutputSide,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: webpQuality, smartSubsample: true })
    .toBuffer({ resolveWithObject: true })
    .catch(() => {
      throw new InvalidImageError("This image is damaged or incomplete.");
    });

  if (data.byteLength > optimizedPhotoBytes) {
    throw new InvalidImageError(
      `The optimized image is larger than ${formatStorage(optimizedPhotoBytes)}.`,
    );
  }

  return {
    data,
    width: info.width,
    height: info.height,
    sizeBytes: data.byteLength,
  };
}
