"use server";

import { refresh, revalidatePath } from "next/cache";

import { photoIdsSchema, photoOrderSchema } from "@/schemas/photo.schema";
import { verifyAdmin } from "@/services/auth.service";
import {
  deletePhotos,
  reorderPhotos,
  setPhotosPublished,
} from "@/services/photo.service";

export type PhotosActionResult = {
  error?: string;
  failedIds: string[];
};

export async function deletePhotosAction(photoIds: string[]) {
  return changePhotos(photoIds, deletePhotos);
}

export async function publishPhotosAction(photoIds: string[]) {
  return changePhotos(photoIds, (ids) => setPhotosPublished(ids, true));
}

export async function unpublishPhotosAction(photoIds: string[]) {
  return changePhotos(photoIds, (ids) => setPhotosPublished(ids, false));
}

export async function reorderPhotosAction(
  photoIds: string[],
): Promise<{ error?: string }> {
  if (!(await verifyAdmin())) {
    return { error: "Please sign in again." };
  }

  const ids = photoOrderSchema.safeParse(photoIds);

  if (!ids.success) {
    return { error: "Invalid order." };
  }

  try {
    if (!(await reorderPhotos(ids.data))) {
      return { error: "The archive changed. Reload the page." };
    }
  } catch (error) {
    console.error(
      "Unable to reorder photos:",
      error instanceof Error ? `${error.name} / ${error.message}` : "unknown",
    );

    return { error: "Order not saved. Try again." };
  }

  revalidatePath("/");
  refresh();

  return {};
}

async function changePhotos(
  photoIds: string[],
  change: (ids: string[]) => Promise<string[]>,
): Promise<PhotosActionResult> {
  if (!(await verifyAdmin())) {
    return { error: "Please sign in again.", failedIds: photoIds };
  }

  const ids = photoIdsSchema.safeParse(photoIds);

  if (!ids.success) {
    return { error: ids.error.issues[0].message, failedIds: photoIds };
  }

  const failedIds = await change(ids.data);

  if (failedIds.length < ids.data.length) {
    revalidatePath("/");
    refresh();
  }

  return { failedIds };
}
