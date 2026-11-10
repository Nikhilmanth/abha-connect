import { Role } from "@/lib/security/rbac";

export const ROLE_DASHBOARD_ROUTES: Record<Role, string> = {
  PATIENT: "/dashboard/patient",
  DOCTOR: "/dashboard/doctor",
  PHARMACIST: "/dashboard/pharmacy",
  LAB_TECHNICIAN: "/dashboard/lab",
  ADMIN: "/dashboard/admin",
};

export interface DemoUserProfile {
  name: string;
  email: string;
  phone: string;
  role: Role;
  abhaNumber?: string;
  abhaAddress?: string;
  specialty?: string;
  qualification?: string;
  hprId?: string;
}

export const DEMO_USERS: Record<Role, DemoUserProfile> = {
  PATIENT: {
    name: "Rahul Sharma",
    email: "rahul.sharma@abdm.in",
    phone: "9876543210",
    role: "PATIENT",
    abhaNumber: "91-4821-9042-1102",
    abhaAddress: "rahul.sharma@abdm",
  },
  DOCTOR: {
    name: "Dr. Rajesh Sharma, MD",
    email: "dr.rajesh@hospital.in",
    phone: "9876543211",
    role: "DOCTOR",
    specialty: "Cardiology & General Medicine",
    qualification: "MBBS, MD (Medicine)",
    hprId: "HPR-IN-2026-9812",
  },
  PHARMACIST: {
    name: "Vikram Malhotra",
    email: "apollo.pharma@abdm.in",
    phone: "9876543212",
    role: "PHARMACIST",
  },
  LAB_TECHNICIAN: {
    name: "Neha Verma",
    email: "lalpath.tech@abdm.in",
    phone: "9876543213",
    role: "LAB_TECHNICIAN",
  },
  ADMIN: {
    name: "System Administrator",
    email: "admin@abha.gov.in",
    phone: "9876543214",
    role: "ADMIN",
  },
};
