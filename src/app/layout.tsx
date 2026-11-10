import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { SimulationBanner } from "@/components/shared/SimulationBanner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ABHA Connect – One Nation One Health Record (Simulated ABDM)",
  description:
    "Unified national digital health record platform adhering to ABDM standards, featuring granular consent management and encrypted FHIR R4 records.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-teal-500/20 selection:text-teal-900 dark:selection:text-teal-200">
        <AppProviders>
          <SimulationBanner />
          <div className="flex-1 flex flex-col">{children}</div>
        </AppProviders>
      </body>
    </html>
  );
}
