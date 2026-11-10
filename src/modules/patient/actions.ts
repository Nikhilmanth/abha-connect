"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { logAuditEvent } from "@/lib/security/audit";
import { decryptData } from "@/lib/security/crypto";
import { assertPermission } from "@/lib/security/rbac";

/**
 * Approve / Grant an ABDM Consent Request
 */
export async function grantConsentAction(requestId: string, approvedHiTypes?: string) {
  const session = await getSession();
  if (!session || session.role !== "PATIENT") {
    return { success: false, error: "Unauthorized: Patient session required." };
  }

  const consentReq = await prisma.consentRequest.findUnique({
    where: { id: requestId },
    include: { patient: true },
  });

  if (!consentReq || consentReq.patient.userId !== session.id) {
    return { success: false, error: "Consent request not found." };
  }

  const hiTypesToGrant = approvedHiTypes || consentReq.hiTypes;
  const artefactId = `ARTEFACT-IN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

  // Update consent request and create signed ConsentArtefact
  await prisma.$transaction([
    prisma.consentRequest.update({
      where: { id: requestId },
      data: { status: "GRANTED" },
    }),
    prisma.consentArtefact.create({
      data: {
        artefactId,
        consentRequestId: requestId,
        grantedHiTypes: hiTypesToGrant,
        validUntil: consentReq.expiryDate,
        signature: `CITIZEN_APPROVED_SIGNATURE_SHA256_${Date.now()}`,
        isRevoked: false,
      },
    }),
  ]);

  await logAuditEvent({
    actorId: session.id,
    actorRole: "PATIENT",
    action: "CONSENT_GRANTED",
    resourceType: "ConsentArtefact",
    resourceId: artefactId,
    details: { requestId, grantedHiTypes: hiTypesToGrant },
  });

  revalidatePath("/dashboard/patient");
  revalidatePath("/dashboard/patient/consents");
  return { success: true, artefactId };
}

/**
 * Deny an ABDM Consent Request
 */
export async function denyConsentAction(requestId: string) {
  const session = await getSession();
  if (!session || session.role !== "PATIENT") {
    return { success: false, error: "Unauthorized: Patient session required." };
  }

  const consentReq = await prisma.consentRequest.findUnique({
    where: { id: requestId },
    include: { patient: true },
  });

  if (!consentReq || consentReq.patient.userId !== session.id) {
    return { success: false, error: "Consent request not found." };
  }

  await prisma.consentRequest.update({
    where: { id: requestId },
    data: { status: "DENIED" },
  });

  await logAuditEvent({
    actorId: session.id,
    actorRole: "PATIENT",
    action: "CONSENT_DENIED",
    resourceType: "ConsentRequest",
    resourceId: requestId,
  });

  revalidatePath("/dashboard/patient");
  revalidatePath("/dashboard/patient/consents");
  return { success: true };
}

/**
 * Revoke an existing granted Consent Artefact immediately
 */
export async function revokeConsentAction(artefactId: string) {
  const session = await getSession();
  if (!session || session.role !== "PATIENT") {
    return { success: false, error: "Unauthorized: Patient session required." };
  }

  const artefact = await prisma.consentArtefact.findUnique({
    where: { id: artefactId },
    include: { consentRequest: { include: { patient: true } } },
  });

  if (!artefact || artefact.consentRequest.patient.userId !== session.id) {
    return { success: false, error: "Consent artefact not found." };
  }

  await prisma.$transaction([
    prisma.consentArtefact.update({
      where: { id: artefactId },
      data: { isRevoked: true, revokedAt: new Date() },
    }),
    prisma.consentRequest.update({
      where: { id: artefact.consentRequestId },
      data: { status: "REVOKED" },
    }),
  ]);

  await logAuditEvent({
    actorId: session.id,
    actorRole: "PATIENT",
    action: "CONSENT_REVOKED",
    resourceType: "ConsentArtefact",
    resourceId: artefact.artefactId,
  });

  revalidatePath("/dashboard/patient");
  revalidatePath("/dashboard/patient/consents");
  return { success: true };
}

/**
 * Export Patient's Entire Medical Record as FHIR R4 JSON (DPDP Act 2023 Right to Portability)
 */
export async function exportFhirDataAction() {
  const session = await getSession();
  if (!session || !session.patientProfileId) {
    return { success: false, error: "Unauthorized" };
  }

  const records = await prisma.healthRecord.findMany({
    where: { patientId: session.patientProfileId },
    include: { institution: true },
  });

  const decryptedEntries = records.map((rec) => {
    try {
      return {
        id: rec.id,
        recordType: rec.recordType,
        title: rec.title,
        date: rec.recordDate,
        institution: rec.institution.name,
        fhirBundle: JSON.parse(decryptData(rec.encryptedFhirData)),
      };
    } catch (e) {
      return {
        id: rec.id,
        recordType: rec.recordType,
        title: rec.title,
        date: rec.recordDate,
        error: "Decryption failed",
      };
    }
  });

  await logAuditEvent({
    actorId: session.id,
    actorRole: "PATIENT",
    action: "DPDP_DATA_EXPORT",
    resourceType: "PatientProfile",
    resourceId: session.patientProfileId,
    details: { totalRecordsExported: records.length },
  });

  return { success: true, exportPayload: decryptedEntries };
}

/**
 * Simulated DPDP Act 2023 Right to Erasure Request
 */
export async function requestErasureAction(reason: string) {
  const session = await getSession();
  if (!session || !session.patientProfileId) {
    return { success: false, error: "Unauthorized" };
  }

  await logAuditEvent({
    actorId: session.id,
    actorRole: "PATIENT",
    action: "DPDP_ERASURE_REQUESTED",
    resourceType: "PatientProfile",
    resourceId: session.patientProfileId,
    details: { reason, timestamp: new Date().toISOString() },
  });

  return {
    success: true,
    message: "Data Erasure request registered under DPDP Act 2023 simulation. Audit event has been logged.",
  };
}
