import "server-only";

import { randomUUID } from "node:crypto";

import { maxUploadBytes } from "@/data/upload-rules";
import { findPhotoById, insertPhoto } from "@/repositories/photo.repository";
import { InvalidImageError, optimizeImage } from "@/services/image.service";
import {
  createUploadUrl,
  deletePhotoFile,
  deleteUpload,
  getUploadSize,
  photoKey,
  readUpload,
  savePhotoFile,
} from "@/services/storage.service";
import type { ArchivePhoto, PhotoDetails } from "@/types/photo";

export class UploadRejectedError extends Error {}

export async function prepareUpload(contentType: string, size: number) {
  const id = randomUUID();

  return { id, url: await createUploadUrl(id, contentType, size) };
}

export async function completeUpload(
  id: string,
  details: PhotoDetails,
): Promise<ArchivePhoto> {
  const existing = await findPhotoById(id);

  if (existing) {
    await discardUpload(id);
    return existing;
  }

  const size = await getUploadSize(id);

  if (size === null) {
    throw new UploadRejectedError("Upload not found. Send the file again.");
  }

  if (size > maxUploadBytes) {
    await discardUpload(id);
    throw new UploadRejectedError("The file is too large.");
  }

  const image = await optimizeImage(await readUpload(id)).catch(
    async (error: unknown) => {
      if (!(error instanceof InvalidImageError)) throw error;

      await discardUpload(id);
      throw new UploadRejectedError(error.message);
    },
  );

  const storageKey = photoKey(id);

  await savePhotoFile(storageKey, image.data);

  const photo = await saveDraft({
    ...details,
    id,
    storageKey,
    width: image.width,
    height: image.height,
    sizeBytes: image.sizeBytes,
  });

  await discardUpload(id);

  return photo;
}

async function saveDraft(draft: Parameters<typeof insertPhoto>[0]) {
  try {
    return await insertPhoto(draft);
  } catch (error) {
    const saved = await findPhotoById(draft.id);

    if (saved) return saved;

    await deletePhotoFile(draft.storageKey);
    throw error;
  }
}

async function discardUpload(id: string) {
  try {
    await deleteUpload(id);
  } catch {
    console.warn(`Temporary upload ${id} was not deleted.`);
  }
}
