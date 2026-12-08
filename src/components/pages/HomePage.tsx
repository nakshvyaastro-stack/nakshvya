import React, { useMemo } from 'react';
import {
  Compass,
  Sparkles,
  HeartHandshake,
  HeartCrack,
  Clock,
  Flame,
  MessageSquare,
  ChevronRight,
  Calendar,
  ShieldCheck,
} from 'lucide-react';
import type { PageRoute, UserProfile } from '../../types';
import { DailyCosmicCoffeeWidget } from '../viralCards/DailyCosmicCoffeeWidget';
import { FreeVedicServices } from '../kundlidarpan/FreeVedicServices';
import { useLanguage } from '../../lib/languageContext';

interface HomePageProps {
  onNavigate: (route: PageRoute) => void;
  userProfile: UserProfile;
  onOpenOnboarding?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, userProfile, onOpenOnboarding }) => {
  const { t, isHi } = useLanguage();

  const userName = userProfile.displayName ? userProfile.displayName.split(' ')[0] : t('Seeker', 'जातक');

  // Dynamic daily alignment message based on day of week & birth date status
  const dailyTransitInfo = useMemo(() => {
    const dayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    const transitsEn: Record<string, string> = {
      Monday: 'Moon in high alignment. Excellent day for intuitive decisions and mind-body harmony.',
      Tuesday: 'Mars energy active. Great focus for completing pending tasks and physical remedies.',
      Wednesday: 'Mercury favoring intellect and commerce. Favorable window for key communications.',
      Thursday: 'Jupiter transit empowering wisdom. Ideal time for career planning and spiritual japa.',
      Friday: 'Venus alignment active. High harmony for relationships, arts, and self-care.',
      Saturday: 'Saturn transit encouraging discipline. Perfect day for charity and grounding remedies.',
      Sunday: 'Surya Dev energy strong. Recite Gayatri Mantra and offer morning Arghya for vitality.',
    };
    const transitsHi: Record<string, string> = {
      Monday: 'चंद्रमा उच्च संरेखण में हैं। अंतःप्रेरणा, ध्यान और मानसिक शांति के लिए अत्यंत शुभ दिन।',
      Tuesday: 'मंगल ऊर्जा सक्रिय है। रुके हुए कार्यों को पूरा करने व शारीरिक ऊर्जा हेतु अनुकूल समय।',
      Wednesday: 'बुध ग्रह बुद्धि एवं व्यापार के अनुकूल हैं। महत्वपूर्ण संवाद एवं व्यापारिक निर्णयों हेतु उत्तम खिड़की।',
      Thursday: 'बृहस्पति गोचर ज्ञान और सौभाग्य में वृद्धि कर रहा है। करियर योजना एवं मंत्र जाप हेतु श्रेष्ठ दिन।',
      Friday: 'शुक्र संरेखण सक्रिय है। संबंधों में मधुरता, कला एवं सौंदर्य प्रसाधनों हेतु उत्तम योग।',
      Saturday: 'शनि गोचर अनुशासन को प्रेरित कर रहा है। दान-पुण्य एवं स्थिरता के उपायों के लिए आदर्श दिन।',
      Sunday: 'सूर्य देव की ऊर्जा प्रबल है। गायत्री मंत्र का जाप करें एवं प्रातः सूर्य को अर्घ्य दें।',
    };
    return isHi
      ? transitsHi[dayName] || transitsHi['Thursday']
      : transitsEn[dayName] || transitsEn['Thursday'];
  }, [isHi]);

  return (
    <div className="w-full max-w-6xl mx-auto px-4 pt-6 pb-28 sm:pb-12 text-[#1A1024]">
      {/* Welcome Banner */}
      <div className="card-paper p-6 sm:p-8 mb-8 relative overflow-hidden bg-gradient-to-r from-amber-100/60 via-white to-purple-100/50 border-amber-500/30 shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t("Today's Vimshottari Alignment", "आज का विंशोत्तरी गोचर संरेखण")}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#1A1024] mb-2">
              {t("Namaste", "नमस्ते")}, <span className="text-[#3B0759]">{userName}</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#5A5266] max-w-2xl leading-relaxed">
              {dailyTransitInfo}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => onNavigate({ page: 'remedies' })}
              className="px-4 py-2.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 text-xs font-semibold flex items-center gap-2 hover:bg-amber-200 transition-all cursor-pointer"
            >
              <Flame className="w-4 h-4 text-orange-400 fill-orange-400 animate-pulse" />
              <span>{t("3-Day Remedy Streak", "3-दिवसीय उपाय स्ट्रीक")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* VIRAL HABIT LOOP: Daily Cosmic Coffee WhatsApp Status Widget */}
      <div className="mb-8">
        <DailyCosmicCoffeeWidget userProfile={userProfile} />
      </div>

      {/* Free Vedic Services (kundlidarpan.in inspired) */}
      <div className="mb-8">
        <FreeVedicServices
          onNavigate={onNavigate}
          userProfile={userProfile}
          onOpenOnboarding={onOpenOnboarding}
        />
      </div>

      {/* Main Grid: Core Services */}
      <h2 className="font-display text-xl font-bold text-[#1A1024] mb-4 flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-amber-400" />
        <span>{t("Your Vedic Toolkit", "आपके वैदिक टूल्स")}</span>
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-4 gap-3 mb-10">
        <button
          onClick={() => onNavigate({ page: 'festivals' })}
          className="card-paper p-4 text-center flex flex-col items-center justify-center border-amber-500/30 hover:border-amber-500 hover:shadow-md group cursor-pointer transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-800 mb-3 group-hover:scale-110 transition-transform">
            <Calendar className="w-6 h-6" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-[#1A1024] group-hover:text-[#3B0759] mb-1">{t("Vrat & Festivals", "व्रत-त्योहार")}</span>
          <span className="text-xs text-[#D97706] font-semibold">{t("Monthly Calendar", "महीने के सभी पर्व")}</span>
        </button>

        <button
          onClick={() => onNavigate({ page: 'horoscope', initialTab: 'panchang' })}
          className="card-paper p-4 text-center flex flex-col items-center justify-center border-amber-900/10 hover:border-amber-500/40 hover:shadow-md group cursor-pointer transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-3 group-hover:scale-110 transition-transform">
            <Clock className="w-6 h-6" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-[#1A1024] group-hover:text-[#3B0759] mb-1">{t("Aaj Ka Panchang", "आज का पंचांग")}</span>
          <span className="text-xs text-[#5A5266]">{t("Tithi & Muhurat", "शुभ मुहूर्त व तिथि")}</span>
        </button>

        <button
          onClick={() => onNavigate({ page: 'kundli' })}
          className="card-paper p-4 text-center flex flex-col items-center justify-center border-amber-900/10 hover:border-amber-500/40 hover:shadow-md group cursor-pointer transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-teal-100 border border-teal-300 flex items-center justify-center text-teal-800 mb-3 group-hover:scale-110 transition-transform">
            <Compass className="w-6 h-6" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-[#1A1024] group-hover:text-[#3B0759] mb-1">{t("Get Free Kundli", "मुफ़्त कुंडली")}</span>
          <span className="text-xs text-[#5A5266]">{t("D1 & D9 Charts", "D1 व D9 लग्न चक्र")}</span>
        </button>

        <button
          onClick={() => onNavigate({ page: 'kundli-matching' })}
          className="card-cosmic p-4 text-center flex flex-col items-center justify-center hover:border-pink-500/50 group cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-rose-100 border border-rose-300 flex items-center justify-center text-rose-700 mb-3 group-hover:scale-110 transition-transform">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-[#1A1024] group-hover:text-[#3B0759] mb-1">{t("Match 36 Gunas", "36 गुण मिलान")}</span>
          <span className="text-xs text-[#5A5266]">{t("Ashta Koota", "अष्टकूट मिलान")}</span>
        </button>

        <button
          onClick={() => onNavigate({ page: 'love-problem' })}
          className="card-paper p-4 text-center flex flex-col items-center justify-center border-rose-300 hover:border-rose-500/60 hover:shadow-md group cursor-pointer relative transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-rose-100 border border-rose-300 flex items-center justify-center text-rose-700 mb-3 group-hover:scale-110 transition-transform">
            <HeartCrack className="w-6 h-6" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-[#1A1024] group-hover:text-[#3B0759] mb-1">{t("Love Radar", "लव समस्या")}</span>
          <span className="text-xs text-rose-700 font-medium">{t("Fact-Check", "फैक्ट चेक")}</span>
        </button>

        <button
          onClick={() => onNavigate({ page: 'remedies' })}
          className="card-cosmic p-4 text-center flex flex-col items-center justify-center hover:border-orange-500/50 group cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-900 mb-3 group-hover:scale-110 transition-transform">
            <Flame className="w-6 h-6" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-[#1A1024] group-hover:text-[#3B0759] mb-1">{t("Daily Remedies", "दैनिक उपाय")}</span>
          <span className="text-xs text-[#5A5266]">{t("Mantras & Puja", "मंत्र एवं पूजा")}</span>
        </button>
      </div>

      {/* Instant Consultation Widget */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="md:col-span-2 card-paper p-6 border-amber-500/30 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg text-[#1A1024] flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-amber-400" />
              <span>{t("Ask Acharya Agastyaa", "आचार्य अगस्त्य से पूछें")}</span>
            </h3>
            <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-full border border-emerald-300">
              ● {t("ONLINE 24/7", "सक्रिय 24/7")}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#5A5266] mb-4 leading-relaxed">
            {t("Have a question about career change, marriage timing, or personal growth? Get instant answers grounded in classical Shastras.", "करियर, विवाह योग अथवा जीवन के महत्वपूर्ण प्रश्नों पर शास्त्रसम्मत सटीक उत्तर तुरंत प्राप्त करें।")}
          </p>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate({ page: 'consult' })}
              className="btn-cosmic-primary text-xs sm:text-sm px-5 py-2.5 flex items-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{t("Start Free Chat", "मुफ़्त चैट शुरू करें")}</span>
            </button>
          </div>
        </div>

        {/* Today's Muhurat Widget */}
        <div className="card-paper p-6 border-amber-500/30 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-amber-800 uppercase tracking-wider flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {t("Panchang Today", "आज का पंचांग")}
              </span>
              <span className="text-xs text-[#5A5266]">{t("Sunrise", "सूर्योदय")} {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }).replace(' ', ' ')}</span>
            </div>
            <div className="text-base font-bold text-[#1A1024] mb-1">
              {new Intl.DateTimeFormat(isHi ? 'hi-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}
            </div>
            <p className="text-xs text-[#5A5266] mb-4">{t("Current Transit Active: Auspicious Yoga", "वर्तमान गोचर प्रभाव: शुभ मुहूर्त व योग सक्रिय")}</p>
          </div>

          <button
            onClick={() => onNavigate({ page: 'horoscope' })}
            className="w-full py-2 btn-cosmic-teal text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>{t("Full Panchang", "संपूर्ण पंचांग")}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Data Privacy Policy Notice */}
      <div className="card-paper p-5 sm:p-6 border-emerald-500/30 bg-gradient-to-r from-emerald-50/60 via-white to-amber-50/40 shadow-sm mb-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-700 shrink-0 mt-0.5">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-[#1A1024]">
                {t("Your Data Privacy & Protection", "आपकी डेटा गोपनीयता एवं सुरक्षा")}
              </h3>
              <p className="text-xs text-[#5A5266] mt-1 leading-relaxed">
                {t(
                  "We collect your Email ID, Mobile Number, Date/Time/Place of Birth strictly to generate accurate Kundli charts and personalize your consultation. Your personal data is encrypted, never sold to third parties, and protected under India's DPDP Act.",
                  "हम आपकी ईमेल आईडी, मोबाइल नंबर और जन्म तिथि/समय/स्थान का उपयोग केवल सटीक कुंडली निर्माण व परामर्श के लिए करते हैं। आपका डेटा पूर्णतः एन्क्रिप्टेड है और किसी तीसरे पक्ष को नहीं बेचा जाता।"
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'privacy' })}
            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shrink-0 cursor-pointer transition-colors"
          >
            {t("Read Data Privacy Policy", "डेटा गोपनीयता नीति पढ़ें")}
          </button>
        </div>
      </div>
    </div>
  );
};

