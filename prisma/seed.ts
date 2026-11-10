import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { encryptData } from "../src/lib/security/crypto";
import { logAuditEvent, GENESIS_HASH } from "../src/lib/security/audit";
import {
  buildPatientResource,
  buildPractitionerResource,
  buildOrganizationResource,
  buildObservationResource,
  buildMedicationRequestResource,
  buildDiagnosticReportResource,
  buildFhirBundle,
} from "../src/lib/fhir/builders";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting ABHA Connect synthetic database seeding...");

  // Clean existing tables (in correct relational order)
  await prisma.auditEvent.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.otpSession.deleteMany();
  await prisma.labReport.deleteMany();
  await prisma.labOrder.deleteMany();
  await prisma.dispense.deleteMany();
  await prisma.prescription.deleteMany();
  await prisma.consentArtefact.deleteMany();
  await prisma.consentRequest.deleteMany();
  await prisma.healthRecord.deleteMany();
  await prisma.careContext.deleteMany();
  await prisma.practitionerProfile.deleteMany();
  await prisma.patientProfile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.institution.deleteMany();

  const commonPasswordHash = await bcrypt.hash("demo123", 10);
  const adminPasswordHash = await bcrypt.hash("admin123", 10);

  // 1. INSTITUTIONS
  console.log("🏥 Seeding participating institutions (HFR)...");
  const civilHospital = await prisma.institution.create({
    data: {
      name: "Civil Hospital Jalandhar",
      hfrId: "HFR-PB-001",
      type: "HOSPITAL",
      district: "Jalandhar",
      state: "Punjab",
      contactEmail: "info@civilhospitaljal.in",
      contactPhone: "+91-181-2223344",
      isActive: true,
    },
  });

  const maxHospital = await prisma.institution.create({
    data: {
      name: "Max Super Speciality Hospital, Mohali",
      hfrId: "HFR-PB-002",
      type: "HOSPITAL",
      district: "SAS Nagar Mohali",
      state: "Punjab",
      contactEmail: "care@maxhealthcare.com",
      contactPhone: "+91-172-6652000",
      isActive: true,
    },
  });

  const aiimsDelhi = await prisma.institution.create({
    data: {
      name: "AIIMS New Delhi",
      hfrId: "HFR-DL-001",
      type: "HOSPITAL",
      district: "New Delhi",
      state: "Delhi",
      contactEmail: "director@aiims.edu",
      contactPhone: "+91-11-26588500",
      isActive: true,
    },
  });

  const apolloPharma = await prisma.institution.create({
    data: {
      name: "Apollo Pharmacy, Model Town",
      hfrId: "HFR-PB-PH01",
      type: "PHARMACY",
      district: "Jalandhar",
      state: "Punjab",
      contactEmail: "store.modeltown@apollopharmacy.org",
      contactPhone: "+91-181-4601122",
      isActive: true,
    },
  });

  const lalPathLabs = await prisma.institution.create({
    data: {
      name: "Dr. Lal PathLabs, Jalandhar",
      hfrId: "HFR-PB-LB01",
      type: "DIAGNOSTIC_LAB",
      district: "Jalandhar",
      state: "Punjab",
      contactEmail: "jalandhar.lab@lalpathlabs.com",
      contactPhone: "+91-181-5002233",
      isActive: true,
    },
  });

  // 2. USERS & PRACTITIONERS
  console.log("👨‍⚕️ Seeding practitioners and healthcare professionals...");
  const doctorUser = await prisma.user.create({
    data: {
      name: "Dr. Rajesh Sharma, MD",
      email: "dr.rajesh@hospital.in",
      phone: "9876543211",
      passwordHash: commonPasswordHash,
      role: "DOCTOR",
    },
  });

  const doctorProfile = await prisma.practitionerProfile.create({
    data: {
      userId: doctorUser.id,
      hprId: "HPR-IN-2026-9812",
      registrationNumber: "PMC-49120",
      medicalCouncil: "Punjab Medical Council",
      specialty: "Cardiology & General Medicine",
      qualification: "MBBS, MD (Medicine), DM (Cardio)",
      institutionId: civilHospital.id,
      isVerified: true,
    },
  });

  const doctor2User = await prisma.user.create({
    data: {
      name: "Dr. Gurpreet Singh, MS",
      email: "dr.gurpreet@max.in",
      phone: "9876543215",
      passwordHash: commonPasswordHash,
      role: "DOCTOR",
    },
  });

  const doctor2Profile = await prisma.practitionerProfile.create({
    data: {
      userId: doctor2User.id,
      hprId: "HPR-IN-2026-4402",
      registrationNumber: "PMC-51204",
      medicalCouncil: "Punjab Medical Council",
      specialty: "Orthopedics & Joint Replacement",
      qualification: "MBBS, MS (Ortho)",
      institutionId: maxHospital.id,
      isVerified: true,
    },
  });

  // Pharmacist User
  await prisma.user.create({
    data: {
      name: "Vikram Malhotra",
      email: "apollo.pharma@abdm.in",
      phone: "9876543212",
      passwordHash: commonPasswordHash,
      role: "PHARMACIST",
    },
  });

  // Lab Tech User
  await prisma.user.create({
    data: {
      name: "Neha Verma",
      email: "lalpath.tech@abdm.in",
      phone: "9876543213",
      passwordHash: commonPasswordHash,
      role: "LAB_TECHNICIAN",
    },
  });

  // Admin User
  await prisma.user.create({
    data: {
      name: "System Administrator",
      email: "admin@abha.gov.in",
      phone: "9876543214",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
  });

  // 3. PATIENTS
  console.log("🧑 Seeding citizen patient profiles...");
  const patientUser = await prisma.user.create({
    data: {
      name: "Rahul Sharma",
      email: "rahul.sharma@abdm.in",
      phone: "9876543210",
      passwordHash: commonPasswordHash,
      role: "PATIENT",
    },
  });

  const patientProfile = await prisma.patientProfile.create({
    data: {
      userId: patientUser.id,
      abhaNumber: "91-4821-9042-1102",
      abhaAddress: "rahul.sharma@abdm",
      gender: "MALE",
      dateOfBirth: new Date("1994-08-15"),
      bloodGroup: "O+",
      addressLine: "House #142, Model Town, Urban Estate",
      district: "Jalandhar",
      state: "Punjab",
      pincode: "144001",
      emergencyContact: "+91-9876500000",
      aadhaarHashSimulated: bcrypt.hashSync("123456789012", 8),
    },
  });

  // 4. CARE CONTEXTS
  console.log("📂 Seeding institutional care contexts...");
  const context1 = await prisma.careContext.create({
    data: {
      contextReference: "VISIT-2026-081",
      displayDescription: "Cardiology OPD & Hypertension Workup",
      patientId: patientProfile.id,
      institutionId: civilHospital.id,
    },
  });

  const context2 = await prisma.careContext.create({
    data: {
      contextReference: "LAB-2026-4431",
      displayDescription: "Routine Comprehensive Metabolic & Lipid Panel",
      patientId: patientProfile.id,
      institutionId: lalPathLabs.id,
    },
  });

  const context3 = await prisma.careContext.create({
    data: {
      contextReference: "RX-2026-902",
      displayDescription: "Chronic Care Prescription Refill",
      patientId: patientProfile.id,
      institutionId: apolloPharma.id,
    },
  });

  const context4 = await prisma.careContext.create({
    data: {
      contextReference: "IPD-2025-110",
      displayDescription: "Orthopedic Arthroscopic Procedure",
      patientId: patientProfile.id,
      institutionId: maxHospital.id,
    },
  });

  // 5. ENCRYPTED FHIR R4 HEALTH RECORDS
  console.log("🔒 Encrypting and storing FHIR R4 health records...");

  // Record 1: OPD Consultation
  const opdBundle = buildFhirBundle({
    bundleId: "bundle-opd-001",
    resources: [
      buildPatientResource({
        id: patientProfile.id,
        abhaNumber: patientProfile.abhaNumber,
        abhaAddress: patientProfile.abhaAddress,
        name: patientUser.name,
        gender: patientProfile.gender,
        birthDate: "1994-08-15",
      }),
      buildPractitionerResource({
        id: doctorProfile.id,
        hprId: doctorProfile.hprId,
        name: doctorUser.name,
        qualification: doctorProfile.qualification,
        councilRegistration: doctorProfile.registrationNumber,
      }),
      buildOrganizationResource({
        id: civilHospital.id,
        hfrId: civilHospital.hfrId,
        name: civilHospital.name,
        type: civilHospital.type,
      }),
      buildObservationResource({
        id: "obs-bp-01",
        patientId: patientProfile.id,
        code: "85354-9",
        display: "Blood Pressure (Systolic/Diastolic)",
        value: "138/88",
        unit: "mmHg",
        interpretation: "High",
        effectiveDateTime: "2026-10-24T10:30:00Z",
      }),
    ],
  });

  await prisma.healthRecord.create({
    data: {
      recordType: "OPConsultation",
      title: "Cardiology Clinical Evaluation & Assessment",
      recordDate: new Date("2026-10-24T10:30:00Z"),
      encryptedFhirData: encryptData(JSON.stringify(opdBundle)),
      metadataJson: JSON.stringify({
        department: "Cardiology",
        diagnosis: "Stage 1 Essential Hypertension (ICD-10 I10)",
        doctorName: doctorUser.name,
      }),
      patientId: patientProfile.id,
      institutionId: civilHospital.id,
      careContextId: context1.id,
      practitionerId: doctorProfile.id,
    },
  });

  // Record 2: Diagnostic Report (Lab)
  const labBundle = buildFhirBundle({
    bundleId: "bundle-lab-001",
    resources: [
      buildDiagnosticReportResource({
        id: "diag-lipid-01",
        patientId: patientProfile.id,
        code: "57698-3",
        display: "Comprehensive Lipid Profile & Blood Glucose Panel",
        conclusion: "Borderline elevated LDL cholesterol. Normal HbA1c.",
        effectiveDateTime: "2026-10-25T08:15:00Z",
        observationReferences: ["obs-chol-01", "obs-hba1c-01"],
      }),
      buildObservationResource({
        id: "obs-chol-01",
        patientId: patientProfile.id,
        code: "2090-0",
        display: "Total Serum Cholesterol",
        value: 215,
        unit: "mg/dL",
        interpretation: "High",
        effectiveDateTime: "2026-10-25T08:15:00Z",
      }),
      buildObservationResource({
        id: "obs-hba1c-01",
        patientId: patientProfile.id,
        code: "4548-4",
        display: "Glycated Hemoglobin (HbA1c)",
        value: 5.4,
        unit: "%",
        interpretation: "Normal",
        effectiveDateTime: "2026-10-25T08:15:00Z",
      }),
    ],
  });

  await prisma.healthRecord.create({
    data: {
      recordType: "DiagnosticReport",
      title: "Complete Lipid Profile & HbA1c Lab Report",
      recordDate: new Date("2026-10-25T08:15:00Z"),
      encryptedFhirData: encryptData(JSON.stringify(labBundle)),
      metadataJson: JSON.stringify({
        labName: lalPathLabs.name,
        testCategory: "Biochemistry & Pathology",
        flaggedAbnormal: true,
      }),
      patientId: patientProfile.id,
      institutionId: lalPathLabs.id,
      careContextId: context2.id,
    },
  });

  // Record 3: Prescription
  const rxBundle = buildFhirBundle({
    bundleId: "bundle-rx-001",
    resources: [
      buildMedicationRequestResource({
        id: "med-rx-01",
        patientId: patientProfile.id,
        practitionerId: doctorProfile.id,
        medicationName: "Telmisartan 40mg + Amlodipine 5mg",
        dosage: "1 tablet",
        frequency: "Once daily in the morning",
        duration: "30 days",
        instructions: "Take after breakfast with water. Monitor BP weekly.",
      }),
      buildMedicationRequestResource({
        id: "med-rx-02",
        patientId: patientProfile.id,
        practitionerId: doctorProfile.id,
        medicationName: "Atorvastatin 10mg",
        dosage: "1 tablet",
        frequency: "Once daily at bedtime",
        duration: "30 days",
        instructions: "Take before sleeping.",
      }),
    ],
  });

  await prisma.healthRecord.create({
    data: {
      recordType: "Prescription",
      title: "Antihypertensive & Lipid Management e-Prescription",
      recordDate: new Date("2026-10-24T11:00:00Z"),
      encryptedFhirData: encryptData(JSON.stringify(rxBundle)),
      metadataJson: JSON.stringify({
        medications: ["Telmisartan 40mg + Amlodipine 5mg", "Atorvastatin 10mg"],
        doctor: doctorUser.name,
      }),
      patientId: patientProfile.id,
      institutionId: civilHospital.id,
      careContextId: context1.id,
      practitionerId: doctorProfile.id,
    },
  });

  // Record 4: Discharge Summary
  const dischargeBundle = buildFhirBundle({
    bundleId: "bundle-discharge-001",
    resources: [
      buildOrganizationResource({
        id: maxHospital.id,
        hfrId: maxHospital.hfrId,
        name: maxHospital.name,
        type: maxHospital.type,
      }),
    ],
  });

  await prisma.healthRecord.create({
    data: {
      recordType: "DischargeSummary",
      title: "Knee Diagnostic Arthroscopy Discharge Summary",
      recordDate: new Date("2025-11-18T14:00:00Z"),
      encryptedFhirData: encryptData(JSON.stringify(dischargeBundle)),
      metadataJson: JSON.stringify({
        admissionDate: "2025-11-16",
        dischargeDate: "2025-11-18",
        facility: maxHospital.name,
      }),
      patientId: patientProfile.id,
      institutionId: maxHospital.id,
      careContextId: context4.id,
      practitionerId: doctor2Profile.id,
    },
  });

  // Record 5: Immunization Record
  const vaccineBundle = buildFhirBundle({
    bundleId: "bundle-vax-001",
    resources: [
      buildObservationResource({
        id: "obs-vax-01",
        patientId: patientProfile.id,
        code: "90741",
        display: "Tetanus, Diphtheria Toxoid (Td)",
        value: "0.5 mL IM",
        effectiveDateTime: "2025-11-16T10:00:00Z",
      }),
    ],
  });

  await prisma.healthRecord.create({
    data: {
      recordType: "ImmunizationRecord",
      title: "Tetanus Toxoid & Adult Immunization Certificate",
      recordDate: new Date("2025-11-16T10:00:00Z"),
      encryptedFhirData: encryptData(JSON.stringify(vaccineBundle)),
      metadataJson: JSON.stringify({
        vaccine: "Tetanus Toxoid (Td)",
        batch: "TT-2025-09",
      }),
      patientId: patientProfile.id,
      institutionId: maxHospital.id,
      careContextId: context4.id,
    },
  });

  // 6. ABDM CONSENT REQUESTS & ARTEFACTS
  console.log("🛡️ Seeding ABDM Consent Requests and Artefacts...");

  // Consent 1: GRANTED by Rahul to Dr. Rajesh Sharma
  const grantedConsent = await prisma.consentRequest.create({
    data: {
      requestId: "CR-2026-9812-001",
      purpose: "CAREMGT",
      status: "GRANTED",
      hiTypes: "Prescription,DiagnosticReport,OPConsultation",
      dateRangeFrom: new Date("2025-01-01"),
      dateRangeTo: new Date("2026-12-31"),
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days ahead
      patientId: patientProfile.id,
      requesterId: doctorProfile.id,
      requesterInstId: civilHospital.id,
      artefact: {
        create: {
          artefactId: "ARTEFACT-PB-2026-001",
          signature: "SIMULATED_DIGITAL_SIGNATURE_SHA256_RSA_2048_CITIZEN_APPROVED",
          grantedHiTypes: "Prescription,DiagnosticReport,OPConsultation",
          validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          isRevoked: false,
        },
      },
    },
  });

  // Consent 2: PENDING / REQUESTED from Dr. Gurpreet Singh (Max Mohali)
  await prisma.consentRequest.create({
    data: {
      requestId: "CR-2026-4402-002",
      purpose: "CAREMGT",
      status: "REQUESTED",
      hiTypes: "DiagnosticReport,DischargeSummary,OPConsultation",
      dateRangeFrom: new Date("2024-01-01"),
      dateRangeTo: new Date("2026-11-02"),
      expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      patientId: patientProfile.id,
      requesterId: doctor2Profile.id,
      requesterInstId: maxHospital.id,
    },
  });

  // Consent 3: REVOKED Consent
  const revokedConsent = await prisma.consentRequest.create({
    data: {
      requestId: "CR-2026-9812-003",
      purpose: "PUBHLTH",
      status: "REVOKED",
      hiTypes: "DiagnosticReport",
      dateRangeFrom: new Date("2025-01-01"),
      dateRangeTo: new Date("2026-06-01"),
      expiryDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      patientId: patientProfile.id,
      requesterId: doctorProfile.id,
      requesterInstId: civilHospital.id,
      artefact: {
        create: {
          artefactId: "ARTEFACT-PB-2026-003-REVOKED",
          signature: "SIMULATED_SIGNATURE_CITIZEN_REVOKED",
          grantedHiTypes: "DiagnosticReport",
          validUntil: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
          isRevoked: true,
          revokedAt: new Date(),
        },
      },
    },
  });

  // 7. PRESCRIPTION & DISPENSE ENTRIES
  console.log("💊 Seeding e-Prescription & Pharmacy Dispensation...");
  const rx = await prisma.prescription.create({
    data: {
      prescriptionCode: "RX-2026-98124",
      patientId: patientProfile.id,
      doctorId: doctorProfile.id,
      careContextId: context1.id,
      diagnosis: "Stage 1 Essential Hypertension (ICD-10 I10)",
      medicationsJson: JSON.stringify([
        {
          name: "Telmisartan 40mg",
          dosage: "1 Tab",
          frequency: "Morning OD",
          duration: "30 Days",
          quantity: 30,
        },
        {
          name: "Atorvastatin 10mg",
          dosage: "1 Tab",
          frequency: "Night HS",
          duration: "30 Days",
          quantity: 30,
        },
      ]),
      instructions: "Check BP once a week. Low sodium diet.",
      isDispensed: true,
    },
  });

  await prisma.dispense.create({
    data: {
      prescriptionId: rx.id,
      patientId: patientProfile.id,
      pharmacyId: apolloPharma.id,
      dispensedBy: "Vikram Malhotra, Reg. Pharmacist",
      batchNumber: "TELM-PB-9941",
      status: "DISPENSED",
      itemsDispensedJson: JSON.stringify([
        { name: "Telmisartan 40mg", quantityDispensed: 30, batch: "TELM-PB-9941", expiry: "2027-12" },
        { name: "Atorvastatin 10mg", quantityDispensed: 30, batch: "ATV-PB-4412", expiry: "2028-04" },
      ]),
      notes: "Full dispensation fulfilled. Patient advised regarding diet.",
    },
  });

  // 8. LAB ORDERS & REPORT
  console.log("🔬 Seeding Diagnostic Lab Orders & Reports...");
  const labOrder = await prisma.labOrder.create({
    data: {
      orderNumber: "LAB-2026-4431",
      patientId: patientProfile.id,
      doctorId: doctorProfile.id,
      labId: lalPathLabs.id,
      careContextId: context2.id,
      testNames: "Complete Lipid Profile, HbA1c",
      clinicalNotes: "Cardiovascular risk profiling for hypertensive patient",
      status: "COMPLETED",
      report: {
        create: {
          resultsJson: JSON.stringify([
            {
              parameter: "Total Cholesterol",
              value: "215",
              unit: "mg/dL",
              referenceRange: "125 - 200",
              isAbnormal: true,
            },
            {
              parameter: "HDL Cholesterol",
              value: "42",
              unit: "mg/dL",
              referenceRange: "40 - 60",
              isAbnormal: false,
            },
            {
              parameter: "LDL Cholesterol",
              value: "142",
              unit: "mg/dL",
              referenceRange: "< 100",
              isAbnormal: true,
            },
            {
              parameter: "Triglycerides",
              value: "155",
              unit: "mg/dL",
              referenceRange: "< 150",
              isAbnormal: true,
            },
            {
              parameter: "HbA1c",
              value: "5.4",
              unit: "%",
              referenceRange: "4.0 - 5.6",
              isAbnormal: false,
            },
          ]),
          technicianNotes: "Specimen collected fasting (12 hrs). Results verified by pathologist.",
          hasAbnormalValues: true,
          pdfReportUrl: "/sample-reports/lipid-profile-rahul-sharma.pdf",
        },
      },
    },
  });

  // 9. NOTIFICATIONS
  console.log("🔔 Seeding patient notifications...");
  await prisma.notification.createMany({
    data: [
      {
        userId: patientUser.id,
        title: "New ABDM Consent Request",
        message: "Dr. Gurpreet Singh from Max Super Speciality Hospital requested access to your records.",
        category: "CONSENT",
        link: "/dashboard/patient/consents",
        isRead: false,
      },
      {
        userId: patientUser.id,
        title: "Prescription Dispensed",
        message: "Your prescription was dispensed by Apollo Pharmacy, Model Town.",
        category: "DISPENSE",
        link: "/dashboard/patient/records",
        isRead: true,
      },
      {
        userId: patientUser.id,
        title: "Diagnostic Report Published",
        message: "Dr. Lal PathLabs has uploaded your Complete Lipid Profile & HbA1c report.",
        category: "RECORD",
        link: "/dashboard/patient/records",
        isRead: true,
      },
    ],
  });

  // 10. CRYPTOGRAPHIC HASH-CHAINED AUDIT EVENTS
  console.log("⛓️ Generating cryptographic hash-chained audit trail...");
  const auditLogs = [
    {
      actorId: patientUser.id,
      actorRole: "PATIENT",
      action: "ABHA_REGISTER",
      resourceType: "PatientProfile",
      resourceId: patientProfile.id,
      details: { abhaNumber: patientProfile.abhaNumber },
    },
    {
      actorId: null,
      actorRole: "HOSPITAL",
      action: "RECORD_CREATED",
      resourceType: "HealthRecord",
      resourceId: "OPConsultation",
      details: { facility: civilHospital.name },
    },
    {
      actorId: doctorUser.id,
      actorRole: "DOCTOR",
      action: "CONSENT_REQUESTED",
      resourceType: "ConsentRequest",
      resourceId: grantedConsent.id,
      details: { requester: doctorUser.name },
    },
    {
      actorId: patientUser.id,
      actorRole: "PATIENT",
      action: "CONSENT_GRANTED",
      resourceType: "ConsentArtefact",
      resourceId: "ARTEFACT-PB-2026-001",
      details: { grantedHiTypes: "Prescription,DiagnosticReport,OPConsultation" },
    },
    {
      actorId: doctorUser.id,
      actorRole: "DOCTOR",
      action: "RECORD_ACCESSED_UNDER_CONSENT",
      resourceType: "HealthRecord",
      resourceId: "Lipid Profile & HbA1c",
      details: { consentArtefactId: "ARTEFACT-PB-2026-001" },
    },
  ];

  for (const log of auditLogs) {
    await logAuditEvent(log);
  }

  console.log("\n=======================================================");
  console.log("🎉 DATABASE SEEDING COMPLETED SUCCESSFULLY!");
  console.log("=======================================================");
  console.log("Pre-configured Demo Personas for Instant Login:");
  console.log("👤 Citizen/Patient: rahul.sharma@abdm.in | demo123 (ABHA: 91-4821-9042-1102)");
  console.log("🩺 Doctor (HIU):    dr.rajesh@hospital.in | demo123 (HPR: HPR-IN-2026-9812)");
  console.log("💊 Pharmacist:      apollo.pharma@abdm.in | demo123 (Apollo Pharmacy)");
  console.log("🔬 Lab Technician:  lalpath.tech@abdm.in  | demo123 (Dr. Lal PathLabs)");
  console.log("🛡️ Administrator:   admin@abha.gov.in    | admin123");
  console.log("=======================================================\n");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
