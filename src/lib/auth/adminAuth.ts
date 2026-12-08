import crypto from "crypto";
import { cookies } from "next/headers";
import { auth } from "@/src/lib/auth/userAuth";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/src/lib/db/connect";
import { SystemSettingModel, memoryFallbackStore } from "@/src/lib/db/models";
import { hashPassword, verifyPassword } from "@/src/lib/auth/passwords";

export const ADMIN_SESSION_COOKIE = "nakshvya_admin_session";
const SESSION_SECRET = process.env.SESSION_SECRET || "nakshvya-super-secret-admin-key-2026";
const ADMIN_USER_IDS = (process.env.ADMIN_CLERK_USER_IDS || "").split(",").filter(Boolean);

/**
 * Retrieves the current admin master password / hash from database or environment.
 * Default is strictly process.env.ADMIN_SECRET_KEY (set in .env, never hardcoded in code).
 */
export async function getAdminMasterPassword(): Promise<string> {
  try {
    const { isConnected } = await connectToDatabase();
    if (isConnected) {
      const setting = await SystemSettingModel.findOne({ key: "admin_master_password" }).lean();
      if (setting && setting.value?.passwordHash) {
        return String(setting.value.passwordHash).trim();
      }
      if (setting && setting.value?.password) {
        return String(setting.value.password).trim();
      }
    }
    const mem = memoryFallbackStore.settings.get("admin_master_password");
    if (mem?.passwordHash) {
      return String(mem.passwordHash).trim();
    }
    if (mem?.password) {
      return String(mem.password).trim();
    }
  } catch {
    // Ignore error and fall back to env
  }

  return (process.env.ADMIN_SECRET_KEY || "").trim();
}

/**
 * Updates the administrative master password in DB / persistence store using PBKDF2 hashing.
 */
export async function setAdminMasterPassword(newPassword: string): Promise<boolean> {
  const clean = newPassword.trim();
  if (!clean || clean.length < 6) return false;

  try {
    const hashedPassword = hashPassword(clean);
    const { isConnected } = await connectToDatabase();
    if (isConnected) {
      await SystemSettingModel.findOneAndUpdate(
        { key: "admin_master_password" },
        {
          key: "admin_master_password",
          value: { passwordHash: hashedPassword, updatedAt: new Date() },
        },
        { upsert: true, new: true }
      );
    }
    memoryFallbackStore.settings.set("admin_master_password", {
      passwordHash: hashedPassword,
      updatedAt: new Date(),
    });
    return true;
  } catch (e) {
    console.error("Failed to update admin master password:", e);
    return false;
  }
}

/**
 * Creates an HMAC-SHA256 signed admin session token.
 * Format: "admin:<timestamp>:<hmac>"
 */
export function createAdminSessionToken(): string {
  const timestamp = Date.now().toString();
  const payload = `admin:${timestamp}`;
  const hmac = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");
  return `${payload}:${hmac}`;
}

/**
 * Verifies the validity and signature of an admin session token.
 */
export function verifyAdminSessionToken(token: string | null | undefined): boolean {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(":");
  if (parts.length !== 3) return false;

  const [role, timestampStr, signature] = parts;
  if (role !== "admin") return false;

  const timestamp = parseInt(timestampStr, 10);
  if (isNaN(timestamp)) return false;

  // Max session validity: 7 days
  const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
  if (Date.now() - timestamp > SEVEN_DAYS_MS || Date.now() < timestamp) {
    return false;
  }

  const payload = `${role}:${timestampStr}`;
  const expectedHmac = crypto.createHmac("sha256", SESSION_SECRET).update(payload).digest("hex");

  try {
    const sigBuf = Buffer.from(signature, "hex");
    const expBuf = Buffer.from(expectedHmac, "hex");
    if (sigBuf.length !== expBuf.length) return false;
    return crypto.timingSafeEqual(sigBuf, expBuf);
  } catch {
    return false;
  }
}

/**
 * Verifies admin password against current master password hash using timing-safe PBKDF2/comparison.
 */
export async function verifyAdminPassword(candidate: string | null | undefined): Promise<boolean> {
  if (!candidate || typeof candidate !== "string") return false;
  const cleanCandidate = candidate.trim();
  const currentMasterOrHash = await getAdminMasterPassword();
  if (!currentMasterOrHash) return false;

  return verifyPassword(cleanCandidate, currentMasterOrHash);
}

/**
 * Main verification function for all Admin API routes.
 */
export async function verifyAdminRequest(
  req: Request
): Promise<{ authorized: boolean; error?: string }> {
  // 1. Check HTTP-only cookie
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    if (sessionCookie && verifyAdminSessionToken(sessionCookie)) {
      return { authorized: true };
    }
  } catch {
    // Ignore cookie read error in edge cases
  }

  // 2. Check Authorization Bearer header
  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7).trim();
    if (verifyAdminSessionToken(token)) {
      return { authorized: true };
    }
  }

  // 3. Check custom header (x-admin-token or x-admin-pin)
  const headerToken = req.headers.get("x-admin-token");
  if (headerToken && verifyAdminSessionToken(headerToken)) {
    return { authorized: true };
  }

  const headerPin = req.headers.get("x-admin-pin") || req.headers.get("x-admin-secret");
  if (headerPin && (await verifyAdminPassword(headerPin))) {
    return { authorized: true };
  }

  // 4. Check Clerk Admin User ID if logged into Clerk
  try {
    const { userId } = await auth();
    if (userId && ADMIN_USER_IDS.length > 0 && ADMIN_USER_IDS.includes(userId)) {
      return { authorized: true };
    }
  } catch {
    // Ignore clerk error
  }

  return { authorized: false, error: "Unauthorized: Valid administrator credentials required." };
}

/**
 * Helper to guard admin route handlers. Returns a 401 NextResponse if unauthorized, or null if authorized.
 */
export async function requireAdmin(req: Request): Promise<NextResponse | null> {
  const result = await verifyAdminRequest(req);
  if (!result.authorized) {
    return NextResponse.json(
      { error: result.error || "Forbidden: Access denied to administrative resource." },
      { status: 401 }
    );
  }
  return null;
}
