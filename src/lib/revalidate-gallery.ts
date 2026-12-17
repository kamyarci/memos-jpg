import "server-only";

import { revalidatePath } from "next/cache";

export function revalidateGallery() {
  revalidatePath("/");
  revalidatePath("/archive");
  revalidatePath("/api/gallery/[roll]", "layout");
}
