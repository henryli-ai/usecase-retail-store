import { z } from "zod";
import {
  cableStatuses,
  companyRoles,
  incidentStatuses,
  incidentTypes,
  listedStatuses,
  severities,
  sourceEntityTypes
} from "@/types/domain";

const optionalBool = z
  .union([z.literal("true"), z.literal("false")])
  .transform((value) => value === "true")
  .optional();

export const cableListQuerySchema = z.object({
  taiwanRelated: optionalBool,
  status: z.enum(cableStatuses).optional(),
  company: z.string().min(1).optional(),
  q: z.string().trim().min(1).optional()
});

export const companyListQuerySchema = z.object({
  listedStatus: z.enum(listedStatuses).optional(),
  exchange: z.string().trim().min(1).optional(),
  role: z.enum(companyRoles).optional(),
  cable: z.string().trim().min(1).optional(),
  region: z.string().trim().min(1).optional(),
  q: z.string().trim().min(1).optional()
});

export const incidentListQuerySchema = z.object({
  status: z.enum(incidentStatuses).optional(),
  severity: z.enum(severities).optional(),
  cable: z.string().trim().min(1).optional(),
  incidentType: z.enum(incidentTypes).optional()
});

export const sourceListQuerySchema = z.object({
  entityType: z.enum(sourceEntityTypes).optional(),
  entityId: z.string().trim().min(1).optional()
});
