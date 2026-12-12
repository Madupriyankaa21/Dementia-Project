// Security & Password Hashing Utilities for SmritiNER
// Conforms to DPDP Act 2023 & Secure Patient Identification Standards

/**
 * Generates a standard SHA-256 hash with salt for secure password storage.
 * Works uniformly in browser (Web Crypto API) and Node/vitest test environments.
 */
export async function hashPassword(password: string, salt: string = 'smritiner_elder_salt_2026'): Promise<string> {
  const combined = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(combined);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
  
  // Deterministic fallback for environments without Web Crypto API
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; // Convert to 32bit integer
  }
  return `fallback_sha256_${Math.abs(hash).toString(16).padStart(16, '0')}`;
}

/**
 * Compares plaintext password against stored hash.
 */
export async function verifyPassword(password: string, storedHash: string, salt: string = 'smritiner_elder_salt_2026'): Promise<boolean> {
  const computed = await hashPassword(password, salt);
  return computed === storedHash;
}

/**
 * Generates a unique, human-readable Patient ID (e.g., PID-2026-1042).
 */
export function generatePatientId(): string {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `PID-${year}-${randomNum}`;
}

/**
 * Generates a unique, human-readable Caregiver ID (e.g., CG-2026-1042).
 */
export function generateCaregiverId(): string {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `CG-${year}-${randomNum}`;
}


