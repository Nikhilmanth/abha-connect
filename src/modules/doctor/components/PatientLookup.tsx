"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  UserSearch,
  Search,
  ShieldAlert,
  ShieldCheck,
  Clock,
  Lock,
  Unlock,
  AlertTriangle,
  FileText,
  Stethoscope,
  RefreshCw,
  Sparkles,
  ChevronRight,
  User,
  HeartPulse,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { FormField, Input } from "@/components/ui/FormField";
import { lookupPatientAction, getPatientRecordsUnderConsentAction, checkConsentStatusAction } from "../actions";
import { ConsentRequestModal } from "./ConsentRequestModal";
import { BreakGlassModal } from "./BreakGlassModal";
import { PatientRecordViewer, DecryptedPatientRecord } from "./PatientRecordViewer";
import { ClinicalEncounterForm } from "./ClinicalEncounterForm";

interface SearchedPatient {
  id: string;
  name: string;
  abhaNumber: string;
  abhaAddress: string;
  gender: string;
  yearOfBirth: number;
  district: string;
  state: string;
  fullDateOfBirth?: string | Date;
  bloodGroup?: string | null;
  phone?: string | null;
  emergencyContact?: string | null;
}

const DEMO_PATIENTS = [
  { label: "Rahul Sharma (With active records)", query: "91-4821-9042-1102" },
  { label: "Priya Patel", query: "priya.patel@abdm" },
  { label: "Aman Gupta", query: "91-1122-3344-5566" },
];

