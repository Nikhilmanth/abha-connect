# REST API & Server Actions Reference
### Complete Endpoint & Protocol Specifications for ABHA Connect

---

## 1. REST API Route Handlers

### `GET /api/health`
Edge Runtime health check and readiness probe.
- **Runtime**: `Edge (Next.js 16)`
- **Response**:
```json
{
  "status": "HEALTHY",
  "service": "One Nation One Health Record – ABHA Integrated Platform",
  "gateway": "ABDM-SIMULATED-GATEWAY-V2",
  "timestamp": "2026-11-02T10:00:00.000Z",
  "runtime": "Next.js 16 Edge Runtime (Turbopack)",
  "uptime": "99.98%",
  "features": {
    "abhaGeneration": true,
    "consentManager": true,
    "aes256GcmEncryption": true,
    "sha256AuditChaining": true,
    "fhirR4Bundles": true,
    "dpdpCompliance": true
  }
}
```

---

### `POST /api/v1/abdm/otp/generate`
Generates a simulated 6-digit OTP (`123456`) valid for 5 minutes with rate-limit tracking.
- **Payload**:
```json
{
  "identifier": "91-4821-9042-1102",
  "purpose": "LOGIN"
}
```
- **Response**:
```json
{
  "success": true,
  "sessionId": "otp-sess-cmv...",
  "expiresAt": "2026-11-02T10:05:00.000Z",
  "message": "Simulated OTP dispatched to registered mobile."
}
```

---

### `POST /api/v1/abdm/otp/verify`
Verifies submitted OTP and issues a signed JWT session cookie (`abha_session_token`).
- **Payload**:
```json
{
  "sessionId": "otp-sess-cmv...",
  "otp": "123456"
}
```
- **Response**:
```json
{
  "success": true,
  "user": {
    "id": "usr-pat-01",
    "email": "rahul.sharma@abdm.in",
    "name": "Rahul Sharma",
    "role": "PATIENT"
  }
}
```

---

### `GET /api/v1/abdm/patients/search?query=91-4821-9042-1102`
Searches patient by 14-digit ABHA ID or virtual address.

---

### `GET /api/v1/auth/session`
Returns current user's authenticated session profile and role.

---

## 2. Server Actions Reference

All mutations in the application use strongly-typed Next.js Server Actions with built-in audit logging and path revalidation:

### Patient Module (`src/modules/patient/actions.ts`)
| Server Action | Parameters | Description |
| :--- | :--- | :--- |
| `grantConsentAction` | `requestId: string` | Approves pending consent request, creates `ConsentArtefact` with digital signature simulation, logs SHA-256 audit block. |
| `denyConsentAction` | `requestId: string` | Rejects consent request and notifies requesting practitioner. |
| `revokeConsentAction` | `artefactId: string` | Instantly revokes an active consent artefact, blocking any subsequent doctor queries. |
| `requestDataErasureAction` | `abhaNumber: string, reason: string` | Submits DPDP Act 2023 citizen erasure request. |

### Doctor Module (`src/modules/doctor/actions.ts`)
| Server Action | Parameters | Description |
| :--- | :--- | :--- |
| `lookupPatientAction` | `query: string` | Discovers patient with privacy gatekeeper (clinical history hidden until consent). |
| `raiseConsentRequestAction` | `formData: ConsentRequestInput` | Dispatches time-bound electronic consent request to patient. |
| `checkConsentStatusAction` | `requestId: string` | Polls or verifies live consent grant status. |
| `breakGlassAccessAction` | `patientAbha: string, reason: string` | Activates 4-hour emergency clinical override with mandatory justification. |
| `getPatientRecordsUnderConsentAction` | `patientAbha: string` | HARD RULE: Validates active consent artefact, decrypts FHIR bundles from participating HIPs, returns decrypted clinical list. |
| `createEncounterAction` | `formData: ClinicalEncounterInput` | Documents ICD-10 diagnosis, vitals, creates e-prescription and orders labs, emits FHIR bundle. |

### Pharmacy Module (`src/modules/pharmacy/actions.ts`)
| Server Action | Parameters | Description |
| :--- | :--- | :--- |
| `lookupPrescriptionAction` | `query: string` | Finds prescription by code (`RX-2026-98124`) or ABHA, checks doctor HPR credentials. |
| `dispenseMedicationAction` | `formData: DispenseInput` | Validates batch numbers, expiries, records `Dispense`, generates and encrypts FHIR `MedicationDispense` bundle. |
| `getPharmacyDashboardDataAction` | `None` | Gathers orders, pending count, and dispenses today. |

### Diagnostic Lab Module (`src/modules/lab/actions.ts`)
| Server Action | Parameters | Description |
| :--- | :--- | :--- |
| `getLabDashboardAction` | `None` | Retrieves incoming test orders with patient demographics. |
| `submitLabReportAction` | `formData: LabReportInput` | Evaluates parameters against reference intervals, flags abnormalities, builds and encrypts FHIR `DiagnosticReport` bundle. |

### Admin Module (`src/modules/admin/actions.ts`)
| Server Action | Parameters | Description |
| :--- | :--- | :--- |
| `verifyAuditChainAction` | `None` | Traverses full cryptographic SHA-256 audit ledger from genesis to head, recalculates digests and reports tamper integrity. |
| `getAuditLogsAction` | `limit: number` | Fetches chained blocks with current and previous hashes. |
| `toggleHprVerificationAction` | `practitionerId: string` | Toggles HPR practitioner verification status. |
| `toggleHfrActiveAction` | `institutionId: string` | Empanels or deactivates an HFR healthcare institution. |
