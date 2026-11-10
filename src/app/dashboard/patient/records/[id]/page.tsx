import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck, Lock } from "lucide-react";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { decryptData } from "@/lib/security/crypto";
import { logAuditEvent } from "@/lib/security/audit";
import { FhirBundleViewer } from "@/components/fhir/FhirBundleViewer";
import { Badge } from "@/components/ui/Badge";

interface RecordDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function RecordDetailPage({ params }: RecordDetailPageProps) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const { id } = await params;

  const record = await prisma.healthRecord.findUnique({
    where: { id },
    include: {
      patient: { include: { user: true } },
      institution: true,
      practitioner: { include: { user: true } },
    },
  });

  if (!record) {
    notFound();
  }

  // Ownership / RBAC verification: patient can only view own record
  if (session.role === "PATIENT" && record.patient.userId !== session.id) {
    redirect("/dashboard/patient");
  }

  // Decrypt the AES-256-GCM FHIR Bundle
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let fhirBundle: any = null;
  try {
    const decryptedJson = decryptData(record.encryptedFhirData);
    fhirBundle = JSON.parse(decryptedJson);
  } catch (err) {
    console.error("Failed to decrypt record:", err);
  }

  // Log record view in cryptographic audit ledger
  await logAuditEvent({
    actorId: session.id,
    actorRole: session.role,
    action: "RECORD_VIEW_SSR",
    resourceType: "HealthRecord",
    resourceId: record.id,
    details: { title: record.title, recordType: record.recordType },
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard/patient/records"
          className="inline-flex items-center gap-1.5 text-xs text-teal-700 dark:text-teal-400 font-semibold hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Timeline
        </Link>

        <div className="flex items-center gap-2">
          <Badge variant="teal" size="sm" className="flex items-center gap-1">
            <Lock className="w-3 h-3" />
            Decrypted On-Demand (AES-256-GCM)
          </Badge>
        </div>
      </div>

      <FhirBundleViewer
        bundle={fhirBundle}
        title={record.title}
        recordType={record.recordType}
        facilityName={record.institution.name}
        recordDate={record.recordDate}
      />
    </div>
  );
}
