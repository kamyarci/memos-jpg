import "server-only";

import { S3Client } from "@aws-sdk/client-s3";

import { requireEnv } from "@/lib/env";

let client: S3Client | undefined;

export function getR2Client() {
  client ??= new S3Client({
    region: "auto",
    endpoint:
      process.env.R2_ENDPOINT ??
      `https://${requireEnv("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: requireEnv("R2_ACCESS_KEY_ID"),
      secretAccessKey: requireEnv("R2_SECRET_ACCESS_KEY"),
    },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
    maxAttempts: 2,
    requestHandler: {
      connectionTimeout: 5_000,
      requestTimeout: 15_000,
      socketTimeout: 15_000,
      throwOnRequestTimeout: true,
    },
  });

  return client;
}

export function getPrivateBucket() {
  return requireEnv("R2_UPLOADS_BUCKET");
}

export function getPublicBucket() {
  return requireEnv("R2_PHOTOS_BUCKET");
}
