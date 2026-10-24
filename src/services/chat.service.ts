import { fetchApi } from '../lib/apiClient';

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: number;
}

export interface SendMessagePayload {
  messages: { role: string; content: string }[];
  counsellor: any;
  profile: any;
  prunedFacts?: any;
  matchedRules?: any;
  language?: string;
}

export const ChatService = {
  sendMessage: async (payload: SendMessagePayload, getToken: () => Promise<string | null>) => {
    return fetchApi<any>("/api/chat", {
      method: "POST",
      getToken,
      body: JSON.stringify(payload),
    });
  },

  transcribeAudio: async (audioBlob: Blob) => {
    const formData = new FormData();
    formData.append("audio", audioBlob, "voice.webm");

    // fetchApi doesn't set Content-Type for FormData, which is correct
    return fetchApi<any>("/api/stt", {
      method: "POST",
      body: formData,
    });
  },

  synthesizeSpeech: async (text: string, speaker: string = "ratan", languageCode: string = "hi-IN") => {
    return fetchApi<any>("/api/tts", {
      method: "POST",
      body: JSON.stringify({ text, speaker, languageCode }),
    });
  },
};
