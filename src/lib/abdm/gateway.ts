import crypto from "crypto";
import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/logger";

export interface SendOtpResult {
  sessionId: string;
  expiresAt: Date;
  message: string;
  demoOtpHint?: string;
}

export interface VerifyOtpResult {
  success: boolean;
  message: string;
}

export interface PatientSearchResult {
  abhaNumber: string;
  abhaAddress: string;
  name: string;
  gender: string;
  yearOfBirth: number;
  district?: string | null;
  state?: string | null;
}

export interface DiscoveredContext {
  contextReference: string;
  displayDescription: string;
  institutionName: string;
  institutionHfrId: string;
}

export interface AbdmGateway {
  generateAbhaNumber(): string;
  generateAbhaAddress(baseName: string): string;
  sendOtp(identifier: string, purpose: string): Promise<SendOtpResult>;
  verifyOtp(sessionId: string, otp: string): Promise<VerifyOtpResult>;
  searchPatient(query: string): Promise<PatientSearchResult | null>;
  discoverCareContexts(patientAbha: string, institutionHfrId: string): Promise<DiscoveredContext[]>;
}

/**
 * Deterministic Mock Gateway for simulated ABDM environment
 */
export class MockAbdmGateway implements AbdmGateway {
  generateAbhaNumber(): string {
    // Generate valid 14-digit format: XX-XXXX-XXXX-XXXX
    // Standard ABDM prefix 91 for India
    const prefix = "91";
    const segment2 = Math.floor(1000 + Math.random() * 9000).toString();
    const segment3 = Math.floor(1000 + Math.random() * 9000).toString();
    const segment4 = Math.floor(1000 + Math.random() * 9000).toString();
    return `${prefix}-${segment2}-${segment3}-${segment4}`;
  }

  generateAbhaAddress(baseName: string): string {
    const sanitized = baseName.toLowerCase().replace(/[^a-z0-9]/g, "");
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    return `${sanitized || "patient"}${randomSuffix}@abdm`;
  }

  async sendOtp(identifier: string, purpose: string): Promise<SendOtpResult> {
    const demoOtp = "123456";
    const otpHash = crypto.createHash("sha256").update(demoOtp).digest("hex");
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes validity

    logger.info(`Simulated OTP generated for identifier: ${identifier}, purpose: ${purpose}`);

    // Create session in database
    const session = await prisma.otpSession.create({
      data: {
        identifier,
        otpHash,
        expiresAt,
        purpose,
        attempts: 0,
        isVerified: false,
      },
    });

    return {
      sessionId: session.id,
      expiresAt,
      message: "Simulated OTP sent successfully. Use 123456 for demo verification.",
      demoOtpHint: "123456",
    };
  }

  async verifyOtp(sessionId: string, otp: string): Promise<VerifyOtpResult> {
    const session = await prisma.otpSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      return { success: false, message: "Invalid or expired OTP session." };
    }

    if (new Date() > session.expiresAt) {
      return { success: false, message: "OTP has expired. Please request a new one." };
    }

    if (session.attempts >= 3) {
      return { success: false, message: "Maximum verification attempts exceeded. Please restart." };
    }

    const inputHash = crypto.createHash("sha256").update(otp.trim()).digest("hex");

    if (inputHash !== session.otpHash) {
      await prisma.otpSession.update({
        where: { id: sessionId },
        data: { attempts: { increment: 1 } },
      });
      return { success: false, message: `Incorrect OTP. ${2 - session.attempts} attempt(s) remaining.` };
    }

    // Mark verified
    await prisma.otpSession.update({
      where: { id: sessionId },
      data: { isVerified: true },
    });

    logger.info(`OTP successfully verified for session ${sessionId}`);
    return { success: true, message: "OTP verified successfully." };
  }

  async searchPatient(query: string): Promise<PatientSearchResult | null> {
    const cleaned = query.trim();
    const patient = await prisma.patientProfile.findFirst({
      where: {
        OR: [
          { abhaNumber: cleaned },
          { abhaAddress: cleaned },
          { user: { phone: cleaned } },
        ],
      },
      include: { user: true },
    });

    if (!patient) return null;

    return {
      abhaNumber: patient.abhaNumber,
      abhaAddress: patient.abhaAddress,
      name: patient.user.name,
      gender: patient.gender,
      yearOfBirth: new Date(patient.dateOfBirth).getFullYear(),
      district: patient.district,
      state: patient.state,
    };
  }

  async discoverCareContexts(patientAbha: string, institutionHfrId: string): Promise<DiscoveredContext[]> {
    const patient = await prisma.patientProfile.findUnique({
      where: { abhaNumber: patientAbha },
    });

    if (!patient) return [];

    const institution = await prisma.institution.findUnique({
      where: { hfrId: institutionHfrId },
    });

    if (!institution) return [];

    const contexts = await prisma.careContext.findMany({
      where: {
        patientId: patient.id,
        institutionId: institution.id,
      },
    });

    return contexts.map((ctx) => ({
      contextReference: ctx.contextReference,
      displayDescription: ctx.displayDescription,
      institutionName: institution.name,
      institutionHfrId: institution.hfrId,
    }));
  }
}

/**
 * Sandbox ABDM Gateway stub (for production sandbox configuration)
 */
export class SandboxAbdmGateway extends MockAbdmGateway {
  // Overrides can call official ABDM sandbox endpoints via OAuth client token
}

/**
 * Gateway factory
 */
export function getAbdmGateway(): AbdmGateway {
  if (process.env.ABDM_MODE === "sandbox" && process.env.ABDM_CLIENT_ID) {
    return new SandboxAbdmGateway();
  }
  return new MockAbdmGateway();
}
