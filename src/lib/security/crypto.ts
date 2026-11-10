import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;
const TAG_LENGTH = 16;

/**
 * Gets or falls back to a 32-byte encryption key from environment
 */
function getEncryptionKey(): Buffer {
  const secret = process.env.ENCRYPTION_KEY || "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
  // Ensure exactly 32 bytes
  return crypto.createHash("sha256").update(secret).digest();
}

export interface EncryptedPayload {
  ciphertext: string; // Base64
  iv: string;         // Base64
  tag: string;        // Base64
}

/**
 * Encrypts a plaintext string (e.g. JSON stringified FHIR bundle) using AES-256-GCM.
 * Each transfer/storage operation generates a cryptographically secure random IV.
 */
export function encryptData(plaintext: string, keyOverride?: Buffer): string {
  const key = keyOverride || getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);

  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(plaintext, "utf8", "base64");
  encrypted += cipher.final("base64");

  const tag = cipher.getAuthTag();

  const payload: EncryptedPayload = {
    ciphertext: encrypted,
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
  };

  return JSON.stringify(payload);
}

/**
 * Decrypts an encrypted payload JSON string using AES-256-GCM.
 * Verifies authenticity tag to prevent tampering.
 */
export function decryptData(encryptedPayloadJson: string, keyOverride?: Buffer): string {
  try {
    const payload: EncryptedPayload = JSON.parse(encryptedPayloadJson);
    const key = keyOverride || getEncryptionKey();

    const iv = Buffer.from(payload.iv, "base64");
    const tag = Buffer.from(payload.tag, "base64");

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(tag);

    let decrypted = decipher.update(payload.ciphertext, "base64", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  } catch (error) {
    throw new Error(`Decryption failed or data has been tampered with: ${(error as Error).message}`);
  }
}

/**
 * Helper to generate simulated asymmetric key-pair exchange (Diffie-Hellman simulation for HIU/HIP transfer)
 */
export function generateTransferKey(): { transferKeyHex: string; keyBuffer: Buffer } {
  const keyBuffer = crypto.randomBytes(32);
  return {
    transferKeyHex: keyBuffer.toString("hex"),
    keyBuffer,
  };
}
