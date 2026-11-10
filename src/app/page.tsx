"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  HeartPulse,
  ShieldCheck,
  Building2,
  Stethoscope,
  Pill,
  FlaskConical,
  Award,
  ArrowRight,
  Sparkles,
  Lock,
  Globe,
  ChevronDown,
  ChevronUp,
  Activity,
  FileCheck,
  CheckCircle2,
  Layers,
  Zap,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { Language } from "@/lib/i18n/translations";
import { useTheme } from "@/components/providers/AppProviders";

const ROLE_PREVIEWS = [
  {
    role: "PATIENT",
    title: "Citizen / Patient",
    badge: "14-Digit ABHA",
    description: "Manage your personal health record, inspect dynamic vitals, review cross-facility records, and grant or revoke digital consents.",
    icon: HeartPulse,
    color: "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800",
    link: "/login",
    demoUser: "Rahul Sharma",
  },
  {
    role: "DOCTOR",
    title: "Healthcare Practitioner",
    badge: "Verified HPR",
    description: "Discover patients via ABHA, request electronic consent, decrypt cross-institutional FHIR R4 records, and issue digital prescriptions.",
    icon: Stethoscope,
    color: "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800",
    link: "/login",
    demoUser: "Dr. Rajesh Sharma",
  },
  {
    role: "PHARMACIST",
    title: "Empaneled Pharmacy",
    badge: "HFR Registered",
    description: "Verify digitally signed doctor e-prescriptions, track batch numbers and expiries, and record FHIR MedicationDispense events.",
    icon: Pill,
    color: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800",
    link: "/login",
    demoUser: "Apollo Pharmacy",
  },
  {
    role: "LAB_TECHNICIAN",
    title: "Diagnostic Laboratory",
    badge: "Accredited Lab",
    description: "Receive diagnostic test orders, input multi-parameter test results with reference intervals, and issue FHIR DiagnosticReports.",
    icon: FlaskConical,
    color: "text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-800",
    link: "/login",
    demoUser: "Dr Lal PathLabs",
  },
  {
    role: "ADMIN",
    title: "National Health Authority",
    badge: "Ecosystem Governance",
    description: "Onboard HFR facilities and HPR practitioners, inspect real-time telemetry, and verify the cryptographic SHA-256 audit ledger.",
    icon: Award,
    color: "text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800",
    link: "/login",
    demoUser: "National Admin",
  },
];

const FAQS = [
  {
    q: "What is an ABHA Number and ABHA Address?",
    a: "Ayushman Bharat Health Account (ABHA) is a 14-digit unique identifier (format: XX-XXXX-XXXX-XXXX) that links your health records across participating healthcare providers across India. An ABHA address (e.g. rahul.sharma@abdm) is a convenient virtual handle for sharing records without disclosing sensitive demographic details.",
  },
  {
    q: "How does the electronic consent mechanism protect citizen privacy?",
    a: "Under the ABDM architecture and the DPDP Act 2023, treating physicians cannot view prior medical history without explicit electronic consent from the patient. Consents are time-bound, purpose-specific, and revocable at any time directly through the patient portal.",
  },
  {
    q: "What is the Emergency Break-Glass protocol?",
    a: "In life-threatening clinical emergencies where the patient is unconscious or unable to authorize consent, licensed practitioners can invoke a time-boxed 4-hour emergency break-glass override. Every break-glass event requires mandatory clinical justification and is permanently stamped onto the immutable SHA-256 cryptographic audit ledger.",
  },
  {
    q: "How is healthcare data encrypted and exchanged?",
    a: "All clinical payloads are structured into HL7/FHIR R4 compliant bundles and encrypted at rest using authenticated AES-256-GCM. Medical records remain at the Health Information Provider (HIP) repository until authorized by a signed consent artefact.",
  },
];

