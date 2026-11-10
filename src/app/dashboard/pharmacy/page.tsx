import { getSession } from "@/lib/auth/session";
import { getPharmacyDashboardDataAction } from "@/modules/pharmacy/actions";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PrescriptionVerification } from "@/modules/pharmacy/components/PrescriptionVerification";
import { PharmacyInventory } from "@/modules/pharmacy/components/PharmacyInventory";
import { Pill, CheckCircle2, PackageCheck, Building2, Clock, AlertTriangle, ShieldCheck } from "lucide-react";

export default async function PharmacyDashboardPage() {
  const session = await getSession();
  const stats = await getPharmacyDashboardDataAction();

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-emerald-900 via-teal-900 to-indigo-950 text-white shadow-lg">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="teal" size="sm" className="bg-teal-700/80 text-teal-100 border-none font-semibold">
              Verified Pharmacy Node (HFR)
            </Badge>
            <span className="text-xs text-teal-200">
              Registry ID: <strong className="font-mono text-white">HFR-PHARM-2026-001</strong>
            </span>
          </div>
          <h1 className="text-2xl font-bold">{session?.name || "Apollo Pharmacy"}</h1>
          <p className="text-sm text-teal-100/80 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-emerald-300" />
            Apollo Pharmacy & Healthcare Services &bull; Patiala, Punjab
          </p>
        </div>

        {/* Live Metrics */}
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 text-center">
            <span className="block text-xl font-bold text-teal-300">{stats.dispensesToday}</span>
            <span className="text-[11px] text-teal-100 uppercase tracking-wider">Dispensed Today</span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 text-center">
            <span className="block text-xl font-bold text-amber-300">{stats.pendingPrescriptions}</span>
            <span className="text-[11px] text-teal-100 uppercase tracking-wider">Pending Orders</span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 text-center">
            <span className="block text-xl font-bold text-white">{stats.totalPrescriptions}</span>
            <span className="text-[11px] text-teal-100 uppercase tracking-wider">Total Orders</span>
          </div>
        </div>
      </div>

      {/* Feature Pillar Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card glass className="p-4 space-y-2 border-emerald-100 dark:border-emerald-950">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
            <ShieldCheck className="w-4 h-4" />
            <span>Digital Signature Validation</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Verify tamper-proof practitioner credentials (HPR) and medical council registrations on every prescription.
          </p>
        </Card>

        <Card glass className="p-4 space-y-2 border-teal-100 dark:border-teal-950">
          <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 font-semibold text-sm">
            <PackageCheck className="w-4 h-4" />
            <span>FHIR MedicationDispense</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Automatically generates and pushes standard FHIR R4 dispensation records directly into the patient&apos;s ABHA timeline.
          </p>
        </Card>

        <Card glass className="p-4 space-y-2 border-indigo-100 dark:border-indigo-950">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-sm">
            <Clock className="w-4 h-4" />
            <span>Batch & Expiry Governance</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Enforces strict batch number auditing and prevents dispensing of expired pharmaceuticals.
          </p>
        </Card>
      </div>

      {/* Prescription Verification Component */}
      <PrescriptionVerification />

      {/* Pharmacy Inventory-Lite Component */}
      <PharmacyInventory />
    </div>
  );
}
