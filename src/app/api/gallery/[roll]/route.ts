import { describeError } from "@/lib/describe-error";
import { rollSchema } from "@/schemas/gallery.schema";
import { getPublicPhotoPage } from "@/services/photo.service";

export const revalidate = 3600;

export function generateStaticParams() {
  return [];
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/gallery/[roll]">,
) {
  const roll = rollSchema.safeParse((await params).roll);

  if (!roll.success) {
    return Response.json({ error: "Invalid roll number." }, { status: 404 });
  }

  try {
    return Response.json(await getPublicPhotoPage(roll.data));
  } catch (error) {
    console.error("Unable to load gallery roll:", describeError(error));

    throw error;
  }
}
