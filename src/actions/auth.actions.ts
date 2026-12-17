"use server";

import { redirect } from "next/navigation";

import { describeError } from "@/lib/describe-error";
import { requireEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { LoginState } from "@/types/auth";

export async function login(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = formData.get("email");
  const password = formData.get("password");

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return {
      error: "Please enter your email and password.",
    };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error && error.status !== 400) {
    console.error("Unable to sign in:", describeError(error));

    return {
      error: "Unable to sign in. Try again.",
    };
  }

  if (error || !data.user) {
    return {
      error: "Invalid email or password.",
    };
  }

  if (data.user.id !== requireEnv("ADMIN_USER_ID")) {
    await supabase.auth.signOut({ scope: "local" });

    return {
      error: "Access denied.",
    };
  }

  redirect("/admin/photos");
}

export async function logout() {
  const supabase = await createClient();

  const { error } = await supabase.auth.signOut({
    scope: "local",
  });

  if (error) {
    throw new Error("Unable to sign out.", { cause: error });
  }

  redirect("/login");
}
