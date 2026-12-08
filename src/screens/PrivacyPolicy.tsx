import React from "react";
import { ArrowLeft, Shield, Lock } from "lucide-react";
import { PageRoute } from "../types";

export const PrivacyPolicy: React.FC<{ onNavigate: (r: PageRoute) => void }> = ({ onNavigate }) => {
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
            <Shield size={30} className="text-amber-400 shrink-0" />
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white">
              Privacy &amp; Data Protection Policy
            </h1>
          </div>
          <p className="text-sm text-purple-200 max-w-2xl">
            How Nakshvya collects, protects, and uses your personal and astrological birth details in compliance with India&apos;s Digital Personal Data Protection (DPDP) Act, 2023.
          </p>
          <p className="text-xs text-amber-300/90 mt-2 font-medium">
            Last Updated: December 2026
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10 space-y-8">
        <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-5 flex items-start gap-3">
          <Lock size={20} className="text-emerald-700 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
            <strong>Your Privacy Guarantee:</strong> We never sell, rent, or trade your personal contact details (Email ID, Mobile Number) or birth chart information to third-party marketers. All consultations and Kundli records are strictly confidential.
          </p>
        </div>

        <section className="bg-white rounded-2xl border border-amber-900/10 p-6 sm:p-8 shadow-xs space-y-3">
          <h2 className="text-xl font-serif font-bold text-[#3B0759]">
            1. Personal Information We Collect
          </h2>
          <p className="text-sm leading-relaxed">
            To provide accurate Vedic astrology services, Kundli generation, and personalized consultations, we collect only essential details provided voluntarily by you:
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-sm">
            <li><strong>Identity &amp; Contact Information:</strong> Full Name, Email ID, and Mobile Number (used for secure OTP / Google authentication, saving your charts, and consultation updates).</li>
            <li><strong>Birth &amp; Astrological Details:</strong> Date of Birth, Time of Birth, Gender, and Place of Birth (latitude/longitude) strictly required for mathematical planetary calculations (Lahiri Ayanamsha, D1/D9 charts, 36-Guna Milan, and Dasha timelines).</li>
            <li><strong>Consultation Logs:</strong> Chat messages and session preferences stored securely so you can revisit your past guidance anytime.</li>
          </ul>
        </section>

        <section className="bg-white rounded-2xl border border-amber-900/10 p-6 sm:p-8 shadow-xs space-y-3">
          <h2 className="text-xl font-serif font-bold text-[#3B0759]">
            2. Purpose &amp; Use of Collected Data
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-sm">
            <li>Generating accurate Janma Kundli, Ashtakoota 36-Guna matching, Panchang, and Dainik Rashifal reports.</li>
            <li>Enabling secure login via Mobile OTP or Google Account and syncing your saved birth profiles across devices.</li>
            <li>Improving platform reliability, preventing abuse/spam, and providing timely customer support.</li>
          </ul>
        </section>

        <section className="bg-white rounded-2xl border border-amber-900/10 p-6 sm:p-8 shadow-xs space-y-3">
          <h2 className="text-xl font-serif font-bold text-[#3B0759]">
            3. Data Security, Storage &amp; Retention
          </h2>
          <p className="text-sm leading-relaxed">
            All data transmitted between your device and Nakshvya servers is protected using industry-standard HTTPS/TLS encryption. Authentication is handled via hardened identity infrastructure (Clerk) with encrypted session tokens. We retain your birth profiles and consultation history only as long as your account remains active or as required by applicable Indian law.
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-amber-900/10 p-6 sm:p-8 shadow-xs space-y-3">
          <h2 className="text-xl font-serif font-bold text-[#3B0759]">
            4. Your Rights &amp; Data Deletion
          </h2>
          <p className="text-sm leading-relaxed">
            Under the DPDP Act, 2023, you have full rights to access, correct, or request permanent deletion of your personal data (Email ID, Mobile Number, Date of Birth, and saved charts) at any time from your Profile settings or by contacting our Data Protection Officer.
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-amber-900/10 p-6 sm:p-8 shadow-xs space-y-3">
          <h2 className="text-xl font-serif font-bold text-[#3B0759]">
            5. Disclaimer on Astrological Guidance
          </h2>
          <p className="text-sm leading-relaxed">
            Astrological readings, Kundli reports, and remedies are spiritual and advisory in nature. They do not replace licensed medical, legal, financial, or psychological counsel.
          </p>
        </section>
      </main>
    </div>
  );
};
