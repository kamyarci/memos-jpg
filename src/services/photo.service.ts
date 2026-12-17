import "server-only";

import {
  deletePhotoById,
  findPhotoById,
  findPhotos,
  findPhotoTags,
  savePhotoPositions,
  updatePhotoById,
  findPhotoPage,
} from "@/repositories/photo.repository";
import {
  createPublicUrl,
  deletePhotoFile,
  deleteUpload,
} from "@/services/storage.service";
import type {
  AdminPhoto,
  ArchivePhoto,
  Photo,
  PhotoDetails,
} from "@/types/photo";
import { photographsPerRoll } from "@/data/gallery-pagination";

export async function getArchivePhotos(): Promise<AdminPhoto[]> {
  const photos = await findPhotos();

  return photos.map((photo) => ({
    id: photo.id,
    src: createPublicUrl(photo.storageKey),
    alt: photo.alt || "Photograph without alternative text",
    width: photo.width,
    height: photo.height,
    year: photo.takenYear ?? undefined,
    location: photo.location ?? undefined,
    camera: photo.camera ?? undefined,
    film: photo.film ?? undefined,
    sizeBytes: photo.sizeBytes,
    format: photo.storageKey.split(".").at(-1) ?? "",
    tags: photo.tags,
    details: {
      alt: photo.alt,
      description: photo.description,
      camera: photo.camera,
      film: photo.film,
      location: photo.location,
      takenYear: photo.takenYear,
      takenMonth: photo.takenMonth,
      tags: photo.tags,
    },
  }));
}

function toPublicPhoto(photo: ArchivePhoto, index: number): Photo {
  const id = String(index + 1).padStart(2, "0");

  return {
    id,
    src: createPublicUrl(photo.storageKey),
    alt: photo.alt || `Photograph ${id}`,
    width: photo.width,
    height: photo.height,
    year: photo.takenYear ?? undefined,
    location: photo.location ?? undefined,
    camera: photo.camera ?? undefined,
    film: photo.film ?? undefined,
    tags: photo.tags,
  };
}

export async function getPublicPhotos(): Promise<Photo[]> {
  const photos = await findPhotos();

  return photos.map(toPublicPhoto);
}

export async function getPublicPhotoPage(roll = 1) {
  if (!Number.isSafeInteger(roll) || roll < 1) {
    throw new Error("Invalid roll number.");
  }

  const offset = (roll - 1) * photographsPerRoll;

  const { photos, total } = await findPhotoPage(offset, photographsPerRoll);

  return {
    photos: photos.map((photo, index) => toPublicPhoto(photo, offset + index)),
    total,
    roll,
    hasMore: offset + photos.length < total,
  };
}

export async function updatePhotoDetails(id: string, details: PhotoDetails) {
  return updatePhotoById(id, details);
}

export async function reorderPhotos(ids: string[]) {
  const photos = await findPhotos();
  const photosById = new Map(photos.map((photo) => [photo.id, photo]));
  const ordered = [...new Set(ids)].flatMap((id) => photosById.get(id) ?? []);

  if (ordered.length !== photos.length || ids.length !== photos.length) {
    return false;
  }

  const moved = ordered
    .map((photo, index) => ({ photo, position: index + 1 }))
    .filter(({ photo, position }) => photo.position !== position)
    .map(({ photo, position }) => ({ ...photo, position }));

  if (moved.length > 0) await savePhotoPositions(moved);

  return true;
}

const simultaneousDeletions = 5;

export async function deletePhotos(ids: string[]) {
  const queue = [...new Set(ids)];
  const failedIds: string[] = [];

  async function work() {
    for (let id = queue.shift(); id; id = queue.shift()) {
      try {
        await deletePhoto(id);
      } catch (error) {
        failedIds.push(id);
        console.error(
          "Unable to delete photo:",
          error instanceof Error
            ? `${error.name} / ${error.message}`
            : "unknown",
        );
      }
    }
  }

  await Promise.all(Array.from({ length: simultaneousDeletions }, work));

  return failedIds;
}

async function deletePhoto(id: string) {
  const photo = await findPhotoById(id);

  if (!photo) return;

  await Promise.all([deletePhotoFile(photo.storageKey), deleteUpload(id)]);

  if (!(await deletePhotoById(id)) && (await findPhotoById(id))) {
    throw new Error("The photo row was not deleted.");
  }
}

export async function getArchiveTags(): Promise<string[]> {
  return findPhotoTags();
}
