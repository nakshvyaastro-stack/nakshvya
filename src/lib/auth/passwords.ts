import crypto from "crypto";

/**
 * Enterprise PBKDF2 Password Hashing Utility
 * Uses SHA-512 with 10,000 iterations and a 16-byte cryptographically secure random salt.
 */
export function hashPassword(password: string): string {
  const clean = (password || "").trim();
  if (!clean) throw new Error("Password cannot be empty");
  const salt = crypto.randomBytes(16).toString("hex");
  const iterations = 10000;
  const hash = crypto.pbkdf2Sync(clean, salt, iterations, 64, "sha512").toString("hex");
  return `pbkdf2:${salt}:${iterations}:${hash}`;
}

/**
 * Verifies a password candidate against a stored hash using timing-safe comparison.
 * Supports backward-compatible migration for legacy plain text passwords.
 */
export function verifyPassword(candidate: string, storedHashOrPlain: string): boolean {
  if (!candidate || !storedHashOrPlain) return false;
  const clean = candidate.trim();

  // If stored in PBKDF2 format
  if (storedHashOrPlain.startsWith("pbkdf2:")) {
    const parts = storedHashOrPlain.split(":");
    if (parts.length !== 4) return false;
    const [, salt, iterationsStr, hash] = parts;
    const iterations = parseInt(iterationsStr, 10);
    if (isNaN(iterations) || !salt || !hash) return false;

    try {
      const candidateHash = crypto.pbkdf2Sync(clean, salt, iterations, 64, "sha512").toString("hex");
      const hashBuf = Buffer.from(hash, "hex");
      const candidateBuf = Buffer.from(candidateHash, "hex");
      if (hashBuf.length !== candidateBuf.length) return false;
      return crypto.timingSafeEqual(hashBuf, candidateBuf);
    } catch {
      return false;
    }
  }

  // Backward-compatible fallback for unhashed credentials with timing-safe comparison
  try {
    const candidateBuf = Buffer.from(clean, "utf-8");
    const storedBuf = Buffer.from(storedHashOrPlain.trim(), "utf-8");
    if (candidateBuf.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(candidateBuf, storedBuf);
  } catch {
    return clean === storedHashOrPlain.trim();
  }
}
