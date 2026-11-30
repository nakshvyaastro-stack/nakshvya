import { ARTICLES_DATA } from "@/src/data/articles";
import { SEED_COUNSELLORS } from "@/src/data/counsellors";
import { SHASTRIC_SCRIPTURES } from "@/src/data/shastricScriptures";

interface SeoContentShellProps {
  path: string;
}

export function SeoContentShell({ path }: SeoContentShellProps) {
  const cleanPath = (path || "/").replace(/\/+$/, "") || "/";

  // Check blog article match
  const blogMatch = cleanPath.match(/^\/(?:blog|blogs)\/([^/]+)$/);
  const articleSlug = blogMatch ? decodeURIComponent(blogMatch[1]) : null;
  const currentArticle = articleSlug ? ARTICLES_DATA.find((a) => a.slug === articleSlug) : null;

  // Check astrologer match
  const astrologerMatch = cleanPath.match(/^\/astrologer\/([^/]+)$/);
  const astrologerSlug = astrologerMatch ? decodeURIComponent(astrologerMatch[1]) : null;
  const currentAstrologer = astrologerSlug ? SEED_COUNSELLORS.find((c) => c.slug === astrologerSlug) : null;

  // Check shastra match
  const shastraMatch = cleanPath.match(/^\/(?:shastra|shastras)\/([^/]+)$/);
  const shastraSlug = shastraMatch ? decodeURIComponent(shastraMatch[1]) : null;
  const currentScripture = (shastraSlug ? SHASTRIC_SCRIPTURES.find((s) => s.slug === shastraSlug || s.id === shastraSlug) : null) ?? null;

  return (
    <div className="min-h-screen bg-[#070d1a] text-slate-100 font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Top crawlable navigation header */}
      <header className="border-b border-amber-500/20 bg-[#070d1a]/95 backdrop-blur px-4 py-3 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <a href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <span className="text-xl">✨</span>
            </div>
            <div>
              <span className="text-lg font-bold tracking-wider uppercase font-serif text-amber-200">Nakshvya</span>
              <span className="text-[10px] block text-amber-400/80 tracking-widest uppercase">Vedic Jyotish AI</span>
            </div>
          </a>

          <nav className="flex items-center gap-4 text-xs font-medium text-slate-300 flex-wrap">
            <a href="/kundli" className="hover:text-amber-400 transition-colors">Free Kundli</a>
            <a href="/kundli-matching" className="hover:text-amber-400 transition-colors">36-Guna Milan</a>
            <a href="/consult" className="hover:text-amber-400 transition-colors">Talk to Astrologer</a>
            <a href="/panchang" className="hover:text-amber-400 transition-colors">Aaj Ka Panchang</a>
            <a href="/horoscope" className="hover:text-amber-400 transition-colors">Rashifal 2026</a>
            <a href="/tarot" className="hover:text-amber-400 transition-colors">Tarot Reading</a>
            <a href="/remedies" className="hover:text-amber-400 transition-colors">Vedic Remedies</a>
            <a href="/blogs" className="hover:text-amber-400 transition-colors">Astrology Guides</a>
            <a href="/shastra" className="hover:text-amber-400 transition-colors">Vedic Shastras</a>
          </nav>

          <div className="hidden sm:flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 font-medium">
              🎁 150 Free Starter Credits
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Areas based on Path */}
      <main className="max-w-5xl mx-auto px-4 py-10">
        {/* Render specific route shell */}
        {cleanPath === "/" && <HomeShell />}
        {(cleanPath === "/kundli" || cleanPath.startsWith("/kundli?")) && <KundliShell />}
        {(cleanPath === "/kundli-matching" || cleanPath === "/matching" || cleanPath === "/gun-milan") && <KundliMatchingShell />}
        {(cleanPath === "/consult" || cleanPath.startsWith("/consult?")) && <ConsultShell />}
        {cleanPath === "/panchang" && <PanchangShell />}
        {cleanPath === "/horoscope" && <HoroscopeShell />}
        {cleanPath === "/tarot" && <TarotShell />}
        {cleanPath === "/archetype" && <ArchetypeShell />}
        {(cleanPath === "/life-timeline" || cleanPath === "/timeline") && <LifeTimelineShell />}
        {cleanPath === "/remedies" && <RemediesShell />}
        {(cleanPath === "/blogs" || cleanPath === "/blog") && !currentArticle && <BlogHubShell />}
        {currentArticle && <ArticleDetailShell article={currentArticle} />}
        {currentAstrologer && <AstrologerDetailShell counsellor={currentAstrologer} />}
        {(cleanPath === "/shastra" || cleanPath === "/shastras" || currentScripture) && (
          <ShastraHubShell currentScripture={currentScripture} />
        )}
        {(cleanPath === "/privacy" || cleanPath === "/terms" || cleanPath === "/refunds") && <LegalShell path={cleanPath} />}
      </main>

      {/* Crawlable Footer with Internal Links */}
      <footer className="border-t border-slate-800 bg-[#040810] py-12 px-4 mt-16 text-slate-400 text-xs">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">✨</span>
              <span className="text-base font-bold text-amber-300 font-serif">Nakshvya</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              India&apos;s authoritative Vedic Jyotish &amp; AI Astrology platform. Real-time Swiss Ephemeris calculations, 
              canonical Brihat Parashara Hora Shastra rules, and 24/7 verified astrologer consultations.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-200 mb-3 uppercase tracking-wider">Free Calculators</h4>
            <ul className="space-y-2">
              <li><a href="/kundli" className="hover:text-amber-400">Online Janam Kundli</a></li>
              <li><a href="/kundli-matching" className="hover:text-amber-400">36-Guna Kundli Milan</a></li>
              <li><a href="/panchang" className="hover:text-amber-400">Daily Vedic Panchang</a></li>
              <li><a href="/horoscope" className="hover:text-amber-400">Rashifal 2026</a></li>
              <li><a href="/tarot" className="hover:text-amber-400">Free Tarot Card Reading</a></li>
              <li><a href="/life-timeline" className="hover:text-amber-400">Vimshottari Dasha Timeline</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-200 mb-3 uppercase tracking-wider">Astrology Guides</h4>
            <ul className="space-y-2">
              {ARTICLES_DATA.slice(0, 6).map((art) => (
                <li key={art.slug}>
                  <a href={`/blog/${art.slug}`} className="hover:text-amber-400 truncate block">
                    {art.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-200 mb-3 uppercase tracking-wider">Trust &amp; Legal</h4>
            <ul className="space-y-2">
              <li><a href="/consult" className="hover:text-amber-400">Verified Astrologers</a></li>
              <li><a href="/remedies" className="hover:text-amber-400">Shastric Remedies &amp; Mantras</a></li>
              <li><a href="/privacy" className="hover:text-amber-400">Privacy Policy (100% Confidential)</a></li>
              <li><a href="/terms" className="hover:text-amber-400">Terms of Service</a></li>
              <li><a href="/refunds" className="hover:text-amber-400">Refund &amp; Cancellation Policy</a></li>
            </ul>
          </div>
        </div>

        <div className="max-w-6xl mx-auto border-t border-slate-900 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-slate-500">
          <p>© 2026 Nakshvya. All rights reserved. Sub-arcminute precision Vedic Jyotish calculations.</p>
          <p>Canonical Lahiri (Chitrapaksha) Ayanamsha.</p>
        </div>
      </footer>
    </div>
  );
}

// ----------------------------------------------------------------------------
// 1. Home / Landing Shell
// ----------------------------------------------------------------------------
function HomeShell() {
  return (
    <article className="space-y-12">
      <section className="text-center space-y-4 pt-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
          ⭐ Sub-Arcminute Swiss Ephemeris Precision • 150 Free Starter Credits
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white font-serif leading-tight">
          #1 AI Vedic Astrologer, Free Janam Kundli &amp; 36-Guna Matching
        </h1>
        <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-300 leading-relaxed">
          Welcome to Nakshvya — India&apos;s premier platform blending canonical Vedic Jyotish with cutting-edge AI.
          Get instant, sub-arcminute accurate birth charts, 36-Guna marriage compatibility, and 24/7 Shastric guidance.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2 flex-wrap">
          <a
            href="/kundli"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 hover:brightness-110"
          >
            Generate Free Janam Kundli
          </a>
          <a
            href="/kundli-matching"
            className="px-6 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-200 font-semibold text-sm hover:border-amber-500/40"
          >
            36-Guna Kundli Matching
          </a>
          <a
            href="/consult"
            className="px-6 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-200 font-semibold text-sm hover:border-amber-500/40"
          >
            Chat with Live Astrologer
          </a>
        </div>
      </section>

      {/* Core Services Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-amber-500/30">
          <div className="text-2xl mb-3">📜</div>
          <h2 className="text-xl font-bold text-amber-200 mb-2 font-serif">Free Janam Kundli Online</h2>
          <p className="text-slate-400 text-sm leading-relaxed mb-4">
            Compute your exact Lagna (Ascendant), Moon sign, Nakshatra Pada, Navamsa (D9), and 120-year Vimshottari Mahadasha timeline with mathematical precision.
          </p>
          <a href="/kundli" className="text-amber-400 text-xs font-semibold hover:underline">
            Create Birth Chart →
          </a>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-amber-500/30">
          <div className="text-2xl mb-3">💍</div>
          <h2 className="text-xl font-bold text-amber-200 mb-2 font-serif">36-Guna Kundli Matching</h2>
          <p className="text-slate-400 text-sm leading-relaxed mb-4">
            Detailed Ashtakoota marriage compatibility evaluating Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot, and Nadi with full Manglik dosha exceptions.
          </p>
          <a href="/kundli-matching" className="text-amber-400 text-xs font-semibold hover:underline">
            Check Marriage Compatibility →
          </a>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-amber-500/30">
          <div className="text-2xl mb-3">🔮</div>
          <h2 className="text-xl font-bold text-amber-200 mb-2 font-serif">Live Vedic Astrologer Chat</h2>
          <p className="text-slate-400 text-sm leading-relaxed mb-4">
            Consult specialized astrologers in Love, Marriage, Career, Finance, and Remedies. Instant replies, voice call support, and 150 free starter credits.
          </p>
          <a href="/consult" className="text-amber-400 text-xs font-semibold hover:underline">
            Consult Astrologer Now →
          </a>
        </div>
      </section>

      {/* Astrologers Section */}
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-white font-serif">Top Vedic Astrologers Available Now</h2>
            <p className="text-slate-400 text-sm">Verified scholars with 15+ years of canonical Shastric consultation experience.</p>
          </div>
          <a href="/consult" className="text-amber-400 text-xs font-semibold hover:underline">View All Astrologers →</a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {SEED_COUNSELLORS.slice(0, 4).map((c) => (
            <div key={c.slug} className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">⭐</span>
                  <span className="font-bold text-slate-100">{c.name}</span>
                </div>
                <p className="text-amber-400/90 text-xs font-medium mb-1">{c.specialties.slice(0, 2).join(" • ")}</p>
                <p className="text-slate-400 text-xs line-clamp-2">{c.tagline}</p>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-300 font-semibold">
                  {c.pricePerMin === 0 ? "FREE" : `₹${c.pricePerMin}/min`}
                </span>
                <a href={`/astrologer/${c.slug}`} className="text-amber-400 hover:underline font-medium">
                  Profile &amp; Chat →
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent High-Authority Guides */}
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-white font-serif">Vedic Astrology Research &amp; Guides</h2>
            <p className="text-slate-400 text-sm">In-depth shastric articles on Nakshatras, Doshas, Yogas, and Gemstones.</p>
          </div>
          <a href="/blogs" className="text-amber-400 text-xs font-semibold hover:underline">View Knowledge Hub →</a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ARTICLES_DATA.slice(0, 4).map((art) => (
            <a
              key={art.slug}
              href={`/blog/${art.slug}`}
              className="p-5 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-amber-500/40 transition-colors block"
            >
              <div className="flex items-center gap-2 text-[11px] text-amber-400 mb-1 font-semibold uppercase tracking-wider">
                <span>{art.categoryLabel}</span>
                <span>•</span>
                <span>{art.readTime}</span>
              </div>
              <h3 className="text-base font-bold text-slate-100 mb-2 font-serif group-hover:text-amber-300">
                {art.title}
              </h3>
              <p className="text-slate-400 text-xs leading-relaxed line-clamp-2">{art.excerpt}</p>
            </a>
          ))}
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-4">
        <h2 className="text-2xl font-bold text-white font-serif">Frequently Asked Questions</h2>
        <div className="space-y-4 text-sm text-slate-300">
          <div>
            <h3 className="font-bold text-amber-200">How accurate is Nakshvya compared to human astrologers?</h3>
            <p className="text-slate-400 text-xs mt-1 leading-relaxed">
              Nakshvya calculates planetary coordinates with sub-arcminute Swiss Ephemeris accuracy based on True Lahiri (Chitrapaksha) Ayanamsha. 
              Our predictive algorithms synthesize canonical Brihat Parashara Hora Shastra rules, ensuring unbiased, mathematically verified predictions.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-amber-200">How do 150 Free Welcome Credits work?</h3>
            <p className="text-slate-400 text-xs mt-1 leading-relaxed">
              Every new user gets 150 free credits upon sign-up. These can be used immediately for complete birth chart generation, 
              Kundli matching reports, and live AI astrologer consultations without any credit card requirement.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-amber-200">How does Kundli Matching (Gun Milan) work for marriage?</h3>
            <p className="text-slate-400 text-xs mt-1 leading-relaxed">
              We compute the complete Ashtakoota 36-point matrix (Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot, and Nadi). 
              A score of 18 or above is considered acceptable. We also automatically evaluate Mangal Dosha and classical Parashari cancellation rules.
            </p>
          </div>
        </div>
      </section>
    </article>
  );
}

// ----------------------------------------------------------------------------
// 2. Kundli Shell
// ----------------------------------------------------------------------------
function KundliShell() {
  return (
    <article className="space-y-8">
      <header className="space-y-3">
        <div className="text-xs text-amber-400 font-medium">
          <a href="/" className="hover:underline">Home</a> &gt; <span>Free Janam Kundli Online</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold font-serif text-white">
          Free Janam Kundli Online — Accurate Vedic Birth Chart &amp; Predictions 2026
        </h1>
        <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
          Generate your complete Vedic Janam Kundli (Birth Chart) online with sub-arcminute planetary precision. 
          Uncover your Lagna (Ascendant), Moon Sign (Rashi), Nakshatra Pada, Navamsa (D9) Chart, and 120-year Vimshottari Mahadasha timeline.
        </p>
      </header>

      {/* Interactive Tool Teaser */}
      <section className="p-6 rounded-2xl bg-slate-900/80 border border-amber-500/30 shadow-xl space-y-4">
        <h2 className="text-lg font-bold text-amber-300 font-serif">Enter Birth Details to Generate Free Kundli</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
            <span className="text-slate-400 block mb-1">Full Name</span>
            <span className="text-slate-200 font-semibold">Enter your name</span>
          </div>
          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
            <span className="text-slate-400 block mb-1">Date of Birth</span>
            <span className="text-slate-200 font-semibold">DD / MM / YYYY</span>
          </div>
          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
            <span className="text-slate-400 block mb-1">Time of Birth</span>
            <span className="text-slate-200 font-semibold">HH : MM (AM / PM)</span>
          </div>
          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
            <span className="text-slate-400 block mb-1">Birth City / Location</span>
            <span className="text-slate-200 font-semibold">City, State, Country</span>
          </div>
        </div>
        <div className="pt-2">
          <a
            href="/kundli"
            className="inline-block px-6 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold rounded-xl text-xs hover:brightness-110"
          >
            Calculate Free Janam Kundli Now
          </a>
        </div>
      </section>

      {/* Educational Article on Kundli */}
      <section className="space-y-4 text-sm text-slate-300 leading-relaxed">
        <h2 className="text-2xl font-bold text-white font-serif">What is a Janam Kundli (Birth Chart)?</h2>
        <p>
          In Vedic Astrology (Jyotish Shastra), a <strong>Janam Kundli</strong> is an astronomical snapshot of the celestial heavens at the precise second and location of your birth. 
          Divided into 12 houses (Bhavas), 12 zodiac signs (Rashis), and 27 lunar mansions (Nakshatras), the birth chart maps the karmic blueprint of an individual&apos;s life journey.
        </p>

        <h3 className="text-xl font-bold text-amber-200 font-serif mt-6">The 12 Bhavas (Houses) in Your Birth Chart</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs mt-3">
          <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
            <strong>1st House (Tanu Bhava):</strong> Physical body, self, personality, vitality, and Lagna.
          </div>
          <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
            <strong>2nd House (Dhana Bhava):</strong> Accumulated wealth, family heritage, speech, and food.
          </div>
          <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
            <strong>4th House (Sukha Bhava):</strong> Mother, emotional happiness, real estate, vehicles, and mind.
          </div>
          <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
            <strong>7th House (Kalatra Bhava):</strong> Spouse, marriage, partnerships, and public dealings.
          </div>
          <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
            <strong>10th House (Karma Bhava):</strong> Career, professional status, public authority, and fame.
          </div>
          <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
            <strong>11th House (Labha Bhava):</strong> Financial gains, ambitions, elder siblings, and networking.
          </div>
        </div>

        <h3 className="text-xl font-bold text-amber-200 font-serif mt-6">Key Predictions Included in Nakshvya Janam Kundli</h3>
        <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-300">
          <li><strong>Planetary Positions &amp; Dignity:</strong> Exaltation (Uccha), Debilitation (Neecha), Combustion (Asta), and Retrograde (Vakri) status.</li>
          <li><strong>Vimshottari Dasha Hierarchy:</strong> 120-year cycle breaking down Mahadasha, Antardasha, and Pratyantardasha timings.</li>
          <li><strong>Dosha Analysis:</strong> Complete verification for Mangal Dosha (Manglik), Kaal Sarp Dosha, and Shani Sade Sati.</li>
          <li><strong>Navamsa (D9) Chart:</strong> Essential divisional chart for marriage, spouse characteristics, and post-30 karmic destiny.</li>
        </ul>
      </section>

      {/* Kundli FAQs */}
      <section className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3">
        <h2 className="text-xl font-bold text-white font-serif">Frequently Asked Questions about Kundli</h2>
        <div className="space-y-3 text-xs text-slate-300">
          <div>
            <h3 className="font-bold text-amber-300">Why is accurate birth time necessary for Kundli generation?</h3>
            <p className="text-slate-400 mt-0.5">
              The Lagna (Ascendant) changes approximately every 2 hours. An error of even 4 to 5 minutes can alter the exact degree of the Lagna or shift the Navamsa (D9) ascendant entirely.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-amber-300">Which Ayanamsha does Nakshvya use?</h3>
            <p className="text-slate-400 mt-0.5">
              Nakshvya employs the Chitrapaksha (Lahiri) Ayanamsha, the official standard recognized by the Government of India and the majority of traditional Vedic Jyotish scholars.
            </p>
          </div>
        </div>
      </section>
    </article>
  );
}

// ----------------------------------------------------------------------------
// 3. Kundli Matching Shell
// ----------------------------------------------------------------------------
function KundliMatchingShell() {
  return (
    <article className="space-y-8">
      <header className="space-y-3">
        <div className="text-xs text-amber-400 font-medium">
          <a href="/" className="hover:underline">Home</a> &gt; <span>Kundli Matching (Gun Milan)</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold font-serif text-white">
          Kundli Matching for Marriage — 36 Guna Milan &amp; Manglik Dosha Analysis
        </h1>
        <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
          Perform authentic Vedic Kundli Matching (Horoscope Matching for Marriage) online. Get an instantaneous 36-Guna Ashtakoota Milan score, 
          detailed Manglik Dosha assessment, Nadi Dosha cancellation verification, and comprehensive relationship longevity predictions.
        </p>
      </header>

      {/* Ashtakoota Matrix Table */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-white font-serif">The 8 Dimensions of Ashtakoota Milan (36 Gunas)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse border border-slate-800 bg-slate-900/60 rounded-xl overflow-hidden">
            <thead className="bg-slate-800 text-amber-300 font-semibold">
              <tr>
                <th className="p-3 border border-slate-700">Koota</th>
                <th className="p-3 border border-slate-700">Max Points</th>
                <th className="p-3 border border-slate-700">Significance &amp; Aspect of Life Evaluated</th>
              </tr>
            </thead>
            <tbody className="text-slate-300 divide-y divide-slate-800">
              <tr>
                <td className="p-3 font-semibold text-slate-100">1. Varna</td>
                <td className="p-3 font-bold text-amber-400">1 Point</td>
                <td className="p-3">Spiritual ego, mental compatibility, and intrinsic work culture.</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-slate-100">2. Vashya</td>
                <td className="p-3 font-bold text-amber-400">2 Points</td>
                <td className="p-3">Mutual magnetic attraction, psychological control, and dominance balance.</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-slate-100">3. Tara</td>
                <td className="p-3 font-bold text-amber-400">3 Points</td>
                <td className="p-3">Destiny harmony, health, longevity, and auspicious karmic support.</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-slate-100">4. Yoni</td>
                <td className="p-3 font-bold text-amber-400">4 Points</td>
                <td className="p-3">Physical intimacy, sexual compatibility, and biological instincts.</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-slate-100">5. Graha Maitri</td>
                <td className="p-3 font-bold text-amber-400">5 Points</td>
                <td className="p-3">Friendship between Moon sign lords, intellectual rapport, and daily communication.</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-slate-100">6. Gana</td>
                <td className="p-3 font-bold text-amber-400">6 Points</td>
                <td className="p-3">Temperament (Deva, Manushya, Rakshasa) and social adjustment.</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-slate-100">7. Bhakoot</td>
                <td className="p-3 font-bold text-amber-400">7 Points</td>
                <td className="p-3">Emotional resonance, prosperity, financial alignment, and mutual family growth.</td>
              </tr>
              <tr>
                <td className="p-3 font-semibold text-slate-100">8. Nadi</td>
                <td className="p-3 font-bold text-amber-400">8 Points</td>
                <td className="p-3">Genetic compatibility, physiological vitality, and healthy offspring.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Guna Score Benchmarks */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="p-4 rounded-xl bg-slate-900 border border-red-500/30">
          <h3 className="font-bold text-red-400 text-sm mb-1">Below 18 Points</h3>
          <p className="text-slate-400">Not recommended by classical rules. High likelihood of domestic friction unless remediated.</p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-amber-500/30">
          <h3 className="font-bold text-amber-400 text-sm mb-1">18 to 24 Points</h3>
          <p className="text-slate-400">Average to Good match. Acceptable for marriage when planetary lords share friendly relations.</p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-emerald-500/30">
          <h3 className="font-bold text-emerald-400 text-sm mb-1">25 to 36 Points</h3>
          <p className="text-slate-400">Excellent match (Uttam Milan). High mutual understanding, enduring happiness, and prosperity.</p>
        </div>
      </section>

      {/* Manglik Dosha Rules */}
      <section className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3 text-sm text-slate-300">
        <h2 className="text-xl font-bold text-white font-serif">Mangal Dosha (Manglik) &amp; Cancellation Rules</h2>
        <p className="text-xs leading-relaxed text-slate-400">
          Mars placed in the 1st, 2nd, 4th, 7th, 8th, or 12th house from the Lagna, Moon, or Venus generates Mangal Dosha. 
          However, our engine checks all 16 canonical Parashari cancellation exceptions, ensuring you are never unnecessarily frightened by false doshas.
        </p>
      </section>
    </article>
  );
}

// ----------------------------------------------------------------------------
// 4. Consult Astrologers Shell
// ----------------------------------------------------------------------------
function ConsultShell() {
  return (
    <article className="space-y-8">
      <header className="space-y-3">
        <div className="text-xs text-amber-400 font-medium">
          <a href="/" className="hover:underline">Home</a> &gt; <span>Consult Astrologers</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold font-serif text-white">
          Talk to Top Vedic Astrologers Online — Live Chat &amp; Call Consultation 24/7
        </h1>
        <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
          Connect with India&apos;s most revered Vedic astrologers, Love Gurus, Tarot masters, and KP Jyotish specialists. 
          Get instantaneous clarity on career hurdles, relationship dilemmas, marriage timing, and Shastric remedies. 150 Free Starter Credits on signup.
        </p>
      </header>

      {/* Astrologers Directory */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SEED_COUNSELLORS.map((c) => (
          <div key={c.slug} className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-3 mb-2">
                <div>
                  <h2 className="text-lg font-bold text-white font-serif">{c.name}</h2>
                  <p className="text-amber-400 text-xs font-medium">{c.specialties.join(" • ")}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-semibold">
                    ⭐ {c.rating} ({c.ordersCount.toLocaleString()}+ orders)
                  </span>
                </div>
              </div>
              <p className="text-slate-400 text-xs leading-relaxed my-2">{c.bio}</p>
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <span>📍 {c.hometown}</span>
                <span>•</span>
                <span>🗣️ {c.languages.join(", ")}</span>
                <span>•</span>
                <span>⏳ {c.experienceYears} Years Exp</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
              <div>
                {c.pricePerMin === 0 ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase">FREE</span>
                ) : (
                  <>
                    {c.originalPricePerMin > c.pricePerMin && (
                      <span className="text-xs text-slate-400 line-through mr-1">₹{c.originalPricePerMin}/min</span>
                    )}
                    <span className="text-sm font-bold text-amber-300">₹{c.pricePerMin}/min</span>
                  </>
                )}
              </div>
              <a
                href={`/astrologer/${c.slug}`}
                className="px-4 py-2 bg-amber-500 text-slate-950 font-bold rounded-xl text-xs hover:bg-amber-400 transition-colors"
              >
                Chat / Call Now
              </a>
            </div>
          </div>
        ))}
      </section>
    </article>
  );
}

// ----------------------------------------------------------------------------
// 5. Panchang Shell
// ----------------------------------------------------------------------------
function PanchangShell() {
  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <div className="text-xs text-amber-400 font-medium">
          <a href="/" className="hover:underline">Home</a> &gt; <span>Aaj Ka Panchang</span>
        </div>
        <h1 className="text-3xl font-bold font-serif text-white">
          Today&apos;s Panchang — Tithi, Nakshatra, Shubh Muhurat &amp; Choghadiya 2026
        </h1>
        <p className="text-slate-300 text-sm">
          Sub-arcminute accurate daily Vedic calendar computed using Lahiri Ayanamsha. Uncover today&apos;s Tithi, Nakshatra, Yoga, Karana, Rahu Kaal, and auspicious Choghadiya periods.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
        <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
          <strong className="text-amber-300 block mb-1">1. Tithi (Lunar Day)</strong>
          <p className="text-slate-400">Calculated by the 12-degree angular separation between the Sun and Moon, governing spiritual rituals and fasts.</p>
        </div>
        <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
          <strong className="text-amber-300 block mb-1">2. Vara (Weekday)</strong>
          <p className="text-slate-400">Ruled by the 7 classical planets, determining daily activities, fasting days, and gemstone energization.</p>
        </div>
        <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
          <strong className="text-amber-300 block mb-1">3. Nakshatra (Constellation)</strong>
          <p className="text-slate-400">The 27 lunar mansions dictating mental aura, emotional tone, and auspicious Muhurats.</p>
        </div>
        <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
          <strong className="text-amber-300 block mb-1">4. Yoga (Sun-Moon Sum)</strong>
          <p className="text-slate-400">The 27 yogas formed by adding solar and lunar longitudes, indicating health and fortune.</p>
        </div>
        <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
          <strong className="text-amber-300 block mb-1">5. Karana (Half-Tithi)</strong>
          <p className="text-slate-400">Half of a Tithi (6 degrees separation), guiding practical execution and business transactions.</p>
        </div>
        <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
          <strong className="text-red-300 block mb-1">Rahu Kaal &amp; Inauspicious Hours</strong>
          <p className="text-slate-400">Daily 90-minute period governed by Rahu during which starting new ventures or signing contracts is avoided.</p>
        </div>
      </div>
    </article>
  );
}

// ----------------------------------------------------------------------------
// 6. Horoscope Shell
// ----------------------------------------------------------------------------
function HoroscopeShell() {
  const RASHIS = [
    "Mesha (Aries)", "Vrishabha (Taurus)", "Mithuna (Gemini)", "Karka (Cancer)",
    "Simha (Leo)", "Kanya (Virgo)", "Tula (Libra)", "Vrishchika (Scorpio)",
    "Dhanu (Sagittarius)", "Makara (Capricorn)", "Kumbha (Aquarius)", "Meena (Pisces)"
  ];

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <div className="text-xs text-amber-400 font-medium">
          <a href="/" className="hover:underline">Home</a> &gt; <span>Daily Rashifal 2026</span>
        </div>
        <h1 className="text-3xl font-bold font-serif text-white">
          Today&apos;s Horoscope &amp; Rashifal 2026 — Daily Vedic Zodiac Predictions
        </h1>
        <p className="text-slate-300 text-sm">
          Accurate Vedic horoscope predictions for all 12 Rashis based on planetary transits (Gochara), Moon sign alignments, and Nakshatra influences.
        </p>
      </header>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 text-xs">
        {RASHIS.map((rashi) => (
          <div key={rashi} className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-500/40">
            <h3 className="font-bold text-amber-300 mb-1">{rashi}</h3>
            <p className="text-slate-400 text-[11px]">Love, Career &amp; Health Insights</p>
          </div>
        ))}
      </div>
    </article>
  );
}

// ----------------------------------------------------------------------------
// 7. Tarot Shell
// ----------------------------------------------------------------------------
function TarotShell() {
  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <div className="text-xs text-amber-400 font-medium">
          <a href="/" className="hover:underline">Home</a> &gt; <span>Tarot Reading</span>
        </div>
        <h1 className="text-3xl font-bold font-serif text-white">
          Free Tarot Card Reading Online — Instant 3-Card Spread (Past, Present, Future)
        </h1>
        <p className="text-slate-300 text-sm">
          Gain immediate intuitive clarity on love, relationship dilemmas, career crossroads, and spiritual growth with our 3-Card Tarot spread.
        </p>
      </header>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
          <strong className="text-amber-300 block mb-1">Card 1: Past Foundation</strong>
          <p className="text-slate-400">Uncovers subconscious patterns, karmic debts, and foundational experiences shaping your current situation.</p>
        </div>
        <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
          <strong className="text-amber-300 block mb-1">Card 2: Present Energy</strong>
          <p className="text-slate-400">Reveals dominant energies, immediate obstacles, and hidden opportunities right in front of you.</p>
        </div>
        <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
          <strong className="text-amber-300 block mb-1">Card 3: Future Trajectory</strong>
          <p className="text-slate-400">Illuminates the most probable trajectory if current thought patterns and actions continue.</p>
        </div>
      </div>
    </article>
  );
}

// ----------------------------------------------------------------------------
// 8. Archetype Shell
// ----------------------------------------------------------------------------
function ArchetypeShell() {
  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <div className="text-xs text-amber-400 font-medium">
          <a href="/" className="hover:underline">Home</a> &gt; <span>Cosmic Archetype</span>
        </div>
        <h1 className="text-3xl font-bold font-serif text-white">
          Cosmic Archetype &amp; Astral Persona Calculator | Nakshvya
        </h1>
        <p className="text-slate-300 text-sm">
          Discover your dominant Vedic planetary energy (Surya Sovereign, Chandra Empath, Mangala Warrior, Budha Alchemist, Guru Mentor, Shukra Artist, Shani Ascetic).
        </p>
      </header>
    </article>
  );
}

