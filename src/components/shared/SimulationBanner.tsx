import React from "react";
import { ShieldAlert, Info } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export function SimulationBanner() {
  return (
    <div className="w-full bg-gradient-to-r from-amber-500/15 via-teal-500/10 to-indigo-500/15 border-b border-amber-300/40 dark:border-amber-600/30 px-4 py-2 text-xs text-amber-950 dark:text-amber-200">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge variant="simulation" size="sm">
            <ShieldAlert className="w-3 h-3 text-amber-600 dark:text-amber-400" />
            SIMULATED ABDM ENVIRONMENT
          </Badge>
          <span className="font-medium text-slate-700 dark:text-slate-300 hidden sm:inline">
            Demonstration platform. All patient profiles, health records, and Aadhaar verifications are strictly synthetic.
          </span>
        </div>
        <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
          <span className="flex items-center gap-1">
            <Info className="w-3 h-3 text-teal-600 dark:text-teal-400" />
            <span>Simulated OTP: <strong>123456</strong></span>
          </span>
          <span className="text-slate-300 dark:text-slate-700">|</span>
          <span className="text-[11px] font-semibold text-teal-700 dark:text-teal-400">
            DPDP Act 2023 Compliant Architecture
          </span>
        </div>
      </div>
    </div>
  );
}
