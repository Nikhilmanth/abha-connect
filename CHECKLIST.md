# Project Checklist: One Nation One Health Record (ABHA Connect)

ABDM-Integrated Digital Healthcare & Consent Management Platform

---

## Phase 1: Project Scaffold, Design System, UI Components & Prisma Schema
- [x] Initialize Next.js 15+ App Router project with TypeScript strict mode
- [x] Install core dependencies (`tailwindcss`, `lucide-react`, `framer-motion`, `clsx`, `tailwind-merge`, `recharts`, `zod`, `react-hook-form`, `@hookform/resolvers`, `@tanstack/react-query`, `zustand`, `bcryptjs`, `@prisma/client`, `prisma`)
- [x] Configure Tailwind CSS, design tokens, color palette (Deep Teal / Indigo / subtle Saffron & Emerald), fonts (Plus Jakarta Sans/Inter)
- [x] Build reusable UI primitives in `src/components/ui/` (Button, Card, Badge, Modal, DataTable, EmptyState, FormField, Tabs, Skeleton)
- [x] Construct comprehensive `prisma/schema.prisma` with 14 relational models, indexes, and cryptographic audit support
- [x] Initialize Prisma Client singleton and test schema generation
- [x] Setup initial environment config `.env.example` and `.env`
- [x] Verify design system in browser; ensure clean console with no errors

## Phase 2: Identity, Simulated ABDM Gateway, Auth.js & RBAC Security Engine
- [x] Build `src/lib/abdm/` gateway interface (`AbdmGateway`) with `MockAbdmGateway` and stubbed `SandboxAbdmGateway`
- [x] Implement ABHA generation (14-digit `XX-XXXX-XXXX-XXXX`), ABHA address (`name@abdm`), and simulated OTP engine (`123456`, 5-min expiry, rate limits)
- [x] Setup credentials provider & role-embedded JWT sessions with httpOnly cookies
- [x] Build `src/proxy.ts` (Next.js proxy route protection and role verification)
- [x] Implement centralized RBAC policy `can(user, action, resource, ctx)` in `src/lib/security/rbac.ts`
- [x] Implement AES-256-GCM encryption/decryption in `src/lib/security/crypto.ts`
- [x] Build centralized PII-masking logger in `src/lib/logger.ts`
- [x] Create Login & Registration pages with "Demo Mode Quick-Login" persona buttons (Patient, Doctor, Pharmacist, Lab Technician, Admin)
- [x] Verify authentication flow, role redirects, and security boundaries in browser

## Phase 3: Patient Portal & Personal Health Record (PHR)
- [x] Patient Dashboard home: downloadable/printable ABHA Card with simulated QR code and demographic details
- [x] Dynamic Vitals monitoring widget with interactive Recharts graphs
- [x] Unified Health Records Timeline:
  - [x] Filterable by record type, institution, and date range using URL search query parameters
  - [x] Memoized timeline cards with `React.memo` and `useMemo` (with educational viva comments)
  - [x] Intercepting Route modal preview over timeline + direct SSR fallback
- [x] Consent Center: pending request management, one-click Approve / Partial Approve / Deny with Framer Motion animations
- [x] Care Contexts manager: discover and link hospital visit contexts
- [x] Access Audit Log: real-time log of who viewed what under which consent
- [x] DPDP Act 2023 compliance features: FHIR JSON export and simulated data erasure request
- [x] Verify Patient Portal responsiveness and interactions in browser

## Phase 4: Doctor Portal & ABDM Consent Manager Engine
- [x] Doctor Dashboard: Patient lookup by ABHA number or address
- [x] Demographics-only masked privacy gatekeeper before consent
- [x] Consent Request creation: specify purpose, health-info types, date range, expiry
- [x] TanStack React Query polling & background invalidation for live consent approval
- [x] Cross-Institutional Record Viewer: fetches decrypted FHIR bundles from HIPs
- [x] HARD RULE enforcement: strict rejection if consent is absent, expired, or revoked
- [x] Emergency Break-Glass workflow: clinical justification modal, time-boxed access, audit flag
- [x] Clinical Encounter Creator: ICD-10 style diagnosis, vitals, e-prescription, lab orders
- [x] Printable Clinical Encounter Summary
- [x] Verify Doctor workflow end-to-end in browser

