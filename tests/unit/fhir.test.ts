import { describe, it, expect } from "vitest";
import {
  buildPatientResource,
  buildPractitionerResource,
  buildOrganizationResource,
  buildObservationResource,
  buildMedicationRequestResource,
  buildMedicationDispenseResource,
  buildDiagnosticReportResource,
  buildFhirBundle,
} from "@/lib/fhir/builders";

describe("FHIR R4 Resource Builders", () => {
  it("should build a valid FHIR R4 Patient resource", () => {
    const patient = buildPatientResource({
      id: "pat-123",
      abhaNumber: "91-4821-9042-1102",
      abhaAddress: "rahul.sharma@abdm",
      name: "Rahul Sharma",
      gender: "MALE",
      birthDate: "1994-05-14",
    });

    expect(patient.resourceType).toBe("Patient");
    expect(patient.id).toBe("pat-123");
    expect(patient.name?.[0]?.text).toBe("Rahul Sharma");
    expect(patient.identifier?.[0]?.value).toBe("91-4821-9042-1102");
    expect(patient.gender).toBe("male");
    expect(patient.birthDate).toBe("1994-05-14");
  });

  it("should build a valid FHIR R4 Practitioner resource", () => {
    const doc = buildPractitionerResource({
      id: "doc-99",
      hprId: "HPR-IN-2026-9812",
      name: "Dr. Rajesh Sharma",
      qualification: "MBBS, MD (Medicine)",
      councilRegistration: "PMC-2018-9921",
    });

    expect(doc.resourceType).toBe("Practitioner");
    expect(doc.id).toBe("doc-99");
    expect(doc.name?.[0]?.text).toBe("Dr. Rajesh Sharma");
    expect(doc.identifier?.[0]?.value).toBe("HPR-IN-2026-9812");
  });

  it("should build a valid Observation resource for vitals or labs", () => {
    const obs = buildObservationResource({
      id: "obs-bp-1",
      patientId: "pat-123",
      code: "85354-9",
      display: "Blood Pressure",
      value: "128/82",
      unit: "mmHg",
      interpretation: "Normal",
      effectiveDateTime: "2026-11-02T10:00:00.000Z",
    });

    expect(obs.resourceType).toBe("Observation");
    expect(obs.status).toBe("final");
    expect(obs.code?.text).toBe("Blood Pressure");
    expect(obs.interpretation?.[0]?.text).toBe("Normal");
  });

  it("should build a valid MedicationDispense resource", () => {
    const dispense = buildMedicationDispenseResource({
      id: "disp-1",
      prescriptionId: "rx-98124",
      patientId: "pat-123",
      medicationName: "Telmisartan 40mg",
      batchNumber: "BATCH-2026-A12",
      status: "completed",
      quantity: 30,
    });

    expect(dispense.resourceType).toBe("MedicationDispense");
    expect(dispense.status).toBe("completed");
    expect(dispense.medicationCodeableConcept?.text).toBe("Telmisartan 40mg");
    expect(dispense.note?.[0]?.text).toContain("BATCH-2026-A12");
  });

  it("should assemble multiple resources into a standard FHIR R4 Bundle", () => {
    const pat = buildPatientResource({
      id: "pat-1",
      abhaNumber: "91-0000-0000-0001",
      abhaAddress: "demo@abdm",
      name: "Citizen Demo",
      gender: "FEMALE",
      birthDate: "1998-01-01",
    });

    const bundle = buildFhirBundle({
      bundleId: "bundle-demo-01",
      bundleType: "collection",
      resources: [pat],
    });

    expect(bundle.resourceType).toBe("Bundle");
    expect(bundle.type).toBe("collection");
    expect(bundle.entry).toHaveLength(1);
    expect(bundle.entry[0].resource.resourceType).toBe("Patient");
  });
});
