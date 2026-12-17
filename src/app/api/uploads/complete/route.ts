import { revalidateTag } from "next/cache";

import { revalidateGallery } from "@/lib/revalidate-gallery";
import { completeUploadSchema } from "@/schemas/upload.schema";
import { verifyAdmin } from "@/services/auth.service";
import { storageTag } from "@/services/storage.service";
import { completeUpload, UploadRejectedError } from "@/services/upload.service";

export const maxDuration = 60;

export async function POST(request: Request) {
  if (!(await verifyAdmin())) {
    return Response.json({ error: "Please sign in again." }, { status: 401 });
  }

  const input = completeUploadSchema.safeParse(
    await request.json().catch(() => null),
  );

  if (!input.success) {
    return Response.json(
      { error: input.error.issues[0].message },
      { status: 400 },
    );
  }

  try {
    const { sizeBytes, width, height } = await completeUpload(
      input.data.id,
      input.data.details,
    );

    revalidateGallery();
    revalidateTag(storageTag, { expire: 0 });

    return Response.json({ sizeBytes, width, height });
  } catch (error) {
    if (error instanceof UploadRejectedError) {
      return Response.json({ error: error.message }, { status: 422 });
    }

    console.error("Unable to complete upload:", describeError(error));

    return Response.json(
      { error: "Unable to save the photograph. Try again." },
      { status: 500 },
    );
  }
}

function describeError(error: unknown) {
  if (!(error instanceof Error)) return "unknown";

  const cause = error.cause as { code?: string } | undefined;

  return [error.name, error.message, cause?.code].filter(Boolean).join(" / ");
}
