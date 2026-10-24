import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/src/lib/db/connect";
import { AstrologerModel, memoryFallbackStore } from "@/src/lib/db/models";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const { isConnected } = await connectToDatabase();

    let astro: any = null;

    if (isConnected) {
      astro = await AstrologerModel.findOne({ email: cleanEmail }).lean();
    }

    if (!astro) {
      // Check memory fallback
      astro = Array.from(memoryFallbackStore.astrologers.values()).find(
        (a: any) => a.email && a.email.toLowerCase() === cleanEmail
      );
    }

    if (!astro) {
      return NextResponse.json({ error: "No astrologer found with this email" }, { status: 404 });
    }

    if (!astro.isActive) {
      return NextResponse.json({ error: "This astrologer account is deactivated. Contact admin." }, { status: 403 });
    }

    // Verify password (plain check or hash check)
    if (astro.passwordHash && astro.passwordHash !== password) {
      return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }

    // Update isOnline to true upon successful login
    if (isConnected) {
      await AstrologerModel.updateOne({ _id: astro._id }, { isOnline: true, lastHeartbeat: new Date() });
    } else {
      astro.isOnline = true;
      astro.lastHeartbeat = new Date();
      memoryFallbackStore.astrologers.set(astro.slug, astro);
    }

    // Sanitize output (don't return password)
    const sanitized = { ...astro, isOnline: true };
    delete sanitized.passwordHash;

    return NextResponse.json({
      status: "ok",
      message: "Login successful",
      astrologer: sanitized,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Login failed" }, { status: 500 });
  }
}
