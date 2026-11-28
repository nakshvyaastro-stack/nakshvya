import React from "react";
import { ArrowLeft, BookOpen, AlertTriangle } from "lucide-react";
import { PageRoute } from "../types";

interface TermsSection {
  id: string;
  label: string;
}

const SECTIONS: TermsSection[] = [
  { id: "acceptance", label: "1. Acceptance of terms" },
  { id: "services", label: "2. Our services" },
  { id: "no-guarantee", label: "3. No guarantee of results" },
  { id: "eligibility", label: "4. Eligibility" },
  { id: "payments", label: "5. Payments and refunds" },
  { id: "no-responsibility", label: "6. Money, documents and transactions" },
  { id: "astrologers", label: "7. Astrologers and third parties" },
  { id: "your-info", label: "8. Your information" },
  { id: "conduct", label: "9. Acceptable use" },
  { id: "ip", label: "10. Intellectual property" },
  { id: "liability", label: "11. Limitation of liability" },
  { id: "termination", label: "12. Suspension and termination" },
  { id: "law", label: "13. Governing law" },
  { id: "changes", label: "14. Changes to these terms" },
  { id: "contact", label: "15. Contact us" },
];

export const TermsOfService: React.FC<{ onNavigate: (r: PageRoute) => void }> = ({
  onNavigate,
}) => {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2A2140] scroll-smooth">
      {/* Header Banner */}
      <header className="bg-[#3B0759] text-white py-12 px-4 border-b border-amber-500/30">
        <div className="max-w-5xl mx-auto">
          <button
            type="button"
            onClick={() => onNavigate({ page: "landing" })}
            className="inline-flex items-center gap-2 text-amber-300 hover:text-amber-200 mb-6 text-sm font-medium transition-colors cursor-pointer"
          >
            <ArrowLeft size={18} /> Back to Home
          </button>

          <div className="flex items-center gap-3 mb-3">
            <BookOpen size={30} className="text-amber-400 shrink-0" />
            <span className="font-serif text-lg font-bold tracking-wide text-amber-200">
              Nakshvya
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif font-bold text-white mb-3">
            Terms and Conditions
          </h1>
          <p className="text-sm sm:text-base text-purple-100/85 max-w-2xl">
            Please read these terms carefully before using nakshvya.in. By using the
            website, you agree to them.
          </p>
        </div>
      </header>

      {/* Main Layout: Sticky TOC + Content */}
      <div className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8">
        <nav aria-label="Sections" className="lg:sticky lg:top-6 self-start">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#625A78] mb-3">
            On this page
          </h2>
          <ol className="flex flex-wrap lg:flex-col gap-1.5 lg:gap-0 lg:border-l-2 lg:border-[#DDD8E8] text-sm">
            {SECTIONS.map((sec) => (
              <li key={sec.id}>
                <a
                  href={`#${sec.id}`}
                  className="block py-1 px-2 lg:px-0 lg:pl-3.5 text-[#625A78] hover:text-[#C9741A] lg:-ml-[2px] lg:border-l-2 lg:border-transparent lg:hover:border-[#C9741A] transition-colors"
                >
                  {sec.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <main className="bg-white border border-[#DDD8E8] rounded-2xl p-6 sm:p-10 shadow-sm space-y-8 leading-relaxed">
          <p className="text-xs sm:text-sm text-[#625A78]">
            Last updated: 28 November 2026
          </p>

          <div className="bg-[#FBEEDD] border-l-4 border-[#C9741A] p-4 rounded-r-lg flex items-start gap-3">
            <AlertTriangle size={20} className="text-[#C9741A] shrink-0 mt-0.5" />
            <div className="text-sm text-[#2A2140]">
              <strong className="block mb-1 font-bold">Important</strong>
              Nakshvya is not responsible for any transaction of money, exchange of
              documents, or any other dealing that happens between users, or between a
              user and any astrologer, outside the payment systems of this website. See{" "}
              <a
                href="#no-responsibility"
                className="text-[#C9741A] font-semibold underline"
              >
                section 6
              </a>
              .
            </div>
          </div>

          <section id="acceptance" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#3B0759]">
              1. Acceptance of terms
            </h2>
            <p className="text-sm sm:text-base text-[#2A2140]">
              These Terms and Conditions (&quot;Terms&quot;) apply to your use of
              nakshvya.in and any related pages, tools, reports, and services (together,
              the &quot;Website&quot;). By visiting, registering, or buying anything on
              the Website, you confirm that you have read, understood, and agreed to
              these Terms and our{" "}
              <button
                type="button"
                onClick={() => onNavigate({ page: "privacy" })}
                className="text-[#C9741A] font-semibold underline cursor-pointer"
              >
                Privacy Policy
              </button>
              . If you do not agree, please do not use the Website.
            </p>
          </section>

          <section id="services" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#3B0759]">
              2. Our services
            </h2>
            <p className="text-sm sm:text-base text-[#2A2140]">
              Nakshvya provides astrology-related content and services, which may include
              horoscopes, birth chart (kundli) reports, compatibility readings,
              consultations, remedies information, and articles. These services are
              based on traditional astrological practices and the details you provide.
            </p>
            <p className="text-sm sm:text-base text-[#2A2140]">
              Astrology is a belief-based practice. It is not a science, and it is
              offered for guidance, learning, and entertainment only.
            </p>
          </section>

          <section id="no-guarantee" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#3B0759]">
              3. No guarantee of results
            </h2>
            <p className="text-sm sm:text-base text-[#2A2140]">
              Predictions, readings, and remedies on the Website are opinions. We do not
              guarantee that any prediction will come true or that any remedy will give a
              particular result in areas such as career, marriage, finance, health,
              education, or legal matters.
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-[#2A2140]">
              <li>
                Astrology is not a substitute for professional medical, legal, financial,
                or psychological advice.
              </li>
              <li>
                Please consult a qualified professional before making any important
                decision.
              </li>
              <li>
                You are fully responsible for the decisions and actions you take after
                using our services.
              </li>
            </ul>
          </section>

          <section id="eligibility" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#3B0759]">
              4. Eligibility
            </h2>
            <p className="text-sm sm:text-base text-[#2A2140]">
              You must be at least 18 years old and legally able to enter into a contract
              to use paid services. If you are under 18, you may use the Website only
              under the supervision of a parent or guardian, who accepts these Terms on
              your behalf.
            </p>
            <p className="text-sm sm:text-base text-[#2A2140]">
              You agree to give accurate information, including your name, date, time,
              and place of birth. Wrong details can lead to wrong readings, and we are
              not responsible for such results.
            </p>
          </section>

          <section id="payments" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#3B0759]">
              5. Payments and refunds
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-[#2A2140]">
              <li>
                Prices are shown on the Website and may change without prior notice. The
                price shown at checkout applies to your order.
              </li>
              <li>
                Payments on the Website are processed by third-party payment gateways. We
                do not store your card, UPI, or bank details.
              </li>
              <li>
                Digital reports and completed consultations are generally non-refundable,
                because the service is delivered once it is provided.
              </li>
              <li>
                If you were charged twice, or charged but did not receive the service,
                write to us at the contact details below with your payment proof. We will
                review and, where the claim is valid, correct it or refund it within a
                reasonable time.
              </li>
            </ul>
          </section>

          <section id="no-responsibility" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#3B0759]">
              6. Money, documents and transactions
            </h2>
            <p className="text-sm sm:text-base text-[#2A2140]">
              Nakshvya is only a platform for astrology information and services. To the
              fullest extent allowed by law,{" "}
              <strong>we are not responsible or liable for</strong>:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-[#2A2140]">
              <li>
                Any transaction of money between you and any astrologer, consultant,
                pandit, other user, or third party, whether made through the Website, over
                a call, on a messaging app, or in person.
              </li>
              <li>
                Any payment, donation, dakshina, or fee for pujas, rituals, remedies,
                gemstones, yantras, or products that you agree on or pay outside our
                official checkout.
              </li>
              <li>
                Any documents, photos, certificates, identity proofs, or personal papers
                that you share with anyone, and any loss, misuse, or leak of them.
              </li>
              <li>
                Any loan, investment, business deal, marriage arrangement, or agreement
                made because of a reading or a contact made through the Website.
              </li>
              <li>
                Any fraud, cheating, impersonation, or false promise by a third party,
                including people who falsely claim to be connected with Nakshvya.
              </li>
              <li>
                Any other dealing, promise, or arrangement that is not made through our
                official payment system.
              </li>
            </ul>
            <p className="text-sm sm:text-base text-[#2A2140]">
              Please do not share OTPs, passwords, card details, or bank details with
              anyone, and do not send money to anyone who contacts you claiming to
              represent Nakshvya. Our official communication happens only through
              nakshvya.in and the contact details listed on it. You deal with any third
              party entirely at your own risk.
            </p>
          </section>

          <section id="astrologers" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#3B0759]">
              7. Astrologers and third parties
            </h2>
            <p className="text-sm sm:text-base text-[#2A2140]">
              Astrologers and experts listed on the Website act independently. Their
              views are their own and do not represent the views of Nakshvya. We do not
              guarantee their skill, accuracy, or availability.
            </p>
            <p className="text-sm sm:text-base text-[#2A2140]">
              The Website may link to third-party websites or services. We do not control
              them and are not responsible for their content, products, or privacy
              practices.
            </p>
          </section>

          <section id="your-info" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#3B0759]">
              8. Your information
            </h2>
            <p className="text-sm sm:text-base text-[#2A2140]">
              To prepare your reading, we collect details such as your name, birth
              details, contact information, and what you ask us. We use this information
              to deliver our services and to improve the Website, as described in our{" "}
              <button
                type="button"
                onClick={() => onNavigate({ page: "privacy" })}
                className="text-[#C9741A] font-semibold underline cursor-pointer"
              >
                Privacy Policy
              </button>
              .
            </p>
            <p className="text-sm sm:text-base text-[#2A2140]">
              You are responsible for keeping your account details safe and for all
              activity under your account. Tell us right away if you think someone else
              has used it.
            </p>
          </section>

          <section id="conduct" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#3B0759]">
              9. Acceptable use
            </h2>
            <p className="text-sm sm:text-base text-[#2A2140]">
              When using the Website, you agree not to:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-[#2A2140]">
              <li>Break any law or help anyone else do so.</li>
              <li>
                Post or send abusive, hateful, obscene, false, or misleading content.
              </li>
              <li>Harass or threaten astrologers, staff, or other users.</li>
              <li>
                Copy, scrape, resell, or reuse our content, reports, or software without
                written permission.
              </li>
              <li>
                Try to hack, disrupt, or gain unauthorized access to the Website or its
                systems.
              </li>
              <li>
                Use the Website to promote superstition-based harm, black magic claims, or
                to pressure anyone into paying money.
              </li>
            </ul>
          </section>

          <section id="ip" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#3B0759]">
              10. Intellectual property
            </h2>
            <p className="text-sm sm:text-base text-[#2A2140]">
              All text, graphics, logos, reports, designs, and other content on the
              Website belong to Nakshvya or its licensors and are protected by applicable
              intellectual property laws. You may use the content for your own personal,
              non-commercial purposes. Any other use needs our written permission.
            </p>
          </section>

          <section id="liability" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#3B0759]">
              11. Limitation of liability
            </h2>
            <p className="text-sm sm:text-base text-[#2A2140]">
              The Website and its services are provided &quot;as is&quot; and &quot;as
              available&quot;. To the fullest extent permitted by law, Nakshvya, its
              owners, employees, and partners are not liable for any direct, indirect,
              incidental, or consequential loss or damage, including loss of money, data,
              business, reputation, or opportunity, arising from your use of the Website
              or from relying on any reading, prediction, or remedy.
            </p>
            <p className="text-sm sm:text-base text-[#2A2140]">
              If we are found liable despite these Terms, our total liability will be
              limited to the amount you paid us for the specific service in question.
            </p>
            <p className="text-sm sm:text-base text-[#2A2140]">
              We also do not promise that the Website will always be available, secure,
              or free from errors, delays, or interruptions.
            </p>
          </section>

          <section id="termination" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#3B0759]">
              12. Suspension and termination
            </h2>
            <p className="text-sm sm:text-base text-[#2A2140]">
              We may suspend or close your access to the Website at any time, without
              notice, if you break these Terms or misuse the Website. You may stop using
              the Website at any time.
            </p>
          </section>

          <section id="law" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#3B0759]">
              13. Governing law
            </h2>
            <p className="text-sm sm:text-base text-[#2A2140]">
              These Terms are governed by the laws of India. Any dispute will be subject
              to the exclusive jurisdiction of the courts in India.
            </p>
          </section>

          <section id="changes" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#3B0759]">
              14. Changes to these terms
            </h2>
            <p className="text-sm sm:text-base text-[#2A2140]">
              We may update these Terms from time to time. The updated version will
              appear on this page with a new &quot;Last updated&quot; date. If you keep
              using the Website after a change, it means you accept the new Terms.
            </p>
          </section>

          <section id="contact" className="scroll-mt-6 space-y-2.5">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#3B0759]">
              15. Contact us
            </h2>
            <p className="text-sm sm:text-base text-[#2A2140]">
              For questions, complaints, or payment issues, please contact us:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-sm sm:text-base text-[#2A2140]">
              <li>
                Website:{" "}
                <a
                  href="https://nakshvya.in"
                  className="text-[#C9741A] font-medium underline"
                >
                  nakshvya.in
                </a>
              </li>
              <li>
                Email:{" "}
                <a
                  href="mailto:support@nakshvya.in"
                  className="text-[#C9741A] font-medium underline"
                >
                  support@nakshvya.in
                </a>
              </li>
            </ul>
          </section>

          <footer className="border-t border-[#DDD8E8] pt-5 text-xs sm:text-sm text-[#625A78]">
            &copy; {new Date().getFullYear()} Nakshvya. All rights reserved.
          </footer>
        </main>
      </div>
    </div>
  );
};
