"use client";

import React, { memo, useMemo } from "react";
import Link from "next/link";
import {
  FileText,
  FlaskConical,
  Stethoscope,
  Pill,
  Shield,
  Calendar,
  Building,
  User,
  ExternalLink,
  Lock,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";

export interface TimelineRecordItem {
  id: string;
  recordType: string;
  title: string;
  recordDate: string | Date;
  institutionName: string;
  practitionerName?: string | null;
  metadata?: Record<string, unknown> | null;
}

/**
 * Educational Note on React.memo:
 * TimelineCard is wrapped in React.memo to prevent unnecessary re-rendering of
 * individual cards when filter query parameters (search, date range, type) change
 * on the parent timeline list, re-rendering only when the specific record item's props change.
 */
export const TimelineCard = memo(function TimelineCard({
  record,
  onPreview,
}: {
  record: TimelineRecordItem;
  onPreview?: (id: string) => void;
}) {
  // useMemo for computing type-specific visual badge and icon styles
  const typeConfig = useMemo(() => {
    switch (record.recordType) {
      case "Prescription":
        return {
          badgeVariant: "saffron" as const,
          icon: <Pill className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
          colorClass: "border-l-amber-500",
        };
      case "DiagnosticReport":
        return {
          badgeVariant: "emerald" as const,
          icon: <FlaskConical className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
          colorClass: "border-l-emerald-500",
        };
      case "OPConsultation":
        return {
          badgeVariant: "teal" as const,
          icon: <Stethoscope className="w-4 h-4 text-teal-600 dark:text-teal-400" />,
          colorClass: "border-l-teal-600",
        };
      case "DischargeSummary":
        return {
          badgeVariant: "indigo" as const,
          icon: <Building className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />,
          colorClass: "border-l-indigo-600",
        };
      case "ImmunizationRecord":
        return {
          badgeVariant: "default" as const,
          icon: <Shield className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />,
          colorClass: "border-l-cyan-500",
        };
      default:
        return {
          badgeVariant: "outline" as const,
          icon: <FileText className="w-4 h-4 text-slate-600 dark:text-slate-400" />,
          colorClass: "border-l-slate-400",
        };
    }
  }, [record.recordType]);

  return (
    <Card
      glass
      hoverEffect
      className={`p-5 border-l-4 ${typeConfig.colorClass} transition-all duration-200`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={typeConfig.badgeVariant} size="sm" className="flex items-center gap-1">
              {typeConfig.icon}
              <span>{record.recordType}</span>
            </Badge>

            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {formatDate(record.recordDate)}
            </span>

            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-teal-700 dark:text-teal-400">
              <Lock className="w-3 h-3" />
              AES-256-GCM
            </span>
          </div>

          <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {record.title}
          </h4>

          <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Building className="w-3.5 h-3.5 text-slate-400" />
              <strong>{record.institutionName}</strong>
            </span>
            {record.practitionerName && (
              <span className="flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-slate-400" />
                {record.practitionerName}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2 sm:pt-0">
          {onPreview ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPreview(record.id)}
              rightIcon={<ExternalLink className="w-3.5 h-3.5 text-slate-400" />}
            >
              View Record
            </Button>
          ) : (
            <Link href={`/dashboard/patient/records/${record.id}`}>
              <Button
                variant="outline"
                size="sm"
                rightIcon={<ExternalLink className="w-3.5 h-3.5 text-slate-400" />}
              >
                View Record
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
});

TimelineCard.displayName = "TimelineCard";
