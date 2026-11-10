"use client";

import React, { useState } from "react";
import {
  GitBranch,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Download,
  RefreshCw,
  Search,
  Filter,
  Lock,
  ArrowRight,
  Database,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/FormField";
import { verifyAuditChainAction } from "../actions";
import { formatDate } from "@/lib/utils";

interface AuditEventItem {
  id: number | string;
  sequenceNumber: number;
  timestamp: string | Date;
  actorRole: string;
  actorName: string;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  currentHash: string;
  previousHash: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  details?: any;
}

export function AuditLedgerExplorer({ initialEvents }: { initialEvents: AuditEventItem[] }) {
  const [events, setEvents] = useState<AuditEventItem[]>(initialEvents);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    isValid: boolean;
    totalEvents: number;
    brokenIndex?: number;
    reason?: string;
  } | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");

  const handleVerifyIntegrity = async () => {
    setIsVerifying(true);
    setVerificationResult(null);
    try {
      const res = await verifyAuditChainAction();
      if (res.success && res.result) {
        setVerificationResult(res.result);
      }
    } catch {
      setVerificationResult({
        isValid: false,
        totalEvents: events.length,
        reason: "Failed to communicate with verification engine.",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const exportCsv = () => {
    const headers = [
      "Sequence",
      "Timestamp",
      "ActorRole",
      "Action",
      "ResourceType",
      "ResourceId",
      "PreviousHash",
      "CurrentHash",
    ];

    const rows = events.map((e) => [
      e.sequenceNumber,
      new Date(e.timestamp).toISOString(),
      e.actorRole,
      e.action,
      e.resourceType,
      e.resourceId || "",
      e.previousHash,
      e.currentHash,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.map((val) => `"${val}"`).join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ABDM_Audit_Ledger_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredEvents = events.filter((e) => {
    if (roleFilter !== "ALL" && e.actorRole !== roleFilter) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        e.action.toLowerCase().includes(q) ||
        e.actorRole.toLowerCase().includes(q) ||
        e.resourceType.toLowerCase().includes(q) ||
        e.currentHash.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <Card glass className="p-6">
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-rose-600 dark:text-rose-400" />
              Cryptographic SHA-256 Hash-Chained Audit Explorer
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tamper-evident immutable ledger. Each event block links mathematically to the preceding record&apos;s SHA-256 digest.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={exportCsv}
              className="gap-1.5 text-xs border-slate-300 dark:border-slate-700"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </Button>
            <Button
              size="sm"
              variant="primary"
              isLoading={isVerifying}
              onClick={handleVerifyIntegrity}
              className="gap-1.5 text-xs bg-rose-600 hover:bg-rose-700 text-white"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Verify Chain Integrity
            </Button>
          </div>
        </div>

        {/* Verification Status Banner */}
        {verificationResult && (
          <div
            className={`p-4 rounded-xl border flex items-center gap-3 text-xs ${
              verificationResult.isValid
                ? "bg-teal-50 dark:bg-teal-950/40 border-teal-300 dark:border-teal-800 text-teal-900 dark:text-teal-200"
                : "bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200"
            }`}
          >
            {verificationResult.isValid ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" />
                <div>
                  <p className="font-bold">Cryptographic Chain Verification: PASSED (100% Intact)</p>
                  <p className="text-[11px] text-teal-700 dark:text-teal-300">
                    All {verificationResult.totalEvents} cryptographic audit blocks recomputed and verified. Zero tampering, missing links, or hash alterations detected.
                  </p>
                </div>
              </>
            ) : (
              <>
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                <div>
                  <p className="font-bold">Cryptographic Chain Verification: INTEGRITY BREACH DETECTED</p>
                  <p className="text-[11px] text-rose-700 dark:text-rose-300">
                    {verificationResult.reason || `Broken chain link detected at block #${verificationResult.brokenIndex}.`}
                  </p>
                </div>
              </>
            )}
          </div>
        )}

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Input
              id="audit-search"
              placeholder="Search by Action (e.g. CONSENT, DISPENSE, BREAK_GLASS) or Hash..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 text-xs font-mono"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3.5" />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-slate-900 dark:text-slate-100"
          >
            <option value="ALL">All Roles</option>
            <option value="PATIENT">Patient</option>
            <option value="DOCTOR">Doctor</option>
            <option value="PHARMACIST">Pharmacist</option>
            <option value="LAB_TECHNICIAN">Lab Tech</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>

        {/* Hash-Chain Blocks Table */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-2.5 px-3">Block #</th>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Actor & Role</th>
                <th className="py-2.5 px-3">Action</th>
                <th className="py-2.5 px-3">Resource Target</th>
                <th className="py-2.5 px-3">Chained SHA-256 Hashes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredEvents.map((evt) => (
                <tr key={evt.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                  <td className="py-3 px-3 font-mono font-bold text-slate-900 dark:text-slate-100">
                    #{evt.sequenceNumber}
                  </td>
                  <td className="py-3 px-3 text-slate-500 text-[11px]">
                    {formatDate(evt.timestamp)}
                  </td>
                  <td className="py-3 px-3">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{evt.actorName}</p>
                    <Badge variant="indigo" size="sm" className="text-[10px]">
                      {evt.actorRole}
                    </Badge>
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] font-bold text-indigo-700 dark:text-indigo-400">
                    {evt.action}
                  </td>
                  <td className="py-3 px-3 text-slate-500 text-[11px]">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{evt.resourceType}</span>
                    {evt.resourceId && (
                      <p className="text-[10px] text-slate-400 font-mono truncate max-w-[150px]" title={evt.resourceId}>
                        {evt.resourceId.startsWith("ARTEFACT") || evt.resourceId.startsWith("RX") || evt.resourceId.startsWith("LAB") || evt.resourceId.startsWith("CR-")
                          ? evt.resourceId
                          : evt.resourceId.length > 14
                          ? `${evt.resourceId.slice(0, 10)}...`
                          : evt.resourceId}
                      </p>
                    )}
                  </td>
                  <td className="py-3 px-3 font-mono text-[10px] space-y-1">
                    <div className="flex items-center gap-1.5 text-teal-600 dark:text-teal-400">
                      <span className="font-semibold text-slate-400">CURR:</span>
                      <span className="truncate max-w-[150px]">{evt.currentHash}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <span className="font-semibold">PREV:</span>
                      <span className="truncate max-w-[150px]">{evt.previousHash}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  );
}
