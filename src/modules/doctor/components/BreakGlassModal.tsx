"use client";

import React, { useState } from "react";
import { AlertTriangle, ShieldAlert, Lock, Clock } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { FormField, Textarea } from "@/components/ui/FormField";
import { breakGlassAccessAction } from "../actions";

export interface BreakGlassModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientAbha: string;
  patientName: string;
  onSuccess: () => void;
}

export function BreakGlassModal({
  isOpen,
  onClose,
  patientAbha,
  patientName,
  onSuccess,
}: BreakGlassModalProps) {
  const [reason, setReason] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 15) {
      setError("Please provide a comprehensive clinical justification (minimum 15 characters).");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await breakGlassAccessAction({
        patientAbha,
        reason,
      });

      if (res.success) {
        onSuccess();
        onClose();
      } else {
        setError(res.error || "Failed to trigger break-glass override.");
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
      title="Emergency Break-Glass Clinical Override"
      description={`Immediate emergency access to medical history for ${patientName}`}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Critical Warning Banner */}
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-900 dark:text-red-200 space-y-2">
          <div className="flex items-center gap-2 font-bold text-red-700 dark:text-red-400">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>CRITICAL STATUTORY OVERRIDE NOTICE</span>
          </div>
          <p>
            Emergency Break-Glass bypasses explicit citizen consent strictly for life-threatening emergencies or unconscious patients.
          </p>
          <ul className="list-disc list-inside space-y-1 text-[11px] text-red-800 dark:text-red-300">
            <li>Access is strictly time-boxed to <strong>4 hours</strong>.</li>
            <li>Permanently recorded in the <strong>SHA-256 cryptographic audit ledger</strong>.</li>
            <li>Automated notification is immediately transmitted to the citizen.</li>
          </ul>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-xs">
            {error}
          </div>
        )}

        <FormField
          label="Mandatory Clinical Justification *"
          helperText="Specify emergency condition (e.g. Acute trauma, unconscious in emergency bay, anaphylaxis)"
          required
        >
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Detailed clinical reason justifying emergency override..."
            rows={3}
            required
          />
        </FormField>

        <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="destructive"
            isLoading={isLoading}
            leftIcon={<AlertTriangle className="w-4 h-4" />}
          >
            Authorize Break-Glass Access
          </Button>
        </div>
      </form>
    </Modal>
  );
}
