# Live Evaluator Demonstration Script (5-Minute Viva Walkthrough)
### ABHA Connect – One Nation One Health Record Platform

---

## ⏱️ Minute-by-Minute Live Presentation Guide

### 🕒 Minute 1: Problem Statement & High-Impact Landing Page
1. **Open**: `http://localhost:3000/`
2. **Present**:
   - *"Welcome to ABHA Connect, an Ayushman Bharat Digital Mission (ABDM) compliant digital health platform designed to unify medical records for 1.4 billion Indian citizens."*
   - Point out the **real-time statistics counter strip** (12 citizens, 5 empaneled facilities, 6 verified doctors, 100% AES-256-GCM encrypted).
   - Demonstrate the **Multilingual Switcher** in the top-right: click `हिन्दी` &rarr; observe immediate translation to *"एक राष्ट्र। एक स्वास्थ्य रिकॉर्ड।"*, click `ਪੰਜਾਬੀ`, then switch back to `EN`.
   - Scroll down to highlight the **5 Persona Role Exploration Cards** and the **4-Step How It Works guide**.

---

### 🕒 Minute 2: Citizen Personal Health Record (PHR) Portal
1. **Action**: Click `Access Role Portals` &rarr; click demo chip **`Rahul Sharma (Patient)`** &rarr; arrive at `/dashboard/patient`.
2. **Present**:
   - **Digital ABHA Card**: Point out the simulated dynamic QR code, 14-digit ABHA ID (`91-4821-9042-1102`), and ABDM virtual address (`rahul.sharma@abdm`). Click **Print Card** to demonstrate print styles.
   - **Interactive Vitals Widget**: Demonstrate the interactive Recharts multi-metric graphs (Blood Pressure, Heart Rate, Glucose, SpO2).
   - **Unified Health Records Timeline**: Click **View Health Records (3)** &rarr; show filter tags. Click a record to demonstrate the **Next.js 16 Intercepting Route (`@modal/(.)[id]`)** modal preview over the timeline. Refresh the browser to prove direct SSR canonical fallback (`/dashboard/patient/records/[id]`).
   - **Consent Center**: Open `/dashboard/patient/consents` &rarr; demonstrate pending consent management with one-click **Approve** and instant **Revocation**.
   - **DPDP Act 2023 Compliance**: Click **DPDP Rights & Data Export** &rarr; demonstrate instant FHIR R4 JSON export and simulated erasure request.

---

### 🕒 Minute 3: Practitioner Portal & Privacy Gatekeeper
1. **Action**: Click logout &rarr; click demo chip **`Dr. Rajesh Sharma (Doctor)`** &rarr; arrive at `/dashboard/doctor`.
2. **Present**:
   - Point out the doctor's verified **Healthcare Professionals Registry (HPR)** badge (`HPR-IN-2026-9812`) and AIIMS institutional affiliation.
   - **ABDM Privacy Gatekeeper in Action**: In the search input, click demo chip `Priya Patel` &rarr; click **Search Citizen**.
     - Point out the **Saffron Gatekeeper Alert**: clinical history is shielded by law under ABDM privacy guidelines.
     - Click **Request Consent** &rarr; show purpose selection (`CAREMGT`), health info types, and expiry dates.
     - Click **Emergency Break-Glass** &rarr; show the audited 4-hour clinical emergency override modal.
   - **Decrypted Cross-Institutional Records**: Click demo chip `Rahul Sharma (With active records)` &rarr; observe the active consent badge (`ARTEFACT-PB-2026-001`).
     - Inspect the decrypted records list &rarr; click **View Full FHIR Bundle** to inspect the clinical interpretation and raw FHIR R4 JSON tree.
   - **Document Clinical Encounter**: Switch to the **Document Clinical Encounter & E-Prescription** tab &rarr; point out ICD-10 diagnosis, vital inputs, medication items with frequency and dosage, and click **Finalize Clinical Encounter & Sign E-Prescription**.

---

### 🕒 Minute 4: Pharmacy Dispensation & Diagnostic Laboratory
1. **Action**: Switch to **`Apollo Pharmacy (Pharmacist)`** &rarr; arrive at `/dashboard/pharmacy`.
2. **Present**:
   - In the verification box, click demo chip `Hypertension e-Prescription (Rahul Sharma) (RX-2026-98124)`.
   - Verify practitioner HPR credentials, diagnosis, and prescribed medications table.
   - Enter batch number `BATCH-2026-A12`, verify expiry, and click **Confirm Dispense & Sign FHIR Artefact**.
   - Explain that an encrypted FHIR `MedicationDispense` bundle was automatically generated and appended to the patient's record timeline.
   - Scroll down to review the **Pharmacy Dispensary Inventory-Lite** table with stock status badges.
3. **Action**: Switch to **`Dr Lal PathLabs (Lab Technician)`** &rarr; arrive at `/dashboard/lab`.
4. **Present**:
   - In the diagnostic orders list, click **Enter Results** on `LAB-2026-4431`.
   - Point out the automated physiological abnormality calculation: changing Total Cholesterol to `220 mg/dL` automatically updates the status badge to `High`.
   - Click **Finalize & Issue DiagnosticReport FHIR Bundle** &rarr; observe instant synchronization.

---

### 🕒 Minute 5: Governance, Cryptographic Audit Ledger & Rendering Showcase
1. **Action**: Switch to **`National Admin`** &rarr; arrive at `/dashboard/admin`.
2. **Present**:
   - **Next.js 16 Parallel Routes**: Explain that the screen is assembled concurrently via parallel slots:
     - `@analytics`: Live ecosystem telemetry and clinical records breakdown.
     - `@audit`: Cryptographic SHA-256 Hash-Chained Audit Ledger.
     - `@status`: Gateway health monitor (32ms latency, 99.98% uptime, AES-256-GCM specs).
   - **Live Tamper Verification**: Click **Verify Chain Integrity** &rarr; observe the verification banner verifying 100% chain integrity across all blocks.
   - Click **Export CSV** to download the audit log.
3. **Action**: Navigate to `http://localhost:3000/compare-rendering`.
4. **Present**:
   - Explain the 4 rendering paradigms: **SSG** (build time), **ISR** (`revalidate = 60s`), **SSR** (dynamic per-request), and **CSR** (browser-hydrated interactive counter).
   - Click the interactive counter on the CSR card.
   - Reference the architectural defense comparison matrix table.
5. **Conclude**: Invite questions from the evaluators!
