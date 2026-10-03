import React from "react";
import { ArrowLeft, Shield } from "lucide-react";
import { PageRoute } from "../types";

export const PrivacyPolicy: React.FC<{ onNavigate: (r: PageRoute) => void }> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#0a0503] text-slate-200">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <button onClick={() => onNavigate({ page: "landing" })} className="flex items-center gap-2 text-amber-500 hover:text-amber-400 mb-8 transition-colors">
          <ArrowLeft size={20} /> Back to Home
        </button>
        <div className="flex items-center gap-4 mb-8">
          <Shield size={40} className="text-amber-500" />
          <h1 className="text-4xl font-serif font-bold text-white">Privacy Policy</h1>
        </div>
        <div className="space-y-6 text-sm text-slate-300 leading-relaxed bg-[#1b140e] p-8 rounded-2xl border border-[#3b2d1f]">
          <p><strong>Effective Date:</strong> January 1, 2026</p>
          <h2 className="text-xl font-bold text-amber-500 mt-4">1. Information We Collect</h2>
          <p>We collect personal information such as name, birth date, birth time, and birth place to generate astrological charts. We also collect contact information (email, phone) for account creation and payment processing.</p>
          
          <h2 className="text-xl font-bold text-amber-500 mt-4">2. How We Use Your Information</h2>
          <p>Your astrological data is used exclusively to generate charts and connect you with astrologers. We do not sell your personal data. Anonymized data may be used to train our AI synthesis models.</p>

          <h2 className="text-xl font-bold text-amber-500 mt-4">3. Data Security & Retention</h2>
          <p>We use 256-bit encryption for data in transit and at rest. You can request deletion of your account and all associated data at any time via your Profile page or by contacting support.</p>
          
          <h2 className="text-xl font-bold text-amber-500 mt-4">4. Third-Party Services</h2>
          <p>We use third-party providers such as Razorpay (payments) and Clerk (authentication). These providers have their own privacy policies governing data shared with them.</p>
        </div>
      </div>
    </div>
  );
};
