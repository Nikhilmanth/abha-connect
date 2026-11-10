import { getSession } from "@/lib/auth/session";
import { getLabDashboardAction } from "@/modules/lab/actions";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LabOrdersManager } from "@/modules/lab/components/LabOrdersManager";
import { FlaskConical, Building2, CheckCircle2, AlertTriangle, ShieldCheck, FileCheck, Layers } from "lucide-react";

export default async function LabDashboardPage() {
  const session = await getSession();
  const dashboardData = await getLabDashboardAction();

  const orders = dashboardData.success && dashboardData.orders ? dashboardData.orders : [];
  const stats = dashboardData.success && dashboardData.stats ? dashboardData.stats : { totalOrders: 0, pendingOrders: 0, completedOrders: 0 };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-teal-900 via-indigo-900 to-slate-900 text-white shadow-lg">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="teal" size="sm" className="bg-teal-700/80 text-teal-100 border-none font-semibold">
              Accredited Diagnostic Facility (HFR)
            </Badge>
            <span className="text-xs text-teal-200">
              Registry ID: <strong className="font-mono text-white">HFR-LAB-2026-001</strong>
            </span>
          </div>
          <h1 className="text-2xl font-bold">{session?.name || "Dr Lal PathLabs"}</h1>
          <p className="text-sm text-teal-100/80 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-teal-300" />
            Dr Lal PathLabs & Diagnostics &bull; Central Reference Laboratory, New Delhi
          </p>
        </div>

        {/* Live Metrics */}
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 text-center">
            <span className="block text-xl font-bold text-teal-300">{stats.completedOrders}</span>
            <span className="text-[11px] text-teal-100 uppercase tracking-wider">Reports Issued</span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 text-center">
            <span className="block text-xl font-bold text-amber-300">{stats.pendingOrders}</span>
            <span className="text-[11px] text-teal-100 uppercase tracking-wider">In Analysis</span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 text-center">
            <span className="block text-xl font-bold text-white">{stats.totalOrders}</span>
            <span className="text-[11px] text-teal-100 uppercase tracking-wider">Total Orders</span>
          </div>
        </div>
      </div>

      {/* Feature Pillar Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card glass className="p-4 space-y-2 border-teal-100 dark:border-teal-950">
          <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 font-semibold text-sm">
            <FlaskConical className="w-4 h-4" />
            <span>Structured LOINC Observations</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Standardized multi-parameter test reporting with LOINC code mappings and physiological unit specifications.
          </p>
        </Card>

        <Card glass className="p-4 space-y-2 border-indigo-100 dark:border-indigo-950">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold text-sm">
            <AlertTriangle className="w-4 h-4" />
            <span>Automated Abnormality Flags</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time evaluation against sex/age-adjusted reference intervals with automated critical value alerting.
          </p>
        </Card>

        <Card glass className="p-4 space-y-2 border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold text-sm">
            <FileCheck className="w-4 h-4" />
            <span>FHIR DiagnosticReport Sync</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Instantaneous end-to-end encrypted dispatch to patient personal health records and requesting physicians.
          </p>
        </Card>
      </div>

      {/* Orders Manager Component */}
      <LabOrdersManager initialOrders={orders} />
    </div>
  );
}
