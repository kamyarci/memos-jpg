import { acceptedImageTypes, maxUploadBytes } from "@/data/upload-rules";
import { formatBytes } from "@/lib/format";

export function getFileProblem(file: File) {
  if (!acceptedImageTypes.some((type) => type === file.type)) {
    return "not a JPEG, PNG or WebP image";
  }

  if (file.size === 0) return "empty file";

  if (file.size > maxUploadBytes) {
    return `larger than ${formatBytes(maxUploadBytes)}`;
  }

  return null;
}

export function getDetails(form: FormData, prefix: string) {
  const details: Record<string, string> = {};

  for (const [name, value] of form) {
    if (name.startsWith(prefix) && typeof value === "string") {
      details[name.slice(prefix.length)] = value;
    }
  }

  return details;
}
