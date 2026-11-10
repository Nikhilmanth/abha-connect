"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { verifyAuditChainIntegrity, logAuditEvent } from "@/lib/security/audit";

/**
 * Admin action to verify cryptographic SHA-256 chain integrity
 */
export async function verifyAuditChainAction() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return { success: false, error: "Unauthorized: Admin privileges required." };
  }

  const result = await verifyAuditChainIntegrity();

  // Log verification event itself
  await logAuditEvent({
    actorId: session.id,
    actorRole: "ADMIN",
    action: "AUDIT_CHAIN_INTEGRITY_VERIFIED",
    resourceType: "AuditLedger",
    resourceId: "ALL",
    details: { isValid: result.isValid, totalEvents: result.totalEvents },
  });

  return { success: true, result };
}

/**
 * Fetch recent audit events with hash links
 */
export async function getAuditLogsAction(limit = 20) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return { success: false, error: "Unauthorized: Admin privileges required." };
  }

  const events = await prisma.auditEvent.findMany({
    take: limit,
    orderBy: { sequenceNumber: "desc" },
    include: { actor: { select: { name: true, email: true } } },
  });

  return {
    success: true,
    events: events.map((e) => ({
      id: e.id,
      sequenceNumber: e.sequenceNumber,
      timestamp: e.timestamp,
      actorRole: e.actorRole,
      actorName: e.actor?.name || "System Process",
      action: e.action,
      resourceType: e.resourceType,
      resourceId: e.resourceId,
      currentHash: e.currentHash,
      previousHash: e.previousHash,
      details: e.detailsJson ? JSON.parse(e.detailsJson) : null,
    })),
  };
}

/**
 * Fetch HPR Practitioners and HFR Facilities for Admin review
 */
export async function getRegistryEntitiesAction() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return { success: false, error: "Unauthorized" };
  }

  const [practitioners, institutions] = await Promise.all([
    prisma.practitionerProfile.findMany({
      include: { user: true, institution: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.institution.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { practitioners: true, healthRecords: true } } },
    }),
  ]);

  return {
    success: true,
    practitioners: practitioners.map((p) => ({
      id: p.id,
      hprId: p.hprId,
      name: p.user.name,
      email: p.user.email,
      specialty: p.specialty,
      qualification: p.qualification,
      registrationNumber: p.registrationNumber,
      medicalCouncil: p.medicalCouncil,
      institutionName: p.institution?.name || "Independent Practitioner",
      isVerified: p.isVerified,
    })),
    institutions: institutions.map((inst) => ({
      id: inst.id,
      hfrId: inst.hfrId,
      name: inst.name,
      type: inst.type,
      district: inst.district,
      state: inst.state,
      isActive: inst.isActive,
      practitionersCount: inst._count.practitioners,
      recordsCount: inst._count.healthRecords,
    })),
  };
}

/**
 * Toggle HPR Practitioner Verification Status
 */
export async function toggleHprVerificationAction(practitionerId: string) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return { success: false, error: "Unauthorized" };
  }

  const practitioner = await prisma.practitionerProfile.findUnique({
    where: { id: practitionerId },
  });

  if (!practitioner) return { success: false, error: "Practitioner not found" };

  const updated = await prisma.practitionerProfile.update({
    where: { id: practitionerId },
    data: { isVerified: !practitioner.isVerified },
  });

  await logAuditEvent({
    actorId: session.id,
    actorRole: "ADMIN",
    action: updated.isVerified ? "HPR_PRACTITIONER_VERIFIED" : "HPR_PRACTITIONER_SUSPENDED",
    resourceType: "PractitionerProfile",
    resourceId: practitionerId,
    details: { hprId: practitioner.hprId, isVerified: updated.isVerified },
  });

  revalidatePath("/dashboard/admin");
  return { success: true, isVerified: updated.isVerified };
}

/**
 * Toggle HFR Institution Active Status
 */
export async function toggleHfrActiveAction(institutionId: string) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return { success: false, error: "Unauthorized" };
  }

  const inst = await prisma.institution.findUnique({
    where: { id: institutionId },
  });

  if (!inst) return { success: false, error: "Institution not found" };

  const updated = await prisma.institution.update({
    where: { id: institutionId },
    data: { isActive: !inst.isActive },
  });

  await logAuditEvent({
    actorId: session.id,
    actorRole: "ADMIN",
    action: updated.isActive ? "HFR_INSTITUTION_ACTIVATED" : "HFR_INSTITUTION_DEACTIVATED",
    resourceType: "Institution",
    resourceId: institutionId,
    details: { hfrId: inst.hfrId, isActive: updated.isActive },
  });

  revalidatePath("/dashboard/admin");
  return { success: true, isActive: updated.isActive };
}

/**
 * Analytics aggregations for parallel route
 */
export async function getAdminAnalyticsDataAction() {
  const [
    totalUsers,
    totalPatients,
    totalDoctors,
    totalInstitutions,
    totalRecords,
    recordsByType,
    consentStats,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.patientProfile.count(),
    prisma.practitionerProfile.count(),
    prisma.institution.count(),
    prisma.healthRecord.count(),
    prisma.healthRecord.groupBy({
      by: ["recordType"],
      _count: true,
    }),
    prisma.consentRequest.groupBy({
      by: ["status"],
      _count: true,
    }),
  ]);

  return {
    totalUsers,
    totalPatients,
    totalDoctors,
    totalInstitutions,
    totalRecords,
    recordsByType: recordsByType.map((r) => ({ type: r.recordType, count: r._count })),
    consentStats: consentStats.map((c) => ({ status: c.status, count: c._count })),
  };
}
