import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

import type { Database } from "../../src/types/database";

export function getSetting(name: string) {
  const value = process.env[name];

  if (!value) throw new Error(`Missing test setting: ${name}`);

  return value;
}

export const storageUrl = getSetting("R2_ENDPOINT");

const signed = { Authorization: "e2e" };

export function createSupabase() {
  return createClient<Database>(
    getSetting("NEXT_PUBLIC_SUPABASE_URL"),
    getSetting("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

export async function signIn(user: "ADMIN" | "STRANGER") {
  const supabase = createSupabase();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: getSetting(`E2E_${user}_EMAIL`),
    password: getSetting(`E2E_${user}_PASSWORD`),
  });

  if (error) throw error;

  return { supabase, session: data.session };
}

export async function listFiles(bucket: "memos-private" | "memos-public") {
  const keys: string[] = [];
  let token: string | undefined;

  do {
    const query = new URLSearchParams({ "list-type": "2" });

    if (token) query.set("continuation-token", token);

    const response = await fetch(`${storageUrl}/${bucket}?${query}`, {
      headers: signed,
    });
    const text = await response.text();

    keys.push(
      ...[...text.matchAll(/<Key>([^<]+)<\/Key>/g)].map(([, key]) => key),
    );
    token = text.match(/<NextContinuationToken>([^<]+)</)?.[1];
  } while (token);

  return keys;
}

export const createImage = (color: string, width = 900, height = 600) =>
  sharp({ create: { width, height, channels: 3, background: color } })
    .jpeg()
    .toBuffer();

export async function clearPhotos() {
  const { supabase } = await signIn("ADMIN");

  for (const bucket of ["memos-private", "memos-public"] as const) {
    for (const key of await listFiles(bucket)) {
      await fetch(`${storageUrl}/${bucket}/${key}`, {
        method: "DELETE",
        headers: signed,
      });
    }
  }

  for (const table of ["photos", "upload_reservations"] as const) {
    const { error } = await supabase
      .from(table as "photos")
      .delete()
      .not("id", "is", null);

    if (error) throw error;
  }

  return supabase;
}

export async function seedPhotos(count: number) {
  const supabase = await clearPhotos();
  const body = new Uint8Array(
    await sharp(await createImage("steelblue", 600, 400))
      .webp()
      .toBuffer(),
  );
  const photos = Array.from({ length: count }, (_, index) => {
    const id = crypto.randomUUID();

    return {
      id,
      storage_key: `photos/${id}.webp`,
      alt: `test ${index + 1}`,
      width: 600,
      height: 400,
      size_bytes: body.byteLength,
    };
  });

  for (const { storage_key } of photos) {
    await fetch(`${storageUrl}/memos-public/${storage_key}`, {
      method: "PUT",
      headers: { ...signed, "Content-Type": "image/webp" },
      body,
    });
  }

  for (const photo of photos.toReversed()) {
    const { error } = await supabase.from("photos").insert(photo);

    if (error) throw error;
  }

  return { supabase, photos };
}

export async function fillLogin(page: Page, user: "ADMIN" | "STRANGER") {
  await page.goto("/login");
  await page.getByLabel("email").fill(getSetting(`E2E_${user}_EMAIL`));
  await page.getByLabel("password").fill(getSetting(`E2E_${user}_PASSWORD`));
  await page.getByRole("button", { name: "sign in" }).click();
}

export async function openAdmin(page: Page) {
  await fillLogin(page, "ADMIN");
  await expect(page).toHaveURL("/admin/photos");
}

export const getAlts = (page: Page) =>
  page
    .locator("main img")
    .evaluateAll((images) => images.map((image) => image.getAttribute("alt")));
