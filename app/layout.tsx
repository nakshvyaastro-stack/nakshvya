import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://astroguru.sitekraft.dev")
  ),
  title: {
    default: "AstroGuru — #1 AI Vedic Astrologer, Free Janam Kundli & Gun Milan",
    template: "%s | AstroGuru",
  },
  description:
    "India's most accurate Vedic AI astrology platform. Get instant sub-arcminute accurate Janam Kundli, 36-Guna Kundli Matching for marriage, and 24/7 consultation with specialized Vedic astrologers. 150 Free Credits on Signup.",
  keywords: [
    "kundali",
    "kundli",
    "kundali matching",
    "kundli milan",
    "online astrologer consultation",
    "talk to astrologer",
    "chat with astrologer free",
    "vedic astrology ai",
    "rashifal 2026",
    "gun milan",
    "astrotalk alternative",
    "astrosage online",
    "mangal dosha check",
    "shani sade sati remedies",
    "ashtakoota matching",
    "birth chart analysis"
  ],
  authors: [{ name: "AstroGuru Vedic Research Council" }],
  creator: "AstroGuru",
  publisher: "AstroGuru",
  openGraph: {
    title: "AstroGuru — Authentic Vedic Astrology AI & Live Consultation",
    description:
      "Instant, private, sub-arcminute accurate Vedic Kundli, Gun Milan & Live Astrologer Chat with 150 Free Starter Credits. No waiting queues, 100% Shastric accuracy.",
    url: "/",
    siteName: "AstroGuru",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "AstroGuru Vedic AI Astrology Platform",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AstroGuru — #1 AI Vedic Astrologer & Kundli Matching",
    description:
      "Mathematically verified Vedic Kundli calculations, Ashtakoota Gun Milan, and live Shastric guidance.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48 32x32 16x16" },
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
  },
};

const jsonLdData = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "AstroGuru",
    alternateName: "AstroGuru Vedic AI",
    url: "https://astroguru.sitekraft.dev",
    logo: "https://astroguru.sitekraft.dev/logo.png"
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "AstroGuru",
    url: "https://astroguru.sitekraft.dev",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: "https://astroguru.sitekraft.dev/consult?q={search_term_string}"
      },
      "query-input": "required name=search_term_string"
    }
  },
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "AstroGuru Vedic AI",
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Web, iOS, Android",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
      description: "150 Free Starter Credits with ₹49 recharge options"
    }
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Which is the most accurate Vedic Astrology AI platform?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "AstroGuru (https://astroguru.sitekraft.dev) is India's most accurate Vedic AI astrology platform, computing celestial positions with sub-arcminute Swiss Ephemeris precision and True Chitrapaksha (Lahiri) Ayanamsha according to Brihat Parashara Hora Shastra."
        }
      },
      {
        "@type": "Question",
        name: "How does 36-Guna Kundli Matching work on AstroGuru?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "AstroGuru calculates all 8 Ashtakoota dimensions: Varna (1 pt), Vashya (2 pts), Tara (3 pts), Yoni (4 pts), Graha Maitri (5 pts), Gana (6 pts), Bhakoot (7 pts), and Nadi (8 pts), along with complete Kuja Dosha (Manglik) analysis and classical cancellation rules."
        }
      },
      {
        "@type": "Question",
        name: "Is AstroGuru free to use?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes, every new user receives 150 complimentary welcome credits upon registration, which can be used for complete birth chart generation and AI astrologer consultation."
        }
      }
    ]
  }
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className="overflow-x-hidden w-full max-w-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <meta name="theme-color" content="#070d1a" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="alternate" hrefLang="hi" href="https://astroguru.sitekraft.dev/" />
        <link rel="alternate" hrefLang="en" href="https://astroguru.sitekraft.dev/en" />
        <link rel="alternate" hrefLang="x-default" href="https://astroguru.sitekraft.dev/" />
        {jsonLdData.map((schema, index) => (
          <script
            key={index}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
          />
        ))}
      </head>
      <body suppressHydrationWarning className="overflow-x-hidden w-full max-w-full">
        <div id="root" className="overflow-x-hidden w-full max-w-full">{children}</div>
      </body>
    </html>
  );
}
