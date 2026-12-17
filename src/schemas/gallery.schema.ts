import { z } from "zod";

export const rollSchema = z
  .string()
  .regex(/^[1-9]\d{0,2}$/)
  .transform(Number);
