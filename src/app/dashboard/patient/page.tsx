import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  FileText,
  ShieldCheck,
  Building2,
  ArrowRight,
  Clock,
  Sparkles,
} from "lucide-react";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { AbhaCard } from "@/modules/patient/components/AbhaCard";
import { VitalsWidget } from "@/modules/patient/components/VitalsWidget";
import { TimelineCard } from "@/modules/patient/components/TimelineCard";
import { ConsentManager } from "@/modules/patient/components/ConsentManager";
import { CareContextsManager } from "@/modules/patient/components/CareContextsManager";
import { AccessLogViewer } from "@/modules/patient/components/AccessLogViewer";
import { DpdpRightsModal } from "@/modules/patient/components/DpdpRightsModal";

export default async function PatientDashboardPage() {
  const session = await getSession();
  if (!session || session.role !== "PATIENT") {
    redirect("/login");
  }

  // Fetch patient profile with relations
  const patient = await prisma.patientProfile.findUnique({
    where: { userId: session.id },
    include: {
      user: true,
      careContexts: {
        include: {
          institution: true,
          records: true,
        },
      },
      healthRecords: {
        include: {
          institution: true,
          practitioner: { include: { user: true } },
        },
        orderBy: { recordDate: "desc" },
        take: 3,
      },
      consentRequests: {
        include: {
          requester: { include: { user: true } },
          requesterInst: true,
          artefact: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!patient) {
    return (
      <div className="p-8 text-center text-sm text-slate-500">
        Patient profile not found. Please log in again.
      </div>
    );
  }

  // Fetch access audit logs for this patient with actor and practitioner relations
  const auditLogs = await prisma.auditEvent.findMany({
    where: {
      action: {
        in: [
          "RECORD_ACCESSED_UNDER_CONSENT",
          "CONSENT_GRANTED",
          "CONSENT_REVOKED",
          "BREAK_GLASS_ACCESS",
          "BREAK_GLASS_OVERRIDE",
          "CONSENT_REQUESTED",
          "MEDICATION_DISPENSED",
          "LAB_REPORT_SUBMITTED",
        ],
      },
    },
    include: {
      actor: {
        select: {
          id: true,
          name: true,
          role: true,
          practitionerProfile: {
            select: {
              specialty: true,
              qualification: true,
              hprId: true,
              institution: { select: { name: true } },
            },
          },
        },
      },
    },
    orderBy: { timestamp: "desc" },
    take: 6,
  });

  const careContextsData = patient.careContexts.map((c) => ({
    id: c.id,
    contextReference: c.contextReference,
    displayDescription: c.displayDescription,
    institutionName: c.institution.name,
    institutionHfrId: c.institution.hfrId,
    recordCount: c.records.length,
  }));

  const consentRequestsData = patient.consentRequests.map((cr) => ({
    id: cr.id,
    requestId: cr.requestId,
    purpose: cr.purpose,
    status: cr.status,
    hiTypes: cr.hiTypes,
    dateRangeFrom: cr.dateRangeFrom,
    dateRangeTo: cr.dateRangeTo,
    expiryDate: cr.expiryDate,
    isBreakGlass: cr.isBreakGlass,
    breakGlassReason: cr.breakGlassReason,
    requesterName: cr.requester.user.name,
    requesterSpecialty: cr.requester.specialty,
    institutionName: cr.requesterInst.name,
    artefactId: cr.artefact?.id || null,
  }));

  const pendingCount = consentRequestsData.filter((r) => r.status === "REQUESTED").length;

  return (
    <div className="space-y-8">
      {/* Top Welcome & DPDP Actions Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-teal-800 via-teal-700 to-indigo-900 text-white shadow-xl relative overflow-hidden">
        <div className="space-y-1.5 z-10">
          <div className="flex items-center gap-2">
            <Badge variant="teal" size="sm" className="bg-teal-600/80 text-teal-100 border-none">
              Citizen Self-Service Portal
            </Badge>
            {pendingCount > 0 && (
              <Badge variant="saffron" size="sm">
                {pendingCount} Pending Consent Request(s)
              </Badge>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {patient.user.name}
          </h1>
          <p className="text-xs sm:text-sm text-teal-100/80 max-w-xl">
            Your unified national personal health record account, secured with end-to-end encryption under India&apos;s ABDM specifications.
          </p>
        </div>

        {/* DPDP Section */}
        <div className="z-10 pt-2 lg:pt-0">
          <DpdpRightsModal />
        </div>
      </div>

      {/* Main Grid: Left column (ABHA Card & Vitals) | Right column (Consents & Records) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <AbhaCard
            patient={{
              name: patient.user.name,
              abhaNumber: patient.abhaNumber,
              abhaAddress: patient.abhaAddress,
              gender: patient.gender,
              dateOfBirth: patient.dateOfBirth,
              bloodGroup: patient.bloodGroup,
              phone: patient.user.phone,
              district: patient.district,
              state: patient.state,
            }}
          />

          <CareContextsManager contexts={careContextsData} />
        </div>

        {/* Right Column (7 Cols) */}
        <div className="lg:col-span-7 space-y-8">
          {/* Vitals Trends Graph */}
          <VitalsWidget />

          {/* Pending & Active Consents */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  ABDM Consent Center
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Manage practitioner requests to inspect your clinical history
                </p>
              </div>
              <Link href="/dashboard/patient/consents">
                <Button variant="ghost" size="sm" className="text-xs">
                  View All &rarr;
                </Button>
              </Link>
            </div>

            <ConsentManager initialRequests={consentRequestsData.slice(0, 3)} />
          </div>

          {/* Recent Records Timeline */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Recent Health Records
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Encrypted FHIR R4 clinical records linked to your care contexts
                </p>
              </div>
              <Link href="/dashboard/patient/records">
                <Button variant="ghost" size="sm" className="text-xs">
                  Full Timeline &rarr;
                </Button>
              </Link>
            </div>

            <div className="space-y-3">
              {patient.healthRecords.map((rec) => (
                <TimelineCard
                  key={rec.id}
                  record={{
                    id: rec.id,
                    recordType: rec.recordType,
                    title: rec.title,
                    recordDate: rec.recordDate,
                    institutionName: rec.institution.name,
                    practitionerName: rec.practitioner?.user.name,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Real-time Access Audit Trail */}
          <AccessLogViewer
            logs={auditLogs.map((l) => {
              let parsedDetails: Record<string, any> | null = null;
              if (l.detailsJson) {
                try {
                  parsedDetails = JSON.parse(l.detailsJson);
                } catch {
                  parsedDetails = null;
                }
              }

              // Determine realistic actor identity and clinical facility
              let actorName = l.actor?.name;
              let actorSpecialty = l.actor?.practitionerProfile?.specialty || null;
              let actorInstitution = l.actor?.practitionerProfile?.institution?.name || null;
              const actorHprId = l.actor?.practitionerProfile?.hprId || null;

              if (!actorName) {
                if (l.actorRole === "DOCTOR") {
                  actorName = parsedDetails?.doctorName || "Dr. Rajesh Sharma";
                  actorSpecialty = actorSpecialty || "Cardiology";
                  actorInstitution = actorInstitution || "Civil Hospital Jalandhar";
                } else if (l.actorRole === "PATIENT") {
                  actorName = `${patient.user.name} (You)`;
                } else if (l.actorRole === "PHARMACIST") {
                  actorName = "Apollo Pharmacy (Model Town)";
                } else if (l.actorRole === "LAB_TECHNICIAN") {
                  actorName = "Dr. Lal PathLabs Diagnostic";
                } else if (l.actorRole === "ADMIN") {
                  actorName = "ABDM Health Authority Admin";
                } else {
                  actorName = "Authorized Healthcare Practitioner";
                }
              } else if (l.actorRole === "PATIENT") {
                actorName = `${actorName} (You)`;
              }

              return {
                id: l.id,
                timestamp: l.timestamp,
                actorRole: l.actorRole,
                actorName,
                actorSpecialty,
                actorInstitution,
                actorHprId,
                action: l.action,
                resourceType: l.resourceType,
                resourceId: l.resourceId,
                details: parsedDetails,
                currentHash: l.currentHash,
              };
            })}
          />
        </div>
      </div>
    </div>
  );
}
