import React, { useState, useEffect } from "react";
import {
  Award,
  Phone,
  Power,
  DollarSign,
  IndianRupee,
  Sliders,
  Send,
  Clock,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Building2,
  ArrowRight,
  TrendingUp,
  User,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { PageRoute, AstrologerAdminRecord, PayoutRequestItem } from "../../types";

interface AstrologerPortalPageProps {
  onNavigate: (route: PageRoute) => void;
}

export const AstrologerPortalPage: React.FC<AstrologerPortalPageProps> = ({ onNavigate }) => {
  // Auth state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);

  // Astrologer Profile & Status
  const [astro, setAstro] = useState<AstrologerAdminRecord | null>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [customPrice, setCustomPrice] = useState(25);
  const [priceSaving, setPriceSaving] = useState(false);

  // Payout Requests
  const [payouts, setPayouts] = useState<PayoutRequestItem[]>([]);
  const [requestAmount, setRequestAmount] = useState<number>(1000);
  const [payoutMethod, setPayoutMethod] = useState<"upi" | "bank_transfer">("upi");
  const [upiId, setUpiId] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountHolder, setAccountHolder] = useState("");

  const [activeTab, setActiveTab] = useState<"dashboard" | "payouts" | "settings">("dashboard");

  // Check saved session in localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("astroguru_astrologer_session");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setAstro(parsed);
          setIsOnline(parsed.isOnline || false);
          setCustomPrice(parsed.pricePerMin || 25);
          setUpiId(parsed.bankDetails?.upiId || "");
          setAccountNumber(parsed.bankDetails?.accountNumber || "");
          setIfscCode(parsed.bankDetails?.ifscCode || "");
          setBankName(parsed.bankDetails?.bankName || "");
          setAccountHolder(parsed.bankDetails?.accountHolderName || parsed.name || "");
          setIsLoggedIn(true);
          fetchPayoutHistory(parsed.slug);
        } catch (e) {
          // Ignore
        }
      }
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLoginError("");

    try {
      const res = await fetch("/api/astrologer/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailInput, password: passwordInput }),
      });
      const data = await res.json();
      if (data.status === "ok" && data.astrologer) {
        setAstro(data.astrologer);
        setIsOnline(data.astrologer.isOnline || false);
        setCustomPrice(data.astrologer.pricePerMin || 25);
        setUpiId(data.astrologer.bankDetails?.upiId || "");
        setAccountNumber(data.astrologer.bankDetails?.accountNumber || "");
        setIfscCode(data.astrologer.bankDetails?.ifscCode || "");
        setBankName(data.astrologer.bankDetails?.bankName || "");
        setAccountHolder(data.astrologer.bankDetails?.accountHolderName || data.astrologer.name || "");
        setIsLoggedIn(true);
        localStorage.setItem("astroguru_astrologer_session", JSON.stringify(data.astrologer));
        fetchPayoutHistory(data.astrologer.slug);
      } else {
        setLoginError(data.error || "Invalid credentials");
      }
    } catch (err) {
      setLoginError("Failed to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = () => {
    setEmailInput("demo@astroguru.com");
    setPasswordInput("astro123");
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setAstro(null);
    localStorage.removeItem("astroguru_astrologer_session");
  };

  const fetchPayoutHistory = async (slug: string) => {
    try {
      const res = await fetch(`/api/astrologer/payout?slug=${slug}`);
      const data = await res.json();
      if (data.payouts) setPayouts(data.payouts);
    } catch (e) {
      // Ignore
    }
  };

  const handleToggleOnline = async () => {
    if (!astro) return;
    const nextStatus = !isOnline;
    setIsOnline(nextStatus);

    try {
      await fetch("/api/astrologer/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: astro.slug, isOnline: nextStatus }),
      });
      const updated = { ...astro, isOnline: nextStatus };
      setAstro(updated);
      localStorage.setItem("astroguru_astrologer_session", JSON.stringify(updated));
    } catch (e) {
      // Revert if error
      setIsOnline(!nextStatus);
    }
  };

  const handleSavePrice = async () => {
    if (!astro) return;
    setPriceSaving(true);
    try {
      await fetch("/api/astrologer/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: astro.slug, pricePerMin: customPrice }),
      });
      const updated = { ...astro, pricePerMin: customPrice };
      setAstro(updated);
      localStorage.setItem("astroguru_astrologer_session", JSON.stringify(updated));
      alert(`Fee successfully updated to ₹${customPrice}/min!`);
    } catch (e) {
      alert("Failed to update rate");
    } finally {
      setPriceSaving(false);
    }
  };

  const handleSaveBankDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!astro) return;
    setLoading(true);
    try {
      const bankDetails = {
        accountHolderName: accountHolder,
        accountNumber,
        ifscCode,
        bankName,
        upiId,
      };
      await fetch("/api/astrologer/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: astro.slug, bankDetails }),
      });
      const updated = { ...astro, bankDetails };
      setAstro(updated);
      localStorage.setItem("astroguru_astrologer_session", JSON.stringify(updated));
      alert("Bank & UPI settings saved!");
    } catch (e) {
      alert("Failed to save bank details");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!astro) return;

    if (requestAmount <= 0) {
      alert("Please enter a valid amount");
      return;
    }

    if (requestAmount > (astro.withdrawableBalance || 0)) {
      alert(`Insufficient balance. Maximum withdrawable: ₹${astro.withdrawableBalance || 0}`);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/astrologer/payout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          astrologerSlug: astro.slug,
          amount: requestAmount,
          payoutMethod,
          payoutDetails: {
            accountHolderName: accountHolder,
            accountNumber,
            ifscCode,
            bankName,
            upiId,
          },
        }),
      });
      const data = await res.json();
      if (data.status === "ok") {
        alert("Withdrawal request sent to Admin! Payout will be processed via UPI/Bank.");
        fetchPayoutHistory(astro.slug);
      } else {
        alert(data.error || "Failed to submit request");
      }
    } catch (e) {
      alert("Error submitting withdrawal request");
    } finally {
      setLoading(false);
    }
  };

  // IF NOT LOGGED IN: SHOW LOGIN SCREEN
  if (!isLoggedIn) {
    return (
      <div className="w-full min-h-screen bg-[#070b14] text-slate-100 flex items-center justify-center p-4">
        <div className="relative w-full max-w-md p-6 sm:p-8 rounded-3xl bg-[#0e1428] border border-purple-500/30 shadow-[0_10px_40px_rgba(0,0,0,0.6)] space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white mx-auto shadow-lg shadow-purple-500/30">
              <Award size={32} />
            </div>
            <h1 className="text-2xl font-bold text-white font-display">Astrologer Partner Portal</h1>
            <p className="text-xs text-slate-400">
              Sign in with credentials provided by AstroGuru Admin to manage your consultations, rate &amp; payouts.
            </p>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Registered Astrologer Email</label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="उदा. dharmendra@astroguru.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-purple-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Password</label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-purple-500 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-purple-600/30 transition-all cursor-pointer"
            >
              {loading ? "Signing in..." : "Login to Astrologer Dashboard"}
            </button>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={handleDemoFill}
                className="text-[11px] text-purple-400 hover:underline inline-flex items-center gap-1"
              >
                <Sparkles size={12} /> Click here to auto-fill demo partner login
              </button>
            </div>
          </form>

          <div className="pt-4 border-t border-white/10 text-center">
            <button
              type="button"
              onClick={() => onNavigate({ page: "home" })}
              className="text-xs text-slate-400 hover:text-white"
            >
              ← Back to Main App
            </button>
          </div>
        </div>
      </div>
    );
  }

  // IF LOGGED IN: SHOW ASTROLOGER DASHBOARD
  return (
    <div className="w-full min-h-screen bg-[#070b14] text-slate-100 flex flex-col pb-24">
      {/* Astrologer Top Header */}
      <header className="bg-[#0e1428] border-b border-purple-500/20 px-4 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src={astro?.portrait || "/portraits/rohan.png"}
            alt={astro?.name}
            className="w-12 h-12 rounded-2xl object-cover border-2 border-purple-500 shadow-md"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-white font-display">{astro?.name}</h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40">
                Verified Astrologer
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {astro?.specialties?.join(" • ")} | {astro?.experienceYears} Yrs Exp
            </p>
          </div>
        </div>

        {/* Live Availability Toggle Button */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleToggleOnline}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg transition-all cursor-pointer ${
              isOnline
                ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30 ring-2 ring-emerald-400"
                : "bg-slate-800 hover:bg-slate-700 text-slate-300"
            }`}
          >
            <Power size={15} className={isOnline ? "animate-pulse" : ""} />
            <span>{isOnline ? "🟢 ONLINE (Ready for Calls)" : "⚪ OFFLINE (Unavailable)"}</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition-colors"
            title="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-[#0b101f] border-b border-white/10 px-4 sm:px-8 flex items-center gap-2 py-2">
        {[
          { id: "dashboard", label: "Earnings & Rates", icon: TrendingUp },
          { id: "payouts", label: "Request Payout / History", icon: IndianRupee },
          { id: "settings", label: "Bank & UPI Details", icon: Building2 },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                isActive ? "bg-purple-600 text-white shadow-md shadow-purple-600/20" : "text-slate-400 hover:text-white"
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Content */}
      <main className="max-w-5xl w-full mx-auto p-4 sm:p-8 space-y-6">
        {/* TAB 1: DASHBOARD & PRICING */}
        {activeTab === "dashboard" && (
          <div className="space-y-6 animate-fadeIn">
            {/* Earnings Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-[#0e1428] border border-emerald-500/30">
                <div className="text-xs text-slate-400 mb-1">Withdrawable Balance (निकासी योग्य राशि)</div>
                <div className="text-3xl font-extrabold text-emerald-400 font-display">
                  ₹{astro?.withdrawableBalance?.toLocaleString() || 0}
                </div>
                <div className="text-[11px] text-slate-400 mt-2">Available to transfer to your Bank/UPI</div>
              </div>

              <div className="p-5 rounded-2xl bg-[#0e1428] border border-purple-500/20">
                <div className="text-xs text-slate-400 mb-1">Total Lifetime Earned (कुल कमाई)</div>
                <div className="text-3xl font-extrabold text-white font-display">
                  ₹{astro?.lifetimeGrossEarnings?.toLocaleString() || 0}
                </div>
                <div className="text-[11px] text-slate-400 mt-2">Across all voice and chat consultations</div>
              </div>

              <div className="p-5 rounded-2xl bg-[#0e1428] border border-indigo-500/20">
                <div className="text-xs text-slate-400 mb-1">Already Paid Out (सफल भुगतान)</div>
                <div className="text-3xl font-extrabold text-indigo-300 font-display">
                  ₹{astro?.totalPaidOut?.toLocaleString() || 0}
                </div>
                <div className="text-[11px] text-slate-400 mt-2">Settled directly into your bank account</div>
              </div>
            </div>

            {/* Price Per Minute Customizer */}
            <div className="p-6 rounded-3xl bg-[#0e1428] border border-amber-500/30 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Sliders className="text-amber-400" size={18} />
                    <span>Set Your Custom Call Rate (अपनी फीस तय करें)</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    You can set your consulting fee between ₹10 and ₹150 per minute.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-2xl font-black text-amber-300">₹{customPrice}</span>
                  <span className="text-xs text-slate-400">/ min</span>
                </div>
              </div>

              <div className="space-y-2">
                <input
                  type="range"
                  min={10}
                  max={120}
                  step={5}
                  value={customPrice}
                  onChange={(e) => setCustomPrice(Number(e.target.value))}
                  className="w-full accent-amber-400 h-2 bg-slate-950 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>Min: ₹10/min</span>
                  <span>Recommended: ₹25 - ₹45/min</span>
                  <span>Max: ₹120/min</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span>
                  💡 <strong>Your Net Earning:</strong> You earn <strong>70% (₹{(customPrice * 0.7).toFixed(1)}/min)</strong> on every consultation minute!
                </span>
                <button
                  type="button"
                  disabled={priceSaving}
                  onClick={handleSavePrice}
                  className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md cursor-pointer"
                >
                  {priceSaving ? "Saving..." : "Save My New Rate"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: REQUEST PAYOUT & HISTORY */}
        {activeTab === "payouts" && (
          <div className="space-y-6 animate-fadeIn">
            {/* Payout Request Card */}
            <div className="p-6 rounded-3xl bg-[#0e1428] border border-emerald-500/30 space-y-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <IndianRupee className="text-emerald-400" size={18} />
                  <span>Request Funds Withdrawal (पैसे निकालें)</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Withdrawal requests are reviewed and sent to your bank/UPI within 24 hours.
                </p>
              </div>

              <form onSubmit={handleRequestPayout} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      Withdrawal Amount (₹) — Max: ₹{astro?.withdrawableBalance || 0}
                    </label>
                    <input
                      type="number"
                      required
                      min={100}
                      max={astro?.withdrawableBalance || 0}
                      value={requestAmount}
                      onChange={(e) => setRequestAmount(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold text-base outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Transfer Mode</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPayoutMethod("upi")}
                        className={`py-2 rounded-xl font-bold border transition-all ${
                          payoutMethod === "upi" ? "bg-emerald-600 border-emerald-400 text-white" : "bg-slate-950 text-slate-400"
                        }`}
                      >
                        UPI (Instant)
                      </button>
                      <button
                        type="button"
                        onClick={() => setPayoutMethod("bank_transfer")}
                        className={`py-2 rounded-xl font-bold border transition-all ${
                          payoutMethod === "bank_transfer" ? "bg-emerald-600 border-emerald-400 text-white" : "bg-slate-950 text-slate-400"
                        }`}
                      >
                        Bank Account (NEFT/IMPS)
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-300 text-xs">
                  {payoutMethod === "upi" ? (
                    <div>
                      Target UPI ID: <strong className="text-emerald-400 font-mono">{upiId || "Not set (Please set in Bank tab)"}</strong>
                    </div>
                  ) : (
                    <div>
                      Target Account: <strong className="text-emerald-400 font-mono">{accountNumber || "Not set"}</strong> ({bankName})
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading || (astro?.withdrawableBalance || 0) <= 0}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg disabled:opacity-50 cursor-pointer"
                >
                  {loading ? "Sending..." : "Submit Withdrawal Request"}
                </button>
              </form>
            </div>

            {/* Payout History Table */}
            <div className="rounded-2xl bg-[#0b101f] border border-white/10 overflow-hidden">
              <div className="p-4 border-b border-white/10 font-bold text-sm text-white">
                Payout &amp; Settlement History
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/80 text-slate-400 uppercase text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Method</th>
                      <th className="py-3 px-4">Requested Date</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Bank UTR / Ref Number</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {payouts.map((p) => (
                      <tr key={p.id || (p as any)._id} className="hover:bg-white/5">
                        <td className="py-3 px-4 font-bold text-emerald-400 text-sm">₹{p.amount.toLocaleString()}</td>
                        <td className="py-3 px-4 uppercase text-[10px] font-bold text-slate-300">{p.payoutMethod}</td>
                        <td className="py-3 px-4 text-slate-400 text-[11px]">{new Date(p.requestedAt).toLocaleDateString()}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.status === "paid"
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                : p.status === "rejected"
                                ? "bg-rose-500/20 text-rose-300"
                                : "bg-amber-500/20 text-amber-300 animate-pulse"
                            }`}
                          >
                            {p.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-300">{p.utrNumber || "Awaiting settlement"}</td>
                      </tr>
                    ))}
                    {payouts.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-slate-500">
                          No payout requests yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SETTINGS & BANK DETAILS */}
        {activeTab === "settings" && (
          <div className="p-6 sm:p-8 rounded-3xl bg-[#0e1428] border border-white/10 space-y-5 animate-fadeIn max-w-xl">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Building2 className="text-indigo-400" size={18} />
                <span>Your Bank Account &amp; UPI Setup</span>
              </h3>
              <p className="text-xs text-slate-400">
                Where should AstroGuru Admin deposit your weekly consultation earnings?
              </p>
            </div>

            <form onSubmit={handleSaveBankDetails} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">UPI ID (e.g. GPay / PhonePe / Paytm)</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="name@okhdfcbank"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-indigo-500 font-mono text-sm"
                />
              </div>

              <div className="pt-2 border-t border-white/10">
                <span className="text-slate-400 text-[11px] block mb-3 font-semibold">Or Direct Bank Details:</span>
                <div className="space-y-3">
                  <div>
                    <label className="block text-slate-300 mb-1">Account Holder Name</label>
                    <input
                      type="text"
                      value={accountHolder}
                      onChange={(e) => setAccountHolder(e.target.value)}
                      placeholder="Acharya Dharmendra"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 mb-1">Account Number</label>
                      <input
                        type="text"
                        value={accountNumber}
                        onChange={(e) => setAccountNumber(e.target.value)}
                        placeholder="5010049281928"
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 mb-1">IFSC Code</label>
                      <input
                        type="text"
                        value={ifscCode}
                        onChange={(e) => setIfscCode(e.target.value)}
                        placeholder="HDFC0000128"
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-indigo-500 font-mono uppercase"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1">Bank Name</label>
                    <input
                      type="text"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder="HDFC Bank / State Bank of India"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md cursor-pointer"
              >
                {loading ? "Saving..." : "Save Bank & UPI Details"}
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};
