/**
 * useVoiceInput — Microphone recording with Sarvam STT + Web Speech API fallback.
 *
 * Usage:
 *   const { isListening, isTranscribing, toggleVoiceInput } = useVoiceInput({
 *     onTranscript: (text) => setInput(prev => prev ? `${prev} ${text}` : text),
 *   });
 */

import { useState, useRef, useCallback } from "react";
import { createLogger } from "../lib/errorLogger";
import { ChatService } from "../services/chat.service";

const log = createLogger("useVoiceInput");

interface UseVoiceInputOptions {
  /** Called when a transcript is ready (append to input field) */
  onTranscript: (text: string) => void;
  /** BCP-47 language tag for Web Speech API fallback (default: "hi-IN") */
  lang?: string;
}

interface UseVoiceInputReturn {
  isListening: boolean;
  isTranscribing: boolean;
  toggleVoiceInput: () => Promise<void>;
}

export function useVoiceInput({
  onTranscript,
  lang = "hi-IN",
}: UseVoiceInputOptions): UseVoiceInputReturn {
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    setIsListening(false);
  }, []);

  const startSarvamRecording = useCallback(async (): Promise<boolean> => {
    if (!navigator.mediaDevices?.getUserMedia) return false;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      recorder.onstop = async () => {
        // Stop all mic tracks to release indicator
        stream.getTracks().forEach((t) => t.stop());

        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        setIsTranscribing(true);

        try {
          const formData = new FormData();
          formData.append("audio", audioBlob, "voice_input.webm");

          const resData = await ChatService.transcribeAudio(audioBlob);

          if (resData && resData.transcript) {
            onTranscript(resData.transcript);
          }
        } catch (err) {
          log.warn("Sarvam STT failed — falling through to browser fallback", { err: String(err) });
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setIsListening(true);
      return true;
    } catch (err) {
      log.warn("Mic access denied or MediaRecorder unsupported", { err: String(err) });
      return false;
    }
  }, [onTranscript]);

  const startBrowserSpeechRecognition = useCallback(() => {
    const SpeechRecognitionCtor =
      window.SpeechRecognition ?? window.webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      alert("Voice input is not supported in your browser. Please type your question.");
      return;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = lang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (e: SpeechRecognitionEvent) => {
      const text = e.results[0][0].transcript;
      onTranscript(text);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
    setIsListening(true);
  }, [lang, onTranscript]);

  const toggleVoiceInput = useCallback(async () => {
    if (isListening) {
      stopRecording();
      return;
    }

    // Try Sarvam first, fall back to browser Web Speech API
    const sarvamStarted = await startSarvamRecording();
    if (!sarvamStarted) {
      startBrowserSpeechRecognition();
    }
  }, [isListening, stopRecording, startSarvamRecording, startBrowserSpeechRecognition]);

  return { isListening, isTranscribing, toggleVoiceInput };
}
