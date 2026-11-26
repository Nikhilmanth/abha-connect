# Academic Project Report
# One Nation One Health Record — ABHA Connect
### An ABDM-Integrated Personal Health Record & Patient-Mediated Consent Platform

---

**Course Titles & Codes:**
* INT252: Web App Development with ReactJS
* INT257: Modern Web Application Development

**Academic Year:** 2026–2027  
**Department:** Department of Computer Science & Engineering  
**Project Repository:** [github.com/Nikhilmanth/abha-connect](https://github.com/Nikhilmanth/abha-connect)  
**Live Production URL:** [abhaplatform.netlify.app](https://abhaplatform.netlify.app/)  

---

## Candidate Declaration & Team Work Distribution

We hereby declare that this project report titled **"One Nation One Health Record — ABHA Connect"** is an authentic record of our own engineering work. The project was conceived, designed, developed, and tested by our 3-member project group.

| Contributor | Assigned Engineering Focus | Core Modules & Deliverables Owned |
| :--- | :--- | :--- |
| **Member 1 (Lead Author)** | **Citizen PHR Portal, Multilingual UI & Next.js Rendering Strategies** | &bull; Public Landing Page with trilingual i18n switcher (`en`, `hi`, `pa`)<br>&bull; Patient Dashboard, Printable ABHA Card with dynamic QR<br>&bull; Vitals Telemetry widget using Recharts & `useEffect` cleanup<br>&bull; Consent Center (Approve / Deny / Revoke) & DPDP rights modal<br>&bull; Next.js 16 Intercepting Route (`@modal/(.)[id]`) over timeline<br>&bull; Live Rendering Comparison showcase (`/compare-rendering`) |
| **Member 2** | **Practitioner Portal, ABDM Consent Gatekeeper & FHIR R4 Pipeline** | &bull; Doctor Portal & Healthcare Professionals Registry (HPR) verification<br>&bull; Patient discovery by ABHA with Demographics Privacy Gatekeeper<br>&bull; 4-Hour Emergency Break-Glass override protocol<br>&bull; Clinical Encounter documentation form with real-time Zod validation<br>&bull; Decrypted cross-institutional record viewer with FHIR R4 JSON explorer<br>&bull; Simulated ABDM Gateway (14-digit ABHA generator & OTP engine) |
| **Member 3** | **Allied Healthcare Portals, Admin Governance & Cryptographic Ledger** | &bull; Pharmacy e-prescription verification (`RX-2026-98124`) & batch dispensation<br>&bull; Diagnostic Laboratory order manager with LOINC abnormality flagging<br>&bull; Admin telemetry console built with Next.js Parallel Routes<br>&bull; Authenticated AES-256-GCM payload encryption & decryption engine<br>&bull; Append-only SHA-256 hash-chained immutable audit ledger<br>&bull; Mathematical chain integrity verification algorithm & CSV export |

---

## Abstract

Healthcare data across India remains heavily fragmented across isolated hospital information systems, private nursing homes, standalone pathology laboratories, and neighborhood retail dispensaries. Patients are regularly forced to carry paper files, repeat expensive radiological and biochemical investigations, and risk medical errors caused by incomplete prescription histories.

This project delivers **ABHA Connect**, an open-architecture, full-stack digital health platform developed in alignment with the **Ayushman Bharat Digital Mission (ABDM)** specifications and the **Digital Personal Data Protection (DPDP) Act 2023**. Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, and **Prisma ORM**, the platform assigns citizens a standardized 14-digit Ayushman Bharat Health Account (ABHA) number, aggregates cross-institutional clinical encounters into standardized **HL7/FHIR R4** bundles, and enforces an electronic consent workflow. Under this model, healthcare practitioners cannot inspect a patient's historical records without an active, signed, and unrevoked electronic consent artefact, except through an audited, time-boxed 4-hour emergency break-glass protocol.

The system incorporates dual-layer security: sensitive clinical payloads are encrypted using authenticated **AES-256-GCM**, while every access request, dispensation, and consent revocation is immutably appended to a **SHA-256 cryptographic hash-chained audit ledger**. The application demonstrably implements all prescribed learning outcomes of **INT252** and **INT257**, featuring modern React hooks (`useState`, `useEffect` with cleanup, `useMemo`, `React.memo`, custom hooks), multi-tier state management (Context API, Zustand, TanStack React Query), all four Next.js rendering strategies (SSG, ISR with a 60-second revalidation period, SSR, and CSR), Server Actions, dynamic Route Handlers, Parallel Routes, Intercepting Routes, Edge Runtime health checks, and serverless SQLite replication for zero-downtime cloud deployment on Netlify.

---

## Chapter 1: Introduction & Problem Definition

### 1.1 Background & Motivation
In the traditional Indian healthcare landscape, health records exist in physical paper folders or closed, proprietary Electronic Medical Record (EMR) software. When a patient moves from a primary health clinic in Punjab to a tertiary care hospital in Delhi, their medical history—past surgical notes, allergy profiles, chronic medications, diagnostic laboratory findings—does not travel with them.

The National Health Authority (NHA) introduced the Ayushman Bharat Digital Mission (ABDM) to solve this challenge through a federated, consent-driven architecture. ABDM does not store medical records in a single central government server. Instead, it relies on three key roles:
1. **Health Information Provider (HIP)**: The hospital, diagnostic lab, or clinic holding the original medical document.
2. **Health Information User (HIU)**: The physician or healthcare facility requesting temporary access to view the patient's records for diagnosis and care management.
3. **Consent Manager**: The citizen-mediated switchboard where patients review access requests, specify permitted record types, define validity periods, and grant or revoke access.

### 1.2 Objectives of the Project
* Implement a realistic, educational simulation of the ABDM ecosystem using 100% synthetic Indian clinical and demographic data, strictly avoiding the collection or storage of actual Aadhaar numbers.
* Build five distinct, role-based evaluator interfaces: Citizen/Patient, Medical Practitioner, Pharmacist, Diagnostic Lab Technician, and National Health Administrator.
* Standardize clinical data payloads using the international **HL7/FHIR R4** (Fast Healthcare Interoperability Resources) JSON specification.
* Implement a tamper-evident, append-only **SHA-256 cryptographic hash-chained audit trail** to provide citizens with complete transparency regarding which practitioner accessed their records under which consent artefact.
* Demonstrate production-grade full-stack engineering across both the **INT252** and **INT257** university curricula.

---

## Chapter 2: System Architecture & Technical Specifications

```mermaid
flowchart TD
    subgraph ClientLayer["Client & Presentation Tier (React 19 / Tailwind CSS)"]
        Landing["Public Landing Page (SSG)"]
        PatientPortal["Citizen PHR Portal (SSR / CSR)"]
        DoctorPortal["Practitioner HIU Portal (SSR / CSR)"]
        PharmaLab["Pharmacy & Diagnostic Lab Portals"]
        AdminConsole["Admin Console (Parallel Routes)"]
    end

    subgraph SecurityRouting["Edge & Middleware Security Tier"]
        Proxy["Proxy Middleware (src/proxy.ts)"]
        AuthCookies["httpOnly JWT Session Handler"]
        RBAC["Centralized RBAC Engine: can()"]
    end

    subgraph ServerLayer["Application & API Tier (Next.js 16 App Router)"]
        Actions["Server Actions ('use server')"]
        RouteHandlers["REST Route Handlers (/api/v1)"]
        Gateway["Simulated ABDM Gateway Adapter"]
        FhirEngine["HL7/FHIR R4 Bundle Builders"]
        CryptoEngine["AES-256-GCM & SHA-256 Hash Chainer"]
    end

    subgraph DataLayer["Persistence & Database Tier"]
        PrismaORM["Prisma 6.19.3 Client Singleton"]
        SQLite["SQLite Storage (Auto-Replicating to /tmp)"]
    end

    ClientLayer --> Proxy
    Proxy --> SecurityRouting
    SecurityRouting --> ServerLayer
    ServerLayer --> DataLayer
```

### 2.1 Technology Stack & Version Matrix
* **Framework**: Next.js 16.4.3 (Turbopack bundler, App Router architecture)
* **Frontend Library**: React 19.3.0
* **Programming Language**: TypeScript 5.0 (strict type-checking enabled)
* **Styling Engine**: Tailwind CSS v4.0 with customized medical color tokens (Deep Teal `#0f766e`, Navy Indigo `#1e1b4b`, Saffron `#f59e0b`, Emerald `#10b981`)
* **Icons & Animation**: Lucide React 1.66.0, Framer Motion 14.9.0
* **Data Visualization**: Recharts 3.10.1 (SVG-based responsive telemetry graphs)
* **Database & ORM**: Prisma 6.19.3 with SQLite storage (structured with 14 relational models and automatic `/tmp` replication for serverless environments)
* **Schema Validation**: Zod 4.6.7 (shared between client-side forms and server actions)
* **Form Handling**: React Hook Form 7.91.0 with `@hookform/resolvers/zod`
* **Session Management**: JSON Web Tokens (JWT) signed via `jsonwebtoken` 9.0.3 and stored in secure `httpOnly`, `SameSite=Lax` cookies
* **Testing Framework**: Vitest 5.0.5 with automated suites for crypto, FHIR builders, gateway simulation, and RBAC matrix

---

## Chapter 3: Functional Module Implementation

### 3.1 Identity & Simulated ABDM Gateway
Located in `src/lib/abdm/gateway.ts` and `src/modules/identity/`, this module implements:
* **ABHA Number Generation**: Produces a validly formatted 14-digit identifier in the standardized Indian pattern `XX-XXXX-XXXX-XXXX` (e.g., `91-4821-9042-1102`).
* **ABHA Address Assignment**: Allocates a unique virtual address string `username@abdm` (e.g., `rahul.sharma@abdm`).
* **Deterministic OTP Engine**: Generates a 6-digit one-time password (fixed demo OTP: `123456`) with a 5-minute expiry window, 3 maximum validation attempts, and rate limiting to prevent brute-force attacks.
* **Aadhaar Privacy Simulation**: The system explicitly never accepts or stores actual 12-digit Aadhaar numbers. Instead, an anonymized SHA-256 mock hash simulation is used, satisfying privacy standards while teaching identity verification principles.

### 3.2 Citizen Personal Health Record (PHR) Portal
Located in `src/app/dashboard/patient/` and `src/modules/patient/components/`, this module provides:
* **Printable Digital ABHA Card**: Generates a wallet-sized identification card featuring the citizen's photo avatar, demographic details, ABHA Number, ABHA Address, and a dynamic, client-rendered QR code (using `qrcode` canvas generation) containing the encrypted identity payload.
* **Vitals Telemetry Widget**: Uses Recharts to render historical trend graphs for Systolic/Diastolic Blood Pressure (mmHg), Resting Heart Rate (bpm), Oxygen Saturation (SpO2 %), and Fasting Blood Glucose (mg/dL).
* **Unified Health Records Timeline**: Renders all cross-institutional clinical encounters chronologically. Cards are color-coded by medical category (Prescription: Amber; Diagnostic Report: Emerald; OP Consultation: Teal; Discharge Summary: Indigo).
* **Next.js 16 Intercepting Route**: Clicking "View Record" intercepts the route via `src/app/dashboard/patient/records/@modal/(.)[id]/page.tsx`, rendering an in-context modal preview directly over the timeline without losing the user's scroll position. Refreshing the browser or opening the link in a new tab triggers the direct Server-Side Rendered (SSR) canonical page at `/records/[id]`.
* **Consent Center**: Allows citizens to review incoming requests from hospitals, view the requesting physician's name and medical specialty, inspect the requested health information types, and click "Approve" or "Deny". Approved consents generate a cryptographic `ConsentArtefact` that can be revoked at any time with immediate effect.
* **DPDP Act 2023 Rights Modal**: Implements the citizen's legal rights:
  * *Right to Information & Portability*: Exports the patient's entire clinical history as an encrypted FHIR R4 JSON file.
  * *Right to Erasure*: Dispatches an automated deletion request simulation to linked data repositories.

### 3.3 Practitioner (HIU) Portal & Privacy Gatekeeper
Located in `src/app/dashboard/doctor/` and `src/modules/doctor/components/`, this module provides:
* **Citizen Discovery by ABHA**: The doctor searches for a patient using their 14-digit ABHA Number.
* **Demographics Privacy Gatekeeper**: If no active, unrevoked consent artefact exists for the doctor, the system shields all clinical encounters. The doctor sees only basic demographic markers (Name, Gender, Age) accompanied by an alert explaining that clinical records are protected under ABDM guidelines.
* **Electronic Consent Dispatcher**: The doctor raises a formal access request specifying the clinical purpose (e.g., `CAREMGT` for Care Management), the exact health info types requested, and the date validity window.
* **Emergency Break-Glass Override**: In critical emergencies (e.g., unconscious trauma victims), the doctor can invoke the ABDM Break-Glass protocol. This action requires a mandatory typed clinical justification, grants a strictly time-boxed 4-hour access window, flags the incident with a high-priority audit event, and sends an alert to the citizen's notification tray.
* **Decrypted Cross-Institutional Record Viewer**: When valid consent is present, the server decrypts the AES-256-GCM bundles, rendering an interactive record viewer alongside a collapsible, syntax-highlighted raw HL7/FHIR R4 JSON tree.
* **Clinical Encounter Documentation**: An encounter form allowing the physician to enter ICD-10 diagnoses, vital signs, multiple medications (with dosage, frequency, and duration), and diagnostic lab orders, all validated via Zod schemas.

### 3.4 Allied Healthcare Operations (Pharmacy & Laboratory)
Located in `src/modules/pharmacy/` and `src/modules/lab/`:
* **Pharmacy e-Prescription Dispensation**: Pharmacists enter a unique prescription code (e.g., `RX-2026-98124`) to verify the doctor's digital signature and view prescribed drugs. The pharmacist logs the drug batch number and expiry date, marks full or partial fulfillment, and triggers the emission of an encrypted FHIR `MedicationDispense` bundle back into the patient's record timeline.
* **Diagnostic Laboratory Workflow**: Technicians view pending test orders, enter multi-parameter numerical test values (e.g., Total Cholesterol, HDL, LDL, Triglycerides, HbA1c), and the system automatically calculates physiological abnormality flags (`Normal`, `High`, `Critical`) against defined reference ranges. Finalizing the order emits an encrypted FHIR `DiagnosticReport` bundle.

### 3.5 Administrative Governance & Parallel Routes
Located in `src/app/dashboard/admin/`:
* **Next.js Parallel Routes**: The admin console layout uses three concurrent slots (`@analytics`, `@audit`, `@status`), enabling independent streaming and data-fetching boundaries on a single screen.
* **Tamper-Evident SHA-256 Audit Explorer**: Displays every access event across all roles. Administrators can click "Verify Chain Integrity" to execute a live mathematical verification algorithm that re-computes every block hash from genesis to head, verifying zero tampering. An "Export CSV" option allows immediate compliance reporting.

---

## Chapter 4: Academic Curriculum Alignment

### 4.1 INT252 (Web App Development with ReactJS) Technical Mapping

| Unit | Syllabus Topic | Codebase Implementation & File Reference | Technical Details & Viva Defense Points |
| :--- | :--- | :--- | :--- |
| **Unit I** | ES6+ JavaScript & Immutability | `src/lib/utils.ts`<br>`src/lib/fhir/builders.ts` | Arrow functions, rest/spread operators (`...`), object destructuring, and non-mutating array operations (`.map()`, `.filter()`, `.reduce()`). State setters in `ConsentManager.tsx` use functional updates (`prev => prev.map(...)`) preserving referential equality. |
| **Unit II** | React Fundamentals & JSX | `src/app/layout.tsx`<br>`src/modules/identity/` | Functional components, JSX expression syntax, clean component hierarchies, and minimizing Virtual DOM reconciliation overhead. |
| **Unit III** | Component Design & Tailwind CSS | `src/components/ui/` (`Button.tsx`, `Card.tsx`, `Badge.tsx`, `FormField.tsx`) | Modular component abstraction using typed TypeScript props. Utility-first responsive styling via Tailwind CSS breakpoints (`sm:`, `md:`, `lg:`), semantic HTML structure, and WCAG accessibility standards. |
| **Unit IV** | States, Events & Advanced Hooks | `src/modules/patient/components/VitalsWidget.tsx`<br>`TimelineCard.tsx`<br>`LanguageContext.tsx` | &bull; `useState`: Local state for inputs and modal triggers.<br>&bull; `useEffect`: Heartbeat interval with explicit cleanup return function to prevent memory leaks.<br>&bull; `useMemo` & `React.memo`: Applied to `TimelineCard.tsx` to memoize badge styles and eliminate unnecessary list re-renders when parent search filters change.<br>&bull; Custom Hook: `useLanguage()` encapsulating translation lookups and state management. |
| **Unit V** | Form Handling & Client-Server Data Fetching | `src/modules/identity/components/LoginForm.tsx`<br>`ClinicalEncounterForm.tsx`<br>`PatientLookup.tsx` | &bull; Controlled form components integrated with React Hook Form.<br>&bull; Uncontrolled form handling in `src/app/dashboard/layout.tsx` for logout.<br>&bull; Schema validation with Zod providing inline error messages.<br>&bull; Fetch API & Axios patterns with loading spinners, empty state illustrations, and error alerts. |
| **Unit VI** | Routing, State Tiers & Deployment | `src/components/providers/AppProviders.tsx`<br>`netlify.toml` | Multi-tier state architecture: Local state via `useState`, Global state via React Context API (`LanguageContext`), and Server state caching via TanStack React Query (`QueryClientProvider`). Production deployment verified on Netlify. |

---

### 4.2 INT257 (Modern Web Application Development) Technical Mapping

| Unit | Syllabus Topic | Codebase Implementation & File Reference | Technical Details & Viva Defense Points |
| :--- | :--- | :--- | :--- |
| **Unit I** | App Router Architecture & Navigation | `src/app/`<br>`src/proxy.ts` | File-based routing, nested layouts (`dashboard/patient/layout.tsx`), error boundaries (`error.tsx`), loading skeletons (`loading.tsx`), and route protection via `src/proxy.ts`. |
| **Unit II** | Rendering Strategies (SSR, SSG, ISR, CSR) | `src/app/compare-rendering/page.tsx`<br>`src/app/institutions/page.tsx`<br>`src/app/page.tsx` | &bull; **SSG**: Pre-rendered landing page (`/`).<br>&bull; **ISR**: Health facilities directory (`/institutions`) revalidated every 60 seconds (`export const revalidate = 60`).<br>&bull; **SSR**: Patient dashboard (`/dashboard/patient`) rendered per-request using dynamic cookies.<br>&bull; **CSR**: Interactive vitals telemetry and consent toggles.<br>&bull; Live demonstration comparing all 4 on `/compare-rendering`. |
| **Unit III** | Route Handlers & Server Actions | `src/app/api/v1/`<br>`src/modules/patient/actions.ts`<br>`src/modules/doctor/actions.ts` | &bull; REST API Route Handlers under `/api/v1/abdm/` supporting `GET` and `POST` methods with Zod validation.<br>&bull; Server Actions (`"use server"`) executing database mutations and calling `revalidatePath()` for instant cache revalidation without manual client refetching. |
| **Unit IV** | Authentication, RBAC & Prisma ORM | `src/lib/auth/session.ts`<br>`src/lib/security/rbac.ts`<br>`prisma/schema.prisma` | &bull; JWT sessions stored in `httpOnly`, `SameSite=Lax` cookies.<br>&bull; Centralized RBAC engine `can(user, action, resource, ctx)` enforcing 5 distinct roles.<br>&bull; Prisma ORM with 14 relational models, composite indexes, and cascading relations. |
| **Unit V** | Performance, SEO & Production Deployment | `src/app/sitemap.ts`<br>`src/app/robots.ts`<br>`netlify.toml` | Metadata API with OpenGraph tags, dynamic XML sitemaps, robots configuration, and Netlify serverless deployment with automated database seeding. |
| **Unit VI** | Advanced Next.js Features & Security | `src/app/dashboard/admin/layout.tsx`<br>`@modal/(.)[id]/`<br>`src/app/api/health/route.ts`<br>`src/lib/security/` | &bull; **Parallel Routes**: Admin slots (`@analytics`, `@audit`, `@status`).<br>&bull; **Intercepting Routes**: In-context modal preview `@modal/(.)[id]`.<br>&bull; **Edge Runtime**: High-speed health check on `/api/health`.<br>&bull; **Cryptographic Security**: AES-256-GCM encryption and SHA-256 hash chaining. |

---

## Chapter 5: Security, Cryptography & Compliance

### 5.1 Field-Level Authenticated Encryption (AES-256-GCM)
Sensitive clinical health documents (FHIR R4 JSON bundles) are never stored as plain text. In `src/lib/security/crypto.ts`:
1. A unique 96-bit (12-byte) initialization vector (IV) is generated for each record using Node.js `crypto.randomBytes(12)`.
2. The payload is encrypted using the **AES-256-GCM** cipher with a 256-bit environment key.
3. A 128-bit authentication tag is computed.
4. The final database string combines the components: `iv:authTag:encryptedData`.
5. During decryption, if even a single bit of the ciphertext or IV has been tampered with, the GCM authentication tag verification fails immediately, throwing a cryptographic error and preventing data leakage.

### 5.2 Cryptographic Append-Only Hash-Chained Audit Ledger
To fulfill the accountability mandates of the DPDP Act 2023, every data access event is linked to its predecessor in `src/lib/security/audit.ts`:

$$\text{CurrentHash} = \text{SHA-256}\Big(\text{PreviousHash} \parallel \text{Timestamp} \parallel \text{ActorRole} \parallel \text{Action} \parallel \text{ResourceType} \parallel \text{ResourceId} \parallel \text{DetailsJson}\Big)$$

The genesis record uses a 64-character zero string (`0000...0000`). Each subsequent transaction mathematically incorporates the previous block's SHA-256 digest. If an attacker modifies an earlier database record, every downstream hash in the chain becomes invalid, which is detected during administrative verification.

### 5.3 DPDP Act 2023 Compliance Matrix

| Legal Principle | Legislative Requirement | Implementation in ABHA Connect |
| :--- | :--- | :--- |
| **Purpose Limitation** | Data processed only for stated clinical reasons | Every consent request specifies a mandatory purpose code (e.g. `CAREMGT`). |
| **Data Minimization** | Requesting only necessary health record types | Granular checkboxes for record categories (`Prescription`, `DiagnosticReport`, etc.). |
| **Right to Revoke** | Citizens may withdraw consent at any time | Instant one-click revocation in `ConsentManager.tsx` that invalidates access tokens. |
| **Right to Erasure** | Citizen-initiated record deletion request | `DpdpRightsModal.tsx` provides an automated erasure request workflow. |
| **Accountability & Audit** | Immutable logging of all health data views | Every record inspection generates a permanent SHA-256 hash-chained block. |

---

## Chapter 6: Quality Assurance, Testing & Cloud Deployment

### 6.1 Automated Unit & Integration Testing
The project includes automated test coverage implemented with **Vitest 5.0.5** in `tests/unit/`:
* `fhir.test.ts` (5 tests): Validates FHIR R4 resource generation for Patient, Practitioner, Observation, MedicationRequest, and DiagnosticReport bundles.
* `rbac.test.ts` (6 tests): Validates permission evaluation under `can()`, verifying that Patients cannot prescribe medication, Doctors cannot dispense drugs, and unauthenticated users are blocked.
* `crypto.test.ts` (4 tests): Tests AES-256-GCM encryption/decryption cycles and verifies that altered authentication tags cause decryption to fail.
* `gateway.test.ts` (3 tests): Tests 14-digit ABHA generation patterns, checksum validity, and OTP expiry verification.

**Test Execution Result:** `18 passed (18 tests) in 346ms (100% pass rate)`.

### 6.2 Production Build Verification
The Next.js production build was verified via `npm run build` using the Turbopack engine:
* Clean TypeScript compilation (0 type errors).
* Static generation of SSG and ISR routes.
* Zero build-time warnings regarding hydration mismatches or dynamic routing conflicts.

### 6.3 Netlify Cloud Deployment Architecture
The platform is deployed live at **`https://abhaplatform.netlify.app/`**. Configured in `netlify.toml`:
* Runtime managed via `@netlify/plugin-nextjs`.
* Automated build pipeline: `prisma generate && prisma db push --accept-data-loss && tsx prisma/seed.ts && next build`.
* **Serverless SQLite Replication**: Because serverless container environments (AWS Lambda / Netlify) have read-only root filesystems, `src/lib/db/prisma.ts` detects serverless execution and automatically replicates the seeded database to `/tmp/dev.db` on boot, ensuring all writes, session updates, and consent approvals function without read-only errors.

---

## Chapter 7: Conclusion & Future Scope

### 7.1 Conclusion
**ABHA Connect** demonstrates that modern web standards—specifically Next.js 16 App Router and React 19—can power complex, secure, and privacy-first healthcare architectures. The application bridges technical rigor with real-world public health policy, fulfilling all practical requirements of both the **INT252** and **INT257** curricula.

### 7.2 Future Scope & Research Directions
1. **AI Clinical Decision Support System (CDSS)**: Integrating an automated drug-drug interaction checker that scans patient prescription histories during encounter creation.
2. **Offline-First PWA for Rural Clinics**: Implementing service workers with IndexedDB queuing to allow rural Primary Health Centres (PHCs) to draft medical encounters during connectivity blackouts.
3. **Voice-to-Prescription Dictation**: Adding Web Speech API support so doctors can dictate diagnoses in regional Indian languages, auto-populating structured form fields.

---

## Chapter 8: References & Bibliography

1. **National Health Authority (NHA)**, Government of India. *Ayushman Bharat Digital Mission (ABDM) Architecture & Sandbox API Specifications (v0.5 & v3.1)*, 2024.
2. **Ministry of Law and Justice**, Government of India. *The Digital Personal Data Protection (DPDP) Act, 2023 (Act No. 22 of 2023)*.
3. **HL7 International**. *Fast Healthcare Interoperability Resources (FHIR) Release 4 (R4) Standard Specification*, 2021.
4. **Next.js Documentation**, Vercel Inc. *Next.js 16 App Router, Server Components & Server Actions Architecture*, 2026.
5. **React Documentation**, Meta Platforms Inc. *React 19 Hooks, Server Components, and Concurrent Features Reference*, 2026.
6. **Prisma Documentation**. *Prisma ORM: Relational Schema Modeling, Client API & Database Seeding*, 2026.
7. **National Institute of Standards and Technology (NIST)**. *Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM) for Confidentiality and Authentication (SP 800-38D)*.
