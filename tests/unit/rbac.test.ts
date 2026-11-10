import { describe, it, expect } from "vitest";
import { can, UserContext } from "@/lib/security/rbac";

describe("RBAC Policy Matrix Evaluation", () => {
  const patientUser: UserContext = {
    id: "usr-patient",
    role: "PATIENT",
    patientProfileId: "prof-patient-1",
  };

  const doctorUser: UserContext = {
    id: "usr-doctor",
    role: "DOCTOR",
    practitionerProfileId: "prof-doctor-1",
  };

  const pharmacistUser: UserContext = {
    id: "usr-pharma",
    role: "PHARMACIST",
  };

  const labUser: UserContext = {
    id: "usr-lab",
    role: "LAB_TECHNICIAN",
  };

  const adminUser: UserContext = {
    id: "usr-admin",
    role: "ADMIN",
  };

  it("should allow a PATIENT to manage their own consents and records", () => {
    expect(can(patientUser, "CONSENT_GRANT", "ConsentRequest")).toBe(true);
    expect(can(patientUser, "CONSENT_REVOKE", "ConsentRequest")).toBe(true);
    expect(can(patientUser, "READ", "PatientRecord", { resourceOwnerId: "prof-patient-1" })).toBe(true);
  });

  it("should block a PATIENT from accessing another patient's health records", () => {
    expect(can(patientUser, "READ", "PatientRecord", { resourceOwnerId: "prof-other-patient" })).toBe(false);
    expect(can(patientUser, "HPR_MANAGE", "PractitionerProfile")).toBe(false);
  });

  it("should allow a DOCTOR to read health records only with active consent or break-glass", () => {
    // Without active consent
    expect(can(doctorUser, "READ", "PatientRecord", { hasValidConsent: false })).toBe(false);
    // With active consent
    expect(can(doctorUser, "READ", "PatientRecord", { hasValidConsent: true })).toBe(true);
    // With emergency break-glass
    expect(can(doctorUser, "READ", "PatientRecord", { isEmergencyBreakGlass: true })).toBe(true);
  });

  it("should allow a PHARMACIST to dispense prescriptions but not access general records", () => {
    expect(can(pharmacistUser, "DISPENSE", "Prescription")).toBe(true);
    expect(can(pharmacistUser, "READ", "PatientRecord")).toBe(false);
    expect(can(pharmacistUser, "CONSENT_GRANT", "ConsentRequest")).toBe(false);
  });

  it("should allow a LAB_TECHNICIAN to submit lab reports but not dispense prescriptions", () => {
    expect(can(labUser, "WRITE", "LabReport")).toBe(true);
    expect(can(labUser, "UPLOAD_REPORT", "LabReport")).toBe(true);
    expect(can(labUser, "DISPENSE", "Prescription")).toBe(false);
  });

  it("should allow an ADMIN to verify registries and verify audit logs", () => {
    expect(can(adminUser, "HPR_MANAGE", "PractitionerProfile")).toBe(true);
    expect(can(adminUser, "HFR_MANAGE", "Institution")).toBe(true);
    expect(can(adminUser, "AUDIT_VERIFY", "AuditEvent")).toBe(true);
  });
});
