"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { logAuditEvent } from "@/lib/security/audit";
import { encryptData, decryptData } from "@/lib/security/crypto";
import { assertPermission } from "@/lib/security/rbac";
import {
  buildPatientResource,
  buildPractitionerResource,
  buildOrganizationResource,
  buildObservationResource,
  buildMedicationRequestResource,
  buildFhirBundle,
} from "@/lib/fhir/builders";
import {
  patientLookupSchema,
  createConsentRequestSchema,
  breakGlassSchema,
  createEncounterSchema,
} from "./schemas";

/**
 * Doctor patient lookup by ABHA ID or Address with Privacy Gatekeeper
 */
export async function lookupPatientAction(queryInput: string) {
  const session = await getSession();
  if (!session || (session.role !== "DOCTOR" && session.role !== "ADMIN")) {
    return { success: false, error: "Unauthorized: Practitioner session required." };
  }

  const parsed = patientLookupSchema.safeParse({ query: queryInput });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const query = parsed.data.query.trim();

  // Find patient
  const patient = await prisma.patientProfile.findFirst({
    where: {
      OR: [
        { abhaNumber: query },
        { abhaAddress: query },
        { user: { phone: query } },
        { user: { email: query } },
      ],
    },
    include: {
      user: true,
      consentRequests: {
        where: {
          requesterId: session.practitionerProfileId,
          status: "GRANTED",
          artefact: {
            isRevoked: false,
            validUntil: { gt: new Date() },
          },
        },
        include: { artefact: true },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  if (!patient) {
    return { success: false, error: "No patient found with provided ABHA credentials." };
  }

  const activeConsent = patient.consentRequests[0] || null;
  const hasActiveConsent = !!activeConsent;

  // Log patient discovery in audit chain
  await logAuditEvent({
    actorId: session.id,
    actorRole: session.role,
    action: "PATIENT_DISCOVERY_LOOKUP",
    resourceType: "PatientProfile",
    resourceId: patient.id,
    details: { hasActiveConsent, abhaNumber: patient.abhaNumber },
  });

  return {
    success: true,
    patient: {
      id: patient.id,
      name: patient.user.name,
      abhaNumber: patient.abhaNumber,
      abhaAddress: patient.abhaAddress,
      gender: patient.gender,
      yearOfBirth: new Date(patient.dateOfBirth).getFullYear(),
      district: patient.district,
      state: patient.state,
      // Full details only if active consent exists
      fullDateOfBirth: hasActiveConsent ? patient.dateOfBirth : undefined,
      bloodGroup: hasActiveConsent ? patient.bloodGroup : undefined,
      phone: hasActiveConsent ? patient.user.phone : undefined,
      emergencyContact: hasActiveConsent ? patient.emergencyContact : undefined,
    },
    hasActiveConsent,
    activeConsentArtefact: activeConsent?.artefact
      ? {
          artefactId: activeConsent.artefact.artefactId,
          grantedHiTypes: activeConsent.artefact.grantedHiTypes,
          validUntil: activeConsent.artefact.validUntil,
        }
      : null,
  };
}

/**
 * Doctor raises an electronic ABDM Consent Request to the patient
 */
export async function raiseConsentRequestAction(formData: unknown) {
  const session = await getSession();
  if (!session || !session.practitionerProfileId) {
    return { success: false, error: "Unauthorized: Registered practitioner required." };
  }

  const parsed = createConsentRequestSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const data = parsed.data;

  const patient = await prisma.patientProfile.findFirst({
    where: {
      OR: [
        { abhaNumber: data.patientAbha },
        { abhaAddress: data.patientAbha },
      ],
    },
    include: { user: true },
  });

  if (!patient) {
    return { success: false, error: "Patient profile not found." };
  }

  const practitioner = await prisma.practitionerProfile.findUnique({
    where: { id: session.practitionerProfileId },
    include: { institution: true },
  });

  if (!practitioner || !practitioner.institutionId) {
    return { success: false, error: "Practitioner must be affiliated with an active healthcare institution." };
  }

  const requestId = `CR-2026-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
  const expiryDate = new Date(Date.now() + data.expiryDays * 24 * 60 * 60 * 1000);

  const consentRequest = await prisma.consentRequest.create({
    data: {
      requestId,
      purpose: data.purpose,
      status: "REQUESTED",
      hiTypes: data.hiTypes.join(","),
      dateRangeFrom: new Date(data.dateRangeFrom),
      dateRangeTo: new Date(data.dateRangeTo),
      expiryDate,
      patientId: patient.id,
      requesterId: practitioner.id,
      requesterInstId: practitioner.institutionId,
    },
  });

  // Notify patient
  await prisma.notification.create({
    data: {
      userId: patient.userId,
      title: "New ABDM Consent Request",
      message: `${session.name} has requested access to your health records (${data.hiTypes.join(", ")}).`,
      link: "/dashboard/patient/consents",
      category: "CONSENT",
    },
  });

  await logAuditEvent({
    actorId: session.id,
    actorRole: "DOCTOR",
    action: "CONSENT_REQUESTED",
    resourceType: "ConsentRequest",
    resourceId: consentRequest.id,
    details: {
      patientAbha: patient.abhaNumber,
      requestedTypes: data.hiTypes,
      purpose: data.purpose,
    },
  });

  revalidatePath("/dashboard/doctor");
  return { success: true, requestId: consentRequest.id };
}

/**
 * Poll or check live status of a consent request
 */
export async function checkConsentStatusAction(requestId: string) {
  const req = await prisma.consentRequest.findUnique({
    where: { id: requestId },
    include: { artefact: true },
  });

  if (!req) return { status: "NOT_FOUND" };

  return {
    status: req.status,
    isGranted: req.status === "GRANTED" && !req.artefact?.isRevoked,
    artefactId: req.artefact?.artefactId,
  };
}

/**
 * Emergency Break-Glass Override
 * Grants temporary emergency access (4 hours) with mandatory clinical justification
 */
export async function breakGlassAccessAction(formData: unknown) {
  const session = await getSession();
  if (!session || !session.practitionerProfileId) {
    return { success: false, error: "Unauthorized" };
  }

  const parsed = breakGlassSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const { patientAbha, reason } = parsed.data;

  const patient = await prisma.patientProfile.findFirst({
    where: {
      OR: [
        { abhaNumber: patientAbha },
        { abhaAddress: patientAbha },
      ],
    },
    include: { user: true },
  });

  if (!patient) {
    return { success: false, error: "Patient not found." };
  }

  const practitioner = await prisma.practitionerProfile.findUnique({
    where: { id: session.practitionerProfileId },
    include: { institution: true },
  });

  if (!practitioner || !practitioner.institutionId) {
    return { success: false, error: "Practitioner affiliation required." };
  }

  const requestId = `BTG-${Date.now().toString().slice(-6)}`;
  const artefactId = `ARTEFACT-BTG-${Date.now()}`;
  const validUntil = new Date(Date.now() + 4 * 60 * 60 * 1000); // 4-hour emergency window

  await prisma.$transaction([
    prisma.consentRequest.create({
      data: {
        requestId,
        purpose: "BTG",
        status: "GRANTED",
        hiTypes: "Prescription,DiagnosticReport,OPConsultation,DischargeSummary,ImmunizationRecord",
        dateRangeFrom: new Date("2020-01-01"),
        dateRangeTo: new Date(),
        expiryDate: validUntil,
        isBreakGlass: true,
        breakGlassReason: reason,
        patientId: patient.id,
        requesterId: practitioner.id,
        requesterInstId: practitioner.institutionId,
        artefact: {
          create: {
            artefactId,
            signature: `EMERGENCY_BREAK_GLASS_OVERRIDE_${session.id}_${Date.now()}`,
            grantedHiTypes: "Prescription,DiagnosticReport,OPConsultation,DischargeSummary,ImmunizationRecord",
            validUntil,
            isRevoked: false,
          },
        },
      },
    }),
    prisma.notification.create({
      data: {
        userId: patient.userId,
        title: "⚠️ Emergency Break-Glass Access Triggered",
        message: `${session.name} accessed your records under Emergency Break-Glass protocol. Clinical Reason: "${reason}".`,
        link: "/dashboard/patient/records",
        category: "SYSTEM",
      },
    }),
  ]);

  // Log high-priority audit event
  await logAuditEvent({
    actorId: session.id,
    actorRole: "DOCTOR",
    action: "BREAK_GLASS_OVERRIDE",
    resourceType: "PatientProfile",
    resourceId: patient.id,
    details: { reason, validUntil, artefactId },
  });

  revalidatePath("/dashboard/doctor");
  return { success: true, message: "Emergency break-glass access granted for 4 hours." };
}

/**
 * HARD RULE: Cross-Institutional Record Viewer under Active Consent
 * Rejects with 403 Forbidden if no valid, unexpired, unrevoked consent artefact exists.
 */
export async function getPatientRecordsUnderConsentAction(patientAbha: string) {
  const session = await getSession();
  if (!session || !session.practitionerProfileId) {
    return { success: false, error: "Unauthorized: Practitioner session required." };
  }

  const patient = await prisma.patientProfile.findFirst({
    where: {
      OR: [
        { abhaNumber: patientAbha },
        { abhaAddress: patientAbha },
      ],
    },
  });

  if (!patient) {
    return { success: false, error: "Patient not found." };
  }

  // Verify active unexpired unrevoked consent covering this doctor
  const validConsent = await prisma.consentRequest.findFirst({
    where: {
      patientId: patient.id,
      requesterId: session.practitionerProfileId,
      status: "GRANTED",
      artefact: {
        isRevoked: false,
        validUntil: { gt: new Date() },
      },
    },
    include: { artefact: true },
    orderBy: { createdAt: "desc" },
  });

  if (!validConsent || !validConsent.artefact) {
    await logAuditEvent({
      actorId: session.id,
      actorRole: "DOCTOR",
      action: "UNAUTHORIZED_RECORD_ACCESS_ATTEMPT",
      resourceType: "PatientProfile",
      resourceId: patient.id,
      details: { reason: "Missing or revoked consent artefact" },
    });
    return {
      success: false,
      error: "HARD RULE ENFORCEMENT: No valid, active, and unrevoked ABDM consent artefact exists for this patient.",
    };
  }

  const allowedTypes = validConsent.artefact.grantedHiTypes.split(",").map((t) => t.trim());

  // Fetch health records within allowed types and date range
  const records = await prisma.healthRecord.findMany({
    where: {
      patientId: patient.id,
      recordType: { in: allowedTypes },
      recordDate: {
        gte: validConsent.dateRangeFrom,
        lte: validConsent.dateRangeTo,
      },
    },
    include: {
      institution: true,
      practitioner: { include: { user: true } },
    },
    orderBy: { recordDate: "desc" },
  });

  // Decrypt each FHIR record on-demand
  const decryptedRecords = records.map((rec) => {
    let fhirBundle = null;
    try {
      fhirBundle = JSON.parse(decryptData(rec.encryptedFhirData));
    } catch (e) {
      console.error("Decryption error on record", rec.id);
    }

    return {
      id: rec.id,
      recordType: rec.recordType,
      title: rec.title,
      recordDate: rec.recordDate,
      institutionName: rec.institution.name,
      practitionerName: rec.practitioner?.user.name,
      fhirBundle,
    };
  });

  // Log compliant data exchange audit event with meaningful clinical metadata
  await logAuditEvent({
    actorId: session.id,
    actorRole: "DOCTOR",
    action: "RECORD_ACCESSED_UNDER_CONSENT",
    resourceType: "HealthRecord",
    resourceId: validConsent.artefact.artefactId,
    details: {
      consentArtefactId: validConsent.artefact.artefactId,
      recordsRetrieved: records.length,
      allowedTypes,
      doctorName: session.name,
      patientAbha: patient.abhaNumber,
    },
  });

  return { success: true, records: decryptedRecords, consentArtefactId: validConsent.artefact.artefactId };
}

/**
 * Clinical Encounter Creator: Documents diagnosis, vitals, e-prescription, and lab orders
 */
export async function createEncounterAction(formData: unknown) {
  const session = await getSession();
  if (!session || !session.practitionerProfileId) {
    return { success: false, error: "Unauthorized" };
  }

  const parsed = createEncounterSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const data = parsed.data;

  const patient = await prisma.patientProfile.findFirst({
    where: {
      OR: [
        { abhaNumber: data.patientAbha },
        { abhaAddress: data.patientAbha },
      ],
    },
    include: { user: true },
  });

  if (!patient) {
    return { success: false, error: "Patient not found." };
  }

  const doctor = await prisma.practitionerProfile.findUnique({
    where: { id: session.practitionerProfileId },
    include: { institution: true, user: true },
  });

  if (!doctor || !doctor.institutionId || !doctor.institution) {
    return { success: false, error: "Doctor institution affiliation required." };
  }

  const contextReference = `OPD-${Date.now().toString().slice(-6)}`;

  // Create CareContext
  const careContext = await prisma.careContext.create({
    data: {
      contextReference,
      displayDescription: `OPD Consultation: ${data.diagnosis}`,
      patientId: patient.id,
      institutionId: doctor.institutionId,
    },
  });

  // Build FHIR R4 Encounter Bundle
  const encounterBundle = buildFhirBundle({
    bundleId: `bundle-enc-${Date.now()}`,
    resources: [
      buildPatientResource({
        id: patient.id,
        abhaNumber: patient.abhaNumber,
        abhaAddress: patient.abhaAddress,
        name: patient.user.name,
        gender: patient.gender,
        birthDate: patient.dateOfBirth.toISOString().split("T")[0],
      }),
      buildPractitionerResource({
        id: doctor.id,
        hprId: doctor.hprId,
        name: doctor.user.name,
        qualification: doctor.qualification,
        councilRegistration: doctor.registrationNumber,
      }),
      buildOrganizationResource({
        id: doctor.institution.id,
        hfrId: doctor.institution.hfrId,
        name: doctor.institution.name,
        type: doctor.institution.type,
      }),
      buildObservationResource({
        id: `obs-enc-bp-${Date.now()}`,
        patientId: patient.id,
        code: "85354-9",
        display: "Blood Pressure",
        value: `${data.vitals.systolic || 120}/${data.vitals.diastolic || 80}`,
        unit: "mmHg",
        effectiveDateTime: new Date().toISOString(),
      }),
    ],
  });

  // Encrypt and create HealthRecord
  await prisma.healthRecord.create({
    data: {
      recordType: "OPConsultation",
      title: `Clinical Consultation: ${data.diagnosis}`,
      recordDate: new Date(),
      encryptedFhirData: encryptData(JSON.stringify(encounterBundle)),
      metadataJson: JSON.stringify({
        diagnosis: data.diagnosis,
        chiefComplaints: data.chiefComplaints,
        facility: doctor.institution.name,
      }),
      patientId: patient.id,
      institutionId: doctor.institutionId,
      careContextId: careContext.id,
      practitionerId: doctor.id,
    },
  });

  // Create Prescription if medications provided
  let prescriptionCode: string | null = null;
  if (data.prescriptions && data.prescriptions.length > 0) {
    prescriptionCode = `RX-${Date.now().toString().slice(-6)}`;
    await prisma.prescription.create({
      data: {
        prescriptionCode,
        diagnosis: data.diagnosis,
        medicationsJson: JSON.stringify(data.prescriptions),
        instructions: data.clinicalNotes,
        patientId: patient.id,
        doctorId: doctor.id,
        careContextId: careContext.id,
      },
    });

    // Also encrypt as FHIR Prescription bundle
    const rxBundle = buildFhirBundle({
      bundleId: `bundle-rx-${Date.now()}`,
      resources: data.prescriptions.map((p, i) =>
        buildMedicationRequestResource({
          id: `med-${i + 1}`,
          patientId: patient.id,
          practitionerId: doctor.id,
          medicationName: p.name,
          dosage: p.dosage,
          frequency: p.frequency,
          duration: p.duration,
          instructions: p.instructions,
        })
      ),
    });

    await prisma.healthRecord.create({
      data: {
        recordType: "Prescription",
        title: `Digital Prescription #${prescriptionCode}`,
        recordDate: new Date(),
        encryptedFhirData: encryptData(JSON.stringify(rxBundle)),
        metadataJson: JSON.stringify({
          prescriptionCode,
          medicationCount: data.prescriptions.length,
        }),
        patientId: patient.id,
        institutionId: doctor.institutionId,
        careContextId: careContext.id,
        practitionerId: doctor.id,
      },
    });
  }

  // Create Lab Order if tests ordered
  if (data.labTestsOrdered && data.labTestsOrdered.trim()) {
    // Find a diagnostic lab institution
    const labInst = await prisma.institution.findFirst({
      where: { type: "DIAGNOSTIC_LAB" },
    });

    if (labInst) {
      await prisma.labOrder.create({
        data: {
          orderNumber: `LAB-${Date.now().toString().slice(-5)}`,
          patientId: patient.id,
          doctorId: doctor.id,
          labId: labInst.id,
          careContextId: careContext.id,
          testNames: data.labTestsOrdered,
          clinicalNotes: data.clinicalNotes,
        },
      });
    }
  }

  await logAuditEvent({
    actorId: session.id,
    actorRole: "DOCTOR",
    action: "ENCOUNTER_CREATED",
    resourceType: "CareContext",
    resourceId: careContext.id,
    details: {
      diagnosis: data.diagnosis,
      hasPrescription: !!prescriptionCode,
      labTests: data.labTestsOrdered || "None",
    },
  });

  revalidatePath("/dashboard/doctor");
  return {
    success: true,
    prescriptionCode,
    contextReference,
    message: "Clinical encounter and encrypted FHIR records documented successfully.",
  };
}
