# One Nation One Health Record – ABHA Connect
### Ayushman Bharat Digital Mission (ABDM) Integrated Healthcare & Consent Management Platform

[![Next.js 16](https://img.shields.io/badge/Next.js-16.4.3-black.svg?style=flat&logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19.3.0-blue.svg?style=flat&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/TailwindCSS-v4.0-38bdf8.svg?style=flat&logo=tailwindcss)](https://tailwindcss.com/)
[![Prisma ORM](https://img.shields.io/badge/Prisma-6.19.3-2D3748.svg?style=flat&logo=prisma)](https://www.prisma.io/)
[![Vitest](https://img.shields.io/badge/Vitest-5.0.5-6e9f18.svg?style=flat&logo=vitest)](https://vitest.dev/)

---

## 🌟 Executive Summary

**ABHA Connect** is a production-grade, full-stack digital health application engineered in strict accordance with the **Ayushman Bharat Digital Mission (ABDM)** specifications and the **Digital Personal Data Protection (DPDP) Act 2023**.

The platform unifies disparate healthcare silos across India by enabling citizens to authenticate using their **14-digit ABHA Number** or **ABHA Address**, link cross-institutional medical encounters, and exercise granular, patient-mediated electronic consent over diagnostic records, hospital discharge summaries, and prescriptions.

---

## 🏥 5 Evaluator Role Dashboards & One-Click Demo Personas

The platform features tailored clinical interfaces and automated role-based access control (RBAC):

| Role | Demo Identity | Credentials | Key Responsibilities & Capabilities |
| :--- | :--- | :--- | :--- |
| **Patient / Citizen** | Rahul Sharma | `rahul.sharma@abdm.in` / `demo123` | Printable digital ABHA card with dynamic QR, interactive Recharts vitals, unified health timeline with intercepting routes, granular consent approvals/denials, DPDP JSON export. |
| **Doctor / Practitioner** | Dr. Rajesh Sharma | `dr.rajesh@hospital.in` / `demo123` | Patient lookup by ABHA, demographics privacy gatekeeper, electronic consent request dispatcher, 4-hour emergency break-glass override, decrypted FHIR bundle viewer, clinical encounter documentation with e-prescriptions. |
| **Pharmacist** | Apollo Pharmacy | `apollo.pharma@abdm.in` / `demo123` | Digitally signed e-prescription verification (`RX-2026-98124`), batch number and expiry governance, full/partial dispensation, FHIR `MedicationDispense` bundle emission. |
| **Lab Technician** | Dr Lal PathLabs | `lalpath.tech@abdm.in` / `demo123` | Incoming diagnostic test orders, structured multi-parameter LOINC test result entry, automated physiological abnormality flagging, PDF report attachment, FHIR `DiagnosticReport` emission. |
| **National Admin** | National Health Authority | `admin@abha.gov.in` / `admin123` | Healthcare Professionals Registry (HPR) and Health Facility Registry (HFR) verification, ecosystem telemetry via Next.js parallel routes (`@analytics`, `@audit`, `@status`), live SHA-256 audit chain integrity verification, CSV export. |

---

## 🏗️ Technical Architecture & Key Technologies

- **Framework**: Next.js 16 (App Router with Turbopack).
- **UI Library**: React 19 (Server Components, Client Components, Server Actions).
- **Styling**: Tailwind CSS v4, custom glassmorphism, semantic theme tokens (Saffron, Teal, Indigo, Emerald).
- **Route Security**: `src/proxy.ts` (Next.js 16 proxy convention that replaces legacy middleware).
- **Database & ORM**: Prisma 6 ORM with SQLite for zero-config offline execution (readily portable to PostgreSQL/Neon).
- **Cryptographic Engine**:
  - Authenticated **AES-256-GCM** encryption with 128-bit authentication tags for sensitive FHIR health bundles.
  - **Append-only SHA-256 hash-chained immutable audit ledger** with tamper detection.
- **Healthcare Standard**: HL7/FHIR R4 standard collection bundles (`Patient`, `Practitioner`, `Organization`, `Observation`, `MedicationRequest`, `MedicationDispense`, `DiagnosticReport`).
- **Rendering Strategies**: Live demonstration of **SSG**, **ISR** (`revalidate = 60s`), **SSR**, and **CSR** on `/compare-rendering` and `/institutions`.
- **Multilingual Support (i18n)**: English (`en`), Hindi (`hi`), Punjabi (`pa`) with persistent language selection.
- **Testing**: Automated unit and integration test suite via Vitest.

---

## 🚀 Quickstart & Local Setup

### 1. Clone & Install Dependencies
```bash
git clone <repository-url>
cd "project next.js"
npm install --legacy-peer-deps
```

### 2. Environment Setup
The project includes a pre-configured `.env` with a secure AES-256 encryption key and JWT secret:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="abdm-super-secure-production-ready-jwt-secret-key-2026"
ENCRYPTION_KEY="0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Database Initialization & Synthetic Seed Data
Seed all 5 roles, 3 hospitals, 1 clinic, 2 pharmacies, 2 labs, 6 doctors, 12 patients, prescriptions, and encrypted records:
```bash
npx prisma db push
npm run seed
```

### 4. Run Development Server
```bash
npm run dev
```
Visit **[http://localhost:3000](http://localhost:3000)** in your browser.

### 5. Run Automated Tests
```bash
npm test
```
Executes all 18 test cases across FHIR builders, RBAC matrix, AES-256-GCM crypto, and gateway simulation.

### 6. Production Build Check
```bash
npm run build
```

### 7. Cloud Deployment (Netlify)
The repository includes a ready-to-deploy `netlify.toml` and `@netlify/plugin-nextjs`:
1. Connect repository in Netlify Dashboard: **`Nikhilmanth/abha-connect`**.
2. **Build command**: `npm run build` (auto-executes Prisma client generation, schema sync, seed data population, and Next.js App Router build).
3. **Publish directory**: `.next`.
4. The serverless layer automatically replicates the database to `/tmp/dev.db` for writable sessions, consents, and cryptographic audit logs.

---

## 📁 Repository Directory Structure

```
├── docs/                             # Comprehensive Technical & Academic Documentation
│   ├── ARCHITECTURE.md               # System blueprints, Next.js 16 architecture, Mermaid ERD
│   ├── SECURITY.md                   # DPDP Act 2023, RBAC matrix, AES-256-GCM & SHA-256 specs
│   ├── API.md                        # REST route handlers & Server Actions reference
│   ├── DEBUGGING.md                  # React DevTools profiler, Turbopack, env setup
│   ├── RENDERING_STRATEGIES.md       # SSG vs ISR vs SSR vs CSR deep-dive
│   ├── STATE_MANAGEMENT.md           # Context vs Zustand vs TanStack Query vs Redux
│   ├── PRACTICALS_MAP.md             # Complete 23 syllabus practicals mapped to codebase
│   ├── DEMO_SCRIPT.md                # 5-minute live viva presentation script
│   └── TEAM_SPLIT.md                 # 5 modules divided across 4 contributors
├── prisma/
│   ├── schema.prisma                 # 14 Relational models, indexes & audit ledger
│   └── seed.ts                       # Rich synthetic Indian ABDM seed generator
├── src/
│   ├── app/                          # Next.js 16 App Router
│   │   ├── (public)/                 # Public routes (Landing, Login, Register)
│   │   ├── compare-rendering/        # Live SSG/ISR/SSR/CSR rendering showcase
│   │   ├── institutions/             # Public HFR directory (ISR revalidate = 60s)
│   │   ├── dashboard/
│   │   │   ├── patient/              # Citizen PHR, ABHA Card, Vitals, Consents, Intercepting route
│   │   │   ├── doctor/               # Practitioner Portal, Gatekeeper, FHIR records, Encounters
│   │   │   ├── pharmacy/             # e-Prescription verification & MedicationDispense
│   │   │   ├── lab/                  # Diagnostic orders, abnormality flags, report issuance
│   │   │   └── admin/                # Parallel routes (@analytics, @audit, @status)
│   │   ├── api/                      # Edge health check & ABDM REST handlers
│   │   ├── sitemap.ts                # Metadata route
│   │   └── robots.ts                 # Metadata route
│   ├── components/
│   │   ├── ui/                       # Atomic Design System (Button, Card, Badge, Modal, FormField, Tabs)
│   │   ├── fhir/                     # FhirBundleViewer (clinical interpretation & JSON tree)
│   │   └── providers/                # ThemeProvider, LanguageProvider, TanStack QueryClient
│   ├── lib/
│   │   ├── abdm/gateway.ts           # Mock ABDM Gateway (14-digit ABHA, address, OTP engine)
│   │   ├── auth/session.ts           # JWT session token management via httpOnly cookies
│   │   ├── fhir/builders.ts          # HL7/FHIR R4 resource and collection bundle builders
│   │   ├── security/
│   │   │   ├── crypto.ts             # AES-256-GCM encryption & decryption
│   │   │   ├── audit.ts              # Append-only SHA-256 hash chaining & verification
│   │   │   └── rbac.ts               # Centralized permission evaluation engine `can()`
│   │   └── logger.ts                 # Centralized PII-scrubbing logger
│   └── proxy.ts                      # Next.js 16 proxy convention for route protection
├── tests/
│   └── unit/                         # Vitest unit test suites
└── CHECKLIST.md                      # Phase-by-phase project execution log
```

---

## 🔒 Security & Privacy Commitments

- **Zero Real PII**: Uses purely synthetic Indian demographic and clinical data conforming to ABDM standards.
- **DPDP Act 2023 Conformance**:
  - Right to Information: Complete transparency into which doctor/hospital accessed records.
  - Right to Correction: Encounters include addendum and verification trails.
  - Right to Erasure: Citizen-initiated data erasure request simulation.
  - Right to Grievance Redressal: Direct link to Data Protection Officer in portal.
- **Cryptographic Audit Chain**: Every consent decision, record retrieval, and emergency break-glass is chained to the preceding event hash: `Hash_n = SHA256(Hash_{n-1} | timestamp | actor | action | details)`.
