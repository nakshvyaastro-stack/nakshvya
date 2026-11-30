import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/src/lib/db/connect";
import { SystemSettingModel, memoryFallbackStore } from "@/src/lib/db/models";
import { requireAdmin } from "@/src/lib/auth/adminAuth";
import { DEFAULT_CONFIG, FeaturePricingConfig } from "@/src/lib/featurePricingStore";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/features
 * Fetches the dynamic feature pricing and free quota configuration.
 * Public requests (?public=true) allowed so clients can fetch rules without admin cookies.
 */
export async function GET(req: NextRequest) {
  const isPublic = req.nextUrl.searchParams.get("public") === "true";

  if (!isPublic) {
    const authErr = await requireAdmin(req);
    if (authErr) return authErr;
  }

  try {
    const { isConnected } = await connectToDatabase();
    if (isConnected) {
      const setting = await SystemSettingModel.findOne({ key: "feature_pricing_config" }).lean();
      if (setting && setting.value && setting.value.features) {
        return NextResponse.json({
          status: "ok",
          version: setting.value.version || 1,
          updatedAt: setting.value.updatedAt || setting.updatedAt,
          features: setting.value.features,
        });
      }
    }

    // Check in-memory store
    const mem = memoryFallbackStore.settings.get("feature_pricing_config");
    if (mem && mem.features) {
      return NextResponse.json({
        status: "ok",
        version: mem.version || 1,
        updatedAt: mem.updatedAt || new Date().toISOString(),
        features: mem.features,
      });
    }

    // Default configuration fallback
    return NextResponse.json({
      status: "ok",
      version: DEFAULT_CONFIG.version,
      updatedAt: DEFAULT_CONFIG.updatedAt,
      features: DEFAULT_CONFIG.features,
    });
  } catch (error: any) {
    console.error("Error fetching feature pricing config:", error);
    return NextResponse.json({
      status: "ok",
      version: DEFAULT_CONFIG.version,
      updatedAt: DEFAULT_CONFIG.updatedAt,
      features: DEFAULT_CONFIG.features,
      warning: "Using fallback defaults",
    });
  }
}

/**
 * POST /api/admin/features
 * Updates feature rules, free quotas, access modes, and prices.
 * Strictly requires Administrator authorization.
 */
export async function POST(req: NextRequest) {
  // 1. Strict Administrator Authorization Check
  const authErr = await requireAdmin(req);
  if (authErr) return authErr;

  try {
    const body = await req.json();
    if (!body || !body.features || typeof body.features !== "object") {
      return NextResponse.json(
        { status: "error", message: "Invalid payload: 'features' object is required." },
        { status: 400 }
      );
    }

    const updatedConfig: FeaturePricingConfig = {
      version: (body.version || 1) + 1,
      updatedAt: new Date().toISOString(),
      features: body.features,
    };

    // 2. Persist to MongoDB if connected
    const { isConnected } = await connectToDatabase();
    if (isConnected) {
      await SystemSettingModel.findOneAndUpdate(
        { key: "feature_pricing_config" },
        {
          key: "feature_pricing_config",
          value: updatedConfig,
        },
        { upsert: true, new: true }
      );

      // Sync ai_chat pricing to AI counsellor documents if present
      const aiChatRule = updatedConfig.features?.ai_chat;
      const CounsellorDocModel = mongoose.models.CounsellorDoc;
      if (aiChatRule && CounsellorDocModel) {
        const syncedPrice =
          aiChatRule.accessMode === "free"
            ? 0
            : typeof aiChatRule.inrPrice === "number" && !Number.isNaN(aiChatRule.inrPrice)
            ? Math.max(0, aiChatRule.inrPrice)
            : null;
        if (syncedPrice !== null) {
          await CounsellorDocModel.updateMany(
            { "doc.isAI": true },
            {
              $set: {
                "doc.pricePerMin": syncedPrice,
                "doc.originalPricePerMin": syncedPrice > 0 ? Math.round(syncedPrice * 1.4) : 0,
              },
            }
          ).catch(() => {});
        }
      }
    }

    // 3. Always update in-memory fallback store
    memoryFallbackStore.settings.set("feature_pricing_config", updatedConfig);

    return NextResponse.json({
      status: "ok",
      message: "Feature pricing rules saved successfully",
      config: updatedConfig,
    });
  } catch (error: any) {
    console.error("Failed to save feature pricing rules:", error);
    return NextResponse.json(
      { status: "error", message: error.message || "Failed to persist configuration" },
      { status: 500 }
    );
  }
}
