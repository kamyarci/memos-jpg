import "server-only";

import { createPublicClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";
import type { ArchivePhoto, PhotoDetails } from "@/types/photo";

type PhotoRow = Database["public"]["Tables"]["photos"]["Row"];
type PhotoUpdate = Database["public"]["Tables"]["photos"]["Update"];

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
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    tags: row.tags,
  };
}

function toUpdate(details: PhotoDetails): PhotoUpdate {
  return {
    alt: details.alt,
    description: details.description,
    camera: details.camera,
    film: details.film,
    location: details.location,
    taken_year: details.takenYear,
    taken_month: details.takenMonth,
    tags: details.tags,
    updated_at: new Date().toISOString(),
  };
}

export async function findPhotos(): Promise<ArchivePhoto[]> {
  const { data, error } = await createPublicClient()
    .from("photos")
    .select("*")
    .order("position")
    .order("created_at")
    .order("id");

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

export async function insertPhoto(photo: NewPhoto): Promise<ArchivePhoto> {
  const supabase = await createClient();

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
      tags: photo.tags,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error("Unable to save photo.", { cause: error });
  }

  return toPhoto(data);
}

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
  details: PhotoDetails,
): Promise<ArchivePhoto | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("photos")
    .update(toUpdate(details))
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

export async function findPhotoTags(): Promise<string[]> {
  const supabase = await createClient();

  const { data, error } = await supabase.from("photos").select("tags");

  if (error) {
    throw new Error("Unable to load tags.", { cause: error });
  }

  return [...new Set(data.flatMap((photo) => photo.tags))].sort((a, b) =>
    a.localeCompare(b),
  );
}

async function countPhotos() {
  const { count, error } = await createPublicClient()
    .from("photos")
    .select("id", { count: "exact", head: true });

  if (error) {
    throw new Error("Unable to count photos.", { cause: error });
  }

  return count ?? 0;
}

export async function findPhotoPage(offset: number, limit: number) {
  const { data, count, error } = await createPublicClient()
    .from("photos")
    .select("*", { count: "exact" })
    .order("position")
    .order("created_at")
    .order("id")
    .range(offset, offset + limit - 1);

  if (error?.code === "PGRST103") {
    return { photos: [], total: await countPhotos() };
  }

  if (error) {
    throw new Error("Unable to load photograph roll.", {
      cause: error,
    });
  }

  return {
    photos: data.map(toPhoto),
    total: count ?? 0,
  };
}
