import { expect, test } from "@playwright/test";

import {
  clearPhotos,
  createImage,
  getAlts,
  listFiles,
  openAdmin,
  seedPhotos,
  storageUrl,
} from "./support";

const createFile = (name: string, buffer: Buffer) => ({
  name,
  mimeType: "image/jpeg",
  buffer,
});

test("uploads photographs and shows them to visitors", async ({
  browser,
  page,
}) => {
  const supabase = await clearPhotos();

  await openAdmin(page);
  await page.getByRole("link", { name: "add photographs" }).click();
  await page
    .getByLabel("Choose photographs")
    .setInputFiles([
      createFile("sea.jpg", await createImage("teal", 3000, 2000)),
      createFile("sand.jpg", await createImage("khaki")),
      createFile("broken.jpg", Buffer.from("not an image")),
    ]);
  await page.getByRole("button", { name: "upload 3 photographs" }).click();

  await expect(
    page.getByText("02 / 03 uploaded / 01 not uploaded"),
  ).toBeVisible({ timeout: 30_000 });

  expect(await listFiles("memos-private")).toEqual([]);
  expect(await listFiles("memos-public")).toHaveLength(2);

  const { data: photos } = await supabase
    .from("photos")
    .select("storage_key, width, height")
    .order("width");

  expect(photos).toEqual([
    expect.objectContaining({ width: 900, height: 600 }),
    expect.objectContaining({ width: 2048, height: 1365 }),
  ]);

  const visitor = await browser.newPage();
  const requests: string[] = [];

  visitor.on("request", (request) => requests.push(request.url()));
  await visitor.goto("/");
  await expect(visitor.getByText("02 photographs / 01 archive")).toBeVisible();

  for (const image of await visitor.locator("main img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        image.evaluate((element: HTMLImageElement) => element.naturalWidth),
      )
      .toBeGreaterThan(0);
  }

  expect(requests.filter((url) => url.startsWith(storageUrl))).toHaveLength(2);
  expect(requests.filter((url) => url.includes("/_next/image"))).toEqual([]);
  await visitor.close();
});

test("refuses an upload that would pass the storage limit", async ({
  page,
}) => {
  const supabase = await clearPhotos();
  const { data } = await supabase.rpc("reserve_upload", {
    upload_id: crypto.randomUUID(),
    upload_bytes: 8_999_000_000,
    available_bytes: 9_000_000_000,
  });

  expect(data).toBe(true);

  await openAdmin(page);
  await page.getByRole("link", { name: "add photographs" }).click();
  await page
    .getByLabel("Choose photographs")
    .setInputFiles(createFile("sea.jpg", await createImage("teal")));
  await page.getByRole("button", { name: "upload 1 photograph" }).click();

  await expect(page.getByText("The storage limit of 9 GB")).toBeVisible();
  expect(await listFiles("memos-private")).toEqual([]);
});

test("edits the details and groups the archive by tag", async ({ page }) => {
  await seedPhotos(2);
  await openAdmin(page);

  await page.getByRole("button", { name: "Edit photograph" }).first().click();
  await page.getByLabel("month").selectOption("september");
  await page.getByLabel("year (required)").fill("2024");
  await page.getByLabel("camera").fill("Olympus");
  await page.getByLabel("tags", { exact: true }).fill("  Santa   Cruz ");
  await page.keyboard.press("Enter");
  await page.getByLabel("tags", { exact: true }).fill("Mar,mar,");
  await page.getByRole("button", { name: "save changes" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.reload();
  await page.getByRole("button", { name: "Edit photograph" }).first().click();
  await expect(page.getByLabel("camera")).toHaveValue("Olympus");
  await expect(page.getByLabel("Added tags").getByRole("listitem")).toHaveText([
    "santa cruz",
    "mar",
  ]);

  await page.goto("/archive");
  await expect(page.getByText("3 albums")).toBeVisible();
  await page.getByRole("button", { name: "santa cruz" }).click();
  await page.getByRole("button", { name: "View photograph 01" }).click();
  await expect(page.getByText("Olympus / 2024")).toBeVisible();
});

test("saves a new order and shows it to visitors", async ({ page }) => {
  await seedPhotos(3);
  await openAdmin(page);

  await page
    .getByRole("button", { name: "View photograph 1" })
    .press("Shift+ArrowRight");
  await page.getByAltText("test 3").hover();
  await page.mouse.down();
  await page.getByAltText("test 2").hover();
  await page.getByAltText("test 3").hover({ position: { x: 5, y: 5 } });
  await page.mouse.up();
  expect(await getAlts(page)).toEqual(["test 3", "test 2", "test 1"]);

  await page.getByRole("button", { name: "save order" }).click();
  await expect(page.getByText("03 total")).toBeVisible();

  await page.reload();
  expect(await getAlts(page)).toEqual(["test 3", "test 2", "test 1"]);

  await page.goto("/");
  expect(await getAlts(page)).toEqual(["test 3", "test 2", "test 1"]);
});

test("refuses an order when a photograph was deleted elsewhere", async ({
  page,
}) => {
  const { supabase, photos } = await seedPhotos(3);

  await openAdmin(page);
  await page
    .getByRole("button", { name: "View photograph 1" })
    .press("Shift+ArrowRight");
  await supabase.from("photos").delete().eq("id", photos[2].id);
  await page.getByRole("button", { name: "save order" }).click();

  await expect(page.getByText("The archive changed.")).toBeVisible();
});

test("deletes only the selected photograph and its file", async ({ page }) => {
  const { photos } = await seedPhotos(3);

  await openAdmin(page);
  await page.getByRole("button", { name: "select", exact: true }).click();
  await page.getByRole("button", { name: "Select photograph 2" }).click();
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "delete", exact: true }).click();
  expect(await listFiles("memos-public")).toHaveLength(3);

  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "delete", exact: true }).click();
  await expect(page.getByText("02 total")).toBeVisible();

  expect(await getAlts(page)).toEqual(["test 1", "test 3"]);
  expect(await listFiles("memos-public")).not.toContain(photos[1].storage_key);

  await page.goto("/");
  expect(await getAlts(page)).toEqual(["test 1", "test 3"]);
});

test("deletes more photographs than one request accepts", async ({ page }) => {
  await seedPhotos(110);
  await openAdmin(page);
  await page.getByRole("button", { name: "select", exact: true }).click();
  await page.getByRole("button", { name: "all", exact: true }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "delete", exact: true }).click();

  await expect(page.getByText("No photographs yet.")).toBeVisible({
    timeout: 45_000,
  });
  expect(await listFiles("memos-public")).toEqual([]);
});
