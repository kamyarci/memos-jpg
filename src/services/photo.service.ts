import "server-only";

import { photographsPerRoll } from "@/data/gallery-pagination";
import { describeError } from "@/lib/describe-error";
import { formatNumber } from "@/lib/format";
import {
  deletePhotoById,
  findPhotoById,
  findPhotos,
  findPhotoTags,
  savePhotoOrder,
  updatePhotoById,
  findPhotoPage,
} from "@/repositories/photo.repository";
import {
  createPublicUrl,
  deletePhotoFile,
  deleteUpload,
} from "@/services/storage.service";
import type { GalleryRoll } from "@/types/gallery";
import type {
  AdminPhoto,
  StoredPhoto,
  Photo,
  PhotoDetails,
} from "@/types/photo";

export async function getAdminPhotos(): Promise<AdminPhoto[]> {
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

function toPublicPhoto(photo: StoredPhoto, index: number): Photo {
  const id = formatNumber(index + 1);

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

export async function getPublicPhotoPage(roll = 1): Promise<GalleryRoll> {
  const offset = (roll - 1) * photographsPerRoll;

  const { photos, total } = await findPhotoPage(offset, photographsPerRoll);

  return {
    photos: photos.map((photo, index) => toPublicPhoto(photo, offset + index)),
    total,
  };
}

export async function updatePhotoDetails(id: string, details: PhotoDetails) {
  return updatePhotoById(id, details);
}

export async function reorderPhotos(ids: string[]) {
  return savePhotoOrder(ids);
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
        console.error("Unable to delete photo:", describeError(error));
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

export async function getPhotoTags(): Promise<string[]> {
  return findPhotoTags();
}
