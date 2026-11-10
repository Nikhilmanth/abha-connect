"use client";

import React, { useState } from "react";
import { Download, Trash2, ShieldCheck, CheckCircle2, FileText, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { FormField, Textarea } from "@/components/ui/FormField";
import { exportFhirDataAction, requestErasureAction } from "../actions";

export function DpdpRightsModal() {
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isErasureOpen, setIsErasureOpen] = useState(false);
  const [erasureReason, setErasureReason] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const [isSubmittingErasure, setIsSubmittingErasure] = useState(false);
  const [erasureSuccess, setErasureSuccess] = useState<string | null>(null);

  const handleExportJson = async () => {
    setIsExporting(true);
    try {
      const res = await exportFhirDataAction();
      if (res.success && res.exportPayload) {
        // Trigger browser JSON file download
        const blob = new Blob([JSON.stringify(res.exportPayload, null, 2)], {
          type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `ABHA-Medical-Records-Export-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } finally {
      setIsExporting(false);
      setIsExportOpen(false);
    }
  };

  const handleErasureSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingErasure(true);
    try {
      const res = await requestErasureAction(erasureReason);
      if (res.success) {
        setErasureSuccess(res.message || "");
        setErasureReason("");
      }
    } finally {
      setIsSubmittingErasure(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsExportOpen(true)}
          leftIcon={<Download className="w-4 h-4 text-teal-600 dark:text-teal-400" />}
        >
          Export FHIR Records (JSON)
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setErasureSuccess(null);
            setIsErasureOpen(true);
          }}
          leftIcon={<Trash2 className="w-4 h-4 text-rose-600 dark:text-rose-400" />}
          className="hover:border-rose-300 dark:hover:border-rose-800"
        >
          DPDP Right to Erasure
        </Button>
      </div>

      {/* Export Confirmation Modal */}
      <Modal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        title="Export Personal Health Records (DPDP Act 2023)"
        description="Download your complete aggregated health record in standardized HL7 FHIR R4 format."
      >
        <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300">
          <p>
            Under Section 11 of the <strong>Digital Personal Data Protection Act, 2023</strong>, you have the right to data portability.
          </p>
          <div className="p-3.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs text-teal-900 dark:text-teal-200 space-y-1.5">
            <div className="font-semibold flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-teal-600" />
              <span>Standardized FHIR R4 Bundles Included:</span>
            </div>
            <ul className="list-disc list-inside space-y-1 pl-1 text-[11px]">
              <li>OPConsultations, Clinical notes & Diagnoses</li>
              <li>Diagnostic Reports (Lab results, Reference intervals)</li>
              <li>e-Prescriptions & Medication Dispenses</li>
              <li>Immunization Records & Discharge Summaries</li>
            </ul>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setIsExportOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleExportJson}
              isLoading={isExporting}
              leftIcon={<Download className="w-4 h-4" />}
            >
              Confirm &amp; Download JSON
            </Button>
          </div>
        </div>
      </Modal>

      {/* Erasure Request Modal */}
      <Modal
        isOpen={isErasureOpen}
        onClose={() => setIsErasureOpen(false)}
        title="Request Data Erasure (DPDP Act 2023)"
        description="Exercise your statutory right to erasure of personal health data."
      >
        {erasureSuccess ? (
          <div className="space-y-4 py-2">
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm">Erasure Request Registered</h4>
                <p className="mt-1">{erasureSuccess}</p>
              </div>
            </div>
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setIsErasureOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleErasureSubmit} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Simulated Compliance:</strong> Under the DPDP Act 2023, data fiduciaries must review erasure requests against statutory clinical retention requirements (e.g. medico-legal case history).
              </span>
            </div>

            <FormField label="Reason for Data Erasure (Optional)">
              <Textarea
                value={erasureReason}
                onChange={(e) => setErasureReason(e.target.value)}
                placeholder="Describe your reason or specific records you wish to erase..."
              />
            </FormField>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsErasureOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                isLoading={isSubmittingErasure}
              >
                Submit Erasure Request
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
