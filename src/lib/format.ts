export const formatNumber = (value: number) => String(value).padStart(2, "0");

export function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }

  return `${Number((bytes / (1024 * 1024)).toFixed(1))} MB`;
}

export function formatStorage(bytes: number) {
  const gigabytes = bytes / 1000 ** 3;

  return gigabytes < 1
    ? `${Number((bytes / 1000 ** 2).toFixed(2))} MB`
    : `${Number(gigabytes.toFixed(2))} GB`;
}
