import { z } from "zod";

export const patientLookupSchema = z.object({
  query: z
    .string()
    .min(3, "Please enter a valid ABHA Number, ABHA Address, or registered phone number."),
});

export const createConsentRequestSchema = z.object({
  patientAbha: z.string().min(5, "Patient ABHA identifier is required."),
  purpose: z.enum(["CAREMGT", "BTG", "PUBHLTH", "HPAYMT"]).default("CAREMGT"),
  hiTypes: z.array(z.string()).min(1, "Select at least one health information type."),
  dateRangeFrom: z.string().min(4, "Start date is required."),
  dateRangeTo: z.string().min(4, "End date is required."),
  expiryDays: z.coerce.number().min(1).max(180).default(30),
});

export const breakGlassSchema = z.object({
  patientAbha: z.string().min(5, "Patient ABHA identifier is required."),
  reason: z
    .string()
    .min(15, "Mandatory clinical justification must be at least 15 characters (e.g. trauma, unconsciousness)."),
});

export const prescriptionItemSchema = z.object({
  name: z.string().min(2, "Medication name is required."),
  dosage: z.string().min(1, "Dosage is required (e.g. 500mg, 1 tablet)."),
  frequency: z.string().min(1, "Frequency is required (e.g. Once daily, Twice daily)."),
  duration: z.string().min(1, "Duration is required (e.g. 5 days, 1 month)."),
  instructions: z.string().optional(),
});

export const createEncounterSchema = z.object({
  patientAbha: z.string().min(5, "Patient ABHA is required."),
  diagnosis: z.string().min(3, "Diagnosis / clinical assessment is required."),
  chiefComplaints: z.string().min(3, "Chief complaints are required."),
  clinicalNotes: z.string().optional(),
  vitals: z.object({
    systolic: z.coerce.number().min(50).max(250).optional(),
    diastolic: z.coerce.number().min(30).max(150).optional(),
    heartRate: z.coerce.number().min(30).max(220).optional(),
    temperature: z.coerce.number().min(90).max(110).optional(),
  }),
  prescriptions: z.array(prescriptionItemSchema).optional(),
  labTestsOrdered: z.string().optional(),
});

export type PatientLookupInput = z.infer<typeof patientLookupSchema>;
export type CreateConsentRequestInput = z.infer<typeof createConsentRequestSchema>;
export type BreakGlassInput = z.infer<typeof breakGlassSchema>;
export type CreateEncounterInput = z.infer<typeof createEncounterSchema>;
