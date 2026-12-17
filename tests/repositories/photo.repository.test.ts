import { expect, test, vi } from "vitest";

import { findPhotos, findPhotoTags } from "@/repositories/photo.repository";

const table = vi.hoisted(() => ({
  rows: [] as { id: string; tags: string[] }[],
  ranges: [] as number[][],
  error: null as { code: string } | null,
}));

const createFakeClient = vi.hoisted(() => () => {
  const query = {
    from: () => query,
    select: () => query,
    order: () => query,
    range: async (from: number, to: number) => {
      table.ranges.push([from, to]);

      return {
        data: table.error ? null : table.rows.slice(from, to + 1),
        count: table.rows.length,
        error: table.error,
      };
    },
  };

  return query;
});

vi.mock("@/lib/supabase/public", () => ({
  createPublicClient: createFakeClient,
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => createFakeClient(),
}));

function fill(count: number) {
  table.ranges = [];
  table.error = null;
  table.rows = Array.from({ length: count }, (_, index) => ({
    id: String(index),
    tags: [`tag ${index % 3}`],
  }));
}

test.each([
  [0, 1],
  [29, 1],
  [1000, 1],
  [1001, 2],
  [2500, 3],
])("reads all %i photographs in %i requests", async (count, requests) => {
  fill(count);

  expect((await findPhotos()).map(({ id }) => id)).toEqual(
    table.rows.map(({ id }) => id),
  );
  expect(table.ranges).toHaveLength(requests);
});

test("finds tags past the first 1000 photographs", async () => {
  fill(1500);
  table.rows[1499].tags = ["last"];

  expect(await findPhotoTags()).toEqual(["last", "tag 0", "tag 1", "tag 2"]);
});

test("does not return a partial archive when a read fails", async () => {
  fill(10);
  table.error = { code: "500" };

  await expect(findPhotos()).rejects.toThrow("Unable to load photos.");
});
