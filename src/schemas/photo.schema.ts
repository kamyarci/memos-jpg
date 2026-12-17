import { z } from "zod";

import { photosPerDeletion } from "@/data/deletion-rules";
import { months } from "@/data/months";
import {
  maxTakenYear,
  minTakenYear,
  photoTextLimits,
} from "@/data/photo-rules";
import { maxTagLength, maxTags, normalizeTag } from "@/data/tag-rules";

const emptyToNull = (value: unknown) =>
  value === undefined || (typeof value === "string" && !value.trim())
    ? null
    : value;

const optionalText = (max: number) =>
  z.preprocess(emptyToNull, z.string().trim().max(max).nullable());

const optionalInteger = (min: number, max: number) =>
  z.preprocess(
    emptyToNull,
    z.union([z.null(), z.coerce.number().int().min(min).max(max)]),
  );

export const photoIdSchema = z.uuid();

export const photoIdsSchema = z
  .array(photoIdSchema)
  .min(1, "Select a photograph.")
  .max(
    photosPerDeletion,
    `Delete up to ${photosPerDeletion} photographs at a time.`,
  );

export const photoOrderSchema = z.array(photoIdSchema).min(1).max(20_000);

const photoTagsSchema = z.preprocess(
  (value) => {
    if (value === undefined || value === null) return [];

    if (typeof value === "string") {
      return value
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);
    }

    return value;
  },
  z
    .array(
      z
        .string()
        .transform(normalizeTag)
        .pipe(
          z
            .string()
            .min(1)
            .max(maxTagLength, `Use up to ${maxTagLength} characters per tag.`),
        ),
    )
    .max(maxTags, `Use up to ${maxTags} tags.`)
    .transform((tags) => [...new Set(tags)]),
);

export const photoDetailsSchema = z
  .object({
    alt: z.string().trim().max(photoTextLimits.alt).default(""),
    description: optionalText(photoTextLimits.description),
    camera: optionalText(photoTextLimits.camera),
    film: optionalText(photoTextLimits.film),
    location: optionalText(photoTextLimits.location),
    takenYear: optionalInteger(minTakenYear, maxTakenYear),
    takenMonth: optionalInteger(1, months.length),
    tags: photoTagsSchema,
  })
  .refine(
    ({ takenYear, takenMonth }) => takenMonth === null || takenYear !== null,
    { path: ["takenYear"], message: "Add a year to keep the month." },
  );
