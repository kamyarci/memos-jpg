import { photosPerDeletion } from "@/data/deletion-rules";

interface DeletionResult {
  error?: string;
  failedIds: string[];
}

export async function deleteInBatches(
  ids: string[],
  deleteBatch: (ids: string[]) => Promise<DeletionResult>,
): Promise<DeletionResult> {
  const failedIds: string[] = [];

  for (let start = 0; start < ids.length; start += photosPerDeletion) {
    const batch = ids.slice(start, start + photosPerDeletion);
    const result = await deleteBatch(batch).catch(() => ({
      error: "Connection lost. Try again.",
      failedIds: batch,
    }));

    failedIds.push(...result.failedIds);

    if (result.error) {
      return {
        error: result.error,
        failedIds: [...failedIds, ...ids.slice(start + photosPerDeletion)],
      };
    }
  }

  return { failedIds };
}
