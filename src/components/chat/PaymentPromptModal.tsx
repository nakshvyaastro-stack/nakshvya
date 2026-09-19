/**
 * PaymentPromptModal — Shown when user exhausts free chat messages.
 * Offers wallet deduction or redirect to wallet top-up.
 */

import { Wallet } from "lucide-react";
import {
  CHAT_MESSAGES_PER_PACK,
  CHAT_PACK_PRICE_INR,
  CHAT_FREE_CREDITS_THRESHOLD,
  CHAT_PAID_CREDITS_THRESHOLD,
} from "../../lib/constants";

interface PaymentPromptModalProps {
  messageQuota: number;
  freeCredits: number;
  paidCredits: number;
  onPayFromWallet: () => void;
  onOpenWallet: () => void;
  onBack: () => void;
}

export function PaymentPromptModal({
  messageQuota,
  freeCredits,
  paidCredits,
  onPayFromWallet,
  onOpenWallet,
  onBack,
}: PaymentPromptModalProps) {
  const hasEnoughCredits =
    paidCredits >= CHAT_PAID_CREDITS_THRESHOLD ||
    freeCredits >= CHAT_FREE_CREDITS_THRESHOLD;

  return (
    <div className="absolute inset-0 bg-[#1b1612]/80 z-50 flex items-center justify-center p-4">
      <div className="bg-[#fbf6e8] rounded-2xl p-6 max-w-sm w-full text-center shadow-xl border border-[#c9b884]">
        <h3 className="font-display font-bold text-xl text-[#1b1612] mb-2">
          Free Messages Exhausted
        </h3>
        <p className="text-sm text-[#786a55] mb-6">
          You have used your {messageQuota} free messages. Continue by purchasing{" "}
          {CHAT_MESSAGES_PER_PACK} messages for ₹{CHAT_PACK_PRICE_INR}.
        </p>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={hasEnoughCredits ? onPayFromWallet : onOpenWallet}
            className="btn-cosmic-teal w-full py-3 text-sm font-bold flex items-center justify-center gap-2"
          >
            <Wallet size={16} />
            {hasEnoughCredits
              ? `Use Wallet — ${CHAT_MESSAGES_PER_PACK} Messages`
              : `Recharge Wallet — ₹${CHAT_PACK_PRICE_INR} for ${CHAT_MESSAGES_PER_PACK} Messages`}
          </button>

          <button
            type="button"
            onClick={onBack}
            className="btn-outline w-full py-3 text-sm"
          >
            End Chat
          </button>
        </div>
      </div>
    </div>
  );
}
