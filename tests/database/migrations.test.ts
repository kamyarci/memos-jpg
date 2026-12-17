import { expect, test } from "vitest";

import {
  addPhoto,
  createDatabase,
  createEmptyDatabase,
  migrations,
  readMigration,
} from "./database";

const writtenColumns = [
  "id",
  "storage_key",
  "alt",
  "width",
  "height",
  "size_bytes",
  "description",
  "camera",
  "film",
  "location",
  "taken_year",
  "taken_month",
  "tags",
  "position",
  "updated_at",
];

test("the migrations rebuild every column the app uses", async () => {
  const database = await createDatabase();

  const { rows } = await database.query<{ column_name: string }>(
    "select column_name from information_schema.columns where table_name = 'photos'",
  );
  const columns = rows.map((row) => row.column_name);

  expect(columns).toEqual(expect.arrayContaining(writtenColumns));
  expect(columns).not.toContain("is_published");
});

test("a photo starts without tags", async () => {
  const database = await createDatabase();

  await addPhoto(database);

  const { rows } = await database.query("select tags from public.photos");

  expect(rows).toEqual([{ tags: [] }]);
});

test("the tags migration keeps tags from a column created by hand", async () => {
  const database = await createEmptyDatabase();
  const tagsMigration = migrations.find((name) => name.includes("photo_tags"))!;

  for (const name of migrations.slice(0, migrations.indexOf(tagsMigration))) {
    await database.exec(readMigration(name));
  }

  await database.exec("alter table public.photos add column tags text[]");

  const tagged = await addPhoto(database);
  const untagged = await addPhoto(database);

  await database.query("update public.photos set tags = $1 where id = $2", [
    ["praia"],
    tagged.id,
  ]);
  await database.exec(readMigration(tagsMigration));

  const { rows } = await database.query<{ id: string; tags: string[] }>(
    "select id, tags from public.photos",
  );
  const tags = new Map(rows.map((row) => [row.id, row.tags]));

  expect(tags.get(tagged.id)).toEqual(["praia"]);
  expect(tags.get(untagged.id)).toEqual([]);
});
