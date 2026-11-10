"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { logAuditEvent } from "@/lib/security/audit";
import { encryptData } from "@/lib/security/crypto";
import {
  buildPatientResource,
  buildPractitionerResource,
  buildOrganizationResource,
  buildMedicationDispenseResource,
  buildFhirBundle,
} from "@/lib/fhir/builders";
import { verifyPrescriptionSchema, dispenseMedicationSchema } from "./schemas";

/**
 * Pharmacist looks up e-Prescription by RX code or ABHA ID
 */
export async function lookupPrescriptionAction(queryInput: string) {
  const session = await getSession();
  if (!session || (session.role !== "PHARMACIST" && session.role !== "ADMIN")) {
    return { success: false, error: "Unauthorized: Pharmacist credentials required." };
  }

  const parsed = verifyPrescriptionSchema.safeParse({ query: queryInput });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const query = parsed.data.query.trim();

  // Find prescription
  const prescription = await prisma.prescription.findFirst({
    where: {
      OR: [
        { prescriptionCode: query },
        { patient: { abhaNumber: query } },
        { patient: { abhaAddress: query } },
      ],
    },
    include: {
      patient: { include: { user: true } },
      doctor: { include: { user: true, institution: true } },
      dispenses: {
        include: { pharmacy: true },
        orderBy: { dispensedAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!prescription) {
    return { success: false, error: "No prescription found matching the query." };
  }

  // Parse medications
  let medications = [];
  try {
    medications = JSON.parse(prescription.medicationsJson);
  } catch {
    medications = [{ name: prescription.medicationsJson, dosage: "1 Tab", frequency: "Daily", duration: "30 Days" }];
  }

  // Audit search
  await logAuditEvent({
    actorId: session.id,
    actorRole: session.role,
    action: "E_PRESCRIPTION_LOOKUP",
    resourceType: "Prescription",
    resourceId: prescription.id,
    details: { prescriptionCode: prescription.prescriptionCode, patientAbha: prescription.patient.abhaNumber },
  });

  return {
    success: true,
    prescription: {
      id: prescription.id,
      prescriptionCode: prescription.prescriptionCode,
      createdAt: prescription.createdAt,
      diagnosis: prescription.diagnosis,
      instructions: prescription.instructions,
      isDispensed: prescription.isDispensed,
      medications,
      patient: {
        id: prescription.patient.id,
        name: prescription.patient.user.name,
        abhaNumber: prescription.patient.abhaNumber,
        gender: prescription.patient.gender,
        yearOfBirth: new Date(prescription.patient.dateOfBirth).getFullYear(),
        district: prescription.patient.district,
        state: prescription.patient.state,
      },
      doctor: {
        name: prescription.doctor.user.name,
        hprId: prescription.doctor.hprId,
        specialty: prescription.doctor.specialty,
        medicalCouncil: prescription.doctor.medicalCouncil,
        institutionName: prescription.doctor.institution?.name || "General Hospital",
      },
      dispenses: prescription.dispenses.map((d) => ({
        id: d.id,
        batchNumber: d.batchNumber,
        status: d.status,
        dispensedBy: d.dispensedBy,
        pharmacyName: d.pharmacy.name,
        dispensedAt: d.dispensedAt,
        notes: d.notes,
      })),
    },
  };
}

/**
 * Pharmacist dispenses medications and records a FHIR MedicationDispense event
 */
export async function dispenseMedicationAction(formData: unknown) {
  const session = await getSession();
  if (!session || (session.role !== "PHARMACIST" && session.role !== "ADMIN")) {
    return { success: false, error: "Unauthorized: Pharmacist credentials required." };
  }

  const parsed = dispenseMedicationSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const { prescriptionId, batchNumber, status, items, pharmacistNotes, expiryDate } = parsed.data;

  const prescription = await prisma.prescription.findUnique({
    where: { id: prescriptionId },
    include: {
      patient: { include: { user: true } },
      doctor: { include: { user: true, institution: true } },
    },
  });

  if (!prescription) {
    return { success: false, error: "Prescription not found." };
  }

  if (prescription.isDispensed) {
    return { success: false, error: "This e-prescription has already been fully dispensed." };
  }

  // Find pharmacy institution
  let pharmacy = await prisma.institution.findFirst({
    where: { type: "PHARMACY" },
  });

  if (!pharmacy) {
    pharmacy = await prisma.institution.create({
      data: {
        hfrId: "HFR-PHARM-2026-001",
        name: "Apollo Pharmacy & Healthcare Services",
        type: "PHARMACY",
        district: "Patiala",
        state: "Punjab",
        contactEmail: "apollo.pharma@abdm.in",
        contactPhone: "+91 175 220 8899",
      },
    });
  }

  // Create Dispense record
  const dispense = await prisma.dispense.create({
    data: {
      prescriptionId: prescription.id,
      patientId: prescription.patientId,
      pharmacyId: pharmacy.id,
      dispensedBy: session.name,
      batchNumber,
      status,
      itemsDispensedJson: JSON.stringify(items),
      notes: pharmacistNotes ? `${pharmacistNotes} (Batch Expiry: ${expiryDate})` : `Batch Expiry: ${expiryDate}`,
    },
  });

  // If status is DISPENSED (full), mark prescription as dispensed
  if (status === "DISPENSED") {
    await prisma.prescription.update({
      where: { id: prescription.id },
      data: { isDispensed: true },
    });
  }

  // Build FHIR R4 MedicationDispense bundle
  const dispenseBundle = buildFhirBundle({
    bundleId: `bundle-disp-${Date.now()}`,
    resources: [
      buildPatientResource({
        id: prescription.patient.id,
        abhaNumber: prescription.patient.abhaNumber,
        abhaAddress: prescription.patient.abhaAddress,
        name: prescription.patient.user.name,
        gender: prescription.patient.gender,
        birthDate: prescription.patient.dateOfBirth.toISOString().split("T")[0],
      }),
      buildOrganizationResource({
        id: pharmacy.id,
        hfrId: pharmacy.hfrId,
        name: pharmacy.name,
        type: pharmacy.type,
      }),
      ...items.map((item, idx) =>
        buildMedicationDispenseResource({
          id: `disp-item-${idx + 1}-${Date.now()}`,
          prescriptionId: prescription.id,
          patientId: prescription.patient.id,
          medicationName: item.medicationName,
          batchNumber,
          status: status === "DISPENSED" ? "completed" : "in-progress",
          quantity: item.quantityDispensed,
        })
      ),
    ],
  });

  // Insert encrypted HealthRecord in patient timeline
  await prisma.healthRecord.create({
    data: {
      recordType: "Prescription",
      title: `Pharmacy Dispensation: ${items.map((i) => i.medicationName).join(", ")}`,
      recordDate: new Date(),
      encryptedFhirData: encryptData(JSON.stringify(dispenseBundle)),
      metadataJson: JSON.stringify({
        prescriptionCode: prescription.prescriptionCode,
        batchNumber,
        pharmacyName: pharmacy.name,
        dispensedBy: session.name,
        itemsCount: items.length,
      }),
      patientId: prescription.patientId,
      institutionId: pharmacy.id,
      careContextId: prescription.careContextId,
    },
  });

  // Log in append-only audit trail
  await logAuditEvent({
    actorId: session.id,
    actorRole: "PHARMACIST",
    action: "MEDICATION_DISPENSED",
    resourceType: "Dispense",
    resourceId: dispense.id,
    details: {
      prescriptionCode: prescription.prescriptionCode,
      patientAbha: prescription.patient.abhaNumber,
      batchNumber,
      status,
      itemsDispensed: items.length,
    },
  });

  // Notify patient
  await prisma.notification.create({
    data: {
      userId: prescription.patient.userId,
      title: "Medications Dispensed",
      message: `Your prescription (${prescription.prescriptionCode}) was dispensed by ${pharmacy.name}. Batch: ${batchNumber}.`,
      link: "/dashboard/patient/records",
      category: "RECORD",
    },
  });

  revalidatePath("/dashboard/pharmacy");
  revalidatePath("/dashboard/patient");
  revalidatePath("/dashboard/patient/records");

  return { success: true, dispenseId: dispense.id };
}

/**
 * Fetch pharmacy metrics and recent dispenses
 */
export async function getPharmacyDashboardDataAction() {
  const [totalPrescriptions, pendingPrescriptions, dispensesToday, recentDispenses] = await Promise.all([
    prisma.prescription.count(),
    prisma.prescription.count({ where: { isDispensed: false } }),
    prisma.dispense.count({
      where: {
        dispensedAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    }),
    prisma.dispense.findMany({
      take: 6,
      orderBy: { dispensedAt: "desc" },
      include: {
        patient: { include: { user: true } },
        prescription: true,
      },
    }),
  ]);

  return {
    totalPrescriptions,
    pendingPrescriptions,
    dispensesToday,
    recentDispenses: recentDispenses.map((d) => ({
      id: d.id,
      prescriptionCode: d.prescription.prescriptionCode,
      patientName: d.patient.user.name,
      patientAbha: d.patient.abhaNumber,
      batchNumber: d.batchNumber,
      status: d.status,
      dispensedAt: d.dispensedAt,
    })),
  };
}
