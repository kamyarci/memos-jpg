import { expect, test, vi } from "vitest";

import { photosPerDeletion } from "@/data/deletion-rules";
import { deleteInBatches } from "@/lib/delete-in-batches";
import { photoIdsSchema } from "@/schemas/photo.schema";

const createIds = (count: number) =>
  Array.from({ length: count }, () => crypto.randomUUID());

test("deletes more than 100 photographs in batches the server accepts", async () => {
  const ids = createIds(230);
  const deleted: string[] = [];

  const result = await deleteInBatches(ids, async (batch) => {
    deleted.push(...photoIdsSchema.parse(batch));
    return { failedIds: [] };
  });

  expect(result).toEqual({ failedIds: [] });
  expect(deleted).toEqual(ids);
});

test("sends one batch at a time", async () => {
  let running = 0;
  let mostRunning = 0;

  await deleteInBatches(createIds(230), async () => {
    running += 1;
    mostRunning = Math.max(mostRunning, running);
    await Promise.resolve();
    running -= 1;
    return { failedIds: [] };
  });

  expect(mostRunning).toBe(1);
});

test("continues after a photograph fails and returns every failure", async () => {
  const ids = createIds(photosPerDeletion * 3);
  const failures = [ids[0], ids[photosPerDeletion * 2]];

  const result = await deleteInBatches(ids, async (batch) => ({
    failedIds: batch.filter((id) => failures.includes(id)),
  }));

  expect(result).toEqual({ failedIds: failures });
});

test.each([
  [
    "the connection drops",
    "Connection lost. Try again.",
    async () => {
      throw new Error("network");
    },
  ],
  [
    "the session ends",
    "Please sign in again.",
    async (batch: string[]) => ({
      error: "Please sign in again.",
      failedIds: batch,
    }),
  ],
])("stops when %s and keeps the rest selected", async (_, error, fail) => {
  const ids = createIds(photosPerDeletion * 3);
  const deleteBatch = vi
    .fn<Parameters<typeof deleteInBatches>[1]>()
    .mockResolvedValueOnce({ failedIds: [ids[3]] })
    .mockImplementation(fail);

  expect(await deleteInBatches(ids, deleteBatch)).toEqual({
    error,
    failedIds: [ids[3], ...ids.slice(photosPerDeletion)],
  });
  expect(deleteBatch).toHaveBeenCalledTimes(2);
});

test("refuses a batch above the limit on the server", () => {
  expect(
    photoIdsSchema.safeParse(createIds(photosPerDeletion + 1)).success,
  ).toBe(false);
});
