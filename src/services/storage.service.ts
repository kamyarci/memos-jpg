import "server-only";

import {
  CopyObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  NotFound,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import {
  getPrivateBucket,
  getPublicBucket,
  getR2Client,
} from "@/lib/storage/r2";

const uploadUrlSeconds = 5 * 60;
const previewUrlSeconds = 10 * 60;

const uploadKey = (id: string) => `uploads/${id}`;
export const photoKey = (id: string) => `photos/${id}.webp`;

export function createUploadUrl(
  id: string,
  contentType: string,
  contentLength: number,
) {
  return getSignedUrl(
    getR2Client(),
    new PutObjectCommand({
      Bucket: getPrivateBucket(),
      Key: uploadKey(id),
      ContentType: contentType,
      ContentLength: contentLength,
    }),
    {
      expiresIn: uploadUrlSeconds,
      signableHeaders: new Set(["host", "content-type", "content-length"]),
    },
  );
}

export async function getUploadSize(id: string) {
  try {
    const { ContentLength } = await getR2Client().send(
      new HeadObjectCommand({ Bucket: getPrivateBucket(), Key: uploadKey(id) }),
    );

    return ContentLength ?? 0;
  } catch (error) {
    if (error instanceof NotFound) return null;

    throw error;
  }
}

export async function readUpload(id: string) {
  const { Body } = await getR2Client().send(
    new GetObjectCommand({ Bucket: getPrivateBucket(), Key: uploadKey(id) }),
  );

  if (!Body) {
    throw new Error("Upload has no content.");
  }

  return Body.transformToByteArray();
}

export async function deleteUpload(id: string) {
  await getR2Client().send(
    new DeleteObjectCommand({ Bucket: getPrivateBucket(), Key: uploadKey(id) }),
  );
}

export async function savePhotoFile(storageKey: string, data: Buffer) {
  await getR2Client().send(
    new PutObjectCommand({
      Bucket: getPrivateBucket(),
      Key: storageKey,
      Body: data,
      ContentType: "image/webp",
    }),
  );
}

export async function deletePhotoFile(storageKey: string) {
  await getR2Client().send(
    new DeleteObjectCommand({ Bucket: getPrivateBucket(), Key: storageKey }),
  );
}

export function createPreviewUrl(storageKey: string) {
  return getSignedUrl(
    getR2Client(),
    new GetObjectCommand({ Bucket: getPrivateBucket(), Key: storageKey }),
    { expiresIn: previewUrlSeconds },
  );
}

export function createPublicUrl(storageKey: string) {
  return new URL(storageKey, process.env.NEXT_PUBLIC_PHOTOS_URL).href;
}

export async function copyPhotoToPublic(storageKey: string) {
  await getR2Client().send(
    new CopyObjectCommand({
      Bucket: getPublicBucket(),
      Key: storageKey,
      CopySource: `${getPrivateBucket()}/${storageKey}`,
    }),
  );
}

export async function removePhotoFromPublic(storageKey: string) {
  await getR2Client().send(
    new DeleteObjectCommand({ Bucket: getPublicBucket(), Key: storageKey }),
  );
}
