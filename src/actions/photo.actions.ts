"use server";

import { refresh } from "next/cache";

import { photoIdSchema } from "@/schemas/photo.schema";
import { verifyAdmin } from "@/services/auth.service";
import { deletePhoto } from "@/services/photo.service";

export type DeletePhotoResult = {
  error?: string;
};

export async function deletePhotoAction(
  photoId: string,
): Promise<DeletePhotoResult> {
  if (!(await verifyAdmin())) {
    return { error: "Please sign in again." };
  }

  const id = photoIdSchema.safeParse(photoId);

  if (!id.success) {
    return { error: "Invalid photograph." };
  }

  try {
    await deletePhoto(id.data);
  } catch (error) {
    console.error(
      "Unable to delete photo:",
      error instanceof Error ? `${error.name} / ${error.message}` : "unknown",
    );

    return { error: "Not deleted. Try again." };
  }

  refresh();

  return {};
}
