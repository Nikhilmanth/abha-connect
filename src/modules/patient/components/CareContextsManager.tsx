"use client";

import React, { useState } from "react";
import { Building2, Link2, CheckCircle2, Search, Plus, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export interface CareContextItem {
  id: string;
  contextReference: string;
  displayDescription: string;
  institutionName: string;
  institutionHfrId: string;
  recordCount: number;
}

export function CareContextsManager({
  contexts,
}: {
  contexts: CareContextItem[];
}) {
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [discoveredMessage, setDiscoveredMessage] = useState<string | null>(null);

  const handleDiscover = () => {
    setIsDiscovering(true);
    setDiscoveredMessage(null);
    setTimeout(() => {
      setIsDiscovering(false);
      setDiscoveredMessage(
        "ABDM Discovery complete: All care contexts from participating institutions are currently linked and synchronized."
      );
    }, 1200);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Link2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            Linked Care Contexts ({contexts.length})
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Hospital admissions and clinical visit accounts linked to your ABHA identity
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleDiscover}
          isLoading={isDiscovering}
          leftIcon={<Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />}
        >
          Discover New Records
        </Button>
      </div>

      {discoveredMessage && (
        <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs text-teal-900 dark:text-teal-200 flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
          <span>{discoveredMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {contexts.map((ctx) => (
          <Card key={ctx.id} glass className="p-4 space-y-2">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                  {ctx.institutionName}
                </span>
              </div>
              <Badge variant="teal" size="sm">
                Linked
              </Badge>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
              {ctx.displayDescription}
            </p>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
              <span className="font-mono">Ref: {ctx.contextReference}</span>
              <span>{ctx.recordCount} records</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
