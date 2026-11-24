import React, { useState } from 'react';
import { Flame, CheckCircle, Sparkles, ShieldCheck, Sun } from 'lucide-react';
import type { PageRoute, UserProfile } from '../../types';
import { useLanguage } from '../../lib/languageContext';

interface RemediesPageProps {
  userProfile: UserProfile;
  onNavigate: (route: PageRoute) => void;
}

const REMEDIES_LIST = [
  {
    id: 'surya-arghya',
    planet: 'Surya (Sun)',
    title: 'Morning Surya Arghya',
    description: 'Offer clean water in a copper vessel to the rising Sun while chanting "Om Suryaya Namah" 11 times.',
    benefit: 'Boosts leadership, physical energy, and professional recognition.',
    time: 'At Sunrise (06:15 AM)',
    completed: true,
  },
  {
    id: 'gayatri-japa',
    planet: 'Guru (Jupiter)',
    title: 'Gayatri Mantra Japa (108x)',
    description: 'Chant the Gayatri Mantra with concentration facing East during Brahma Muhurat.',
    benefit: 'Enhances clarity of thought, wisdom, and academic/career focus.',
    time: 'Morning or Evening',
    completed: true,
  },
  {
    id: 'hanuman-chalisa',
    planet: 'Mangal (Mars)',
    title: 'Hanuman Chalisa Recitation',
    description: 'Recite 1 round of Hanuman Chalisa to balance aggressive Mars energies.',
    benefit: 'Wards off anxiety, strengthens courage, and resolves relationship friction.',
    time: 'Sunset / Night',
    completed: false,
  },
];

export const RemediesPage: React.FC<RemediesPageProps> = ({ userProfile, onNavigate }) => {
  const { dict, t, isHi } = useLanguage();
  const [remedies, setRemedies] = useState(REMEDIES_LIST);
  const [streakCount, setStreakCount] = useState(3);

  const toggleRemedy = (id: string) => {
    setRemedies((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const nextState = !r.completed;
          if (nextState) setStreakCount((c) => c + 1);
          return { ...r, completed: nextState };
        }
        return r;
      })
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 pt-6 pb-28 sm:pb-12 text-[#1A1024]">
      <div className="text-center max-w-xl mx-auto mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-semibold uppercase tracking-wider mb-3">
          <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
          <span>{t("Shastra Remedies & Mantras", "शास्त्रसम्मत उपाय एवं मंत्र")}</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A1024] mb-2">
          {t("Daily Upaya & Streak Tracker", "दैनिक उपाय एवं स्ट्रीक ट्रैकर")}
        </h1>
        <p className="text-sm text-[#5A5266]">
          {t("Simple, effective daily Vedic remedies to neutralize difficult transits and amplify positive graha energy.", "ग्रह गोचर शांति एवं सकारात्मक ग्रह ऊर्जा हेतु सरल, प्रभावी शास्त्रोक्त वैदिक उपाय।")}
        </p>
      </div>

      {/* Streak Header Card */}
      <div className="card-paper p-6 border border-amber-500/30 bg-gradient-to-r from-amber-50 via-white to-orange-50/60 mb-8 flex items-center justify-between rounded-2xl shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-orange-600">
            <Flame className="w-8 h-8 fill-orange-500 text-orange-500 animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-[#1A1024]">{streakCount} {t("Day Active Streak!", "दिनों की सक्रिय स्ट्रीक!")}</h3>
            <p className="text-xs text-[#5A5266]">{t("Consistent remedies build lasting karmic protection.", "नियमित उपाय कर्मिक दोषों का शमन कर जीवन में सकारात्मकता लाते हैं।")}</p>
          </div>
        </div>
      </div>

      {/* Remedy List */}
      <div className="space-y-4">
        {remedies.map((rem) => (
          <div
            key={rem.id}
            onClick={() => toggleRemedy(rem.id)}
            className={`card-paper p-6 rounded-2xl border cursor-pointer transition-all flex items-start gap-4 ${
              rem.completed ? 'bg-emerald-50/60 border-emerald-400' : 'bg-white/95 border-amber-900/10 hover:border-amber-500/40 shadow-sm'
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 mt-1 transition-colors ${
                rem.completed
                  ? 'bg-emerald-600 border-emerald-500 text-white'
                  : 'border-[#E8DFD0] bg-[#FAF7F2]'
              }`}
            >
              {rem.completed && <CheckCircle className="w-4 h-4 text-white" />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">
                  {rem.planet}
                </span>
                <span className="text-[10px] text-[#5A5266]">{rem.time}</span>
              </div>
              <h4 className="font-bold text-base text-[#1A1024] mb-1">{rem.title}</h4>
              <p className="text-xs text-[#5A5266] mb-2 leading-relaxed">{rem.description}</p>
              <div className="text-[11px] text-amber-900 font-semibold">{rem.benefit}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
