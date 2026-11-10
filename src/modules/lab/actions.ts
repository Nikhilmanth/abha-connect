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
  buildObservationResource,
  buildDiagnosticReportResource,
  buildFhirBundle,
} from "@/lib/fhir/builders";
import { submitLabReportSchema } from "./schemas";

/**
 * Fetch lab diagnostic dashboard orders and metrics
 */
export async function getLabDashboardAction() {
  const session = await getSession();
  if (!session || (session.role !== "LAB_TECHNICIAN" && session.role !== "ADMIN")) {
    return { success: false, error: "Unauthorized: Lab technician credentials required." };
  }

  const [orders, totalOrders, pendingOrders, completedOrders] = await Promise.all([
    prisma.labOrder.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        patient: { include: { user: true } },
        doctor: { include: { user: true, institution: true } },
        report: true,
        lab: true,
      },
    }),
    prisma.labOrder.count(),
    prisma.labOrder.count({ where: { status: { in: ["ORDERED", "IN_PROGRESS"] } } }),
    prisma.labOrder.count({ where: { status: "COMPLETED" } }),
  ]);

  return {
    success: true,
    stats: {
      totalOrders,
      pendingOrders,
      completedOrders,
    },
    orders: orders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      testNames: o.testNames,
      clinicalNotes: o.clinicalNotes,
      status: o.status,
      createdAt: o.createdAt,
      patient: {
        id: o.patient.id,
        name: o.patient.user.name,
        abhaNumber: o.patient.abhaNumber,
        gender: o.patient.gender,
        yearOfBirth: new Date(o.patient.dateOfBirth).getFullYear(),
      },
      doctor: {
        name: o.doctor.user.name,
        hprId: o.doctor.hprId,
        specialty: o.doctor.specialty,
        facility: o.doctor.institution?.name || "General Hospital",
      },
      lab: {
        name: o.lab.name,
        hfrId: o.lab.hfrId,
      },
      report: o.report
        ? {
            id: o.report.id,
            results: JSON.parse(o.report.resultsJson),
            technicianNotes: o.report.technicianNotes,
            hasAbnormalValues: o.report.hasAbnormalValues,
            pdfReportUrl: o.report.pdfReportUrl,
            reportedAt: o.report.reportedAt,
          }
        : null,
    })),
  };
}

/**
 * Technician submits test results, produces FHIR DiagnosticReport, and updates patient timeline
 */
