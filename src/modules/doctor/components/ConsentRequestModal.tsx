"use client";

import React, { useState } from "react";
import { ShieldCheck, Calendar, Clock, CheckCircle2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Select } from "@/components/ui/FormField";
import { raiseConsentRequestAction } from "../actions";

export interface ConsentRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientAbha: string;
  patientName: string;
  onSuccess: () => void;
}

const AVAILABLE_TYPES = [
  "Prescription",
  "DiagnosticReport",
  "OPConsultation",
  "DischargeSummary",
  "ImmunizationRecord",
];

export function ConsentRequestModal({
  isOpen,
  onClose,
  patientAbha,
  patientName,
  onSuccess,
}: ConsentRequestModalProps) {
  const [purpose, setPurpose] = useState<"CAREMGT" | "PUBHLTH" | "HPAYMT">("CAREMGT");
  const [selectedTypes, setSelectedTypes] = useState<string[]>([
    "Prescription",
    "DiagnosticReport",
    "OPConsultation",
  ]);
  const [dateRangeFrom, setDateRangeFrom] = useState("2024-01-01");
  const [dateRangeTo, setDateRangeTo] = useState(new Date().toISOString().split("T")[0]);
  const [expiryDays, setExpiryDays] = useState(30);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleType = (t: string) => {
    setSelectedTypes((prev) =>
      prev.includes(t) ? prev.filter((item) => item !== t) : [...prev, t]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTypes.length === 0) {
      setError("Please select at least one health information type.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await raiseConsentRequestAction({
        patientAbha,
        purpose,
        hiTypes: selectedTypes,
        dateRangeFrom,
        dateRangeTo,
        expiryDays,
      });

      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setError(res.error || "Failed to raise consent request.");
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Raise ABDM Consent Request"
      description={`Request authorization from citizen ${patientName} to access health records`}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-xs">
            {error}
          </div>
        )}

        <FormField label="Purpose of Access" required>
          <Select
            value={purpose}
            onChange={(e) => setPurpose(e.target.value as "CAREMGT" | "PUBHLTH" | "HPAYMT")}
          >
            <option value="CAREMGT">Care Management (Clinical Consultation)</option>
            <option value="PUBHLTH">Public Health Research</option>
            <option value="HPAYMT">Healthcare Payment / Claim</option>
          </Select>
        </FormField>

        {/* Health Information Types */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Requested Health Information Types *
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            {AVAILABLE_TYPES.map((t) => (
              <label
                key={t}
                className={`p-2.5 rounded-xl border text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors ${
                  selectedTypes.includes(t)
                    ? "bg-teal-50 dark:bg-teal-950/60 border-teal-500 text-teal-900 dark:text-teal-200"
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedTypes.includes(t)}
                  onChange={() => toggleType(t)}
                  className="rounded text-teal-700 focus:ring-teal-500"
                />
                <span>{t}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Date Ranges */}
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Records From" required>
            <Input
              type="date"
              value={dateRangeFrom}
              onChange={(e) => setDateRangeFrom(e.target.value)}
              required
            />
          </FormField>
          <FormField label="Records To" required>
            <Input
              type="date"
              value={dateRangeTo}
              onChange={(e) => setDateRangeTo(e.target.value)}
              required
            />
          </FormField>
        </div>

        <FormField label="Consent Validity Duration" required>
          <Select
            value={expiryDays}
            onChange={(e) => setExpiryDays(Number(e.target.value))}
          >
            <option value={7}>7 Days</option>
            <option value={15}>15 Days</option>
            <option value={30}>30 Days (Standard)</option>
            <option value={90}>90 Days (Chronic Care)</option>
          </Select>
        </FormField>

        <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isLoading}>
            Transmit Consent Request
          </Button>
        </div>
      </form>
    </Modal>
  );
}