export default function LandingPage() {
  const { language, setLanguage, t } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // JSON-LD structured data for government digital healthcare platform
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "GovernmentOrganization",
    name: "ABHA Connect - One Nation One Health Record",
    description: "National Ayushman Bharat Digital Mission (ABDM) Integrated Healthcare & Consent Management Platform",
    url: "http://localhost:3000",
    alternateName: "One Nation One Health Record",
    potentialAction: {
      "@type": "SearchAction",
      target: "http://localhost:3000/institutions?q={search_term_string}",
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Inject JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Navigation Bar */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-teal-500 flex items-center justify-center text-white shadow-md">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight bg-gradient-to-r from-indigo-700 to-teal-600 dark:from-indigo-400 dark:to-teal-300 bg-clip-text text-transparent">
                ABHA Connect
              </span>
              <span className="block text-[9px] font-semibold text-slate-400 uppercase tracking-wider">
                Simulated ABDM
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <Link href="/institutions" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              HFR Directory (ISR)
            </Link>
            <Link href="/compare-rendering" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-teal-500" />
              Rendering Strategies
            </Link>
            <Link href="/api/health" target="_blank" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              Edge Health API
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {/* Multilingual Selector */}
            <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-800 p-0.5 text-xs bg-slate-100/80 dark:bg-slate-800/80">
              <button
                type="button"
                onClick={() => setLanguage("en")}
                className={`px-2 py-1 rounded font-medium transition-colors ${
                  language === "en" ? "bg-white dark:bg-slate-900 shadow-sm text-indigo-600 dark:text-indigo-400" : "text-slate-500"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage("hi")}
                className={`px-2 py-1 rounded font-medium transition-colors ${
                  language === "hi" ? "bg-white dark:bg-slate-900 shadow-sm text-indigo-600 dark:text-indigo-400" : "text-slate-500"
                }`}
              >
                हिन्दी
              </button>
              <button
                type="button"
                onClick={() => setLanguage("pa")}
                className={`px-2 py-1 rounded font-medium transition-colors ${
                  language === "pa" ? "bg-white dark:bg-slate-900 shadow-sm text-indigo-600 dark:text-indigo-400" : "text-slate-500"
                }`}
              >
                ਪੰਜਾਬੀ
              </button>
            </div>

            <Link href="/login">
              <Button size="sm" variant="outline" className="text-xs">
                {t.ctaLogin}
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm" variant="primary" className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white">
                {t.ctaGetStarted}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28">
        {/* Background glow effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-gradient-to-tr from-indigo-500/15 via-teal-500/10 to-transparent blur-3xl pointer-events-none rounded-full" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>{t.heroBadge}</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 max-w-4xl mx-auto leading-tight">
            {t.heroTitle}{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-teal-500 to-emerald-600 bg-clip-text text-transparent">
              {t.heroHighlight}
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            {t.heroSubtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link href="/register">
              <Button size="lg" variant="primary" className="w-full sm:w-auto gap-2 bg-gradient-to-r from-indigo-600 to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white shadow-lg text-sm font-semibold">
                <HeartPulse className="w-4 h-4" />
                {t.ctaGetStarted}
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="w-full sm:w-auto gap-2 text-sm">
                <ShieldCheck className="w-4 h-4 text-teal-600" />
                {t.ctaExploreRoles}
              </Button>
            </Link>
          </div>

          {/* Real-time Statistics Strip */}
          <div className="pt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <div className="p-4 rounded-2xl bg-white/60 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 backdrop-blur-sm">
              <span className="block text-2xl sm:text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 font-mono">
                12
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t.statCitizens}</span>
            </div>
            <div className="p-4 rounded-2xl bg-white/60 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 backdrop-blur-sm">
              <span className="block text-2xl sm:text-3xl font-extrabold text-teal-600 dark:text-teal-400 font-mono">
                5
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t.statHospitals}</span>
            </div>
            <div className="p-4 rounded-2xl bg-white/60 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 backdrop-blur-sm">
              <span className="block text-2xl sm:text-3xl font-extrabold text-amber-600 dark:text-amber-400 font-mono">
                6
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t.statDoctors}</span>
            </div>
            <div className="p-4 rounded-2xl bg-white/60 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 backdrop-blur-sm">
              <span className="block text-2xl sm:text-3xl font-extrabold text-rose-600 dark:text-rose-400 font-mono">
                100%
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">AES-256-GCM Encrypted</span>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Evaluator Role Exploration Cards */}
      <section className="py-16 bg-slate-100/50 dark:bg-slate-900/30 border-y border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <Badge variant="indigo" size="sm">
              Multi-Role Security Architecture
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
              Explore the 5 ABDM Ecosystem Personas
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Test every end-to-end clinical workflow with simulated credentials, role-based authorization, and instant demo login.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ROLE_PREVIEWS.map((persona) => {
              const Icon = persona.icon;
              return (
                <Card key={persona.role} glass className="p-6 space-y-4 hover:shadow-xl transition-all flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${persona.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <Badge variant="outline" size="sm" className="font-mono text-[10px]">
                        {persona.badge}
                      </Badge>
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
                        {persona.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                        {persona.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-medium">Demo: {persona.demoUser}</span>
                    <Link href="/login" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:underline">
                      Enter Portal <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4-Step How It Works Guide */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <Badge variant="teal" size="sm">
              Workflow Guide
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
              {t.howItWorksTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Citizens maintain complete autonomy over their medical records while doctors access unified diagnostic history.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 relative">
              <span className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-300 font-bold flex items-center justify-center text-sm">
                1
              </span>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">{t.step1Title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{t.step1Desc}</p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 relative">
              <span className="w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-900/60 text-teal-600 dark:text-teal-300 font-bold flex items-center justify-center text-sm">
                2
              </span>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">{t.step2Title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{t.step2Desc}</p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 relative">
              <span className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-300 font-bold flex items-center justify-center text-sm">
                3
              </span>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">{t.step3Title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{t.step3Desc}</p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 relative">
              <span className="w-8 h-8 rounded-full bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-300 font-bold flex items-center justify-center text-sm">
                4
              </span>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">{t.step4Title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{t.step4Desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive FAQ Accordion */}
      <section className="py-16 bg-slate-100/50 dark:bg-slate-900/30 border-y border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <Badge variant="indigo" size="sm">
              Knowledge Base
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
              {t.faqTitle}
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-5 text-left flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-0 text-xs text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-10 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 text-center">
          <div className="flex items-center justify-center gap-2">
            <HeartPulse className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
              One Nation One Health Record &bull; ABHA Connect
            </span>
          </div>
          <p className="text-xs text-slate-500 max-w-xl mx-auto">
            {t.footerRights}
          </p>
          <div className="flex items-center justify-center gap-4 text-xs text-slate-400 pt-2">
            <Link href="/institutions" className="hover:underline">HFR Directory</Link>
            <span>&bull;</span>
            <Link href="/compare-rendering" className="hover:underline">Rendering Strategies</Link>
            <span>&bull;</span>
            <Link href="/login" className="hover:underline">Role Portals</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
