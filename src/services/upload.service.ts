import "server-only";

import { randomUUID } from "node:crypto";

import { maxStorageBytes, optimizedPhotoBytes } from "@/data/storage-limits";
import { maxUploadBytes } from "@/data/upload-rules";
import { describeError } from "@/lib/describe-error";
import { formatStorage } from "@/lib/format";
import { findPhotoById, insertPhoto } from "@/repositories/photo.repository";
import { reserveUpload, settleUpload } from "@/repositories/upload.repository";
import { InvalidImageError, optimizeImage } from "@/services/image.service";
import {
  createUploadUrl,
  deletePhotoFile,
  deleteUpload,
  getUploadSize,
  measureStorage,
  photoKey,
  readUpload,
  savePhotoFile,
} from "@/services/storage.service";
import type { StoredPhoto, PhotoDetails } from "@/types/photo";
import type { NewPhoto } from "@/types/photo-repository";

export class UploadRejectedError extends Error {}

export async function prepareUpload(contentType: string, size: number) {
  const id = randomUUID();
  const availableBytes = maxStorageBytes - (await measureStorage());

  if (!(await reserveUpload(id, size + optimizedPhotoBytes, availableBytes))) {
    throw new UploadRejectedError(
      `The storage limit of ${formatStorage(maxStorageBytes)} was reached. Delete photographs to free space.`,
    );
  }

  return { id, url: await createUploadUrl(id, contentType, size) };
}

export async function completeUpload(
  id: string,
  details: PhotoDetails,
): Promise<StoredPhoto> {
  const existing = await findPhotoById(id);

  if (existing) {
    await discardUpload(id, existing.sizeBytes);
    return existing;
  }

  const size = await getUploadSize(id);

  if (size === null) {
    const finished = await findPhotoById(id);

    if (finished) return finished;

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

  const photo = await savePhoto(
    {
      ...details,
      id,
      storageKey: photoKey(id),
      width: image.width,
      height: image.height,
      sizeBytes: image.sizeBytes,
    },
    image.data,
  );

  await discardUpload(id, photo.sizeBytes);

  return photo;
}

async function savePhoto(photo: NewPhoto, data: Buffer) {
  try {
    await savePhotoFile(photo.storageKey, data);

    return await insertPhoto(photo);
  } catch (error) {
    const saved = await findPhotoById(photo.id).catch(() => {
      throw error;
    });

    if (saved) return saved;

    await deletePhotoFile(photo.storageKey).catch((cause: unknown) => {
      console.error(
        `Photo file ${photo.storageKey} was not deleted:`,
        describeError(cause),
      );
    });

    throw error;
  }
}

async function discardUpload(id: string, storedBytes = 0) {
  try {
    await deleteUpload(id);
    await settleUpload(id, storedBytes);
  } catch (error) {
    console.warn(
      `Temporary upload ${id} was not released:`,
      describeError(error),
    );
  }
}
