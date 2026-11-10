import { describe, it, expect } from "vitest";
import { encryptData, decryptData } from "@/lib/security/crypto";
import { calculateAuditHash, GENESIS_HASH } from "@/lib/security/audit";

describe("Cryptographic Subsystem & Hash Chaining", () => {
  it("should encrypt and decrypt sensitive FHIR payloads using AES-256-GCM", () => {
    const sensitivePayload = JSON.stringify({
      resourceType: "Patient",
      id: "pat-secret-99",
      condition: "Hypertension Stage 2",
      confidentialNotes: "Patient allergic to penicillin",
    });

    const encrypted = encryptData(sensitivePayload);
    expect(encrypted).toBeDefined();
    expect(encrypted).not.toBe(sensitivePayload);

    const parsedEncrypted = JSON.parse(encrypted);
    expect(parsedEncrypted.ciphertext).toBeDefined();
    expect(parsedEncrypted.iv).toBeDefined();
    expect(parsedEncrypted.tag).toBeDefined();

    const decrypted = decryptData(encrypted);
    expect(decrypted).toBe(sensitivePayload);
    const parsed = JSON.parse(decrypted);
    expect(parsed.confidentialNotes).toBe("Patient allergic to penicillin");
  });

  it("should fail decryption when ciphertext is tampered with (Auth Tag verification)", () => {
    const sensitivePayload = "Secret clinical notes";
    const encrypted = encryptData(sensitivePayload);
    const parsed = JSON.parse(encrypted);

    // Tamper with ciphertext by altering characters
    parsed.ciphertext = parsed.ciphertext.slice(0, -4) + "AAAA";
    const tamperedPayload = JSON.stringify(parsed);

    expect(() => decryptData(tamperedPayload)).toThrow();
  });

  it("should generate deterministic SHA-256 hashes linking audit blocks", () => {
    const timestamp = new Date("2026-11-02T10:00:00.000Z");
    const hash1 = calculateAuditHash(
      GENESIS_HASH,
      timestamp,
      "DOCTOR",
      "CONSENT_REQUESTED",
      "ConsentRequest",
      "cr-101",
      JSON.stringify({ purpose: "CAREMGT" })
    );

    const hash2 = calculateAuditHash(
      GENESIS_HASH,
      timestamp,
      "DOCTOR",
      "CONSENT_REQUESTED",
      "ConsentRequest",
      "cr-101",
      JSON.stringify({ purpose: "CAREMGT" })
    );

    expect(hash1).toBe(hash2);
    expect(hash1).toMatch(/^[a-f0-9]{64}$/); // 64-char hex string
  });

  it("should detect hash tampering when an audit event attribute is changed", () => {
    const timestamp = new Date("2026-11-02T10:00:00.000Z");
    const originalHash = calculateAuditHash(
      GENESIS_HASH,
      timestamp,
      "DOCTOR",
      "PATIENT_LOOKUP",
      "PatientProfile",
      "pat-001"
    );

    const tamperedHash = calculateAuditHash(
      GENESIS_HASH,
      timestamp,
      "DOCTOR",
      "UNAUTHORIZED_ACCESS", // Tampered action
      "PatientProfile",
      "pat-001"
    );

    expect(originalHash).not.toBe(tamperedHash);
  });
});
