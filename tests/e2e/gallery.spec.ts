import { expect, test } from "@playwright/test";

import { openAdmin, seedPhotos, storageUrl } from "./support";

test.describe.configure({ mode: "serial" });

let storageKey = "";

test.beforeAll(async ({ browser }) => {
  const { photos } = await seedPhotos(45);
  const page = await browser.newPage();

  storageKey = photos[0].storage_key;
  await openAdmin(page);
  await page.getByRole("button", { name: "Edit photograph" }).first().click();
  await page.getByRole("button", { name: "save changes" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.close();
});

test("visitors advance through the rolls", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("[roll 01] / 36 of 45 frames")).toBeVisible();

  await page.getByRole("button", { name: "advance to next roll" }).click();
  await expect(page.getByText("[roll 02] / 45 of 45 frames")).toBeVisible();
  await expect(page.getByAltText("test 45", { exact: true })).toBeAttached();
  await expect(
    page.getByRole("button", { name: "advance to next roll" }),
  ).toHaveCount(0);
});

test("visitors change pages in the contact sheet", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Contact sheet" }).click();
  await expect(page.locator("main img")).toHaveCount(36);

  await page.getByRole("button", { name: "next ›" }).click();
  await expect(page.locator("main img")).toHaveCount(9);
  await expect(page.getByText("[02 / 02]")).toBeVisible();

  await page.getByRole("button", { name: "‹ previous" }).click();
  await expect(page.locator("main img")).toHaveCount(36);
});

for (const { width, perPage, pages } of [
  { width: 1280, perPage: 20, pages: 3 },
  { width: 400, perPage: 6, pages: 8 },
]) {
  test(`the admin shows ${perPage} photographs per page at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await openAdmin(page);
    await expect(page.locator("main img")).toHaveCount(perPage);
    await expect(page.getByText(`[01 / 0${pages}]`)).toBeVisible();

    for (let number = 2; number <= pages; number += 1) {
      await page.getByRole("button", { name: "next" }).click();
      await expect(page.getByText(`[0${number} / 0${pages}]`)).toBeVisible();
    }

    await expect(page.locator("main img")).toHaveCount(
      45 - perPage * (pages - 1),
    );
    await expect(page.getByRole("button", { name: "next" })).toBeDisabled();
  });
}

test("the photo Worker only delivers photographs", async ({ request }) => {
  const photo = await request.get(`${storageUrl}/${storageKey}`);

  expect(photo.status()).toBe(200);
  expect(photo.headers()).toMatchObject({
    "content-type": "image/webp",
    "cache-control": "public, max-age=2592000, immutable",
  });

  const unchanged = await request.get(`${storageUrl}/${storageKey}`, {
    headers: { "If-None-Match": photo.headers().etag },
  });

  expect(unchanged.status()).toBe(304);

  for (const path of [
    "",
    "photos/",
    `photos/${crypto.randomUUID()}.webp`,
    storageKey.replace("photos", "uploads"),
  ]) {
    expect((await request.get(`${storageUrl}/${path}`)).status()).toBe(404);
  }

  expect((await request.delete(`${storageUrl}/${storageKey}`)).status()).toBe(
    405,
  );
});
