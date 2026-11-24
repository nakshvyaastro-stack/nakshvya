import React, { useEffect, useState } from "react";
import {
  BookOpen,
  Calendar,
  Clock,
  User,
  ChevronRight,
  ChevronLeft,
  Share2,
  Tag,
  Phone,
  Search,
} from "lucide-react";
import type { PageRoute, AstrologyArticle } from "../../types";
import { ARTICLES_DATA } from "../../data/articles";
import { updateSEO, injectArticleSchema, injectFaqSchema } from "../../lib/seo";

interface SEOArticleHubPageProps {
  slug?: string;
  onNavigate: (route: PageRoute) => void;
}

export const SEOArticleHubPage: React.FC<SEOArticleHubPageProps> = ({ slug, onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const currentArticle = slug ? ARTICLES_DATA.find((a) => a.slug === slug) : null;

  useEffect(() => {
    if (currentArticle) {
      updateSEO({
        title: `${currentArticle.title} — Nakshvya`,
        description: currentArticle.excerpt,
        canonicalPath: `/blog/${currentArticle.slug}`,
        type: "article",
        keywords: currentArticle.tags,
      });
      injectArticleSchema(currentArticle);
      injectFaqSchema(currentArticle.faqs);
    } else {
      updateSEO({
        title: "Vedic Astrology Articles, Nakshatra Insights & Shastric Guides — Nakshvya",
        description: "Explore in-depth articles on 27 Nakshatras, Sade Sati phases, Raj Yogas, gemstones, and planetary transits written by certified Banaras Sanskrit scholars on Nakshvya.",
        canonicalPath: "/blogs",
        keywords: [
          "astrology articles",
          "vedic astrology blog",
          "nakshatra guide",
          "sade sati remedies",
          "gajakesari yoga",
          "gemstones guide",
        ],
      });
    }
  }, [currentArticle, slug]);

  const filteredArticles = ARTICLES_DATA.filter((a) => {
    const matchesCat = selectedCategory === "all" || a.category === selectedCategory;
    const matchesSearch =
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  // ARTICLE DETAIL VIEW
  if (currentArticle) {
    return (
      <div className="w-full bg-[#FAF7F2] text-[#1A1024] pb-16">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between text-xs text-[#5A5266] border-b border-[#E8DFD0]">
          <button
            type="button"
            onClick={() => onNavigate({ page: "blogs" })}
            className="flex items-center gap-1 hover:text-[#1A1024] font-medium transition-colors cursor-pointer"
          >
            <ChevronLeft size={16} />
            <span>Back to All Articles</span>
          </button>
          <div className="flex items-center gap-2">
            <span>Blog</span>
            <span>/</span>
            <span className="font-semibold text-[#1A1024] truncate max-w-xs">{currentArticle.title}</span>
          </div>
        </div>

        <article className="max-w-4xl mx-auto px-4 py-8">
          <div className="card-paper bg-white/95 rounded-3xl border border-amber-500/20 p-6 sm:p-10 shadow-md text-[#1A1024]">
            <span className="inline-block px-3 py-1 bg-amber-100 text-amber-900 text-xs font-bold rounded-lg mb-3 border border-amber-300">
              {currentArticle.categoryLabel}
            </span>

            <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#1A1024] leading-tight mb-4">
              {currentArticle.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[#5A5266] pb-6 border-b border-[#E8DFD0] mb-6">
              <span className="flex items-center gap-1 font-semibold text-[#1A1024]">
                <User size={14} className="text-amber-700" /> {currentArticle.author} ({currentArticle.authorRole})
              </span>
              <span className="flex items-center gap-1">
                <Calendar size={14} /> {currentArticle.publishedDate}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={14} /> {currentArticle.readTime}
              </span>
            </div>

            {/* Table of contents */}
            <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-amber-200 mb-8">
              <h4 className="font-bold text-xs uppercase tracking-wider text-amber-900 mb-2">
                In This Article:
              </h4>
              <ul className="space-y-1 text-xs text-[#5A5266]">
                {currentArticle.headings.map((h, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="text-amber-800 font-bold">{i + 1}.</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Content paragraphs */}
            <div className="space-y-4 text-sm sm:text-base text-[#1A1024] leading-relaxed mb-8">
              {currentArticle.content.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {/* Frequently Asked Questions */}
            {currentArticle.faqs && currentArticle.faqs.length > 0 && (
              <div className="mt-8 pt-6 border-t border-[#E8DFD0]">
                <h3 className="font-serif text-lg font-bold text-[#1A1024] mb-4">
                  Frequently Asked Questions
                </h3>
                <div className="space-y-3">
                  {currentArticle.faqs.map((faq, i) => (
                    <div key={i} className="bg-[#FAF7F2] p-4 rounded-xl border border-amber-200">
                      <h4 className="font-bold text-xs sm:text-sm text-[#1A1024] mb-1">
                        Q: {faq.question}
                      </h4>
                      <p className="text-xs sm:text-sm text-[#5A5266] leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5 mt-8 pt-4 border-t border-[#E8DFD0]">
              {currentArticle.tags.map((t, idx) => (
                <span
                  key={idx}
                  className="text-[11px] bg-[#FAF7F2] text-[#5A5266] border border-amber-200 px-2.5 py-1 rounded-lg"
                >
                  #{t}
                </span>
              ))}
            </div>
          </div>
        </article>
      </div>
    );
  }

  // ARTICLES CATALOG VIEW
  return (
    <div className="w-full bg-[#FAF7F2] text-[#1A1024] pb-16">
      {/* Header */}
      <div className="bg-gradient-to-b from-amber-100/60 via-amber-50/40 to-transparent border-b border-amber-200/60 py-10 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold uppercase tracking-wider mb-3">
            <BookOpen size={14} className="text-amber-700" />
            <span>Shastric Knowledge Hub</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#1A1024] mb-2">
            Vedic Astrology Articles & Research Guides
          </h1>
          <p className="text-xs sm:text-sm text-[#5A5266] max-w-xl mx-auto mb-6">
            Explore authentic astronomical explanations for 27 Nakshatras, Saturn transits, Sade Sati, Raj Yogas, and Ratna Shastra.
          </p>

          {/* Search bar */}
          <div className="max-w-md mx-auto relative">
            <Search size={16} className="absolute left-3.5 top-3 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by topic, planet, or yoga..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-amber-500/20 focus:border-amber-500 focus:outline-hidden bg-[#111a2e] text-xs shadow-xs"
            />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 border-b border-amber-500/20">
          {[
            { id: "all", label: "All Topics" },
            { id: "nakshatras", label: "27 Nakshatras" },
            { id: "sade-sati", label: "Sade Sati & Shani" },
            { id: "yogas", label: "Auspicious Yogas" },
            { id: "gemstones", label: "Ratna Shastra" },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? "bg-amber-500 text-white shadow-xs"
                  : "bg-white text-[#5A5266] border border-[#E8DFD0] hover:text-[#1A1024] hover:bg-amber-50"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Article Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {filteredArticles.map((art) => (
            <div
              key={art.slug}
              className="card-paper bg-white/95 rounded-2xl border border-amber-500/20 p-5 shadow-xs hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between text-[#1A1024]"
            >
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-md mb-2 inline-block">
                  {art.categoryLabel}
                </span>

                <h3
                  onClick={() => onNavigate({ page: "blogs", slug: art.slug })}
                  className="font-serif font-bold text-base text-[#1A1024] hover:text-[#3B0759] cursor-pointer transition-colors leading-snug mb-2"
                >
                  {art.title}
                </h3>

                <p className="text-xs text-[#5A5266] line-clamp-3 mb-4 leading-relaxed">
                  {art.excerpt}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E8DFD0] flex items-center justify-between text-xs">
                <span className="text-[#5A5266]">{art.readTime}</span>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "blogs", slug: art.slug })}
                  className="font-bold text-amber-800 hover:text-amber-900 flex items-center gap-1 cursor-pointer"
                >
                  <span>Read Guide</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
