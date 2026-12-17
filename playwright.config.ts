import { defineConfig, devices } from "@playwright/test";

const siteUrl = "http://127.0.0.1:3210";
const { R2_ENDPOINT: storageUrl, E2E_FOLDER: folder } = process.env;

if (!storageUrl || !folder) {
  throw new Error("Run the end-to-end tests with: yarn test:e2e");
}

export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "test-results",
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    ...devices["Desktop Chrome"],
    baseURL: siteUrl,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: [
        "npx --yes wrangler@4.175.0 dev",
        "-c tests/e2e/environment/wrangler.jsonc",
        "-c workers/photos/wrangler.jsonc",
        `--ip 127.0.0.1 --port ${new URL(storageUrl).port}`,
        `--persist-to "${folder}"`,
      ].join(" "),
      url: `${storageUrl}/ready`,
      timeout: 120_000,
    },
    {
      command: "npx next start -H 127.0.0.1 -p 3210",
      url: siteUrl,
      stdout: "pipe",
    },
  ],
});
