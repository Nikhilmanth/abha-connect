import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PatientLookup } from "@/modules/doctor/components/PatientLookup";
import {
  Activity,
  Stethoscope,
  UserSearch,
  ShieldAlert,
  Building2,
  Award,
  Users,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from "lucide-react";

export default async function DoctorDashboardPage() {
  const session = await getSession();

  // Fetch practitioner's profile and active institutional stats
  const practitioner = session?.practitionerProfileId
    ? await prisma.practitionerProfile.findUnique({
        where: { id: session.practitionerProfileId },
        include: {
          institution: true,
        },
      })
    : null;

  const totalConsentRequests = practitioner
    ? await prisma.consentRequest.count({
        where: { requesterId: practitioner.id },
      })
    : 0;

  const activeGrantedConsents = practitioner
    ? await prisma.consentRequest.count({
        where: {
          requesterId: practitioner.id,
          status: "GRANTED",
          artefact: { isRevoked: false, validUntil: { gt: new Date() } },
        },
      })
    : 0;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-teal-900 text-white shadow-lg">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="indigo" size="sm" className="bg-indigo-700/80 text-indigo-100 border-none">
              Verified Healthcare Professional (HPR)
            </Badge>
            <span className="text-xs text-indigo-200">
              Registration No: <strong className="font-mono text-white">{practitioner?.hprId || "HPR-IN-2026-9812"}</strong>
            </span>
          </div>
          <h1 className="text-2xl font-bold">{session?.name}</h1>
          <p className="text-sm text-indigo-100/80 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-teal-300" />
            {practitioner?.institution?.name || "All India Institute of Medical Sciences (AIIMS)"} &bull; {practitioner?.specialty || "General Medicine"}
          </p>
        </div>

        {/* Quick Practitioner Metrics */}
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 text-center">
            <span className="block text-xl font-bold text-teal-300">{activeGrantedConsents}</span>
            <span className="text-[11px] text-indigo-100 uppercase tracking-wider">Active Consents</span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 text-center">
            <span className="block text-xl font-bold text-white">{totalConsentRequests}</span>
            <span className="text-[11px] text-indigo-100 uppercase tracking-wider">Total Consents</span>
          </div>
        </div>
      </div>

      {/* Feature Pillar Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card glass className="p-4 space-y-2 border-indigo-100 dark:border-indigo-950">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-sm">
            <UserSearch className="w-4 h-4" />
            <span>ABDM Patient Discovery</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Search citizens across all participating HIPs. Demographics are shielded until electronic consent is verified.
          </p>
        </Card>

        <Card glass className="p-4 space-y-2 border-teal-100 dark:border-teal-950">
          <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 font-semibold text-sm">
            <ShieldCheck className="w-4 h-4" />
            <span>Cross-Institutional FHIR R4</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            View decrypted lab investigations, discharge summaries, and prescriptions across all empaneled hospitals.
          </p>
        </Card>

        <Card glass className="p-4 space-y-2 border-rose-100 dark:border-rose-950">
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-semibold text-sm">
            <ShieldAlert className="w-4 h-4" />
            <span>Emergency Break-Glass</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            High-integrity audited override granting 4-hour emergency access for critical care situations.
          </p>
        </Card>
      </div>

      {/* Patient Discovery, Gatekeeper, Records & Clinical Encounter */}
      <PatientLookup />
    </div>
  );
}
