import "server-only";

import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  NotFound,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { unstable_cache } from "next/cache";

import { describeError } from "@/lib/describe-error";
import { requireEnv } from "@/lib/env";
import {
  getPrivateBucket,
  getPublicBucket,
  getR2Client,
} from "@/lib/storage/r2";

const uploadUrlSeconds = 5 * 60;
const photoCacheControl = `public, max-age=${30 * 24 * 60 * 60}, immutable`;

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
      Bucket: getPublicBucket(),
      Key: storageKey,
      Body: data,
      ContentType: "image/webp",
      CacheControl: photoCacheControl,
    }),
  );
}

export async function deletePhotoFile(storageKey: string) {
  await getR2Client().send(
    new DeleteObjectCommand({ Bucket: getPublicBucket(), Key: storageKey }),
  );
}

export function createPublicUrl(storageKey: string) {
  return new URL(storageKey, requireEnv("NEXT_PUBLIC_PHOTOS_URL")).href;
}

async function getBucketBytes(bucket: string) {
  let bytes = 0;
  let token: string | undefined;

  do {
    const page = await getR2Client().send(
      new ListObjectsV2Command({ Bucket: bucket, ContinuationToken: token }),
    );

    for (const { Size = 0 } of page.Contents ?? []) bytes += Size;

    token = page.NextContinuationToken;
  } while (token);

  return bytes;
}

export const storageTag = "storage";

export async function measureStorage() {
  const [uploads, photos] = await Promise.all([
    getBucketBytes(getPrivateBucket()),
    getBucketBytes(getPublicBucket()),
  ]);

  return uploads + photos;
}

const getCachedStorage = unstable_cache(measureStorage, ["storage-bytes"], {
  tags: [storageTag],
  revalidate: 5 * 60,
});

export async function getStorageBytes() {
  try {
    return await getCachedStorage();
  } catch (error) {
    console.error("Unable to measure storage:", describeError(error));

    return null;
  }
}
