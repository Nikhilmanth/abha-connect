"use client";

import React, { useState } from "react";
import {
  FileCode,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Building,
  User,
  Calendar,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";

export interface FhirBundleViewerProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  bundle: any;
  title: string;
  recordType: string;
  facilityName: string;
  recordDate: string | Date;
}

export function FhirBundleViewer({
  bundle,
  title,
  recordType,
  facilityName,
  recordDate,
}: FhirBundleViewerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(bundle, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const entries = bundle?.entry || [];

  return (
    <Card glass className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="teal" size="sm">
              HL7 FHIR R4 Standard
            </Badge>
            <Badge variant="outline" size="sm">
              {recordType}
            </Badge>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{title}</h2>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 mt-1">
            <span className="flex items-center gap-1">
              <Building className="w-3.5 h-3.5 text-slate-400" />
              {facilityName}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {new Date(recordDate).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleCopyJson}
          leftIcon={copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
        >
          {copied ? "Copied JSON" : "Copy FHIR JSON"}
        </Button>
      </div>

      {/* Tabs between Clinical View & Raw JSON */}
      <Tabs defaultValue="clinical">
        <TabsList>
          <TabsTrigger value="clinical">Clinical Interpretation</TabsTrigger>
          <TabsTrigger value="raw">Raw FHIR R4 JSON</TabsTrigger>
        </TabsList>

        {/* Clinical View */}
        <TabsContent value="clinical" className="space-y-4 pt-2">
          {entries.length === 0 ? (
            <p className="text-xs text-slate-400">No resources found in bundle.</p>
          ) : (
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            entries.map((item: any, idx: number) => {
              const res = item.resource;
              return (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-teal-800 dark:text-teal-300 font-mono">
                      Resource: {res.resourceType}
                    </span>
                    <span className="text-slate-400 font-mono text-[11px]">ID: {res.id}</span>
                  </div>

                  {/* DiagnosticReport Conclusion */}
                  {res.conclusion && (
                    <div className="p-2.5 rounded-lg bg-teal-50 dark:bg-teal-950/40 text-teal-950 dark:text-teal-200">
                      <strong>Clinical Conclusion:</strong> {res.conclusion}
                    </div>
                  )}

                  {/* Observation Values */}
                  {res.resourceType === "Observation" && (
                    <div className="flex items-center justify-between py-1 border-t border-slate-200 dark:border-slate-800 mt-2">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {res.code?.text || res.code?.coding?.[0]?.display}
                      </span>
                      <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
                        <span>
                          {res.valueQuantity?.value ?? res.valueString}{" "}
                          {res.valueQuantity?.unit || ""}
                        </span>
                        {res.interpretation?.[0]?.text && (
                          <Badge
                            variant={
                              res.interpretation[0].text === "Normal"
                                ? "emerald"
                                : res.interpretation[0].text === "High"
                                ? "destructive"
                                : "saffron"
                            }
                            size="sm"
                          >
                            {res.interpretation[0].text}
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Medication Request Details */}
                  {res.resourceType === "MedicationRequest" && (
                    <div className="space-y-1 py-1 border-t border-slate-200 dark:border-slate-800 mt-2">
                      <div className="font-bold text-sm text-slate-900 dark:text-slate-100">
                        {res.medicationCodeableConcept?.text}
                      </div>
                      <div className="text-slate-600 dark:text-slate-400">
                        {res.dosageInstruction?.[0]?.text}
                      </div>
                      {res.dosageInstruction?.[0]?.patientInstruction && (
                        <div className="italic text-teal-700 dark:text-teal-400">
                          Note: {res.dosageInstruction[0].patientInstruction}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </TabsContent>

        {/* Raw JSON View */}
        <TabsContent value="raw" className="pt-2">
          <pre className="p-4 rounded-xl bg-slate-900 text-teal-300 text-xs font-mono overflow-x-auto max-h-96">
            {JSON.stringify(bundle, null, 2)}
          </pre>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
