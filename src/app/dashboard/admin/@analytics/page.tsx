import { getAdminAnalyticsDataAction } from "@/modules/admin/actions";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { BarChart3, PieChart, Users, FileText, ShieldCheck, Activity } from "lucide-react";

export default async function AdminAnalyticsSlot() {
  const analytics = await getAdminAnalyticsDataAction();

  const RECORD_COLORS: Record<string, string> = {
    OPConsultation: "bg-indigo-500",
    Prescription: "bg-teal-500",
    DiagnosticReport: "bg-amber-500",
    DischargeSummary: "bg-rose-500",
    ImmunizationRecord: "bg-purple-500",
  };

  const CONSENT_COLORS: Record<string, string> = {
    GRANTED: "text-teal-600 bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-800",
    REQUESTED: "text-amber-600 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800",
    DENIED: "text-rose-600 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800",
    REVOKED: "text-slate-600 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700",
  };

  return (
    <Card glass className="p-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              ABDM National Ecosystem Telemetry
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Aggregated metrics rendered via Next.js Parallel Slot (@analytics).
            </p>
          </div>
          <Badge variant="indigo" size="sm">
            Live Stream
          </Badge>
        </div>

        {/* 4 Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 text-center">
            <span className="block text-xl font-bold text-indigo-700 dark:text-indigo-300">
              {analytics.totalPatients}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Registered Citizens</span>
          </div>

          <div className="p-3 rounded-xl bg-teal-50/50 dark:bg-teal-950/30 border border-teal-100 dark:border-teal-900 text-center">
            <span className="block text-xl font-bold text-teal-700 dark:text-teal-300">
              {analytics.totalDoctors}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Verified Practitioners</span>
          </div>

          <div className="p-3 rounded-xl bg-amber-50/50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 text-center">
            <span className="block text-xl font-bold text-amber-700 dark:text-amber-300">
              {analytics.totalInstitutions}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Empaneled Facilities</span>
          </div>

          <div className="p-3 rounded-xl bg-rose-50/50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900 text-center">
            <span className="block text-xl font-bold text-rose-700 dark:text-rose-300">
              {analytics.totalRecords}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">FHIR Health Records</span>
          </div>
        </div>

        {/* Breakdown distributions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {/* Records by Category */}
          <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-200">
              <span className="flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-500" />
                Records by Clinical Category
              </span>
              <span className="text-slate-400 font-normal">{analytics.totalRecords} Total</span>
            </div>

            <div className="space-y-2">
              {analytics.recordsByType.map((rec) => {
                const pct = analytics.totalRecords > 0 ? Math.round((rec.count / analytics.totalRecords) * 100) : 0;
                return (
                  <div key={rec.type} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-700 dark:text-slate-300 font-medium">{rec.type}</span>
                      <span className="text-slate-500">{rec.count} ({pct}%)</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full ${RECORD_COLORS[rec.type] || "bg-indigo-500"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Consent Decisions */}
          <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-200">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-teal-500" />
                Consent Decisions Distribution
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              {analytics.consentStats.map((c) => (
                <div
                  key={c.status}
                  className={`p-2.5 rounded-lg border text-center ${CONSENT_COLORS[c.status] || "border-slate-200"}`}
                >
                  <span className="block text-lg font-bold">{c.count}</span>
                  <span className="text-[10px] font-semibold tracking-wider uppercase">{c.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
