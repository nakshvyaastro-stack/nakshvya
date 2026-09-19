import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const clerkKey = (
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ||
    process.env.VITE_CLERK_PUBLISHABLE_KEY ||
    process.env.CLERK_PUBLISHABLE_KEY ||
    ""
  ).trim().replace(/^['"]|['"]$/g, "");

  return NextResponse.json({
    clerkPublishableKey: clerkKey,
    isConfigured: Boolean(
      clerkKey &&
      !clerkKey.includes("MY_") &&
      clerkKey.startsWith("pk_")
    ),
  });
}
