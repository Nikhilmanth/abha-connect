import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import {
  Layers,
  Zap,
  RefreshCw,
  Server,
  Monitor,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Info,
} from "lucide-react";
import { ClientSideCounter } from "./ClientCounter";

// This page demonstrates Next.js 16 rendering models side-by-side
export const dynamic = "force-dynamic"; // SSR page demonstrating dynamic per-request generation

export default async function CompareRenderingPage() {
  const ssrGeneratedAt = new Date().toISOString();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-indigo-950 via-teal-950 to-slate-900 text-white shadow-xl space-y-3">
        <div className="flex items-center gap-2">
          <Badge variant="teal" size="sm" className="bg-teal-700/80 text-teal-100 border-none font-semibold">
            Next.js 16 Architectural Showcase
          </Badge>
          <span className="text-xs text-indigo-200">
            Rendering Paradigms & Evaluation Benchmarks
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
          Rendering Strategies Deep-Dive
        </h1>
        <p className="text-sm text-indigo-100/80 max-w-3xl leading-relaxed">
          Comprehensive real-time demonstration comparing <strong>SSG</strong> (Static Site Generation), <strong>ISR</strong> (Incremental Static Regeneration), <strong>SSR</strong> (Server-Side Rendering), and <strong>CSR</strong> (Client-Side Rendering) within the simulated ABDM healthcare ecosystem.
        </p>
      </div>

      {/* 4 Interactive Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 1. SSG Card */}
        <Card glass className="p-6 space-y-4 border-indigo-200 dark:border-indigo-950">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-900/60 flex items-center justify-center text-indigo-600 dark:text-indigo-300">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                  1. Static Site Generation (SSG)
                </h3>
                <p className="text-[11px] text-slate-500">HTML compiled once at build time</p>
              </div>
            </div>
            <Badge variant="indigo" size="sm">
              Instant TTFB (&lt; 20ms)
            </Badge>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Cache Strategy:</span>
              <strong className="text-slate-800 dark:text-slate-200 font-mono">Edge CDN Cache (Immutable)</strong>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Revalidation:</span>
              <span className="text-slate-700 dark:text-slate-300">None (Deploy-triggered)</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">ABDM Healthcare Use Case:</span>
              <span className="text-indigo-600 dark:text-indigo-400 font-semibold">Public Health Advisory, FAQ, Privacy Terms</span>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            SSG pre-renders HTML during <code>next build</code>. Served directly from the closest global CDN edge location with zero server computation. Perfect for high-traffic, unpersonalized healthcare documentation.
          </p>
        </Card>

        {/* 2. ISR Card */}
        <Card glass className="p-6 space-y-4 border-teal-200 dark:border-teal-950">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-teal-100 dark:bg-teal-900/60 flex items-center justify-center text-teal-600 dark:text-teal-300">
                <RefreshCw className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                  2. Incremental Static Regeneration (ISR)
                </h3>
                <p className="text-[11px] text-slate-500">Stale-while-revalidate background caching</p>
              </div>
            </div>
            <Badge variant="teal" size="sm">
              revalidate = 60s
            </Badge>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Cache Window:</span>
              <strong className="text-slate-800 dark:text-slate-200 font-mono">60 Seconds Window</strong>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Revalidation Mode:</span>
              <span className="text-slate-700 dark:text-slate-300">Time-based or Tag-based (<code>revalidatePath</code>)</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">ABDM Healthcare Use Case:</span>
              <Link href="/institutions" className="text-teal-600 dark:text-teal-400 font-semibold underline flex items-center gap-1">
                Hospital & Lab Registry Directory <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            ISR updates static pages in the background as new requests arrive, without rebuilding the whole site. Millions of citizens receive instant CDN responses while newly empaneled hospitals appear automatically within 60 seconds.
          </p>
        </Card>

        {/* 3. SSR Card */}
        <Card glass className="p-6 space-y-4 border-amber-200 dark:border-amber-950">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-900/60 flex items-center justify-center text-amber-600 dark:text-amber-300">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                  3. Server-Side Rendering (SSR)
                </h3>
                <p className="text-[11px] text-slate-500">Rendered dynamically per incoming HTTP request</p>
              </div>
            </div>
            <Badge variant="saffron" size="sm">
              Live Request execution
            </Badge>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Render Timestamp:</span>
              <strong className="text-slate-800 dark:text-slate-200 font-mono text-[11px]">{ssrGeneratedAt}</strong>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Data Freshness:</span>
              <span className="text-teal-600 dark:text-teal-400 font-semibold">100% Real-Time Guaranteed</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">ABDM Healthcare Use Case:</span>
              <span className="text-amber-600 dark:text-amber-400 font-semibold">Doctor Clinical Records Under Consent & Audit Logs</span>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            SSR computes the response on the Node.js/Edge server for each visitor. Crucial for sensitive, authenticated medical dashboards where access depends on cookie tokens and dynamic consent verification.
          </p>
        </Card>

        {/* 4. CSR Card */}
        <Card glass className="p-6 space-y-4 border-rose-200 dark:border-rose-950">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-rose-100 dark:bg-rose-900/60 flex items-center justify-center text-rose-600 dark:text-rose-300">
                <Monitor className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                  4. Client-Side Rendering (CSR)
                </h3>
                <p className="text-[11px] text-slate-500">Interactive browser-side React hydration</p>
              </div>
            </div>
            <Badge variant="destructive" size="sm">
              Client Interactive
            </Badge>
          </div>

          {/* Interactive Client Counter Component */}
          <ClientSideCounter />

          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            CSR handles rich user interactivity, browser canvas rendering (like QR code generation for the ABHA card), dynamic Recharts graphs, and live state mutations without full-page reloads.
          </p>
        </Card>
      </div>

      {/* Comparison Matrix Table */}
      <Card glass className="p-6">
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Architectural Comparison & Viva Defense Matrix
          </h3>

          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Strategy</th>
                  <th className="py-3 px-4">Render Time</th>
                  <th className="py-3 px-4">Data Freshness</th>
                  <th className="py-3 px-4">TTFB Latency</th>
                  <th className="py-3 px-4">SEO Rating</th>
                  <th className="py-3 px-4">Ideal Healthcare Application</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                  <td className="py-3 px-4 font-bold text-indigo-600 dark:text-indigo-400">SSG</td>
                  <td className="py-3 px-4">Build Time</td>
                  <td className="py-3 px-4 text-slate-500">Static (at build)</td>
                  <td className="py-3 px-4 font-mono font-semibold text-teal-600">&lt; 20ms</td>
                  <td className="py-3 px-4 font-semibold text-teal-600">Excellent (10/10)</td>
                  <td className="py-3 px-4">Privacy Policies, ABDM FAQs, Terms of Use</td>
                </tr>
                <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                  <td className="py-3 px-4 font-bold text-teal-600 dark:text-teal-400">ISR</td>
                  <td className="py-3 px-4">Background (Interval)</td>
                  <td className="py-3 px-4 text-teal-600 font-semibold">Near-Instant (60s)</td>
                  <td className="py-3 px-4 font-mono font-semibold text-teal-600">&lt; 30ms</td>
                  <td className="py-3 px-4 font-semibold text-teal-600">Excellent (10/10)</td>
                  <td className="py-3 px-4">Hospital Directory, Empaneled Pharmacies List</td>
                </tr>
                <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                  <td className="py-3 px-4 font-bold text-amber-600 dark:text-amber-400">SSR</td>
                  <td className="py-3 px-4">Every Request</td>
                  <td className="py-3 px-4 text-teal-600 font-semibold">100% Real-Time</td>
                  <td className="py-3 px-4 font-mono text-amber-600">~150ms - 250ms</td>
                  <td className="py-3 px-4 font-semibold text-teal-600">Excellent (10/10)</td>
                  <td className="py-3 px-4">Patient PHR Timeline, Doctor Consented Records</td>
                </tr>
                <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                  <td className="py-3 px-4 font-bold text-rose-600 dark:text-rose-400">CSR</td>
                  <td className="py-3 px-4">Browser Execution</td>
                  <td className="py-3 px-4 text-teal-600 font-semibold">Live State / TanStack</td>
                  <td className="py-3 px-4 font-mono text-slate-500">Client-dependent</td>
                  <td className="py-3 px-4 text-amber-600 font-semibold">Moderate (5/10)</td>
                  <td className="py-3 px-4">Interactive Vitals Charts, ABHA QR Code Generator</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </Card>
    </div>
  );
}
