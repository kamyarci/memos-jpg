import type { PGlite } from "@electric-sql/pglite";
import { beforeEach, expect, test } from "vitest";

import {
  addPhoto,
  adminId,
  createDatabase,
  createEmptyDatabase,
  migrations,
  readMigration,
  runAs,
  strangerId,
} from "./database";

let database: PGlite;
let ids: string[];

beforeEach(async () => {
  database = await createDatabase();
  ids = [];

  for (let count = 0; count < 4; count++) {
    ids.push((await addPhoto(database)).id);
  }
});

async function getOrder() {
  const { rows } = await database.query<{ id: string }>(
    "select id from public.photos order by position, created_at, id",
  );

  return rows.map((row) => row.id);
}

async function reorder(photoIds: string[], userId = adminId) {
  const { rows } = await runAs(database, "authenticated", userId, () =>
    database.query<{ saved: boolean }>(
      "select public.reorder_photos($1) as saved",
      [photoIds],
    ),
  );

  return rows[0].saved;
}

test("every new photo gets its own position at the end", async () => {
  const { rows } = await database.query<{ position: number }>(
    "select position from public.photos order by position",
  );

  expect(new Set(rows.map((row) => row.position)).size).toBe(4);
  expect(await getOrder()).toEqual(ids);
});

test("the admin can add a photo without choosing a position", async () => {
  const photo = await runAs(database, "authenticated", adminId, () =>
    addPhoto(database),
  );

  expect((await getOrder()).at(-1)).toBe(photo.id);
});

test("saves a new order and keeps new photos at the end", async () => {
  const reversed = ids.toReversed();

  expect(await reorder(reversed)).toBe(true);
  expect(await getOrder()).toEqual(reversed);

  const photo = await addPhoto(database);

  expect(await getOrder()).toEqual([...reversed, photo.id]);
});

test("refuses the order and restores nothing after a deletion", async () => {
  await database.query("delete from public.photos where id = $1", [ids[1]]);

  expect(await reorder(ids.toReversed())).toBe(false);
  expect(await getOrder()).toEqual([ids[0], ids[2], ids[3]]);
});

test("refuses an incomplete or repeated list", async () => {
  expect(await reorder(ids.slice(1))).toBe(false);
  expect(await reorder([ids[0], ids[0], ids[1], ids[2]])).toBe(false);
  expect(await getOrder()).toEqual(ids);
});

test("only the admin can reorder", async () => {
  expect(await reorder(ids.toReversed(), strangerId)).toBe(false);
  await expect(
    runAs(database, "anon", "", () =>
      database.query("select public.reorder_photos($1)", [ids]),
    ),
  ).rejects.toThrow("permission denied");
  expect(await getOrder()).toEqual(ids);
});

test("existing photos keep their order when the migration runs", async () => {
  const existing = await createEmptyDatabase();
  const positionsMigration = migrations.find((name) =>
    name.includes("photo_positions"),
  )!;

  for (const name of migrations.slice(
    0,
    migrations.indexOf(positionsMigration),
  )) {
    await existing.exec(readMigration(name));
  }

  for (const position of [7, 0, 0]) await addPhoto(existing, position);
  await existing.exec(readMigration(positionsMigration));

  expect((await addPhoto(existing)).position).toBe(8);
});
