import { readdirSync, readFileSync } from "node:fs";

import { PGlite } from "@electric-sql/pglite";

export const adminId = "a10e976b-19dc-46f2-bce3-68fc0fd37b6e";
export const strangerId = "00000000-0000-4000-8000-000000000000";

const migrationsFolder = new URL("../../supabase/migrations/", import.meta.url);

export const migrations = readdirSync(migrationsFolder)
  .filter((name) => name.endsWith(".sql"))
  .sort();

export const readMigration = (name: string) =>
  readFileSync(new URL(name, migrationsFolder), "utf8");

export async function createEmptyDatabase() {
  const database = new PGlite();

  await database.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('app.user_id', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    grant usage on schema public to anon, authenticated;
  `);

  return database;
}

export async function createDatabase() {
  const database = await createEmptyDatabase();

  for (const name of migrations) await database.exec(readMigration(name));

  return database;
}

export async function runAs<T>(
  database: PGlite,
  role: "anon" | "authenticated",
  userId: string,
  run: () => Promise<T>,
) {
  await database.exec(`set app.user_id = '${userId}'; set role ${role};`);

  try {
    return await run();
  } finally {
    await database.exec("reset role; reset app.user_id;");
  }
}

export async function addPhoto(database: PGlite, position?: number) {
  const columns = "storage_key, width, height, size_bytes";
  const values = "'photos/' || gen_random_uuid() || '.webp', 1200, 800, 1000";

  const { rows } = await database.query<{ id: string; position: number }>(
    position === undefined
      ? `insert into public.photos (${columns}) values (${values}) returning id, position`
      : `insert into public.photos (${columns}, position) values (${values}, ${position}) returning id, position`,
  );

  return rows[0];
}
