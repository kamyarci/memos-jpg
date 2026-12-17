import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseEnv } from "node:util";

import {
  requireDocker,
  startSupabase,
  stopSupabase,
} from "./environment/supabase.mjs";

const adminId = "a10e976b-19dc-46f2-bce3-68fc0fd37b6e";
const strangerId = "00000000-0000-4000-8000-000000000001";
const storageUrl = "http://127.0.0.1:8799";
const privateVariables = /^(AWS|CLOUDFLARE|CF|R2|SUPABASE|NEXT_PUBLIC)_/;

const createPassword = () => randomBytes(24).toString("base64url");

requireDocker();

const folder = mkdtempSync(join(tmpdir(), "memos-e2e-"));

async function createUser(supabase, id, email, password) {
  const response = await fetch(`${supabase.url}/auth/v1/admin/users`, {
    method: "POST",
    headers: {
      apikey: supabase.secretKey,
      Authorization: `Bearer ${supabase.secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ id, email, password, email_confirm: true }),
  });

  if (!response.ok) {
    throw new Error(`Unable to create ${email}: ${await response.text()}`);
  }
}

function createSettings(supabase) {
  const settings = {
    NEXT_PUBLIC_SUPABASE_URL: supabase.url,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: supabase.publishableKey,
    ADMIN_USER_ID: adminId,
    R2_ACCOUNT_ID: "e2e",
    R2_ACCESS_KEY_ID: "e2e",
    R2_SECRET_ACCESS_KEY: "e2e",
    R2_UPLOADS_BUCKET: "memos-private",
    R2_PHOTOS_BUCKET: "memos-public",
    R2_ENDPOINT: storageUrl,
    NEXT_PUBLIC_PHOTOS_URL: storageUrl,
    E2E_ADMIN_EMAIL: "admin@memos.test",
    E2E_ADMIN_PASSWORD: createPassword(),
    E2E_STRANGER_EMAIL: "stranger@memos.test",
    E2E_STRANGER_PASSWORD: createPassword(),
    E2E_FOLDER: folder,
  };

  const missing = Object.keys(
    parseEnv(readFileSync(".env.example", "utf8")),
  ).filter((name) => !settings[name]);

  if (missing.length > 0) {
    throw new Error(`Missing test value for: ${missing.join(", ")}`);
  }

  if (new URL(supabase.url).hostname !== "127.0.0.1") {
    throw new Error("The tests only run against a local Supabase.");
  }

  return settings;
}

function removeBuild() {
  if (!existsSync(".next")) return;

  for (const name of readdirSync(".next")) {
    if (name !== "dev") {
      rmSync(join(".next", name), { recursive: true, force: true });
    }
  }
}

function removeWranglerFiles() {
  for (const path of ["tests/e2e/environment", "workers/photos"]) {
    rmSync(join(path, ".wrangler"), { recursive: true, force: true });
  }
}

function cleanUp() {
  const steps = [
    stopSupabase,
    () => rmSync(folder, { recursive: true, force: true, maxRetries: 5 }),
    removeWranglerFiles,
    removeBuild,
  ];

  for (const step of steps) {
    try {
      step();
    } catch (error) {
      console.error("Unable to clean up:", error.message);
      process.exitCode = 1;
    }
  }
}

async function main() {
  const supabase = startSupabase();
  const settings = createSettings(supabase);

  await createUser(
    supabase,
    adminId,
    settings.E2E_ADMIN_EMAIL,
    settings.E2E_ADMIN_PASSWORD,
  );
  await createUser(
    supabase,
    strangerId,
    settings.E2E_STRANGER_EMAIL,
    settings.E2E_STRANGER_PASSWORD,
  );

  const inherited = Object.fromEntries(
    Object.entries(process.env).filter(
      ([name]) => !privateVariables.test(name),
    ),
  );
  const options = {
    stdio: "inherit",
    env: { ...inherited, ...settings, NODE_ENV: "production" },
  };

  execSync("npx next build", options);
  execSync(
    ["npx playwright test", ...process.argv.slice(2)].join(" "),
    options,
  );
}

for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => {});

try {
  await main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  cleanUp();
}
