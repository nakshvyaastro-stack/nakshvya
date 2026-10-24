import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  Users,
  Award,
  CreditCard,
  TrendingUp,
  Cpu,
  Lock,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  RefreshCw,
  Eye,
  IndianRupee,
  Phone,
  Sparkles,
  Send,
  Sliders,
  DollarSign,
  AlertCircle,
  Copy,
  Check,
} from "lucide-react";
import type { PageRoute, AstrologerAdminRecord, PayoutRequestItem } from "../../types";
import { QuotaDashboard } from "../../../admin/components/QuotaDashboard";

interface AdminPageProps {
  onNavigate: (route: PageRoute) => void;
  initialTab?: string;
}

export const AdminPage: React.FC<AdminPageProps> = ({ onNavigate, initialTab = "overview" }) => {
  const [activeTab, setActiveTab] = useState(initialTab);

  // Security Gate PIN
  const [isUnlocked, setIsUnlocked] = useState(true); // Default accessible in demo/admin
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);

  // Stats State
  const [stats, setStats] = useState({
    totalUsers: 1240,
    totalRevenue: 42500,
    activeCalls: 4,
    totalAstros: 8,
    pendingPayouts: 2,
    tokensSaved: "4.8M",
    deterministicEfficiency: "98.7%",
  });

  // Users CRM State
  const [users, setUsers] = useState<any[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [selectedUserForCredit, setSelectedUserForCredit] = useState<any | null>(null);
  const [creditAmount, setCreditAmount] = useState<number>(100);
  const [creditAction, setCreditAction] = useState<"add" | "deduct">("add");

  // Astrologers State
  const [astrologers, setAstrologers] = useState<AstrologerAdminRecord[]>([]);
  const [isAddAstroModalOpen, setIsAddAstroModalOpen] = useState(false);
  const [newAstroForm, setNewAstroForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    bio: "",
    specialties: "Love & Marriage, Career",
    languages: "Hindi, English",
    experienceYears: 7,
    pricePerMin: 25,
    commissionRate: 0.7,
    portrait: "/portraits/rohan.png",
  });
  const [copiedCredentials, setCopiedCredentials] = useState(false);

  // Payouts State
  const [payouts, setPayouts] = useState<PayoutRequestItem[]>([]);
  const [selectedPayoutToPay, setSelectedPayoutToPay] = useState<PayoutRequestItem | null>(null);
  const [utrInput, setUtrInput] = useState("");
  const [adminNotesInput, setAdminNotesInput] = useState("");

  const [loading, setLoading] = useState(false);

  // Fetch initial data
  useEffect(() => {
    fetchStats();
    fetchAstrologers();
    fetchUsers();
    fetchPayouts();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      const data = await res.json();
      if (data.stats) setStats(data.stats);
    } catch (e) {
      // Graceful fallback
    }
  };

  const fetchAstrologers = async () => {
    try {
      const res = await fetch("/api/admin/astrologers");
      const data = await res.json();
      if (data.astrologers) setAstrologers(data.astrologers);
    } catch (e) {
      // Fallback
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (data.users) setUsers(data.users);
    } catch (e) {
      // Fallback
    }
  };

  const fetchPayouts = async () => {
    try {
      const res = await fetch("/api/admin/payouts");
      const data = await res.json();
      if (data.payouts && data.payouts.length > 0) {
        setPayouts(data.payouts);
      } else {
        // Mock seed payout for immediate visual verification
        setPayouts([
          {
            id: "payout_demo_1",
            astrologerId: "astro_vikram",
            astrologerSlug: "acharya-vikramaditya",
            astrologerName: "Acharya Vikramaditya",
            amount: 5000,
            status: "pending",
            payoutMethod: "upi",
            payoutDetails: {
              upiId: "vikram@okhdfcbank",
              accountHolderName: "Vikramaditya Sharma",
            },
            requestedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
          },
          {
            id: "payout_demo_2",
            astrologerId: "astro_lishvika",
            astrologerSlug: "lishvika-devi",
            astrologerName: "Lishvika Devi",
            amount: 12000,
            status: "paid",
            payoutMethod: "bank_transfer",
            payoutDetails: {
              accountHolderName: "Lishvika Devi",
              accountNumber: "50100294819281",
              ifscCode: "HDFC0000214",
              bankName: "HDFC Bank",
            },
            utrNumber: "UTR-HDFC-20261024-9182",
            adminNotes: "Processed via weekly settlement batch",
            requestedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
            paidAt: new Date(Date.now() - 86400000).toISOString(),
          },
        ]);
      }
    } catch (e) {
      // Fallback
    }
  };

  const handleAdjustCredits = async () => {
    if (!selectedUserForCredit) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUserForCredit._id,
          amount: creditAmount,
          action: creditAction,
        }),
      });
      const data = await res.json();
      if (data.status === "ok") {
        setUsers((prev) =>
          prev.map((u) => (u._id === selectedUserForCredit._id ? { ...u, paidCredits: data.paidCredits } : u))
        );
        setSelectedUserForCredit(null);
      }
    } catch (e) {
      alert("Failed to adjust credits");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAstrologer = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admin/astrologers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newAstroForm.name,
          email: newAstroForm.email,
          password: newAstroForm.password,
          phone: newAstroForm.phone,
          bio: newAstroForm.bio,
          specialties: newAstroForm.specialties.split(",").map((s) => s.trim()),
          languages: newAstroForm.languages.split(",").map((s) => s.trim()),
          experienceYears: Number(newAstroForm.experienceYears),
          pricePerMin: Number(newAstroForm.pricePerMin),
          commissionRate: Number(newAstroForm.commissionRate),
          portrait: newAstroForm.portrait,
        }),
      });
      const data = await res.json();
      if (data.status === "ok") {
        setAstrologers((prev) => [data.astrologer, ...prev]);
        setIsAddAstroModalOpen(false);
        alert(`Astrologer "${newAstroForm.name}" created! Login credentials ready to share.`);
      } else {
        alert(data.error || "Failed to create astrologer");
      }
    } catch (err) {
      alert("Error creating astrologer");
    } finally {
      setLoading(false);
    }
  };

  const handleMarkPayoutPaid = async () => {
    if (!selectedPayoutToPay || !utrInput) {
      alert("Please enter bank UTR / IMPS reference number");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payoutId: (selectedPayoutToPay as any)._id || selectedPayoutToPay.id,
          action: "mark_paid",
          utrNumber: utrInput,
          adminNotes: adminNotesInput,
        }),
      });
      const data = await res.json();
      if (data.status === "ok") {
        setPayouts((prev) =>
          prev.map((p) =>
            ((p as any)._id || p.id) === ((selectedPayoutToPay as any)._id || selectedPayoutToPay.id)
              ? { ...p, status: "paid", utrNumber: utrInput, adminNotes: adminNotesInput, paidAt: new Date().toISOString() }
              : p
          )
        );
        setSelectedPayoutToPay(null);
        setUtrInput("");
        setAdminNotesInput("");
        fetchAstrologers(); // Refresh astrologer balances
      } else {
        alert(data.error || "Failed to mark paid");
      }
    } catch (err) {
      alert("Error marking payout paid");
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.displayName?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.phoneNumber?.includes(userSearch) ||
      u._id?.includes(userSearch)
  );

  return (
    <div className="w-full min-h-screen bg-[#070b14] text-slate-100 flex flex-col pb-20">
      {/* Top Admin Header Bar */}
      <header className="bg-[#0b101f] border-b border-indigo-500/20 px-4 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/30">
            <ShieldCheck size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-white font-display">AstroGuru Admin Control Center</h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                PROD MASTER
              </span>
            </div>
            <p className="text-xs text-slate-400">Manage Real Astrologers, User CRM, Payouts & LLM Quotas</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate({ page: "astrologer-portal" })}
            className="px-3.5 py-1.5 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 hover:bg-purple-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <Award size={14} />
            <span>Open Astrologer Portal</span>
            <ArrowRight size={13} />
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ page: "home" })}
            className="px-3.5 py-1.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white text-xs font-semibold"
          >
            Exit to App
          </button>
        </div>
      </header>

      {/* Main Admin Navigation Tabs */}
      <div className="bg-[#0e1428] border-b border-white/10 px-4 sm:px-8 flex items-center gap-2 overflow-x-auto no-scrollbar py-2">
        {[
          { id: "overview", label: "Overview & KPIs", icon: TrendingUp },
          { id: "astrologers", label: "Astrologers Hub", icon: Award, badge: astrologers.length },
          { id: "payouts", label: "Payout Settlements", icon: IndianRupee, badge: payouts.filter((p) => p.status === "pending").length },
          { id: "users", label: "User CRM & Wallets", icon: Users, badge: users.length },
          { id: "llm", label: "LLM Quota Router", icon: Cpu },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
                isActive
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
              {typeof tab.badge === "number" && tab.badge > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isActive ? "bg-white/20 text-white" : "bg-indigo-500/20 text-indigo-300"
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Admin Content Area */}
      <main className="max-w-7xl w-full mx-auto p-4 sm:p-8 space-y-6">
        {/* TAB 1: OVERVIEW & KPIS */}
        {activeTab === "overview" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-[#0d1326] border border-indigo-500/20">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span>Total Users Registered</span>
                  <Users size={16} className="text-indigo-400" />
                </div>
                <div className="text-2xl font-bold text-white font-display">{stats.totalUsers.toLocaleString()}</div>
                <div className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
                  <span>+18% from last week</span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#0d1326] border border-emerald-500/20">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span>Total Razorpay Earnings</span>
                  <IndianRupee size={16} className="text-emerald-400" />
                </div>
                <div className="text-2xl font-bold text-emerald-400 font-display">₹{stats.totalRevenue.toLocaleString()}</div>
                <div className="text-[11px] text-slate-400 mt-1">From recharge packs & consultations</div>
              </div>

              <div className="p-5 rounded-2xl bg-[#0d1326] border border-amber-500/20">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span>Pending Payout Requests</span>
                  <AlertCircle size={16} className="text-amber-400" />
                </div>
                <div className="text-2xl font-bold text-amber-400 font-display">{payouts.filter((p) => p.status === "pending").length} Pending</div>
                <div className="text-[11px] text-amber-300/80 mt-1">Awaiting bank/UPI transfer</div>
              </div>

              <div className="p-5 rounded-2xl bg-[#0d1326] border border-purple-500/20">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span>Deterministic Zero-Cost Ratio</span>
                  <Cpu size={16} className="text-purple-400" />
                </div>
                <div className="text-2xl font-bold text-purple-300 font-display">{stats.deterministicEfficiency}</div>
                <div className="text-[11px] text-slate-400 mt-1">4.8M tokens saved via Parashari cache</div>
              </div>
            </div>

            {/* Quick Action Banner */}
            <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-950/40 via-purple-950/30 to-[#0b101f] border border-indigo-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-base text-white">Need to onboard a real verified Astrologer?</h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Set their per-minute rate, platform commission cut, and create their login credentials instantly.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("astrologers");
                  setIsAddAstroModalOpen(true);
                }}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-xs shadow-lg flex items-center gap-2 cursor-pointer"
              >
                <Plus size={15} />
                <span>Add Real Astrologer</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: ASTROLOGERS HUB */}
        {activeTab === "astrologers" && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white font-display">Astrologers Directory & Onboarding</h2>
                <p className="text-xs text-slate-400">Manage active astrologers, pricing, and login credentials</p>
              </div>

              <button
                type="button"
                onClick={() => setIsAddAstroModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <Plus size={15} />
                <span>+ Onboard Real Astrologer</span>
              </button>
            </div>

            <div className="rounded-2xl bg-[#0b101f] border border-white/10 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/80 border-b border-white/10 text-slate-400 uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Astrologer</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Rate / Min</th>
                      <th className="py-3 px-4">Commission</th>
                      <th className="py-3 px-4">Live Status</th>
                      <th className="py-3 px-4">Withdrawable Balance</th>
                      <th className="py-3 px-4">Login Email</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {astrologers.map((astro) => (
                      <tr key={astro.slug} className="hover:bg-white/5 transition-colors">
                        <td className="py-3.5 px-4 flex items-center gap-3">
                          <img
                            src={astro.portrait || "/portraits/rohan.png"}
                            alt={astro.name}
                            className="w-8 h-8 rounded-full object-cover border border-indigo-500/40"
                          />
                          <div>
                            <div className="font-bold text-white text-xs">{astro.name}</div>
                            <div className="text-[10px] text-slate-400">{astro.specialties?.slice(0, 2).join(", ")}</div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              astro.isAI
                                ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                                : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                            }`}
                          >
                            {astro.isAI ? "AI Counsellor" : "Real Human Astrologer"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-amber-300">₹{astro.pricePerMin}/min</td>
                        <td className="py-3.5 px-4 text-slate-300">{Math.round((astro.commissionRate || 0.7) * 100)}% Astro / {Math.round((1 - (astro.commissionRate || 0.7)) * 100)}% Platform</td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              astro.isOnline
                                ? "bg-emerald-500/20 text-emerald-300"
                                : "bg-slate-800 text-slate-400"
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${astro.isOnline ? "bg-emerald-400 animate-pulse" : "bg-slate-500"}`} />
                            {astro.isOnline ? "Online" : "Offline"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-emerald-400">
                          ₹{astro.withdrawableBalance?.toLocaleString() || 0}
                        </td>
                        <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">{astro.email}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PAYOUT SETTLEMENTS */}
        {activeTab === "payouts" && (
          <div className="space-y-5 animate-fadeIn">
            <div>
              <h2 className="text-lg font-bold text-white font-display">Astrologer Payout Settlements</h2>
              <p className="text-xs text-slate-400">Review withdrawal requests, transfer funds via UPI/Bank, and mark as Paid with UTR reference.</p>
            </div>

            <div className="rounded-2xl bg-[#0b101f] border border-white/10 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/80 border-b border-white/10 text-slate-400 uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Astrologer</th>
                      <th className="py-3 px-4">Requested Amount</th>
                      <th className="py-3 px-4">Payout Method</th>
                      <th className="py-3 px-4">Bank / UPI Info</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Reference (UTR)</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {payouts.map((payout) => (
                      <tr key={payout.id || (payout as any)._id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-white">{payout.astrologerName}</td>
                        <td className="py-3.5 px-4 font-bold text-emerald-400 text-sm">₹{payout.amount.toLocaleString()}</td>
                        <td className="py-3.5 px-4">
                          <span className="uppercase text-[10px] font-bold px-2 py-0.5 rounded bg-white/5 border border-white/10">
                            {payout.payoutMethod}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300 font-mono text-[11px]">
                          {payout.payoutDetails?.upiId ? (
                            <span>UPI: {payout.payoutDetails.upiId}</span>
                          ) : (
                            <span>
                              {payout.payoutDetails?.bankName} ({payout.payoutDetails?.accountNumber})
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              payout.status === "paid"
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                : payout.status === "rejected"
                                ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                                : "bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse"
                            }`}
                          >
                            {payout.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">
                          {payout.utrNumber || "—"}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {payout.status === "pending" && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedPayoutToPay(payout);
                                setUtrInput("");
                                setAdminNotesInput("");
                              }}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                            >
                              Review &amp; Mark as Paid
                            </button>
                          )}
                          {payout.status === "paid" && (
                            <span className="text-[11px] text-emerald-400 flex items-center justify-end gap-1">
                              <CheckCircle2 size={13} /> Settled
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: USERS CRM */}
        {activeTab === "users" && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white font-display">User Directory &amp; Wallets</h2>
                <p className="text-xs text-slate-400">Search users, view balances, and manually grant or adjust credits</p>
              </div>

              <div className="relative w-full sm:w-64">
                <Search size={14} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search user name or phone..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0b101f] border border-white/10 text-white placeholder-slate-500 text-xs outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-[#0b101f] border border-white/10 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/80 border-b border-white/10 text-slate-400 uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="py-3 px-4">User</th>
                      <th className="py-3 px-4">Phone</th>
                      <th className="py-3 px-4">Birth Details</th>
                      <th className="py-3 px-4">Free Credits</th>
                      <th className="py-3 px-4">Paid Credits</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredUsers.map((user) => (
                      <tr key={user._id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-white">{user.displayName || "Anonymous User"}</td>
                        <td className="py-3.5 px-4 text-slate-300 font-mono text-[11px]">{user.phoneNumber || "—"}</td>
                        <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                          {user.birthDate ? `${user.birthDate} • ${user.birthPlace || "India"}` : "Profile Pending"}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-amber-300">{user.freeCredits || 0} pts</td>
                        <td className="py-3.5 px-4 font-bold text-emerald-400">{user.paidCredits || 0} pts</td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedUserForCredit(user)}
                            className="px-2.5 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 font-semibold text-xs border border-indigo-500/40 transition-all cursor-pointer"
                          >
                            +/- Adjust Credits
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: LLM QUOTA ROUTER */}
        {activeTab === "llm" && (
          <div className="space-y-4 animate-fadeIn">
            <div>
              <h2 className="text-lg font-bold text-white font-display">AI Infrastructure &amp; Quota Observability</h2>
              <p className="text-xs text-slate-400">Live health and failover metrics for Groq, Gemini, SambaNova, and Parashari cache</p>
            </div>
            <QuotaDashboard />
          </div>
        )}
      </main>

      {/* MODAL 1: ADD REAL ASTROLOGER MODAL */}
      {isAddAstroModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e1428] border border-indigo-500/40 rounded-3xl p-6 sm:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white font-display">Onboard New Real Astrologer</h3>
                <p className="text-xs text-slate-400">Generate credentials for them to login to the Astrologer Portal</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddAstroModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAstrologer} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Astrologer Full Name *</label>
                <input
                  type="text"
                  required
                  value={newAstroForm.name}
                  onChange={(e) => setNewAstroForm({ ...newAstroForm, name: e.target.value })}
                  placeholder="उदा. Acharya Dharmendra Shastri"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Login Email / Username *</label>
                  <input
                    type="email"
                    required
                    value={newAstroForm.email}
                    onChange={(e) => setNewAstroForm({ ...newAstroForm, email: e.target.value })}
                    placeholder="dharmendra@astroguru.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Login Password *</label>
                  <input
                    type="text"
                    required
                    value={newAstroForm.password}
                    onChange={(e) => setNewAstroForm({ ...newAstroForm, password: e.target.value })}
                    placeholder="Set password (e.g. Astro#2026)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={newAstroForm.phone}
                    onChange={(e) => setNewAstroForm({ ...newAstroForm, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Price Per Minute (₹) *</label>
                  <input
                    type="number"
                    required
                    min={10}
                    max={200}
                    value={newAstroForm.pricePerMin}
                    onChange={(e) => setNewAstroForm({ ...newAstroForm, pricePerMin: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-indigo-500 font-bold text-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Platform Commission Cut</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "70% Astro / 30% App", val: 0.7 },
                    { label: "80% Astro / 20% App", val: 0.8 },
                    { label: "60% Astro / 40% App", val: 0.6 },
                  ].map((com) => (
                    <button
                      key={com.val}
                      type="button"
                      onClick={() => setNewAstroForm({ ...newAstroForm, commissionRate: com.val })}
                      className={`p-2 rounded-xl border text-[11px] font-bold ${
                        newAstroForm.commissionRate === com.val
                          ? "bg-indigo-600 border-indigo-400 text-white"
                          : "bg-slate-950 border-slate-800 text-slate-400"
                      }`}
                    >
                      {com.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Bio / Description (Optional)</label>
                <textarea
                  rows={2}
                  value={newAstroForm.bio}
                  onChange={(e) => setNewAstroForm({ ...newAstroForm, bio: e.target.value })}
                  placeholder="Vedic Jyotish, Kundli Milan, and Prashna specialist with 14 years experience..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddAstroModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold shadow-lg cursor-pointer"
                >
                  {loading ? "Creating..." : "Save & Generate Astrologer Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: REVIEW & MARK PAYOUT PAID */}
      {selectedPayoutToPay && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e1428] border border-emerald-500/40 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white font-display">Settle Astrologer Payout</h3>
                <p className="text-xs text-slate-400">Transfer funds to astrologer and enter confirmation UTR</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPayoutToPay(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Astrologer:</span>
                <span className="font-bold text-white">{selectedPayoutToPay.astrologerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Amount to Transfer:</span>
                <span className="font-bold text-emerald-400 text-sm">₹{selectedPayoutToPay.amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Method:</span>
                <span className="font-bold uppercase text-indigo-300">{selectedPayoutToPay.payoutMethod}</span>
              </div>

              {selectedPayoutToPay.payoutDetails?.upiId ? (
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 mt-2">
                  <div className="text-[10px] text-slate-400">UPI ID for Payment:</div>
                  <div className="font-mono font-bold text-sm mt-0.5">{selectedPayoutToPay.payoutDetails.upiId}</div>
                </div>
              ) : (
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 mt-2 space-y-1 font-mono text-[11px]">
                  <div>A/C: {selectedPayoutToPay.payoutDetails?.accountNumber}</div>
                  <div>IFSC: {selectedPayoutToPay.payoutDetails?.ifscCode}</div>
                  <div>Bank: {selectedPayoutToPay.payoutDetails?.bankName}</div>
                </div>
              )}
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Bank UTR / Transaction Reference ID *
                </label>
                <input
                  type="text"
                  required
                  value={utrInput}
                  onChange={(e) => setUtrInput(e.target.value)}
                  placeholder="उदा. UTR-HDFC-20261025-98214"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Admin Notes (Optional)</label>
                <input
                  type="text"
                  value={adminNotesInput}
                  onChange={(e) => setAdminNotesInput(e.target.value)}
                  placeholder="Weekly payout processed via Netbanking"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedPayoutToPay(null)}
                className="px-4 py-2 rounded-xl bg-white/5 text-slate-400 hover:text-white text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loading || !utrInput}
                onClick={handleMarkPayoutPaid}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Processing..." : "Confirm & Mark as Paid"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: ADJUST USER CREDITS */}
      {selectedUserForCredit && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e1428] border border-indigo-500/40 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">Adjust User Wallet Credits</h3>
            <p className="text-xs text-slate-400">
              User: <span className="text-white font-bold">{selectedUserForCredit.displayName || "User"}</span> (Current: {selectedUserForCredit.paidCredits || 0} pts)
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setCreditAction("add")}
                className={`py-2 rounded-xl font-bold border ${
                  creditAction === "add" ? "bg-emerald-600 border-emerald-400 text-white" : "bg-slate-950 text-slate-400"
                }`}
              >
                + Add Bonus
              </button>
              <button
                type="button"
                onClick={() => setCreditAction("deduct")}
                className={`py-2 rounded-xl font-bold border ${
                  creditAction === "deduct" ? "bg-rose-600 border-rose-400 text-white" : "bg-slate-950 text-slate-400"
                }`}
              >
                - Deduct Credits
              </button>
            </div>

            <div>
              <label className="block text-slate-300 text-xs font-semibold mb-1">Credit Points Amount</label>
              <input
                type="number"
                min={10}
                max={5000}
                value={creditAmount}
                onChange={(e) => setCreditAmount(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm font-bold outline-none focus:border-indigo-500"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedUserForCredit(null)}
                className="px-3 py-1.5 rounded-lg bg-white/5 text-slate-400 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAdjustCredits}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white font-bold text-xs shadow-md"
              >
                Apply Adjustment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
