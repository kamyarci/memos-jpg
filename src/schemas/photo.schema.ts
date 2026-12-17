import { z } from "zod";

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
  .max(100, "Select up to 100 photographs at a time.");

export const photoOrderSchema = z.array(photoIdSchema).min(1).max(1000);

export const photoTagsSchema = z.preprocess(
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
        .transform((tag) => tag.trim().toLowerCase().replace(/\s+/g, " "))
        .pipe(z.string().min(1).max(40, "Use up to 40 characters per tag.")),
    )
    .max(12, "Use up to 12 tags.")
    .transform((tags) => [...new Set(tags)]),
);

export const photoDetailsSchema = z
  .object({
    alt: z.string().trim().max(300).default(""),
    description: optionalText(2000),
    camera: optionalText(120),
    film: optionalText(120),
    location: optionalText(200),
    takenYear: optionalInteger(1826, 2100),
    takenMonth: optionalInteger(1, 12),
    tags: photoTagsSchema,
  })
  .refine(
    ({ takenYear, takenMonth }) => takenMonth === null || takenYear !== null,
    { path: ["takenYear"], message: "Add a year to keep the month." },
  );
