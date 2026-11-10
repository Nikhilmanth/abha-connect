"use client";

import React, { useState } from "react";
import {
  Stethoscope,
  Plus,
  Trash2,
  CheckCircle2,
  Printer,
  Pill,
  FlaskConical,
  Activity,
  FileCheck,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { FormField, Input, Textarea } from "@/components/ui/FormField";
import { createEncounterAction } from "../actions";

interface PrescriptionItem {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export function ClinicalEncounterForm({
  patientAbha,
  patientName,
  onSuccess,
}: {
  patientAbha: string;
  patientName: string;
  onSuccess?: () => void;
}) {
  const [diagnosis, setDiagnosis] = useState("Stage 1 Essential Hypertension (ICD-10 I10)");
  const [chiefComplaints, setChiefComplaints] = useState("Mild headache, occasional dizziness for 2 weeks");
  const [clinicalNotes, setClinicalNotes] = useState("Advised 30 mins brisk walking daily, low sodium diet.");

  // Vitals
  const [systolic, setSystolic] = useState("130");
  const [diastolic, setDiastolic] = useState("84");
  const [heartRate, setHeartRate] = useState("72");
  const [temperature, setTemperature] = useState("98.4");

  // Prescriptions
  const [medications, setMedications] = useState<PrescriptionItem[]>([
    {
      name: "Telmisartan 40mg",
      dosage: "1 Tab",
      frequency: "Once daily (Morning)",
      duration: "30 Days",
      instructions: "Take after breakfast with water",
    },
  ]);

  // Lab orders
  const [labTests, setLabTests] = useState("Lipid Profile, Serum Creatinine");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summaryData, setSummaryData] = useState<{
    prescriptionCode?: string | null;
    contextReference?: string;
  } | null>(null);

  const addMedication = () => {
    setMedications((prev) => [
      ...prev,
      {
        name: "",
        dosage: "1 Tab",
        frequency: "Twice daily",
        duration: "5 Days",
        instructions: "",
      },
    ]);
  };

  const removeMedication = (idx: number) => {
    setMedications((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateMedication = (idx: number, field: keyof PrescriptionItem, val: string) => {
    setMedications((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await createEncounterAction({
        patientAbha,
        diagnosis,
        chiefComplaints,
        clinicalNotes,
        vitals: {
          systolic: Number(systolic),
          diastolic: Number(diastolic),
          heartRate: Number(heartRate),
          temperature: Number(temperature),
        },
        prescriptions: medications.filter((m) => m.name.trim().length > 0),
        labTestsOrdered: labTests,
      });

      if (res.success) {
        setSummaryData({
          prescriptionCode: res.prescriptionCode,
          contextReference: res.contextReference,
        });
        onSuccess?.();
      } else {
        setError(res.error || "Failed to create encounter.");
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Card glass className="p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <CardTitle>Document Clinical Encounter</CardTitle>
          </div>
          <CardDescription>
            Patient: <strong>{patientName}</strong> ({patientAbha})
          </CardDescription>
        </div>

        {summaryData && (
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrint}
            leftIcon={<Printer className="w-4 h-4 text-slate-500" />}
          >
            Print Encounter Summary
          </Button>
        )}
      </div>

      {summaryData ? (
        <div className="p-6 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 space-y-4">
          <div className="flex items-center gap-2.5 text-teal-900 dark:text-teal-200 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5 text-teal-600" />
            <span>Encounter Successfully Documented & Encrypted (FHIR R4)</span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-slate-400 uppercase font-semibold text-[10px]">
                Care Context Reference
              </span>
              <div className="font-mono font-bold text-slate-800 dark:text-slate-200 text-sm">
                {summaryData.contextReference}
              </div>
            </div>
            {summaryData.prescriptionCode && (
              <div>
                <span className="text-slate-400 uppercase font-semibold text-[10px]">
                  Digital e-Prescription Code
                </span>
                <div className="font-mono font-bold text-teal-700 dark:text-teal-400 text-sm">
                  {summaryData.prescriptionCode}
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 flex gap-3">
            <Button
              variant="primary"
              size="sm"
              onClick={() => setSummaryData(null)}
            >
              Document Another Visit
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-xs">
              {error}
            </div>
          )}

          {/* Section 1: Clinical Assessment */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400 flex items-center gap-1.5">
              <span>1. Diagnosis & Clinical Assessment</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Diagnosis (ICD-10 Style) *" required>
                <Input
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="e.g. Type 2 Diabetes Mellitus (E11)"
                  required
                />
              </FormField>

              <FormField label="Chief Complaints *" required>
                <Input
                  value={chiefComplaints}
                  onChange={(e) => setChiefComplaints(e.target.value)}
                  placeholder="e.g. Persistent cough, fever for 3 days"
                  required
                />
              </FormField>
            </div>
          </div>

          {/* Section 2: Recorded Vitals */}
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              <span>2. Recorded Physiological Vitals</span>
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <FormField label="Systolic BP (mmHg)">
                <Input
                  type="number"
                  value={systolic}
                  onChange={(e) => setSystolic(e.target.value)}
                />
              </FormField>
              <FormField label="Diastolic BP (mmHg)">
                <Input
                  type="number"
                  value={diastolic}
                  onChange={(e) => setDiastolic(e.target.value)}
                />
              </FormField>
              <FormField label="Pulse (BPM)">
                <Input
                  type="number"
                  value={heartRate}
                  onChange={(e) => setHeartRate(e.target.value)}
                />
              </FormField>
              <FormField label="Temperature (°F)">
                <Input
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value)}
                />
              </FormField>
            </div>
          </div>

          {/* Section 3: e-Prescriptions */}
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                <Pill className="w-3.5 h-3.5" />
                <span>3. Digital e-Prescriptions ({medications.length})</span>
              </h4>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addMedication}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                className="text-xs h-7"
              >
                Add Medicine
              </Button>
            </div>

            <div className="space-y-3">
              {medications.map((med, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 space-y-3 text-xs"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div className="sm:col-span-2">
                      <label className="text-[10px] uppercase font-bold text-slate-500">
                        Medicine Name & Strength *
                      </label>
                      <Input
                        value={med.name}
                        onChange={(e) => updateMedication(idx, "name", e.target.value)}
                        placeholder="e.g. Metformin 500mg"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-500">
                        Frequency
                      </label>
                      <Input
                        value={med.frequency}
                        onChange={(e) => updateMedication(idx, "frequency", e.target.value)}
                        placeholder="e.g. Twice daily"
                      />
                    </div>
                    <div className="flex items-end gap-2">
                      <div className="flex-1">
                        <label className="text-[10px] uppercase font-bold text-slate-500">
                          Duration
                        </label>
                        <Input
                          value={med.duration}
                          onChange={(e) => updateMedication(idx, "duration", e.target.value)}
                          placeholder="e.g. 15 Days"
                        />
                      </div>
                      {medications.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeMedication(idx)}
                          className="p-2.5 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-500">
                      Instructions to Patient / Pharmacist
                    </label>
                    <Input
                      value={med.instructions}
                      onChange={(e) => updateMedication(idx, "instructions", e.target.value)}
                      placeholder="e.g. Take with meals"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Diagnostic Lab Orders */}
          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <FlaskConical className="w-3.5 h-3.5" />
              <span>4. Diagnostic Orders & Clinical Advice</span>
            </h4>

            <FormField label="Lab Investigation Tests Ordered">
              <Input
                value={labTests}
                onChange={(e) => setLabTests(e.target.value)}
                placeholder="e.g. Complete Blood Count, Liver Function Test"
              />
            </FormField>

            <FormField label="Clinical Advice & Follow-up Instructions">
              <Textarea
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
                placeholder="Doctor's notes on diet, lifestyle, follow-up..."
                rows={2}
              />
            </FormField>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              leftIcon={<FileCheck className="w-4 h-4" />}
            >
              Sign & Encrypt Encounter
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}
