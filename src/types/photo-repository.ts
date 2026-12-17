import type { Database } from "@/types/database";
import type { PhotoDetails, StoredPhoto } from "@/types/photo";

export type PhotoRow = Database["public"]["Tables"]["photos"]["Row"];

export type PhotoUpdate = Database["public"]["Tables"]["photos"]["Update"];

export type NewPhoto = PhotoDetails &
  Pick<StoredPhoto, "id" | "storageKey" | "width" | "height" | "sizeBytes">;
