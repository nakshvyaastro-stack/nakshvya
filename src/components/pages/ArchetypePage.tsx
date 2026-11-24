import React from 'react';
import { User, Sparkles, Shield, Compass, ChevronRight, Award } from 'lucide-react';
import type { PageRoute, UserProfile } from '../../types';

interface ArchetypePageProps {
  userProfile: UserProfile;
  onNavigate: (route: PageRoute) => void;
}

export const ArchetypePage: React.FC<ArchetypePageProps> = ({ userProfile, onNavigate }) => {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 pt-6 pb-28 sm:pb-12 text-[#1A1024]">
      <div className="text-center max-w-xl mx-auto mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 border border-purple-300 text-purple-900 text-xs font-semibold uppercase tracking-wider mb-3">
          <User className="w-3.5 h-3.5 text-purple-700" />
          <span>Vedic Personality Blueprint</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A1024] mb-2">
          Your Astro Archetype
        </h1>
        <p className="text-sm text-[#5A5266]">
          Synthesized from your Lagna (Ascendant), Moon Rashi, and Atmakaraka planet.
        </p>
      </div>

      {/* Archetype Profile Card */}
      <div className="card-paper p-8 border border-purple-300 relative overflow-hidden mb-8 bg-gradient-to-br from-purple-50/60 via-white to-amber-50/40 rounded-2xl shadow-md">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-purple-500 to-amber-500 p-1 flex-shrink-0 shadow-lg">
            <div className="w-full h-full bg-[#FAF7F2] rounded-[22px] flex items-center justify-center">
              <Sparkles className="w-12 h-12 text-[#3B0759]" />
            </div>
          </div>

          <div className="flex-1 text-center md:text-left">
            <span className="text-xs font-bold text-purple-900 uppercase tracking-widest">
              PRIMARY ARCHETYPE
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A1024] mb-2">
              The Visionary Sovereign
            </h2>
            <p className="text-xs sm:text-sm text-[#5A5266] leading-relaxed mb-4">
              With Leo Ascendant (Simha Lagna) and Jupiter aspecting your 10th house, you possess natural command, strategic foresight, and an innate drive to build enduring institutions.
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-xs">
              <span className="px-3 py-1 rounded-lg bg-white border border-purple-200 text-purple-900 font-medium">
                Key Trait: Leadership & Integrity
              </span>
              <span className="px-3 py-1 rounded-lg bg-white border border-amber-200 text-amber-900 font-medium">
                Element: Agni (Fire)
              </span>
              <span className="px-3 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 font-medium">
                Guiding Deity: Surya Dev
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Pillars Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card-paper p-6 border border-cyan-200 bg-white/95 rounded-2xl shadow-sm">
          <h3 className="font-bold text-base text-[#1A1024] mb-2 flex items-center gap-2">
            <Compass className="w-4 h-4 text-cyan-700" />
            <span>Lagna (Ascendant)</span>
          </h3>
          <p className="text-xs text-[#5A5266] leading-relaxed">
            Simha (Leo) — Outer persona, physical vitality, and natural authority in group settings.
          </p>
        </div>

        <div className="card-paper p-6 border border-purple-200 bg-white/95 rounded-2xl shadow-sm">
          <h3 className="font-bold text-base text-[#1A1024] mb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-700" />
            <span>Moon Nakshatra</span>
          </h3>
          <p className="text-xs text-[#5A5266] leading-relaxed">
            Magha Nakshatra — Ancestral dignity, respect for tradition, and deeply honorable instincts.
          </p>
        </div>

        <div className="card-paper p-6 border border-orange-200 bg-white/95 rounded-2xl shadow-sm">
          <h3 className="font-bold text-base text-[#1A1024] mb-2 flex items-center gap-2">
            <Award className="w-4 h-4 text-orange-700" />
            <span>Atmakaraka Planet</span>
          </h3>
          <p className="text-xs text-[#5A5266] leading-relaxed">
            Jupiter (Guru) — Soul destination lies in teaching, mentoring, and protecting moral order.
          </p>
        </div>
      </div>
    </div>
  );
};
