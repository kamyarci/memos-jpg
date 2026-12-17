import { beforeEach, expect, test, vi } from "vitest";

import { login } from "@/actions/auth.actions";

const auth = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth }),
}));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`redirect ${path}`);
  },
}));

const form = new FormData();

form.set("email", "someone@example.com");
form.set("password", "password");

const signIn = () => login({ error: "" }, form);

beforeEach(() => {
  vi.stubEnv("ADMIN_USER_ID", "admin");
  vi.spyOn(console, "error").mockImplementation(() => {});
  auth.signOut.mockReset();
});

test("opens the admin for the administrator", async () => {
  auth.signInWithPassword.mockResolvedValue({
    data: { user: { id: "admin" } },
    error: null,
  });

  await expect(signIn()).rejects.toThrow("redirect /admin/photos");
});

test("signs out any other account", async () => {
  auth.signInWithPassword.mockResolvedValue({
    data: { user: { id: "other" } },
    error: null,
  });

  expect(await signIn()).toEqual({ error: "Access denied." });
  expect(auth.signOut).toHaveBeenCalledOnce();
});

test.each([
  ["a wrong password", 400, "Invalid email or password."],
  ["too many attempts", 429, "Unable to sign in. Try again."],
  ["Supabase being offline", 0, "Unable to sign in. Try again."],
])("explains %s", async (_, status, error) => {
  auth.signInWithPassword.mockResolvedValue({
    data: { user: null },
    error: Object.assign(new Error("failed"), { status }),
  });

  expect(await signIn()).toEqual({ error });
});
