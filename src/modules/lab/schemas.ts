import { z } from "zod";

export const labResultItemSchema = z.object({
  parameter: z.string().min(1, "Parameter name required"),
  value: z.string().min(1, "Value required"),
  unit: z.string().default(""),
  referenceRange: z.string().default(""),
  isAbnormal: z.boolean().default(false),
  interpretation: z.enum(["Normal", "High", "Low", "Critical"]).default("Normal"),
});

export const submitLabReportSchema = z.object({
  labOrderId: z.string().min(1, "Lab Order ID required"),
  results: z.array(labResultItemSchema).min(1, "At least one test result parameter required"),
  technicianNotes: z.string().optional(),
  pdfReportUrl: z.string().optional(),
});
