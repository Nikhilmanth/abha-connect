# Technical Architecture & System Design
### ABHA Connect – One Nation One Health Record Platform

---

## 1. High-Level System Architecture

ABHA Connect is designed following the **Ayushman Bharat Digital Mission (ABDM)** decentralized architecture. In this paradigm:
1. **Health Information Providers (HIPs)** (e.g. AIIMS, Fortis, Dr Lal PathLabs) hold patient health records.
2. **Health Information Users (HIUs)** (e.g. consulting physicians) request authorized access to clinical records.
3. **Consent Manager (CM)** orchestrates electronic consent artefacts granted by the **Data Principal (Patient)**.
4. **Health Facility Registry (HFR)** and **Healthcare Professionals Registry (HPR)** verify institution licenses and practitioner registrations.

```mermaid
graph TD
    subgraph "Clients & Presentation"
        Citizen["Citizen / Patient (PHR Portal)"]
        Doctor["Practitioner (HIU Clinical Console)"]
        Pharmacy["Pharmacy Dispensary Node"]
        Lab["Diagnostic Laboratory Node"]
        Admin["Ecosystem Governance Console"]
    end

    subgraph "Next.js 16 Gateway & Proxy Layer"
        Proxy["Proxy Layer (src/proxy.ts)"]
        AuthToken["JWT httpOnly Session Cookie"]
        RBAC["RBAC Policy Engine (can())"]
    end

    subgraph "ABDM Core Subsystems"
        ConsentEngine["ABDM Consent Engine"]
        CryptoEngine["AES-256-GCM Encryption"]
        AuditLedger["SHA-256 Chained Hash Ledger"]
        FhirParser["HL7/FHIR R4 Bundle Synthesizer"]
    end

    subgraph "Data Persistence Layer"
        Prisma["Prisma ORM (v6.19.3)"]
        Database[("Relational Database (14 Models)")]
    end

    Citizen --> Proxy
    Doctor --> Proxy
    Pharmacy --> Proxy
    Lab --> Proxy
    Admin --> Proxy

    Proxy --> AuthToken
    Proxy --> RBAC
    RBAC --> ConsentEngine
    ConsentEngine --> CryptoEngine
    ConsentEngine --> AuditLedger
    ConsentEngine --> FhirParser

    ConsentEngine --> Prisma
    CryptoEngine --> Prisma
    AuditLedger --> Prisma
    FhirParser --> Prisma
    Prisma --> Database
```

---

## 2. Next.js 16 App Router Architectural Features

| Architecture Concept | Implementation in ABHA Connect | File Reference |
| :--- | :--- | :--- |
| **Proxy Route Guard** | Next.js 16 convention replacing legacy middleware. Validates JWT sessions and role paths. | `src/proxy.ts` |
| **Server Components (RSC)** | Server-rendered pages with direct database queries for optimal performance and zero client bundle overhead. | `src/app/dashboard/patient/page.tsx`, `src/app/dashboard/doctor/page.tsx` |
| **Server Actions** | Strongly-typed form mutations with automatic path revalidation and transaction auditing. | `src/modules/patient/actions.ts`, `src/modules/doctor/actions.ts` |
| **Parallel Routes** | Multi-slot admin dashboard loading independent modules simultaneously (`@analytics`, `@audit`, `@status`). | `src/app/dashboard/admin/layout.tsx` |
| **Intercepting Routes** | Previewing clinical health records in a modal over the timeline with direct SSR fallback on refresh. | `src/app/dashboard/patient/records/@modal/(.)[id]/page.tsx` |
| **Incremental Static Regeneration** | Public hospital directory cached at edge with background revalidation every 60 seconds. | `src/app/institutions/page.tsx` |
| **Edge API Route** | Lightweight high-speed gateway health ping running in the Edge runtime. | `src/app/api/health/route.ts` |

---

## 3. Database Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    User ||--o| PatientProfile : "has profile"
    User ||--o| PractitionerProfile : "has profile"
    User ||--o{ AuditEvent : "acts in"
    User ||--o{ Notification : "receives"

    Institution ||--o{ PractitionerProfile : "employs"
    Institution ||--o{ CareContext : "hosts"
    Institution ||--o{ HealthRecord : "originates"
    Institution ||--o{ Dispense : "dispenses"
    Institution ||--o{ LabOrder : "fulfills"

    PatientProfile ||--o{ CareContext : "links"
    PatientProfile ||--o{ HealthRecord : "owns"
    PatientProfile ||--o{ ConsentRequest : "grants/denies"
    PatientProfile ||--o{ Prescription : "receives"
    PatientProfile ||--o{ Dispense : "receives"
    PatientProfile ||--o{ LabOrder : "receives"

    CareContext ||--o{ HealthRecord : "groups"
    CareContext ||--o{ Prescription : "groups"
    CareContext ||--o{ LabOrder : "groups"

    PractitionerProfile ||--o{ ConsentRequest : "requests"
    PractitionerProfile ||--o{ HealthRecord : "authors"
    PractitionerProfile ||--o{ Prescription : "prescribes"
    PractitionerProfile ||--o{ LabOrder : "orders"

    ConsentRequest ||--o| ConsentArtefact : "generates upon approval"
    Prescription ||--o{ Dispense : "fulfilled by"
    LabOrder ||--o| LabReport : "concludes with"
```

---

## 4. ABDM Consent State Machine & Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Doctor as Dr. Rajesh (HIU)
    participant Gateway as ABDM Gateway / Proxy
    actor Patient as Rahul Sharma (Data Principal)
    participant HIP as Participating Hospital (HIP)
    participant Audit as SHA-256 Ledger

    Doctor->>Gateway: Lookup Citizen by ABHA (91-4821-9042-1102)
    Gateway-->>Doctor: Shielded Demographics (Clinical History Hidden)
    Doctor->>Gateway: Raise Electronic Consent Request (Purpose: CAREMGT, 30 Days)
    Gateway->>Audit: Append Block: CONSENT_REQUESTED
    Gateway->>Patient: Dispatch Push Notification & SMS Alert
    Patient->>Gateway: Review Requested HI Types (Prescription, DiagnosticReport)
    Patient->>Gateway: Grant Consent (Approve / Sign Artefact)
    Gateway->>Audit: Append Block: CONSENT_GRANTED (Artefact ID issued)
    Doctor->>Gateway: Fetch Decrypted Cross-Institutional Records (with Artefact ID)
    Gateway->>Gateway: Validate Artefact: unexpired, unrevoked & doctor matches
    Gateway->>HIP: Retrieve Encrypted FHIR Bundles
    Gateway->>Gateway: Decrypt using AES-256-GCM & verify Auth Tag
    Gateway->>Audit: Append Block: HEALTH_RECORD_VIEWED
    Gateway-->>Doctor: Render Decrypted FHIR R4 Bundle in Clinical Viewer
```
