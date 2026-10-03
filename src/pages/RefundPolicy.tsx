import React from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { PageRoute } from "../types";

export const RefundPolicy: React.FC<{ onNavigate: (r: PageRoute) => void }> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#0a0503] text-slate-200">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <button onClick={() => onNavigate({ page: "landing" })} className="flex items-center gap-2 text-amber-500 hover:text-amber-400 mb-8 transition-colors">
          <ArrowLeft size={20} /> Back to Home
        </button>
        <div className="flex items-center gap-4 mb-8">
          <RefreshCw size={40} className="text-amber-500" />
          <h1 className="text-4xl font-serif font-bold text-white">Refund Policy</h1>
        </div>
        <div className="space-y-6 text-sm text-slate-300 leading-relaxed bg-[#1b140e] p-8 rounded-2xl border border-[#3b2d1f]">
          <p><strong>Effective Date:</strong> January 1, 2026</p>
          <h2 className="text-xl font-bold text-amber-500 mt-4">1. General Refund Policy</h2>
          <p>Due to the digital and instantaneous nature of our services (Live Consultations, Chat, AI insights), all payments are generally final and non-refundable once the service has been rendered.</p>
          
          <h2 className="text-xl font-bold text-amber-500 mt-4">2. Technical Failures</h2>
          <p>If a consultation gets disconnected due to technical issues on our platform's side (not user network issues), you may request a refund for the unconsumed minutes. The credited amount will be added back to your Astroguru Wallet, not your original payment method.</p>

          <h2 className="text-xl font-bold text-amber-500 mt-4">3. Payment Gateway Errors</h2>
          <p>If your account was debited but the wallet balance was not updated, our system will automatically reconcile the transaction within 24-48 hours. If the reconciliation fails, the amount will be refunded to the original payment source within 5-7 business days.</p>

          <h2 className="text-xl font-bold text-amber-500 mt-4">4. Requesting a Refund</h2>
          <p>To request a refund under the Technical Failures clause, please contact our support team via the Support page within 24 hours of the incident. Please provide your transaction ID and session details.</p>
        </div>
      </div>
    </div>
  );
};
