"use client";

import React, { useState } from "react";
import {
  FlaskConical,
  CheckCircle2,
  AlertTriangle,
  Clock,
  FileText,
  Upload,
  User,
  Building,
  Sparkles,
  ChevronDown,
  ChevronUp,
  FileCheck,
  Search,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { FormField, Input, Textarea } from "@/components/ui/FormField";
import { submitLabReportAction } from "../actions";
import { formatDate } from "@/lib/utils";

interface LabResultItem {
  parameter: string;
  value: string;
  unit: string;
  referenceRange: string;
  isAbnormal: boolean;
  interpretation: "Normal" | "High" | "Low" | "Critical";
}

interface LabOrderItem {
  id: string;
  orderNumber: string;
  testNames: string;
  clinicalNotes?: string | null;
  status: string;
  createdAt: string | Date;
  patient: {
    id: string;
    name: string;
    abhaNumber: string;
    gender: string;
    yearOfBirth: number;
  };
  doctor: {
    name: string;
    hprId: string;
    specialty: string;
    facility: string;
  };
  lab: {
    name: string;
    hfrId: string;
  };
  report?: {
    id: string;
    results: LabResultItem[];
    technicianNotes?: string | null;
    hasAbnormalValues: boolean;
    pdfReportUrl?: string | null;
    reportedAt: string | Date;
  } | null;
}

const DEFAULT_LIPID_TEMPLATE: LabResultItem[] = [
  {
    parameter: "Total Cholesterol",
    value: "218",
    unit: "mg/dL",
    referenceRange: "< 200 mg/dL",
    isAbnormal: true,
    interpretation: "High",
  },
  {
    parameter: "HDL Cholesterol",
    value: "42",
    unit: "mg/dL",
    referenceRange: "> 40 mg/dL",
    isAbnormal: false,
    interpretation: "Normal",
  },
  {
    parameter: "LDL Cholesterol",
    value: "145",
    unit: "mg/dL",
    referenceRange: "< 100 mg/dL",
    isAbnormal: true,
    interpretation: "High",
  },
  {
    parameter: "Triglycerides",
    value: "155",
    unit: "mg/dL",
    referenceRange: "< 150 mg/dL",
    isAbnormal: true,
    interpretation: "High",
  },
];

export function LabOrdersManager({ initialOrders }: { initialOrders: LabOrderItem[] }) {
  const [orders, setOrders] = useState<LabOrderItem[]>(initialOrders);
  const [activeFilter, setActiveFilter] = useState<"ALL" | "ORDERED" | "COMPLETED">("ALL");
  const [searchTerm, setSearchTerm] = useState("");

  // Result entry state
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [results, setResults] = useState<LabResultItem[]>(DEFAULT_LIPID_TEMPLATE);
  const [technicianNotes, setTechnicianNotes] = useState(
    "Specimen received in good condition. Sample processed on automated analyzer. Borderline dyslipidemia noted."
  );
  const [simulatedPdfName, setSimulatedPdfName] = useState<string>("Lab_Investigation_Report.pdf");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const filteredOrders = orders.filter((o) => {
    if (activeFilter !== "ALL" && o.status !== activeFilter) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.patient.name.toLowerCase().includes(q) ||
        o.patient.abhaNumber.toLowerCase().includes(q) ||
        o.testNames.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleOpenResultEntry = (order: LabOrderItem) => {
    setSelectedOrderId(order.id);
    setSubmitError(null);
    setSubmitSuccess(null);

    // If order already has report, populate results from report
    if (order.report) {
      setResults(order.report.results);
      setTechnicianNotes(order.report.technicianNotes || "");
    } else {
      setResults(DEFAULT_LIPID_TEMPLATE);
    }
  };

  const handleParameterChange = (
    index: number,
    field: keyof LabResultItem,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    val: any
  ) => {
    setResults((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: val };

      // Auto calculate abnormality if value changed
      if (field === "value") {
        const num = parseFloat(val);
        if (!isNaN(num)) {
          if (updated[index].parameter === "Total Cholesterol") {
            updated[index].isAbnormal = num > 200;
            updated[index].interpretation = num > 240 ? "Critical" : num > 200 ? "High" : "Normal";
          } else if (updated[index].parameter === "LDL Cholesterol") {
            updated[index].isAbnormal = num > 100;
            updated[index].interpretation = num > 160 ? "Critical" : num > 100 ? "High" : "Normal";
          } else if (updated[index].parameter === "Triglycerides") {
            updated[index].isAbnormal = num > 150;
            updated[index].interpretation = num > 200 ? "High" : "Normal";
          }
        }
      }

      return updated;
    });
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderId) return;

    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    try {
      const payload = {
        labOrderId: selectedOrderId,
        results,
        technicianNotes,
        pdfReportUrl: `/uploads/${simulatedPdfName}`,
      };

      const res = await submitLabReportAction(payload);
      if (res.success) {
        setSubmitSuccess("Diagnostic report signed & published! FHIR R4 DiagnosticReport bundle created and added to patient's ABHA timeline.");
        // Update local state
        setOrders((prev) =>
          prev.map((o) =>
            o.id === selectedOrderId
              ? {
                  ...o,
                  status: "COMPLETED",
                  report: {
                    id: res.reportId || "new-rep",
                    results,
                    technicianNotes,
                    hasAbnormalValues: results.some((r) => r.isAbnormal),
                    pdfReportUrl: `/uploads/${simulatedPdfName}`,
                    reportedAt: new Date().toISOString(),
                  },
                }
              : o
          )
        );
      } else {
        setSubmitError(res.error || "Failed to submit diagnostic report.");
      }
    } catch {
      setSubmitError("An error occurred while publishing the report.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Header Card */}
      <Card glass className="p-6">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                ABDM Diagnostic Orders & Laboratory Investigation Ledger
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Fulfill clinical investigation requisitions with automated physiological reference checks and FHIR DiagnosticReport bundles.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveFilter("ALL")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  activeFilter === "ALL"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                All Orders ({orders.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter("ORDERED")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  activeFilter === "ORDERED"
                    ? "bg-amber-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                Pending ({orders.filter((o) => o.status !== "COMPLETED").length})
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter("COMPLETED")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  activeFilter === "COMPLETED"
                    ? "bg-teal-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                Completed ({orders.filter((o) => o.status === "COMPLETED").length})
              </button>
            </div>
          </div>

          <div className="relative">
            <Input
              id="lab-orders-search"
              placeholder="Search by Order ID (e.g. LAB-2026-4431), Patient Name, ABHA, or Test..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 text-xs"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3.5" />
          </div>
        </div>
      </Card>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            No diagnostic orders match the current filter.
          </div>
        ) : (
          filteredOrders.map((order) => {
            const isSelected = selectedOrderId === order.id;
            const isCompleted = order.status === "COMPLETED";

            return (
              <Card
                key={order.id}
                className={`transition-all border-2 ${
                  isSelected
                    ? "border-indigo-500 shadow-md"
                    : isCompleted
                    ? "border-teal-200 dark:border-teal-950/60"
                    : "border-amber-200 dark:border-amber-950/60"
                }`}
              >
                <CardHeader className="pb-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-base font-bold text-slate-900 dark:text-slate-100">
                          {order.orderNumber}
                        </span>
                        {isCompleted ? (
                          <Badge variant="teal" size="sm" className="gap-1 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Completed & Reported
                          </Badge>
                        ) : (
                          <Badge variant="saffron" size="sm" className="gap-1 font-semibold">
                            <Clock className="w-3.5 h-3.5" /> Sample In-Process
                          </Badge>
                        )}
                        {order.report?.hasAbnormalValues && (
                          <Badge variant="destructive" size="sm" className="gap-1">
                            <AlertTriangle className="w-3 h-3" /> Abnormalities Flagged
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-indigo-950 dark:text-indigo-200 mt-1">
                        {order.testNames}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant={isSelected ? "outline" : isCompleted ? "ghost" : "primary"}
                        onClick={() => handleOpenResultEntry(order)}
                        className={`text-xs gap-1.5 ${
                          !isCompleted && !isSelected ? "bg-indigo-600 hover:bg-indigo-700 text-white" : ""
                        }`}
                      >
                        {isCompleted ? (
                          <>
                            <FileText className="w-3.5 h-3.5 text-teal-600" />
                            {isSelected ? "Hide Report" : "Inspect Report"}
                          </>
                        ) : (
                          <>
                            <FlaskConical className="w-3.5 h-3.5" />
                            {isSelected ? "Close Entry" : "Enter Results"}
                          </>
                        )}
                        {isSelected ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="pt-0 space-y-4">
                  {/* Order Metadata summary */}
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400 py-2 border-y border-slate-100 dark:border-slate-800">
                    <div>
                      Citizen: <strong className="text-slate-700 dark:text-slate-300">{order.patient.name}</strong> ({order.patient.gender}, YOB {order.patient.yearOfBirth})
                    </div>
                    <div>
                      ABHA: <strong className="font-mono text-slate-700 dark:text-slate-300">{order.patient.abhaNumber}</strong>
                    </div>
                    <div>
                      Ordered by: <strong>{order.doctor.name}</strong> ({order.doctor.facility})
                    </div>
                    <div>Date: {formatDate(order.createdAt)}</div>
                  </div>

                  {/* Expanded Result Entry or Report View */}
                  {isSelected && (
                    <div className="pt-2 space-y-4">
                      {isCompleted && order.report ? (
                        /* Completed Report Inspection */
                        <div className="space-y-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                              <FileCheck className="w-4 h-4 text-teal-600" />
                              Finalized Diagnostic Report & Observations
                            </h4>
                            <span className="text-[11px] text-slate-500">
                              Reported on {formatDate(order.report.reportedAt)}
                            </span>
                          </div>

                          <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                            <table className="w-full text-left text-xs">
                              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                                <tr>
                                  <th className="py-2 px-3">Investigation Parameter</th>
                                  <th className="py-2 px-3">Result Value</th>
                                  <th className="py-2 px-3">Unit</th>
                                  <th className="py-2 px-3">Reference Interval</th>
                                  <th className="py-2 px-3">Status</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {order.report.results.map((r, idx) => (
                                  <tr key={idx} className="hover:bg-white/50 dark:hover:bg-slate-800/50">
                                    <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100">{r.parameter}</td>
                                    <td className="py-2.5 px-3 font-bold">{r.value}</td>
                                    <td className="py-2.5 px-3 text-slate-500">{r.unit}</td>
                                    <td className="py-2.5 px-3 text-slate-500">{r.referenceRange}</td>
                                    <td className="py-2.5 px-3">
                                      {r.isAbnormal ? (
                                        <Badge variant="destructive" size="sm" className="font-semibold">
                                          {r.interpretation}
                                        </Badge>
                                      ) : (
                                        <Badge variant="teal" size="sm">
                                          Normal
                                        </Badge>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          {order.report.technicianNotes && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 italic bg-white dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                              &ldquo;{order.report.technicianNotes}&rdquo;
                            </p>
                          )}
                        </div>
                      ) : (
                        /* New Result Entry Form */
                        <form onSubmit={handleSubmitReport} className="p-5 rounded-2xl bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-800 space-y-4">
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-bold text-indigo-950 dark:text-indigo-200 flex items-center gap-2">
                              <FlaskConical className="w-4 h-4 text-indigo-600" />
                              Structured Parameter Result Entry
                            </h4>
                            <span className="text-[11px] text-slate-500">Live Abnormality Interpretation Engine</span>
                          </div>

                          {/* Dynamic Parameters Table */}
                          <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden bg-white dark:bg-slate-900">
                            <table className="w-full text-left text-xs">
                              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                                <tr>
                                  <th className="py-2.5 px-3">Parameter Name</th>
                                  <th className="py-2.5 px-3">Observed Value</th>
                                  <th className="py-2.5 px-3">Unit</th>
                                  <th className="py-2.5 px-3">Normal Range</th>
                                  <th className="py-2.5 px-3">Interpretation</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {results.map((param, idx) => (
                                  <tr key={idx}>
                                    <td className="py-2 px-3 font-semibold text-slate-800 dark:text-slate-200">
                                      {param.parameter}
                                    </td>
                                    <td className="py-2 px-3">
                                      <input
                                        type="text"
                                        value={param.value}
                                        onChange={(e) => handleParameterChange(idx, "value", e.target.value)}
                                        className="w-24 text-xs font-bold rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-slate-900 dark:text-slate-100"
                                      />
                                    </td>
                                    <td className="py-2 px-3 text-slate-500">{param.unit}</td>
                                    <td className="py-2 px-3 text-slate-500">{param.referenceRange}</td>
                                    <td className="py-2 px-3">
                                      {param.isAbnormal ? (
                                        <Badge variant="destructive" size="sm" className="font-semibold">
                                          {param.interpretation}
                                        </Badge>
                                      ) : (
                                        <Badge variant="teal" size="sm">
                                          Normal
                                        </Badge>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormField label="Technician Clinical Notes & Observations">
                              <Textarea
                                id="technician-notes"
                                rows={2}
                                value={technicianNotes}
                                onChange={(e) => setTechnicianNotes(e.target.value)}
                                className="text-xs"
                              />
                            </FormField>

                            <FormField label="Attached PDF Report Document">
                              <div className="flex items-center gap-2">
                                <Input
                                  id="pdf-name"
                                  value={simulatedPdfName}
                                  onChange={(e) => setSimulatedPdfName(e.target.value)}
                                  className="text-xs font-mono"
                                />
                                <Badge variant="outline" size="sm" className="shrink-0 gap-1 text-[11px]">
                                  <Upload className="w-3 h-3" /> Auto-Signed
                                </Badge>
                              </div>
                            </FormField>
                          </div>

                          {submitError && (
                            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 text-xs border border-rose-200 dark:border-rose-800">
                              {submitError}
                            </div>
                          )}

                          {submitSuccess && (
                            <div className="p-3 rounded-lg bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 text-xs border border-teal-200 dark:border-teal-800 flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4 shrink-0 text-teal-600" />
                              {submitSuccess}
                            </div>
                          )}

                          <div className="flex justify-end gap-3 pt-2">
                            <Button
                              type="submit"
                              variant="primary"
                              isLoading={isSubmitting}
                              className="gap-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              Finalize & Issue DiagnosticReport FHIR Bundle
                            </Button>
                          </div>
                        </form>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
