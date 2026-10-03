import { fetchApi } from '../lib/apiClient';

export interface KundliFormData {
  name: string;
  dob: string; // YYYY-MM-DD
  time: string; // HH:MM
  place: string;
}

export const KundliService = {
  fetchKundli: async (data: KundliFormData) => {
    return fetchApi<any>("/api/kundli", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  fetchGoldenTest: async () => {
    return fetchApi<any>("/api/golden-test");
  },
};
