import { beforeEach, expect, test, vi } from "vitest";

import * as photoRepository from "@/repositories/photo.repository";
import { deletePhotos } from "@/services/photo.service";
import * as storageService from "@/services/storage.service";

import { details, files, reset, rows, storage } from "./fakes";

vi.mock("@/repositories/photo.repository", async () => {
  const { mockAll, repository } = await import("./fakes");

  return mockAll(repository);
});
vi.mock("@/services/storage.service", async () => {
  const { mockAll, storage } = await import("./fakes");

  return mockAll(storage);
});

const ids = ["a", "b", "c"];

beforeEach(() => {
  reset();

  for (const id of ids) {
    const storageKey = storage.photoKey(id);

    files.add(storageKey);
    rows.set(id, {
      ...details,
      id,
      storageKey,
      width: 1,
      height: 1,
      sizeBytes: 1,
    });
  }

  vi.spyOn(console, "error").mockImplementation(() => {});
});

test("deletes the files and the rows", async () => {
  expect(await deletePhotos(ids)).toEqual([]);
  expect(files.size).toBe(0);
  expect(rows.size).toBe(0);
});

test("accepts repeated and missing photos", async () => {
  expect(await deletePhotos(["a", "a", "missing"])).toEqual([]);
  expect([...rows.keys()]).toEqual(["b", "c"]);
});

test("reports only the photo that failed and keeps its row", async () => {
  vi.mocked(storageService.deletePhotoFile).mockImplementation(async (key) => {
    if (key === storage.photoKey("b")) throw new Error("storage");

    files.delete(key);
  });

  expect(await deletePhotos(ids)).toEqual(["b"]);
  expect([...rows.keys()]).toEqual(["b"]);
  expect([...files]).toEqual([storage.photoKey("b")]);
});

test("can be retried after the row was not deleted", async () => {
  vi.mocked(photoRepository.deletePhotoById).mockRejectedValueOnce(
    new Error("database"),
  );

  expect(await deletePhotos(["a"])).toEqual(["a"]);
  expect(rows.has("a")).toBe(true);

  expect(await deletePhotos(["a"])).toEqual([]);
  expect(rows.has("a")).toBe(false);
});