export function PatientLookup() {
  const [query, setQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Patient state
  const [patient, setPatient] = useState<SearchedPatient | null>(null);
  const [hasActiveConsent, setHasActiveConsent] = useState(false);
  const [consentArtefact, setConsentArtefact] = useState<{
    artefactId: string;
    grantedHiTypes: string;
    validUntil: Date | string;
  } | null>(null);

  // Decrypted records under consent
  const [records, setRecords] = useState<DecryptedPatientRecord[]>([]);
  const [isLoadingRecords, setIsLoadingRecords] = useState(false);
  const [recordsError, setRecordsError] = useState<string | null>(null);

  // Active view tab when consent exists
  const [activeTab, setActiveTab] = useState<"records" | "encounter">("records");

  // Modals
  const [isConsentModalOpen, setIsConsentModalOpen] = useState(false);
  const [isBreakGlassModalOpen, setIsBreakGlassModalOpen] = useState(false);

  // Last raised consent request tracking for polling
  const [lastConsentRequestId, setLastConsentRequestId] = useState<string | null>(null);
  const [isCheckingConsent, setIsCheckingConsent] = useState(false);

  const fetchPatientRecords = useCallback(async (abha: string) => {
    setIsLoadingRecords(true);
    setRecordsError(null);
    try {
      const res = await getPatientRecordsUnderConsentAction(abha);
      if (res.success && res.records) {
        setRecords(res.records as DecryptedPatientRecord[]);
      } else {
        setRecordsError(res.error || "Unable to fetch records under consent.");
      }
    } catch {
      setRecordsError("An error occurred while fetching clinical records.");
    } finally {
      setIsLoadingRecords(false);
    }
  }, []);

  const handleSearch = async (overrideQuery?: string) => {
    const q = (overrideQuery ?? query).trim();
    if (!q) {
      setSearchError("Please enter an ABHA Number (14-digit) or ABHA Address.");
      return;
    }

    setIsSearching(true);
    setSearchError(null);
    setPatient(null);
    setRecords([]);
    setRecordsError(null);

    try {
      const res = await lookupPatientAction(q);
      if (res.success && res.patient) {
        setPatient(res.patient as SearchedPatient);
        setHasActiveConsent(res.hasActiveConsent);
        setConsentArtefact(res.activeConsentArtefact || null);

        if (res.hasActiveConsent) {
          fetchPatientRecords(res.patient.abhaNumber);
        }
      } else {
        setSearchError(res.error || "Patient not found.");
      }
    } catch {
      setSearchError("Failed to perform patient discovery lookup.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleConsentGranted = async () => {
    if (patient) {
      // Re-lookup to refresh consent state
      await handleSearch(patient.abhaNumber);
    }
  };

  const checkLiveConsentStatus = async () => {
    if (!lastConsentRequestId) return;
    setIsCheckingConsent(true);
    try {
      const statusRes = await checkConsentStatusAction(lastConsentRequestId);
      if (statusRes.isGranted) {
        if (patient) {
          await handleSearch(patient.abhaNumber);
        }
      }
    } catch {
      // ignore
    } finally {
      setIsCheckingConsent(false);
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
                <UserSearch className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                ABDM Patient Discovery & Consent Gatekeeper
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Discover registered citizens across India. Clinical health records are shielded by default behind patient-mediated electronic consent.
              </p>
            </div>
            <Badge variant="indigo" size="sm">
              ABDM Gateway v2.0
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
                id="patient-search-input"
                placeholder="Enter 14-digit ABHA (e.g. 91-4821-9042-1102) or Address (e.g. rahul.sharma@abdm)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10"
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
              Search Citizen
            </Button>
          </form>

          {/* Quick Demo Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Demo Profiles:
            </span>
            {DEMO_PATIENTS.map((dp) => (
              <button
                key={dp.query}
                type="button"
                onClick={() => {
                  setQuery(dp.query);
                  handleSearch(dp.query);
                }}
                className="text-xs px-2.5 py-1 rounded-full bg-slate-100 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-indigo-950/50 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors border border-slate-200 dark:border-slate-700"
              >
                {dp.label}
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

      {/* Patient Discovery Result Card */}
      {patient && (
        <div className="space-y-6">
          <Card
            className={`border-2 transition-all ${
              hasActiveConsent
                ? "border-teal-500/50 bg-teal-50/20 dark:bg-teal-950/10"
                : "border-amber-400/50 bg-amber-50/20 dark:bg-amber-950/10"
            }`}
          >
            <CardHeader className="pb-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg shrink-0 ${
                      hasActiveConsent
                        ? "bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-200"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200"
                    }`}
                  >
                    {patient.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                        {patient.name}
                      </h3>
                      {hasActiveConsent ? (
                        <Badge variant="teal" size="sm" className="gap-1 font-semibold">
                          <ShieldCheck className="w-3.5 h-3.5" /> Active Consent Verified
                        </Badge>
                      ) : (
                        <Badge variant="saffron" size="sm" className="gap-1 font-semibold">
                          <Lock className="w-3.5 h-3.5" /> Shielded Demographics Gatekeeper
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-1">
                      <span>ABHA: <strong className="text-slate-700 dark:text-slate-300 font-mono">{patient.abhaNumber}</strong></span>
                      <span>Address: <strong className="text-slate-700 dark:text-slate-300 font-mono">{patient.abhaAddress}</strong></span>
                      <span>Gender: <strong>{patient.gender}</strong></span>
                      <span>YOB: <strong>{patient.yearOfBirth}</strong></span>
                      <span>Location: <strong>{patient.district}, {patient.state}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Consent Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  {!hasActiveConsent ? (
                    <>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => setIsConsentModalOpen(true)}
                        className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        Request Consent
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setIsBreakGlassModalOpen(true)}
                        className="gap-2 text-rose-600 border-rose-300 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        Emergency Break-Glass
                      </Button>
                      {lastConsentRequestId && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={checkLiveConsentStatus}
                          isLoading={isCheckingConsent}
                          className="gap-1 text-xs"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          Check Status
                        </Button>
                      )}
                    </>
                  ) : (
                    <div className="text-right">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400">
                        <Unlock className="w-3.5 h-3.5" />
                        Consent Artefact: {consentArtefact?.artefactId || "ACTIVE"}
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        Valid until {consentArtefact?.validUntil ? new Date(consentArtefact.validUntil).toLocaleDateString() : "Active"}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </CardHeader>

            {!hasActiveConsent && (
              <CardContent className="pt-0">
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-200 text-xs space-y-2">
                  <div className="flex items-center gap-2 font-semibold">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    ABDM Privacy Gatekeeper Rule Enforced
                  </div>
                  <p>
                    Under the ABDM architecture, medical records, diagnostic investigations, and prescription histories remain cryptographically shielded from healthcare providers until the patient electronically grants an explicit consent artefact.
                  </p>
                  <p className="text-[11px] text-amber-700 dark:text-amber-300">
                    Click <strong>Request Consent</strong> to dispatch a secure notification to the patient&apos;s PHR app, or use <strong>Emergency Break-Glass</strong> if this is a life-threatening critical care situation.
                  </p>
                </div>
              </CardContent>
            )}
          </Card>

          {/* Active Clinical Section (Records or Encounter Form) */}
          {hasActiveConsent && (
            <div className="space-y-6">
              {/* Tab Navigation */}
              <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("records")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === "records"
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  Decrypted Cross-Institutional Records ({records.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("encounter")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === "encounter"
                      ? "bg-teal-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <Stethoscope className="w-4 h-4" />
                  Document Clinical Encounter & E-Prescription
                </button>
              </div>

              {/* Tab Content */}
              {activeTab === "records" ? (
                isLoadingRecords ? (
                  <div className="p-12 text-center text-slate-500">
                    <RefreshCw className="w-8 h-8 animate-spin mx-auto text-indigo-500 mb-2" />
                    Decrypting and retrieving FHIR bundles from participating Health Information Providers (HIPs)...
                  </div>
                ) : recordsError ? (
                  <div className="p-6 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 text-sm border border-rose-200 dark:border-rose-800">
                    {recordsError}
                  </div>
                ) : (
                  <PatientRecordViewer
                    records={records}
                    consentArtefactId={consentArtefact?.artefactId}
                    patientName={patient.name}
                  />
                )
              ) : (
                <ClinicalEncounterForm
                  patientAbha={patient.abhaNumber}
                  patientName={patient.name}
                  onSuccess={() => {
                    fetchPatientRecords(patient.abhaNumber);
                    setActiveTab("records");
                  }}
                />
              )}
            </div>
          )}
        </div>
      )}

      {/* Consent Request Modal */}
      {patient && (
        <ConsentRequestModal
          isOpen={isConsentModalOpen}
          onClose={() => setIsConsentModalOpen(false)}
          patientAbha={patient.abhaNumber}
          patientName={patient.name}
          onSuccess={() => {
            handleConsentGranted();
          }}
        />
      )}

      {/* Emergency Break-Glass Modal */}
      {patient && (
        <BreakGlassModal
          isOpen={isBreakGlassModalOpen}
          onClose={() => setIsBreakGlassModalOpen(false)}
          patientAbha={patient.abhaNumber}
          patientName={patient.name}
          onSuccess={() => {
            handleConsentGranted();
          }}
        />
      )}
    </div>
  );
}
