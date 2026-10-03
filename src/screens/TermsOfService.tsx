import React from "react";
import { ArrowLeft, BookOpen } from "lucide-react";
import { PageRoute } from "../types";

export const TermsOfService: React.FC<{ onNavigate: (r: PageRoute) => void }> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#0a0503] text-slate-200">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <button onClick={() => onNavigate({ page: "landing" })} className="flex items-center gap-2 text-amber-500 hover:text-amber-400 mb-8 transition-colors">
          <ArrowLeft size={20} /> Back to Home
        </button>
        <div className="flex items-center gap-4 mb-8">
          <BookOpen size={40} className="text-amber-500" />
          <h1 className="text-4xl font-serif font-bold text-white">Terms of Service</h1>
        </div>
        <div className="space-y-6 text-sm text-slate-300 leading-relaxed bg-[#1b140e] p-8 rounded-2xl border border-[#3b2d1f]">
          <p><strong>Effective Date:</strong> January 1, 2026</p>
          <h2 className="text-xl font-bold text-amber-500 mt-4">1. Acceptance of Terms</h2>
          <p>By accessing or using Astroguru, you agree to be bound by these Terms of Service. If you do not agree to all the terms and conditions, then you may not access the website or use any services.</p>
          
          <h2 className="text-xl font-bold text-amber-500 mt-4">2. Entertainment Purposes Only</h2>
          <p><strong>DISCLAIMER:</strong> All services provided by Astroguru, including astrology readings, tarot readings, and AI insights, are strictly for entertainment purposes. They should not substitute for professional medical, legal, financial, or psychological advice. We are not liable for any decisions you make based on our services.</p>

          <h2 className="text-xl font-bold text-amber-500 mt-4">3. User Eligibility</h2>
          <p>You must be at least 18 years of age to use this service. By using Astroguru, you represent and warrant that you meet this requirement.</p>

          <h2 className="text-xl font-bold text-amber-500 mt-4">4. Wallet and Credits</h2>
          <p>Credits purchased via our wallet system represent a license to access paid features. They are non-transferable and have no real-world cash value outside of the Astroguru platform.</p>
        </div>
      </div>
    </div>
  );
};
