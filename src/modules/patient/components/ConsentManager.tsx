"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  ShieldAlert,
  Clock,
  User,
  Building,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Calendar,
  Lock,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { grantConsentAction, denyConsentAction, revokeConsentAction } from "../actions";
import { formatDate } from "@/lib/utils";

export interface ConsentRequestItem {
  id: string;
  requestId: string;
  purpose: string;
  status: string;
  hiTypes: string;
  dateRangeFrom: string | Date;
  dateRangeTo: string | Date;
  expiryDate: string | Date;
  isBreakGlass: boolean;
  breakGlassReason?: string | null;
  requesterName: string;
  requesterSpecialty: string;
  institutionName: string;
  artefactId?: string | null;
}

export function ConsentManager({
  initialRequests,
}: {
  initialRequests: ConsentRequestItem[];
}) {
  const [requests, setRequests] = useState<ConsentRequestItem[]>(initialRequests);
  const [filter, setFilter] = useState<string>("ALL");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const filteredRequests = requests.filter((r) => {
    if (filter === "ALL") return true;
    return r.status === filter;
  });

  const handleGrant = async (req: ConsentRequestItem) => {
    setActionLoadingId(req.id);
    try {
      const res = await grantConsentAction(req.id);
      if (res.success) {
        setRequests((prev) =>
          prev.map((item) =>
            item.id === req.id
              ? { ...item, status: "GRANTED", artefactId: res.artefactId }
              : item
          )
        );
      }
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeny = async (req: ConsentRequestItem) => {
    setActionLoadingId(req.id);
    try {
      const res = await denyConsentAction(req.id);
      if (res.success) {
        setRequests((prev) =>
          prev.map((item) =>
            item.id === req.id ? { ...item, status: "DENIED" } : item
          )
        );
      }
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRevoke = async (req: ConsentRequestItem) => {
    if (!req.artefactId) return;
    setActionLoadingId(req.id);
    try {
      const res = await revokeConsentAction(req.artefactId);
      if (res.success) {
        setRequests((prev) =>
          prev.map((item) =>
            item.id === req.id ? { ...item, status: "REVOKED" } : item
          )
        );
      }
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Electronic Consent Manager
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Control which healthcare providers can access your medical records under ABDM rules
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          {["ALL", "REQUESTED", "GRANTED", "REVOKED"].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filter === st
                  ? "bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              {st === "REQUESTED" ? "Pending" : st === "GRANTED" ? "Active" : st}
            </button>
          ))}
        </div>
      </div>

      {/* Requests List */}
      <div className="space-y-4">
        <AnimatePresence>
          {filteredRequests.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-slate-500 text-sm">
              No consent requests found under filter &quot;{filter}&quot;.
            </div>
          ) : (
            filteredRequests.map((req) => (
              <motion.div
                key={req.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <Card
                  glass
                  className={`p-6 border-l-4 ${
                    req.status === "REQUESTED"
                      ? "border-l-indigo-600"
                      : req.status === "GRANTED"
                      ? "border-l-emerald-600"
                      : req.status === "REVOKED"
                      ? "border-l-red-500"
                      : "border-l-slate-400"
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-3">
                      {/* Status & Purpose Strip */}
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={
                            req.status === "GRANTED"
                              ? "emerald"
                              : req.status === "REQUESTED"
                              ? "indigo"
                              : req.status === "REVOKED"
                              ? "destructive"
                              : "default"
                          }
                          size="sm"
                        >
                          {req.status === "REQUESTED" ? "Awaiting Patient Approval" : req.status}
                        </Badge>

                        <Badge variant="outline" size="sm">
                          Purpose: {req.purpose === "CAREMGT" ? "Care Management" : req.purpose}
                        </Badge>

                        {req.isBreakGlass && (
                          <Badge variant="destructive" size="sm" className="flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            EMERGENCY BREAK-GLASS OVERRIDE
                          </Badge>
                        )}
                      </div>

                      {/* Requester Profile */}
                      <div>
                        <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                          <User className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                          {req.requesterName}
                          <span className="text-xs font-normal text-slate-400">
                            ({req.requesterSpecialty})
                          </span>
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                          <Building className="w-3.5 h-3.5 text-slate-400" />
                          <span>Requesting HIP/HIU: <strong>{req.institutionName}</strong></span>
                        </p>
                      </div>

                      {/* Types & Date Range */}
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="text-slate-500 font-semibold">Requested Types:</span>
                        {req.hiTypes.split(",").map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-[11px]"
                          >
                            {t.trim()}
                          </span>
                        ))}
                      </div>

                      <div className="text-xs text-slate-400 flex flex-wrap items-center gap-4">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          Record Range: {formatDate(req.dateRangeFrom)} – {formatDate(req.dateRangeTo)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          Consent Valid Until: {formatDate(req.expiryDate)}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-2 lg:pt-0 shrink-0">
                      {req.status === "REQUESTED" ? (
                        <>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleGrant(req)}
                            isLoading={actionLoadingId === req.id}
                            leftIcon={<CheckCircle2 className="w-4 h-4" />}
                          >
                            Approve Access
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeny(req)}
                            isLoading={actionLoadingId === req.id}
                            leftIcon={<XCircle className="w-4 h-4" />}
                          >
                            Deny
                          </Button>
                        </>
                      ) : req.status === "GRANTED" ? (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleRevoke(req)}
                          isLoading={actionLoadingId === req.id}
                          leftIcon={<RotateCcw className="w-4 h-4" />}
                        >
                          Revoke Access Immediately
                        </Button>
                      ) : (
                        <span className="text-xs text-slate-400 italic">No further actions</span>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
