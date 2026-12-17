import { beforeEach, expect, test, vi } from "vitest";

import { photoKey } from "@/services/storage.service";

import worker from "../../workers/photos/index";

vi.mock("next/cache", () => ({ unstable_cache: vi.fn() }));

const etag = '"abc"';
const savedKey = photoKey("4dd4af79-8b26-4ee9-b06d-058a3ad6460e");
const missingKey = photoKey("00000000-0000-4000-8000-000000000000");

const get = vi.fn();

beforeEach(() => {
  get.mockReset();
  get.mockImplementation(
    async (
      key: string,
      { onlyIf }: { onlyIf?: { etagDoesNotMatch: string } },
    ) => {
      if (key !== savedKey) return null;
      if (onlyIf?.etagDoesNotMatch === "abc") return { httpEtag: etag };

      return { httpEtag: etag, body: new Response("photo").body };
    },
  );
});

const request = (path: string, init?: RequestInit) =>
  worker.fetch(new Request(`https://photos.example/${path}`, init), {
    PHOTOS: { get },
  });

test("serves a photo with one read and lets the browser keep it", async () => {
  const response = await request(savedKey);

  expect(response.status).toBe(200);
  expect(await response.text()).toBe("photo");
  expect(Object.fromEntries(response.headers)).toMatchObject({
    "content-type": "image/webp",
    "cache-control": "public, max-age=2592000, immutable",
    etag,
  });
  expect(get).toHaveBeenCalledOnce();
  expect(get.mock.lastCall?.[0]).toBe(savedKey);
});

test.each([etag, `W/${etag}`])(
  "answers an unchanged photo without sending it again: %s",
  async (known) => {
    const response = await request(savedKey, {
      headers: { "If-None-Match": known },
    });

    expect(response.status).toBe(304);
    expect(response.body).toBeNull();
    expect(get).toHaveBeenCalledOnce();
  },
);

test.each(['"other"', "abc", "*", '""', ""])(
  "sends the whole photo when the known version is %j",
  async (known) => {
    const response = await request(savedKey, {
      headers: { "If-None-Match": known },
    });

    expect(response.status).toBe(200);
    expect(get).toHaveBeenCalledOnce();
  },
);

test("looks for a missing photo only once and does not cache the answer", async () => {
  const response = await request(missingKey);

  expect(response.status).toBe(404);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(get).toHaveBeenCalledOnce();
});

test("ignores parameters without reading more than once", async () => {
  expect((await request(`${savedKey}?size=1&size=2`)).status).toBe(200);
  expect(get).toHaveBeenCalledOnce();
});

test("does not try again when the storage fails", async () => {
  get.mockRejectedValue(new Error("storage"));

  await expect(request(savedKey)).rejects.toThrow("storage");
  expect(get).toHaveBeenCalledOnce();
});

test.each([
  ["the root", ""],
  ["the list of photos", "photos/"],
  ["another folder", savedKey.replace("photos/", "uploads/")],
  ["another extension", savedKey.replace(".webp", ".jpg")],
  ["an invalid id", "photos/1.webp"],
  ["uppercase letters", savedKey.toUpperCase()],
  ["a path above the folder", `photos/../${savedKey.slice(7)}`],
  ["an encoded path", savedKey.replace("/", "%2F")],
  ["something after the name", `${savedKey}/x`],
  ["a double slash", `/${savedKey}`],
])("refuses %s without reading the storage", async (_, path) => {
  expect((await request(path)).status).toBe(404);
  expect(get).not.toHaveBeenCalled();
});

test.each(["HEAD", "POST", "PUT", "DELETE", "OPTIONS"])(
  "refuses %s without reading the storage",
  async (method) => {
    const response = await request(savedKey, { method });

    expect(response.status).toBe(405);
    expect(response.headers.get("allow")).toBe("GET");
    expect(get).not.toHaveBeenCalled();
  },
);
