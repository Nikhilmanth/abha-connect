"use client";

import React, { useState } from "react";
import { ShieldCheck, Building2, UserCheck, Stethoscope, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { toggleHprVerificationAction, toggleHfrActiveAction } from "../actions";

interface Practitioner {
  id: string;
  hprId: string;
  name: string;
  email: string | null;
  specialty: string;
  qualification: string;
  registrationNumber: string;
  medicalCouncil: string;
  institutionName: string;
  isVerified: boolean;
}

interface Institution {
  id: string;
  hfrId: string;
  name: string;
  type: string;
  district: string;
  state: string;
  isActive: boolean;
  practitionersCount: number;
  recordsCount: number;
}

export function RegistryManager({
  initialPractitioners,
  initialInstitutions,
}: {
  initialPractitioners: Practitioner[];
  initialInstitutions: Institution[];
}) {
  const [activeTab, setActiveTab] = useState<"HPR" | "HFR">("HPR");
  const [practitioners, setPractitioners] = useState<Practitioner[]>(initialPractitioners);
  const [institutions, setInstitutions] = useState<Institution[]>(initialInstitutions);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleToggleHpr = async (id: string) => {
    setLoadingId(id);
    try {
      const res = await toggleHprVerificationAction(id);
      if (res.success) {
        setPractitioners((prev) =>
          prev.map((p) => (p.id === id ? { ...p, isVerified: res.isVerified ?? !p.isVerified } : p))
        );
      }
    } finally {
      setLoadingId(null);
    }
  };

  const handleToggleHfr = async (id: string) => {
    setLoadingId(id);
    try {
      const res = await toggleHfrActiveAction(id);
      if (res.success) {
        setInstitutions((prev) =>
          prev.map((i) => (i.id === id ? { ...i, isActive: res.isActive ?? !i.isActive } : i))
        );
      }
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <Card glass className="p-6">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              ABDM Registry Onboarding & Governance
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Approve and verify healthcare professionals (HPR) and institutions (HFR) participating in the ABDM network.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("HPR")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                activeTab === "HPR"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              }`}
            >
              HPR Practitioners ({practitioners.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("HFR")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                activeTab === "HFR"
                  ? "bg-teal-600 text-white shadow-sm"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              }`}
            >
              HFR Institutions ({institutions.length})
            </button>
          </div>
        </div>

        {/* HPR Table */}
        {activeTab === "HPR" && (
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden mt-3">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-2.5 px-4">Doctor & HPR ID</th>
                  <th className="py-2.5 px-4">Specialty & Degrees</th>
                  <th className="py-2.5 px-4">Council Registration</th>
                  <th className="py-2.5 px-4">Facility</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {practitioners.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900 dark:text-slate-100">{doc.name}</p>
                      <p className="font-mono text-[11px] text-indigo-600 dark:text-indigo-400">{doc.hprId}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-800 dark:text-slate-200">{doc.specialty}</p>
                      <p className="text-[11px] text-slate-400">{doc.qualification}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-mono text-[11px] text-slate-700 dark:text-slate-300">{doc.registrationNumber}</p>
                      <p className="text-[11px] text-slate-400">{doc.medicalCouncil}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{doc.institutionName}</td>
                    <td className="py-3 px-4">
                      {doc.isVerified ? (
                        <Badge variant="teal" size="sm" className="gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Verified HPR
                        </Badge>
                      ) : (
                        <Badge variant="saffron" size="sm" className="gap-1">
                          <AlertTriangle className="w-3 h-3" /> Pending Review
                        </Badge>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        size="sm"
                        variant={doc.isVerified ? "outline" : "primary"}
                        isLoading={loadingId === doc.id}
                        onClick={() => handleToggleHpr(doc.id)}
                        className={`text-xs ${
                          doc.isVerified
                            ? "text-rose-600 border-rose-300 dark:border-rose-800 hover:bg-rose-50"
                            : "bg-teal-600 hover:bg-teal-700 text-white"
                        }`}
                      >
                        {doc.isVerified ? "Revoke Verification" : "Approve & Verify"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* HFR Table */}
        {activeTab === "HFR" && (
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden mt-3">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-2.5 px-4">Facility & HFR ID</th>
                  <th className="py-2.5 px-4">Facility Type</th>
                  <th className="py-2.5 px-4">Location</th>
                  <th className="py-2.5 px-4">Registered Nodes</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {institutions.map((inst) => (
                  <tr key={inst.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900 dark:text-slate-100">{inst.name}</p>
                      <p className="font-mono text-[11px] text-teal-600 dark:text-teal-400">{inst.hfrId}</p>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant="indigo" size="sm">
                        {inst.type}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                      {inst.district}, {inst.state}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {inst.practitionersCount} Doctors &bull; {inst.recordsCount} Records
                    </td>
                    <td className="py-3 px-4">
                      {inst.isActive ? (
                        <Badge variant="teal" size="sm" className="gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Active HIP/HIU
                        </Badge>
                      ) : (
                        <Badge variant="destructive" size="sm" className="gap-1">
                          <XCircle className="w-3 h-3" /> Inactive
                        </Badge>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        size="sm"
                        variant={inst.isActive ? "outline" : "primary"}
                        isLoading={loadingId === inst.id}
                        onClick={() => handleToggleHfr(inst.id)}
                        className={`text-xs ${
                          inst.isActive
                            ? "text-rose-600 border-rose-300 dark:border-rose-800 hover:bg-rose-50"
                            : "bg-teal-600 hover:bg-teal-700 text-white"
                        }`}
                      >
                        {inst.isActive ? "Deactivate Facility" : "Empanel Facility"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Card>
  );
}
