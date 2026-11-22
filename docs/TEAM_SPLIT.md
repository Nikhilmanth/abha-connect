# 3-Member Engineering Team Breakdown & Viva Strategy Guide
## One Nation One Health Record — ABHA Connect
### Dual Course Evaluation: INT252 (ReactJS) & INT257 (Next.js)

---

## 👥 Strategic 3-Member Module Distribution

To ensure every team member has clearly demarcated responsibilities while maximizing individual and team evaluation scores, the project architecture is divided across 3 specialized engineering tracks:

```mermaid
flowchart TD
    subgraph Member1["⭐ Member 1 (YOU - Lead Presenter & High-Scorer)"]
        M1A["Landing Page & Multilingual i18n (en, hi, pa)"]
        M1B["Patient PHR Portal & Printable ABHA Card (QR)"]
        M1C["Interactive Vitals Telemetry (Recharts)"]
        M1D["Consent Management Center (Approve/Deny/Revoke)"]
        M1E["Next.js 16 Intercepting Route (@modal/(.)[id])"]
        M1F["Live Rendering Showcase (/compare-rendering)"]
        M1G["DPDP Act 2023 Compliance (FHIR Export & Erasure)"]
    end

    subgraph Member2["👨‍⚕️ Member 2 (Clinical Systems & Data Flow)"]
        M2A["Doctor (HIU) Portal & HPR Verification"]
        M2B["Patient Discovery & Privacy Gatekeeper"]
        M2C["4-Hour Emergency Break-Glass Override"]
        M2D["Clinical Encounter Documentation Form (Zod)"]
        M2E["HL7/FHIR R4 Bundle Builder & Decrypted Viewer"]
        M2F["ABDM Simulated Gateway (14-digit ABHA & OTP)"]
    end

    subgraph Member3["🛡️ Member 3 (Operations, Security & Governance)"]
        M3A["Pharmacy Portal & e-Prescription Verification"]
        M3B["Batch & Expiry Dispensation (MedicationDispense)"]
        M3C["Diagnostic Lab Portal & Automated LOINC Flagging"]
        M3D["Admin Portal via Next.js Parallel Routes"]
        M3E["SHA-256 Hash-Chained Audit Ledger & Verification"]
        M3F["Authenticated AES-256-GCM Encryption Engine"]
    end
```

---

# ⭐ MEMBER 1 (YOU): Lead Presenter, Citizen Portal & Rendering Architecture

> [!TIP]
> **Why this is the easiest part to explain and scores the highest marks:**
> 1. **Completely Visual**: You don't have to explain abstract math or back-end drivers; you click things on screen that the teacher sees immediately.
> 2. **Covers Core Next.js 16 Innovation**: You demonstrate the **Intercepting Route (`@modal/(.)[id]`)**, which is one of the most advanced features in Next.js App Router.
> 3. **Covers Core ReactJS Concepts**: You showcase `React.memo`, `useMemo`, `useEffect` with cleanup, and Context API (`useLanguage()`).
> 4. **Master of Rendering**: You own the `/compare-rendering` page, which lets you answer any teacher question on **SSG vs ISR vs SSR vs CSR** in 60 seconds with live proof!

### 📂 Your Assigned Files & Deliverables:
* **Landing Page & Internationalization**: [`src/app/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/page.tsx), [`src/lib/i18n/LanguageContext.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/lib/i18n/LanguageContext.tsx), [`src/lib/i18n/translations.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/lib/i18n/translations.ts)
* **Patient PHR Dashboard**: [`src/app/dashboard/patient/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/patient/page.tsx), [`src/app/dashboard/patient/layout.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/patient/layout.tsx)
* **Digital ABHA Card**: [`src/modules/patient/components/AbhaCard.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/patient/components/AbhaCard.tsx)
* **Vitals Telemetry Widget**: [`src/modules/patient/components/VitalsWidget.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/patient/components/VitalsWidget.tsx)
* **Consent Manager**: [`src/modules/patient/components/ConsentManager.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/patient/components/ConsentManager.tsx), [`src/modules/patient/actions.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/patient/actions.ts)
* **Intercepting Route & Timeline**: [`src/modules/patient/components/TimelineCard.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/patient/components/TimelineCard.tsx), [`src/app/dashboard/patient/records/@modal/(.)[id]/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/patient/records/@modal/(.)[id]/page.tsx)
* **Rendering Strategies Showcase**: [`src/app/compare-rendering/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/compare-rendering/page.tsx), [`src/app/institutions/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/institutions/page.tsx)
* **DPDP Rights & Erasure**: [`src/modules/patient/components/DpdpRightsModal.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/patient/components/DpdpRightsModal.tsx)

---

### 🎙️ Exactly What YOU Should Say in the Viva (2-Minute Demo Script)

