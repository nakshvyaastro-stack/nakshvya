/**
 * AiChatClient — AI-powered astrologer chat interface.
 *
 * Architecture:
 *   Hooks: useVoiceInput, useTTSPlayback (extracted to src/hooks/)
 *   Sub-components: ChatInputBar, PaymentPromptModal (extracted to src/components/chat/)
 *   Constants: CHAT_FREE_MESSAGE_QUOTA, TTS_AUTO_PLAY_MAX_CHARS (from src/lib/constants.ts)
 *   Errors: createLogger (from src/lib/errorLogger.ts)
 */

import { useState, useRef, useEffect, useCallback } from "react";
import {
  ArrowLeft,
  Send,
  Phone,
  Mic,
  MicOff,
  Volume2,
  Sparkles,
  ShieldCheck,
  Check,
  Square,
  Clock,
  Wallet,
  Cpu,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Layers,
  CheckCircle2,
  Coins,
  Calculator,
  PanelLeft,
  Plus,
  X,
  UserCheck
} from "lucide-react";
import type { Counsellor, UserProfile, ChatMessage, KundliData, OrchestratorTrace, WhyThisConclusionData } from "../types";
import { executeOrchestratorPipeline } from "../lib/orchestrator/orchestrator";
import { AICreditManager } from "../lib/orchestrator/creditManager";
import WhyThisConclusionModal from "./WhyThisConclusionModal";
import { generateRuleConclusion } from "../lib/vedicEngine/whyThisConclusionHelper";
import { useVoiceInput } from "../hooks/useVoiceInput";
import { useTTSPlayback } from "../hooks/useTTSPlayback";
import { ChatInputBar } from "./chat/ChatInputBar";
import { PaymentPromptModal } from "./chat/PaymentPromptModal";
import { ChatHistorySidebar } from "./chat/ChatHistorySidebar";
import { ChatSessionStore, type ChatSessionSummary } from "../lib/chatSessionStore";
import { SEED_COUNSELLORS } from "../data/counsellors";
import { createLogger } from "../lib/errorLogger";
import {
  CHAT_FREE_MESSAGE_QUOTA,
  CHAT_MESSAGES_PER_PACK,
  TTS_AUTO_PLAY_MAX_CHARS,
} from "../lib/constants";
import { useAuth } from "@/src/lib/auth/AuthContext";
import { ChatService } from "../services/chat.service";
import { useLanguage } from "../lib/languageContext";

const log = createLogger("AiChatClient");

// ─── Quick suggestion chips shown for first few messages ─────────────────────
const QUICK_QUESTIONS_EN = [
  "Which is the most auspicious Rajyoga in my Kundli?",
  "When will I get a major career breakthrough?",
  "Is there any Manglik dosha or Sade Sati affecting me?",
  "Which gemstone is most auspicious for my Lagna?",
  "How will my upcoming Mahadasha transit treat me?",
];

const QUICK_QUESTIONS_HI = [
  "मेरी कुंडली में कौन सा सर्वाधिक शुभ राजयोग बना हुआ है?",
  "करियर और आजीविका में उन्नति व प्रमोशन कब मिलेगा?",
  "क्या मुझपर कोई मांगलिक दोष या साढ़े साती का प्रभाव है?",
  "मेरे लग्न और राशि के अनुसार सबसे शुभ रत्न कौन सा है?",
  "मेरी आगामी विंशोत्तरी महादशा का समय कैसा फल देगा?",
];

