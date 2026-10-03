import { fetchApi } from '../lib/apiClient';
import type { UserProfile } from '../types';

export const UserService = {
  syncProfile: async (payload: any, getToken: () => Promise<string | null>) => {
    return fetchApi<any>("/api/user/sync", {
      method: "POST",
      getToken,
      body: JSON.stringify(payload),
    });
  },

  updateProfile: async (payload: Partial<UserProfile>, getToken: () => Promise<string | null>) => {
    return fetchApi<any>("/api/user", {
      method: "PATCH",
      getToken,
      body: JSON.stringify(payload),
    });
  },

  getAiCredits: async (getToken: () => Promise<string | null>) => {
    return fetchApi<{
      status: string;
      freeCredits: number;
      paidCredits: number;
      lastClaimedAt?: Date;
      streakCount?: number;
    }>("/api/user/ai-credits", {
      getToken,
    });
  },

  deductCall: async (payload: any, getToken: () => Promise<string | null>) => {
    return fetchApi<any>("/api/call/deduct", {
      method: "POST",
      getToken,
      body: JSON.stringify(payload),
    });
  }
};
