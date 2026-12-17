export const acceptedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const maxUploadBytes = 40 * 1024 * 1024;
export const simultaneousUploads = 2;
