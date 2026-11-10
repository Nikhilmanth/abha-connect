# Engineering Team Contribution Breakdown
### Division of Core Modules Across 4 Engineering Contributors

---

## 👥 Module Distribution Matrix

| Contributor | Engineering Focus & Assigned Modules | Core Files & Implementation Deliverables |
| :--- | :--- | :--- |
| **Member 1**<br>*(Lead Full-Stack Architect)* | **Core Architecture, Identity & Data Layer**<br>&bull; Next.js 16 App Router scaffolding & configuration<br>&bull; Database schema design (14 relational models in Prisma)<br>&bull; JWT session engine with `httpOnly` secure cookies<br>&bull; Proxy security route protection (`src/proxy.ts`)<br>&bull; Simulated ABDM Gateway (14-digit ABHA generator & OTP) | &bull; `prisma/schema.prisma`<br>&bull; `prisma/seed.ts`<br>&bull; `src/proxy.ts`<br>&bull; `src/lib/auth/session.ts`<br>&bull; `src/lib/abdm/gateway.ts`<br>&bull; `src/modules/identity/` |
| **Member 2**<br>*(Security & Governance Lead)* | **Security Engine, Cryptography & Admin Portal**<br>&bull; Authenticated AES-256-GCM payload encryption<br>&bull; Append-only SHA-256 hash chained immutable audit ledger<br>&bull; Mathematical tamper-integrity verification algorithm<br>&bull; Admin governance dashboard with Next.js Parallel Routes<br>&bull; HFR & HPR registry onboarding and verification workflows | &bull; `src/lib/security/crypto.ts`<br>&bull; `src/lib/security/audit.ts`<br>&bull; `src/lib/security/rbac.ts`<br>&bull; `src/modules/admin/actions.ts`<br>&bull; `src/app/dashboard/admin/layout.tsx`<br>&bull; `src/app/dashboard/admin/@audit/` |
| **Member 3**<br>*(Clinical Systems Engineer)* | **Doctor Portal & ABDM Consent Manager Engine**<br>&bull; Citizen patient discovery via ABHA Number & Address<br>&bull; Shielded demographics privacy gatekeeper<br>&bull; Time-bound electronic consent request workflow<br>&bull; Emergency Break-Glass clinical override with audit flag<br>&bull; Cross-institutional decrypted record viewer (FHIR R4)<br>&bull; Clinical encounter documentation & e-prescription creator | &bull; `src/modules/doctor/actions.ts`<br>&bull; `src/modules/doctor/schemas.ts`<br>&bull; `src/modules/doctor/components/PatientLookup.tsx`<br>&bull; `src/modules/doctor/components/ConsentRequestModal.tsx`<br>&bull; `src/modules/doctor/components/BreakGlassModal.tsx`<br>&bull; `src/modules/doctor/components/ClinicalEncounterForm.tsx` |
| **Member 4**<br>*(Frontend & Allied Operations)* | **Patient PHR, Pharmacy, Lab & Public Showcase**<br>&bull; Digital ABHA Card with printable styles & QR code<br>&bull; Interactive patient vitals widget (Recharts graphs)<br>&bull; Consent Center (Approve / Partial / Revoke with optimistic UI)<br>&bull; Pharmacy e-prescription verification & batch dispensation<br>&bull; Diagnostic lab order management & abnormality flagging<br>&bull; Multilingual i18n support (English, Hindi, Punjabi)<br>&bull; Dedicated Rendering Strategy Showcase (`/compare-rendering`) | &bull; `src/modules/patient/components/AbhaCard.tsx`<br>&bull; `src/modules/patient/components/VitalsWidget.tsx`<br>&bull; `src/modules/patient/components/ConsentManager.tsx`<br>&bull; `src/modules/pharmacy/`<br>&bull; `src/modules/lab/`<br>&bull; `src/lib/i18n/`<br>&bull; `src/app/compare-rendering/` |

---

## 🎯 Viva Defense Alignment by Contributor

Each student can independently speak to their module in deep technical detail during evaluation:
1. **Member 1**: Can explain Next.js 16 App Router lifecycle, Prisma schema indexing, foreign key constraints, session cookie security flags (`SameSite=Lax`, `httpOnly`), and the ABDM identifier generator algorithm.
2. **Member 2**: Can explain AES-256-GCM authenticated cipher mechanics (IV derivation and 128-bit authentication tag verification), the SHA-256 hash chaining formula ($\text{Hash}_n = \text{SHA256}(\text{Hash}_{n-1} \parallel ...)$), and how Next.js parallel routes handle asynchronous slots simultaneously.
3. **Member 3**: Can explain the ABDM consent lifecycle state transitions (REQUESTED &rarr; GRANTED / DENIED &rarr; REVOKED), how the privacy gatekeeper shields sensitive diagnostic data, the legal ethics of the emergency break-glass override, and HL7/FHIR R4 JSON schema compliance.
4. **Member 4**: Can explain React 19 performance optimizations (`React.memo`, `useMemo` dependency arrays), Recharts SVG coordinate mathematics, stale-while-revalidate caching under Incremental Static Regeneration (ISR `revalidate = 60`), and pharmaceutical batch governance.
