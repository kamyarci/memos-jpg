import { afterEach, expect, test, vi } from "vitest";

import { requireEnv } from "@/lib/env";

afterEach(() => vi.unstubAllEnvs());

test("returns the value of a variable", () => {
  vi.stubEnv("ADMIN_USER_ID", "admin");

  expect(requireEnv("ADMIN_USER_ID")).toBe("admin");
});

test("names the missing variable", () => {
  vi.stubEnv("ADMIN_USER_ID", "");

  expect(() => requireEnv("ADMIN_USER_ID")).toThrow(
    "Missing environment variable: ADMIN_USER_ID",
  );
});
