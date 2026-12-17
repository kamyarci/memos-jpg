import type { PGlite } from "@electric-sql/pglite";
import { beforeEach, expect, test } from "vitest";

import { adminId, createDatabase, runAs, strangerId } from "./database";

let database: PGlite;

beforeEach(async () => {
  database = await createDatabase();
});

const reserve = async (bytes: number, available: number, userId = adminId) => {
  const id = crypto.randomUUID();
  const { rows } = await runAs(database, "authenticated", userId, () =>
    database.query<{ accepted: boolean }>(
      "select public.reserve_upload($1, $2, $3) as accepted",
      [id, bytes, available],
    ),
  );

  return { id, accepted: rows[0].accepted };
};

const settle = (id: string, bytes: number) =>
  runAs(database, "authenticated", adminId, () =>
    database.query("select public.settle_upload($1, $2)", [id, bytes]),
  );

const countReservations = async () =>
  (await database.query("select id from public.upload_reservations")).rows
    .length;

test("simultaneous requests never reserve more than the space available", async () => {
  const results = await Promise.all(
    Array.from({ length: 10 }, () =>
      database
        .query<{ accepted: boolean }>(
          "select public.reserve_upload(gen_random_uuid(), 40, 100) as accepted",
        )
        .then(({ rows }) => rows[0].accepted),
    ),
  );

  expect(results.filter(Boolean)).toHaveLength(2);
});

test("accepts exactly the space available and nothing more", async () => {
  expect((await reserve(60, 100)).accepted).toBe(true);
  expect((await reserve(41, 100)).accepted).toBe(false);
  expect((await reserve(40, 100)).accepted).toBe(true);
});

test("refuses everything when the storage is already over the limit", async () => {
  expect((await reserve(1, -500)).accepted).toBe(false);
});

test("counts the final file right after an upload finishes", async () => {
  const { id } = await reserve(90, 100);

  await settle(id, 10);

  expect((await reserve(91, 100)).accepted).toBe(false);
  expect((await reserve(90, 100)).accepted).toBe(true);
});

test("forgets abandoned uploads after six hours", async () => {
  await reserve(100, 100);
  expect((await reserve(1, 100)).accepted).toBe(false);

  await database.exec(
    "update public.upload_reservations set expires_at = expires_at - interval '6 hours'",
  );

  expect((await reserve(100, 100)).accepted).toBe(true);
});

test("only the admin can reserve and see reservations", async () => {
  await reserve(10, 100);

  await expect(reserve(10, 100, strangerId)).rejects.toThrow(
    "row-level security",
  );
  await expect(
    runAs(database, "anon", "", () =>
      database.query("select * from public.upload_reservations"),
    ),
  ).rejects.toThrow("permission denied");
  await expect(
    runAs(database, "anon", "", () =>
      database.query("select public.reserve_upload(gen_random_uuid(), 1, 9)"),
    ),
  ).rejects.toThrow("permission denied");
});

test.each([
  ["no id", "null, 10, 100"],
  ["no size", "gen_random_uuid(), null, 100"],
  ["an empty size", "gen_random_uuid(), 0, 100"],
  ["a negative size", "gen_random_uuid(), -10, 100"],
  ["no available space", "gen_random_uuid(), 10, null"],
])("refuses to reserve with %s", async (_, values) => {
  await expect(
    database.query(`select public.reserve_upload(${values})`),
  ).rejects.toThrow("Invalid upload reservation");
  expect(await countReservations()).toBe(0);
});

test.each([
  ["no id", "null, 10"],
  ["no size", "gen_random_uuid(), null"],
  ["a negative size", "gen_random_uuid(), -10"],
])("refuses to settle with %s", async (_, values) => {
  await expect(
    database.query(`select public.settle_upload(${values})`),
  ).rejects.toThrow("Invalid upload settlement");
});

test("refuses to reserve the same upload twice", async () => {
  const { id } = await reserve(10, 100);

  await expect(
    database.query("select public.reserve_upload($1, 10, 100)", [id]),
  ).rejects.toThrow("duplicate key");
});

test("counts the final file even when the reservation had expired", async () => {
  const { id } = await reserve(50, 100);

  await database.exec(
    "update public.upload_reservations set expires_at = now() - interval '1 second'",
  );
  await reserve(1, 100);
  await settle(id, 10);

  expect((await reserve(90, 100)).accepted).toBe(false);
});

test("keeps a slow upload reserved for hours", async () => {
  await reserve(100, 100);
  await database.exec(
    "update public.upload_reservations set expires_at = expires_at - interval '5 hours'",
  );

  expect((await reserve(1, 100)).accepted).toBe(false);
});

test("settling twice keeps the same final size", async () => {
  const { id } = await reserve(90, 100);

  await settle(id, 10);
  await settle(id, 10);

  expect((await reserve(90, 100)).accepted).toBe(true);
});
