import { fetchApi } from '../lib/apiClient';

export interface ClaimResponse {
  added: number;
  streak: number;
  error?: string;
}

export interface CreateOrderResponse {
  orderId: string;
  amount: number;
  currency: string;
  keyId?: string;
  isSimulated?: boolean;
}

export interface VerifyPaymentResponse {
  success: boolean;
  message?: string;
  reason?: string;
  error?: string;
}

type GetTokenFn = () => Promise<string | null>;

export const WalletService = {
  claimStreak: async (getToken: GetTokenFn): Promise<ClaimResponse> => {
    return fetchApi<ClaimResponse>("/api/wallet/claim", {
      method: "POST",
      getToken,
      body: JSON.stringify({}),
    });
  },

  createOrder: async (
    amount: number,
    bonus: number,
    isTrial: boolean,
    getToken: GetTokenFn
  ): Promise<CreateOrderResponse> => {
    return fetchApi<CreateOrderResponse>("/api/payments/create-order", {
      method: "POST",
      getToken,
      body: JSON.stringify({ amount, bonus, isTrial }),
    });
  },

  verifyPayment: async (
    payload: {
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
      amount: number;
      bonus: number;
      isTrial: boolean;
    },
    getToken: GetTokenFn
  ): Promise<VerifyPaymentResponse> => {
    return fetchApi<VerifyPaymentResponse>("/api/payments/verify", {
      method: "POST",
      getToken,
      body: JSON.stringify(payload),
    });
  },
};
