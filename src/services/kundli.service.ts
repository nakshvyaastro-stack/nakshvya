import { fetchApi } from '../lib/apiClient';

export interface KundliFormData {
  name: string;
  dob: string; // YYYY-MM-DD
  time?: string; // HH:MM
  tob?: string;
  place?: string;
  pob?: string;
  userId?: string;
}

export const KundliService = {
  fetchKundli: async (data: KundliFormData, getToken?: () => Promise<string | null>) => {
    return fetchApi<any>("/api/kundli", {
      method: "POST",
      getToken,
      body: JSON.stringify(data),
    });
  },

  fetchUserKundlis: async (getToken?: () => Promise<string | null>) => {
    return fetchApi<any>("/api/kundli", {
      method: "GET",
      getToken,
    });
  },

  fetchGoldenTest: async () => {
    return fetchApi<any>("/api/golden-test");
  },
};

