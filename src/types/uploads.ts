export interface UploadedPhoto {
  sizeBytes: number;
  width: number;
  height: number;
}

export interface UploadEntry {
  key: string;
  file: File;
  previewUrl: string;
  status:
    "ready" | "waiting" | "sending" | "optimizing" | "uploaded" | "failed";
  progress: number;
  error?: string;
  uploadId?: string;
  result?: UploadedPhoto;
}
