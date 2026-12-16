import { PhotoUploader } from "@/components/admin/photos/PhotoUploader";
import { requireAdmin } from "@/services/auth.service";

export default async function NewPhotosPage() {
  await requireAdmin();

  return <PhotoUploader />;
}
