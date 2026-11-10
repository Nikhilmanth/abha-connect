"use client";

import React, { useState } from "react";
import {
  Pill,
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Building,
  User,
  ShieldCheck,
  FileCheck,
  Calendar,
  Layers,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { FormField, Input, Textarea } from "@/components/ui/FormField";
import { lookupPrescriptionAction, dispenseMedicationAction } from "../actions";
import { formatDate } from "@/lib/utils";

interface MedicationItem {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

interface PrescriptionDetails {
  id: string;
  prescriptionCode: string;
  createdAt: string | Date;
  diagnosis: string;
  instructions?: string | null;
  isDispensed: boolean;
  medications: MedicationItem[];
  patient: {
    id: string;
    name: string;
    abhaNumber: string;
    gender: string;
    yearOfBirth: number;
    district: string;
    state: string;
  };
  doctor: {
    name: string;
    hprId: string;
    specialty: string;
    medicalCouncil: string;
    institutionName: string;
  };
  dispenses: Array<{
    id: string;
    batchNumber: string;
    status: string;
    dispensedBy: string;
    pharmacyName: string;
    dispensedAt: string | Date;
    notes?: string | null;
  }>;
}

const DEMO_PRESCRIPTION_CODES = [
  { label: "Hypertension e-Prescription (Rahul Sharma)", code: "RX-2026-98124" },
  { label: "Search by ABHA", code: "91-4821-9042-1102" },
];

export function PrescriptionVerification() {
  const [query, setQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [prescription, setPrescription] = useState<PrescriptionDetails | null>(null);

  // Dispense Form State
  const [batchNumber, setBatchNumber] = useState(`BATCH-2026-${Math.floor(1000 + Math.random() * 9000)}`);
  const [expiryDate, setExpiryDate] = useState("2027-12-31");
  const [pharmacistNotes, setPharmacistNotes] = useState("Verified patient identity via ABHA. Label instructions provided.");
  const [dispenseStatus, setDispenseStatus] = useState<"DISPENSED" | "PARTIALLY_DISPENSED">("DISPENSED");
  const [isDispensing, setIsDispensing] = useState(false);
  const [dispenseSuccess, setDispenseSuccess] = useState<string | null>(null);
  const [dispenseError, setDispenseError] = useState<string | null>(null);

  const handleSearch = async (overrideQuery?: string) => {
    const q = (overrideQuery ?? query).trim();
    if (!q) {
      setSearchError("Please enter a prescription code or ABHA number.");
      return;
    }

    setIsSearching(true);
    setSearchError(null);
    setDispenseSuccess(null);
    setDispenseError(null);

    try {
      const res = await lookupPrescriptionAction(q);
      if (res.success && res.prescription) {
        setPrescription(res.prescription as unknown as PrescriptionDetails);
      } else {
        setPrescription(null);
        setSearchError(res.error || "No prescription found.");
      }
    } catch {
      setSearchError("An error occurred during verification lookup.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleDispense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prescription) return;

    setIsDispensing(true);
    setDispenseError(null);
    setDispenseSuccess(null);

    try {
      const payload = {
        prescriptionId: prescription.id,
        batchNumber,
        expiryDate,
        status: dispenseStatus,
        items: prescription.medications.map((m) => ({
          medicationName: m.name,
          dosage: m.dosage,
          quantityDispensed: 30, // 30 units standard 1-month fulfillment
          notes: m.instructions || "",
        })),
        pharmacistNotes,
      };

      const res = await dispenseMedicationAction(payload);
      if (res.success) {
        setDispenseSuccess(`Dispensation recorded! FHIR MedicationDispense bundle generated and synchronized with patient's ABHA timeline.`);
        // Refresh prescription data
        await handleSearch(prescription.prescriptionCode);
      } else {
        setDispenseError(res.error || "Failed to process dispensation.");
      }
    } catch {
      setDispenseError("An unexpected error occurred during fulfillment.");
    } finally {
      setIsDispensing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Header Card */}
      <Card glass className="p-6">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Pill className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                ABDM e-Prescription Verification & Dispensation Engine
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Authenticate digitally signed prescriptions issued by verified HPR doctors and record FHIR MedicationDispense artefacts.
              </p>
            </div>
            <Badge variant="teal" size="sm">
              Pharmacy Node Active
            </Badge>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Input
                id="prescription-search-input"
                placeholder="Enter e-Prescription Code (e.g. RX-2026-98124) or Patient ABHA"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10 font-mono text-sm"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            </div>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSearching}
              className="gap-2 shrink-0 bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              <Search className="w-4 h-4" />
              Verify Prescription
            </Button>
          </form>

          {/* Demo Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Quick Tests:
            </span>
            {DEMO_PRESCRIPTION_CODES.map((chip) => (
              <button
                key={chip.code}
                type="button"
                onClick={() => {
                  setQuery(chip.code);
                  handleSearch(chip.code);
                }}
                className="text-xs px-2.5 py-1 rounded-full bg-slate-100 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-indigo-950/50 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors border border-slate-200 dark:border-slate-700"
              >
                {chip.label} ({chip.code})
              </button>
            ))}
          </div>

          {searchError && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 text-xs border border-rose-200 dark:border-rose-800">
              {searchError}
            </div>
          )}
        </div>
      </Card>

      {/* Verified Prescription Result */}
      {prescription && (
        <div className="space-y-6">
          <Card
            className={`border-2 ${
              prescription.isDispensed
                ? "border-slate-300 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-900/40"
                : "border-teal-500/50 bg-teal-50/10 dark:bg-teal-950/10"
            }`}
          >
            <CardHeader className="pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-lg font-bold text-slate-900 dark:text-slate-100">
                      {prescription.prescriptionCode}
                    </span>
                    {prescription.isDispensed ? (
                      <Badge variant="default" size="sm" className="gap-1 bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" /> Fully Dispensed
                      </Badge>
                    ) : (
                      <Badge variant="teal" size="sm" className="gap-1 font-semibold">
                        <Clock className="w-3.5 h-3.5" /> Pending Fulfillment
                      </Badge>
                    )}
                    <Badge variant="indigo" size="sm">
                      Signed via HPR
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Prescribed on {formatDate(prescription.createdAt)} &bull; Diagnosis: <strong className="text-slate-700 dark:text-slate-300">{prescription.diagnosis}</strong>
                  </p>
                </div>

                <div className="text-left sm:text-right text-xs space-y-0.5">
                  <div className="text-slate-500">Patient: <strong className="text-slate-900 dark:text-slate-100">{prescription.patient.name}</strong></div>
                  <div className="font-mono text-[11px] text-slate-400">ABHA: {prescription.patient.abhaNumber}</div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-6 space-y-6">
              {/* Prescriber Information Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs">
                <div className="space-y-1">
                  <div className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-indigo-500" /> Prescribed By
                  </div>
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{prescription.doctor.name}</p>
                  <p className="text-slate-500">{prescription.doctor.specialty} &bull; {prescription.doctor.medicalCouncil}</p>
                  <p className="font-mono text-slate-400 text-[11px]">HPR: {prescription.doctor.hprId}</p>
                </div>
                <div className="space-y-1">
                  <div className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Building className="w-4 h-4 text-teal-500" /> Issuing Facility
                  </div>
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{prescription.doctor.institutionName}</p>
                  {prescription.instructions && (
                    <p className="text-slate-500 italic mt-1">&ldquo;{prescription.instructions}&rdquo;</p>
                  )}
                </div>
              </div>

              {/* Prescribed Medications Table */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-500" />
                  Prescribed Medications ({prescription.medications.length})
                </h4>

                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="py-2.5 px-4">Medication Name</th>
                        <th className="py-2.5 px-4">Dosage</th>
                        <th className="py-2.5 px-4">Frequency</th>
                        <th className="py-2.5 px-4">Duration</th>
                        <th className="py-2.5 px-4">Patient Instructions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {prescription.medications.map((med, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-slate-100">{med.name}</td>
                          <td className="py-3 px-4">{med.dosage}</td>
                          <td className="py-3 px-4 font-medium text-indigo-600 dark:text-indigo-400">{med.frequency}</td>
                          <td className="py-3 px-4">{med.duration}</td>
                          <td className="py-3 px-4 text-slate-500 italic">{med.instructions || "As directed by physician"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Dispensation Action Form (Only if not already fully dispensed) */}
              {!prescription.isDispensed ? (
                <form onSubmit={handleDispense} className="p-5 rounded-2xl bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-indigo-950 dark:text-indigo-200 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-teal-600" />
                      Fulfill & Dispense Prescription
                    </h4>
                    <span className="text-[11px] text-slate-500">Automated FHIR R4 Bundle Construction</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <FormField label="Batch Number" required>
                      <Input
                        id="batch-number"
                        value={batchNumber}
                        onChange={(e) => setBatchNumber(e.target.value)}
                        placeholder="BATCH-2026-X"
                        className="font-mono text-xs"
                      />
                    </FormField>

                    <FormField label="Batch Expiry Date" required>
                      <Input
                        id="expiry-date"
                        type="date"
                        value={expiryDate}
                        onChange={(e) => setExpiryDate(e.target.value)}
                        className="text-xs"
                      />
                    </FormField>

                    <FormField label="Dispense Status" required>
                      <select
                        id="dispense-status"
                        value={dispenseStatus}
                        onChange={(e) => setDispenseStatus(e.target.value as "DISPENSED" | "PARTIALLY_DISPENSED")}
                        className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-slate-900 dark:text-slate-100"
                      >
                        <option value="DISPENSED">Full Dispensation (Complete Order)</option>
                        <option value="PARTIALLY_DISPENSED">Partial Dispensation</option>
                      </select>
                    </FormField>
                  </div>

                  <FormField label="Pharmacist Clinical Notes & Verification Stamp">
                    <Textarea
                      id="pharmacist-notes"
                      rows={2}
                      value={pharmacistNotes}
                      onChange={(e) => setPharmacistNotes(e.target.value)}
                      placeholder="Add notes, manufacturer batch details, or allergy checks..."
                      className="text-xs"
                    />
                  </FormField>

                  {dispenseError && (
                    <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 text-xs border border-rose-200 dark:border-rose-800">
                      {dispenseError}
                    </div>
                  )}

                  {dispenseSuccess && (
                    <div className="p-3 rounded-lg bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 text-xs border border-teal-200 dark:border-teal-800 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-teal-600" />
                      {dispenseSuccess}
                    </div>
                  )}

                  <div className="flex justify-end gap-3 pt-2">
                    <Button
                      type="submit"
                      variant="primary"
                      isLoading={isDispensing}
                      className="gap-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Confirm Dispense & Sign FHIR Artefact
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-500 shrink-0" />
                  This prescription has been completely fulfilled. Check the dispensation history below.
                </div>
              )}

              {/* Past Dispensation History */}
              {prescription.dispenses.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Dispensation Log ({prescription.dispenses.length})
                  </h4>
                  <div className="space-y-2">
                    {prescription.dispenses.map((d) => (
                      <div
                        key={d.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs gap-2"
                      >
                        <div>
                          <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                            Batch: {d.batchNumber}
                          </span>
                          <span className="text-slate-500 ml-2">by {d.dispensedBy} ({d.pharmacyName})</span>
                          {d.notes && <p className="text-[11px] text-slate-400 mt-0.5">{d.notes}</p>}
                        </div>
                        <div className="text-slate-500 text-[11px] shrink-0">
                          {formatDate(d.dispensedAt)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
