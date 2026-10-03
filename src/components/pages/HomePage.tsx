import React, { useMemo } from 'react';
import {
  Compass,
  Sparkles,
  HeartHandshake,
  Clock,
  Flame,
  MessageSquare,
  TrendingUp,
  User,
  ChevronRight,
} from 'lucide-react';
import type { PageRoute, UserProfile } from '../../types';

interface HomePageProps {
  onNavigate: (route: PageRoute) => void;
  userProfile: UserProfile;
  onOpenOnboarding?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, userProfile, onOpenOnboarding }) => {
  const userName = userProfile.displayName ? userProfile.displayName.split(' ')[0] : 'Seeker';

  // Dynamic daily alignment message based on day of week & birth date status
  const dailyTransitInfo = useMemo(() => {
    const dayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    const transits: Record<string, string> = {
      Monday: 'Moon in high alignment. Excellent day for intuitive decisions and mind-body harmony.',
      Tuesday: 'Mars energy active. Great focus for completing pending tasks and physical remedies.',
      Wednesday: 'Mercury favoring intellect and commerce. Favorable window for key communications.',
      Thursday: 'Jupiter transit empowering wisdom. Ideal time for career planning and spiritual japa.',
      Friday: 'Venus alignment active. High harmony for relationships, arts, and self-care.',
      Saturday: 'Saturn transit encouraging discipline. Perfect day for charity and grounding remedies.',
      Sunday: 'Surya Dev energy strong. Recite Gayatri Mantra and offer morning Arghya for vitality.',
    };
    return transits[dayName] || transits['Thursday'];
  }, []);

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 text-slate-100">
      {/* Welcome Banner */}
      <div className="card-cosmic p-6 sm:p-8 mb-8 relative overflow-hidden bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-950 border-amber-500/30 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Today's Vimshottari Alignment</span>
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-white mb-2">
              Namaste, <span className="text-amber-400">{userName}</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {dailyTransitInfo}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate({ page: 'remedies' })}
              className="px-4 py-2.5 rounded-xl bg-orange-500/20 border border-orange-500/40 text-orange-300 text-xs font-semibold flex items-center gap-2 hover:bg-orange-500/30 transition-all cursor-pointer"
            >
              <Flame className="w-4 h-4 text-orange-400 fill-orange-400 animate-pulse" />
              <span>3-Day Remedy Streak</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Core Services */}
      <h2 className="font-display text-xl font-bold text-white mb-4 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-amber-400" />
        <span>Your Vedic Toolkit</span>
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-10">
        <button
          onClick={() => onNavigate({ page: 'kundli' })}
          className="card-cosmic p-4 text-center flex flex-col items-center justify-center hover:border-amber-500/50 group cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-3 group-hover:scale-110 transition-transform">
            <Compass className="w-6 h-6" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-white mb-1">Janma Kundli</span>
          <span className="text-xs text-slate-400">D1 & D9 Charts</span>
        </button>

        <button
          onClick={() => onNavigate({ page: 'archetype' })}
          className="card-cosmic p-4 text-center flex flex-col items-center justify-center hover:border-purple-500/50 group cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-3 group-hover:scale-110 transition-transform">
            <User className="w-6 h-6" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-white mb-1">Astro Archetype</span>
          <span className="text-xs text-slate-400">Soul Blueprint</span>
        </button>

        <button
          onClick={() => onNavigate({ page: 'life-timeline' })}
          className="card-cosmic p-4 text-center flex flex-col items-center justify-center hover:border-emerald-500/50 group cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-3 group-hover:scale-110 transition-transform">
            <TrendingUp className="w-6 h-6" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-white mb-1">Life Timeline</span>
          <span className="text-xs text-slate-400">Future Peaks</span>
        </button>

        <button
          onClick={() => onNavigate({ page: 'remedies' })}
          className="card-cosmic p-4 text-center flex flex-col items-center justify-center hover:border-orange-500/50 group cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400 mb-3 group-hover:scale-110 transition-transform">
            <Flame className="w-6 h-6" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-white mb-1">Daily Remedies</span>
          <span className="text-xs text-slate-400">Mantras & Puja</span>
        </button>

        <button
          onClick={() => onNavigate({ page: 'kundli-matching' })}
          className="card-cosmic p-4 text-center flex flex-col items-center justify-center hover:border-pink-500/50 group cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400 mb-3 group-hover:scale-110 transition-transform">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-white mb-1">Match 36 Gunas</span>
          <span className="text-xs text-slate-400">Ashta Koota</span>
        </button>

        <button
          onClick={() => onNavigate({ page: 'tarot' })}
          className="card-cosmic p-4 text-center flex flex-col items-center justify-center hover:border-amber-500/50 group cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-3 group-hover:scale-110 transition-transform">
            <Sparkles className="w-6 h-6" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-white mb-1">Tarot Reading</span>
          <span className="text-xs text-slate-400">3-Card Draw</span>
        </button>
      </div>

      {/* Instant AI Consultation Widget */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="md:col-span-2 card-cosmic p-6 border-amber-500/30">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-amber-400" />
              <span>Ask Acharya Agastyaa (AI)</span>
            </h3>
            <span className="text-xs bg-emerald-500/20 text-emerald-300 font-bold px-2.5 py-1 rounded-full border border-emerald-500/30">
              ● ONLINE 24/7
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 mb-4 leading-relaxed">
            Have a question about career change, marriage timing, or personal growth? Get instant answers grounded in classical Shastras.
          </p>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate({ page: 'consult' })}
              className="btn-cosmic-primary text-xs sm:text-sm px-5 py-2.5 flex items-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Start Free AI Chat</span>
            </button>
          </div>
        </div>

        {/* Today's Muhurat Widget */}
        <div className="card-cosmic p-6 border-amber-500/30 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Panchang Today
              </span>
              <span className="text-xs text-slate-400">Sunrise {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }).replace(' ', ' ')}</span>
            </div>
            <div className="text-base font-bold text-white mb-1">
              {new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}
            </div>
            <p className="text-xs text-slate-400 mb-4">Current Transit Active: {new Date().getHours() > 12 ? 'Afternoon' : 'Morning'} Yoga</p>
          </div>

          <button
            onClick={() => onNavigate({ page: 'horoscope' })}
            className="w-full py-2 btn-cosmic-teal text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Full Panchang</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

