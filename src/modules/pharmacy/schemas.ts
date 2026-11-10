import { z } from "zod";

export const verifyPrescriptionSchema = z.object({
  query: z.string().min(3, "Please enter a valid prescription code (e.g. RX-2026-98124) or ABHA number."),
});

export const dispenseMedicationSchema = z.object({
  prescriptionId: z.string().min(1, "Prescription ID is required."),
  batchNumber: z.string().min(3, "Valid batch number is required (e.g. BATCH-2026-A12)."),
  expiryDate: z.string().min(4, "Expiry date is required."),
  status: z.enum(["DISPENSED", "PARTIALLY_DISPENSED"]),
  items: z.array(
    z.object({
      medicationName: z.string().min(1),
      dosage: z.string(),
      quantityDispensed: z.number().min(1, "Quantity must be at least 1"),
      notes: z.string().optional(),
    })
  ).min(1, "At least one item must be dispensed."),
  pharmacistNotes: z.string().optional(),
});
