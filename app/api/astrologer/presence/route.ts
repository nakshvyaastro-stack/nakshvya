import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/src/lib/db/connect";
import { AstrologerModel, memoryFallbackStore } from "@/src/lib/db/models";
import { requireAstrologer } from "@/src/lib/auth/astrologerAuth";

export async function POST(req: NextRequest) {
  try {
    let body: any = {};
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      body = await req.json().catch(() => ({}));
    } else {
      const text = await req.text();
      try {
        body = JSON.parse(text);
      } catch {
        body = {};
      }
    }

    const { slug, status } = body;
    if (!slug) {
      return NextResponse.json({ error: "Astrologer slug is required" }, { status: 400 });
    }

    // Cryptographic Session Verification
    const authErr = await requireAstrologer(req, slug);
    if (authErr) return authErr;

    const isOnline = status === "online";
    const now = new Date();

    const { isConnected } = await connectToDatabase();
    if (isConnected) {
      await AstrologerModel.updateOne(
        { slug },
        {
          $set: {
            isOnline,
            lastHeartbeat: now,
          },
        }
      );
    }

    const memAstro = memoryFallbackStore.astrologers.get(slug);
    if (memAstro) {
      memAstro.isOnline = isOnline;
      memAstro.lastHeartbeat = now;
      memoryFallbackStore.astrologers.set(slug, memAstro);
    }

    return NextResponse.json({
      status: "ok",
      slug,
      isOnline,
      lastHeartbeat: now.toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to update presence" },
      { status: 500 }
    );
  }
}
