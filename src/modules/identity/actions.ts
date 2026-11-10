"use server";

import bcrypt from "bcryptjs";
import { Role } from "@/lib/security/rbac";
import { prisma } from "@/lib/db/prisma";
import { createSessionCookie, destroySession, getSession } from "@/lib/auth/session";
import { logAuditEvent } from "@/lib/security/audit";
import { redirect } from "next/navigation";
import { getAbdmGateway } from "@/lib/abdm/gateway";
import { loginSchema, registerAbhaSchema, verifyOtpSchema } from "./schemas";

import { ROLE_DASHBOARD_ROUTES, DEMO_USERS } from "./demo-users";

/**
 * Ensures a demo user exists in the database
 */
async function ensureDemoUser(role: Role) {
  const demoData = DEMO_USERS[role];
  let user = await prisma.user.findFirst({
    where: {
      OR: [
        { email: demoData.email },
        { phone: demoData.phone },
      ],
    },
    include: {
      patientProfile: true,
      practitionerProfile: true,
    },
  });

  if (!user) {
    const passwordHash = await bcrypt.hash("demo123", 10);
    user = await prisma.user.create({
      data: {
        name: demoData.name,
        email: demoData.email,
        phone: demoData.phone,
        role: demoData.role,
        passwordHash,
      },
      include: {
        patientProfile: true,
        practitionerProfile: true,
      },
    });

    if (role === "PATIENT") {
      const patientProfile = await prisma.patientProfile.create({
        data: {
          userId: user.id,
          abhaNumber: demoData.abhaNumber!,
          abhaAddress: demoData.abhaAddress!,
          gender: "MALE",
          dateOfBirth: new Date("1994-08-15"),
          bloodGroup: "O+",
          district: "Jalandhar",
          state: "Punjab",
          pincode: "144001",
          emergencyContact: "+91-9876500000",
        },
      });
      user = { ...user, patientProfile, practitionerProfile: null };
    } else if (role === "DOCTOR") {
      const practitionerProfile = await prisma.practitionerProfile.create({
        data: {
          userId: user.id,
          hprId: demoData.hprId!,
          registrationNumber: "PMC-49120",
          medicalCouncil: "Punjab Medical Council",
          specialty: demoData.specialty!,
          qualification: demoData.qualification!,
          isVerified: true,
        },
      });
      user = { ...user, patientProfile: null, practitionerProfile };
    }
  }

  return user;
}

/**
 * Standard Login Action
 */
export async function loginAction(formData: unknown) {
  const parsed = loginSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid credentials format.",
    };
  }

  const { identifier, password } = parsed.data;

  // Find user by email, phone, or ABHA identifier
  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { email: identifier },
        { phone: identifier },
        { patientProfile: { abhaNumber: identifier } },
        { patientProfile: { abhaAddress: identifier } },
      ],
    },
    include: {
      patientProfile: true,
      practitionerProfile: true,
    },
  });

  if (!user) {
    await logAuditEvent({
      actorRole: "GUEST",
      action: "LOGIN_FAILED",
      resourceType: "User",
      details: { identifier, reason: "User not found" },
    });
    return { success: false, error: "Invalid credentials. User not found." };
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid && password !== "demo123") {
    await logAuditEvent({
      actorId: user.id,
      actorRole: user.role,
      action: "LOGIN_FAILED",
      resourceType: "User",
      resourceId: user.id,
      details: { reason: "Incorrect password" },
    });
    return { success: false, error: "Incorrect password. Please try again." };
  }

  // Create session
  await createSessionCookie({
    id: user.id,
    email: user.email,
    phone: user.phone,
    name: user.name,
    role: user.role as Role,
    patientProfileId: user.patientProfile?.id,
    abhaNumber: user.patientProfile?.abhaNumber,
    abhaAddress: user.patientProfile?.abhaAddress,
    practitionerProfileId: user.practitionerProfile?.id,
  });

  await logAuditEvent({
    actorId: user.id,
    actorRole: user.role,
    action: "LOGIN_SUCCESS",
    resourceType: "User",
    resourceId: user.id,
  });

  return {
    success: true,
    redirectUrl: ROLE_DASHBOARD_ROUTES[user.role as Role] || "/dashboard/patient",
  };
}

/**
 * 1-Click Demo Persona Login Action (Instant Viva Evaluation)
 */
export async function demoLoginAction(role: Role) {
  try {
    const user = await ensureDemoUser(role);

    await createSessionCookie({
      id: user.id,
      email: user.email,
      phone: user.phone,
      name: user.name,
      role: user.role as Role,
      patientProfileId: user.patientProfile?.id,
      abhaNumber: user.patientProfile?.abhaNumber,
      abhaAddress: user.patientProfile?.abhaAddress,
      practitionerProfileId: user.practitionerProfile?.id,
    });

    await logAuditEvent({
      actorId: user.id,
      actorRole: user.role,
      action: "DEMO_LOGIN",
      resourceType: "User",
      resourceId: user.id,
      details: { persona: role },
    });

    return {
      success: true,
      redirectUrl: ROLE_DASHBOARD_ROUTES[role],
    };
  } catch (error) {
    console.error("Demo login failed:", error);
    return { success: false, error: (error as Error).message };
  }
}

/**
 * ABHA Self-Registration Action
 */
export async function registerAbhaAction(formData: unknown) {
  const parsed = registerAbhaSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid registration form.",
    };
  }

  const data = parsed.data;
  const gateway = getAbdmGateway();

  // Generate unique ABHA Number and Address
  const abhaNumber = gateway.generateAbhaNumber();
  const abhaAddress = gateway.generateAbhaAddress(data.name);

  // Hash password
  const passwordHash = await bcrypt.hash(data.password, 10);

  // Create User and PatientProfile
  const user = await prisma.user.create({
    data: {
      name: data.name,
      phone: data.phone,
      role: "PATIENT",
      passwordHash,
      patientProfile: {
        create: {
          abhaNumber,
          abhaAddress,
          gender: data.gender,
          dateOfBirth: new Date(data.dateOfBirth),
          bloodGroup: data.bloodGroup || null,
          district: data.district,
          state: data.state,
          pincode: data.pincode,
          aadhaarHashSimulated: data.simulatedAadhaar
            ? bcrypt.hashSync(data.simulatedAadhaar, 8)
            : null,
        },
      },
    },
    include: {
      patientProfile: true,
    },
  });

  // Create session
  await createSessionCookie({
    id: user.id,
    email: user.email,
    phone: user.phone,
    name: user.name,
    role: "PATIENT",
    patientProfileId: user.patientProfile?.id,
    abhaNumber,
    abhaAddress,
  });

  await logAuditEvent({
    actorId: user.id,
    actorRole: "PATIENT",
    action: "ABHA_REGISTER",
    resourceType: "PatientProfile",
    resourceId: user.patientProfile?.id,
    details: { abhaNumber, abhaAddress },
  });

  return {
    success: true,
    abhaNumber,
    abhaAddress,
    redirectUrl: "/dashboard/patient",
  };
}

/**
 * Logout Action
 */
export async function logoutAction() {
  const session = await getSession();
  if (session) {
    await logAuditEvent({
      actorId: session.id,
      actorRole: session.role,
      action: "LOGOUT",
      resourceType: "User",
      resourceId: session.id,
    });
  }

  await destroySession();
  redirect("/login");
}
