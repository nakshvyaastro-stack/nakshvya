import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/src/lib/db/connect";
import { AstrologerModel, memoryFallbackStore } from "@/src/lib/db/models";
import { SEED_COUNSELLORS } from "@/src/data/counsellors";
import { requireAdmin } from "@/src/lib/auth/adminAuth";
import { hashPassword } from "@/src/lib/auth/passwords";
import { getAstrologerChatStatsMap } from "@/src/lib/admin/astrologerChats";

function attachChatStats<T extends { slug: string }>(
  list: T[],
  statsMap: Map<string, { totalChats: number; totalMessages: number; lastChatAt: string | null }>
) {
  return list.map((astro) => {
    const st = statsMap.get(astro.slug);
    return {
      ...astro,
      totalChats: st?.totalChats ?? 0,
      totalMessages: st?.totalMessages ?? 0,
      lastChatAt: st?.lastChatAt ?? null,
    };
  });
}

export async function GET(req: NextRequest) {
  // 1. Strict Administrator Authorization Check
  const authErr = await requireAdmin(req);
  if (authErr) return authErr;

  try {
    const { isConnected } = await connectToDatabase();
    const chatStatsMap = await getAstrologerChatStatsMap(isConnected);

    if (isConnected) {
      // Exclude passwordHash from returned records
      const dbAstros = await AstrologerModel.find()
        .select("-passwordHash")
        .sort({ createdAt: -1 })
        .lean();
      if (dbAstros && dbAstros.length > 0) {
        return NextResponse.json({
          status: "ok",
          astrologers: attachChatStats(dbAstros, chatStatsMap),
        });
      }
    }

    // Return in-memory or seed astrologers if DB is empty
    const inMemList = Array.from(memoryFallbackStore.astrologers.values()).map((a: any) => {
      const sanitized = { ...a };
      delete sanitized.passwordHash;
      return sanitized;
    });

    if (inMemList.length > 0) {
      return NextResponse.json({
        status: "ok",
        astrologers: attachChatStats(inMemList, chatStatsMap),
      });
    }

    // Transform seed counsellors as initial astrologers
    const initialAstros = SEED_COUNSELLORS.map((c) => ({
      _id: c.slug,
      slug: c.slug,
      name: c.name,
      email: `${c.slug}@nakshvya.com`,
      phone: "+91 98765 43210",
      portrait: c.portrait,
      bio: c.bio,
      specialties: c.specialties,
      languages: c.languages,
      experienceYears: c.experienceYears,
      rating: c.rating,
      ordersCount: c.ordersCount,
      pricePerMin: c.pricePerMin,
      minPriceAllowed: 10,
      maxPriceAllowed: 150,
      commissionRate: 0.7,
      isOnline: false,
      isBusy: false,
      isActive: true,
      isAI: c.isAI ?? true,
      lifetimeGrossEarnings: Math.floor(c.ordersCount * c.pricePerMin * 8),
      withdrawableBalance: Math.floor(c.ordersCount * c.pricePerMin * 8 * 0.7),
      totalPaidOut: 0,
      bankDetails: {
        accountHolderName: c.name,
        accountNumber: "50100492817291",
        ifscCode: "HDFC0000128",
        bankName: "HDFC Bank",
        upiId: `${c.slug}@okhdfcbank`,
      },
      createdAt: new Date(),
    }));

    initialAstros.forEach((a) => {
      memoryFallbackStore.astrologers.set(a.slug, a);
    });

    return NextResponse.json({
      status: "ok",
      astrologers: attachChatStats(initialAstros, chatStatsMap),
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch astrologers" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  // 1. Strict Administrator Authorization Check
  const authErr = await requireAdmin(req);
  if (authErr) return authErr;

  try {
    const body = await req.json();
    const {
      name,
      email,
      password,
      phone,
      portrait,
      bio,
      specialties,
      languages,
      experienceYears,
      pricePerMin,
      commissionRate,
      bankDetails,
    } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    // Generate unique slug from name
    const baseSlug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const slug = `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newAstro = {
      slug,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: hashPassword(password), // Enterprise PBKDF2 hashed credentials
      phone: phone || "",
      portrait: portrait || "/portraits/rohan.png",
      bio: bio || `Certified Vedic Astrologer specializing in ${specialties?.[0] || "Jyotish"}.`,
      specialties: specialties || ["Vedic Astrology", "Kundli Reading"],
      languages: languages || ["Hindi", "English"],
      experienceYears: Number(experienceYears) || 5,
      rating: 4.95,
      ordersCount: 0,
      pricePerMin:
        pricePerMin !== undefined &&
        pricePerMin !== "" &&
        !Number.isNaN(Number(pricePerMin))
          ? Math.max(0, Number(pricePerMin))
          : 25,
      minPriceAllowed: 0,
      maxPriceAllowed: 150,
      commissionRate: commissionRate !== undefined ? Number(commissionRate) : 0.7,
      isOnline: false,
      isBusy: false,
      isActive: true,
      isAI: false, // Explicitly false for REAL astrologers
      lifetimeGrossEarnings: 0,
      withdrawableBalance: 0,
      totalPaidOut: 0,
      bankDetails: bankDetails || {
        accountHolderName: name,
        accountNumber: "",
        ifscCode: "",
        bankName: "",
        upiId: "",
      },
      createdAt: new Date(),
    };

    const { isConnected } = await connectToDatabase();
    if (isConnected) {
      const created = await AstrologerModel.create(newAstro);
      const sanitized: any = created.toObject();
      delete sanitized.passwordHash;
      return NextResponse.json({ status: "ok", astrologer: sanitized });
    }

    // In-memory fallback
    memoryFallbackStore.astrologers.set(newAstro.slug, newAstro);
    const sanitized = { ...newAstro };
    delete (sanitized as any).passwordHash;
    return NextResponse.json({ status: "ok", astrologer: sanitized });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to create astrologer" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  // 1. Strict Administrator Authorization Check
  const authErr = await requireAdmin(req);
  if (authErr) return authErr;

  try {
    const body = await req.json();
    const { slug, newPassword, pricePerMin, commissionRate, isActive } = body;

    if (!slug) {
      return NextResponse.json({ error: "Astrologer slug is required" }, { status: 400 });
    }

    const { isConnected } = await connectToDatabase();
    const updateFields: any = {};

    if (newPassword && newPassword.trim()) {
      updateFields.passwordHash = hashPassword(newPassword.trim());
    }
    if (pricePerMin !== undefined) {
      updateFields.pricePerMin = Number(pricePerMin);
    }
    if (commissionRate !== undefined) {
      updateFields.commissionRate = Number(commissionRate);
    }
    if (isActive !== undefined) {
      updateFields.isActive = Boolean(isActive);
    }

    if (isConnected) {
      const updated = await AstrologerModel.findOneAndUpdate(
        { slug },
        { $set: updateFields },
        { new: true }
      ).select("-passwordHash");

      if (!updated) {
        return NextResponse.json({ error: "Astrologer not found" }, { status: 404 });
      }

      return NextResponse.json({ status: "ok", astrologer: updated });
    }

    // In-memory fallback
    const astro = memoryFallbackStore.astrologers.get(slug);
    if (!astro) {
      return NextResponse.json({ error: "Astrologer not found" }, { status: 404 });
    }
    Object.assign(astro, updateFields);
    memoryFallbackStore.astrologers.set(slug, astro);

    const sanitized = { ...astro };
    delete (sanitized as any).passwordHash;
    return NextResponse.json({ status: "ok", astrologer: sanitized });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to update astrologer" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  // 1. Strict Administrator Authorization Check
  const authErr = await requireAdmin(req);
  if (authErr) return authErr;

  try {
    const slug = req.nextUrl.searchParams.get("slug");
    if (!slug) {
      return NextResponse.json({ error: "Astrologer slug is required" }, { status: 400 });
    }

    const { isConnected } = await connectToDatabase();
    if (isConnected) {
      const deleted = await AstrologerModel.findOneAndDelete({ slug });
      if (!deleted) {
        return NextResponse.json({ error: "Astrologer not found" }, { status: 404 });
      }
    }

    memoryFallbackStore.astrologers.delete(slug);
    return NextResponse.json({ status: "ok", message: `Astrologer ${slug} deleted successfully` });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to delete astrologer" },
      { status: 500 }
    );
  }
}
