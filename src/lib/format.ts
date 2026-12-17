export function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  if (bytes < 1024 ** 3) {
    return `${Number((bytes / 1024 ** 2).toFixed(1))} MB`;
  }

  return `${Number((bytes / 1024 ** 3).toFixed(2))} GB`;
}
