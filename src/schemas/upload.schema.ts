import { z } from "zod";

import { acceptedImageTypes, maxUploadBytes } from "@/data/upload-rules";
import { photoDetailsSchema } from "@/schemas/photo.schema";

export const prepareUploadSchema = z.object({
  type: z.enum(acceptedImageTypes, "Use a JPEG, PNG or WebP image."),
  size: z
    .number()
    .int()
    .positive("The file is empty.")
    .max(maxUploadBytes, "The file is too large."),
});

export const completeUploadSchema = z.object({
  id: z.uuid(),
  details: photoDetailsSchema,
});
