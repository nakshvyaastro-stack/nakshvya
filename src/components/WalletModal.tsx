import { useState, useEffect } from "react";
import { X, Wallet, Sparkles, Check, ShieldCheck, Loader2, Zap, Flame, Crown, Clock } from "lucide-react";
import { RECHARGE_PACKS, RechargePack } from "../lib/razorpay";
import { useAuth } from "@clerk/clerk-react";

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
}

export default function WalletModal({
  freeCredits,
  paidCredits,
  claimStreak,
  onClose,
  onRecharge,
}: WalletModalProps) {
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
      const token = await getToken();
      const res = await fetch("/api/wallet/claim", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (res.ok) {
        setClaimSuccess(`Claimed ${data.added} Free Credits! Streak: ${data.streak} days`);
        onRecharge(0, data.added, false);
      } else {
        setErrorMessage(data.error || "Failed to claim");
      }
    } catch {
      setErrorMessage("Network error during claim");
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
      const token = await getToken();
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        },
        body: JSON.stringify({
          amount,
          bonus,
          isTrial,
        }),
      });

      if (!orderRes.ok) {
        throw new Error("Unable to initialize payment order");
      }

      const orderData = await orderRes.json();

      // 2. If Razorpay Key is configured and script loaded, open standard modal
      if (window.Razorpay && orderData.keyId && !orderData.isSimulated) {
        const options = {
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency || "INR",
          name: "Astroguru Vedic Consult",
          description: isTrial ? "5-Hour Unlimited Chat Pass" : `₹${amount} Wallet Recharge (+₹${bonus} Bonus)`,
          order_id: orderData.orderId,
          handler: async (response: any) => {
            // Verify HMAC signature on backend
            const token = await getToken();
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { 
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
              },
              body: JSON.stringify({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                amount,
                bonus,
                isTrial,
              }),
            });

            const verifyData = await verifyRes.json();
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
            name: "Astro Seeker",
            email: "seeker@astroguru.com",
            contact: "9999999999",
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
      const verifyRes = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({
          razorpayOrderId: orderData.orderId,
          razorpayPaymentId: `pay_${Date.now()}`,
          razorpaySignature: "simulated_valid_signature",
          amount,
          bonus,
          isTrial,
        }),
      });

      const verifyData = await verifyRes.json();
      
      if (!verifyRes.ok) {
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

  return (
    <div
      id="wallet-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wallet-modal-title"
        className="relative w-full max-w-lg rounded-2xl bg-[#0b101d] border border-amber-500/40 shadow-[0_0_50px_rgba(245,158,11,0.15)] p-5 sm:p-6 text-slate-100 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X size={20} />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/40 text-amber-400">
            <Wallet size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 id="wallet-modal-title" className="font-serif text-lg sm:text-xl font-bold text-amber-200">
                Astroguru Wallet & Talktime
              </h2>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold">
                100% SECURE
              </span>
            </div>
            <p className="text-xs text-slate-300">
              Instant recharge for Live Astrology Calls & Chat Readings
            </p>
          </div>
        </div>

        {/* Current Balance Display */}
        <div className="grid grid-cols-2 gap-2.5 mb-4">
          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col justify-center">
            <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">Free Credits</span>
            <div className="text-xl sm:text-2xl font-serif font-bold text-slate-100 mt-0.5">
              {freeCredits.toFixed(0)} <span className="text-xs font-normal text-slate-400">pts</span>
            </div>
            <span className="text-[10px] text-emerald-400">Auto-used first for chats</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/90 border border-amber-500/30 flex flex-col justify-center">
            <span className="text-[11px] text-amber-300/80 font-semibold uppercase tracking-wider">Paid Talktime</span>
            <div className="text-xl sm:text-2xl font-serif font-bold text-amber-300 mt-0.5">
              ₹{paidCredits.toFixed(0)}
            </div>
            <span className="text-[10px] text-amber-400/90">Valid for Live Calls & Chats</span>
          </div>
        </div>

        {/* Daily Streak Bonus Bar */}
        <div className="mb-4 p-2.5 px-3.5 rounded-xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/15 border border-amber-500/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-amber-400 shrink-0" />
            <div>
              <div className="text-xs font-bold text-slate-100">
                Daily Login Bonus • <span className="text-amber-400">Day {claimStreak}</span>
              </div>
              <div className="text-[10px] text-slate-300">Claim free daily credits (Day 7 bonus: +20)</div>
            </div>
          </div>
          <button
            onClick={handleClaimStreak}
            disabled={claimLoading}
            className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs transition-all shadow-xs disabled:opacity-50 cursor-pointer shrink-0"
          >
            {claimLoading ? "Claiming..." : "Claim Bonus"}
          </button>
        </div>

        {claimSuccess && (
          <div className="mb-3 p-2 rounded-xl bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 text-xs font-bold text-center">
            {claimSuccess}
          </div>
        )}

        {errorMessage && (
          <div className="mb-3 p-2.5 rounded-xl bg-rose-950/80 border border-rose-500/40 text-xs font-bold text-rose-300 flex items-center gap-2">
            <X size={15} />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-3 p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-xs font-bold text-emerald-300 flex items-center gap-2">
            <Check size={15} />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Section Title */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
            <Flame size={14} className="text-orange-400" />
            Special Talktime Packages (Extra Bonus)
          </span>
          <button
            type="button"
            onClick={() => setIsCustomMode(!isCustomMode)}
            className="text-[11px] text-amber-400 hover:underline font-semibold cursor-pointer"
          >
            {isCustomMode ? "Choose Pack" : "Custom Amount"}
          </button>
        </div>

        {/* Grand Slam Packages Grid */}
        {!isCustomMode ? (
          <div className="space-y-2 mb-4 max-h-60 overflow-y-auto pr-1">
            {RECHARGE_PACKS.filter((p) => !p.isTrial).map((pack) => {
              const isSelected = selectedPack?.id === pack.id;
              const totalBenefit = pack.amount + pack.bonus;
              return (
                <div
                  key={pack.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedPack(pack)}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedPack(pack)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? "bg-amber-500/15 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.2)]"
                      : "bg-slate-900/60 border-slate-800 hover:border-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                        isSelected ? "border-amber-400 bg-amber-400 text-slate-950" : "border-slate-600"
                      }`}
                    >
                      {isSelected && <Check size={12} strokeWidth={3} />}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-100">{pack.label}</span>
                        {pack.tag && (
                          <span
                            className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                              pack.popular
                                ? "bg-orange-500/20 text-orange-300 border-orange-500/40"
                                : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                            }`}
                          >
                            {pack.tag}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-300 mt-0.5">
                        Get <strong className="text-amber-300">₹{totalBenefit}</strong> Talktime ({pack.bonus > 0 ? `₹${pack.amount} + ₹${pack.bonus} Free Bonus` : `₹${pack.amount}`})
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-base font-serif font-bold text-amber-300">₹{pack.amount}</div>
                    {pack.bonus > 0 && (
                      <div className="text-[10px] text-emerald-400 font-semibold">Save {Math.round((pack.bonus / totalBenefit) * 100)}%</div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* 5-Hour Unlimited Chat Pass */}
            {RECHARGE_PACKS.find((p) => p.isTrial) && (
              <div
                role="button"
                tabIndex={0}
                onClick={() => setSelectedPack(RECHARGE_PACKS.find((p) => p.isTrial)!)}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedPack(RECHARGE_PACKS.find((p) => p.isTrial)!)}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between mt-2 ${
                  selectedPack?.isTrial
                    ? "bg-emerald-500/15 border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
                    : "bg-slate-900/60 border-slate-800 hover:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      selectedPack?.isTrial ? "border-emerald-400 bg-emerald-400 text-slate-950" : "border-slate-600"
                    }`}
                  >
                    {selectedPack?.isTrial && <Check size={12} strokeWidth={3} />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-100 flex items-center gap-1">
                        <Clock size={14} className="text-emerald-400" /> 5-Hour Unlimited Chat Pass
                      </span>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        UNLIMITED
                      </span>
                    </div>
                    <div className="text-xs text-slate-300 mt-0.5">
                      Ask unlimited questions to any astrologer for 5 continuous hours
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-base font-serif font-bold text-emerald-300">₹50</div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mb-4 p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-2">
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
                value={customAmount}
                onChange={(e) => setCustomAmount(Number(e.target.value))}
                className="flex-1 p-3 rounded-xl border border-slate-700 bg-slate-950 text-lg font-serif font-bold text-slate-100 placeholder-slate-500 focus:border-amber-400 outline-none"
                placeholder="Enter amount (e.g. 150)"
              />
            </div>
            <div className="flex gap-2 mt-3">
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

        {/* Action Button */}
        <div className="pt-2 border-t border-slate-800/80">
          <button
            id="btn-confirm-recharge"
            type="button"
            onClick={() => handlePay(activeAmount, activeBonus, activeIsTrial)}
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/25 border border-amber-400/40 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-all active:scale-98"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Securing Order...</span>
              </>
            ) : (
              <>
                <Zap size={16} className="fill-current text-slate-950" />
                <span>
                  {activeIsTrial
                    ? "Activate 5-Hour Pass for ₹50"
                    : `Pay ₹${activeAmount} (Get ₹${activeAmount + activeBonus} Talktime)`}
                </span>
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-3 text-[11px] text-slate-400 text-center mt-2.5">
            <span className="flex items-center gap-1">
              <ShieldCheck size={13} className="text-emerald-400" />
              UPI, Cards & NetBanking
            </span>
            <span>•</span>
            <span>Instant Credit</span>
            <span>•</span>
            <span>Unused Balance Never Expires</span>
          </div>
        </div>
      </div>
    </div>
  );
}
