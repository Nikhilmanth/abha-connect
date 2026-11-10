/**
 * Centralized Structured Logger with PII Scrubbing
 * Masks sensitive identifiers (Aadhaar simulation, ABHA number, phone, passwords, tokens)
 */

const PII_PATTERNS = [
  // 12-digit Aadhaar pattern
  { regex: /\b\d{4}\s?\d{4}\s?\d{4}\b/g, mask: "XXXXXXXX****" },
  // 14-digit ABHA pattern
  { regex: /\b\d{2}-\d{4}-\d{4}-\d{4}\b/g, mask: "XX-XXXX-XXXX-****" },
  // 10-digit Indian mobile numbers
  { regex: /\b[6-9]\d{9}\b/g, mask: "******XXXX" },
  // Password or token parameters
  { regex: /("?(?:password|token|secret|otp)"?\s*[:=]\s*)"[^"]+"/gi, mask: '$1"[REDACTED]"' },
];

export function scrubPii(text: string): string {
  let cleaned = text;
  for (const { regex, mask } of PII_PATTERNS) {
    cleaned = cleaned.replace(regex, mask);
  }
  return cleaned;
}

export const logger = {
  info: (message: string, meta?: unknown) => {
    const metaStr = meta ? ` | ${JSON.stringify(meta)}` : "";
    console.log(`[INFO] ${new Date().toISOString()} - ${scrubPii(message + metaStr)}`);
  },
  warn: (message: string, meta?: unknown) => {
    const metaStr = meta ? ` | ${JSON.stringify(meta)}` : "";
    console.warn(`[WARN] ${new Date().toISOString()} - ${scrubPii(message + metaStr)}`);
  },
  error: (message: string, meta?: unknown) => {
    const metaStr = meta ? ` | ${JSON.stringify(meta)}` : "";
    console.error(`[ERROR] ${new Date().toISOString()} - ${scrubPii(message + metaStr)}`);
  },
};
