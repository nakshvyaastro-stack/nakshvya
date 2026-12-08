import crypto from "crypto";
import { cookies } from "next/headers";

export const USER_COOKIE_NAME = "nakshvya_user_session";

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.ADMIN_SECRET_KEY ||
    "nakshvya-fallback-session-secret-change-me"
  );
}

export interface UserSessionPayload {
  userId: string;
  email: string;
  displayName: string;
  exp: number;
}

export function signUserToken(payload: Omit<UserSessionPayload, "exp">): string {
  const fullPayload: UserSessionPayload = {
    ...payload,
    exp: Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 days
  };
  const data = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

export function verifyUserToken(token: string | undefined | null): UserSessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;

  try {
    const expectedSig = crypto
      .createHmac("sha256", getSessionSecret())
      .update(data)
      .digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

    const decoded = JSON.parse(Buffer.from(data, "base64url").toString("utf-8")) as UserSessionPayload;
    if (!decoded.userId || !decoded.exp || decoded.exp < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Drop-in replacement for @/src/lib/auth/userAuth `auth()`.
 * Reads the signed HTTP-only `nakshvya_user_session` cookie.
 */
export async function auth(): Promise<{
  userId: string | null;
  email: string | null;
  displayName: string | null;
}> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(USER_COOKIE_NAME)?.value;
    const session = verifyUserToken(token);
    if (!session) {
      return { userId: null, email: null, displayName: null };
    }
    return {
      userId: session.userId,
      email: session.email,
      displayName: session.displayName,
    };
  } catch {
    return { userId: null, email: null, displayName: null };
  }
}

export function getUserSessionCookieOptions(token: string) {
  return {
    name: USER_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  };
}
