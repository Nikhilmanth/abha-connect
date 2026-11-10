# Security, Cryptography & Regulatory Compliance
### DPDP Act 2023 & ABDM Technical Implementation Specification

---

## 1. Digital Personal Data Protection (DPDP) Act 2023 Conformance

The platform is designed around the principles of **Purpose Limitation**, **Data Minimization**, and **Citizen Sovereignty** under the DPDP Act 2023:

| DPDP Principle | Implementation in ABHA Connect | Code / Route Reference |
| :--- | :--- | :--- |
| **Notice & Informed Consent** | Every consent request specifies exact Purpose (`CAREMGT`, `PUBHLTH`, `HPAYMT`), Health Information types requested, date range, and expiration time. | `src/modules/doctor/components/ConsentRequestModal.tsx` |
| **Right to Information** | Patients have a live, real-time Access Audit Trail displaying which practitioner, hospital, and timestamp viewed their clinical files. | `src/modules/patient/components/AccessLogViewer.tsx` |
| **Right to Revocation** | Patients can immediately revoke an active consent with a single click, instantly terminating access for the physician. | `src/modules/patient/components/ConsentManager.tsx` |
| **Right to Data Portability** | Patients can export their complete personal health history in standard HL7/FHIR R4 JSON format. | `src/modules/patient/components/DpdpRightsModal.tsx` |
| **Right to Erasure** | Citizen-initiated simulated data erasure requests with verification workflow. | `src/modules/patient/components/DpdpRightsModal.tsx` |
| **Data Fiduciary Duty** | Sensitive health records are stored encrypted at rest with hardware-accelerated AES-256-GCM. | `src/lib/security/crypto.ts` |

---

## 2. Centralized RBAC Policy Matrix

All actions are gated through the central evaluation engine `can(user, action, resource, ctx)` in `src/lib/security/rbac.ts`:

| Resource | Action | Patient | Doctor | Pharmacist | Lab Tech | Admin |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **PatientRecord** | `READ` | ✅ (Own Only) | 🔒 (With Consent/Break-Glass) | ❌ | ❌ | ✅ |
| **PatientRecord** | `WRITE` | ❌ | ✅ (Authored) | ❌ | ❌ | ✅ |
| **ConsentRequest** | `CONSENT_REQUEST` | ❌ | ✅ | ❌ | ❌ | ✅ |
| **ConsentRequest** | `CONSENT_GRANT` | ✅ | ❌ | ❌ | ❌ | ✅ |
| **ConsentRequest** | `CONSENT_REVOKE` | ✅ | ❌ | ❌ | ❌ | ✅ |
| **ConsentRequest** | `BREAK_GLASS` | ❌ | ✅ (Audited) | ❌ | ❌ | ✅ |
| **Prescription** | `READ` | ✅ (Own Only) | ✅ (Authored/Consent) | ✅ | ❌ | ✅ |
| **Prescription** | `WRITE` | ❌ | ✅ | ❌ | ❌ | ✅ |
| **Prescription** | `DISPENSE` | ❌ | ❌ | ✅ | ❌ | ✅ |
| **LabOrder** | `READ` | ✅ (Own Only) | ✅ (Ordered/Consent) | ❌ | ✅ | ✅ |
| **LabOrder** | `ORDER_LAB` | ❌ | ✅ | ❌ | ❌ | ✅ |
| **LabReport** | `WRITE / UPLOAD` | ❌ | ❌ | ❌ | ✅ | ✅ |
| **AuditEvent** | `AUDIT_VIEW` | ❌ | ❌ | ❌ | ❌ | ✅ |
| **AuditEvent** | `AUDIT_VERIFY` | ❌ | ❌ | ❌ | ❌ | ✅ |
| **HPR / HFR** | `MANAGE / APPROVE` | ❌ | ❌ | ❌ | ❌ | ✅ |

---

## 3. Cryptographic Engine (AES-256-GCM)

Sensitive clinical bundles are encrypted using **Galois/Counter Mode (GCM)**, providing both confidentiality and cryptographic authenticity assurance.

### Encrypted Payload Format:
```json
{
  "ciphertext": "<Base64 Encrypted String>",
  "iv": "<Base64 16-byte Initialization Vector>",
  "tag": "<Base64 16-byte GCM Authentication Tag>"
}
```

- **Unique IV**: A fresh, cryptographically secure 16-byte IV is generated via `crypto.randomBytes(16)` for every encryption operation.
- **Tamper Protection**: Any bit alteration to the ciphertext or IV causes `decipher.final()` to fail with an authentication tag error, preventing ciphertext malleability attacks.

---

## 4. Append-Only SHA-256 Hash Chained Audit Ledger

Every sensitive access event is appended to an immutable chain where block $n$ cryptographically encapsulates block $n-1$:

$$\text{Hash}_n = \text{SHA-256}(\text{Hash}_{n-1} \parallel \text{Timestamp} \parallel \text{ActorRole} \parallel \text{Action} \parallel \text{ResourceType} \parallel \text{ResourceId} \parallel \text{Details})$$

Where $\text{Hash}_0 = \text{GENESIS\_HASH} = \text{"0000000000000000000000000000000000000000000000000000000000000000"}$.

### Live Tamper Verification Algorithm:
1. Fetch all audit events ordered by `sequenceNumber ASC`.
2. Verify that `event[i].previousHash == event[i-1].currentHash`.
3. Recompute the SHA-256 digest of `event[i]` using its recorded fields.
4. Verify that `recomputedHash == event[i].currentHash`.
5. If any hash does not match, flag the exact block number and reason as a security breach.

---

## 5. Emergency Break-Glass Clinical Protocol

In life-critical emergency situations (e.g. unconscious trauma patient in emergency OPD):
- **Access Granted**: 4-hour temporary bypass of patient consent.
- **Mandatory Justification**: Doctor must enter a minimum 15-character clinical rationale.
- **Audit Logging**: Flagged with action `BREAK_GLASS_OVERRIDE` in the immutable SHA-256 ledger.
- **Patient Notification**: An urgent alert is queued to the patient's portal detailing the emergency override.