## Phase 5: Pharmacy & Diagnostic Laboratory Portals
- [x] Pharmacy Portal: e-prescription verification via prescription code or ABHA consent
- [x] Fulfillment workflow: batch tracking, expiry checks, partial vs full dispensation
- [x] FHIR `MedicationDispense` record generation into patient timeline
- [x] Lightweight pharmacy inventory view & daily stats
- [x] Diagnostic Lab Portal: incoming test orders dashboard
- [x] Result entry with reference intervals and automated abnormality flags
- [x] Server Action file upload: lab technician PDF report upload with validation
- [x] FHIR `DiagnosticReport` bundle generation linked to care context
- [x] Verify Pharmacy and Lab operations in browser

## Phase 6: Admin Portal, Cryptographic Audit Chain & Parallel Routes
- [x] Admin Portal with Next.js Parallel Routes (`@analytics`, `@audit`, `@status`)
- [x] HFR (Health Facility Registry) & HPR (Healthcare Professionals Registry) onboarding and approval
- [x] Append-only cryptographic hash-chained audit explorer (`hash = SHA256(prevHash + ...)`)
- [x] Live audit chain integrity verification button and CSV export
- [x] System status & mock gateway latency monitor
- [x] Verify parallel routes and tamper verification in browser

## Phase 7: Landing Page, i18n, Dark Mode, SEO & Rendering Showcase
- [x] High-impact landing page: "One Nation. One Health Record." with animated patient-consent-doctor flow
- [x] Stats counter strip, role cards, 4-step guide, FAQ accordion
- [x] Dedicated Rendering Strategy Showcase (`/compare-rendering`): SSG, ISR, SSR, CSR live demos
- [x] Public Institution Directory (ISR with `revalidateTag` / `revalidatePath`)
- [x] Internationalization (i18n): English (`en`), Hindi (`hi`), Punjabi (`pa`)
- [x] Edge Runtime route `/api/health`
- [x] SEO: `generateMetadata`, OpenGraph, JSON-LD, sitemap, robots.txt
- [x] Dark Mode toggle with persistent preference and zero layout shift
- [x] Verify responsive layout, i18n, and dark mode in browser

## Phase 8: Comprehensive Seed Data, Automated Tests, Documentation & Final QA
- [x] Rich synthetic seed script (`npm run seed`) with 3 hospitals, 1 clinic, 2 pharmacies, 2 labs, 6 doctors, 12 patients, and scripted multi-institution scenario
- [x] Vitest test suite (FHIR builders, RBAC matrix, consent validity, hash chaining)
- [x] Playwright & browser subagent E2E test (full Doctor Request -> Patient Notification -> Patient Approve -> Doctor Access flow)
- [x] Complete documentation:
  - [x] `README.md`
  - [x] `docs/ARCHITECTURE.md` (Mermaid ERD & sequence diagrams)
  - [x] `docs/SECURITY.md` (DPDP Act 2023, ABDM concepts, RBAC)
  - [x] `docs/API.md` (REST route handlers)
  - [x] `docs/DEBUGGING.md` (React DevTools Profiler, env, deployment)
  - [x] `docs/RENDERING_STRATEGIES.md` (SSG vs ISR vs SSR vs CSR)
  - [x] `docs/STATE_MANAGEMENT.md` (Context vs Zustand vs Query vs Redux)
  - [x] `docs/PRACTICALS_MAP.md` (23 practicals mapped to files)
  - [x] `docs/DEMO_SCRIPT.md` (5-minute viva walkthrough)
  - [x] `docs/TEAM_SPLIT.md` (5 modules across 4 students)
- [x] Full production build check (`npm run build`) and final browser QA
