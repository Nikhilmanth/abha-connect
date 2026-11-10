"use client";

import React, { useState } from "react";
import {
  FileText,
  Lock,
  Building,
  Calendar,
  User,
  Search,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { FhirBundleViewer } from "@/components/fhir/FhirBundleViewer";
import { formatDate } from "@/lib/utils";

export interface DecryptedPatientRecord {
  id: string;
  recordType: string;
  title: string;
  recordDate: string | Date;
  institutionName: string;
  practitionerName?: string | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  fhirBundle: any;
}

export function PatientRecordViewer({
  records,
  consentArtefactId,
  patientName,
}: {
  records: DecryptedPatientRecord[];
  consentArtefactId?: string;
  patientName: string;
}) {
  const [selectedRecord, setSelectedRecord] = useState<DecryptedPatientRecord | null>(null);
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredRecords = records.filter((rec) => {
    if (typeFilter !== "ALL" && rec.recordType !== typeFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        rec.title.toLowerCase().includes(q) ||
        rec.institutionName.toLowerCase().includes(q) ||
        rec.recordType.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Consent Security Strip */}
      <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span className="font-semibold text-emerald-900 dark:text-emerald-200">
            Records Decrypted Under Active ABDM Consent Artefact:
          </span>
          <span className="font-mono bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-700 font-bold text-emerald-800 dark:text-emerald-300">
            {consentArtefactId || "ARTEFACT-VERIFIED"}
          </span>
        </div>
        <Badge variant="emerald" size="sm">
          {records.length} Unified Records
        </Badge>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search records by title, clinic, diagnosis..."
            className="w-full rounded-xl pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:border-teal-600"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          {["ALL", "OPConsultation", "DiagnosticReport", "Prescription", "DischargeSummary"].map(
            (t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  typeFilter === t
                    ? "bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-300 shadow-xs"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                {t === "ALL" ? "All Records" : t}
              </button>
            )
          )}
        </div>
      </div>

      {/* Records Cards List */}
      <div className="space-y-3">
        {filteredRecords.length === 0 ? (
          <Card glass className="p-8 text-center text-xs text-slate-500">
            No health records matching your filters.
          </Card>
        ) : (
          filteredRecords.map((rec) => (
            <Card
              key={rec.id}
              glass
              hoverEffect
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Badge variant="teal" size="sm">
                    {rec.recordType}
                  </Badge>
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatDate(rec.recordDate)}
                  </span>
                  <span className="text-[10px] font-mono text-teal-700 dark:text-teal-400 flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    AES-256 Decrypted
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {rec.title}
                </h4>

                <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <Building className="w-3.5 h-3.5 text-slate-400" />
                    {rec.institutionName}
                  </span>
                  {rec.practitionerName && (
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {rec.practitionerName}
                    </span>
                  )}
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedRecord(rec)}
                rightIcon={<ExternalLink className="w-3.5 h-3.5" />}
              >
                Inspect FHIR R4
              </Button>
            </Card>
          ))
        )}
      </div>

      {/* Full Record Modal Preview */}
      {selectedRecord && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedRecord(null)}
          maxWidth="3xl"
          title={`Clinical Record: ${selectedRecord.title}`}
          description={`Patient: ${patientName} • Originating HIP: ${selectedRecord.institutionName}`}
        >
          <FhirBundleViewer
            bundle={selectedRecord.fhirBundle}
            title={selectedRecord.title}
            recordType={selectedRecord.recordType}
            facilityName={selectedRecord.institutionName}
            recordDate={selectedRecord.recordDate}
          />
        </Modal>
      )}
    </div>
  );
}
