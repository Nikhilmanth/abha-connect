import { z } from "zod";

export const loginSchema = z.object({
  identifier: z
    .string()
    .min(3, "Please enter your Email, Phone Number, or ABHA Number / Address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerAbhaSchema = z.object({
  name: z.string().min(2, "Full Name is required."),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit Indian mobile number."),
  simulatedAadhaar: z
    .string()
    .regex(/^\d{12}$/, "Simulated Aadhaar must be 12 numeric digits.")
    .optional(),
  gender: z.enum(["MALE", "FEMALE", "OTHER"], {
    message: "Please select your gender.",
  }),
  dateOfBirth: z.string().min(4, "Date of birth is required."),
  bloodGroup: z.string().optional(),
  district: z.string().min(2, "District is required."),
  state: z.string().min(2, "State is required."),
  pincode: z.string().regex(/^\d{6}$/, "Pincode must be 6 digits."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export type RegisterAbhaInput = z.infer<typeof registerAbhaSchema>;

export const verifyOtpSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required."),
  otp: z.string().length(6, "OTP must be exactly 6 digits."),
});

export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