// ----------------------------------------------------------------------------
// 9. Life Timeline Shell
// ----------------------------------------------------------------------------
function LifeTimelineShell() {
  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <div className="text-xs text-amber-400 font-medium">
          <a href="/" className="hover:underline">Home</a> &gt; <span>Life Timeline</span>
        </div>
        <h1 className="text-3xl font-bold font-serif text-white">
          Vedic Life Timeline &amp; Dasha Prediction Calculator | Nakshvya
        </h1>
        <p className="text-slate-300 text-sm">
          Navigate your 120-year Vimshottari Mahadasha progression, transit cycles, career breakthroughs, and transformative karmic phases.
        </p>
      </header>
    </article>
  );
}

// ----------------------------------------------------------------------------
// 10. Remedies Shell
// ----------------------------------------------------------------------------
function RemediesShell() {
  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <div className="text-xs text-amber-400 font-medium">
          <a href="/" className="hover:underline">Home</a> &gt; <span>Vedic Remedies</span>
        </div>
        <h1 className="text-3xl font-bold font-serif text-white">
          Authentic Vedic Astrological Remedies for Doshas, Shani &amp; Planetary Peace
        </h1>
        <p className="text-slate-300 text-sm">
          Canonical Parashari Upayas: Beej Mantras, Ratna Shastra (Gemstones), Daana (charity rituals), Yantras, and Fasting for planetary pacification.
        </p>
      </header>
    </article>
  );
}

