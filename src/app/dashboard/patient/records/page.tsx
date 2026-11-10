import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Filter, ArrowLeft, Building2, Calendar, FileText, Search } from "lucide-react";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { TimelineCard } from "@/modules/patient/components/TimelineCard";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface RecordsPageProps {
  searchParams: Promise<{
    type?: string;
    facility?: string;
    query?: string;
  }>;
}

export default async function PatientRecordsTimelinePage({
  searchParams,
}: RecordsPageProps) {
  const session = await getSession();
  if (!session || session.role !== "PATIENT") {
    redirect("/login");
  }

  const { type, facility, query } = await searchParams;

  // Build filter query
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const whereClause: any = {
    patient: { userId: session.id },
  };

  if (type && type !== "ALL") {
    whereClause.recordType = type;
  }

  if (facility && facility !== "ALL") {
    whereClause.institution = { name: { contains: facility } };
  }

  if (query) {
    whereClause.OR = [
      { title: { contains: query } },
      { metadataJson: { contains: query } },
    ];
  }

  const records = await prisma.healthRecord.findMany({
    where: whereClause,
    include: {
      institution: true,
      practitioner: { include: { user: true } },
    },
    orderBy: { recordDate: "desc" },
  });

  const allInstitutions = await prisma.institution.findMany({
    select: { name: true },
  });

  const recordTypes = [
    "ALL",
    "OPConsultation",
    "DiagnosticReport",
    "Prescription",
    "DischargeSummary",
    "ImmunizationRecord",
  ];

  return (
    <div className="space-y-6">
      {/* Header with Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard/patient"
            className="inline-flex items-center gap-1.5 text-xs text-teal-700 dark:text-teal-400 font-semibold mb-2 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Dashboard
          </Link>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Unified Health Records Timeline
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cross-institutional medical history aggregated using ABDM specifications and encrypted with AES-256-GCM
          </p>
        </div>

        <Badge variant="teal" size="md">
          {records.length} Record(s) Found
        </Badge>
      </div>

      {/* Query Filter Bar */}
      <Card glass className="p-4 sm:p-5">
        <form method="GET" className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          {/* Keyword Search */}
          <div className="sm:col-span-5 space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Search Keywords / Diagnosis
            </label>
            <div className="relative">
              <input
                type="text"
                name="query"
                defaultValue={query || ""}
                placeholder="e.g. Hypertension, Lipid, Knee"
                className="w-full rounded-xl pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:border-teal-600"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            </div>
          </div>

          {/* Record Type Filter */}
          <div className="sm:col-span-3 space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              FHIR Record Type
            </label>
            <select
              name="type"
              defaultValue={type || "ALL"}
              className="w-full rounded-xl px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:border-teal-600"
            >
              {recordTypes.map((t) => (
                <option key={t} value={t}>
                  {t === "ALL" ? "All Types" : t}
                </option>
              ))}
            </select>
          </div>

          {/* Facility Filter */}
          <div className="sm:col-span-3 space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Originating Facility (HIP)
            </label>
            <select
              name="facility"
              defaultValue={facility || "ALL"}
              className="w-full rounded-xl px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:border-teal-600"
            >
              <option value="ALL">All Facilities</option>
              {allInstitutions.map((inst) => (
                <option key={inst.name} value={inst.name}>
                  {inst.name}
                </option>
              ))}
            </select>
          </div>

          {/* Submit Button */}
          <div className="sm:col-span-1">
            <Button type="submit" variant="primary" size="sm" className="w-full h-8 text-xs">
              Filter
            </Button>
          </div>
        </form>
      </Card>

      {/* Timeline Cards List */}
      <div className="space-y-4">
        {records.length === 0 ? (
          <Card glass className="p-12 text-center space-y-3">
            <FileText className="w-8 h-8 text-slate-400 mx-auto" />
            <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
              No matching health records
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Try adjusting your search criteria or resetting filters to view all entries.
            </p>
            <Link href="/dashboard/patient/records">
              <Button variant="outline" size="sm">
                Reset Filters
              </Button>
            </Link>
          </Card>
        ) : (
          records.map((rec) => (
            <TimelineCard
              key={rec.id}
              record={{
                id: rec.id,
                recordType: rec.recordType,
                title: rec.title,
                recordDate: rec.recordDate,
                institutionName: rec.institution.name,
                practitionerName: rec.practitioner?.user.name,
              }}
            />
          ))
        )}
      </div>
    </div>
  );
}
