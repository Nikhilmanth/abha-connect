import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility function to conditionally merge Tailwind CSS classes
 * Used across all UI design-system components.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Formats a 14-digit ABHA number into XX-XXXX-XXXX-XXXX
 */
export function formatAbhaNumber(abhaNumber: string): string {
  const cleaned = abhaNumber.replace(/\D/g, "");
  if (cleaned.length !== 14) return abhaNumber;
  return `${cleaned.slice(0, 2)}-${cleaned.slice(2, 6)}-${cleaned.slice(6, 10)}-${cleaned.slice(10, 14)}`;
}

/**
 * Masks sensitive identifiers (e.g. 12-digit Aadhaar simulation -> XXXXXXXX1234)
 */
export function maskIdentifier(value: string): string {
  if (!value || value.length < 4) return "****";
  const last4 = value.slice(-4);
  return `${"*".repeat(Math.max(0, value.length - 4))}${last4}`;
}

/**
 * Format ISO date string into readable Indian standard format (DD/MM/YYYY)
 */
export function formatDate(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return "N/A";
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "Invalid Date";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Format ISO date string with time
 */
export function formatDateTime(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return "N/A";
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "Invalid Date";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}
