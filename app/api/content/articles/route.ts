import { NextRequest, NextResponse } from "next/server";
import mongoose, { Schema, Document, Model } from "mongoose";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { ARTICLES_DATA } from "@/src/data/articles";

/**
 * GET /api/content/articles?slug=purva-phalguni-nakshatra-guide
 * Vedic knowledge-hub articles backed by MongoDB (add/edit without redeploying).
 * Seed data auto-populates an empty collection; DB-down falls back to bundled seed.
 */

interface IArticleDoc extends Document {
  slug: string;
  doc: Record<string, any>;
}

const ArticleSchema = new Schema<IArticleDoc>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    doc: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true, strict: false }
);

const ArticleModel: Model<IArticleDoc> =
  (mongoose.models.ContentArticle as Model<IArticleDoc>) ||
  mongoose.model<IArticleDoc>("ContentArticle", ArticleSchema);

async function seedIfEmpty() {
  const count = await ArticleModel.estimatedDocumentCount();
  if (count === 0) {
    await ArticleModel.insertMany(
      ARTICLES_DATA.map((a) => ({ slug: a.slug, doc: a })),
      { ordered: false }
    );
  }
}

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug");

  try {
    await dbConnect();
    if (isDbConnected()) {
      await seedIfEmpty();

      if (slug) {
        const found = await ArticleModel.findOne({ slug }).lean();
        return NextResponse.json({
          article: found?.doc ?? ARTICLES_DATA.find((a) => a.slug === slug) ?? null,
          isDatabaseConnected: true,
        });
      }

      const docs = await ArticleModel.find({}).limit(100).lean();
      const articles = docs.map((d: any) => ({ ...d.doc, slug: d.slug })).filter(Boolean);
      return NextResponse.json({ articles, isDatabaseConnected: true, count: articles.length });
    }
  } catch (err: any) {
    console.warn("[content/articles GET] DB unavailable, serving seed data:", err.message);
  }

  // Graceful seed fallback
  if (slug) {
    return NextResponse.json({
      article: ARTICLES_DATA.find((a) => a.slug === slug) ?? null,
      isDatabaseConnected: false,
    });
  }
  return NextResponse.json({
    articles: ARTICLES_DATA,
    isDatabaseConnected: false,
    count: ARTICLES_DATA.length,
  });
}
