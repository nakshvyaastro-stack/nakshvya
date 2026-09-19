/**
 * useTTSPlayback — Text-to-speech playback via Sarvam TTS + browser SpeechSynthesis fallback.
 *
 * Usage:
 *   const { speechActiveId, togglePlayAudio } = useTTSPlayback({ counsellorGender: "male" });
 */

import { useState, useRef, useCallback } from "react";
import { createLogger } from "../lib/errorLogger";
import { TTS_FALLBACK_SPEECH_RATE } from "../lib/constants";
import type { Counsellor } from "../types";

const log = createLogger("useTTSPlayback");

interface UseTTSPlaybackOptions {
  counsellorGender?: Counsellor["gender"];
  counsellorName?: string;
}

interface UseTTSPlaybackReturn {
  speechActiveId: string | null;
  togglePlayAudio: (messageId: string, text: string) => Promise<void>;
  stopAllAudio: () => void;
}

export function useTTSPlayback({
  counsellorGender,
  counsellorName = "",
}: UseTTSPlaybackOptions): UseTTSPlaybackReturn {
  const [speechActiveId, setSpeechActiveId] = useState<string | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  const stopAllAudio = useCallback(() => {
    currentAudioRef.current?.pause();
    currentAudioRef.current = null;
    window.speechSynthesis?.cancel();
    setSpeechActiveId(null);
  }, []);

  const playBrowserTTS = useCallback(
    (text: string, messageId: string) => {
      if (!("speechSynthesis" in window)) {
        setSpeechActiveId(null);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = TTS_FALLBACK_SPEECH_RATE;

      // Slightly deeper pitch for formal/pandit-style names
      const isDeepVoice =
        counsellorName.includes("Pt.") || counsellorName.includes("Acharya");
      utterance.pitch = isDeepVoice ? 0.9 : 1.05;

      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find(
        (v) =>
          v.lang.includes("en-IN") ||
          v.lang.includes("hi-IN") ||
          v.name.includes("India")
      );
      if (preferred) utterance.voice = preferred;

      utterance.onend = () => setSpeechActiveId(null);
      utterance.onerror = () => setSpeechActiveId(null);
      window.speechSynthesis.speak(utterance);
    },
    [counsellorName]
  );

  const togglePlayAudio = useCallback(
    async (messageId: string, text: string) => {
      // Toggle off if same message is playing
      if (speechActiveId === messageId) {
        stopAllAudio();
        return;
      }

      // Stop whatever was playing before
      stopAllAudio();
      setSpeechActiveId(messageId);

      const speakerVoice = counsellorGender === "female" ? "ritu" : "ratan";

      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text,
            speaker: speakerVoice,
            languageCode: "hi-IN",
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data.audioBase64) {
            const audio = new Audio(`data:audio/wav;base64,${data.audioBase64}`);
            currentAudioRef.current = audio;

            audio.onended = () => {
              setSpeechActiveId(null);
              currentAudioRef.current = null;
            };
            audio.onerror = () => {
              setSpeechActiveId(null);
              currentAudioRef.current = null;
            };

            try {
              await audio.play();
              return; // Sarvam succeeded — done
            } catch (playErr) {
              log.warn("Autoplay blocked — falling back to browser TTS", {
                err: String(playErr),
              });
            }
          }
        }
      } catch (err) {
        log.warn("Sarvam TTS API failed — using browser fallback", { err: String(err) });
      }

      // Fallback to browser SpeechSynthesis
      playBrowserTTS(text, messageId);
    },
    [speechActiveId, counsellorGender, stopAllAudio, playBrowserTTS]
  );

  return { speechActiveId, togglePlayAudio, stopAllAudio };
}
