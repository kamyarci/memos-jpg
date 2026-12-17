import { vi } from "vitest";

import type { NewPhoto } from "@/repositories/photo.repository";
import type { PhotoDetails } from "@/types/photo";

export const photoId = "4dd4af79-8b26-4ee9-b06d-058a3ad6460e";

export const details: PhotoDetails = {
  alt: "",
  description: null,
  camera: null,
  film: null,
  location: null,
  takenYear: null,
  takenMonth: null,
  tags: [],
};

export const rows = new Map<string, NewPhoto>();
export const uploads = new Map<string, Uint8Array>();
export const files = new Set<string>();
export const reservations = new Map<string, number>();

export function reset() {
  rows.clear();
  uploads.clear();
  files.clear();
  reservations.clear();
}

export const repository = {
  findPhotoById: async (id: string) => rows.get(id) ?? null,
  insertPhoto: async (photo: NewPhoto) => {
    if (rows.has(photo.id)) throw new Error("duplicate key");

    rows.set(photo.id, photo);

    return photo;
  },
  deletePhotoById: async (id: string) => rows.delete(id),
};

export const uploadRepository = {
  reserveUpload: async (id: string, bytes: number, available: number) => {
    const reserved = [...reservations.values()].reduce((a, b) => a + b, 0);

    if (reserved + bytes > available) return false;

    reservations.set(id, bytes);

    return true;
  },
  settleUpload: async (id: string, storedBytes: number) => {
    reservations.set(id, storedBytes);
  },
};

export const storage = {
  measureStorage: async () => 0,
  createUploadUrl: async (id: string) => `https://storage/uploads/${id}`,
  photoKey: (id: string) => `photos/${id}.webp`,
  getUploadSize: async (id: string) => uploads.get(id)?.byteLength ?? null,
  readUpload: async (id: string) => {
    const upload = uploads.get(id);

    if (!upload) throw new Error("NoSuchKey");

    return upload;
  },
  deleteUpload: async (id: string) => {
    uploads.delete(id);
  },
  savePhotoFile: async (key: string) => {
    files.add(key);
  },
  deletePhotoFile: async (key: string) => {
    files.delete(key);
  },
};

export const mockAll = (fakes: Record<string, (...args: never[]) => unknown>) =>
  Object.fromEntries(
    Object.entries(fakes).map(([name, fake]) => [name, vi.fn(fake)]),
  );