export async function submitLabReportAction(formData: unknown) {
  const session = await getSession();
  if (!session || (session.role !== "LAB_TECHNICIAN" && session.role !== "ADMIN")) {
    return { success: false, error: "Unauthorized: Lab technician credentials required." };
  }

  const parsed = submitLabReportSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const { labOrderId, results, technicianNotes, pdfReportUrl } = parsed.data;

  const labOrder = await prisma.labOrder.findUnique({
    where: { id: labOrderId },
    include: {
      patient: { include: { user: true } },
      doctor: { include: { user: true, institution: true } },
      lab: true,
    },
  });

  if (!labOrder) {
    return { success: false, error: "Diagnostic test order not found." };
  }

  if (labOrder.status === "COMPLETED") {
    return { success: false, error: "This lab order has already been finalized." };
  }

  const hasAbnormalValues = results.some(
    (r) => r.isAbnormal || r.interpretation === "High" || r.interpretation === "Low" || r.interpretation === "Critical"
  );

  // 1. Create LabReport
  const labReport = await prisma.labReport.create({
    data: {
      labOrderId: labOrder.id,
      resultsJson: JSON.stringify(results),
      technicianNotes,
      hasAbnormalValues,
      pdfReportUrl: pdfReportUrl || `/reports/SIMULATED_LAB_${labOrder.orderNumber}.pdf`,
    },
  });

  // 2. Mark order COMPLETED
  await prisma.labOrder.update({
    where: { id: labOrder.id },
    data: { status: "COMPLETED" },
  });

  // 3. Build FHIR Observation resources for each parameter
  const observationIds: string[] = [];
  const observationResources = results.map((res, idx) => {
    const obsId = `obs-lab-${idx + 1}-${Date.now()}`;
    observationIds.push(`Observation/${obsId}`);
    return buildObservationResource({
      id: obsId,
      patientId: labOrder.patient.id,
      code: `LOINC-${Date.now().toString().slice(-4)}`,
      display: res.parameter,
      value: res.value,
      unit: res.unit,
      interpretation: res.interpretation,
      effectiveDateTime: new Date().toISOString(),
    });
  });

  // 4. Build FHIR DiagnosticReport Resource
  const diagnosticReportResource = buildDiagnosticReportResource({
    id: `diag-rep-${Date.now()}`,
    patientId: labOrder.patient.id,
    code: "DiagnosticReport",
    display: labOrder.testNames,
    conclusion: technicianNotes || (hasAbnormalValues ? "Abnormal clinical findings detected. Clinical review recommended." : "Findings within normal physiological limits."),
    effectiveDateTime: new Date().toISOString(),
    observationReferences: observationIds,
  });

  // 5. Package into full FHIR R4 Collection Bundle
  const reportBundle = buildFhirBundle({
    bundleId: `bundle-lab-${Date.now()}`,
    resources: [
      buildPatientResource({
        id: labOrder.patient.id,
        abhaNumber: labOrder.patient.abhaNumber,
        abhaAddress: labOrder.patient.abhaAddress,
        name: labOrder.patient.user.name,
        gender: labOrder.patient.gender,
        birthDate: labOrder.patient.dateOfBirth.toISOString().split("T")[0],
      }),
      buildPractitionerResource({
        id: labOrder.doctor.id,
        hprId: labOrder.doctor.hprId,
        name: labOrder.doctor.user.name,
        qualification: labOrder.doctor.qualification,
        councilRegistration: labOrder.doctor.registrationNumber,
      }),
      buildOrganizationResource({
        id: labOrder.lab.id,
        hfrId: labOrder.lab.hfrId,
        name: labOrder.lab.name,
        type: labOrder.lab.type,
      }),
      diagnosticReportResource,
      ...observationResources,
    ],
  });

  // 6. Encrypt and add to patient HealthRecord timeline
  await prisma.healthRecord.create({
    data: {
      recordType: "DiagnosticReport",
      title: `Diagnostic Investigation: ${labOrder.testNames}`,
      recordDate: new Date(),
      encryptedFhirData: encryptData(JSON.stringify(reportBundle)),
      metadataJson: JSON.stringify({
        orderNumber: labOrder.orderNumber,
        tests: labOrder.testNames,
        laboratory: labOrder.lab.name,
        technician: session.name,
        hasAbnormalValues,
        parametersCount: results.length,
      }),
      patientId: labOrder.patientId,
      institutionId: labOrder.labId,
      careContextId: labOrder.careContextId,
      practitionerId: labOrder.doctorId,
    },
  });

  // 7. Append-only SHA-256 Audit Log
  await logAuditEvent({
    actorId: session.id,
    actorRole: "LAB_TECHNICIAN",
    action: "LAB_REPORT_SUBMITTED",
    resourceType: "LabReport",
    resourceId: labReport.id,
    details: {
      orderNumber: labOrder.orderNumber,
      patientAbha: labOrder.patient.abhaNumber,
      hasAbnormalValues,
      parametersCount: results.length,
    },
  });

  // 8. Notify patient
  await prisma.notification.create({
    data: {
      userId: labOrder.patient.userId,
      title: "Diagnostic Investigation Report Ready",
      message: `Your lab report for "${labOrder.testNames}" from ${labOrder.lab.name} is now available in your health timeline.`,
      link: "/dashboard/patient/records",
      category: "RECORD",
    },
  });

  revalidatePath("/dashboard/lab");
  revalidatePath("/dashboard/patient");
  revalidatePath("/dashboard/patient/records");

  return { success: true, reportId: labReport.id };
}
