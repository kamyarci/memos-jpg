import "server-only";

import { createPublicClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";
import type { ArchivePhoto, PhotoDetails } from "@/types/photo";

type PhotoRow = Database["public"]["Tables"]["photos"]["Row"];
type PhotoUpdate = Database["public"]["Tables"]["photos"]["Update"];

export type PhotoChanges = Partial<
  Omit<ArchivePhoto, "id" | "createdAt" | "updatedAt">
>;

export type NewPhoto = PhotoDetails &
  Pick<ArchivePhoto, "id" | "storageKey" | "width" | "height" | "sizeBytes">;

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

export async function findPublishedPhotos(): Promise<ArchivePhoto[]> {
  const { data, error } = await createPublicClient()
    .from("photos")
    .select("*")
    .eq("is_published", true)
    .order("position")
    .order("created_at");

  if (error) {
    throw new Error("Unable to load published photos.", { cause: error });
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

export async function insertPhoto(photo: NewPhoto): Promise<ArchivePhoto> {
  const supabase = await createClient();

  // A new photo goes to the end, so it never shifts the order already chosen.
  const { data: last, error: lastError } = await supabase
    .from("photos")
    .select("position")
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (lastError) {
    throw new Error("Unable to read the last position.", { cause: lastError });
  }

  const { data, error } = await supabase
    .from("photos")
    .insert({
      id: photo.id,
      storage_key: photo.storageKey,
      alt: photo.alt,
      width: photo.width,
      height: photo.height,
      size_bytes: photo.sizeBytes,
      description: photo.description,
      camera: photo.camera,
      film: photo.film,
      location: photo.location,
      taken_year: photo.takenYear,
      taken_month: photo.takenMonth,
      position: (last?.position ?? 0) + 1,
      is_published: false,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error("Unable to save photo.", { cause: error });
  }

  return toPhoto(data);
}

/**
 * Saves every position in a single statement, so the order is never left half
 * changed. The other columns are only there because an upsert requires them.
 */
export async function savePhotoPositions(photos: ArchivePhoto[]) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("photos")
    .upsert(
      photos.map((photo) => ({
        id: photo.id,
        storage_key: photo.storageKey,
        width: photo.width,
        height: photo.height,
        size_bytes: photo.sizeBytes,
        position: photo.position,
      })),
    )
    .select("id");

  if (error || data.length !== photos.length) {
    throw new Error("Unable to save the photo order.", { cause: error });
  }
}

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

export async function deletePhotoById(id: string): Promise<boolean> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("photos")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error("Unable to delete photo.", { cause: error });
  }

  return data !== null;
}
