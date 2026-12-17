import sharp from "sharp";
import { beforeEach, expect, test, vi } from "vitest";

import * as photoRepository from "@/repositories/photo.repository";
import * as storageService from "@/services/storage.service";
import {
  completeUpload,
  prepareUpload,
  UploadRejectedError,
} from "@/services/upload.service";

import {
  details,
  files,
  photoId,
  reservations,
  reset,
  rows,
  uploads,
} from "./fakes";

vi.mock("@/repositories/photo.repository", async () => {
  const { mockAll, repository } = await import("./fakes");

  return mockAll(repository);
});
vi.mock("@/repositories/upload.repository", async () => {
  const { mockAll, uploadRepository } = await import("./fakes");

  return mockAll(uploadRepository);
});
vi.mock("@/services/storage.service", async () => {
  const { mockAll, storage } = await import("./fakes");

  return mockAll(storage);
});

const photoFile = `photos/${photoId}.webp`;

const createImage = (width = 600, height = 400) =>
  sharp({ create: { width, height, channels: 3, background: "teal" } })
    .jpeg()
    .toBuffer();

beforeEach(async () => {
  reset();
  uploads.set(photoId, await createImage());

  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

test("saves one public file and one row, and deletes the original", async () => {
  await completeUpload(photoId, details);

  expect([...files]).toEqual([photoFile]);
  expect(rows.get(photoId)).toMatchObject({ width: 600, height: 400 });
  expect(uploads.size).toBe(0);
});

test("repeating a finished upload returns the same photo", async () => {
  const first = await completeUpload(photoId, details);
  const second = await completeUpload(photoId, details);

  expect(second).toEqual(first);
  expect(rows.size).toBe(1);
});

test("rejects and discards a file that is not an image", async () => {
  uploads.set(photoId, Buffer.from("not an image"));

  await expect(completeUpload(photoId, details)).rejects.toThrow(
    UploadRejectedError,
  );
  expect(uploads.size + files.size + rows.size).toBe(0);
});

test("rejects an upload that never arrived", async () => {
  uploads.clear();

  await expect(completeUpload(photoId, details)).rejects.toThrow(
    "Upload not found",
  );
});

test("cleans the public file and keeps the original when the row fails", async () => {
  vi.mocked(photoRepository.insertPhoto).mockRejectedValueOnce(
    new Error("database"),
  );

  await expect(completeUpload(photoId, details)).rejects.toThrow("database");
  expect(files.size).toBe(0);
  expect(uploads.size).toBe(1);

  await completeUpload(photoId, details);
  expect(files.size).toBe(1);
  expect(rows.size).toBe(1);
});

test("cleans a public file written before the storage reply was lost", async () => {
  vi.mocked(storageService.savePhotoFile).mockImplementationOnce(
    async (key) => {
      files.add(key);
      throw new Error("timeout");
    },
  );

  await expect(completeUpload(photoId, details)).rejects.toThrow("timeout");
  expect(files.size).toBe(0);
});

test("keeps the photo when only the database reply was lost", async () => {
  vi.mocked(photoRepository.insertPhoto).mockImplementationOnce(
    async (photo) => {
      rows.set(photo.id, photo);
      throw new Error("connection lost");
    },
  );

  await completeUpload(photoId, details);
  expect(files.size).toBe(1);
  expect(rows.size).toBe(1);
  expect(uploads.size).toBe(0);
});

test("keeps the public file when the database cannot confirm", async () => {
  vi.mocked(photoRepository.insertPhoto).mockRejectedValueOnce(
    new Error("database"),
  );
  vi.mocked(photoRepository.findPhotoById)
    .mockResolvedValueOnce(null)
    .mockRejectedValueOnce(new Error("offline"));

  await expect(completeUpload(photoId, details)).rejects.toThrow("database");
  expect(files.size).toBe(1);
  expect(uploads.size).toBe(1);
});

test("returns the photo when another attempt finishes first", async () => {
  vi.mocked(storageService.getUploadSize).mockImplementationOnce(async () => {
    await completeUpload(photoId, details);

    return null;
  });

  expect(await completeUpload(photoId, details)).toMatchObject({ id: photoId });
  expect(rows.size).toBe(1);
  expect(files.size).toBe(1);
});

const megabytes = (amount: number) => amount * 1000 ** 2;

test("accepts an upload that fits and refuses one that passes 9 GB", async () => {
  vi.mocked(storageService.measureStorage).mockResolvedValue(megabytes(8980));

  const { id, url } = await prepareUpload("image/jpeg", megabytes(10));

  expect(url).toContain(id);
  await expect(prepareUpload("image/jpeg", megabytes(10))).rejects.toThrow(
    UploadRejectedError,
  );
});

test("refuses new uploads when the storage cannot be measured", async () => {
  vi.mocked(storageService.measureStorage).mockRejectedValue(
    new Error("offline"),
  );

  await expect(prepareUpload("image/jpeg", 1000)).rejects.toThrow("offline");
  expect(reservations.size).toBe(0);
});

test("keeps only the final size reserved after the upload finishes", async () => {
  reservations.set(photoId, megabytes(40));

  const { sizeBytes } = await completeUpload(photoId, details);

  expect(reservations.get(photoId)).toBe(sizeBytes);
});

test("frees the reservation of a refused file", async () => {
  reservations.set(photoId, megabytes(40));
  uploads.set(photoId, Buffer.from("not an image"));

  await expect(completeUpload(photoId, details)).rejects.toThrow();
  expect(reservations.get(photoId)).toBe(0);
});

test("keeps the space reserved while the temporary file still exists", async () => {
  reservations.set(photoId, megabytes(40));
  vi.mocked(storageService.deleteUpload).mockRejectedValueOnce(
    new Error("timeout"),
  );

  await completeUpload(photoId, details);

  expect(reservations.get(photoId)).toBe(megabytes(40));
});

test("measures the storage on every upload", async () => {
  vi.mocked(storageService.measureStorage)
    .mockResolvedValueOnce(0)
    .mockResolvedValueOnce(megabytes(9000));

  await prepareUpload("image/jpeg", 1000);
  await expect(prepareUpload("image/jpeg", 1000)).rejects.toThrow(
    UploadRejectedError,
  );
});

test("keeps the original size reserved while a failed upload can be retried", async () => {
  reservations.set(photoId, megabytes(40));
  vi.mocked(photoRepository.insertPhoto).mockRejectedValueOnce(
    new Error("database"),
  );

  await expect(completeUpload(photoId, details)).rejects.toThrow("database");
  expect(reservations.get(photoId)).toBe(megabytes(40));

  const { sizeBytes } = await completeUpload(photoId, details);

  expect(reservations.get(photoId)).toBe(sizeBytes);
});

test("keeps the reservation of a file that is still being sent", async () => {
  uploads.clear();
  reservations.set(photoId, megabytes(40));

  await expect(completeUpload(photoId, details)).rejects.toThrow();
  expect(reservations.get(photoId)).toBe(megabytes(40));
});

test("two attempts to finish the same upload keep one photo and its size", async () => {
  reservations.set(photoId, megabytes(40));

  const results = await Promise.allSettled([
    completeUpload(photoId, details),
    completeUpload(photoId, details),
  ]);

  expect(results.some(({ status }) => status === "fulfilled")).toBe(true);
  expect(rows.size).toBe(1);
  expect(files.size).toBe(1);
  expect(reservations.get(photoId)).toBe(rows.get(photoId)?.sizeBytes);
});
