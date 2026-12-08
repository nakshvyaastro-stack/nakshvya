import { NextResponse } from "next/server";
import { auth } from "@/src/lib/auth/userAuth";

export async function GET() {
  const session = await auth();
  if (!session.userId) {
    return NextResponse.json({ authenticated: false, user: null });
  }
  return NextResponse.json({
    authenticated: true,
    user: {
      id: session.userId,
      email: session.email,
      displayName: session.displayName,
    },
  });
}
