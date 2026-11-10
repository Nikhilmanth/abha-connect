import React from "react";
import { prisma } from "@/lib/db/prisma";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Building2, Search, MapPin, Phone, Mail, CheckCircle2, RefreshCw, Layers } from "lucide-react";
import Link from "next/link";

// Demonstrating Next.js 16 Incremental Static Regeneration (ISR)
export const revalidate = 60; // Regenerate at most once every 60 seconds

export default async function PublicInstitutionsPage() {
  const institutions = await prisma.institution.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: {
          practitioners: true,
          healthRecords: true,
        },
      },
    },
  });

  const generatedTimestamp = new Date().toISOString();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-teal-950 via-slate-900 to-indigo-950 text-white shadow-xl space-y-3">
        <div className="flex items-center gap-2">
          <Badge variant="teal" size="sm" className="bg-teal-700/80 text-teal-100 border-none font-semibold">
            ABDM Health Facility Registry (HFR)
          </Badge>
          <Badge variant="outline" size="sm" className="text-teal-200 border-teal-400/40">
            Next.js ISR: revalidate = 60s
          </Badge>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          Empaneled Healthcare Institutions
        </h1>
        <p className="text-sm text-teal-100/80 max-w-2xl leading-relaxed">
          Public directory of certified hospitals, diagnostic laboratories, and pharmacies connected to the Ayushman Bharat Digital Mission (ABDM).
        </p>

        <div className="pt-2 flex items-center gap-2 text-xs text-teal-200/80 font-mono">
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          <span>ISR Page Cached at: <strong>{generatedTimestamp}</strong></span>
        </div>
      </div>

      {/* Facilities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {institutions.map((inst) => (
          <Card key={inst.id} glass className="p-6 space-y-4 hover:shadow-lg transition-all border-slate-200 dark:border-slate-800">
            <div className="flex items-start justify-between gap-2">
              <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-teal-900/60 flex items-center justify-center text-teal-600 dark:text-teal-300 shrink-0 font-bold">
                <Building2 className="w-5 h-5" />
              </div>
              <Badge
                variant={
                  inst.type === "HOSPITAL"
                    ? "indigo"
                    : inst.type === "DIAGNOSTIC_LAB"
                    ? "teal"
                    : "saffron"
                }
                size="sm"
              >
                {inst.type}
              </Badge>
            </div>

            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 leading-snug">
                {inst.name}
              </h3>
              <p className="font-mono text-xs text-indigo-600 dark:text-indigo-400 mt-1">
                Registry ID: {inst.hfrId}
              </p>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{inst.district}, {inst.state}</span>
              </div>
              {inst.contactPhone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{inst.contactPhone}</span>
                </div>
              )}
              {inst.contactEmail && (
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{inst.contactEmail}</span>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
              <span>{inst._count.practitioners} Doctors Registered</span>
              <span className="flex items-center gap-1 text-teal-600 dark:text-teal-400 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> ABDM Active
              </span>
            </div>
          </Card>
        ))}
      </div>

      {/* ISR Explanation Footer */}
      <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-800 text-xs text-teal-900 dark:text-teal-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-teal-600 shrink-0" />
          <span>
            Demonstrating <strong>Incremental Static Regeneration (ISR)</strong>: Fast edge CDN delivery with periodic background updates.
          </span>
        </div>
        <Link href="/compare-rendering" className="text-teal-700 dark:text-teal-300 font-semibold underline shrink-0">
          Compare with SSG / SSR &rarr;
        </Link>
      </div>
    </div>
  );
}
