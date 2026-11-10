import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { Role } from "@/lib/security/rbac";
import { prisma } from "@/lib/db/prisma";

const SESSION_COOKIE_NAME = "abha_session_token";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days in seconds

export interface SessionUser {
  id: string;
  email: string | null;
  phone: string | null;
  name: string;
  role: Role;
  patientProfileId?: string;
  abhaNumber?: string;
  abhaAddress?: string;
  practitionerProfileId?: string;
  institutionId?: string;
}

function getJwtSecret(): string {
  return process.env.NEXTAUTH_SECRET || "abha-connect-ultra-secure-nextauth-jwt-secret-key-32chars-min";
}

/**
 * Creates and sets an httpOnly session cookie
 */
export async function createSessionCookie(user: SessionUser): Promise<string> {
  const token = jwt.sign(user, getJwtSecret(), { expiresIn: "7d" });
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });

  return token;
}

/**
 * Retrieves the current session user from cookies
 */
export async function getSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!token) return null;

    const decoded = jwt.verify(token, getJwtSecret()) as SessionUser;
    return decoded;
  } catch (error) {
    return null;
  }
}

/**
 * Destroys the current session cookie
 */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Enforces authentication and optional role check on Server Components / Actions
 */
export async function requireAuth(allowedRoles?: Role[]): Promise<SessionUser> {
  const session = await getSession();

  if (!session) {
    throw new Error("Unauthorized: Authentication required.");
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(session.role)) {
    throw new Error(`Forbidden: Access denied for role ${session.role}.`);
  }

  return session;
}
