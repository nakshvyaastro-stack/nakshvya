import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/src/lib/db/connect";
import { AstrologerModel, memoryFallbackStore } from "@/src/lib/db/models";
import { requireAstrologer } from "@/src/lib/auth/astrologerAuth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get("slug")?.trim();
    if (!slug) {
      return NextResponse.json({ error: "slug is required" }, { status: 400 });
    }

    const authErr = await requireAstrologer(req, slug);
    if (authErr) return authErr;

    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() || "";
    const { isConnected } = await connectToDatabase();
    let count = 0;

    if (isConnected) {
      const astro = await AstrologerModel.findOne({ slug })
        .select("pushSubscriptions")
        .lean();
      count = Array.isArray((astro as any)?.pushSubscriptions)
        ? (astro as any).pushSubscriptions.length
        : 0;
    } else {
      const memAstro = memoryFallbackStore.astrologers.get(slug);
      count = Array.isArray(memAstro?.pushSubscriptions)
        ? memAstro.pushSubscriptions.length
        : 0;
    }

    return NextResponse.json({
      status: "ok",
      vapidConfigured: Boolean(publicKey),
      publicKey,
      subscriptionCount: count,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to check push status" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const slug = typeof body?.slug === "string" ? body.slug.trim() : "";
    const sub = body?.subscription;

    if (!slug || !sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) {
      return NextResponse.json(
        { error: "slug and valid push subscription are required" },
        { status: 400 }
      );
    }

    const authErr = await requireAstrologer(req, slug);
    if (authErr) return authErr;

    const record = {
      endpoint: String(sub.endpoint),
      keys: {
        p256dh: String(sub.keys.p256dh),
        auth: String(sub.keys.auth),
      },
      userAgent: req.headers.get("user-agent") || "",
      createdAt: new Date(),
    };

    const { isConnected } = await connectToDatabase();
    if (isConnected) {
      await AstrologerModel.updateOne(
        { slug },
        { $pull: { pushSubscriptions: { endpoint: record.endpoint } } }
      );
      await AstrologerModel.updateOne(
        { slug },
        { $push: { pushSubscriptions: record } }
      );
    } else {
      const memAstro = memoryFallbackStore.astrologers.get(slug);
      if (memAstro) {
        const list = Array.isArray(memAstro.pushSubscriptions)
          ? memAstro.pushSubscriptions.filter((s: any) => s.endpoint !== record.endpoint)
          : [];
        list.push(record);
        memAstro.pushSubscriptions = list;
        memoryFallbackStore.astrologers.set(slug, memAstro);
      }
    }

    return NextResponse.json({ status: "ok", subscribed: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to save push subscription" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const slug = typeof body?.slug === "string" ? body.slug.trim() : "";
    const endpoint = typeof body?.endpoint === "string" ? body.endpoint.trim() : "";

    if (!slug) {
      return NextResponse.json({ error: "slug is required" }, { status: 400 });
    }

    const authErr = await requireAstrologer(req, slug);
    if (authErr) return authErr;

    const { isConnected } = await connectToDatabase();
    if (isConnected) {
      await AstrologerModel.updateOne(
        { slug },
        endpoint
          ? { $pull: { pushSubscriptions: { endpoint } } }
          : { $set: { pushSubscriptions: [] } }
      );
    } else {
      const memAstro = memoryFallbackStore.astrologers.get(slug);
      if (memAstro) {
        memAstro.pushSubscriptions = endpoint
          ? (memAstro.pushSubscriptions || []).filter((s: any) => s.endpoint !== endpoint)
          : [];
        memoryFallbackStore.astrologers.set(slug, memAstro);
      }
    }

    return NextResponse.json({ status: "ok", unsubscribed: true });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to remove push subscription" },
      { status: 500 }
    );
  }
}
