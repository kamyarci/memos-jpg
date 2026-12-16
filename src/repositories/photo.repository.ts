import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";
import type { ArchivePhoto } from "@/types/photo";

type PhotoRow = Database["public"]["Tables"]["photos"]["Row"];
type PhotoUpdate = Database["public"]["Tables"]["photos"]["Update"];

export type PhotoChanges = Partial<
  Omit<ArchivePhoto, "id" | "createdAt" | "updatedAt">
>;

function toPhoto(row: PhotoRow): ArchivePhoto {
  return {
    id: row.id,
    storageKey: row.storage_key,
    alt: row.alt,
    width: row.width,
    height: row.height,
    sizeBytes: row.size_bytes,
    description: row.description,
    camera: row.camera,
    film: row.film,
    location: row.location,
    takenYear: row.taken_year,
    takenMonth: row.taken_month,
    position: row.position,
    isPublished: row.is_published,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Fields left undefined are dropped from the request and stay untouched.
function toUpdate(changes: PhotoChanges): PhotoUpdate {
  return {
    storage_key: changes.storageKey,
    alt: changes.alt,
    width: changes.width,
    height: changes.height,
    size_bytes: changes.sizeBytes,
    description: changes.description,
    camera: changes.camera,
    film: changes.film,
    location: changes.location,
    taken_year: changes.takenYear,
    taken_month: changes.takenMonth,
    position: changes.position,
    is_published: changes.isPublished,
    updated_at: new Date().toISOString(),
  };
}

export async function findPhotos(): Promise<ArchivePhoto[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("photos")
    .select("*")
    .order("position")
    .order("created_at");

  if (error) {
    throw new Error("Unable to load photos.", { cause: error });
  }

  return data.map(toPhoto);
}

export async function findPhotoById(id: string): Promise<ArchivePhoto | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("photos")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to load photo.", { cause: error });
  }

  return data && toPhoto(data);
}

/** Returns null when the photo does not exist or RLS hides it. */
export async function updatePhotoById(
  id: string,
  changes: PhotoChanges,
): Promise<ArchivePhoto | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("photos")
    .update(toUpdate(changes))
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    throw new Error("Unable to update photo.", { cause: error });
  }

  return data && toPhoto(data);
}
