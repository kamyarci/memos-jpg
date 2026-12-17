import { PhotoUploader } from "@/components/admin/photos/PhotoUploader";
import { requireAdmin } from "@/services/auth.service";
import { getArchiveTags } from "@/services/photo.service";

export default async function NewPhotosPage() {
  await requireAdmin();

  const tags = await getArchiveTags();

  return <PhotoUploader tagSuggestions={tags} />;
}