// ----------------------------------------------------------------------------
// 11. Blog Knowledge Hub Shell
// ----------------------------------------------------------------------------
function BlogHubShell() {
  return (
    <article className="space-y-8">
      <header className="space-y-2">
        <div className="text-xs text-amber-400 font-medium">
          <a href="/" className="hover:underline">Home</a> &gt; <span>Astrology Knowledge Hub</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold font-serif text-white">
          Vedic Astrology Articles, 27 Nakshatras &amp; Remedial Guides
        </h1>
        <p className="text-slate-300 text-sm">
          Explore scholarly Jyotish research papers, planetary transit guides, and classical remedies authored by Banaras Vedic scholars.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ARTICLES_DATA.map((art) => (
          <a
            key={art.slug}
            href={`/blog/${art.slug}`}
            className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-amber-500/40 transition-colors block"
          >
            <div className="flex items-center gap-2 text-xs text-amber-400 font-semibold mb-2 uppercase tracking-wider">
              <span>{art.categoryLabel}</span>
              <span>•</span>
              <span>{art.readTime}</span>
            </div>
            <h2 className="text-xl font-bold font-serif text-white mb-2 hover:text-amber-300">
              {art.title}
            </h2>
            <p className="text-slate-400 text-xs leading-relaxed mb-4">{art.excerpt}</p>
            <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-800/80">
              <span>✍️ {art.author}</span>
              <span className="text-amber-400 font-medium">Read Full Guide →</span>
            </div>
          </a>
        ))}
      </div>
    </article>
  );
}

