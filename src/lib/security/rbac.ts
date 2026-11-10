export type Role = "PATIENT" | "DOCTOR" | "PHARMACIST" | "LAB_TECHNICIAN" | "ADMIN";

export type Action =
  | "READ"
  | "WRITE"
  | "UPDATE"
  | "DELETE"
  | "CONSENT_REQUEST"
  | "CONSENT_GRANT"
  | "CONSENT_REVOKE"
  | "BREAK_GLASS"
  | "DISPENSE"
  | "ORDER_LAB"
  | "UPLOAD_REPORT"
  | "AUDIT_VIEW"
  | "AUDIT_VERIFY"
  | "HFR_MANAGE"
  | "HPR_MANAGE";

export type Resource =
  | "PatientRecord"
  | "ConsentRequest"
  | "ConsentArtefact"
  | "Prescription"
  | "Dispense"
  | "LabOrder"
  | "LabReport"
  | "AuditEvent"
  | "Institution"
  | "PractitionerProfile"
  | "CareContext"
  | "User";

export interface UserContext {
  id: string;
  role: Role;
  patientProfileId?: string;
  practitionerProfileId?: string;
  institutionId?: string;
}

export interface SecurityContext {
  resourceOwnerId?: string;
  hasValidConsent?: boolean;
  isEmergencyBreakGlass?: boolean;
  institutionId?: string;
}

/**
 * Central RBAC Evaluation Engine
 * Returns true if the user is authorized to perform the action on the resource within the context.
 */
export function can(
  user: UserContext | null | undefined,
  action: Action,
  resource: Resource,
  ctx?: SecurityContext
): boolean {
  if (!user) return false;

  // Administrators have full governance access
  if (user.role === "ADMIN") {
    // Admins manage facilities, audits, users, and verification
    return true;
  }

  // PATIENT Role Permissions
  if (user.role === "PATIENT") {
    switch (resource) {
      case "PatientRecord":
        // Patients can read their own records
        return action === "READ" && (ctx?.resourceOwnerId ? ctx.resourceOwnerId === user.patientProfileId : true);
      case "ConsentRequest":
        // Patients can read, grant, and revoke consents
        return ["READ", "CONSENT_GRANT", "CONSENT_REVOKE"].includes(action);
      case "ConsentArtefact":
        return ["READ", "CONSENT_REVOKE"].includes(action);
      case "CareContext":
        return ["READ", "WRITE"].includes(action);
      case "Prescription":
      case "Dispense":
      case "LabOrder":
      case "LabReport":
        return action === "READ";
      default:
        return false;
    }
  }

  // DOCTOR Role Permissions
  if (user.role === "DOCTOR") {
    switch (resource) {
      case "PatientRecord":
        // Strict ABDM Rule: Doctor can ONLY read patient records if valid unrevoked consent exists OR emergency break-glass
        if (action === "READ") {
          return !!(ctx?.hasValidConsent || ctx?.isEmergencyBreakGlass);
        }
        return action === "WRITE";
      case "ConsentRequest":
        return ["READ", "CONSENT_REQUEST", "BREAK_GLASS"].includes(action);
      case "Prescription":
        return ["READ", "WRITE"].includes(action);
      case "LabOrder":
        return ["READ", "WRITE", "ORDER_LAB"].includes(action);
      case "LabReport":
        return action === "READ" && !!(ctx?.hasValidConsent || ctx?.isEmergencyBreakGlass);
      default:
        return false;
    }
  }

  // PHARMACIST Role Permissions
  if (user.role === "PHARMACIST") {
    switch (resource) {
      case "Prescription":
        return ["READ", "DISPENSE"].includes(action);
      case "Dispense":
        return ["READ", "WRITE", "DISPENSE"].includes(action);
      default:
        return false;
    }
  }

  // LAB_TECHNICIAN Role Permissions
  if (user.role === "LAB_TECHNICIAN") {
    switch (resource) {
      case "LabOrder":
        return ["READ", "UPDATE"].includes(action);
      case "LabReport":
        return ["READ", "WRITE", "UPLOAD_REPORT"].includes(action);
      default:
        return false;
    }
  }

  return false;
}

/**
 * Asserts permission and throws an authorization error if denied
 */
export function assertPermission(
  user: UserContext | null | undefined,
  action: Action,
  resource: Resource,
  ctx?: SecurityContext
): void {
  if (!can(user, action, resource, ctx)) {
    throw new Error(`Unauthorized: User with role ${user?.role || "GUEST"} cannot ${action} ${resource}.`);
  }
}
