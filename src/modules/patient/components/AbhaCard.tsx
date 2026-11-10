"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, Printer, ShieldCheck, HeartPulse, User } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { formatAbhaNumber, formatDate } from "@/lib/utils";

export interface AbhaCardProps {
  patient: {
    name: string;
    abhaNumber: string;
    abhaAddress: string;
    gender: string;
    dateOfBirth: string | Date;
    bloodGroup?: string | null;
    phone?: string | null;
    district?: string | null;
    state?: string | null;
  };
}

export function AbhaCard({ patient }: AbhaCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    // Generate QR code encoding verifiable simulated identity
    const payload = JSON.stringify({
      abhaNumber: patient.abhaNumber,
      abhaAddress: patient.abhaAddress,
      name: patient.name,
      dob: patient.dateOfBirth,
      gender: patient.gender,
      issuer: "ABDM-Simulated-Gateway",
    });

    QRCode.toDataURL(payload, {
      width: 160,
      margin: 1,
      color: {
        dark: "#0F766E",
        light: "#FFFFFF",
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error("QR Code generation error:", err));
  }, [patient]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Visual ABHA Card Container */}
      <div
        id="abha-digital-card"
        className="w-full max-w-md mx-auto rounded-3xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl relative"
      >
        {/* National Identity Tri-Color Top Accent */}
        <div className="h-2 w-full bg-gradient-to-r from-amber-500 via-white to-emerald-600" />

        {/* Card Header */}
        <div className="p-5 pb-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-teal-700 flex items-center justify-center text-white shadow-xs">
              <HeartPulse className="w-4 h-4 text-white" />
            </div>
            <div>
              <h4 className="text-xs font-bold tracking-wider text-slate-800 dark:text-slate-100 uppercase">
                National Health Authority
              </h4>
              <p className="text-[10px] text-teal-700 dark:text-teal-400 font-semibold tracking-tight">
                Ayushman Bharat Health Account (ABHA)
              </p>
            </div>
          </div>
          <Badge variant="simulation" size="sm">
            Demo ID
          </Badge>
        </div>

        {/* Card Body */}
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-4">
            {/* Citizen Avatar / Photo Placeholder */}
            <div className="w-20 h-24 rounded-xl bg-gradient-to-b from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 border border-slate-300 dark:border-slate-600 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 shrink-0 shadow-xs">
              <User className="w-8 h-8" />
              <span className="text-[9px] uppercase font-bold tracking-wider mt-1 text-slate-600 dark:text-slate-400">
                Citizen
              </span>
            </div>

            {/* Demographics */}
            <div className="flex-1 space-y-1.5">
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                  Name / नाम
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {patient.name}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-semibold">
                    Gender / लिंग
                  </span>
                  <div className="font-semibold text-slate-800 dark:text-slate-200">
                    {patient.gender}
                  </div>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-semibold">
                    DOB / जन्म तिथि
                  </span>
                  <div className="font-semibold text-slate-800 dark:text-slate-200">
                    {formatDate(patient.dateOfBirth)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-semibold">
                    Blood / रक्त समूह
                  </span>
                  <div className="font-bold text-teal-700 dark:text-teal-400">
                    {patient.bloodGroup || "N/A"}
                  </div>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 uppercase font-semibold">
                    State / राज्य
                  </span>
                  <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {patient.state || "Punjab"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ABHA Number & Address Strip */}
          <div className="p-3 rounded-2xl bg-teal-50/80 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/60 flex items-center justify-between gap-3">
            <div className="space-y-1">
              <div>
                <span className="text-[9px] font-bold text-teal-800 dark:text-teal-300 uppercase tracking-wider">
                  ABHA Number (14-Digit ID)
                </span>
                <div className="text-sm sm:text-base font-mono font-extrabold text-teal-950 dark:text-teal-100 tracking-wider">
                  {formatAbhaNumber(patient.abhaNumber)}
                </div>
              </div>
              <div>
                <span className="text-[9px] font-bold text-teal-800 dark:text-teal-300 uppercase tracking-wider">
                  ABHA Address
                </span>
                <div className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300">
                  {patient.abhaAddress}
                </div>
              </div>
            </div>

            {/* Dynamic QR Code */}
            <div className="w-16 h-16 rounded-xl bg-white p-1 border border-teal-300 dark:border-teal-700 shrink-0 shadow-xs flex items-center justify-center">
              {qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrDataUrl}
                  alt="ABHA Identity QR Code"
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full bg-slate-100 animate-pulse rounded" />
              )}
            </div>
          </div>
        </div>

        {/* Card Footer */}
        <div className="px-5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
          <span className="flex items-center gap-1 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
            DPDP Act 2023 Consent-Bound
          </span>
          <span className="font-mono text-[9px]">100% Synthetic Demo</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-center gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={handlePrint}
          leftIcon={<Printer className="w-4 h-4 text-slate-600 dark:text-slate-300" />}
        >
          Print ABHA Card
        </Button>
      </div>
    </div>
  );
}
