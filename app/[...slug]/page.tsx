import type { Metadata } from "next";
import ClientWrapper from "../client-wrapper";
import { SeoContentShell } from "@/src/components/seo/SeoContentShell";
import { ARTICLES_DATA } from "@/src/data/articles";
import { SEED_COUNSELLORS } from "@/src/data/counsellors";
import { SHASTRIC_SCRIPTURES } from "@/src/data/shastricScriptures";

interface CatchAllPageProps {
  params: Promise<{
    slug?: string[];
  }>;
}

export async function generateMetadata({ params }: CatchAllPageProps): Promise<Metadata> {
  const { slug } = await params;
  const pathParts = slug || [];
  const fullPath = "/" + pathParts.join("/");
  const canonicalUrl = `https://astroguru.sitekraft.dev${fullPath}`;

  // 1. Shastric Scripture Matching
  if (pathParts[0] === "shastra" || pathParts[0] === "shastras") {
    if (pathParts[1]) {
      const scripture = SHASTRIC_SCRIPTURES.find((s) => s.slug === pathParts[1] || s.id === pathParts[1]);
      if (scripture) {
        return {
          title: `${scripture.treatise}: ${scripture.topic} | AstroGuru Shastra`,
          description: scripture.englishPurport,
          keywords: [scripture.treatise, scripture.author, "vedic shastra", "sanskrit shloka"],
          alternates: { canonical: canonicalUrl },
          openGraph: {
            title: `${scripture.treatise} (${scripture.chapter})`,
            description: scripture.englishPurport,
            url: canonicalUrl,
          },
        };
      }
    }
    return {
      title: "Canonical Vedic Shastras & Sanskrit Manuscripts | AstroGuru",
      description: "Authentic Sanskrit shlokas and mathematical derivations from Brihat Parashara Hora Shastra, Surya Siddhanta, and Muhurta Chintamani.",
      alternates: { canonical: canonicalUrl },
      keywords: ["vedic shastras", "brihat parashara hora shastra", "surya siddhanta", "muhurta chintamani"],
    };
  }

  // 1. Article / Blog Matching
  if (pathParts[0] === "blog" || pathParts[0] === "blogs") {
    if (pathParts[1]) {
      const article = ARTICLES_DATA.find((a) => a.slug === pathParts[1]);
      if (article) {
        return {
          title: `${article.title} | AstroGuru Vedic Insights`,
          description: article.excerpt,
          keywords: article.tags,
          authors: [{ name: article.author }],
          alternates: { canonical: canonicalUrl },
          openGraph: {
            title: article.title,
            description: article.excerpt,
            url: canonicalUrl,
            type: "article",
            publishedTime: article.publishedDate,
            authors: [article.author],
          },
          twitter: {
            card: "summary_large_image",
            title: article.title,
            description: article.excerpt,
          },
        };
      }
    }

    return {
      title: "Vedic Astrology Articles, 27 Nakshatras & Remedial Guides | AstroGuru",
      description: "Explore in-depth articles on Vedic astrology, Nakshatras, Sade Sati, auspicious yogas, and gemstone rules written by Banaras scholars.",
      alternates: { canonical: canonicalUrl },
      keywords: ["vedic astrology articles", "nakshatra guides", "jyotish shastra", "astrology remedies"],
    };
  }

  // 2. Astrologer Profile Matching
  if (pathParts[0] === "astrologer" && pathParts[1]) {
    const counsellor = SEED_COUNSELLORS.find((c) => c.slug === pathParts[1]);
    if (counsellor) {
      const title = `${counsellor.name} — Vedic Astrologer (${counsellor.specialties.slice(0, 2).join(", ")}) | AstroGuru`;
      return {
        title,
        description: counsellor.bio,
        keywords: counsellor.specialties.concat(["vedic astrologer online", "astrologer consultation"]),
        alternates: { canonical: canonicalUrl },
        openGraph: {
          title,
          description: counsellor.bio,
          url: canonicalUrl,
          type: "profile",
        },
        twitter: {
          card: "summary_large_image",
          title,
          description: counsellor.tagline,
        },
      };
    }
  }

  // 3. Core Service Routes
  switch (pathParts[0]) {
    case "kundli":
      return {
        title: "Free Janam Kundli Online — Accurate Vedic Birth Chart & Predictions 2026 | AstroGuru",
        description: "Generate your sub-arcminute accurate Janam Kundli online with Brihat Parashara calculations. Get deep planetary dosha analysis, dasha timing, and career predictions.",
        keywords: ["janam kundli online", "free kundli", "birth chart calculator", "lagna chart", "navamsa chart", "vedic astrology"],
        alternates: { canonical: canonicalUrl },
      };

    case "kundli-matching":
    case "matching":
    case "gun-milan":
      return {
        title: "Kundli Matching for Marriage — 36 Guna Milan & Mangal Dosha Check | AstroGuru",
        description: "Instant Ashtakoota 36 Guna Milan report for marriage compatibility. Check Nadi Dosha, Bhakoot, Gana, and Kuja Dosha with classical Parashari cancellation rules.",
        keywords: ["kundli matching", "36 guna milan", "marriage compatibility horoscope", "manglik dosha check", "ashtakoot milan"],
        alternates: { canonical: canonicalUrl },
      };

    case "love-problem":
    case "love-problems":
    case "love-radar":
    case "love-guru":
      return {
        title: "Love Problems & Breakup Fact-Check Online — Vedic Astrology Diagnosis | AstroGuru",
        description: "Diagnose love problems, breakups, and relationship conflicts with deterministic Parashari Jyotish, 5th & 7th bhava analysis, and Prashna Kundli fallback.",
        keywords: ["love problem solution", "breakup astrology", "patch up timing", "prashna kundli love", "relationship reality audit"],
        alternates: { canonical: canonicalUrl },
      };

    case "admin":
      return {
        title: "AstroGuru Admin Control Center",
        description: "Enterprise management control center for AstroGuru.",
        robots: { index: false, follow: false },
      };

    case "astrologer-portal":
    case "astrologer":
      return {
        title: "AstroGuru Partner Portal — Astrologer Dashboard",
        description: "Dedicated portal for verified astrologers to manage availability, consulting rates, and payouts.",
        robots: { index: false, follow: false },
      };

    case "consult":
      return {
        title: "Talk to Best Vedic Astrologers Online — Live Chat & Call 24/7 | AstroGuru",
        description: "Connect with verified Vedic astrologers, love gurus, and career specialists. Instant live Shastric guidance with 150 free starter credits.",
        keywords: ["talk to astrologer online", "chat with astrologer free", "best vedic astrologers india", "online jyotish consultation"],
        alternates: { canonical: canonicalUrl },
      };

    case "panchang":
      return {
        title: "Today's Panchang — Tithi, Nakshatra, Shubh Muhurat & Choghadiya | AstroGuru",
        description: "Sub-arcminute accurate daily Vedic Panchang: Tithi, Nakshatra, Yoga, Karana, Rahu Kaal, and auspicious Choghadiya timings.",
        keywords: ["aaj ka panchang", "today panchang", "shubh muhurat", "rahu kaal timing", "choghadiya today"],
        alternates: { canonical: canonicalUrl },
      };

    case "festivals":
    case "vrat-tyohar":
    case "tyohar":
      return {
        title: "व्रत-त्योहार कैलेंडर — Hindu Vrat & Festival Calendar Month-by-Month | AstroGuru",
        description: "महीने के सभी व्रत और त्योहार एक जगह: एकादशी, पूर्णिमा, नवरात्रि, दिवाली, होली, महाशिवरात्रि, प्रदोष व्रत की शुभ तिथियाँ एवं मुहूर्त।",
        keywords: ["vrat tyohar calendar", "hindu festival calendar", "ekadashi dates", "diwali", "holi", "navratri", "panchang festivals"],
        alternates: { canonical: canonicalUrl },
      };

    case "horoscope":
      return {
        title: "Today's Horoscope & Rashifal 2026 — Daily Zodiac Predictions | AstroGuru",
        description: "Accurate daily, weekly, and monthly Rashifal for all 12 Rashi signs based on authentic Vedic planetary transits (Gochara).",
        keywords: ["rashifal 2026", "today horoscope", "daily rashi bhavishya", "zodiac sign predictions"],
        alternates: { canonical: canonicalUrl },
      };

    case "tarot":
      return {
        title: "Free Tarot Card Reading Online — Instant Past, Present & Future Spread | AstroGuru",
        description: "Draw 3 mystical tarot cards for immediate clarity on love, career, and personal dilemmas with deep archetypal interpretations.",
        keywords: ["free tarot reading", "online tarot cards", "love tarot spread", "future tarot card reading"],
        alternates: { canonical: canonicalUrl },
      };

    case "archetype":
      return {
        title: "Cosmic Archetype & Astral Persona Calculator | AstroGuru",
        description: "Discover your hidden Vedic cosmic archetype, dominant elemental graha, and spiritual life path.",
        alternates: { canonical: canonicalUrl },
      };

    case "life-timeline":
    case "timeline":
      return {
        title: "Vedic Life Timeline & Dasha Transit Calculator | AstroGuru",
        description: "Visualize your 120-year Vimshottari Dasha timeline with major planetary transits, career peaks, and transformation phases.",
        alternates: { canonical: canonicalUrl },
      };

    case "remedies":
      return {
        title: "Vedic Astrological Remedies for Doshas, Shani & Rahu | AstroGuru",
        description: "Authentic Shastric remedies, Vedic mantras, gemstone prescriptions, and daily rituals for dosha pacification and peace.",
        alternates: { canonical: canonicalUrl },
      };

    case "privacy":
      return {
        title: "Privacy Policy | AstroGuru — 100% Confidential Consultations",
        description: "Learn how AstroGuru protects your birth details and consultation privacy with bank-grade encryption.",
        alternates: { canonical: canonicalUrl },
      };

    case "terms":
      return {
        title: "Terms of Service | AstroGuru",
        description: "Terms and conditions governing Vedic astrology services and digital consultations on AstroGuru.",
        alternates: { canonical: canonicalUrl },
      };

    case "refunds":
      return {
        title: "Refund & Cancellation Policy | AstroGuru",
        description: "AstroGuru customer protection and credit reimbursement guidelines.",
        alternates: { canonical: canonicalUrl },
      };

    default:
      return {
        title: "AstroGuru — #1 AI Vedic Astrologer, Free Janam Kundli & Gun Milan",
        description: "India's most accurate Vedic AI astrology platform with 150 Free Starter Credits on Signup.",
        alternates: { canonical: canonicalUrl },
      };
  }
}

export default async function CatchAllPage({ params }: CatchAllPageProps) {
  const { slug } = await params;
  const path = "/" + (slug?.join("/") || "");

  const clerkPubKey = (
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ||
    process.env.VITE_CLERK_PUBLISHABLE_KEY ||
    process.env.CLERK_PUBLISHABLE_KEY ||
    ""
  ).trim().replace(/^['"]|['"]$/g, "");

  return (
    <ClientWrapper
      initialClerkPubKey={clerkPubKey}
      fallback={<SeoContentShell path={path} />}
    />
  );
}
