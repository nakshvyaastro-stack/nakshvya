import React from "react";
import { ArrowLeft, RefreshCw, CheckCircle2 } from "lucide-react";
import { PageRoute } from "../types";

export const RefundPolicy: React.FC<{ onNavigate: (r: PageRoute) => void }> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2A2140] scroll-smooth">
      <header className="bg-[#3B0759] text-white py-12 px-4 border-b border-amber-500/30">
        <div className="max-w-4xl mx-auto">
          <button
            type="button"
            onClick={() => onNavigate({ page: "landing" })}
            className="inline-flex items-center gap-2 text-amber-300 hover:text-amber-200 mb-6 text-sm font-medium transition-colors cursor-pointer"
          >
            <ArrowLeft size={18} /> Back to Home
          </button>

          <div className="flex items-center gap-3 mb-3">
            <RefreshCw size={30} className="text-amber-400 shrink-0" />
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white">
              Refund &amp; Cancellation Policy
            </h1>
          </div>
          <p className="text-sm text-purple-200 max-w-2xl">
            Clear guidelines on free services, cancellations, and refund eligibility on Nakshvya.
          </p>
          <p className="text-xs text-amber-300/90 mt-2 font-medium">
            Last Updated: December 2026
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10 space-y-8">
        <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-5 flex items-start gap-3">
          <CheckCircle2 size={20} className="text-emerald-700 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
            <strong>100% Free Core Platform:</strong> Janma Kundli, 36-Guna Matching, Daily Horoscope, Panchang, and Vedic Consultations on Nakshvya are currently offered completely free of charge — no wallet recharge or payment is required.
          </p>
        </div>

        <section className="bg-white rounded-2xl border border-amber-900/10 p-6 sm:p-8 shadow-xs space-y-3">
          <h2 className="text-xl font-serif font-bold text-[#3B0759]">
            1. Digital &amp; Consultation Services
          </h2>
          <p className="text-sm leading-relaxed">
            For any optional paid report, physical spiritual product, or premium consultation offered on the platform in the future, orders once processed or digital reports once generated/delivered are generally non-refundable due to the instantaneous nature of personalized astrological computation.
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-amber-900/10 p-6 sm:p-8 shadow-xs space-y-3">
          <h2 className="text-xl font-serif font-bold text-[#3B0759]">
            2. Technical Interruptions &amp; Duplicate Charges
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-sm">
            <li>If a paid session (where applicable) is interrupted due to a verified platform-side technical failure, users are eligible for a full credit or refund for the unutilized portion.</li>
            <li>If an amount is debited twice or debited without order confirmation due to a banking/gateway delay, our system reconciles it within 24–48 hours and refunds any excess amount to the original payment method within 5–7 business days.</li>
          </ul>
        </section>

        <section className="bg-white rounded-2xl border border-amber-900/10 p-6 sm:p-8 shadow-xs space-y-3">
          <h2 className="text-xl font-serif font-bold text-[#3B0759]">
            3. Cancellations &amp; Wrong Birth Details
          </h2>
          <p className="text-sm leading-relaxed">
            Because astrological charts are calculated from the exact birth date, time, and place entered by you, refunds cannot be issued for inaccuracies caused by incorrect user-submitted birth details. You may regenerate your free Kundli anytime with corrected details.
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-amber-900/10 p-6 sm:p-8 shadow-xs space-y-3">
          <h2 className="text-xl font-serif font-bold text-[#3B0759]">
            4. How to Request Support
          </h2>
          <p className="text-sm leading-relaxed">
            For any billing, technical, or cancellation query, please contact our support team within 48 hours with your registered Email ID / Mobile Number and transaction reference (if applicable).
          </p>
        </section>
      </main>
    </div>
  );
};