// ─── Props ────────────────────────────────────────────────────────────────────
interface AiChatClientProps {
  counsellor: Counsellor;
  userProfile: UserProfile;
  kundli: KundliData | null;
  freeCredits: number;
  paidCredits: number;
  onBack: () => void;
  onStartCall: (counsellor: Counsellor) => void;
  onDeductChat: (cost?: number) => boolean;
  onOpenWallet: () => void;
  onOpenOrchestrator: (trace?: OrchestratorTrace) => void;
  onOpenOnboarding?: () => void;
  onSwitchCounsellor?: (counsellor: Counsellor) => void;
  onBrowseRealAstrologers?: () => void;
  realAstrologers?: Counsellor[];
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function AiChatClient({
  counsellor,
  userProfile,
  kundli,
  freeCredits,
  paidCredits,
  onBack,
  onStartCall,
  onDeductChat,
  onOpenWallet,
  onOpenOrchestrator,
  onOpenOnboarding,
  onSwitchCounsellor,
  onBrowseRealAstrologers,
  realAstrologers = [],
}: AiChatClientProps) {
  const { dict, t, isHi, language } = useLanguage();
  const { getToken, userId: authUserId } = useAuth();
  const userId = authUserId || userProfile.id || "guest";
  const quickQuestions = isHi ? QUICK_QUESTIONS_HI : QUICK_QUESTIONS_EN;
  const isFreeConsult = counsellor.pricePerMin === 0;
  const isHumanAstro = counsellor.isAI === false;

  // ── ChatGPT-Style History Sidebar state ──────────────────────────────────────
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth >= 1024;
    }
    return false;
  });

  const [sessions, setSessions] = useState<ChatSessionSummary[]>(() => {
    return ChatSessionStore.getAllSessions(userId);
  });

  const [currentSessionId, setCurrentSessionId] = useState<string>(() => {
    const list = ChatSessionStore.getAllSessions(userId);
    const match = list.find((s) => s.counsellorSlug === counsellor.slug);
    if (match) return match.id;
    const created = ChatSessionStore.createSession(counsellor, userProfile, userId);
    return created.session.id;
  });

  // ── Messages state ──────────────────────────────────────────────────────────
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const list = ChatSessionStore.getAllSessions(userId);
    const match = list.find((s) => s.counsellorSlug === counsellor.slug);
    if (match) {
      const saved = ChatSessionStore.getSessionMessages(match.id);
      if (saved.length > 0) return saved;
    }
    return [ChatSessionStore.createWelcomeMessage(counsellor, userProfile)];
  });

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [sessionDuration, setSessionDuration] = useState(0);
  const [expandedTraceId, setExpandedTraceId] = useState<string | null>(null);
  const [creditProfile, setCreditProfile] = useState(AICreditManager.getProfile);
  const [whyModalData, setWhyModalData] = useState<WhyThisConclusionData | null>(null);

  // ── Quota / payment state ───────────────────────────────────────────────────
  /** Total messages user has sent this session */
  const [userMessageCount, setUserMessageCount] = useState(0);
  /** Current quota ceiling (starts at free quota, +10 per paid pack) */
  const [messageQuota, setMessageQuota] = useState(CHAT_FREE_MESSAGE_QUOTA);
  const [showPaymentPrompt, setShowPaymentPrompt] = useState(false);
  const [isRealGuruSuggestionDismissed, setIsRealGuruSuggestionDismissed] = useState(false);

  const sentUserMessageCount = messages.filter((m) => m.role === "user").length;
  const shouldSuggestRealAstroguru =
    !isHumanAstro &&
    sentUserMessageCount >= 4 &&
    !isTyping &&
    !isRealGuruSuggestionDismissed;

  const suggestedRealAstros = realAstrologers
    .filter((c) => c.isAI === false)
    .sort((a, b) => Number(b.waitMinutes === 0) - Number(a.waitMinutes === 0))
    .slice(0, 2);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Reset suggestion dismissal when switching sessions or counsellors
  useEffect(() => {
    setIsRealGuruSuggestionDismissed(false);
  }, [currentSessionId, counsellor.slug]);

  // Sync session when counsellor changes
  useEffect(() => {
    const list = ChatSessionStore.getAllSessions(userId);
    setSessions(list);
    const match = list.find((s) => s.counsellorSlug === counsellor.slug);
    if (match) {
      setCurrentSessionId(match.id);
      const saved = ChatSessionStore.getSessionMessages(match.id);
      setMessages(
        saved.length > 0
          ? saved
          : [ChatSessionStore.createWelcomeMessage(counsellor, userProfile)]
      );
    } else {
      const created = ChatSessionStore.createSession(counsellor, userProfile, userId);
      setCurrentSessionId(created.session.id);
      setMessages(created.initialMessages);
      setSessions(ChatSessionStore.getAllSessions(userId));
    }
    setUserMessageCount(0);
  }, [counsellor.slug, userId]);

  // ── Session actions (ChatGPT style) ──────────────────────────────────────────
  const handleNewChat = useCallback(() => {
    const created = ChatSessionStore.createSession(counsellor, userProfile, userId);
    setCurrentSessionId(created.session.id);
    setMessages(created.initialMessages);
    setSessions(ChatSessionStore.getAllSessions(userId));
    setUserMessageCount(0);
    setSessionDuration(0);
  }, [counsellor, userProfile, userId]);

  const handleSelectSession = useCallback(
    (sessionId: string) => {
      if (sessionId === currentSessionId) return;

      const targetSession = sessions.find((s) => s.id === sessionId);
      if (!targetSession) return;

      if (targetSession.counsellorSlug !== counsellor.slug) {
        const targetCounsellor = SEED_COUNSELLORS.find(
          (c) => c.slug === targetSession.counsellorSlug
        );
        if (targetCounsellor && onSwitchCounsellor) {
          onSwitchCounsellor(targetCounsellor);
          return;
        }
      }

      const loaded = ChatSessionStore.getSessionMessages(sessionId);
      setCurrentSessionId(sessionId);
      setMessages(
        loaded.length > 0
          ? loaded
          : [ChatSessionStore.createWelcomeMessage(counsellor, userProfile)]
      );
      setUserMessageCount(0);
    },
    [currentSessionId, sessions, counsellor, userProfile, onSwitchCounsellor]
  );

  const handleDeleteSession = useCallback(
    (sessionId: string) => {
      ChatSessionStore.deleteSession(sessionId, userId);
      const updatedList = ChatSessionStore.getAllSessions(userId);
      setSessions(updatedList);

      if (sessionId === currentSessionId) {
        const nextMatch = updatedList.find((s) => s.counsellorSlug === counsellor.slug);
        if (nextMatch) {
          setCurrentSessionId(nextMatch.id);
          const msgs = ChatSessionStore.getSessionMessages(nextMatch.id);
          setMessages(
            msgs.length > 0
              ? msgs
              : [ChatSessionStore.createWelcomeMessage(counsellor, userProfile)]
          );
        } else {
          const created = ChatSessionStore.createSession(counsellor, userProfile, userId);
          setCurrentSessionId(created.session.id);
          setMessages(created.initialMessages);
          setSessions(ChatSessionStore.getAllSessions(userId));
        }
        setUserMessageCount(0);
        setSessionDuration(0);
      }
    },
    [currentSessionId, userId, counsellor, userProfile]
  );

  const handleRenameSession = useCallback(
    (sessionId: string, newTitle: string) => {
      ChatSessionStore.renameSession(sessionId, newTitle, userId);
      setSessions(ChatSessionStore.getAllSessions(userId));
    },
    [userId]
  );

  // ── Voice input (Sarvam STT + browser fallback) ─────────────────────────────
  const { isListening, isTranscribing, toggleVoiceInput } = useVoiceInput({
    onTranscript: (text) => setInput((prev) => (prev ? `${prev} ${text}` : text)),
  });

  // ── TTS playback (Sarvam TTS + browser SpeechSynthesis fallback) ────────────
  const { speechActiveId, togglePlayAudio } = useTTSPlayback({
    counsellorGender: counsellor.gender,
    counsellorName: counsellor.name,
  });

  // ── Auto-scroll on new messages ─────────────────────────────────────────────
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  // Sync profile on mount
  useEffect(() => {
    AICreditManager.syncProfileAsync().then(setCreditProfile);
  }, []);

  // ── Polling for Live Real Human Astrologer Replies & Auto-Send Kundali Card ───
  const kundliCardSentRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isHumanAstro) return;

    const sendInitialKundliCard = async () => {
      if (kundliCardSentRef.current === counsellor.slug) return;
      if (!userProfile.birthDate) return;
      kundliCardSentRef.current = counsellor.slug;
      try {
        await fetch("/api/chat/human", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: counsellor.slug,
            type: "kundli_card",
            message: "Kundali & Birth Details",
            kundliProfile: {
              name: userProfile.displayName || "Seeker",
              birthDate: userProfile.birthDate,
              birthTime: userProfile.birthTime || "12:00 PM",
              birthPlace: userProfile.birthPlace || "",
              gender: userProfile.gender || "",
            },
          }),
        });
      } catch {
        // Ignore silent kundli card error
      }
    };

    const pollRealAstroReplies = async () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      try {
        const res = await fetch(`/api/chat/human?slug=${encodeURIComponent(counsellor.slug)}`, {
          credentials: "include",
          cache: "no-store",
        });
        const data = await res.json();
        if (data.status === "ok" && Array.isArray(data.messages)) {
          const hasKundliCard = data.messages.some((m: any) => m.intentLabel === "kundli_card");
          if (!hasKundliCard && userProfile.birthDate) {
            sendInitialKundliCard();
          }

          const assistantMsgs = data.messages.filter((m: any) => m.role === "assistant");
          if (assistantMsgs.length > 0) {
            setMessages((prev) => {
              const prevIds = new Set(prev.map((m) => m.id));
              const newMsgsToAdd: ChatMessage[] = [];
              assistantMsgs.forEach((am: any) => {
                const msgId = am._id ? String(am._id) : `astro-${new Date(am.timestamp).getTime()}-${am.content.slice(0, 16)}`;
                if (!prevIds.has(msgId)) {
                  newMsgsToAdd.push({
                    id: msgId,
                    role: "assistant",
                    content: am.content,
                    timestamp: new Date(am.timestamp).getTime(),
                  });
                }
              });
              if (newMsgsToAdd.length > 0) {
                setIsTyping(false);
                const updated = [...prev, ...newMsgsToAdd];
                ChatSessionStore.saveSession(currentSessionId, updated, counsellor, userId);
                return updated;
              }
              return prev;
            });
          }
        }
      } catch {
        // Ignore poll error
      }
    };

    pollRealAstroReplies();
    const interval = setInterval(pollRealAstroReplies, 1500);
    return () => clearInterval(interval);
  }, [isHumanAstro, counsellor, currentSessionId, userId]);

  // ── Session timer ───────────────────────────────────────────────────────────
  useEffect(() => {
    const timer = setInterval(() => setSessionDuration((prev) => prev + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  // ── Send message ────────────────────────────────────────────────────────────
  const handleSendMessage = useCallback(
    async (textToSend?: string) => {
      const content = (textToSend || input).trim();
      if (!content || isTyping) return;

      // Check quota ceiling & deduct credit ONLY if this consultation is NOT free
      if (!isFreeConsult) {
        if (userMessageCount >= messageQuota) {
          setShowPaymentPrompt(true);
          return;
        }
        if (!onDeductChat(counsellor.pricePerMin)) {
          setShowPaymentPrompt(true);
          return;
        }
      }

      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content,
        timestamp: Date.now(),
      };

      const updatedAfterUser = [...messages, userMessage];
      setMessages(updatedAfterUser);
      setInput("");
      setIsTyping(true);
      setUserMessageCount((prev) => prev + 1);

      // Persist user query to session store immediately
      ChatSessionStore.saveSession(currentSessionId, updatedAfterUser, counsellor, userId);
      setSessions(ChatSessionStore.getAllSessions(userId));

      // REAL HUMAN ASTROLOGER MODE: NEVER call AI/LLM — queue message for real astrologer
      if (isHumanAstro) {
        try {
          const res = await fetch("/api/chat/human", {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              slug: counsellor.slug,
              message: content,
              pricePerMin: counsellor.pricePerMin,
            }),
          });
          const data = await res.json().catch(() => ({}));
          if (res.status === 402 || data.requiresRecharge) {
            setShowPaymentPrompt(true);
          } else if (!res.ok) {
            const errMsg: ChatMessage = {
              id: `err-${Date.now()}`,
              role: "assistant",
              content:
                res.status === 401
                  ? t("Please sign in to send messages to the astrologer.", "ज्योतिषी को संदेश भेजने के लिए कृपया साइन इन करें।")
                  : data.error || t("Could not deliver message. Please try again.", "संदेश भेजा नहीं जा सका। कृपया पुनः प्रयास करें।"),
              timestamp: Date.now(),
            };
            const withErr = [...updatedAfterUser, errMsg];
            setMessages(withErr);
          }
        } catch (err) {
          log.error(err, "handleSendMessage:human", { counsellorSlug: counsellor.slug });
        } finally {
          setIsTyping(false);
        }
        return;
      }

      try {
        const pipelineResult = await executeOrchestratorPipeline(
          content,
          counsellor,
          userProfile,
          kundli,
          async (payload) => {
            const payloadMessages = updatedAfterUser.map((m) => ({
              role: m.role,
              content: m.content,
            }));

            const resData = await ChatService.sendMessage({
              messages: payloadMessages,
              counsellor: {
                slug: counsellor.slug,
                name: counsellor.name,
                isAI: counsellor.isAI !== false,
                pricePerMin: counsellor.pricePerMin,
                specialties: counsellor.specialties,
                languages: counsellor.languages,
                experienceYears: counsellor.experienceYears,
                hometown: counsellor.hometown,
                personaPrompt: counsellor.personaPrompt,
                signature: counsellor.signature,
              },
              profile: userProfile,
              prunedFacts: payload.prunedChartFacts,
              matchedRules: payload.matchedRules,
              language,
            }, getToken);
            return resData?.text
              ? { text: resData.text, provider: resData.provider, model: resData.model }
              : (isHi ? "नमस्ते! ग्रह और नक्षत्र आपके पक्ष में संरेखित हो रहे हैं।" : "Namaste. Graha aapke paksh mein hain.");
          }
        );

        const updatedCredits = await AICreditManager.recordTransactionAsync(pipelineResult.trace);
        setCreditProfile(updatedCredits);

        const assistantMessage: ChatMessage = {
          id: `astrologer-${Date.now()}`,
          role: "assistant",
          content: pipelineResult.replyText,
          timestamp: Date.now(),
          trace: pipelineResult.trace,
        };

        const updatedAfterAssistant = [...updatedAfterUser, assistantMessage];
        setMessages(updatedAfterAssistant);
        ChatSessionStore.saveSession(currentSessionId, updatedAfterAssistant, counsellor, userId);
        setSessions(ChatSessionStore.getAllSessions(userId));

        // Auto-play TTS for short responses only
        if (pipelineResult.replyText.length < TTS_AUTO_PLAY_MAX_CHARS) {
          togglePlayAudio(assistantMessage.id, pipelineResult.replyText);
        }
      } catch (err) {
        log.error(err, "handleSendMessage", { counsellorSlug: counsellor.slug });
        const errorMsg: ChatMessage = {
          id: `error-${Date.now()}`,
          role: "assistant",
          content: "Kshama karein, sampark mein thoda vilamb hua. Kripya apna prashna punah poochein.",
          timestamp: Date.now(),
        };
        const updatedAfterError = [...updatedAfterUser, errorMsg];
        setMessages(updatedAfterError);
        ChatSessionStore.saveSession(currentSessionId, updatedAfterError, counsellor, userId);
        setSessions(ChatSessionStore.getAllSessions(userId));
      } finally {
        setIsTyping(false);
      }
    },
    [input, isTyping, userMessageCount, messageQuota, messages, counsellor, userProfile, kundli, onDeductChat, togglePlayAudio, currentSessionId, userId]
  );

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // ─── Render ──────────────────────────────────────────────────────────────────
  return (
    <div id="ai-chat-root" className="flex h-full w-full overflow-hidden bg-[#060913]">
      {/* ── ChatGPT-Style History Sidebar ──────────────────────────────────── */}
      <ChatHistorySidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        sessions={sessions}
        activeSessionId={currentSessionId}
        currentCounsellorSlug={counsellor.slug}
        currentCounsellorName={counsellor.name}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
        onDeleteSession={handleDeleteSession}
        onRenameSession={handleRenameSession}
        freeCredits={freeCredits}
        paidCredits={paidCredits}
        onOpenWallet={onOpenWallet}
      />

      {/* ── Main Chat Conversation View ──────────────────────────────────────── */}
      <div id="ai-chat-view" className="relative flex flex-col flex-1 h-full min-w-0 bg-[#060913] text-slate-100">

        {/* ── Header ────────────────────────────────────────────────────────────── */}
        <header className="shrink-0 bg-[#070b18]/95 backdrop-blur-md border-b border-amber-500/30 p-3 px-4 shadow-md z-10">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Sidebar toggle button (ChatGPT style) */}
              <button
                id="btn-chat-sidebar-toggle"
                type="button"
                onClick={() => setIsSidebarOpen((prev) => !prev)}
                className={`p-1.5 sm:p-2 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 ${
                  isSidebarOpen
                    ? "bg-amber-500/20 border-amber-500/50 text-amber-300"
                    : "bg-slate-900/90 border-slate-700/80 hover:border-amber-500/40 text-slate-300 hover:text-white"
                }`}
                title={isSidebarOpen ? "Hide history sidebar" : "Consultation History (ChatGPT style)"}
                aria-label="Toggle consultation history"
              >
                <PanelLeft size={17} />
                <span className="hidden lg:inline text-xs font-medium">History</span>
              </button>

              {/* Quick "+ New Chat" button */}
              <button
                id="btn-quick-new-chat"
                type="button"
                onClick={handleNewChat}
                className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-500/40 text-slate-300 hover:text-amber-300 text-xs font-medium transition-all cursor-pointer flex items-center gap-1"
                title="Start fresh consultation (+ New Chat)"
                aria-label="Start new consultation"
              >
                <Plus size={15} className="text-amber-400" />
                <span className="hidden sm:inline">New Chat</span>
              </button>

              <button
                id="btn-chat-back"
                type="button"
                onClick={onBack}
                className="p-1.5 rounded-full hover:bg-slate-800 text-slate-200 transition-colors cursor-pointer"
                title="Back to Astrologers"
                aria-label="Go back to astrologers list"
              >
                <ArrowLeft size={18} />
              </button>

            <div className="relative">
              <div className="w-10 h-10 rounded-full overflow-hidden border border-amber-500/40 bg-slate-900">
                <img
                  src={counsellor.portrait}
                  alt={counsellor.name}
                  className="w-full h-full object-cover object-top"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(counsellor.name)}&background=1e293b&color=cbd5e1`;
                  }}
                />
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-[#070b18]" aria-label="Online" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <h3 className="font-display font-bold text-xs sm:text-sm text-slate-100 leading-tight truncate max-w-[85px] sm:max-w-none">
                  {counsellor.name}
                </h3>
                <ShieldCheck size={13} className="text-emerald-400 shrink-0" aria-label="Verified astrologer" />
                {counsellor.isAI ? (
                  <span className="hidden xs:inline-flex items-center gap-0.5 rounded-full bg-slate-800/80 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-slate-300 border border-slate-700 shrink-0">
                    🤖 AI
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-bold tracking-wider text-emerald-300 border border-emerald-500/30 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Real Astrologer
                  </span>
                )}
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-300 flex items-center gap-1.5">
                <span className="text-emerald-400 font-medium">Online</span>
                <span>•</span>
                <span>{t("FREE", "निःशुल्क")}</span>
              </p>
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/50 text-[11px] sm:text-xs font-bold text-emerald-300 shadow-sm">
              <Sparkles size={12} className="text-emerald-400" />
              <span>{t("FREE CONSULTATION", "निःशुल्क परामर्श")}</span>
            </div>

            {(counsellor.isAI || Boolean(counsellor.phone)) && (
              <button
                id="btn-switch-to-call"
                type="button"
                onClick={() => {
                  if (isHumanAstro && counsellor.phone) {
                    window.location.href = `tel:${counsellor.phone.replace(/\s+/g, "")}`;
                    return;
                  }
                  onStartCall(counsellor);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3 py-1.5 transition-all shadow-xs cursor-pointer"
              >
                <Phone size={13} />
                <span className="hidden sm:inline">{t("Call", "कॉल")}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ── Kundli Context Bar ────────────────────────────────────────────────── */}
      <div className="bg-slate-900/90 border-b border-amber-500/20 py-1.5 px-4 text-xs text-slate-300">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 truncate">
            <Sparkles size={13} className="text-amber-400 shrink-0" />
            <span className="truncate">
              {userProfile.birthDate && userProfile.isProfileComplete && kundli ? (
                <>
                  Kundli: <strong className="text-slate-100">{userProfile.displayName || "Client"}</strong>
                  {` (${kundli.lagna} Lagna • ${kundli.moonSign} Rashi)`}
                </>
              ) : (
                <span className="flex items-center gap-1">
                  <span>Kundli:</span>
                  <span className="font-semibold text-amber-400">Birth Details Not Set</span>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={onOpenOnboarding}
                    className="text-cyan-400 hover:underline font-bold cursor-pointer"
                  >
                    Set Date of Birth for Natal Chart
                  </button>
                </span>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* ── Messages Scroll Area ──────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 max-w-4xl mx-auto w-full">

        {/* AI Disclaimer */}
        {counsellor.isAI && (
          <div className="p-3 mb-4 rounded-xl bg-slate-800/50 border border-slate-700 text-xs text-slate-300 flex items-start gap-2 shadow-sm text-center justify-center">
            <Sparkles size={14} className="text-amber-400 shrink-0 mt-0.5" />
            <p>
              <strong>Disclaimer:</strong> You are chatting with an <strong className="text-amber-400">AI Astrologer</strong>, not a human. Predictions are algorithmically generated based on Vedic principles and should not replace professional, legal, or medical advice.
            </p>
          </div>
        )}

        {/* Missing profile banner */}
        {(!userProfile.birthDate || !userProfile.isProfileComplete) && (
          <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-xs text-amber-200 flex items-center justify-between gap-3 shadow-xs my-2">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-amber-400 shrink-0" />
              <span>
                <strong className="text-amber-300">Birth details missing.</strong> Set your Date of Birth for Lagna, Rashi & Dasha calculations.
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="btn-saffron text-xs px-3 py-1.5 shrink-0 cursor-pointer"
            >
              Set Birth Details
            </button>
          </div>
        )}

        {/* Message list */}
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          const isPlaying = speechActiveId === msg.id;
          const isTraceExpanded = expandedTraceId === msg.id;

          return (
            <div key={msg.id} className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
              <div
                className={`max-w-[88%] sm:max-w-[80%] rounded-2xl p-3.5 sm:p-4 text-sm leading-relaxed shadow-md transition-all ${
                  isUser
                    ? "bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-medium rounded-tr-xs"
                    : "bg-slate-900/90 text-slate-100 border border-amber-500/25 rounded-tl-xs"
                }`}
              >
                {!isUser && (
                  <div className="flex items-center justify-between gap-2 mb-1.5 pb-1 border-b border-slate-800">
                    <span className="font-display font-bold text-xs text-amber-400">
                      {counsellor.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => togglePlayAudio(msg.id, msg.content)}
                      className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
                      aria-label={isPlaying ? "Stop audio" : "Play voice note"}
                    >
                      {isPlaying ? (
                        <>
                          <Square size={11} className="text-rose-400 fill-current" />
                          <span className="text-rose-400 font-medium">Stop</span>
                        </>
                      ) : (
                        <>
                          <Volume2 size={12} className="text-cyan-400" />
                          <span>Voice Note</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                <p className="whitespace-pre-wrap">{msg.content}</p>

                {/* Evidence & Telemetry Inspector */}
                {/* Vedic Shastric Evidence */}
                {!isUser && msg.trace && msg.trace.matchedRules && msg.trace.matchedRules.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-slate-800">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-300 border border-amber-500/30">
                          <Sparkles size={11} className="text-amber-400" />
                          <span>वैदिक ज्योतिष प्रमाण (Verified Shastra)</span>
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setExpandedTraceId(isTraceExpanded ? null : msg.id)}
                        className="text-[10px] text-slate-400 hover:text-amber-300 flex items-center gap-1 font-medium cursor-pointer transition-colors"
                        aria-expanded={isTraceExpanded}
                      >
                        <BookOpen size={11} />
                        <span>{isTraceExpanded ? "श्लोक छिपाएं" : "शास्त्र प्रमाण देखें (View Sloka)"}</span>
                        {isTraceExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                      </button>
                    </div>

                    {isTraceExpanded && (
                      <div className="mt-2 p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] space-y-2 animate-in fade-in">
                        <div className="text-amber-300 font-semibold text-[10px] uppercase tracking-wider">
                          संबद्ध शास्त्रीय सूत्र (Classical Shastra Citations):
                        </div>
                        {msg.trace.matchedRules.map((rule, rIdx) => (
                          <div key={rIdx} className="bg-slate-950 p-2.5 rounded-xl border border-amber-500/30 text-slate-100">
                            <div className="font-bold text-amber-400 text-[11px]">
                              {rule.sourceText} — {rule.chapter} ({rule.verse})
                            </div>
                            {rule.sanskritSloka && (
                              <div className="font-serif italic text-amber-200 my-0.5 text-[11px]">
                                &ldquo;{rule.sanskritSloka}&rdquo;
                              </div>
                            )}
                            <div className="text-[10px] text-slate-300">{rule.purport}</div>
                            <div className="flex items-center justify-between mt-1.5 pt-1.5 border-t border-amber-500/20">
                              <button
                                type="button"
                                onClick={() => setWhyModalData(generateRuleConclusion(rule, kundli))}
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 hover:text-emerald-300 cursor-pointer"
                              >
                                <Calculator size={11} />
                                <span>प्रमाण व गणना (Show Me Why)</span>
                              </button>
                              <span className="text-[9px] text-amber-400/70 font-serif">प्रमाणित सूत्र</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className={`mt-1.5 flex items-center justify-end gap-1 text-[10px] ${isUser ? "text-white/70" : "text-slate-400"}`}>
                  <span>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                  {isUser && <Check size={12} className="text-white/80" />}
                </div>
              </div>
            </div>
          );
        })}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-amber-200 bg-slate-900 border border-amber-500/30 p-2.5 px-4 rounded-xl w-fit shadow-xs animate-pulse">
            <Sparkles size={14} className="text-amber-400 animate-spin" />
            <span>आचार्य जी आपकी जन्म पत्रिका का विश्लेषण कर रहे हैं...</span>
          </div>
        )}

        {/* Transcribing indicator */}
        {isTranscribing && (
          <div className="flex items-center gap-2 text-xs text-amber-300 font-semibold bg-amber-500/20 border border-amber-500/40 p-2.5 px-4 rounded-xl w-fit shadow-xs animate-pulse">
            <Mic size={14} className="animate-spin text-amber-400" />
            <span>आपकी वाणी को सुना जा रहा है...</span>
          </div>
        )}

        {/* AI Suggestion to consult a Real Astroguru after 4+ user messages */}
        {shouldSuggestRealAstroguru && (
          <div
            id="ai-real-astroguru-suggestion"
            className="relative rounded-2xl bg-gradient-to-br from-amber-500/15 via-slate-900/95 to-emerald-500/10 border border-amber-500/45 p-4 shadow-lg space-y-3"
          >
            <button
              type="button"
              onClick={() => setIsRealGuruSuggestionDismissed(true)}
              className="absolute top-3 right-3 p-1 rounded-full text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Dismiss suggestion"
            >
              <X size={15} />
            </button>

            <div className="flex items-start gap-3 pr-6">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shrink-0 mt-0.5">
                <UserCheck size={18} className="text-amber-400" />
              </div>
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  <Sparkles size={10} />
                  {t("AI Suggestion", "AI सुझाव")}
                </span>
                <p className="text-sm font-semibold text-slate-100 leading-snug">
                  {t(
                    "For deeper & more accurate guidance, chat with a Real Astroguru!",
                    "बेहतर और गहन जानकारी के लिए हमारे Real Astroguru से चैट करें!"
                  )}
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {t(
                    "You've explored initial insights with AI. Connect with a verified human Astroguru for personalized Kundli analysis and exact remedies.",
                    "AI से प्रारंभिक जानकारी के बाद, सटीक कुंडली विश्लेषण और व्यक्तिगत उपाय के लिए प्रमाणित रियल एस्ट्रोगुरु से जुड़ें।"
                  )}
                </p>
              </div>
            </div>

            {suggestedRealAstros.length > 0 && onSwitchCounsellor && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {suggestedRealAstros.map((astro) => (
                  <button
                    key={astro.slug}
                    type="button"
                    onClick={() => onSwitchCounsellor(astro)}
                    className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-emerald-500/30 hover:border-emerald-400/60 transition-all text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative shrink-0">
                        <img
                          src={astro.portrait}
                          alt={astro.name}
                          className="w-9 h-9 rounded-full object-cover object-top border border-emerald-500/40"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(astro.name)}&background=1e293b&color=cbd5e1`;
                          }}
                        />
                        {astro.waitMinutes === 0 && (
                          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-slate-950" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-100 truncate group-hover:text-emerald-300 transition-colors">
                          {astro.name}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {astro.waitMinutes === 0 ? t("Online Now", "अभी ऑनलाइन") : t("Verified Astroguru", "प्रमाणित एस्ट्रोगुरु")}
                          {" • "}
                          {astro.pricePerMin === 0 ? t("FREE", "निःशुल्क") : `₹${astro.pricePerMin}/min`}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 px-2.5 py-1 rounded-lg bg-emerald-600 group-hover:bg-emerald-500 text-white text-[11px] font-semibold transition-colors">
                      {t("Chat", "चैट करें")}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <button
                id="btn-suggest-real-astroguru"
                type="button"
                onClick={() => {
                  if (onBrowseRealAstrologers) {
                    onBrowseRealAstrologers();
                  } else {
                    onBack();
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                <UserCheck size={14} />
                <span>
                  {suggestedRealAstros.length > 0
                    ? t("Explore All Real Astrogurus", "सभी Real Astroguru देखें")
                    : t("Chat with Real Astroguru", "Real Astroguru से चैट करें")}
                </span>
              </button>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ── Quick Questions ───────────────────────────────────────────────────── */}
      {messages.length < 5 && (
        <div className="shrink-0 px-4 pb-2 pt-1 max-w-4xl mx-auto w-full overflow-x-auto no-scrollbar flex items-center gap-2">
          {quickQuestions.map((q, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(q)}
              className="shrink-0 min-h-[40px] text-xs bg-slate-900 border border-amber-500/30 text-slate-200 hover:border-amber-400 hover:bg-amber-500/20 hover:text-amber-300 px-3 py-1.5 rounded-full transition-all cursor-pointer shadow-2xs"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* ── Chat Input Bar ────────────────────────────────────────────────────── */}
      <ChatInputBar
        input={input}
        isTyping={isTyping}
        isListening={isListening}
        onInputChange={setInput}
        onSend={() => handleSendMessage()}
        onToggleVoice={toggleVoiceInput}
      />

      {/* ── Shastric Evidence Modal ───────────────────────────────────────────── */}
      <WhyThisConclusionModal
        data={whyModalData}
        onClose={() => setWhyModalData(null)}
      />

      {/* ── Payment Prompt ────────────────────────────────────────────────────── */}
      {showPaymentPrompt && (
        <PaymentPromptModal
          messageQuota={messageQuota}
          freeCredits={freeCredits}
          paidCredits={paidCredits}
          onPayFromWallet={() => {
            const success = onDeductChat();
            if (success) {
              setMessageQuota((prev) => prev + CHAT_MESSAGES_PER_PACK);
              setShowPaymentPrompt(false);
            }
          }}
          onOpenWallet={() => {
            setShowPaymentPrompt(false);
            onOpenWallet();
          }}
          onBack={onBack}
        />
      )}
      </div>
    </div>
  );
}
