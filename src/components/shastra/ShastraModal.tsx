import React, { useState } from "react";
import { X, BookOpen, Sparkles, Check, Copy, ExternalLink, ShieldCheck } from "lucide-react";
import { SHASTRIC_SCRIPTURES, type ShastricScripture } from "../../data/shastricScriptures";

interface ShastraModalProps {
  isOpen: boolean;
  onClose: () => void;
  scriptureSlug?: string | null;
}

export const ShastraModal: React.FC<ShastraModalProps> = ({
  isOpen,
  onClose,
  scriptureSlug,
}) => {
  const [selectedScripture, setSelectedScripture] = useState<ShastricScripture>(() => {
    const found = SHASTRIC_SCRIPTURES.find((s) => s.slug === scriptureSlug || s.id === scriptureSlug);
    return found || SHASTRIC_SCRIPTURES[0];
  });
  const [copied, setCopied] = useState(false);

  // Sync if slug changes
  React.useEffect(() => {
    if (scriptureSlug) {
      const found = SHASTRIC_SCRIPTURES.find((s) => s.slug === scriptureSlug || s.id === scriptureSlug);
      if (found) setSelectedScripture(found);
    }
  }, [scriptureSlug]);

  if (!isOpen) return null;

  const handleCopyCitation = () => {
    const text =
      `📜 ${selectedScripture.treatise} (${selectedScripture.treatiseSanskrit})\n` +
      `📖 ${selectedScripture.chapter}, ${selectedScripture.verses}\n` +
      `✍️ Author: ${selectedScripture.author}\n\n` +
      `${selectedScripture.sanskritShloka}\n\n` +
      `✨ Purport: ${selectedScripture.englishPurport}\n\n` +
      `Verified on AstroGuru Vedic Platform: ${typeof window !== "undefined" ? window.location.origin : "https://astroguru.sitekraft.dev"}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#070d1a] border border-amber-500/40 rounded-3xl p-5 sm:p-7 shadow-[0_0_80px_rgba(245,158,11,0.2)] text-slate-100 max-h-[92dvh] overflow-y-auto">
        {/* Divine Background Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 z-20 w-8 h-8 rounded-full bg-slate-900 border border-slate-700 hover:bg-slate-800 flex items-center justify-center text-slate-300 hover:text-white transition-all cursor-pointer"
        >
          <X size={16} />
        </button>

        {/* Top Header */}
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-widest">
                Canonical Vedic Shastra Reference
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-[10px] text-emerald-400 font-medium">100% Verified Scripture</span>
            </div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-white mt-0.5">
              {selectedScripture.treatise}
            </h2>
          </div>
        </div>

        {/* Treatise Switcher Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-4 scrollbar-none border-b border-slate-800">
          {SHASTRIC_SCRIPTURES.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedScripture(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                selectedScripture.id === s.id
                  ? "bg-amber-500/20 border border-amber-500/50 text-amber-200 shadow-sm"
                  : "bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              {s.chapter.split(":")[0]} ({s.verses})
            </button>
          ))}
        </div>

        {/* Scripture Content */}
        <div className="space-y-4 relative z-10 text-xs">
          {/* Metadata Bar */}
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-slate-300">
            <div>
              <span className="text-slate-500 block text-[10px]">Author &amp; Context</span>
              <strong className="text-amber-300">{selectedScripture.author}</strong> ({selectedScripture.era})
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">Chapter &amp; Verse</span>
              <strong>{selectedScripture.chapter} • {selectedScripture.verses}</strong>
            </div>
          </div>

          {/* Sanskrit Shloka Box */}
          <div className="p-5 rounded-2xl bg-gradient-to-b from-[#131109] to-[#0c0f1d] border-2 border-amber-500/40 shadow-inner space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> मूल संस्कृत श्लोक (Original Sanskrit Verse)
              </span>
              <span className="text-[10px] text-amber-400/80 font-mono">देवनागरी</span>
            </div>

            <p className="font-serif text-base sm:text-lg text-amber-100 font-bold leading-relaxed whitespace-pre-line tracking-wide">
              {selectedScripture.sanskritShloka}
            </p>

            <div className="pt-2 border-t border-amber-500/20 text-slate-400 italic text-[11px] leading-relaxed whitespace-pre-line">
              {selectedScripture.iast}
            </div>
          </div>

          {/* Hindi & English Purport */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
              <span className="text-amber-300 font-bold block mb-1.5 text-[11px]">
                🇮🇳 हिन्दी भावार्थ (Authentic Meaning)
              </span>
              <p className="text-slate-300 text-xs leading-relaxed">
                {selectedScripture.hindiPurport}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
              <span className="text-amber-300 font-bold block mb-1.5 text-[11px]">
                🌐 English Purport &amp; Commentary
              </span>
              <p className="text-slate-300 text-xs leading-relaxed">
                {selectedScripture.englishPurport}
              </p>
            </div>
          </div>

          {/* Mathematical Derivation Link */}
          <div className="p-4 rounded-xl bg-blue-950/20 border border-blue-500/30 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-blue-300 block text-xs">
                AstroGuru Mathematical Implementation
              </strong>
              <p className="text-slate-300 text-[11px] mt-0.5 leading-relaxed">
                {selectedScripture.mathematicalRule}
              </p>
              <span className="text-[10px] text-blue-400 font-mono mt-1 block">
                Engine Module: {selectedScripture.engineModule}
              </span>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={handleCopyCitation}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "Citation Copied!" : "Copy Scripture Citation"}</span>
            </button>

            <span className="text-[11px] text-slate-500">
              Zero 3rd-party websites • 100% Self-Hosted
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
