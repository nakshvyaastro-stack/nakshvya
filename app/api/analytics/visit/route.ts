import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/src/lib/db/connect";
import { SiteVisitorModel, memoryFallbackStore } from "@/src/lib/db/models";

const VISITOR_COOKIE = "nakshvya_vid";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawPath = typeof body?.path === "string" ? body.path.slice(0, 200) : "/";

    // Do not count admin/astrologer internal portal hits as public site visits
    if (rawPath.startsWith("/admin") || rawPath.startsWith("/astrologer/portal")) {
      return NextResponse.json({ status: "skipped" });
    }

    const existingVid = req.cookies.get(VISITOR_COOKIE)?.value?.trim();
    const visitorId =
      existingVid && existingVid.length >= 8 && existingVid.length <= 80
        ? existingVid
        : crypto.randomUUID();

    const now = new Date();
    const { isConnected } = await connectToDatabase();

    if (isConnected) {
      await SiteVisitorModel.findOneAndUpdate(
        { visitorId },
        {
          $inc: { visitCount: 1 },
          $set: { lastPath: rawPath, lastVisitedAt: now },
          $setOnInsert: { visitorId, firstVisitedAt: now },
        },
        { upsert: true, new: true }
      );
    } else {
      const existing = memoryFallbackStore.visitors.get(visitorId);
      if (existing) {
        existing.visitCount += 1;
        existing.lastPath = rawPath;
        existing.lastVisitedAt = now.toISOString();
      } else {
        memoryFallbackStore.visitors.set(visitorId, {
          visitorId,
          visitCount: 1,
          lastPath: rawPath,
          firstVisitedAt: now.toISOString(),
          lastVisitedAt: now.toISOString(),
        });
      }
    }

    const res = NextResponse.json({ status: "ok", visitorId });
    if (!existingVid) {
      res.cookies.set(VISITOR_COOKIE, visitorId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 365 * 24 * 60 * 60, // 1 year
      });
    }
    return res;
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to record visit" },
      { status: 500 }
    );
  }
}