1. **Step 1 (Landing Page & i18n)**:
   > *"Good morning/afternoon, Sir/Ma'am. I built and managed the Citizen PHR Portal, Multilingual UI Architecture, and Next.js Rendering Strategies. Starting with the public landing page, we implemented full static pre-rendering (SSG). In the top-right corner, we built a React Context-powered trilingual switcher (`useLanguage()`). When I click Hindi (`हिन्दी`) or Punjabi (`ਪੰਜਾਬੀ`), the UI updates instantly across all sections without page reloads or layout shift."*

2. **Step 2 (Citizen PHR & ABHA Card)**:
   > *"Logging in as citizen Rahul Sharma, we arrive at the Server-Side Rendered (SSR) patient dashboard. Here you see the printable ABHA Card displaying the citizen's 14-digit ABHA Number and dynamic QR code generated via SVG canvas. Below it is the Vitals Telemetry widget, which uses React's `useEffect` with cleanup timers and Recharts to visualize Blood Pressure, Heart Rate, SpO2, and Blood Glucose trends."*

3. **Step 3 (Next.js 16 Intercepting Route — The Big Impression!)**:
   > *"For our medical records timeline, we implemented Next.js 16 Intercepting Routes (`@modal/(.)[id]`). When I click 'View Record' on this Cardiology Consultation, notice that the URL changes to `/records/[id]`, but instead of a full page reload, it opens an in-context modal preview directly over the timeline without losing our scroll position! If I refresh the browser at this exact URL, Next.js falls back seamlessly to the full canonical SSR page."*

4. **Step 4 (Consent Center & Live Rendering Showcase)**:
   > *"Under our Consent Center, the citizen exercises complete control under the DPDP Act 2023. When a doctor requests access, the patient can Approve or Revoke access with a single click, instantly invalidating active tokens via Server Actions (`revalidatePath`). Finally, on our `/compare-rendering` route, we created a live showcase demonstrating SSG, ISR (with a 60-second revalidation period for our institutions directory), SSR, and CSR side-by-side with live server timestamps."*

---

### ❓ Top 5 Questions the Teacher Will Ask YOU & Your Model Answers

#### Q1: "Where have you used hooks other than `useState`, and why did you use them?"
* **Your Answer**:
  > *"In `VitalsWidget.tsx`, I used `useEffect` to manage a live heartbeat interval timer, including a proper return cleanup function to prevent memory leaks when the component unmounts. In `TimelineCard.tsx`, I used `useMemo` to memoize badge color computation, and wrapped the component in `React.memo` so cards don't unnecessarily re-render when search filter parameters change on the timeline. Finally, in `LanguageContext.tsx`, I built a custom hook `useLanguage()` utilizing `useContext` for global i18n state."*

#### Q2: "Can you explain the difference between SSG, ISR, SSR, and CSR in your project?"
* **Your Answer**:
  > *"Certainly! We built a dedicated page at `/compare-rendering` demonstrating this:*
  > * * **SSG (Static Site Generation)**: Pre-rendered once at build time for maximum speed (used for our Landing Page `/`).*
  > * * **ISR (Incremental Static Regeneration)**: Cached at the edge but re-generated in the background every 60 seconds using `export const revalidate = 60` (used for our Public Institutions Directory `/institutions`).*
  > * * **SSR (Server-Side Rendering)**: Rendered on the server on every request to read dynamic authentication cookies and decrypt patient records (used for `/dashboard/patient`).*
  > * * **CSR (Client-Side Rendering)**: Rendered and hydrated in the user's browser for interactive widgets like our Vitals charts and Consent Manager.*"

#### Q3: "What is an Intercepting Route in Next.js, and why did you use it?"
* **Your Answer**:
  > *"An Intercepting Route allows Next.js to load a route from another part of the application inside the current layout. In our patient timeline (`src/app/dashboard/patient/records/@modal/(.)[id]/page.tsx`), when a user clicks a record, it intercepts the navigation and renders a modal preview on top of the list without navigating away. This preserves the user's scroll position, while still giving the record its own shareable canonical URL if opened directly or refreshed."*

#### Q4: "How does the citizen revoke consent under the DPDP Act 2023?"
* **Your Answer**:
  > *"In `ConsentManager.tsx`, when the citizen clicks 'Revoke Access', it triggers a Server Action (`revokeConsentAction`) in `src/modules/patient/actions.ts`. In a database transaction, Prisma marks `isRevoked: true` on the `ConsentArtefact` and updates the status to `REVOKED`. This automatically invalidates any provider decryption tokens, logs the action to our SHA-256 audit ledger, and calls `revalidatePath()` to refresh the UI immediately."*

