import { useState, useEffect } from "react";
import { X, Wallet, Sparkles, Check, ShieldCheck, Loader2, Zap, Flame, Crown, Clock } from "lucide-react";
import { RECHARGE_PACKS, RechargePack } from "../lib/razorpay";
import { useAuth } from "@/src/lib/auth/AuthContext";
import { WalletService } from "../services/wallet.service";
import type { UserProfile } from "../types";
import { useLanguage } from "../lib/languageContext";

declare global {
  interface Window {
    Razorpay?: any;
  }
}

interface WalletModalProps {
  freeCredits: number;
  paidCredits: number;
  claimStreak: number;
  onClose: () => void;
  onRecharge: (amount: number, bonus: number, isTrial?: boolean) => void;
  userProfile?: UserProfile;
}

export default function WalletModal({
  freeCredits,
  paidCredits,
  claimStreak,
  onClose,
  onRecharge,
  userProfile,
}: WalletModalProps) {
  const { dict, t } = useLanguage();
  const [selectedPack, setSelectedPack] = useState<RechargePack | null>(() => {
    return RECHARGE_PACKS.find((p) => p.popular && !p.isTrial) || RECHARGE_PACKS[1];
  });
  const [customAmount, setCustomAmount] = useState<number>(100);
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [claimLoading, setClaimLoading] = useState<boolean>(false);
  const [claimSuccess, setClaimSuccess] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { getToken } = useAuth();

  const handleClaimStreak = async () => {
    try {
      setClaimLoading(true);
      setErrorMessage(null);
      setClaimSuccess(null);
      const data = await WalletService.claimStreak(getToken);
      setClaimSuccess(`Claimed ${data.added} Free Credits! Streak: ${data.streak} days`);
      onRecharge(0, data.added, false);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to claim bonus");
    } finally {
      setClaimLoading(false);
    }
  };

  // Dynamically load Razorpay standard checkout script
  useEffect(() => {
    if (!document.getElementById("razorpay-checkout-script")) {
      const script = document.createElement("script");
      script.id = "razorpay-checkout-script";
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const handlePay = async (amount: number, bonus: number = 0, isTrial: boolean = false) => {
    setLoading(true);
    setErrorMessage(null);

    // Enforce min and step for recharges
    if (!isTrial) {
      if (amount < 10) {
        setErrorMessage("Minimum recharge is ₹10");
        setLoading(false);
        return;
      }
      if (amount % 5 !== 0) {
        setErrorMessage("Amount must be a multiple of ₹5");
        setLoading(false);
        return;
      }
    }

    try {
      // 1. Create order on Express/Next backend
      const orderData = await WalletService.createOrder(amount, bonus, isTrial, getToken);

      // 2. If Razorpay Key is configured and script loaded, open standard modal
      if (window.Razorpay && orderData.keyId && !orderData.isSimulated) {
        const options = {
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency || "INR",
          name: "Nakshvya Vedic Consult",
          description: isTrial ? "5-Hour Unlimited Chat Pass" : `₹${amount} Wallet Recharge (+₹${bonus} Bonus)`,
          order_id: orderData.orderId,
          handler: async (response: any) => {
            // Verify HMAC signature on backend
            const verifyData = await WalletService.verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              amount,
              bonus,
              isTrial,
            }, getToken);

            if (verifyData.success) {
              onRecharge(amount, bonus, isTrial);
              setSuccessMessage(verifyData.message || `Recharged ₹${amount + bonus} Successfully!`);
              setTimeout(() => {
                onClose();
              }, 1600);
            } else {
              setErrorMessage(verifyData.reason || "Payment signature verification failed");
            }
          },
          prefill: {
            // Real user details when available — never send hardcoded fake data to Razorpay
            name: userProfile?.displayName?.trim() || "User",
          },
          theme: {
            color: "#f59e0b",
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
        setLoading(false);
        return;
      }

      if (process.env.NODE_ENV === "production") {
        setErrorMessage("Payment checkout failed to load. Please disable ad blockers and try again.");
        setLoading(false);
        return;
      }

      // 3. Resilient development verification flow (simulated when keys absent)
      const verifyData = await WalletService.verifyPayment({
        razorpayOrderId: orderData.orderId,
        razorpayPaymentId: `pay_${Date.now()}`,
        razorpaySignature: "simulated_valid_signature",
        amount,
        bonus,
        isTrial,
      }, getToken);

      if (!verifyData.success) {
        throw new Error(verifyData.error || "Payment verification failed");
      }

      onRecharge(amount, bonus, isTrial);
      setSuccessMessage(verifyData.message || `Recharge of ₹${amount + bonus} Successful!`);
      setTimeout(() => {
        setSuccessMessage(null);
        onClose();
      }, 1500);
    } catch (err: any) {
      console.error("Payment error:", err);
      setErrorMessage(err.message || "Payment verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const activeAmount = isCustomMode ? customAmount : (selectedPack?.amount || 100);
  const activeBonus = isCustomMode ? 0 : (selectedPack?.bonus || 0);
  const activeIsTrial = !isCustomMode && Boolean(selectedPack?.isTrial);

  const talktimePacks = RECHARGE_PACKS.filter(
    (p) => !p.isTrial && !p.id.startsWith("pack_vivah") && !p.id.startsWith("pack_kundli")
  );
  const specialPasses = RECHARGE_PACKS.filter(
    (p) => p.isTrial || p.id.startsWith("pack_vivah") || p.id.startsWith("pack_kundli")
  );

  return (
    <div
      id="wallet-modal"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md overflow-hidden animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wallet-modal-title"
        className="relative w-full max-w-xl max-h-[92dvh] sm:max-h-[88vh] rounded-t-3xl sm:rounded-2xl bg-[#080d1a] border-t sm:border border-amber-500/40 shadow-[0_0_50px_rgba(245,158,11,0.2)] text-slate-100 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fixed Header */}
        <div className="shrink-0 p-4 sm:p-5 pb-3 border-b border-amber-500/20 bg-[#080d1a]/95 backdrop-blur-md flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/40 text-amber-400 shrink-0">
              <Wallet size={20} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 id="wallet-modal-title" className="font-serif text-base sm:text-lg font-bold text-amber-200 leading-tight">
                  {dict.wallet.title}
                </h2>
                <span className="text-[9px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider shrink-0">
                  {t("100% SECURE", "100% सुरक्षित")}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-tight mt-0.5 truncate">
                {dict.wallet.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label={t("Close", "बंद करें")}
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 no-scrollbar">
          {/* Current Balance Overview */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <div className="p-2.5 sm:p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">{t("Free Credits", "मुफ़्त क्रेडिट्स")}</span>
                <span className="text-base sm:text-lg font-bold font-serif text-slate-100">{freeCredits.toFixed(0)} <span className="text-[10px] font-normal text-slate-400">pts</span></span>
              </div>
              <span className="text-[9px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">{t("Auto-used", "स्वतः प्रयुक्त")}</span>
            </div>

            <div className="p-2.5 sm:p-3 rounded-xl bg-slate-900/90 border border-amber-500/30 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-amber-300/80 font-bold uppercase tracking-wider block">{t("Paid Talktime", "सशुल्क टॉकटाइम")}</span>
                <span className="text-base sm:text-lg font-bold font-serif text-amber-300">₹{paidCredits.toFixed(0)}</span>
              </div>
              <span className="text-[9px] font-semibold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">{t("Never Expires", "वैधता आजीवन")}</span>
            </div>
          </div>

          {/* Daily Streak Bonus Bar */}
          <div className="p-2.5 px-3.5 rounded-xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/15 border border-amber-500/30 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles size={15} className="text-amber-400 shrink-0" />
              <div className="truncate">
                <span className="text-xs font-bold text-slate-100">
                  {dict.wallet.claimDailyBonus} • <span className="text-amber-400">{t("Day", "दिन")} {claimStreak}</span>
                </span>
                <span className="text-[10px] text-slate-400 block truncate">{t("Claim free daily credits (Day 7 bonus: +20)", "दैनिक मुफ़्त क्रेडिट्स प्राप्त करें (7वें दिन बोनस: +20)")}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClaimStreak}
              disabled={claimLoading}
              className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs transition-all shadow-xs disabled:opacity-50 cursor-pointer shrink-0"
            >
              {claimLoading ? t("Claiming...", "प्राप्त हो रहा है...") : t("Claim Bonus", "बोनस प्राप्त करें")}
            </button>
          </div>

          {claimSuccess && (
            <div className="p-2 rounded-xl bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 text-xs font-bold text-center">
              {claimSuccess}
            </div>
          )}

          {errorMessage && (
            <div className="p-2.5 rounded-xl bg-rose-950/80 border border-rose-500/40 text-xs font-bold text-rose-300 flex items-center gap-2">
              <X size={15} className="shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-xs font-bold text-emerald-300 flex items-center gap-2">
              <Check size={15} className="shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Section Header & Mode Toggle */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Flame size={14} className="text-orange-400 shrink-0" />
              <span>{isCustomMode ? t("Custom Amount", "कस्टम राशि") : t("Recommended Talktime Packages", "अनुशंसित टॉकटाइम पैकेज")}</span>
            </span>
            <button
              type="button"
              onClick={() => setIsCustomMode(!isCustomMode)}
              className="text-xs text-amber-400 hover:text-amber-300 font-semibold cursor-pointer underline"
            >
              {isCustomMode ? t("Browse Packages", "पैक सूची देखें") : t("Enter Custom Amount", "कस्टम राशि दर्ज करें")}
            </button>
          </div>

          {!isCustomMode ? (
            <div className="space-y-4">
              {/* Talktime Packages Tile Grid (Clean, Equal Height, Zero Text Breaking) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">
                {talktimePacks.map((pack) => {
                  const isSelected = selectedPack?.id === pack.id;
                  const totalBenefit = pack.amount + pack.bonus;
                  return (
                    <div
                      key={pack.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedPack(pack)}
                      onKeyDown={(e) => e.key === "Enter" && setSelectedPack(pack)}
                      className={`relative p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between select-none ${
                        isSelected
                          ? "bg-amber-500/15 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.25)] ring-1 ring-amber-400/50"
                          : "bg-slate-900/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900"
                      }`}
                    >
                      {/* Top Row: Tag badge and Radio check */}
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        {pack.tag ? (
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border truncate ${
                              pack.popular
                                ? "bg-orange-500/20 text-orange-300 border-orange-500/40"
                                : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                            }`}
                          >
                            {pack.tag}
                          </span>
                        ) : (
                          <span />
                        )}
                        <div
                          className={`w-4 h-4 rounded-full border shrink-0 flex items-center justify-center ${
                            isSelected ? "border-amber-400 bg-amber-400 text-slate-950" : "border-slate-600"
                          }`}
                        >
                          {isSelected && <Check size={10} strokeWidth={3} />}
                        </div>
                      </div>

                      {/* Main Talktime Big Display */}
                      <div className="my-1">
                        <div className="text-lg sm:text-xl font-bold font-serif text-amber-300 leading-tight">
                          ₹{totalBenefit}
                        </div>
                        <div className="text-[10px] text-amber-400/90 font-medium">Talktime Value</div>
                        <div className="text-[11px] font-semibold text-slate-200 mt-1 truncate" title={pack.label}>
                          {pack.label}
                        </div>
                      </div>

                      {/* Cost breakdown */}
                      <div className="pt-2 mt-1 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">
                          Pay <strong className="text-slate-100">₹{pack.amount}</strong>
                        </span>
                        {pack.bonus > 0 && (
                          <span className="text-emerald-400 font-bold text-[10px]">
                            +₹{pack.bonus} Free
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Special Consultation & Kundli Passes */}
              <div className="space-y-2 pt-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300/90 flex items-center gap-1.5">
                  <Sparkles size={13} className="text-amber-400" />
                  <span>Special Passes & Features</span>
                </span>

                <div className="space-y-2">
                  {specialPasses.map((pass) => {
                    const isSelected = selectedPack?.id === pass.id;
                    return (
                      <div
                        key={pass.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedPack(pass)}
                        onKeyDown={(e) => e.key === "Enter" && setSelectedPack(pass)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 select-none ${
                          isSelected
                            ? "bg-amber-500/15 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.2)] ring-1 ring-amber-400/50"
                            : "bg-slate-900/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-5 h-5 rounded-full border shrink-0 flex items-center justify-center ${
                              isSelected ? "border-amber-400 bg-amber-400 text-slate-950" : "border-slate-600"
                            }`}
                          >
                            {isSelected && <Check size={11} strokeWidth={3} />}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-xs sm:text-sm text-slate-100 truncate">
                                {pass.label}
                              </span>
                              {pass.tag && (
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shrink-0">
                                  {pass.tag}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                              {pass.isTrial
                                ? "Ask unlimited questions to any astrologer for 5 continuous hours"
                                : pass.id.includes("vivah")
                                ? "Full 36-Guna matching + Mangal Dosha check for 7 days"
                                : "Complete 25-page Maha-Kundli with Dasha analysis & PDF"}
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-base font-serif font-bold text-amber-300">₹{pass.amount}</div>
                          {pass.bonus > 0 && (
                            <span className="text-[10px] text-emerald-400 font-semibold block">₹{pass.amount + pass.bonus} Value</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300 block">
                Enter Custom Recharge Amount (Min ₹10, Step ₹5)
              </label>
              <div className="flex gap-2">
                <span className="p-3 rounded-xl border border-slate-700 bg-slate-950 text-lg font-serif font-bold text-amber-400">
                  ₹
                </span>
                <input
                  type="number"
                  min="10"
                  step="5"
                  value={customAmount || ""}
                  onChange={(e) => setCustomAmount(Number(e.target.value) || 0)}
                  className="flex-1 p-3 rounded-xl border border-slate-700 bg-slate-950 text-lg font-serif font-bold text-slate-100 placeholder-slate-500 focus:border-amber-400 outline-none"
                  placeholder="Enter amount (e.g. 150)"
                />
              </div>
              <div className="flex gap-2 pt-1">
                {[50, 100, 250, 500].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setCustomAmount(amt)}
                    className="flex-1 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-semibold transition-colors cursor-pointer"
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Fixed Bottom Footer with Payment CTA */}
        <div className="shrink-0 p-3.5 sm:p-4 bg-[#060913] border-t border-amber-500/20">
          <button
            id="btn-confirm-recharge"
            type="button"
            onClick={() => handlePay(activeAmount, activeBonus, activeIsTrial)}
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/25 border border-amber-400/40 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-all active:scale-[0.99]"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>{t("Securing Order...", "ऑर्डर सुरक्षित किया जा रहा है...")}</span>
              </>
            ) : (
              <>
                <Zap size={16} className="fill-current text-slate-950" />
                <span>
                  {activeIsTrial
                    ? t("Activate 5-Hour Pass for ₹50", "₹50 में 5-घंटे का पास सक्रिय करें")
                    : `${t("Pay", "भुगतान करें")} ₹${activeAmount} (${t("Get", "पाएं")} ₹${activeAmount + activeBonus} ${t("Talktime", "टॉकटाइम")})`}
                </span>
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-2 sm:gap-3 text-[10px] text-slate-400 text-center mt-2.5 flex-wrap">
            <span className="flex items-center gap-1">
              <ShieldCheck size={12} className="text-emerald-400" />
              {t("100% Secure Checkout", "100% सुरक्षित भुगतान")}
            </span>
            <span>•</span>
            <span>{t("UPI, Cards & NetBanking", "UPI, कार्ड्स एवं नेटबैंकिंग")}</span>
            <span>•</span>
            <span>{t("Instant Credit", "तुरंत क्रेडिट")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
