import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  NEXT_PUBLIC_APP_NAME: z
    .string()
    .default("Taiwan Submarine Cable Intelligence Dashboard"),
  NEXT_PUBLIC_MAP_DEFAULT_LAT: z.coerce.number().default(23.7),
  NEXT_PUBLIC_MAP_DEFAULT_LNG: z.coerce.number().default(121),
  NEXT_PUBLIC_MAP_DEFAULT_ZOOM: z.coerce.number().default(6),
  MOCK_DATA_ENABLED: z
    .union([z.literal("true"), z.literal("false")])
    .transform((value) => value === "true")
    .default("true")
});

export const env = envSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_MAP_DEFAULT_LAT: process.env.NEXT_PUBLIC_MAP_DEFAULT_LAT,
  NEXT_PUBLIC_MAP_DEFAULT_LNG: process.env.NEXT_PUBLIC_MAP_DEFAULT_LNG,
  NEXT_PUBLIC_MAP_DEFAULT_ZOOM: process.env.NEXT_PUBLIC_MAP_DEFAULT_ZOOM,
  MOCK_DATA_ENABLED: process.env.MOCK_DATA_ENABLED
});
