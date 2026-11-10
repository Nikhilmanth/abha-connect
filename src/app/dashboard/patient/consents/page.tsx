import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck, Info } from "lucide-react";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { ConsentManager } from "@/modules/patient/components/ConsentManager";
import { Card } from "@/components/ui/Card";

export default async function PatientConsentsPage() {
  const session = await getSession();
  if (!session || session.role !== "PATIENT") {
    redirect("/login");
  }

  const patient = await prisma.patientProfile.findUnique({
    where: { userId: session.id },
    include: {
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
    redirect("/login");
  }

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

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <Link
          href="/dashboard/patient"
          className="inline-flex items-center gap-1.5 text-xs text-teal-700 dark:text-teal-400 font-semibold mb-2 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Dashboard
        </Link>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          ABDM Consent Center
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Electronic consent management enforcing granular, time-bound, purpose-specific medical record sharing
        </p>
      </div>

      {/* ABDM Policy Banner */}
      <Card glass className="p-4 border-l-4 border-l-teal-600 flex items-start gap-3">
        <Info className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
          <h4 className="font-bold text-slate-800 dark:text-slate-100">
            Citizen Consent Sovereign Right
          </h4>
          <p>
            No healthcare facility (HIP) is permitted to share your health records with any doctor or hospital (HIU) without an active, unexpired, and unrevoked electronic consent artefact signed by you. You may revoke granted access at any moment with immediate effect.
          </p>
        </div>
      </Card>

      <ConsentManager initialRequests={consentRequestsData} />
    </div>
  );
}
