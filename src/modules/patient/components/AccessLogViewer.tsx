"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  Eye,
  Lock,
  Clock,
  User,
  Building,
  Stethoscope,
  Pill,
  FlaskConical,
  AlertTriangle,
  Check,
  Copy,
  FileText,
  Shield,
  KeyRound,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatDateTime } from "@/lib/utils";

export interface AccessLogItem {
  id: number;
  timestamp: string | Date;
  actorRole: string;
  actorName?: string | null;
  actorSpecialty?: string | null;
  actorInstitution?: string | null;
  actorHprId?: string | null;
  action: string;
  resourceType?: string;
  resourceId?: string | null;
  details?: Record<string, any> | null;
  currentHash: string;
}

export function AccessLogViewer({ logs }: { logs: AccessLogItem[] }) {
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2500);
  };

  /**
   * Translates internal system actions into human-readable healthcare events
   */
  const getActionConfig = (action: string) => {
    switch (action) {
      case "RECORD_ACCESSED_UNDER_CONSENT":
        return {
          title: "Records Inspected Under Consent",
          badgeVariant: "teal" as const,
          icon: <Eye className="w-3.5 h-3.5" />,
          accentClass: "border-teal-500/40 bg-teal-500/5",
        };
      case "CONSENT_GRANTED":
        return {
          title: "Consent Approved",
          badgeVariant: "emerald" as const,
          icon: <ShieldCheck className="w-3.5 h-3.5" />,
          accentClass: "border-emerald-500/40 bg-emerald-500/5",
        };
      case "CONSENT_REVOKED":
        return {
          title: "Consent Revoked",
          badgeVariant: "destructive" as const,
          icon: <Shield className="w-3.5 h-3.5" />,
          accentClass: "border-rose-500/40 bg-rose-500/5",
        };
      case "BREAK_GLASS_ACCESS":
      case "BREAK_GLASS_OVERRIDE":
        return {
          title: "Emergency Break-Glass Override",
          badgeVariant: "saffron" as const,
          icon: <AlertTriangle className="w-3.5 h-3.5" />,
          accentClass: "border-amber-500/40 bg-amber-500/5",
        };
      case "CONSENT_REQUESTED":
        return {
          title: "Access Requested",
          badgeVariant: "indigo" as const,
          icon: <KeyRound className="w-3.5 h-3.5" />,
          accentClass: "border-indigo-500/40 bg-indigo-500/5",
        };
      case "MEDICATION_DISPENSED":
        return {
          title: "Prescription Dispensed",
          badgeVariant: "default" as const,
          icon: <Pill className="w-3.5 h-3.5" />,
          accentClass: "border-cyan-500/40 bg-cyan-500/5",
        };
      case "LAB_REPORT_SUBMITTED":
        return {
          title: "Diagnostic Report Published",
          badgeVariant: "emerald" as const,
          icon: <FlaskConical className="w-3.5 h-3.5" />,
          accentClass: "border-teal-500/40 bg-teal-500/5",
        };
      default:
        return {
          title: action.replace(/_/g, " "),
          badgeVariant: "outline" as const,
          icon: <FileText className="w-3.5 h-3.5" />,
          accentClass: "border-slate-300 dark:border-slate-700 bg-slate-500/5",
        };
    }
  };

  /**
   * Renders role icon and avatar
   */
  const renderActorAvatar = (log: AccessLogItem) => {
    if (log.action.includes("BREAK_GLASS")) {
      return (
        <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-4 h-4" />
        </div>
      );
    }
    switch (log.actorRole) {
      case "DOCTOR":
        return (
          <div className="w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-950/60 border border-teal-300 dark:border-teal-800 text-teal-700 dark:text-teal-400 flex items-center justify-center shrink-0">
            <Stethoscope className="w-4 h-4" />
          </div>
        );
      case "PATIENT":
        return (
          <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950/60 border border-indigo-300 dark:border-indigo-800 text-indigo-700 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <User className="w-4 h-4" />
          </div>
        );
      case "PHARMACIST":
        return (
          <div className="w-8 h-8 rounded-full bg-cyan-100 dark:bg-cyan-950/60 border border-cyan-300 dark:border-cyan-800 text-cyan-700 dark:text-cyan-400 flex items-center justify-center shrink-0">
            <Pill className="w-4 h-4" />
          </div>
        );
      case "LAB_TECHNICIAN":
        return (
          <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <FlaskConical className="w-4 h-4" />
          </div>
        );
      default:
        return (
          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4" />
          </div>
        );
    }
  };

  /**
   * Parses raw event fields into natural, clinically clear human descriptions
   */
  const renderHumanDescription = (log: AccessLogItem) => {
    const details = log.details || {};

    if (log.action === "RECORD_ACCESSED_UNDER_CONSENT") {
      const recordsCount = details.recordsRetrieved ?? (details.allowedTypes?.length || 1);
      const artefactId = details.consentArtefactId || (log.resourceId?.startsWith("ARTEFACT") ? log.resourceId : null);
      const types: string[] = Array.isArray(details.allowedTypes)
        ? details.allowedTypes
        : typeof details.allowedTypes === "string"
        ? details.allowedTypes.split(",")
        : [];

      // Check if resourceId was an encounter title like "Lipid Profile & HbA1c"
      const isRecordTitle = log.resourceId && !log.resourceId.startsWith("cmv") && !log.resourceId.startsWith("ARTEFACT");

      return (
        <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
          <p>
            Retrieved and decrypted{" "}
            <strong className="text-slate-900 dark:text-slate-100 font-semibold">
              {recordsCount} health record{recordsCount > 1 ? "s" : ""}
            </strong>
            {artefactId && (
              <>
                {" "}under active Consent Artefact{" "}
                <span className="font-mono text-teal-700 dark:text-teal-400 font-medium">
                  #{artefactId}
                </span>
              </>
            )}
            {isRecordTitle && (
              <>
                {" "}&bull; Record: <strong className="text-slate-800 dark:text-slate-200">{log.resourceId}</strong>
              </>
            )}
            .
          </p>

          {types.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[11px] text-slate-400 font-medium">Categories accessed:</span>
              {types.map((type) => (
                <span
                  key={type}
                  className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800/60"
                >
                  {type.trim()}
                </span>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (log.action === "CONSENT_GRANTED") {
      const artefactId = log.resourceId?.startsWith("ARTEFACT") ? log.resourceId : details.artefactId || null;
      const rawTypes = details.grantedHiTypes || "";
      const types = Array.isArray(rawTypes) ? rawTypes : typeof rawTypes === "string" ? rawTypes.split(",") : [];

      return (
        <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
          <p>
            You approved electronic health record sharing
            {artefactId ? (
              <>
                {" "}under Consent Artefact{" "}
                <span className="font-mono text-emerald-700 dark:text-emerald-400 font-medium">
                  #{artefactId}
                </span>
              </>
            ) : (
              "."
            )}
          </p>
          {types.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[11px] text-slate-400 font-medium">Permitted record types:</span>
              {types.map((t: string) => (
                <span
                  key={t}
                  className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60"
                >
                  {t.trim()}
                </span>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (log.action === "CONSENT_REVOKED") {
      const artefactId = log.resourceId || details.artefactId || "Active Artefact";
      return (
        <div className="text-xs text-slate-600 dark:text-slate-300">
          <p>
            You immediately revoked access permissions for Artefact{" "}
            <span className="font-mono text-rose-700 dark:text-rose-400 font-medium">
              #{artefactId}
            </span>
            . All provider session tokens were invalidated under the DPDP Act 2023.
          </p>
        </div>
      );
    }

    if (log.action === "BREAK_GLASS_ACCESS" || log.action === "BREAK_GLASS_OVERRIDE") {
      const reason = details.reason || "Emergency trauma evaluation";
      return (
        <div className="space-y-1 text-xs text-amber-900 dark:text-amber-200">
          <p className="font-medium">
            Emergency protocol invoked without prior patient consent. Time-bound 4-hour clinical access granted.
          </p>
          <p className="text-[11px] text-slate-600 dark:text-slate-400">
            Clinical reason documented: <em className="text-amber-800 dark:text-amber-300">&ldquo;{reason}&rdquo;</em>.
            Incident logged for hospital audit review.
          </p>
        </div>
      );
    }

    if (log.action === "CONSENT_REQUESTED") {
      const purpose = details.purpose === "CAREMGT" ? "Care Management & Clinical Consultation" : details.purpose || "Medical Consultation";
      return (
        <div className="text-xs text-slate-600 dark:text-slate-300">
          <p>
            Healthcare practitioner requested permission to view your clinical records for:{" "}
            <strong className="text-slate-800 dark:text-slate-200">{purpose}</strong>.
          </p>
        </div>
      );
    }

    if (log.action === "MEDICATION_DISPENSED") {
      return (
        <div className="text-xs text-slate-600 dark:text-slate-300">
          <p>
            Pharmacist verified and dispensed prescribed medications against your registered e-Prescription.
          </p>
        </div>
      );
    }

    if (log.action === "LAB_REPORT_SUBMITTED") {
      return (
        <div className="text-xs text-slate-600 dark:text-slate-300">
          <p>
            Diagnostic pathology results published and linked to your ABHA profile as an encrypted FHIR R4 DiagnosticReport.
          </p>
        </div>
      );
    }

    // Clean fallback for any other event without raw JSON
    return (
      <div className="text-xs text-slate-600 dark:text-slate-300">
        <p>
          Recorded action &ldquo;{log.action.replace(/_/g, " ").toLowerCase()}&rdquo; on your health record profile.
        </p>
      </div>
    );
  };

  return (
    <Card glass className="p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Eye className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            Consent Access Audit Trail
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Tamper-evident, cryptographically chained ledger of practitioners who accessed or requested your health records
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Badge variant="teal" size="sm" className="font-mono text-[10px] flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-teal-600 dark:text-teal-400" />
            SHA-256 Chained
          </Badge>
          <span className="text-[11px] text-slate-400">
            DPDP Compliant
          </span>
        </div>
      </div>

      {/* Audit Events List */}
      <div className="space-y-3">
        {logs.length === 0 ? (
          <div className="py-8 text-center space-y-2">
            <ShieldCheck className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              No record access events recorded yet.
            </p>
            <p className="text-[11px] text-slate-400">
              When a doctor, hospital, or pharmacy accesses your records under your approved consent, every transaction will appear here in real time.
            </p>
          </div>
        ) : (
          logs.map((log) => {
            const config = getActionConfig(log.action);
            const isCopied = copiedHash === log.currentHash;

            return (
              <div
                key={log.id}
                className={`p-4 rounded-xl border transition-all duration-200 hover:shadow-sm ${config.accentClass}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  {/* Left: Avatar + Identity + Description */}
                  <div className="flex items-start gap-3">
                    {renderActorAvatar(log)}

                    <div className="space-y-1.5 flex-1">
                      {/* Top status bar */}
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={config.badgeVariant} size="sm" className="flex items-center gap-1 text-[11px]">
                          {config.icon}
                          <span>{config.title}</span>
                        </Badge>

                        <div className="flex items-center gap-1.5 text-xs">
                          <strong className="text-slate-900 dark:text-slate-100 font-semibold">
                            {log.actorName || log.actorRole}
                          </strong>

                          {log.actorSpecialty && (
                            <span className="text-slate-500 dark:text-slate-400">
                              &bull; {log.actorSpecialty}
                            </span>
                          )}

                          {log.actorInstitution && (
                            <span className="text-slate-400 hidden md:inline">
                              at {log.actorInstitution}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Human-crafted description */}
                      {renderHumanDescription(log)}
                    </div>
                  </div>

                  {/* Right: Timestamp & Cryptographic Verification Pill */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 text-slate-400 text-[11px] shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-slate-200/40 dark:border-slate-700/40">
                    <span className="flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {formatDateTime(log.timestamp)}
                    </span>

                    <button
                      onClick={() => handleCopyHash(log.currentHash)}
                      title={`Cryptographic Block Digest: ${log.currentHash}\nClick to copy SHA-256 hash`}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-[10px] font-mono text-teal-700 dark:text-teal-400 hover:border-teal-400 transition-colors"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-600 dark:text-emerald-400 font-sans">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-2.5 h-2.5 text-slate-400" />
                          <span>{log.currentHash.slice(0, 8)}...</span>
                          <Copy className="w-2.5 h-2.5 text-slate-400 ml-0.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Assurance Notice */}
      <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
        <span className="flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
          Verified immutable chain: Every entry is signed with SHA-256 block linking
        </span>
        <span className="hidden sm:inline">
          National Health Authority &bull; ABDM Specs v3.1
        </span>
      </div>
    </Card>
  );
}
