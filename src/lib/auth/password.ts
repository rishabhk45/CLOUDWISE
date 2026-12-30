import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 64;

/**
 * Hash a plaintext password using scrypt with a random 16-byte salt.
 * Stored format: "<hexSalt>:<hexDerivedKey>".
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, KEY_LENGTH).toString("hex");
  return `${salt}:${derived}`;
}

/**
 * Verify a candidate plaintext password against a stored "<salt>:<hash>" string
 * using constant-time comparison to resist timing attacks.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) {
    return false;
  }
  const [salt, keyHex] = parts;
  if (!salt || !keyHex || !/^[0-9a-f]+$/i.test(keyHex)) {
    return false;
  }

  try {
    const keyBuffer = Buffer.from(keyHex, "hex");
    const derived = scryptSync(password, salt, keyBuffer.length);
    if (derived.length !== keyBuffer.length) {
      return false;
    }
    return timingSafeEqual(derived, keyBuffer);
  } catch {
    return false;
  }
}
