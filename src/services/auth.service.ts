import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { createClient } from "@/lib/supabase/server";

export const getAdmin = cache(async () => {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || user.id !== process.env.ADMIN_USER_ID) {
    return null;
  }

  return user;
});

/** Call it in every admin page and action: a layout does not protect them. */
export async function requireAdmin() {
  const admin = await getAdmin();

  if (!admin) {
    redirect("/login");
  }

  return admin;
}
