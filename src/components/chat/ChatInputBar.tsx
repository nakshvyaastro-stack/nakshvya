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
    <footer className="shrink-0 bg-[#fbf6e8] border-t border-[#c9b884] p-3 px-4 shadow-md">
      <div className="max-w-4xl mx-auto flex items-center gap-2">
        <button
          id="btn-voice-input"
          type="button"
          onClick={onToggleVoice}
          className={`p-2.5 rounded-full transition-all cursor-pointer ${
            isListening
              ? "bg-[#a8231a] text-white animate-bounce"
              : "bg-[#ebe2c8] hover:bg-[#d9cda7] text-[#1b1612]"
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
          className="flex-1 rounded-full bg-[#f6efdc] border border-[#c9b884] focus:border-[#c8531c] focus:outline-none px-4 py-2.5 text-sm text-[#1b1612] placeholder-[#a89a7d]"
          aria-label="Chat message input"
        />

        <button
          id="btn-send-chat"
          type="button"
          onClick={onSend}
          disabled={!input.trim() || isTyping}
          className="p-2.5 rounded-full bg-[#c8531c] hover:bg-[#a53f12] disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-xs transition-all cursor-pointer"
          title="Send Message"
          aria-label="Send message"
        >
          <Send size={18} />
        </button>
      </div>
    </footer>
  );
}
