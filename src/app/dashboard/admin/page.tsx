import { getSession } from "@/lib/auth/session";
import { getRegistryEntitiesAction } from "@/modules/admin/actions";
import { RegistryManager } from "@/modules/admin/components/RegistryManager";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ShieldCheck, Building2, UserCheck, GitBranch, Database, ShieldAlert, Award } from "lucide-react";

export default async function AdminDashboardPage() {
  const session = await getSession();
  const registryData = await getRegistryEntitiesAction();

  const practitioners = registryData.success && registryData.practitioners ? registryData.practitioners : [];
  const institutions = registryData.success && registryData.institutions ? registryData.institutions : [];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-rose-950 via-slate-900 to-indigo-950 text-white shadow-lg">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="destructive" size="sm" className="bg-rose-900/80 text-rose-100 border-none font-semibold">
              National Ecosystem Authority
            </Badge>
            <span className="text-xs text-rose-200">
              ABDM Governance Console v2.0
            </span>
          </div>
          <h1 className="text-2xl font-bold">{session?.name || "Ecosystem Administrator"}</h1>
          <p className="text-sm text-slate-300 flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-300" />
            National Health Authority (NHA) &bull; Ayushman Bharat Digital Mission Central Hub
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 text-center">
            <span className="block text-xl font-bold text-teal-300">
              {practitioners.filter((p) => p.isVerified).length}/{practitioners.length}
            </span>
            <span className="text-[11px] text-slate-300 uppercase tracking-wider">HPR Verified</span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 text-center">
            <span className="block text-xl font-bold text-amber-300">
              {institutions.filter((i) => i.isActive).length}/{institutions.length}
            </span>
            <span className="text-[11px] text-slate-300 uppercase tracking-wider">HFR Active</span>
          </div>
        </div>
      </div>

      {/* Registry Onboarding & Governance Component */}
      <RegistryManager
        initialPractitioners={practitioners}
        initialInstitutions={institutions}
      />
    </div>
  );
}
