import { beforeEach, expect, test, vi } from "vitest";

import { getStorageBytes, measureStorage } from "@/services/storage.service";

const buckets = vi.hoisted(() => ({
  files: { uploads: [] as number[], photos: [] as number[] },
}));

vi.mock("next/cache", () => ({
  unstable_cache: (read: () => Promise<number>) => {
    let saved: Promise<number> | undefined;

    return () => (saved ??= read());
  },
}));
vi.mock("@/lib/storage/r2", () => ({
  getPrivateBucket: () => "uploads",
  getPublicBucket: () => "photos",
  getR2Client: () => ({
    send: async ({
      input,
    }: {
      input: { Bucket: "uploads" | "photos"; ContinuationToken?: string };
    }) => {
      const start = Number(input.ContinuationToken ?? 0);
      const files = buckets.files[input.Bucket];

      return {
        Contents: files.slice(start, start + 2).map((Size) => ({ Size })),
        NextContinuationToken:
          start + 2 < files.length ? String(start + 2) : undefined,
      };
    },
  }),
}));

beforeEach(() => {
  buckets.files = { uploads: [5], photos: [1, 2, 3] };
});

test("adds every page of both buckets, including temporary files", async () => {
  expect(await measureStorage()).toBe(11);
});

test("measures again on every call, unlike the admin indicator", async () => {
  expect(await getStorageBytes()).toBe(11);

  buckets.files.photos.push(100);

  expect(await getStorageBytes()).toBe(11);
  expect(await measureStorage()).toBe(111);
});
