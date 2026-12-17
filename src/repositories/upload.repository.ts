import "server-only";

import { createClient } from "@/lib/supabase/server";

export async function reserveUpload(
  id: string,
  bytes: number,
  availableBytes: number,
): Promise<boolean> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("reserve_upload", {
    upload_id: id,
    upload_bytes: bytes,
    available_bytes: availableBytes,
  });

  if (error) {
    throw new Error("Unable to reserve storage.", { cause: error });
  }

  return data;
}

export async function settleUpload(id: string, storedBytes: number) {
  const supabase = await createClient();

  const { error } = await supabase.rpc("settle_upload", {
    upload_id: id,
    stored_bytes: storedBytes,
  });

  if (error) {
    throw new Error("Unable to release storage.", { cause: error });
  }
}
