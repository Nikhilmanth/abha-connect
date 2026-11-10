/**
 * Pure HL7 FHIR Release 4 Resource and Bundle Builders
 * Adheres strictly to ABDM Health Information Exchange (HIE) specifications.
 */

export interface FhirResource {
  resourceType: string;
  id: string;
  [key: string]: any;
}

export interface FhirBundle {
  resourceType: "Bundle";
  id: string;
  type: "document" | "collection" | "transaction";
  timestamp: string;
  entry: Array<{
    fullUrl: string;
    resource: FhirResource;
  }>;
}

/**
 * Builds a FHIR R4 Patient Resource
 */
export function buildPatientResource(params: {
  id: string;
  abhaNumber: string;
  abhaAddress: string;
  name: string;
  gender: string;
  birthDate: string;
  phone?: string;
}): FhirResource {
  return {
    resourceType: "Patient",
    id: params.id,
    identifier: [
      {
        system: "https://healthid.ndhm.gov.in",
        value: params.abhaNumber,
        type: { text: "ABHA Number" },
      },
      {
        system: "https://ndhm.gov.in/abhaAddress",
        value: params.abhaAddress,
        type: { text: "ABHA Address" },
      },
    ],
    name: [{ text: params.name }],
    gender: params.gender.toLowerCase(),
    birthDate: params.birthDate,
    telecom: params.phone ? [{ system: "phone", value: params.phone }] : undefined,
  };
}

/**
 * Builds a FHIR R4 Practitioner Resource
 */
export function buildPractitionerResource(params: {
  id: string;
  hprId: string;
  name: string;
  qualification: string;
  councilRegistration: string;
}): FhirResource {
  return {
    resourceType: "Practitioner",
    id: params.id,
    identifier: [
      {
        system: "https://hpr.abdm.gov.in",
        value: params.hprId,
      },
      {
        system: "https://doctor.ndhm.gov.in",
        value: params.councilRegistration,
      },
    ],
    name: [{ text: params.name }],
    qualification: [{ code: { text: params.qualification } }],
  };
}

/**
 * Builds a FHIR R4 Organization Resource (HIP)
 */
export function buildOrganizationResource(params: {
  id: string;
  hfrId: string;
  name: string;
  type: string;
}): FhirResource {
  return {
    resourceType: "Organization",
    id: params.id,
    identifier: [
      {
        system: "https://facility.ndhm.gov.in",
        value: params.hfrId,
      },
    ],
    name: params.name,
    type: [{ text: params.type }],
  };
}

/**
 * Builds a FHIR R4 Observation Resource (e.g. Vitals or Lab metric)
 */
export function buildObservationResource(params: {
  id: string;
  patientId: string;
  code: string;
  display: string;
  value: number | string;
  unit?: string;
  interpretation?: "Normal" | "High" | "Low" | "Critical";
  effectiveDateTime: string;
}): FhirResource {
  return {
    resourceType: "Observation",
    id: params.id,
    status: "final",
    code: {
      coding: [{ system: "http://loinc.org", code: params.code, display: params.display }],
      text: params.display,
    },
    subject: { reference: `Patient/${params.patientId}` },
    effectiveDateTime: params.effectiveDateTime,
    valueQuantity:
      typeof params.value === "number"
        ? { value: params.value, unit: params.unit }
        : undefined,
    valueString: typeof params.value === "string" ? params.value : undefined,
    interpretation: params.interpretation
      ? [{ text: params.interpretation }]
      : undefined,
  };
}

/**
 * Builds a FHIR R4 MedicationRequest Resource (Prescription)
 */
export function buildMedicationRequestResource(params: {
  id: string;
  patientId: string;
  practitionerId: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}): FhirResource {
  return {
    resourceType: "MedicationRequest",
    id: params.id,
    status: "active",
    intent: "order",
    medicationCodeableConcept: { text: params.medicationName },
    subject: { reference: `Patient/${params.patientId}` },
    requester: { reference: `Practitioner/${params.practitionerId}` },
    dosageInstruction: [
      {
        text: `${params.dosage}, ${params.frequency} for ${params.duration}`,
        patientInstruction: params.instructions,
      },
    ],
  };
}

/**
 * Builds a FHIR R4 MedicationDispense Resource
 */
export function buildMedicationDispenseResource(params: {
  id: string;
  prescriptionId: string;
  patientId: string;
  medicationName: string;
  batchNumber: string;
  status: "completed" | "in-progress" | "cancelled";
  quantity: number;
}): FhirResource {
  return {
    resourceType: "MedicationDispense",
    id: params.id,
    status: params.status,
    medicationCodeableConcept: { text: params.medicationName },
    subject: { reference: `Patient/${params.patientId}` },
    authorizingPrescription: [{ reference: `MedicationRequest/${params.prescriptionId}` }],
    quantity: { value: params.quantity },
    note: [{ text: `Batch No: ${params.batchNumber}` }],
  };
}

/**
 * Builds a FHIR R4 DiagnosticReport Resource
 */
export function buildDiagnosticReportResource(params: {
  id: string;
  patientId: string;
  code: string;
  display: string;
  conclusion?: string;
  effectiveDateTime: string;
  observationReferences: string[];
}): FhirResource {
  return {
    resourceType: "DiagnosticReport",
    id: params.id,
    status: "final",
    code: { text: params.display },
    subject: { reference: `Patient/${params.patientId}` },
    effectiveDateTime: params.effectiveDateTime,
    result: params.observationReferences.map((ref) => ({ reference: ref })),
    conclusion: params.conclusion,
  };
}

/**
 * Packages resources into a standard FHIR R4 Document/Collection Bundle
 */
export function buildFhirBundle(params: {
  bundleId: string;
  bundleType?: "document" | "collection";
  resources: FhirResource[];
}): FhirBundle {
  return {
    resourceType: "Bundle",
    id: params.bundleId,
    type: params.bundleType || "collection",
    timestamp: new Date().toISOString(),
    entry: params.resources.map((res) => ({
      fullUrl: `urn:uuid:${res.id}`,
      resource: res,
    })),
  };
}
