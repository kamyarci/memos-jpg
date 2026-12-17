import { describeError } from "@/lib/describe-error";
import { prepareUploadSchema } from "@/schemas/upload.schema";
import { verifyAdmin } from "@/services/auth.service";
import { prepareUpload, UploadRejectedError } from "@/services/upload.service";

export const maxDuration = 60;

export async function POST(request: Request) {
  if (!(await verifyAdmin())) {
    return Response.json({ error: "Please sign in again." }, { status: 401 });
  }

  const input = prepareUploadSchema.safeParse(
    await request.json().catch(() => null),
  );

  if (!input.success) {
    return Response.json(
      { error: input.error.issues[0].message },
      { status: 400 },
    );
  }

  try {
    return Response.json(await prepareUpload(input.data.type, input.data.size));
  } catch (error) {
    if (error instanceof UploadRejectedError) {
      return Response.json({ error: error.message }, { status: 422 });
    }

    console.error("Unable to prepare upload:", describeError(error));

    return Response.json(
      { error: "Unable to start the upload." },
      { status: 500 },
    );
  }
}
