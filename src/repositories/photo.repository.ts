import "server-only";

import { createPublicClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";
import type { StoredPhoto, PhotoDetails } from "@/types/photo";

type PhotoRow = Database["public"]["Tables"]["photos"]["Row"];
type PhotoUpdate = Database["public"]["Tables"]["photos"]["Update"];

export type NewPhoto = PhotoDetails &
  Pick<StoredPhoto, "id" | "storageKey" | "width" | "height" | "sizeBytes">;

function toPhoto(row: PhotoRow): StoredPhoto {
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

const rowsPerRead = 1000;

async function readAllRows<Row>(
  readRows: (
    from: number,
    to: number,
  ) => PromiseLike<{
    data: Row[] | null;
    count: number | null;
    error: unknown;
  }>,
): Promise<Row[]> {
  const rows: Row[] = [];
  let total = 0;

  do {
    const { data, count, error } = await readRows(
      rows.length,
      rows.length + rowsPerRead - 1,
    );

    if (error || !data) {
      throw new Error("Unable to load photos.", { cause: error });
    }

    if (data.length === 0) break;

    rows.push(...data);
    total = count ?? 0;
  } while (rows.length < total);

  return rows;
}

export async function findPhotos(): Promise<StoredPhoto[]> {
  const supabase = createPublicClient();

  const rows = await readAllRows((from, to) =>
    supabase
      .from("photos")
      .select("*", { count: "exact" })
      .order("position")
      .order("created_at")
      .order("id")
      .range(from, to),
  );

  return rows.map(toPhoto);
}

export async function findPhotoById(id: string): Promise<StoredPhoto | null> {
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

export async function insertPhoto(photo: NewPhoto): Promise<StoredPhoto> {
  const supabase = await createClient();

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
      tags: photo.tags,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error("Unable to save photo.", { cause: error });
  }

  return toPhoto(data);
}

export async function savePhotoOrder(ids: string[]): Promise<boolean> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("reorder_photos", {
    photo_ids: ids,
  });

  if (error) {
    throw new Error("Unable to save the photo order.", { cause: error });
  }

  return data;
}

export async function updatePhotoById(
  id: string,
  details: PhotoDetails,
): Promise<StoredPhoto | null> {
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

  const rows = await readAllRows((from, to) =>
    supabase
      .from("photos")
      .select("tags", { count: "exact" })
      .order("id")
      .range(from, to),
  );

  return [...new Set(rows.flatMap((photo) => photo.tags))].sort((a, b) =>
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