// ----------------------------------------------------------------------------
// 12. Article Detail Shell
// ----------------------------------------------------------------------------
function ArticleDetailShell({ article }: { article: (typeof ARTICLES_DATA)[0] }) {
  return (
    <article className="space-y-8 max-w-3xl mx-auto">
      <header className="space-y-4">
        <div className="text-xs text-amber-400 font-medium">
          <a href="/" className="hover:underline">Home</a> &gt; <a href="/blogs" className="hover:underline">Guides</a> &gt; <span>{article.categoryLabel}</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold font-serif text-white leading-tight">
          {article.title}
        </h1>
        <div className="flex items-center gap-3 text-xs text-slate-400 border-b border-slate-800 pb-4 flex-wrap">
          <span>By <strong className="text-slate-200">{article.author}</strong> ({article.authorRole})</span>
          <span>•</span>
          <span>Published on {article.publishedDate}</span>
          <span>•</span>
          <span className="text-amber-400">{article.readTime}</span>
        </div>
      </header>

      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 leading-relaxed">
        <strong>Executive Summary:</strong> {article.excerpt}
      </div>

      <div className="space-y-6 text-sm text-slate-300 leading-relaxed">
        {article.content.map((paragraph, idx) => (
          <div key={idx} className="space-y-2">
            {article.headings[idx] && (
              <h2 className="text-xl font-bold text-amber-300 font-serif pt-4">
                {article.headings[idx]}
              </h2>
            )}
            <p>{paragraph}</p>
          </div>
        ))}
      </div>

      {article.faqs && article.faqs.length > 0 && (
        <section className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4 mt-8">
          <h2 className="text-xl font-bold font-serif text-white">Frequently Asked Questions</h2>
          <div className="space-y-3 text-xs">
            {article.faqs.map((faq, i) => (
              <div key={i} className="border-b border-slate-800/80 pb-3 last:border-0 last:pb-0">
                <h3 className="font-bold text-amber-300 mb-1">{faq.question}</h3>
                <p className="text-slate-400">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="flex items-center gap-2 flex-wrap pt-4 border-t border-slate-800">
        <span className="text-xs text-slate-500">Related Tags:</span>
        {article.tags.map((t) => (
          <span key={t} className="px-2.5 py-1 bg-slate-800 rounded-lg text-[11px] text-slate-300 border border-slate-700">
            #{t}
          </span>
        ))}
      </div>
    </article>
  );
}

// ----------------------------------------------------------------------------
// 13. Astrologer Profile Shell
// ----------------------------------------------------------------------------
function AstrologerDetailShell({ counsellor }: { counsellor: (typeof SEED_COUNSELLORS)[0] }) {
  return (
    <article className="space-y-8 max-w-3xl mx-auto">
      <header className="space-y-3">
        <div className="text-xs text-amber-400 font-medium">
          <a href="/" className="hover:underline">Home</a> &gt; <a href="/consult" className="hover:underline">Astrologers</a> &gt; <span>{counsellor.name}</span>
        </div>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold font-serif text-white">{counsellor.name}</h1>
            <p className="text-amber-400 text-sm font-medium">{counsellor.specialties.join(" • ")}</p>
          </div>
          <div className="text-right">
            {counsellor.pricePerMin === 0 ? (
              <div className="text-xl font-bold text-emerald-400 uppercase">FREE</div>
            ) : (
              <>
                <div className="text-xl font-bold text-amber-300">₹{counsellor.pricePerMin}/min</div>
                {counsellor.originalPricePerMin > counsellor.pricePerMin && (
                  <span className="text-xs text-slate-500 line-through">₹{counsellor.originalPricePerMin}/min</span>
                )}
              </>
            )}
          </div>
        </div>
      </header>

      <section className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <h2 className="text-lg font-bold text-amber-200 font-serif">About {counsellor.name}</h2>
        <p className="text-slate-300 text-sm leading-relaxed">{counsellor.bio}</p>
        <blockquote className="p-4 rounded-xl bg-slate-800/60 border-l-4 border-amber-500 text-xs italic text-amber-300">
          &ldquo;{counsellor.signature}&rdquo;
        </blockquote>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2">
          <div className="p-3 bg-slate-800/60 rounded-xl">
            <span className="text-slate-500 block">Experience</span>
            <span className="font-bold text-slate-200">{counsellor.experienceYears} Years</span>
          </div>
          <div className="p-3 bg-slate-800/60 rounded-xl">
            <span className="text-slate-500 block">Rating</span>
            <span className="font-bold text-amber-300">⭐ {counsellor.rating}</span>
          </div>
          <div className="p-3 bg-slate-800/60 rounded-xl">
            <span className="text-slate-500 block">Consultations</span>
            <span className="font-bold text-slate-200">{counsellor.ordersCount.toLocaleString()}+</span>
          </div>
          <div className="p-3 bg-slate-800/60 rounded-xl">
            <span className="text-slate-500 block">Location</span>
            <span className="font-bold text-slate-200">{counsellor.hometown}</span>
          </div>
        </div>

        <div className="pt-4 flex gap-3">
          <a
            href={`/astrologer/${counsellor.slug}`}
            className="flex-1 py-3 bg-amber-500 text-slate-950 text-center font-bold rounded-xl text-sm hover:bg-amber-400"
          >
            Start Chat with {counsellor.name}
          </a>
        </div>
      </section>
    </article>
  );
}

// ----------------------------------------------------------------------------
// 14. Legal Shell
// ----------------------------------------------------------------------------
function LegalShell({ path }: { path: string }) {
  const isPrivacy = path === "/privacy";
  const isTerms = path === "/terms";
  const title = isPrivacy ? "Privacy Policy" : isTerms ? "Terms of Service" : "Refund Policy";

  return (
    <article className="space-y-6 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold font-serif text-white">{title}</h1>
      <div className="text-slate-300 text-sm space-y-4 leading-relaxed">
        <p>
          At Nakshvya (nakshvya.in), customer privacy and Shastric authenticity are paramount. 
          All birth chart computations and consultation transcripts are encrypted and never sold to third parties.
        </p>
        <p>
          For queries or grievance redressal, contact our Vedic Research Council support team at support@nakshvya.in.
        </p>
      </div>
    </article>
  );
}

// ----------------------------------------------------------------------------
// 15. Shastra Hub & Manuscript Shell
// ----------------------------------------------------------------------------
function ShastraHubShell({ currentScripture }: { currentScripture?: (typeof SHASTRIC_SCRIPTURES)[0] | null }) {
  if (currentScripture) {
    return (
      <article className="space-y-8 max-w-3xl mx-auto">
        <header className="space-y-3">
          <div className="text-xs text-amber-400 font-medium">
            <a href="/" className="hover:underline">Home</a> &gt; <a href="/shastra" className="hover:underline">Vedic Shastras</a> &gt; <span>{currentScripture.treatise}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-serif text-white">
            {currentScripture.treatise}: {currentScripture.topic}
          </h1>
          <p className="text-amber-300 font-medium text-xs">
            {currentScripture.chapter} • {currentScripture.verses} • Authored by {currentScripture.author} ({currentScripture.era})
          </p>
        </header>

        {/* Sanskrit Verse Box */}
        <div className="p-6 rounded-2xl bg-gradient-to-b from-[#131109] to-[#0c0f1d] border-2 border-amber-500/40 space-y-3">
          <span className="text-[11px] font-bold text-amber-400 uppercase tracking-widest block">
            मूल संस्कृत श्लोक (Canonical Sanskrit Manuscript)
          </span>
          <p className="font-serif text-lg text-amber-100 font-bold leading-relaxed whitespace-pre-line">
            {currentScripture.sanskritShloka}
          </p>
          <p className="text-slate-400 italic text-xs whitespace-pre-line pt-2 border-t border-amber-500/20">
            {currentScripture.iast}
          </p>
        </div>

        {/* Purport */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
            <strong className="text-amber-300 block">हिन्दी भावार्थ</strong>
            <p className="text-slate-300 leading-relaxed">{currentScripture.hindiPurport}</p>
          </div>
          <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
            <strong className="text-amber-300 block">English Purport</strong>
            <p className="text-slate-300 leading-relaxed">{currentScripture.englishPurport}</p>
          </div>
        </div>

        {/* Mathematical Engine Proof */}
        <div className="p-4 bg-blue-950/20 border border-blue-500/30 rounded-xl text-xs space-y-1">
          <strong className="text-blue-300 block">Nakshvya Mathematical Implementation</strong>
          <p className="text-slate-300">{currentScripture.mathematicalRule}</p>
          <span className="text-blue-400 font-mono text-[10px] block mt-1">Engine Module: {currentScripture.engineModule}</span>
        </div>
      </article>
    );
  }

  return (
    <article className="space-y-8">
      <header className="space-y-2">
        <div className="text-xs text-amber-400 font-medium">
          <a href="/" className="hover:underline">Home</a> &gt; <span>Canonical Vedic Shastras</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold font-serif text-white">
          Canonical Vedic Shastras &amp; Sanskrit Manuscripts
        </h1>
        <p className="text-slate-300 text-sm">
          Every calculation and prediction on Nakshvya is rooted in canonical Sanskrit treatises. 
          Explore authentic shlokas, English/Hindi translations, and mathematical derivations—100% self-hosted on Nakshvya.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {SHASTRIC_SCRIPTURES.map((s) => (
          <a
            key={s.id}
            href={`/shastra/${s.slug}`}
            className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-amber-500/40 transition-colors block space-y-3"
          >
            <div>
              <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider block mb-1">
                {s.treatiseSanskrit} • {s.author}
              </span>
              <h2 className="text-xl font-bold font-serif text-white hover:text-amber-300">
                {s.treatise}: {s.topic}
              </h2>
            </div>
            <p className="font-serif italic text-amber-100 text-xs line-clamp-2">
              &ldquo;{s.sanskritShloka.split("\n")[0]}&rdquo;
            </p>
            <p className="text-slate-400 text-xs line-clamp-2">{s.englishPurport}</p>
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
              <span>📖 {s.chapter}</span>
              <span className="text-amber-400 font-medium">Read Shloka &amp; Proof →</span>
            </div>
          </a>
        ))}
      </div>
    </article>
  );
}

