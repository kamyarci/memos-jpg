import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { requireEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const getAdmin = cache(async () => {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (error || !claims?.sub || claims.sub !== requireEnv("ADMIN_USER_ID")) {
    return null;
  }

  return claims;
});

export async function verifyAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || user.id !== requireEnv("ADMIN_USER_ID")) {
    return null;
  }

  return user;
}

export async function requireAdmin() {
  const admin = await getAdmin();

  if (!admin) {
    redirect("/login");
  }

  return admin;
}
