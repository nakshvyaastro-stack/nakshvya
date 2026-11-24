import React, { useState, useEffect } from "react";
import {
  User,
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  Wallet,
  Phone,
  MessageSquare,
  Plus,
  Trash2,
  ExternalLink,
  ShieldCheck,
  CreditCard,
  History,
  CheckCircle2,
} from "lucide-react";
import type { PageRoute, UserProfile, SavedKundli, PastSessionLog, Counsellor } from "../../types";
import { updateSEO } from "../../lib/seo";
import { CosmicHolographicCard } from "../viralCards/CosmicHolographicCard";
import { ChatSessionStore, type ChatSessionSummary } from "../../lib/chatSessionStore";
import { SEED_COUNSELLORS } from "../../data/counsellors";
import { useLanguage } from "../../lib/languageContext";

interface UserProfilePageProps {
  initialTab?: "details" | "charts" | "history" | "ledger";
  userProfile: UserProfile;
  freeCredits: number;
  paidCredits: number;
  onUpdateProfile: (profile: UserProfile) => void;
  onOpenWallet: () => void;
  onNavigate: (route: PageRoute) => void;
  onStartChat?: (counsellor: Counsellor) => void;
}

export const UserProfilePage: React.FC<UserProfilePageProps> = ({
  initialTab = "details",
  userProfile,
  freeCredits,
  paidCredits,
  onUpdateProfile,
  onOpenWallet,
  onNavigate,
  onStartChat,
}) => {
  const [activeTab, setActiveTab] = useState<"details" | "charts" | "history" | "ledger">(initialTab);

  // Profile Form state
  const [displayName, setDisplayName] = useState(userProfile.displayName || "");
  const [gender, setGender] = useState<"male" | "female" | "other">(userProfile.gender || "male");
  const [birthDate, setBirthDate] = useState(userProfile.birthDate || "");
  const [birthTime, setBirthTime] = useState(userProfile.birthTime || "12:00");
  const [birthPlace, setBirthPlace] = useState(userProfile.birthPlace || "");
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Saved Kundlis — loaded from /api/user/kundli-profiles
  const [savedKundlis, setSavedKundlis] = useState<SavedKundli[]>([]);
  const [savedKundlisFromDb, setSavedKundlisFromDb] = useState(false);

  // Past Sessions — loaded from /api/user/sessions (real calls + chat activity)
  const FALLBACK_SESSIONS: PastSessionLog[] = [];
  const [pastSessions, setPastSessions] = useState<PastSessionLog[]>(FALLBACK_SESSIONS);

  // Ledger — loaded from /api/wallet/history (real Razorpay txns + call deductions)
  type LedgerRow = {
    id: string;
    type: string;
    date: string;
    amount: string;
    paymentMethod: string;
    status: string;
    bonus: string;
  };
  const [ledgerHistory, setLedgerHistory] = useState<LedgerRow[]>([]);

  const { t } = useLanguage();
  const userId = userProfile.id || "guest";
  const [chatSessions, setChatSessions] = useState<ChatSessionSummary[]>(() => {
    return ChatSessionStore.getAllSessions(userId);
  });

  useEffect(() => {
    if (activeTab === "history") {
      setChatSessions(ChatSessionStore.getAllSessions(userId));
    }
  }, [activeTab, userId]);

  const handleDeleteChatSession = (sessionId: string) => {
    ChatSessionStore.deleteSession(sessionId, userId);
    setChatSessions(ChatSessionStore.getAllSessions(userId));
  };

  const handleResumeChat = (sess: ChatSessionSummary) => {
    const counsellor = SEED_COUNSELLORS.find((c) => c.slug === sess.counsellorSlug) || SEED_COUNSELLORS[0];
    if (onStartChat) {
      onStartChat(counsellor);
    } else {
      onNavigate({ page: "consult" });
    }
  };

  useEffect(() => {
    updateSEO({
      title: "My Profile & Saved Kundli Charts — Nakshvya",
      description: "Manage your birth details, saved family Kundlis, consultation history, and Razorpay wallet balance on Nakshvya.",
      canonicalPath: "/profile",
    });
  }, []);

  // Load real saved kundlis, session history and wallet ledger from the API
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [kpRes, sessRes, ledgerRes] = await Promise.all([
          fetch("/api/user/kundli-profiles").then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch("/api/user/sessions").then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch("/api/wallet/history").then((r) => (r.ok ? r.json() : null)).catch(() => null),
        ]);
        if (cancelled) return;

        if (kpRes && Array.isArray(kpRes.profiles) && kpRes.profiles.length > 0) {
          setSavedKundlis(
            kpRes.profiles.map((p: any) => ({
              id: String(p._id ?? p.id),
              relation: p.relation || "Self",
              name: p.name,
              gender: p.gender || "male",
              dob: p.dob,
              tob: p.tob || "12:00",
              pob: p.pob || "India",
              moonSign: p.moonSign,
              lagna: p.lagna,
              savedAt: (p.createdAt || p.savedAt || "").slice(0, 10),
            }))
          );
          setSavedKundlisFromDb(Boolean(kpRes.isDatabaseConnected));
        }

        if (sessRes && Array.isArray(sessRes.sessions) && sessRes.sessions.length > 0) {
          setPastSessions(sessRes.sessions);
        }

        if (ledgerRes && Array.isArray(ledgerRes.history) && ledgerRes.history.length > 0) {
          setLedgerHistory(ledgerRes.history);
        }
      } catch {
        // Silent — fallback seed data is already rendered
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleDeleteSavedKundli = async (id: string) => {
    if (!savedKundlisFromDb) return; // fallback seed rows are not deletable
    setSavedKundlis((prev) => prev.filter((k) => k.id !== id));
    try {
      await fetch(`/api/user/kundli-profiles/${id}`, { method: "DELETE" });
    } catch {
      // Optimistic delete already applied; server is source of truth on next load
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const updatedProfile = {
      ...userProfile,
      displayName,
      gender,
      birthDate,
      birthTime,
      birthPlace,
    };
    
    // Optimistic UI update
    onUpdateProfile(updatedProfile);
    
    // Persist to database
    try {
      await fetch("/api/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userProfile.id || "default_user",
          displayName,
          gender,
          birthDate,
          birthTime,
          birthPlace,
        }),
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to save profile to DB", err);
    }
  };

  return (
    <div className="w-full min-h-screen text-[#1A1024] pb-32 sm:pb-20">
      {/* Header */}
      <div className="bg-gradient-to-b from-amber-100/60 via-amber-50/40 to-transparent border-b border-amber-200/60 py-8 px-4">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 text-slate-950 flex items-center justify-center font-bold text-2xl shadow-md border border-amber-400">
              {displayName ? displayName.charAt(0).toUpperCase() : <User size={24} />}
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#1A1024]">
                {displayName || t("Guest User", "अतिथि उपयोगकर्ता")}
              </h1>
              <p className="text-xs text-[#5A5266] flex items-center gap-1.5 mt-0.5">
                <MapPin size={13} className="text-amber-600" /> {birthPlace || t("Location Not Set", "स्थान सेट नहीं")}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-amber-300 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 w-full sm:w-auto">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-700">
                <Wallet size={20} />
              </div>
              <div>
                <h3 className="font-bold text-[#1A1024] text-xs sm:text-sm">Wallet Balance</h3>
                <div className="text-xs text-[#5A5266]">
                  <span className="text-emerald-700 font-semibold">Free: {freeCredits.toFixed(0)}</span> |{" "}
                  <span className="text-amber-800 font-semibold">Paid: {paidCredits.toFixed(0)}</span>
                </div>
              </div>
            </div>
            <button
              onClick={onOpenWallet}
              className="w-full sm:w-auto px-4 py-2 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 text-xs font-bold hover:from-amber-400 hover:to-amber-500 transition-all shadow-sm cursor-pointer text-center"
            >
              {t("Add Funds", "रिचार्ज करें")}
            </button>
          </div>
        </div>
      </div>

      {/* Main Tabs Container */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* 3D Holographic VIP Identity Pass */}
        <div>
          <CosmicHolographicCard
            userProfile={userProfile}
            onFlexOnStory={() => onNavigate({ page: "kundli" })}
            onCompleteProfile={() => setActiveTab("details")}
          />
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-[#E8DFD0] pb-3 mb-6 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab("details")}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeTab === "details"
                ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold shadow-md"
                : "bg-white text-[#5A5266] hover:text-[#1A1024] hover:bg-amber-50 border border-[#E8DFD0]"
            }`}
          >
            <User size={14} />
            <span>{t("Birth Profile", "जन्म विवरण")}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("charts")}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeTab === "charts"
                ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold shadow-md"
                : "bg-white text-[#5A5266] hover:text-[#1A1024] hover:bg-amber-50 border border-[#E8DFD0]"
            }`}
          >
            <Sparkles size={14} />
            <span>{t("Saved Kundlis", "कुंडलियां")} ({savedKundlis.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeTab === "history"
                ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold shadow-md"
                : "bg-white text-[#5A5266] hover:text-[#1A1024] hover:bg-amber-50 border border-[#E8DFD0]"
            }`}
          >
            <History size={14} />
            <span>{t("Chat & Call History", "परामर्श इतिहास")} ({chatSessions.length + pastSessions.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("ledger")}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeTab === "ledger"
                ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold shadow-md"
                : "bg-white text-[#5A5266] hover:text-[#1A1024] hover:bg-amber-50 border border-[#E8DFD0]"
            }`}
          >
            <CreditCard size={14} />
            <span>{t("Ledger", "बहीखाता")}</span>
          </button>
        </div>

        {/* TAB 1: BIRTH PROFILE FORM */}
        {activeTab === "details" && (
          <div className="card-paper p-6 sm:p-8 max-w-2xl bg-white border border-amber-500/20 shadow-md rounded-2xl">
            <h2 className="font-display font-bold text-xl text-[#1A1024] mb-1">
              {t("Your Astrological Birth Details", "आपका ज्योतिषीय जन्म विवरण")}
            </h2>
            <p className="text-xs text-[#5A5266] mb-6">
              {t(
                "Used automatically to cast your Janma Kundli, D9 Navamsha, and transit alignments.",
                "आपकी जन्म कुंडली, नवांश एवं गोचर गणना हेतु उपयोग किया जाता है।"
              )}
            </p>

            {savedSuccess && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                <CheckCircle2 size={16} />
                <span>Birth profile saved successfully!</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#1A1024] font-semibold mb-1">{t("Full Name", "पूरा नाम")}</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD0] focus:border-amber-500 focus:outline-hidden bg-[#FAF7F2] text-[#1A1024] placeholder-[#5A5266]/60"
                  required
                />
              </div>

              <div>
                <label className="block text-[#1A1024] font-semibold mb-1">{t("Gender", "लिंग")}</label>
                <div className="grid grid-cols-3 gap-3">
                  {(["male", "female", "other"] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGender(g)}
                      className={`py-2 rounded-xl border text-xs font-semibold capitalize transition-all cursor-pointer ${
                        gender === g
                          ? "border-amber-500 bg-amber-100 text-amber-900 font-bold"
                          : "border-[#E8DFD0] bg-[#FAF7F2] text-[#5A5266] hover:text-[#1A1024]"
                      }`}
                    >
                      {g === "male" ? t("Male", "पुरुष") : g === "female" ? t("Female", "महिला") : t("Other", "अन्य")}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#1A1024] font-semibold mb-1">{t("Birth Date", "जन्मतिथि")}</label>
                  <input
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD0] focus:border-amber-500 focus:outline-hidden bg-[#FAF7F2] text-[#1A1024]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[#1A1024] font-semibold mb-1">{t("Birth Time", "जन्म समय")}</label>
                  <input
                    type="time"
                    value={birthTime}
                    onChange={(e) => setBirthTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD0] focus:border-amber-500 focus:outline-hidden bg-[#FAF7F2] text-[#1A1024]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#1A1024] font-semibold mb-1">{t("Birth Place (City, State)", "जन्म स्थान (शहर, राज्य)")}</label>
                <input
                  type="text"
                  value={birthPlace}
                  onChange={(e) => setBirthPlace(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8DFD0] focus:border-amber-500 focus:outline-hidden bg-[#FAF7F2] text-[#1A1024] placeholder-[#5A5266]/60"
                  placeholder="e.g. New Delhi, India"
                  required
                />
              </div>

              <div className="pt-4 flex flex-col-reverse sm:flex-row gap-3 sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "kundli" })}
                  className="text-xs font-bold text-amber-800 hover:text-amber-900 flex items-center justify-center sm:justify-start gap-1 py-2 cursor-pointer"
                >
                  <span>{t("Open Kundli with these details", "इन विवरणों के साथ कुंडली देखें")}</span>
                  <ExternalLink size={13} />
                </button>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all active:scale-95 cursor-pointer text-center"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 2: SAVED FAMILY KUNDLIS */}
        {activeTab === "charts" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-bold text-xl text-[#1A1024]">
                  Saved Family & Friends' Kundlis
                </h2>
                <p className="text-xs text-[#5A5266]">
                  Quickly switch between charts during consultations without re-entering details.
                </p>
              </div>
            </div>

            {savedKundlis.length === 0 ? (
              <div className="card-paper p-6 sm:p-8 text-center space-y-4 border border-amber-500/20 bg-white shadow-md rounded-2xl">
                <div className="w-14 h-14 rounded-2xl bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center mx-auto">
                  <Sparkles size={24} />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-[#1A1024]">
                    No Saved Charts Yet
                  </h3>
                  <p className="text-xs text-[#5A5266] max-w-md mx-auto mt-1 leading-relaxed">
                    Once you save charts for yourself, family members, or friends in the Kundli section, they will appear here for instant 1-tap switching during consultations.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: "kundli" })}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer inline-flex items-center gap-1.5 active:scale-95"
                >
                  <Plus size={14} />
                  <span>Generate Your Janam Kundli</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {savedKundlis.map((k) => (
                  <div
                    key={k.id}
                    className="card-paper p-5 flex flex-col justify-between bg-white border border-amber-500/20 rounded-2xl shadow-sm hover:border-amber-400"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] uppercase tracking-wider font-bold bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 rounded-md">
                          {k.relation}
                        </span>
                        <span className="text-xs text-[#5A5266]">Saved {k.savedAt}</span>
                      </div>

                      <h3 className="font-bold text-base text-[#1A1024] mb-1">{k.name}</h3>
                      <div className="text-xs text-[#5A5266] space-y-0.5 mb-3">
                        <div>DOB: {k.dob} at {k.tob}</div>
                        <div>POB: {k.pob}</div>
                        {k.moonSign && <div>Moon Sign: {k.moonSign} • Lagna: {k.lagna}</div>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-[#E8DFD0]">
                      <button
                        type="button"
                        onClick={() => onNavigate({ page: "kundli" })}
                        className="flex-1 py-2 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 font-semibold text-xs rounded-xl transition-all text-center cursor-pointer"
                      >
                        View Kundli
                      </button>
                      {savedKundlisFromDb && (
                        <button
                          type="button"
                          onClick={() => handleDeleteSavedKundli(k.id)}
                          aria-label={`Delete saved kundli for ${k.name}`}
                          title="Delete this saved kundli"
                          className="min-h-[40px] min-w-[40px] p-2 rounded-xl border border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100 transition-all cursor-pointer flex items-center justify-center"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SESSION HISTORY */}
        {activeTab === "history" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-bold text-xl text-[#1A1024]">
                  {t("Consultation & Chat History", "परामर्श एवं चैट इतिहास")}
                </h2>
                <p className="text-xs text-[#5A5266] mt-0.5">
                  {t(
                    "Resume any past AI consultation or view completed voice call summaries.",
                    "अपनी पिछली सभी चैट व कॉल परामर्श देखें और जब चाहें वहीं से बात जारी रखें।"
                  )}
                </p>
              </div>
            </div>

            {/* AI CHAT SESSIONS */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900 uppercase tracking-wider">
                <MessageSquare size={14} className="text-amber-600" />
                <span>{t("AI Chat Consultations", "एआई चैट परामर्श")} ({chatSessions.length})</span>
              </div>

              {chatSessions.length === 0 && pastSessions.length === 0 ? (
                <div className="card-paper p-8 sm:p-10 text-center space-y-4 border border-amber-500/20 bg-white shadow-md rounded-2xl">
                  <div className="w-14 h-14 rounded-2xl bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center mx-auto">
                    <MessageSquare size={24} />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base sm:text-lg text-[#1A1024]">
                      {t("No Past Consultations Found", "अभी तक कोई चैट परामर्श नहीं")}
                    </h3>
                    <p className="text-xs text-[#5A5266] max-w-md mx-auto mt-1 leading-relaxed">
                      {t(
                        "Start your first session with an AI astrologer on Vivah, Career, or Graha Dosha. Your entire conversation history will be safely preserved here.",
                        "विवाह, करियर या ग्रह दोष पर ज्योतिषी से पहला प्रश्न पूछें। आपका पूरा परामर्श इतिहास यहाँ सुरक्षित रहेगा।"
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartChat ? onStartChat(SEED_COUNSELLORS[0]) : onNavigate({ page: "consult" })}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-extrabold text-xs shadow-md transition-all cursor-pointer inline-flex items-center gap-2 active:scale-95"
                  >
                    <Sparkles size={14} />
                    <span>{t("Start Free Chat with Pandit Radheshyam", "पंडित राधेश्याम से निःशुल्क चैट शुरू करें")}</span>
                  </button>
                </div>
              ) : chatSessions.length === 0 ? (
                <p className="p-4 text-xs text-[#5A5266] bg-white rounded-xl border border-[#E8DFD0]">
                  {t("No AI chat threads yet.", "अभी तक कोई चैट थ्रेड नहीं है।")}
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {chatSessions.map((sess) => (
                    <div
                      key={sess.id}
                      className="p-4 sm:p-5 rounded-2xl bg-white border border-amber-500/20 hover:border-amber-400 transition-all shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start sm:items-center gap-3.5">
                        <img
                          src={sess.counsellorPortrait}
                          alt={sess.counsellorName}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-xl object-cover border border-amber-300 shrink-0"
                        />
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-sm sm:text-base text-[#1A1024]">
                              {sess.title || "Vedic Consultation"}
                            </h4>
                            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                              {sess.counsellorName}
                            </span>
                          </div>
                          <p className="text-xs text-[#5A5266] line-clamp-1 max-w-lg">
                            {sess.preview || "No messages yet"}
                          </p>
                          <div className="text-[11px] text-[#5A5266] flex items-center gap-2">
                            <span>
                              {new Date(sess.updatedAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                            <span>•</span>
                            <span>{sess.messageCount} messages</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        <button
                          type="button"
                          onClick={() => handleResumeChat(sess)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer active:scale-95"
                        >
                          <MessageSquare size={13} />
                          <span>{t("Resume Chat", "चैट जारी रखें")}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteChatSession(sess.id)}
                          title="Delete this chat history"
                          className="p-2 rounded-xl border border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100 transition-all cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* VOICE CALLS SECTION */}
            {pastSessions.length > 0 && (
              <div className="card-paper p-6 sm:p-8 space-y-4 bg-white border border-amber-500/20 rounded-2xl shadow-sm">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-900 uppercase tracking-wider">
                  <Phone size={14} className="text-amber-600" />
                  <span>{t("Voice Call Records", "ऑडियो कॉल विवरण")} ({pastSessions.length})</span>
                </div>

                <div className="divide-y divide-[#E8DFD0]">
                  {pastSessions.map((sess) => (
                    <div
                      key={sess.id}
                      className="py-4 flex items-center justify-between gap-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={sess.counsellorPortrait}
                          alt={sess.counsellorName}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-xl object-cover border border-amber-300"
                        />
                        <div>
                          <h4 className="font-bold text-xs sm:text-sm text-[#1A1024]">
                            {sess.counsellorName}
                          </h4>
                          <div className="text-xs text-[#5A5266] flex items-center gap-2 mt-0.5">
                            <span className="flex items-center gap-1 font-semibold text-amber-700">
                              <Phone size={12} />
                              <span>CALL</span>
                            </span>
                            <span>•</span>
                            <span>{sess.date}</span>
                            <span>•</span>
                            <span>{sess.durationMinutes} mins</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-bold text-sm text-[#1A1024]">
                          ₹{sess.amountCharged}
                        </span>
                        <span className="block text-[10px] text-emerald-700 font-medium">
                          Completed
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: TRANSACTION LEDGER */}
        {activeTab === "ledger" && (
          <div className="card-paper p-6 sm:p-8 bg-white border border-amber-500/20 rounded-2xl shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-xl text-[#1A1024]">
                Wallet Transactions & Razorpay Invoices
              </h2>
              <button
                type="button"
                onClick={onOpenWallet}
                className="px-3.5 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs rounded-xl cursor-pointer shadow-sm hover:from-amber-400 hover:to-amber-500 transition-all"
              >
                + Recharge Wallet
              </button>
            </div>

            <div className="overflow-x-auto">
              {ledgerHistory.length === 0 ? (
                <p className="py-10 text-center text-xs text-[#5A5266]">
                  Abhi tak koi transaction nahi hui. Recharge karne par yahan aapka real Razorpay ledger dikhega.
                </p>
              ) : (
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[#E8DFD0] text-[#5A5266] bg-[#FAF7F2]">
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Description</th>
                    <th className="py-2.5 px-3">Method</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8DFD0]">
                  {ledgerHistory.map((item, idx) => (
                    <tr key={idx} className="hover:bg-amber-50/40 transition-colors">
                      <td className="py-3 px-3 text-[#5A5266]">{item.date}</td>
                      <td className="py-3 px-3 font-semibold text-[#1A1024]">{item.type}</td>
                      <td className="py-3 px-3 text-[#5A5266]">{item.paymentMethod}</td>
                      <td className="py-3 px-3">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                          {item.status}
                        </span>
                      </td>
                      <td
                        className={`py-3 px-3 text-right font-bold ${
                          item.amount.startsWith("+") ? "text-emerald-700" : "text-amber-800"
                        }`}
                      >
                        {item.amount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
