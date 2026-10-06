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
  Calculator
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
import { createLogger } from "../lib/errorLogger";
import {
  CHAT_FREE_MESSAGE_QUOTA,
  CHAT_MESSAGES_PER_PACK,
  TTS_AUTO_PLAY_MAX_CHARS,
} from "../lib/constants";
import { useAuth } from "@clerk/nextjs";
import { ChatService } from "../services/chat.service";

const log = createLogger("AiChatClient");

// ─── Quick suggestion chips shown for first few messages ─────────────────────
const QUICK_QUESTIONS = [
  "Meri Kundli me sabse shubh Rajyoga kaunsa hai?",
  "Career me breakthrough kab milega?",
  "Manglik dosha ya Sade Sati ka prabhav hai kya?",
  "Meri Lagna aur Rashi ke anusaar shubh ratna kaunsa hai?",
  "Mera aane wala dasha samay kaisa rahega?",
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
  onDeductChat: () => boolean;
  onOpenWallet: () => void;
  onOpenOrchestrator: (trace?: OrchestratorTrace) => void;
  onOpenOnboarding?: () => void;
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
}: AiChatClientProps) {
  const { getToken } = useAuth();
  
  // ── Messages state ──────────────────────────────────────────────────────────
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: "welcome-1",
      role: "assistant",
      content: `Pranam ${userProfile.displayName ? userProfile.displayName.split(" ")[0] : "ji"}! Main ${counsellor.name} hoon. ${counsellor.signature} Aapke man mein vivah, career, ya graha dosha ko lekar jo bhi prashna hai, be-jhijhak poochein.`,
      timestamp: Date.now(),
    },
  ]);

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

  const messagesEndRef = useRef<HTMLDivElement>(null);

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

      // Check quota ceiling — show payment prompt if exceeded
      if (userMessageCount >= messageQuota) {
        setShowPaymentPrompt(true);
        return;
      }

      // Deduct credit for this message
      if (!onDeductChat()) {
        setShowPaymentPrompt(true);
        return;
      }

      const userMessage: ChatMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setInput("");
      setIsTyping(true);
      setUserMessageCount((prev) => prev + 1);

      try {
        const pipelineResult = await executeOrchestratorPipeline(
          content,
          counsellor,
          userProfile,
          kundli,
          async (payload) => {
            const payloadMessages = [...messages, userMessage].map((m) => ({
              role: m.role,
              content: m.content,
            }));

            const resData = await ChatService.sendMessage({
              messages: payloadMessages,
              counsellor: {
                slug: counsellor.slug,
                name: counsellor.name,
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
            }, getToken);            // Return the full server payload so the orchestrator can report the
            // ACTUAL provider (sarvam/gemini/...) in the trace instead of a fixed label.
            return resData?.text
              ? { text: resData.text, provider: resData.provider, model: resData.model }
              : "Namaste. Graha aapke paksh mein hain.";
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

        setMessages((prev) => [...prev, assistantMessage]);

        // Auto-play TTS for short responses only
        if (pipelineResult.replyText.length < TTS_AUTO_PLAY_MAX_CHARS) {
          togglePlayAudio(assistantMessage.id, pipelineResult.replyText);
        }
      } catch (err) {
        log.error(err, "handleSendMessage", { counsellorSlug: counsellor.slug });
        setMessages((prev) => [
          ...prev,
          {
            id: `error-${Date.now()}`,
            role: "assistant",
            content: "Kshama karein, sampark mein thoda vilamb hua. Kripya apna prashna punah poochein.",
            timestamp: Date.now(),
          },
        ]);
      } finally {
        setIsTyping(false);
      }
    },
    [input, isTyping, userMessageCount, messageQuota, messages, counsellor, userProfile, kundli, onDeductChat, togglePlayAudio]
  );

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // ─── Render ──────────────────────────────────────────────────────────────────
  return (
    <div id="ai-chat-view" className="relative flex flex-col h-full bg-[#060913] text-slate-100">

      {/* ── Header ────────────────────────────────────────────────────────────── */}
      <header className="shrink-0 bg-[#070b18]/95 backdrop-blur-md border-b border-amber-500/30 p-3 px-4 shadow-md z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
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
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(counsellor.name)}&background=1e293b&color=cbd5e1`;
                  }}
                />
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-[#070b18]" aria-label="Online" />
            </div>

            <div>
              <div className="flex items-center gap-1">
                <h3 className="font-display font-bold text-sm text-slate-100 leading-tight">
                  {counsellor.name}
                </h3>
                <ShieldCheck size={14} className="text-emerald-400" aria-label="Verified astrologer" />
                {counsellor.isAI && (
                  <span className="ml-1 inline-flex items-center gap-0.5 rounded-full bg-slate-800/80 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-slate-300 border border-slate-700">
                    🤖 AI
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-300 flex items-center gap-1.5">
                <span className="text-emerald-400 font-medium">Online</span>
                <span>•</span>
                <span>₹{counsellor.pricePerMin}/min</span>
              </p>
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-xs font-mono text-slate-200">
              <Clock size={12} className="text-amber-400" />
              <span>{formatTimer(sessionDuration)}</span>
            </div>

            <button
              id="chat-header-wallet-btn"
              type="button"
              onClick={onOpenWallet}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-xs font-semibold text-amber-300 hover:bg-amber-500/30 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Wallet size={13} className="text-amber-400" />
              <span>{freeCredits} Free | {paidCredits} Paid</span>
            </button>

            <button
              id="btn-switch-to-call"
              type="button"
              onClick={() => onStartCall(counsellor)}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3 py-1.5 transition-all shadow-xs cursor-pointer"
            >
              <Phone size={13} />
              <span className="hidden sm:inline">Call</span>
            </button>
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

        <div ref={messagesEndRef} />
      </div>

      {/* ── Quick Questions ───────────────────────────────────────────────────── */}
      {messages.length < 5 && (
        <div className="shrink-0 px-4 pb-2 pt-1 max-w-4xl mx-auto w-full overflow-x-auto no-scrollbar flex items-center gap-2">
          {QUICK_QUESTIONS.map((q, idx) => (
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
  );
}
