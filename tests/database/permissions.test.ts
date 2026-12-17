import type { PGlite } from "@electric-sql/pglite";
import { beforeEach, expect, test } from "vitest";

import {
  addPhoto,
  adminId,
  createDatabase,
  runAs,
  strangerId,
} from "./database";

let database: PGlite;

beforeEach(async () => {
  database = await createDatabase();
  await addPhoto(database);
});

const countPhotos = async () =>
  (await database.query("select id from public.photos")).rows.length;

test("anyone can read the photos", async () => {
  const { rows } = await runAs(database, "anon", "", () =>
    database.query("select * from public.photos"),
  );

  expect(rows).toHaveLength(1);
});

test("a visitor cannot write", async () => {
  await expect(
    runAs(database, "anon", "", () => addPhoto(database)),
  ).rejects.toThrow("permission denied");
  await expect(
    runAs(database, "anon", "", () =>
      database.query("delete from public.photos"),
    ),
  ).rejects.toThrow("permission denied");
});

test("another signed in user cannot write", async () => {
  await expect(
    runAs(database, "authenticated", strangerId, () => addPhoto(database)),
  ).rejects.toThrow("row-level security");

  await runAs(database, "authenticated", strangerId, () =>
    database.query("delete from public.photos"),
  );

  expect(await countPhotos()).toBe(1);
});

test("the admin can add and delete", async () => {
  await runAs(database, "authenticated", adminId, () => addPhoto(database));
  expect(await countPhotos()).toBe(2);

  await runAs(database, "authenticated", adminId, () =>
    database.query("delete from public.photos"),
  );
  expect(await countPhotos()).toBe(0);
});
