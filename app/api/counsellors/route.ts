import { NextRequest, NextResponse } from "next/server";
import mongoose, { Schema, Document, Model } from "mongoose";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { SEED_COUNSELLORS } from "@/src/data/counsellors";

/**
 * GET /api/counsellors?category=career
 * Astrologer catalog backed by MongoDB (editable without redeploying).
 * The seed data auto-populates an empty collection; if the DB is unreachable
 * the endpoint gracefully falls back to the bundled seed list.
 */

interface ICounsellorDoc extends Document {
  slug: string;
  doc: Record<string, any>;
}

const CounsellorSchema = new Schema<ICounsellorDoc>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    doc: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true, strict: false }
);

const CounsellorModel: Model<ICounsellorDoc> =
  (mongoose.models.CounsellorDoc as Model<ICounsellorDoc>) ||
  mongoose.model<ICounsellorDoc>("CounsellorDoc", CounsellorSchema);

async function seedIfEmpty() {
  const count = await CounsellorModel.estimatedDocumentCount();
  if (count === 0) {
    await CounsellorModel.insertMany(
      SEED_COUNSELLORS.map((c) => ({ slug: c.slug, doc: c })),
      { ordered: false }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const category = req.nextUrl.searchParams.get("category");

    await dbConnect();
    if (isDbConnected()) {
      await seedIfEmpty();
      const docs = await CounsellorModel.find({}).limit(200).lean();
      let counsellors = docs
        .map((d: any) => ({ ...d.doc, slug: d.slug }))
        .filter(Boolean);
      if (category && category !== "all") {
        counsellors = counsellors.filter(
          (c: any) => Array.isArray(c.categories) && c.categories.includes(category)
        );
      }
      return NextResponse.json({ counsellors, isDatabaseConnected: true, count: counsellors.length });
    }
  } catch (err: any) {
    console.warn("[counsellors GET] DB unavailable, serving seed data:", err.message);
  }

  // Graceful seed fallback
  const category = req.nextUrl.searchParams.get("category");
  let counsellors = SEED_COUNSELLORS;
  if (category && category !== "all") {
    counsellors = counsellors.filter((c) => c.categories.includes(category as any));
  }
  return NextResponse.json({ counsellors, isDatabaseConnected: false, count: counsellors.length });
}
