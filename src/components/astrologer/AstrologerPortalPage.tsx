import React, { useState, useEffect, useRef, useCallback } from "react";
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
  Wifi,
  WifiOff,
  MessageCircle,
  RefreshCw,
  Calendar,
  MapPin,
  Check,
  Upload,
} from "lucide-react";
import type { PageRoute, AstrologerAdminRecord, PayoutRequestItem } from "../../types";
import { AvatarCropModal } from "../AvatarCropModal";

interface AstrologerPortalPageProps {
  onNavigate: (route: PageRoute) => void;
}

interface ChatThread {
  userId: string;
  displayName: string;
  phoneNumber?: string;
  birthDate?: string;
  birthPlace?: string;
  lastMessage: string;
  lastMessageTime: string;
  lastMessageRole: string;
  messageCount: number;
}

export const AstrologerPortalPage: React.FC<AstrologerPortalPageProps> = ({ onNavigate }) => {
  // Auth state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);

  // Network & Connectivity State
  const [isNetworkOnline, setIsNetworkOnline] = useState<boolean>(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  // Astrologer Profile & Status
  const [astro, setAstro] = useState<AstrologerAdminRecord | null>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [customPrice, setCustomPrice] = useState(25);
  const [priceSaving, setPriceSaving] = useState(false);

  // Editable Profile State (DP, Name, Specialties, Languages, Bio, Location)
  const [profileName, setProfileName] = useState("");
  const [profilePortrait, setProfilePortrait] = useState("/portraits/rohan.png");
  const [profileSpecialties, setProfileSpecialties] = useState("");
  const [profileLanguages, setProfileLanguages] = useState("");
  const [profileBio, setProfileBio] = useState("");
  const [profileHometown, setProfileHometown] = useState("");
  const [profileExpYears, setProfileExpYears] = useState<number>(0);
  const [isUploadingDp, setIsUploadingDp] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);

  // Payout Requests
  const [payouts, setPayouts] = useState<PayoutRequestItem[]>([]);
  const [requestAmount, setRequestAmount] = useState<number>(1000);
  const [payoutMethod, setPayoutMethod] = useState<"upi" | "bank_transfer">("upi");
  const [upiId, setUpiId] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountHolder, setAccountHolder] = useState("");

  // Live Consultations / Chat State
  const [chatThreads, setChatThreads] = useState<ChatThread[]>([]);
  const [selectedThread, setSelectedThread] = useState<ChatThread | null>(null);
  const [threadMessages, setThreadMessages] = useState<any[]>([]);
  const [threadUserProfile, setThreadUserProfile] = useState<any | null>(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  const [activeTab, setActiveTab] = useState<"dashboard" | "chats" | "payouts" | "settings">("dashboard");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const getAstroToken = useCallback(() => {
    return typeof window !== "undefined" ? localStorage.getItem("nakshvya_astrologer_token") || "" : "";
  }, []);

  const getAstroHeaders = useCallback(() => {
    const token = getAstroToken();
    return {
      "Content-Type": "application/json",
      ...(token ? { "x-astro-token": token, "Authorization": `Bearer ${token}` } : {}),
    };
  }, [getAstroToken]);

  // Sync presence with backend
  const updatePresence = useCallback(async (status: "online" | "offline") => {
    if (!astro?.slug) return;
    try {
      await fetch("/api/astrologer/presence", {
        method: "POST",
        headers: getAstroHeaders(),
        body: JSON.stringify({ slug: astro.slug, status }),
      });
    } catch {
      // Ignore network errors
    }
  }, [astro?.slug, getAstroHeaders]);

  // Network Online/Offline Listeners
  useEffect(() => {
    const handleOnline = () => {
      setIsNetworkOnline(true);
      if (astro?.slug && isOnline) {
        updatePresence("online");
      }
    };
    const handleOffline = () => {
      setIsNetworkOnline(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [astro?.slug, isOnline, updatePresence]);

  // Heartbeat & Tab Leave Presence Management
  useEffect(() => {
    if (!isLoggedIn || !astro?.slug) return;

    // Send online status immediately upon login
    updatePresence("online");
    setIsOnline(true);

    // Heartbeat every 30 seconds
    const interval = setInterval(() => {
      if (navigator.onLine) {
        updatePresence("online");
      }
    }, 30000);

    // Send beacon to mark offline when closing tab / navigating away
    const handleUnload = () => {
      if (navigator.sendBeacon) {
        const token = getAstroToken();
        const payload = JSON.stringify({ slug: astro.slug, status: "offline", token });
        navigator.sendBeacon(`/api/astrologer/presence${token ? `?astroToken=${encodeURIComponent(token)}` : ""}`, payload);
      }
    };

    window.addEventListener("beforeunload", handleUnload);
    window.addEventListener("pagehide", handleUnload);

    return () => {
      clearInterval(interval);
      window.removeEventListener("beforeunload", handleUnload);
      window.removeEventListener("pagehide", handleUnload);
    };
  }, [isLoggedIn, astro?.slug, updatePresence, getAstroToken]);

  // Check saved session in localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("nakshvya_astrologer_session");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setAstro(parsed);
          setIsOnline(true);
          setCustomPrice(parsed.pricePerMin ?? 25);
          setProfileName(parsed.name || "");
          setProfilePortrait(parsed.portrait || "/portraits/rohan.png");
          setProfileSpecialties(Array.isArray(parsed.specialties) ? parsed.specialties.join(", ") : "");
          setProfileLanguages(Array.isArray(parsed.languages) ? parsed.languages.join(", ") : "");
          setProfileBio(parsed.bio || "");
          setProfileHometown(parsed.hometown || "");
          setProfileExpYears(Number(parsed.experienceYears) || 0);
          setUpiId(parsed.bankDetails?.upiId || "");
          setAccountNumber(parsed.bankDetails?.accountNumber || "");
          setIfscCode(parsed.bankDetails?.ifscCode || "");
          setBankName(parsed.bankDetails?.bankName || "");
          setAccountHolder(parsed.bankDetails?.accountHolderName || parsed.name || "");
          setIsLoggedIn(true);
          fetchPayoutHistory(parsed.slug);
          fetchChatThreads(parsed.slug);
        } catch {
          // Ignore
        }
      }
    }
  }, []);

  // Poll chats periodically
  const fetchChatThreads = useCallback(async (slug: string) => {
    try {
      const res = await fetch(`/api/astrologer/chats?slug=${slug}`, {
        headers: getAstroHeaders(),
      });
      const data = await res.json();
      if (data.status === "ok" && data.threads) {
        setChatThreads(data.threads);
      }
    } catch {
      // Ignore
    }
  }, [getAstroHeaders]);

  const fetchThreadMessages = useCallback(async (slug: string, userId: string, silent = false) => {
    if (!silent) setIsLoadingMessages(true);
    try {
      const res = await fetch(`/api/astrologer/chats?slug=${slug}&userId=${userId}`, {
        headers: getAstroHeaders(),
      });
      const data = await res.json();
      if (data.status === "ok") {
        setThreadMessages(data.messages || []);
        if (data.userProfile) {
          setThreadUserProfile(data.userProfile);
        }
      }
    } catch {
      // Ignore
    } finally {
      if (!silent) setIsLoadingMessages(false);
    }
  }, [getAstroHeaders]);

  useEffect(() => {
    if (isLoggedIn && astro?.slug && activeTab === "chats") {
      fetchChatThreads(astro.slug);
      const interval = setInterval(() => {
        if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
        fetchChatThreads(astro.slug);
        if (selectedThread) {
          fetchThreadMessages(astro.slug, selectedThread.userId, true);
        }
      }, 1500);
      return () => clearInterval(interval);
    }
  }, [isLoggedIn, astro?.slug, activeTab, selectedThread, fetchChatThreads, fetchThreadMessages]);

  useEffect(() => {
    if (selectedThread && astro?.slug) {
      fetchThreadMessages(astro.slug, selectedThread.userId);
    }
  }, [selectedThread, astro?.slug, fetchThreadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [threadMessages]);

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
      if (res.ok && data.status === "ok" && data.astrologer) {
        setAstro(data.astrologer);
        setIsOnline(true);
        setCustomPrice(data.astrologer.pricePerMin ?? 25);
        setProfileName(data.astrologer.name || "");
        setProfilePortrait(data.astrologer.portrait || "/portraits/rohan.png");
        setProfileSpecialties(Array.isArray(data.astrologer.specialties) ? data.astrologer.specialties.join(", ") : "");
        setProfileLanguages(Array.isArray(data.astrologer.languages) ? data.astrologer.languages.join(", ") : "");
        setProfileBio(data.astrologer.bio || "");
        setProfileHometown(data.astrologer.hometown || "");
        setProfileExpYears(Number(data.astrologer.experienceYears) || 0);
        setUpiId(data.astrologer.bankDetails?.upiId || "");
        setAccountNumber(data.astrologer.bankDetails?.accountNumber || "");
        setIfscCode(data.astrologer.bankDetails?.ifscCode || "");
        setBankName(data.astrologer.bankDetails?.bankName || "");
        setAccountHolder(data.astrologer.bankDetails?.accountHolderName || data.astrologer.name || "");
        setIsLoggedIn(true);
        localStorage.setItem("nakshvya_astrologer_session", JSON.stringify(data.astrologer));
        if (data.token) {
          localStorage.setItem("nakshvya_astrologer_token", data.token);
        }
        fetchPayoutHistory(data.astrologer.slug);
        fetchChatThreads(data.astrologer.slug);
      } else {
        setLoginError(data.error || "Invalid credentials");
      }
    } catch {
      setLoginError("Failed to sign in. Please check your credentials and internet connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    if (astro?.slug) {
      await updatePresence("offline");
    }
    setIsLoggedIn(false);
    setAstro(null);
    localStorage.removeItem("nakshvya_astrologer_session");
    localStorage.removeItem("nakshvya_astrologer_token");
  };

  const fetchPayoutHistory = async (slug: string) => {
    try {
      const res = await fetch(`/api/astrologer/payout?slug=${slug}`, {
        headers: getAstroHeaders(),
      });
      const data = await res.json();
      if (data.payouts) setPayouts(data.payouts);
    } catch {
      // Ignore
    }
  };

  const handleToggleOnline = async () => {
    if (!astro) return;
    const nextStatus = !isOnline;
    setIsOnline(nextStatus);

    try {
      await updatePresence(nextStatus ? "online" : "offline");
      await fetch("/api/astrologer/profile", {
        method: "PUT",
        headers: getAstroHeaders(),
        body: JSON.stringify({ slug: astro.slug, isOnline: nextStatus }),
      });
      const updated = { ...astro, isOnline: nextStatus };
      setAstro(updated);
      localStorage.setItem("nakshvya_astrologer_session", JSON.stringify(updated));
    } catch {
      setIsOnline(!nextStatus);
    }
  };

  const handleSavePrice = async () => {
    if (!astro) return;
    setPriceSaving(true);
    try {
      await fetch("/api/astrologer/profile", {
        method: "PUT",
        headers: getAstroHeaders(),
        body: JSON.stringify({ slug: astro.slug, pricePerMin: customPrice }),
      });
      const updated = { ...astro, pricePerMin: customPrice };
      setAstro(updated);
      localStorage.setItem("nakshvya_astrologer_session", JSON.stringify(updated));
      alert(`Fee successfully updated to ₹${customPrice}/min!`);
    } catch {
      alert("Failed to update rate");
    } finally {
      setPriceSaving(false);
    }
  };

  const handleUploadDp = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCropFile(file);
    e.target.value = "";
  };

  const handleConfirmCropDp = (croppedBlob: Blob) => {
    setCropFile(null);
    setIsUploadingDp(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          headers: getAstroHeaders(),
          body: JSON.stringify({ file: base64, folder: "nakshvya_astrologers" }),
        });
        const data = await res.json();
        if (res.ok && data.url) {
          setProfilePortrait(data.url);
        } else {
          alert(data.error || "Failed to upload photo");
        }
      } catch {
        alert("Error uploading photo");
      } finally {
        setIsUploadingDp(false);
      }
    };
    reader.readAsDataURL(croppedBlob);
  };

  const handleSaveProfileDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!astro || !profileName.trim()) return;
    setProfileSaving(true);
    try {
      const specialtiesArr = profileSpecialties
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const languagesArr = profileLanguages
        .split(",")
        .map((l) => l.trim())
        .filter(Boolean);

      const res = await fetch("/api/astrologer/profile", {
        method: "PUT",
        headers: getAstroHeaders(),
        body: JSON.stringify({
          slug: astro.slug,
          name: profileName.trim(),
          portrait: profilePortrait,
          specialties: specialtiesArr,
          languages: languagesArr,
          bio: profileBio.trim(),
          hometown: profileHometown.trim(),
          experienceYears: Number(profileExpYears) || 0,
        }),
      });
      const data = await res.json();
      if (res.ok && data.status === "ok") {
        const updated = {
          ...astro,
          name: profileName.trim(),
          portrait: profilePortrait,
          specialties: specialtiesArr,
          languages: languagesArr,
          bio: profileBio.trim(),
          hometown: profileHometown.trim(),
          experienceYears: Number(profileExpYears) || 0,
        };
        setAstro(updated);
        localStorage.setItem("nakshvya_astrologer_session", JSON.stringify(updated));
        alert("Profile updated successfully!");
      } else {
        alert(data.error || "Failed to update profile");
      }
    } catch {
      alert("Error saving profile");
    } finally {
      setProfileSaving(false);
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
        headers: getAstroHeaders(),
        body: JSON.stringify({ slug: astro.slug, bankDetails }),
      });
      const updated = { ...astro, bankDetails };
      setAstro(updated);
      localStorage.setItem("nakshvya_astrologer_session", JSON.stringify(updated));
      alert("Bank & UPI settings saved!");
    } catch {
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
        headers: getAstroHeaders(),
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
      if (res.ok && data.status === "ok") {
        alert("Withdrawal request sent to Admin! Payout will be processed via UPI/Bank.");
        fetchPayoutHistory(astro.slug);
      } else {
        alert(data.error || "Failed to submit request");
      }
    } catch {
      alert("Error submitting withdrawal request");
    } finally {
      setLoading(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!astro || !selectedThread || !replyMessage.trim()) return;

    setIsSendingReply(true);
    const content = replyMessage.trim();
    try {
      const res = await fetch("/api/astrologer/chats", {
        method: "POST",
        headers: getAstroHeaders(),
        body: JSON.stringify({
          slug: astro.slug,
          userId: selectedThread.userId,
          message: content,
        }),
      });
      const data = await res.json();
      if (res.ok && data.status === "ok") {
        setThreadMessages((prev) => [...prev, data.message]);
        setReplyMessage("");
        fetchChatThreads(astro.slug);
      } else {
        alert(data.error || "Failed to deliver message");
      }
    } catch {
      alert("Network error sending message");
    } finally {
      setIsSendingReply(false);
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
              Sign in with credentials provided by Nakshvya Admin to manage your live consultations, pricing &amp; payouts.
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
                placeholder="उदा. dharmendra@nakshvya.com"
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
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-purple-600/30 transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Login to Astrologer Dashboard"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // LOGGED IN DASHBOARD
  const netEarningsPerMin = Math.round(customPrice * (astro?.commissionRate || 0.7));

  return (
    <div className="w-full min-h-screen bg-[#070b14] text-slate-100 flex flex-col pb-24 md:pb-12">
      {/* Network Connectivity Banner */}
      {!isNetworkOnline && (
        <div className="bg-rose-600 text-white px-4 py-2 text-xs font-semibold flex items-center justify-center gap-2 sticky top-0 z-50 animate-pulse">
          <WifiOff size={14} />
          <span>No Internet Connection. Consultations paused until reconnected.</span>
        </div>
      )}

      {/* Top Astrologer Header */}
      <header className="bg-[#0b101f] border-b border-purple-500/20 px-4 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src={astro?.portrait || "/portraits/rohan.png"}
            alt={astro?.name || "Astrologer"}
            className="w-12 h-12 rounded-full object-cover object-top border-2 border-purple-400 shadow-md shadow-purple-500/20"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-white font-display">{astro?.name}</h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                Verified Expert
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {astro?.specialties?.join(", ") || "Vedic Jyotish & Prashna Specialist"}
            </p>
          </div>
        </div>

        {/* Live Availability Toggle */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleToggleOnline}
            className={`px-4 py-2 rounded-2xl flex items-center gap-2 text-xs font-bold transition-all shadow-md cursor-pointer ${
              isOnline && isNetworkOnline
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 shadow-emerald-500/20"
                : "bg-slate-800 text-slate-400 border border-slate-700"
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isOnline && isNetworkOnline ? "bg-emerald-400 animate-pulse" : "bg-slate-500"
              }`}
            />
            <span>{isOnline && isNetworkOnline ? "🟢 Live & Taking Chats" : "⚪ Offline"}</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition-colors"
            title="Log Out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-[#0b101f]/60 border-b border-white/5 px-4 sm:px-8 py-2 flex items-center gap-2 overflow-x-auto">
        {[
          { id: "dashboard", label: "Overview & Earnings", icon: TrendingUp },
          { id: "chats", label: "Live Seeker Chats", icon: MessageCircle, badge: chatThreads.length },
          { id: "payouts", label: "Payout Requests", icon: IndianRupee },
          { id: "settings", label: "Fee & Bank Settings", icon: Sliders },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? "bg-purple-600 text-white shadow-md shadow-purple-600/30"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
              {typeof tab.badge === "number" && tab.badge > 0 && (
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20 text-white font-bold">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Workspace Body */}
      <main className="max-w-6xl w-full mx-auto p-4 sm:p-8 space-y-6">
        {/* TAB 1: DASHBOARD */}
        {activeTab === "dashboard" && (
          <div className="space-y-6 animate-fadeIn">
            {/* Quick Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-[#0b101f] border border-emerald-500/30">
                <div className="text-xs text-slate-400 mb-1">Withdrawable Balance</div>
                <div className="text-3xl font-extrabold text-emerald-400 font-display">
                  ₹{(astro?.withdrawableBalance || 0).toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-400 mt-2">Ready to withdraw to bank/UPI</div>
              </div>

              <div className="p-5 rounded-2xl bg-[#0b101f] border border-purple-500/30">
                <div className="text-xs text-slate-400 mb-1">Lifetime Gross Consultations</div>
                <div className="text-3xl font-extrabold text-white font-display">
                  ₹{(astro?.lifetimeGrossEarnings || 0).toLocaleString()}
                </div>
                <div className="text-[11px] text-purple-300 mt-2">Total user billings</div>
              </div>

              <div className="p-5 rounded-2xl bg-[#0b101f] border border-indigo-500/30">
                <div className="text-xs text-slate-400 mb-1">Consultation Fee</div>
                <div className="text-3xl font-extrabold text-indigo-400 font-display">
                  ₹{customPrice}/min
                </div>
                <div className="text-[11px] text-indigo-300 mt-2">
                  Net: ₹{netEarningsPerMin}/min ({Math.round((astro?.commissionRate || 0.7) * 100)}% split)
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#0b101f] border border-amber-500/30">
                <div className="text-xs text-slate-400 mb-1">Total Payouts Received</div>
                <div className="text-3xl font-extrabold text-amber-400 font-display">
                  ₹{(astro?.totalPaidOut || 0).toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-400 mt-2">Settled directly via bank transfer</div>
              </div>
            </div>

            {/* Quick Action Banner */}
            <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-950/40 via-indigo-950/30 to-[#0b101f] border border-purple-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-base text-white">Live Consultations Waiting</h3>
                <p className="text-xs text-slate-300 mt-1">
                  Seekers are actively browsing certified astrologers. Keep your status Online to receive live chats.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("chats")}
                className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-lg flex items-center gap-2 cursor-pointer shrink-0"
              >
                <MessageCircle size={15} />
                <span>Open Live Chats ({chatThreads.length})</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: LIVE SEEKER CHATS */}
        {activeTab === "chats" && (
          <div className="space-y-4 animate-fadeIn">
            <div>
              <h2 className="text-lg font-bold text-white font-display">Seeker Consultations &amp; Chats</h2>
              <p className="text-xs text-slate-400">
                Reply to seeker queries in real-time. Paid balance is automatically tracked per consultation.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-h-[520px]">
              {/* Left Pane: Conversations Threads */}
              <div className="bg-[#0b101f] border border-white/10 rounded-2xl p-3 flex flex-col space-y-2 overflow-y-auto max-h-[560px]">
                <div className="text-[11px] font-bold text-slate-400 px-2 py-1 uppercase tracking-wider flex items-center justify-between">
                  <span>Seekers ({chatThreads.length})</span>
                  <button
                    type="button"
                    onClick={() => astro?.slug && fetchChatThreads(astro.slug)}
                    className="text-purple-400 hover:text-purple-300 text-xs flex items-center gap-1"
                  >
                    <RefreshCw size={11} />
                    <span>Refresh</span>
                  </button>
                </div>

                {chatThreads.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 text-xs">
                    <MessageCircle size={28} className="mx-auto mb-2 opacity-40" />
                    <span>No active chat inquiries yet. Keep status Online to receive seekers!</span>
                  </div>
                ) : (
                  chatThreads.map((thread) => {
                    const isSelected = selectedThread?.userId === thread.userId;
                    return (
                      <button
                        key={thread.userId}
                        type="button"
                        onClick={() => setSelectedThread(thread)}
                        className={`w-full text-left p-3 rounded-xl transition-all cursor-pointer border ${
                          isSelected
                            ? "bg-purple-600/20 border-purple-500/50 shadow-md"
                            : "bg-slate-900/60 border-white/5 hover:bg-white/5"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-white truncate max-w-[140px]">
                            {thread.displayName}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(thread.lastMessageTime).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 truncate mt-1">
                          {thread.lastMessage || "Started consultation..."}
                        </p>
                        {thread.birthPlace && (
                          <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-1">
                            <MapPin size={10} />
                            <span className="truncate">{thread.birthPlace}</span>
                          </div>
                        )}
                      </button>
                    );
                  })
                )}
              </div>

              {/* Right Pane: Active Chat Window */}
              <div className="md:col-span-2 bg-[#0b101f] border border-white/10 rounded-2xl flex flex-col justify-between overflow-hidden">
                {selectedThread ? (
                  <>
                    {/* Header */}
                    <div className="p-3.5 bg-slate-900/80 border-b border-white/10 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-sm text-white flex items-center gap-2">
                          <span>{selectedThread.displayName}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            Paid Consultation
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-3 mt-0.5">
                          {threadUserProfile?.birthDate && (
                            <span className="flex items-center gap-1">
                              <Calendar size={11} /> DOB: {threadUserProfile.birthDate} ({threadUserProfile.birthTime || "12:00"})
                            </span>
                          )}
                          {threadUserProfile?.birthPlace && (
                            <span className="flex items-center gap-1">
                              <MapPin size={11} /> {threadUserProfile.birthPlace}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => astro?.slug && fetchThreadMessages(astro.slug, selectedThread.userId)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                        title="Reload Messages"
                      >
                        <RefreshCw size={13} />
                      </button>
                    </div>

                    {/* Messages Body */}
                    <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[380px]">
                      {isLoadingMessages && threadMessages.length === 0 ? (
                        <div className="text-center py-8 text-xs text-slate-400 animate-pulse">
                          Loading seeker consultation history...
                        </div>
                      ) : threadMessages.length === 0 ? (
                        <div className="text-center py-8 text-xs text-slate-400">
                          No messages yet. Send a greeting to begin consultation!
                        </div>
                      ) : (
                        threadMessages.map((msg, idx) => {
                          const isAstrologer = msg.role === "assistant";
                          return (
                            <div
                              key={idx}
                              className={`flex flex-col ${isAstrologer ? "items-end" : "items-start"}`}
                            >
                              <div
                                className={`max-w-[80%] rounded-2xl p-3 text-xs leading-relaxed ${
                                  isAstrologer
                                    ? "bg-purple-600 text-white rounded-br-xs"
                                    : "bg-slate-800 text-slate-100 rounded-bl-xs border border-white/5"
                                }`}
                              >
                                {msg.content}
                              </div>
                              <span className="text-[9px] text-slate-500 mt-1 px-1">
                                {isAstrologer ? "You" : selectedThread.displayName} •{" "}
                                {new Date(msg.timestamp).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>
                          );
                        })
                      )}
                      <div ref={messagesEndRef} />
                    </div>

                    {/* Quick Guidance Templates */}
                    <div className="px-3 pt-2 pb-1 border-t border-white/5 flex items-center gap-1.5 overflow-x-auto text-[11px]">
                      <span className="text-slate-500 shrink-0">Quick Reply:</span>
                      {[
                        "प्रणाम! आपकी कुंडली का सूक्ष्म विश्लेषण कर रहा हूँ...",
                        "आपकी कुंडली में 7वें भाव का स्वामी शुभ स्थिति में है।",
                        "शनि और गुरु का गोचर आपके पक्ष में आ रहा है।",
                        "इसके शांति हेतु नित्य सूर्य को अर्घ्य दें।",
                      ].map((tmpl, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setReplyMessage(tmpl)}
                          className="px-2.5 py-1 rounded-full bg-slate-900 hover:bg-purple-900/40 border border-white/10 text-slate-300 text-[10px] whitespace-nowrap cursor-pointer"
                        >
                          {tmpl.slice(0, 24)}...
                        </button>
                      ))}
                    </div>

                    {/* Input Footer */}
                    <form onSubmit={handleSendReply} className="p-3 bg-slate-900/80 border-t border-white/10 flex items-center gap-2">
                      <input
                        type="text"
                        value={replyMessage}
                        onChange={(e) => setReplyMessage(e.target.value)}
                        placeholder="Type consultation reply to seeker..."
                        className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs outline-none focus:border-purple-500"
                      />
                      <button
                        type="submit"
                        disabled={isSendingReply || !replyMessage.trim()}
                        className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5 disabled:opacity-50 cursor-pointer shadow-md"
                      >
                        <Send size={13} />
                        <span>Reply</span>
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500 text-xs">
                    <MessageCircle size={36} className="mb-3 opacity-30 text-purple-400" />
                    <span className="font-bold text-slate-400 text-sm">Select a Seeker from the Left Pane</span>
                    <span className="text-xs text-slate-500 mt-1 max-w-xs">
                      When seekers start chat consultations with you, their inquiries will appear here in real-time.
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PAYOUTS */}
        {activeTab === "payouts" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Left Column: Request Form */}
              <div className="p-6 rounded-3xl bg-[#0b101f] border border-emerald-500/30 space-y-4">
                <div>
                  <h3 className="font-bold text-base text-white">Request Payout Withdrawal</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Funds will be transferred directly to your registered bank account or UPI ID.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
                  <div className="text-[10px] text-slate-400">Available to Withdraw:</div>
                  <div className="text-2xl font-bold font-mono mt-0.5">
                    ₹{(astro?.withdrawableBalance || 0).toLocaleString()}
                  </div>
                </div>

                <form onSubmit={handleRequestPayout} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Withdrawal Amount (₹)</label>
                    <input
                      type="number"
                      required
                      min={500}
                      max={astro?.withdrawableBalance || 100000}
                      value={requestAmount}
                      onChange={(e) => setRequestAmount(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-emerald-500 font-mono font-bold text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Transfer Mode</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPayoutMethod("upi")}
                        className={`py-2 rounded-xl font-bold border ${
                          payoutMethod === "upi"
                            ? "bg-purple-600 border-purple-400 text-white"
                            : "bg-slate-950 border-slate-800 text-slate-400"
                        }`}
                      >
                        UPI
                      </button>
                      <button
                        type="button"
                        onClick={() => setPayoutMethod("bank_transfer")}
                        className={`py-2 rounded-xl font-bold border ${
                          payoutMethod === "bank_transfer"
                            ? "bg-purple-600 border-purple-400 text-white"
                            : "bg-slate-950 border-slate-800 text-slate-400"
                        }`}
                      >
                        Bank A/C
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || (astro?.withdrawableBalance || 0) < 500}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? "Submitting..." : "Submit Payout Request"}
                  </button>
                </form>
              </div>

              {/* Right Column: History */}
              <div className="md:col-span-2 p-6 rounded-3xl bg-[#0b101f] border border-white/10 space-y-4">
                <h3 className="font-bold text-base text-white">Settlement History</h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 border-b border-white/10 text-slate-400 uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="py-2.5 px-3">Date</th>
                        <th className="py-2.5 px-3">Amount</th>
                        <th className="py-2.5 px-3">Mode</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3">Bank UTR Ref</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {payouts.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-500">
                            No payout requests yet.
                          </td>
                        </tr>
                      ) : (
                        payouts.map((p) => (
                          <tr key={p.id || (p as any)._id} className="hover:bg-white/5">
                            <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">
                              {new Date(p.requestedAt).toLocaleDateString()}
                            </td>
                            <td className="py-3 px-3 font-bold text-emerald-400">
                              ₹{p.amount.toLocaleString()}
                            </td>
                            <td className="py-3 px-3 uppercase text-[10px] font-bold text-slate-300">
                              {p.payoutMethod}
                            </td>
                            <td className="py-3 px-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  p.status === "paid"
                                    ? "bg-emerald-500/20 text-emerald-300"
                                    : p.status === "rejected"
                                    ? "bg-rose-500/20 text-rose-300"
                                    : "bg-amber-500/20 text-amber-300 animate-pulse"
                                }`}
                              >
                                {p.status.toUpperCase()}
                              </span>
                            </td>
                            <td className="py-3 px-3 font-mono text-[11px] text-slate-400">
                              {p.utrNumber || "—"}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SETTINGS */}
        {activeTab === "settings" && (
          <div className="space-y-6 animate-fadeIn">
            {/* Profile & DP Editor */}
            <form
              onSubmit={handleSaveProfileDetails}
              className="p-6 rounded-3xl bg-[#0b101f] border border-purple-500/30 space-y-4 text-xs"
            >
              <div>
                <h3 className="font-bold text-base text-white">Profile, DP &amp; Specialties</h3>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  Update your display photo, name, specialties, languages, and bio shown to seekers.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <img
                  src={profilePortrait || "/portraits/rohan.png"}
                  alt={profileName || "Astrologer DP"}
                  className="w-16 h-16 rounded-full object-cover object-top border-2 border-purple-500/50 shrink-0"
                />
                <div className="flex-1 space-y-1.5">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-200 font-semibold cursor-pointer">
                    <Upload size={14} />
                    <span>{isUploadingDp ? "Uploading..." : "Change Profile Photo (DP)"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadDp}
                      disabled={isUploadingDp}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={profilePortrait}
                    onChange={(e) => setProfilePortrait(e.target.value)}
                    placeholder="Or paste photo URL..."
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-300 text-[11px] outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Display Name *</label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Location (Optional)</label>
                  <input
                    type="text"
                    value={profileHometown}
                    onChange={(e) => setProfileHometown(e.target.value)}
                    placeholder="e.g. Jaipur, India (leave blank to hide)"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-slate-300 font-semibold mb-1">
                    Specialties (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={profileSpecialties}
                    onChange={(e) => setProfileSpecialties(e.target.value)}
                    placeholder="Love & Marriage, Kundli Milan, Career"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Experience (Years, 0 to hide)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={80}
                    value={profileExpYears}
                    onChange={(e) => setProfileExpYears(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Languages Spoken (comma-separated)
                </label>
                <input
                  type="text"
                  value={profileLanguages}
                  onChange={(e) => setProfileLanguages(e.target.value)}
                  placeholder="Hindi, English"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Bio / About</label>
                <textarea
                  rows={2}
                  value={profileBio}
                  onChange={(e) => setProfileBio(e.target.value)}
                  placeholder="Describe your Jyotish expertise..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-purple-500 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={profileSaving}
                className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all shadow-md cursor-pointer"
              >
                {profileSaving ? "Saving Profile..." : "Save Profile Changes"}
              </button>
            </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Custom Rate Slider */}
            <div className="p-6 rounded-3xl bg-[#0b101f] border border-indigo-500/30 space-y-4">
              <div>
                <h3 className="font-bold text-base text-white">Set Consulting Rate</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Adjust your per-minute rate. Set ₹0 for Free or ₹5 - ₹150 per minute.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-300">Rate Charged to Seeker:</span>
                  <span className="text-2xl font-bold text-amber-400 font-display">
                    {customPrice === 0 ? "FREE" : `₹${customPrice}/min`}
                  </span>
                </div>

                <input
                  type="range"
                  min={0}
                  max={150}
                  step={5}
                  value={customPrice}
                  onChange={(e) => setCustomPrice(Number(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />

                <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-between text-xs">
                  <span className="text-slate-300">Your Net Take-Home (70%):</span>
                  <span className="text-emerald-400 font-bold font-mono text-sm">₹{netEarningsPerMin}/min</span>
                </div>

                <button
                  type="button"
                  disabled={priceSaving}
                  onClick={handleSavePrice}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-md cursor-pointer"
                >
                  {priceSaving ? "Saving..." : "Save Rate"}
                </button>
              </div>
            </div>

            {/* Bank & UPI Details */}
            <form onSubmit={handleSaveBankDetails} className="p-6 rounded-3xl bg-[#0b101f] border border-white/10 space-y-3 text-xs">
              <div>
                <h3 className="font-bold text-base text-white">Bank &amp; UPI Settlement Settings</h3>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  Ensure details match your bank passbook / PAN for successful UTR settlements.
                </p>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Account Holder Name</label>
                <input
                  type="text"
                  required
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  placeholder="As per bank records"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Bank Account Number</label>
                  <input
                    type="text"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="e.g. 501004928192"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-purple-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">IFSC Code</label>
                  <input
                    type="text"
                    value={ifscCode}
                    onChange={(e) => setIfscCode(e.target.value)}
                    placeholder="HDFC0000128"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-purple-500 font-mono uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">UPI ID (VPA)</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="acharya@okhdfcbank"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-purple-500 font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all shadow-md cursor-pointer"
              >
                {loading ? "Saving..." : "Update Bank & UPI Details"}
              </button>
            </form>
          </div>
          </div>
        )}
      </main>

      {cropFile && (
        <AvatarCropModal
          file={cropFile}
          onCancel={() => setCropFile(null)}
          onConfirm={handleConfirmCropDp}
        />
      )}
    </div>
  );
};
