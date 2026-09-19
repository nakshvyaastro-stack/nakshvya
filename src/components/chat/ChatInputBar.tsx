/**
 * ChatInputBar — Message input with voice toggle and send button.
 */

import { Mic, MicOff, Send } from "lucide-react";

interface ChatInputBarProps {
  input: string;
  isTyping: boolean;
  isListening: boolean;
  onInputChange: (value: string) => void;
  onSend: () => void;
  onToggleVoice: () => void;
}

export function ChatInputBar({
  input,
  isTyping,
  isListening,
  onInputChange,
  onSend,
  onToggleVoice,
}: ChatInputBarProps) {
  return (
    <footer className="shrink-0 bg-[#070b18]/95 backdrop-blur-md border-t border-amber-500/30 p-3 px-4 shadow-xl">
      <div className="max-w-4xl mx-auto flex items-center gap-2">
        <button
          id="btn-voice-input"
          type="button"
          onClick={onToggleVoice}
          className={`p-2.5 rounded-full transition-all cursor-pointer border ${
            isListening
              ? "bg-rose-600 text-white animate-bounce border-rose-400"
              : "bg-amber-500/20 border-amber-500/40 hover:bg-amber-500/30 text-amber-300"
          }`}
          title={isListening ? "Listening... click to stop" : "Speak question in Hindi/English"}
          aria-label={isListening ? "Stop voice input" : "Start voice input"}
          aria-pressed={isListening}
        >
          {isListening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>

        <input
          id="chat-input-field"
          type="text"
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              onSend();
            }
          }}
          placeholder={
            isListening
              ? "Bolna shuru karein (Listening)..."
              : "Poochiye (e.g. Manglik dosha, Career, Sade Sati...)..."
          }
          className="flex-1 rounded-full bg-slate-900/90 border border-slate-700 focus:border-amber-500 focus:outline-none px-4 py-2.5 text-sm text-slate-100 placeholder-slate-400 shadow-inner"
          aria-label="Chat message input"
        />

        <button
          id="btn-send-chat"
          type="button"
          onClick={onSend}
          disabled={!input.trim() || isTyping}
          className="p-2.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-bold shadow-md transition-all cursor-pointer"
          title="Send Message"
          aria-label="Send message"
        >
          <Send size={18} />
        </button>
      </div>
    </footer>
  );
}

