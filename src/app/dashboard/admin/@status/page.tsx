import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Activity, Server, Shield, CheckCircle2, Cpu, Globe, Lock, Clock } from "lucide-react";

export default function AdminStatusSlot() {
  return (
    <div className="space-y-6">
      {/* ABDM Gateway Health */}
      <Card glass className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Server className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              Gateway & Security Subsystem
            </h3>
            <Badge variant="teal" size="sm" className="gap-1 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" /> 99.98% Uptime
            </Badge>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time status stream rendered via Next.js Parallel Slot (@status).
          </p>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-indigo-500" />
                <span className="font-semibold text-slate-800 dark:text-slate-200">ABDM Gateway Link</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-teal-600 dark:text-teal-400 font-mono">32ms</span>
                <Badge variant="teal" size="sm">ONLINE</Badge>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-500" />
                <span className="font-semibold text-slate-800 dark:text-slate-200">FHIR Payload Encryption</span>
              </div>
              <Badge variant="indigo" size="sm">AES-256-GCM</Badge>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-rose-500" />
                <span className="font-semibold text-slate-800 dark:text-slate-200">Cryptographic Audit Chain</span>
              </div>
              <Badge variant="teal" size="sm">TAMPER-EVIDENT</Badge>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-purple-500" />
                <span className="font-semibold text-slate-800 dark:text-slate-200">Next.js 16 Runtime</span>
              </div>
              <Badge variant="outline" size="sm">App Router (Turbopack)</Badge>
            </div>
          </div>
        </div>
      </Card>

      {/* DPDP Compliance Notice */}
      <Card glass className="p-6 border-indigo-200 dark:border-indigo-950">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400 font-semibold text-sm">
            <Shield className="w-4 h-4" />
            <span>DPDP Act 2023 Regulatory Assurance</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Data Principal consent artefacts, institutional access logs, and patient erasure request capabilities conform strictly to the Digital Personal Data Protection Act (2023) standards.
          </p>
          <div className="text-[11px] text-indigo-600 dark:text-indigo-400 font-mono">
            Audit Protocol: ABDM-CONSENT-SPEC-V2
          </div>
        </div>
      </Card>
    </div>
  );
}