#### Q5: "How does your trilingual switcher work without prop drilling?"
* **Your Answer**:
  > *"We created `LanguageContext.tsx` using React's Context API (`createContext`, `useContext`). It wraps the root layout in `<LanguageProvider>`. Any component anywhere in the tree can simply call `const { t, language, setLanguage } = useLanguage()` to read translated strings from our dictionary and update the language with zero prop drilling."*

---

# 👨‍⚕️ MEMBER 2: Clinical Systems & Data Flow

### 📂 Assigned Files & Deliverables:
* [`src/app/dashboard/doctor/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/doctor/page.tsx)
* [`src/modules/doctor/components/PatientLookup.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/doctor/components/PatientLookup.tsx)
* [`src/modules/doctor/components/PatientRecordViewer.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/doctor/components/PatientRecordViewer.tsx)
* [`src/modules/doctor/components/ClinicalEncounterForm.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/doctor/components/ClinicalEncounterForm.tsx)
* [`src/modules/doctor/components/BreakGlassModal.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/doctor/components/BreakGlassModal.tsx)
* [`src/modules/doctor/actions.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/doctor/actions.ts), [`src/modules/doctor/schemas.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/doctor/schemas.ts)
* [`src/components/fhir/FhirBundleViewer.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/components/fhir/FhirBundleViewer.tsx), [`src/lib/fhir/builders.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/lib/fhir/builders.ts)

### ❓ Top Questions for Member 2:
1. **"How does the ABDM Privacy Gatekeeper shield records before consent?"**
   * *Answer*: In `PatientLookup.tsx` and `fetchConsentHealthRecords()`, when a doctor searches a patient's ABHA, the backend checks for an active, unexpired, and unrevoked `ConsentArtefact`. If missing, only basic non-sensitive demographics are returned, and a Saffron Gatekeeper banner alerts the doctor that clinical records are protected until consent is requested and granted.
2. **"What is the Emergency Break-Glass protocol?"**
   * *Answer*: In critical emergencies (trauma, unconscious patients), a doctor can exercise an Emergency Override (`breakGlassAccessAction`). It requires a mandatory clinical justification, grants time-boxed 4-hour access, generates a high-priority audit alert, and notifies the citizen post-access.
3. **"How is HL7/FHIR R4 standard implemented in this project?"**
   * *Answer*: In `src/lib/fhir/builders.ts`, we construct standard FHIR R4 JSON collection bundles containing `Patient`, `Practitioner`, `Encounter`, `Condition`, `Observation`, `MedicationRequest`, and `DiagnosticReport` resources with standard coding systems (SNOMED-CT, LOINC, ICD-10).

---

# 🛡️ MEMBER 3: Operations, Security & Governance

### 📂 Assigned Files & Deliverables:
* [`src/app/dashboard/pharmacy/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/pharmacy/page.tsx), [`src/modules/pharmacy/`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/pharmacy/)
* [`src/app/dashboard/lab/page.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/lab/page.tsx), [`src/modules/lab/`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/modules/lab/)
* [`src/app/dashboard/admin/layout.tsx`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/admin/layout.tsx), [`src/app/dashboard/admin/@analytics/`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/admin/@analytics/), [`@audit/`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/admin/@audit/), [`@status/`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/app/dashboard/admin/@status/)
* [`src/lib/security/audit.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/lib/security/audit.ts), [`src/lib/security/crypto.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/lib/security/crypto.ts), [`src/lib/security/rbac.ts`](file:///c:/Users/ASUS/Desktop/project%20next.js/src/lib/security/rbac.ts)

### ❓ Top Questions for Member 3:
1. **"How do Next.js Parallel Routes work in your Admin dashboard?"**
   * *Answer*: In `src/app/dashboard/admin/layout.tsx`, the layout accepts three concurrent slots: `props.analytics`, `props.audit`, and `props.status`. Next.js renders these parallel sub-routes simultaneously on the server with independent data fetching streams and error boundaries.
2. **"How does your append-only cryptographic audit chain guarantee tamper detection?"**
   * *Answer*: Every audit event is chained to the previous block's SHA-256 digest:
     $$\text{Hash}_n = \text{SHA256}(\text{Hash}_{n-1} \parallel \text{timestamp} \parallel \text{actorRole} \parallel \text{action} \parallel \text{resourceType} \parallel \text{resourceId})$$
     In `verifyAuditChainIntegrity()`, clicking 'Verify Chain Integrity' recalculates all hashes from genesis to head. If even one character is altered in the database, the entire downstream chain breaks with an exact index alert.
3. **"How does the diagnostic lab detect abnormal values automatically?"**
   * *Answer*: In `LabOrdersManager.tsx`, incoming multi-parameter LOINC tests (e.g. Total Cholesterol, HbA1c) are checked against physiological reference ranges on change, automatically updating the status badge to `Normal`, `High`, or `Critical`.
