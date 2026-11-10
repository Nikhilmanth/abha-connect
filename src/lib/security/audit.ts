import crypto from "crypto";
import { prisma } from "@/lib/db/prisma";

export const GENESIS_HASH = "0000000000000000000000000000000000000000000000000000000000000000";

/**
 * Calculates SHA-256 hash for an audit log event
 */
export function calculateAuditHash(
  prevHash: string,
  timestamp: string | Date,
  actorRole: string,
  action: string,
  resourceType: string,
  resourceId: string | null | undefined,
  detailsJson?: string | null
): string {
  const ts = typeof timestamp === "string" ? timestamp : timestamp.toISOString();
  const payload = [
    prevHash,
    ts,
    actorRole,
    action,
    resourceType,
    resourceId || "",
    detailsJson || "",
  ].join("|");

  return crypto.createHash("sha256").update(payload).digest("hex");
}

export interface LogAuditEventParams {
  actorId?: string | null;
  actorRole: string;
  actorIp?: string;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  details?: Record<string, unknown> | null;
}

/**
 * Appends a new event to the cryptographic audit chain
 */
export async function logAuditEvent(params: LogAuditEventParams) {
  try {
    // Find the latest audit event to get previousHash
    const lastEvent = await prisma.auditEvent.findFirst({
      orderBy: { sequenceNumber: "desc" },
    });

    const previousHash = lastEvent ? lastEvent.currentHash : GENESIS_HASH;
    const now = new Date();
    const detailsJson = params.details ? JSON.stringify(params.details) : null;

    const currentHash = calculateAuditHash(
      previousHash,
      now,
      params.actorRole,
      params.action,
      params.resourceType,
      params.resourceId,
      detailsJson
    );

    return await prisma.auditEvent.create({
      data: {
        actorId: params.actorId || null,
        actorRole: params.actorRole,
        actorIp: params.actorIp || "127.0.0.1",
        action: params.action,
        resourceType: params.resourceType,
        resourceId: params.resourceId || null,
        detailsJson,
        previousHash,
        currentHash,
        timestamp: now,
      },
    });
  } catch (error) {
    console.error("Failed to append to cryptographic audit ledger:", error);
    return null;
  }
}

export interface AuditVerificationResult {
  isValid: boolean;
  totalEvents: number;
  brokenIndex?: number;
  brokenEventId?: string;
  reason?: string;
}

/**
 * Verifies the integrity of the entire audit chain from genesis to head
 */
export async function verifyAuditChainIntegrity(): Promise<AuditVerificationResult> {
  const events = await prisma.auditEvent.findMany({
    orderBy: { sequenceNumber: "asc" },
  });

  if (events.length === 0) {
    return { isValid: true, totalEvents: 0 };
  }

  let expectedPrevHash = GENESIS_HASH;

  for (let i = 0; i < events.length; i++) {
    const event = events[i];

    // Check if the previousHash matches previous record's currentHash
    if (event.previousHash !== expectedPrevHash) {
      return {
        isValid: false,
        totalEvents: events.length,
        brokenIndex: i + 1,
        brokenEventId: String(event.id),
        reason: `Broken chain link at event #${event.sequenceNumber}: previousHash mismatch.`,
      };
    }

    // Recalculate hash of current event
    const recomputedHash = calculateAuditHash(
      event.previousHash,
      event.timestamp,
      event.actorRole,
      event.action,
      event.resourceType,
      event.resourceId,
      event.detailsJson
    );

    if (recomputedHash !== event.currentHash) {
      return {
        isValid: false,
        totalEvents: events.length,
        brokenIndex: i + 1,
        brokenEventId: String(event.id),
        reason: `Tampered content at event #${event.sequenceNumber}: content hash mismatch.`,
      };
    }

    expectedPrevHash = event.currentHash;
  }

  return { isValid: true, totalEvents: events.length };
}
