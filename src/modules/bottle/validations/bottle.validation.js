
import { z } from "zod";

export const createBottleSchema = z.object({
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message cannot exceed 2000 characters"),

  category: z.enum([
    "love",
    "pain",
    "loneliness",
    "friendship",
    "regret",
    "hope",
    "life-story",
    "other",
  ]),

  mood: z
    .string()
    .trim()
    .max(50, "Mood cannot exceed 50 characters")
    .optional()
    .nullable(),
}).strict();

export const createBottleReplySchema = z.object({
  message: z
    .string()
    .trim()
    .min(2, "Reply must be at least 2 characters")
    .max(1000, "Reply cannot exceed 1000 characters"),
}).strict();

export const bottleAccessSchema = z.object({
  secretKey: z
    .string()
    .trim()
    .regex(
      /^OCH(?:-[A-F0-9]{8}){8}$/i,
      "Invalid Secret Key format"
    ),
});
