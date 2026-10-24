/**
 * In-memory IP & Account Rate Limiter with Auto-Lockout
 * Protects critical authentication endpoints against brute-force password guessing.
 */

interface RateLimitEntry {
  failures: number;
  lockedUntil: number;
  lastAttempt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();
const MAX_FAILURES = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes window

export function checkAuthRateLimit(identifier: string): {
  allowed: boolean;
  remainingAttempts: number;
  retryAfterSeconds?: number;
} {
  const now = Date.now();
  const entry = rateLimitStore.get(identifier);

  if (!entry) {
    return { allowed: true, remainingAttempts: MAX_FAILURES };
  }

  // Check if locked out
  if (entry.lockedUntil > now) {
    const retryAfterSeconds = Math.ceil((entry.lockedUntil - now) / 1000);
    return { allowed: false, remainingAttempts: 0, retryAfterSeconds };
  }

  // If window expired, reset
  if (now - entry.lastAttempt > WINDOW_MS) {
    rateLimitStore.delete(identifier);
    return { allowed: true, remainingAttempts: MAX_FAILURES };
  }

  const remaining = Math.max(0, MAX_FAILURES - entry.failures);
  return { allowed: remaining > 0, remainingAttempts: remaining };
}

export function recordAuthFailure(identifier: string): {
  locked: boolean;
  retryAfterSeconds?: number;
} {
  const now = Date.now();
  const entry = rateLimitStore.get(identifier) || {
    failures: 0,
    lockedUntil: 0,
    lastAttempt: now,
  };

  entry.failures += 1;
  entry.lastAttempt = now;

  if (entry.failures >= MAX_FAILURES) {
    entry.lockedUntil = now + LOCKOUT_DURATION_MS;
    rateLimitStore.set(identifier, entry);
    return { locked: true, retryAfterSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000) };
  }

  rateLimitStore.set(identifier, entry);
  return { locked: false };
}

export function recordAuthSuccess(identifier: string): void {
  rateLimitStore.delete(identifier);
}
