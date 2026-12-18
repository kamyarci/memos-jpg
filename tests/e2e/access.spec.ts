import { createServerClient } from "@supabase/ssr";
import { expect, test } from "@playwright/test";

import {
  createSupabase,
  fillLogin,
  getSetting,
  openAdmin,
  seedPhotos,
  signIn,
} from "./support";

async function createStrangerCookies() {
  const { session } = await signIn("STRANGER");
  const cookies: { name: string; value: string }[] = [];
  const supabase = createServerClient(
    getSetting("NEXT_PUBLIC_SUPABASE_URL"),
    getSetting("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    {
      cookies: {
        getAll: () => [],
        setAll: (changes) => void cookies.push(...changes),
      },
    },
  );

  await supabase.auth.setSession(session);

  return cookies.map(({ name, value }) => ({
    name,
    value,
    domain: "127.0.0.1",
    path: "/",
  }));
}

const upload = { type: "image/jpeg", size: 1000 };

test("the admin signs in and out", async ({ page }) => {
  await openAdmin(page);
  await page.getByRole("button", { name: "sign out" }).click();
  await expect(page).toHaveURL("/login");

  await page.goto("/admin/photos");
  await expect(page).toHaveURL("/login");
});

test("refuses a wrong password", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("email").fill(getSetting("E2E_ADMIN_EMAIL"));
  await page.getByLabel("password").fill("wrong");
  await page.getByRole("button", { name: "sign in" }).click();

  await expect(page.getByText("Invalid email or password.")).toBeVisible();
});

test("refuses an account that is not the admin", async ({ page }) => {
  await fillLogin(page, "STRANGER");

  await expect(page.getByText("Access denied.")).toBeVisible();
  await page.goto("/admin/photos");
  await expect(page).toHaveURL("/login");
});

for (const visitor of ["a visitor", "another signed in account"]) {
  test(`${visitor} cannot open the admin or upload`, async ({
    context,
    page,
  }) => {
    if (visitor !== "a visitor") {
      const cookies = await createStrangerCookies();

      expect(cookies.length).toBeGreaterThan(0);
      await context.addCookies(cookies);
    }

    for (const path of ["/admin", "/admin/photos", "/admin/photos/new"]) {
      await page.goto(path);
      await expect(page).toHaveURL("/login");
    }

    for (const path of ["prepare", "complete"]) {
      const response = await context.request.post(`/api/uploads/${path}`, {
        data: upload,
      });

      expect(response.status()).toBe(401);
    }
  });
}

test("the database refuses changes from anyone else", async () => {
  const { photos } = await seedPhotos(2);
  const { supabase: stranger } = await signIn("STRANGER");
  const photo = { ...photos[0], id: crypto.randomUUID(), storage_key: "x" };

  for (const supabase of [createSupabase(), stranger]) {
    expect((await supabase.from("photos").insert(photo)).error).not.toBeNull();
    await supabase.from("photos").update({ alt: "x" }).eq("id", photos[0].id);
    await supabase.from("photos").delete().eq("id", photos[0].id);
    expect(
      (
        await supabase.rpc("reorder_photos", {
          photo_ids: [photos[0].id, photos[1].id],
        })
      ).data,
    ).not.toBe(true);
    expect(
      (
        await supabase.rpc("reserve_upload", {
          upload_id: crypto.randomUUID(),
          upload_bytes: 1,
          available_bytes: 10,
        })
      ).error,
    ).not.toBeNull();
  }

  const { data } = await createSupabase()
    .from("photos")
    .select("alt")
    .order("position", { ascending: false });

  expect(data).toEqual([{ alt: "test 1" }, { alt: "test 2" }]);
});
