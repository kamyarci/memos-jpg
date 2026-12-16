export interface UploadedPhoto {
  sizeBytes: number;
  width: number;
  height: number;
}

export class UploadError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => {
    throw new UploadError("Connection lost. Try again.");
  });

  const data = await response.json().catch(() => null);

  if (!response.ok || !data) {
    throw new UploadError(
      data?.error ?? "Something went wrong. Try again.",
      response.status,
    );
  }

  return data;
}

function putFile(
  url: string,
  file: File,
  onProgress: (progress: number) => void,
) {
  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();

    request.open("PUT", url);
    request.setRequestHeader("Content-Type", file.type);

    request.upload.onprogress = ({ loaded, total }) => {
      if (total) onProgress(loaded / total);
    };

    request.onload = () => {
      if (request.status >= 200 && request.status < 300) resolve();
      else reject(new UploadError("The storage refused the file. Try again."));
    };

    request.onerror = () =>
      reject(new UploadError("Unable to send the file. Try again."));

    request.send(file);
  });
}

export async function sendFile(
  file: File,
  onProgress: (progress: number) => void,
) {
  const { id, url } = await postJson<{ id: string; url: string }>(
    "/api/uploads/prepare",
    { type: file.type, size: file.size },
  );

  await putFile(url, file, onProgress);

  return id;
}

export function completeUpload(id: string, details: Record<string, string>) {
  return postJson<UploadedPhoto>("/api/uploads/complete", { id, details });
}
