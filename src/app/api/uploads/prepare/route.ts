import { prepareUploadSchema } from "@/schemas/upload.schema";
import { verifyAdmin } from "@/services/auth.service";
import { prepareUpload } from "@/services/upload.service";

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
    console.error(
      "Unable to prepare upload:",
      error instanceof Error ? error.name : "unknown",
    );

    return Response.json(
      { error: "Unable to start the upload." },
      { status: 500 },
    );
  }
}
