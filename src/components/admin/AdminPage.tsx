import React, { useState, useEffect, useCallback } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Users,
  Award,
  CreditCard,
  TrendingUp,
  Cpu,
  Lock,
  Unlock,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  RefreshCw,
  Eye,
  EyeOff,
  IndianRupee,
  Phone,
  Sparkles,
  Send,
  Sliders,
  DollarSign,
  AlertCircle,
  Copy,
  Check,
  LogOut,
  Building2,
  Menu,
  X,
  Key,
  ExternalLink,
  UserCheck,
  Activity,
  Database,
  Trash2,
  KeyRound,
  Upload,
  ImageIcon,
  Tag,
  MessageCircle,
  Edit3,
} from "lucide-react";
import type { PageRoute, AstrologerAdminRecord, PayoutRequestItem } from "../../types";
import { QuotaDashboard } from "../../../admin/components/QuotaDashboard";
import { FeaturePricingManager } from "./FeaturePricingManager";
import { AvatarCropModal } from "../AvatarCropModal";

interface AdminPageProps {
  onNavigate: (route: PageRoute) => void;
  initialTab?: string;
}

export const AdminPage: React.FC<AdminPageProps> = ({ onNavigate, initialTab = "overview" }) => {
  // Authentication & Security State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null); // null = checking initial session
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [sessionToken, setSessionToken] = useState<string>("");

  // Active Tab & Navigation
  const [activeTab, setActiveTab] = useState(initialTab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Stats State
  const [stats, setStats] = useState({
    totalUsers: 0,
    newUsersThisWeek: 0,
    totalRevenue: 0,
    activeCalls: 0,
    totalAstros: 0,
    pendingPayouts: 0,
    totalChatMessages: 0,
    totalVisits: 0,
    uniqueVisitors: 0,
    todayUniqueVisitors: 0,
  });

  // Users CRM State
  const [users, setUsers] = useState<any[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [selectedUserForCredit, setSelectedUserForCredit] = useState<any | null>(null);
  const [creditAmount, setCreditAmount] = useState<number>(100);
  const [creditAction, setCreditAction] = useState<"add" | "deduct">("add");

  // Astrologers State
  const [astrologers, setAstrologers] = useState<AstrologerAdminRecord[]>([]);
  const [astroSearch, setAstroSearch] = useState("");
  const [astroFilter, setAstroFilter] = useState<"all" | "real" | "ai">("all");
  const [isAddAstroModalOpen, setIsAddAstroModalOpen] = useState(false);
  const [isUploadingPortrait, setIsUploadingPortrait] = useState(false);
  const [cropTarget, setCropTarget] = useState<{ file: File; mode: "add" | "edit" } | null>(null);
  const [newAstroForm, setNewAstroForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    bio: "",
    specialties: "Love & Marriage, Career, Kundli Dosh",
    languages: "Hindi, English",
    experienceYears: 0,
    hometown: "",
    pricePerMin: 25,
    commissionRate: 1.0, // 0% platform fee / 100% to astrologer by default
    portrait: "/portraits/rohan.png",
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Astrologer Edit Modal
  const [selectedAstroForEdit, setSelectedAstroForEdit] = useState<AstrologerAdminRecord | null>(null);
  const [editAstroForm, setEditAstroForm] = useState({
    name: "",
    email: "",
    phone: "",
    hometown: "",
    bio: "",
    specialties: "",
    languages: "",
    experienceYears: 0,
    pricePerMin: 25,
    commissionRate: 1.0,
    portrait: "/portraits/rohan.png",
    isActive: true,
  });

  // Astrologer Password Change Modal
  const [selectedAstroForPassword, setSelectedAstroForPassword] = useState<AstrologerAdminRecord | null>(null);
  const [astroNewPasswordInput, setAstroNewPasswordInput] = useState("");

  // Astrologer Delete Modal
  const [selectedAstroForDelete, setSelectedAstroForDelete] = useState<AstrologerAdminRecord | null>(null);

  // Astrologer Chat Inspector Modal
  const [selectedAstroForChats, setSelectedAstroForChats] = useState<AstrologerAdminRecord | null>(null);
  const [astroChatThreads, setAstroChatThreads] = useState<any[]>([]);
  const [selectedChatUserId, setSelectedChatUserId] = useState<string | null>(null);
  const [astroChatMessages, setAstroChatMessages] = useState<any[]>([]);
  const [astroChatUserProfile, setAstroChatUserProfile] = useState<any | null>(null);
  const [chatThreadSearch, setChatThreadSearch] = useState("");
  const [loadingChatThreads, setLoadingChatThreads] = useState(false);
  const [loadingChatTranscript, setLoadingChatTranscript] = useState(false);

  // Admin Master Password Change State (Settings Tab)
  const [currentAdminPass, setCurrentAdminPass] = useState("");
  const [newAdminPass, setNewAdminPass] = useState("");
  const [confirmAdminPass, setConfirmAdminPass] = useState("");
  const [adminPassMsg, setAdminPassMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isChangingAdminPass, setIsChangingAdminPass] = useState(false);

  // Payouts State
  const [payouts, setPayouts] = useState<PayoutRequestItem[]>([]);
  const [payoutFilter, setPayoutFilter] = useState<"all" | "pending" | "paid" | "rejected">("all");
  const [selectedPayoutToPay, setSelectedPayoutToPay] = useState<PayoutRequestItem | null>(null);
  const [utrInput, setUtrInput] = useState("");
  const [adminNotesInput, setAdminNotesInput] = useState("");

  const [loading, setLoading] = useState(false);

  // Helper for authenticated API calls
  const getAuthHeaders = useCallback(() => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const token =
      sessionToken ||
      (typeof window !== "undefined"
        ? sessionStorage.getItem("nakshvya_admin_token") || ""
        : "");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
      headers["x-admin-token"] = token;
    }
    return headers;
  }, [sessionToken]);

  // Check existing session on mount
  useEffect(() => {
    const verifySession = async () => {
      try {
        const storedToken =
          typeof window !== "undefined"
            ? sessionStorage.getItem("nakshvya_admin_token")
            : null;
        if (storedToken) {
          setSessionToken(storedToken);
        }

        const res = await fetch("/api/admin/auth/verify", {
          credentials: "include",
          headers: storedToken
            ? {
                Authorization: `Bearer ${storedToken}`,
                "x-admin-token": storedToken,
              }
            : {},
        });

        const data = await res.json().catch(() => ({ authenticated: false }));
        if (data.authenticated) {
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
        }
      } catch {
        setIsAuthenticated(false);
      }
    };

    verifySession();
  }, []);

  // Fetch all dashboard data when authenticated
  const fetchAllData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const headers = getAuthHeaders();

      // 1. Stats
      try {
        const statsRes = await fetch("/api/admin/stats", {
          credentials: "include",
          headers,
        });
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          if (statsData.stats) setStats(statsData.stats);
        }
      } catch (e) {
        console.error("Stats fetch error", e);
      }

      // 2. Astrologers
      try {
        const astrosRes = await fetch("/api/admin/astrologers", {
          credentials: "include",
          headers,
        });
        if (astrosRes.ok) {
          const astrosData = await astrosRes.json();
          if (astrosData.astrologers) setAstrologers(astrosData.astrologers);
        }
      } catch (e) {
        console.error("Astros fetch error", e);
      }

      // 3. Users CRM
      try {
        const usersRes = await fetch("/api/admin/users", {
          credentials: "include",
          headers,
        });
        if (usersRes.ok) {
          const usersData = await usersRes.json();
          if (usersData.users) setUsers(usersData.users);
        }
      } catch (e) {
        console.error("Users fetch error", e);
      }

      // 4. Payouts
      try {
        const payoutsRes = await fetch("/api/admin/payouts", {
          credentials: "include",
          headers,
        });
        if (payoutsRes.ok) {
          const payoutsData = await payoutsRes.json();
          if (payoutsData.payouts && payoutsData.payouts.length > 0) {
            setPayouts(payoutsData.payouts);
          } else {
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
            ]);
          }
        }
      } catch (e) {
        console.error("Payouts fetch error", e);
      }
    } finally {
      setIsRefreshing(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchAllData();
    }
  }, [isAuthenticated, fetchAllData]);

  // Handle Login to Master Admin Gateway
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim()) return;

    setIsVerifying(true);
    setAuthError("");

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordInput.trim() }),
      });

      const data = await res.json();
      if (res.ok && data.status === "ok") {
        if (data.token) {
          setSessionToken(data.token);
          if (typeof window !== "undefined") {
            sessionStorage.setItem("nakshvya_admin_token", data.token);
          }
        }
        setIsAuthenticated(true);
        setPasswordInput("");
      } else {
        setAuthError(data.error || "Authentication failed: Invalid credentials.");
      }
    } catch {
      setAuthError("Network error occurred during authentication.");
    } finally {
      setIsVerifying(false);
    }
  };

  // Handle Logout / Lock Admin Panel
  const handleLockPanel = async () => {
    try {
      await fetch("/api/admin/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // Ignore network errors on logout
    }

    if (typeof window !== "undefined") {
      sessionStorage.removeItem("nakshvya_admin_token");
      sessionStorage.removeItem("nakshvya_admin_auth");
    }
    setSessionToken("");
    setIsAuthenticated(false);
  };

  // Change Admin Master Password
  const handleChangeAdminMasterPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newAdminPass !== confirmAdminPass) {
      setAdminPassMsg({ type: "error", text: "New password and confirmation do not match." });
      return;
    }
    if (newAdminPass.length < 6) {
      setAdminPassMsg({ type: "error", text: "New password must be at least 6 characters long." });
      return;
    }

    setIsChangingAdminPass(true);
    setAdminPassMsg(null);

    try {
      const res = await fetch("/api/admin/settings/password", {
        method: "POST",
        credentials: "include",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          currentPassword: currentAdminPass,
          newPassword: newAdminPass,
        }),
      });

      const data = await res.json();
      if (res.ok && data.status === "ok") {
        setAdminPassMsg({ type: "success", text: "Master admin password updated successfully!" });
        setCurrentAdminPass("");
        setNewAdminPass("");
        setConfirmAdminPass("");
      } else {
        setAdminPassMsg({ type: "error", text: data.error || "Failed to update admin password." });
      }
    } catch {
      setAdminPassMsg({ type: "error", text: "Network error occurred." });
    } finally {
      setIsChangingAdminPass(false);
    }
  };

  // Adjust User Wallet Credits
  const handleAdjustCredits = async () => {
    if (!selectedUserForCredit) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        credentials: "include",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          userId: selectedUserForCredit._id,
          amount: creditAmount,
          action: creditAction,
        }),
      });
      const data = await res.json();
      if (res.ok && data.status === "ok") {
        setUsers((prev) =>
          prev.map((u) =>
            u._id === selectedUserForCredit._id
              ? { ...u, paidCredits: data.paidCredits }
              : u
          )
        );
        setSelectedUserForCredit(null);
      } else {
        alert(data.error || "Failed to adjust credits");
      }
    } catch {
      alert("Failed to communicate with server");
    } finally {
      setLoading(false);
    }
  };

  // Open Astrologer Chat Inspector
  const selectAstroChatThread = async (slug: string, userId: string) => {
    setSelectedChatUserId(userId);
    setLoadingChatTranscript(true);
    setAstroChatMessages([]);
    setAstroChatUserProfile(null);
    try {
      const res = await fetch(
        `/api/admin/astrologers/chats?slug=${encodeURIComponent(slug)}&userId=${encodeURIComponent(userId)}`,
        {
          credentials: "include",
          headers: getAuthHeaders(),
        }
      );
      const data = await res.json();
      if (res.ok && data.status === "ok") {
        setAstroChatMessages(data.messages || []);
        setAstroChatUserProfile(data.userProfile || null);
      }
    } catch (e) {
      console.error("Failed to load chat transcript:", e);
    } finally {
      setLoadingChatTranscript(false);
    }
  };

  const openAstroChatInspector = async (astro: AstrologerAdminRecord) => {
    setSelectedAstroForChats(astro);
    setAstroChatThreads([]);
    setSelectedChatUserId(null);
    setAstroChatMessages([]);
    setAstroChatUserProfile(null);
    setChatThreadSearch("");
    setLoadingChatThreads(true);
    try {
      const res = await fetch(
        `/api/admin/astrologers/chats?slug=${encodeURIComponent(astro.slug)}`,
        {
          credentials: "include",
          headers: getAuthHeaders(),
        }
      );
      const data = await res.json();
      if (res.ok && data.status === "ok") {
        const threads = data.threads || [];
        setAstroChatThreads(threads);
        if (threads.length > 0) {
          selectAstroChatThread(astro.slug, threads[0].userId);
        }
      }
    } catch (e) {
      console.error("Failed to load astrologer chat threads:", e);
    } finally {
      setLoadingChatThreads(false);
    }
  };

  // Open Edit Astrologer Modal
  const openEditAstroModal = (astro: AstrologerAdminRecord) => {
    setSelectedAstroForEdit(astro);
    setEditAstroForm({
      name: astro.name || "",
      email: astro.email || "",
      phone: astro.phone || "",
      hometown: astro.hometown || "",
      bio: astro.bio || "",
      specialties: Array.isArray(astro.specialties) ? astro.specialties.join(", ") : "",
      languages: Array.isArray(astro.languages) ? astro.languages.join(", ") : "",
      experienceYears: Number(astro.experienceYears) || 0,
      pricePerMin: typeof astro.pricePerMin === "number" ? astro.pricePerMin : 25,
      commissionRate: typeof astro.commissionRate === "number" ? astro.commissionRate : 1.0,
      portrait: astro.portrait || "/portraits/rohan.png",
      isActive: astro.isActive !== false,
    });
  };

  const handleEditPortraitUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCropTarget({ file, mode: "edit" });
    e.target.value = "";
  };

  const handleEditAstro = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAstroForEdit) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/astrologers", {
        method: "PATCH",
        credentials: "include",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          slug: selectedAstroForEdit.slug,
          name: editAstroForm.name,
          email: editAstroForm.email,
          phone: editAstroForm.phone,
          hometown: editAstroForm.hometown,
          bio: editAstroForm.bio,
          specialties: editAstroForm.specialties.split(",").map((s) => s.trim()).filter(Boolean),
          languages: editAstroForm.languages.split(",").map((l) => l.trim()).filter(Boolean),
          experienceYears: Number(editAstroForm.experienceYears) || 0,
          pricePerMin: Math.max(0, Number(editAstroForm.pricePerMin) || 0),
          commissionRate: Number(editAstroForm.commissionRate),
          portrait: editAstroForm.portrait,
          isActive: editAstroForm.isActive,
        }),
      });
      const data = await res.json();
      if (res.ok && data.status === "ok") {
        setSelectedAstroForEdit(null);
        fetchAllData();
        alert("Astrologer updated successfully!");
      } else {
        alert(data.error || "Failed to update astrologer");
      }
    } catch {
      alert("Error updating astrologer");
    } finally {
      setLoading(false);
    }
  };

  // Auto-generate strong password for new astrologer
  const handleGeneratePassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
    let pwd = "Astro#";
    for (let i = 0; i < 4; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewAstroForm((prev) => ({ ...prev, password: pwd }));
  };

  // Cloudinary Portrait Uploader
  const handlePortraitUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCropTarget({ file, mode: "add" });
    e.target.value = "";
  };

  const handleConfirmAdminCrop = (croppedBlob: Blob) => {
    const targetMode = cropTarget?.mode || "add";
    setCropTarget(null);
    setIsUploadingPortrait(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          credentials: "include",
          headers: getAuthHeaders(),
          body: JSON.stringify({ file: base64, folder: "nakshvya_astrologers" }),
        });
        const data = await res.json();
        if (res.ok && data.url) {
          if (targetMode === "edit") {
            setEditAstroForm((prev) => ({ ...prev, portrait: data.url }));
          } else {
            setNewAstroForm((prev) => ({ ...prev, portrait: data.url }));
          }
        } else {
          alert("Image upload failed: " + (data.error || "Unknown"));
        }
      } catch {
        alert("Error uploading image to Cloudinary");
      } finally {
        setIsUploadingPortrait(false);
      }
    };
    reader.readAsDataURL(croppedBlob);
  };

  // Onboard Real Astrologer
  const handleCreateAstrologer = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admin/astrologers", {
        method: "POST",
        credentials: "include",
        headers: getAuthHeaders(),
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
      if (res.ok && data.status === "ok") {
        setAstrologers((prev) => [data.astrologer, ...prev]);
        setIsAddAstroModalOpen(false);
        alert(
          `Astrologer "${newAstroForm.name}" created successfully!\n\nEmail: ${newAstroForm.email}\nPassword: ${newAstroForm.password}\nLogin Portal: /astrologer/portal`
        );
        fetchAllData();
      } else {
        alert(data.error || "Failed to create astrologer");
      }
    } catch {
      alert("Error occurred while saving astrologer.");
    } finally {
      setLoading(false);
    }
  };

  // Change Astrologer Password
  const handleUpdateAstroPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAstroForPassword || !astroNewPasswordInput.trim()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/admin/astrologers", {
        method: "PATCH",
        credentials: "include",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          slug: selectedAstroForPassword.slug,
          newPassword: astroNewPasswordInput.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok && data.status === "ok") {
        alert(`Password for ${selectedAstroForPassword.name} updated successfully!`);
        setSelectedAstroForPassword(null);
        setAstroNewPasswordInput("");
      } else {
        alert(data.error || "Failed to update password");
      }
    } catch {
      alert("Error updating astrologer password");
    } finally {
      setLoading(false);
    }
  };

  // Delete Astrologer
  const handleDeleteAstro = async () => {
    if (!selectedAstroForDelete) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/admin/astrologers?slug=${selectedAstroForDelete.slug}`, {
        method: "DELETE",
        credentials: "include",
        headers: getAuthHeaders(),
      });

      const data = await res.json();
      if (res.ok && data.status === "ok") {
        setAstrologers((prev) => prev.filter((a) => a.slug !== selectedAstroForDelete.slug));
        setSelectedAstroForDelete(null);
        alert("Astrologer removed successfully.");
        fetchAllData();
      } else {
        alert(data.error || "Failed to delete astrologer");
      }
    } catch {
      alert("Error deleting astrologer");
    } finally {
      setLoading(false);
    }
  };

  // Mark Payout Request as Paid
  const handleMarkPayoutPaid = async () => {
    if (!selectedPayoutToPay || !utrInput.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/payouts", {
        method: "POST",
        credentials: "include",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          payoutId: selectedPayoutToPay.id || (selectedPayoutToPay as any)._id,
          action: "mark_paid",
          utrNumber: utrInput.trim(),
          adminNotes: adminNotesInput.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok && data.status === "ok") {
        const targetId = selectedPayoutToPay.id || (selectedPayoutToPay as any)._id;
        setPayouts((prev) =>
          prev.map((p) =>
            p.id === targetId || (p as any)._id === targetId
              ? {
                  ...p,
                  status: "paid",
                  utrNumber: utrInput.trim(),
                  paidAt: new Date().toISOString(),
                }
              : p
          )
        );
        setSelectedPayoutToPay(null);
        setUtrInput("");
        setAdminNotesInput("");
        fetchAllData();
      } else {
        alert(data.error || "Failed to mark payout as paid");
      }
    } catch {
      alert("Error occurred while settling payout.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  // 1. INITIAL SESSION CHECKING (SPINNER)
  if (isAuthenticated === null) {
    return (
      <div className="w-full min-h-screen bg-[#060913] text-slate-100 flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 mb-3 animate-pulse">
          <ShieldCheck size={28} />
        </div>
        <p className="text-xs text-slate-400 font-mono tracking-wider">
          Validating Security Session...
        </p>
      </div>
    );
  }

  // 2. BANK-GRADE SECURITY GATEWAY (IF NOT AUTHENTICATED)
  if (!isAuthenticated) {
    return (
      <div className="w-full min-h-screen bg-[#060913] text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 right-10 w-80 h-80 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 w-full max-w-md p-6 sm:p-8 rounded-3xl bg-[#0b101f] border border-indigo-500/30 shadow-[0_10px_50px_rgba(0,0,0,0.8)] space-y-6">
          <div className="text-center space-y-2">
            <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white mx-auto shadow-[0_0_25px_rgba(99,102,241,0.4)] border border-indigo-400/40">
              <Lock size={30} />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center text-[10px] font-bold">
                <Key size={12} />
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-bold uppercase tracking-wider mt-2">
              <ShieldCheck size={13} className="text-indigo-400" />
              <span>Nakshvya Master Command Center</span>
            </div>

            <h1 className="text-2xl font-extrabold text-white font-display mt-2">
              Administrator Access
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
              Restricted area. Enter the administrative security master credentials to manage astrologers, payouts, and platform systems.
            </p>
          </div>

          {authError && (
            <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2.5 animate-in fade-in">
              <AlertCircle size={16} className="shrink-0 text-rose-400" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                Master Security Password / Secret Key
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoFocus
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter administrator password..."
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm font-mono tracking-wider transition-all placeholder:text-slate-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-200 transition-colors"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isVerifying || !passwordInput.trim()}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm shadow-[0_0_20px_rgba(99,102,241,0.35)] transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isVerifying ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <Unlock size={16} />
                  <span>Authorize &amp; Unlock Command Center</span>
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
            <button
              type="button"
              onClick={() => onNavigate({ page: "home" })}
              className="hover:text-white transition-colors flex items-center gap-1"
            >
              ← Back to App
            </button>
            <span className="text-[11px] text-slate-500 font-mono">
              Protected by AstroGuard v3
            </span>
          </div>
        </div>
      </div>
    );
  }

  // 3. AUTHENTICATED COMMAND CENTER
  const filteredAstros = astrologers.filter((a) => {
    const matchesSearch =
      a.name.toLowerCase().includes(astroSearch.toLowerCase()) ||
      a.email.toLowerCase().includes(astroSearch.toLowerCase()) ||
      a.slug.toLowerCase().includes(astroSearch.toLowerCase());

    if (astroFilter === "real") return matchesSearch && !a.isAI;
    if (astroFilter === "ai") return matchesSearch && a.isAI;
    return matchesSearch;
  });

  const filteredPayouts = payouts.filter((p) => {
    if (payoutFilter === "all") return true;
    return p.status === payoutFilter;
  });

  const filteredUsers = users.filter(
    (u) =>
      u.displayName?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.phoneNumber?.includes(userSearch) ||
      u._id?.includes(userSearch)
  );

  const pendingPayoutCount = payouts.filter((p) => p.status === "pending").length;

  return (
    <div className="w-full min-h-screen bg-[#060913] text-slate-100 flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-[#0a0f1e] border-r border-indigo-500/20 p-5 flex flex-col justify-between shrink-0">
        <div>
          {/* Brand Header */}
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/30">
                <ShieldCheck size={22} />
              </div>
              <div>
                <h2 className="text-base font-bold text-white font-display">Nakshvya</h2>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10px] text-indigo-400 font-semibold uppercase tracking-wider">
                    Master Admin
                  </span>
                </div>
              </div>
            </div>

            {/* Mobile Hamburger toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden text-slate-400 hover:text-white"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className={`space-y-1.5 ${mobileMenuOpen ? "block" : "hidden md:block"}`}>
            {[
              { id: "overview", label: "Executive Overview", icon: TrendingUp },
              {
                id: "astrologers",
                label: "Astrologers Hub",
                icon: Award,
                badge: astrologers.length,
              },
              {
                id: "payouts",
                label: "Payout Settlements",
                icon: IndianRupee,
                badge: pendingPayoutCount,
                badgeColor: "amber",
              },
              {
                id: "users",
                label: "User CRM & Wallets",
                icon: Users,
                badge: users.length,
              },
              {
                id: "features",
                label: "Features & Pricing",
                icon: Tag,
                badge: "11 Active",
                badgeColor: "emerald",
              },
              { id: "llm", label: "AI Infrastructure", icon: Cpu },
              { id: "settings", label: "Admin Settings", icon: Sliders },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 font-bold"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon size={16} className={isActive ? "text-white" : "text-slate-400"} />
                    <span>{item.label}</span>
                  </div>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        item.badgeColor === "amber"
                          ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                          : isActive
                          ? "bg-white/20 text-white"
                          : "bg-indigo-500/20 text-indigo-300"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="pt-4 border-t border-white/10 space-y-2 mt-6">
          <button
            type="button"
            onClick={() => onNavigate({ page: "astrologer-portal" })}
            className="w-full py-2 px-3 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Award size={14} />
            <span>Open Astrologer Portal</span>
            <ExternalLink size={12} />
          </button>

          <button
            type="button"
            onClick={handleLockPanel}
            className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-rose-500/15 border border-white/10 hover:border-rose-500/30 text-slate-400 hover:text-rose-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut size={13} />
            <span>Lock Command Center</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Bar */}
        <header className="bg-[#0b101f] border-b border-white/10 px-4 sm:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-medium">Control Center</span>
            <span className="text-slate-600">/</span>
            <span className="text-white font-bold capitalize">{activeTab}</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={fetchAllData}
              disabled={isRefreshing}
              className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer"
              title="Refresh Data"
            >
              <RefreshCw size={13} className={isRefreshing ? "animate-spin" : ""} />
              <span>Refresh</span>
            </button>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[11px] font-semibold border border-emerald-500/30">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Systems Synchronized
            </span>

            <button
              type="button"
              onClick={() => onNavigate({ page: "home" })}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
            >
              Exit to App
            </button>
          </div>
        </header>

        {/* Tab Body */}
        <div className="p-4 sm:p-8 space-y-6">
          {/* TAB 1: EXECUTIVE OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-[#0b101f] border border-emerald-500/30">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span>Platform Gross Revenue</span>
                    <IndianRupee size={16} className="text-emerald-400" />
                  </div>
                  <div className="text-3xl font-extrabold text-emerald-400 font-display">
                    ₹{stats.totalRevenue.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-2">
                    Recharge packs &amp; call sessions
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[#0b101f] border border-indigo-500/30">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span>Registered Seekers</span>
                    <Users size={16} className="text-indigo-400" />
                  </div>
                  <div className="text-3xl font-extrabold text-white font-display">
                    {stats.totalUsers.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-emerald-400 mt-2">
                    +{(stats.newUsersThisWeek ?? 0).toLocaleString()} joined this week
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[#0b101f] border border-amber-500/30">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span>Pending Payout Requests</span>
                    <Clock size={16} className="text-amber-400" />
                  </div>
                  <div className="text-3xl font-extrabold text-amber-400 font-display">
                    {pendingPayoutCount} Pending
                  </div>
                  <div className="text-[11px] text-amber-300/80 mt-2">
                    Awaiting bank/UPI transfer
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[#0b101f] border border-purple-500/30">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span>Consultation Messages</span>
                    <Cpu size={16} className="text-purple-400" />
                  </div>
                  <div className="text-3xl font-extrabold text-purple-300 font-display">
                    {(stats.totalChatMessages ?? 0).toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-2">
                    {(stats.activeCalls ?? 0).toLocaleString()} active calls •{" "}
                    {(stats.totalAstros ?? 0).toLocaleString()} astrologers
                  </div>
                </div>
              </div>

              {/* Visitor Traffic Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-[#0b101f] border border-sky-500/30">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span>Total Site Visits</span>
                    <Activity size={16} className="text-sky-400" />
                  </div>
                  <div className="text-3xl font-extrabold text-sky-400 font-display">
                    {(stats.totalVisits ?? 0).toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-2">
                    Cumulative public page sessions recorded
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-[#0b101f] border border-teal-500/30">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span>Unique Visitors</span>
                    <UserCheck size={16} className="text-teal-400" />
                  </div>
                  <div className="text-3xl font-extrabold text-teal-400 font-display">
                    {(stats.uniqueVisitors ?? 0).toLocaleString()}
                  </div>
                  <div className="text-[11px] text-teal-300/80 mt-2">
                    {(stats.todayUniqueVisitors ?? 0).toLocaleString()} unique visitors active today
                  </div>
                </div>
              </div>

              {/* Action Banner */}
              <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-950/40 via-purple-950/30 to-[#0b101f] border border-indigo-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-base text-white">
                    Onboard a Certified Real Astrologer
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    Upload portrait via Cloudinary, set custom rate, select 0% commission option, and generate credentials.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("astrologers");
                    setIsAddAstroModalOpen(true);
                  }}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-xs shadow-lg flex items-center gap-2 cursor-pointer shrink-0"
                >
                  <Plus size={15} />
                  <span>Onboard Real Astrologer</span>
                </button>
              </div>

              {/* Feature Pricing Action Banner */}
              <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-950/40 via-purple-950/30 to-[#0b101f] border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold uppercase tracking-wider mb-1">
                    <Tag size={11} />
                    <span>Monetization & Free Quotas</span>
                  </div>
                  <h3 className="font-bold text-base text-white">
                    फ़ीचर्स एवं मूल्य निर्धारण (Features & Pricing Control)
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    तय करें कि कुंडली, गुण मिलान, टैरो आदि में कितने जेनरेशन मुफ़्त रहेंगे और उसके बाद प्रति रिपोर्ट कितना शुल्क (क्रेडिट्स) लगेगा।
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("features")}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 flex items-center gap-2 cursor-pointer shrink-0 transition-all"
                >
                  <Sliders size={15} />
                  <span>फ़ीचर मूल्य बदलें (Manage Pricing)</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: ASTROLOGERS HUB */}
          {activeTab === "astrologers" && (
            <div className="space-y-5 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-white font-display">
                    Astrologers Directory &amp; Management
                  </h2>
                  <p className="text-xs text-slate-400">
                    Real human astrologers and AI counsellors, live presence, pricing, password change &amp; deletion
                  </p>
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

              {/* Filters */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative w-full sm:w-72">
                  <Search size={14} className="absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={astroSearch}
                    onChange={(e) => setAstroSearch(e.target.value)}
                    placeholder="Search name, slug, or email..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0b101f] border border-white/10 text-white placeholder-slate-500 text-xs outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex items-center gap-2 text-xs">
                  {(["all", "real", "ai"] as const).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setAstroFilter(mode)}
                      className={`px-3 py-1.5 rounded-xl capitalize font-semibold transition-all cursor-pointer ${
                        astroFilter === mode
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "bg-slate-900 border border-white/10 text-slate-400"
                      }`}
                    >
                      {mode === "all"
                        ? "All Astrologers"
                        : mode === "real"
                        ? "Real Humans"
                        : "AI Counsellors"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Table */}
              <div className="rounded-2xl bg-[#0b101f] border border-white/10 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900/80 border-b border-white/10 text-slate-400 uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="py-3 px-4">Astrologer</th>
                        <th className="py-3 px-4">Type</th>
                        <th className="py-3 px-4">Rate / Min</th>
                        <th className="py-3 px-4">Commission Split</th>
                        <th className="py-3 px-4">Live Status</th>
                        <th className="py-3 px-4">Chats</th>
                        <th className="py-3 px-4">Withdrawable Balance</th>
                        <th className="py-3 px-4">Login Email</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredAstros.map((astro) => (
                        <tr key={astro.slug} className="hover:bg-white/5 transition-colors">
                          <td className="py-3.5 px-4 flex items-center gap-3">
                            <img
                              src={astro.portrait || "/portraits/rohan.png"}
                              alt={astro.name}
                              className="w-9 h-9 rounded-full object-cover object-top border border-indigo-500/40 shrink-0"
                            />
                            <div>
                              <div className="font-bold text-white text-xs">{astro.name}</div>
                              <div className="text-[10px] text-slate-400 truncate max-w-[150px]">
                                {astro.specialties?.slice(0, 2).join(", ")}
                              </div>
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
                              {astro.isAI ? "AI Counsellor" : "Real Astrologer"}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-bold text-amber-300">
                            ₹{astro.pricePerMin}/min
                          </td>
                          <td className="py-3.5 px-4 text-slate-300">
                            {Math.round((astro.commissionRate || 1.0) * 100)}% Astro /{" "}
                            {Math.round((1 - (astro.commissionRate || 1.0)) * 100)}% App
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                astro.isOnline
                                  ? "bg-emerald-500/20 text-emerald-300"
                                  : "bg-slate-800 text-slate-400"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  astro.isOnline ? "bg-emerald-400 animate-pulse" : "bg-slate-500"
                                }`}
                              />
                              {astro.isOnline ? "Online" : "Offline"}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              onClick={() => openAstroChatInspector(astro)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-300 text-[11px] font-semibold transition-colors cursor-pointer"
                              title="View Chat History"
                            >
                              <MessageCircle size={12} />
                              <span>{astro.totalChats ?? 0} chats</span>
                              <span className="text-slate-400 font-normal">
                                ({astro.totalMessages ?? 0} msgs)
                              </span>
                            </button>
                          </td>
                          <td className="py-3.5 px-4 font-bold text-emerald-400">
                            ₹{astro.withdrawableBalance?.toLocaleString() || 0}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-slate-400 text-[11px]">
                            {astro.email}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => openAstroChatInspector(astro)}
                                className="p-1.5 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 hover:text-sky-100 transition-colors cursor-pointer"
                                title="View Astrologer Chats"
                              >
                                <MessageCircle size={14} />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  copyToClipboard(
                                    `Astrologer Portal Login:\nEmail: ${astro.email}\nPortal URL: /astrologer/portal`,
                                    astro.slug
                                  )
                                }
                                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                                title="Copy Login Details"
                              >
                                {copiedId === astro.slug ? (
                                  <Check size={14} className="text-emerald-400" />
                                ) : (
                                  <Copy size={14} />
                                )}
                              </button>

                              {!astro.isAI && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => openEditAstroModal(astro)}
                                    className="p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 hover:text-amber-100 transition-colors cursor-pointer"
                                    title="Edit Astrologer"
                                  >
                                    <Edit3 size={14} />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedAstroForPassword(astro);
                                      setAstroNewPasswordInput("");
                                    }}
                                    className="p-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 hover:text-indigo-100 transition-colors cursor-pointer"
                                    title="Change Astrologer Password"
                                  >
                                    <KeyRound size={14} />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => setSelectedAstroForDelete(astro)}
                                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-200 transition-colors cursor-pointer"
                                    title="Delete Astrologer"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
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
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-white font-display">
                    Astrologer Payout Settlements
                  </h2>
                  <p className="text-xs text-slate-400">
                    Review withdrawal requests, copy UPI/Bank details to transfer funds, and enter confirmation UTR to mark as Paid.
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  {(["all", "pending", "paid", "rejected"] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setPayoutFilter(filter)}
                      className={`px-3 py-1.5 rounded-xl capitalize font-semibold transition-all cursor-pointer ${
                        payoutFilter === filter
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "bg-slate-900 border border-white/10 text-slate-400"
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-[#0b101f] border border-white/10 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900/80 border-b border-white/10 text-slate-400 uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="py-3 px-4">Astrologer</th>
                        <th className="py-3 px-4">Amount (₹)</th>
                        <th className="py-3 px-4">Mode</th>
                        <th className="py-3 px-4">Beneficiary Account</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Bank Ref (UTR)</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredPayouts.map((payout) => {
                        const payoutId = payout.id || (payout as any)._id;
                        return (
                          <tr key={payoutId} className="hover:bg-white/5 transition-colors">
                            <td className="py-3.5 px-4 font-bold text-white">
                              {payout.astrologerName}
                            </td>
                            <td className="py-3.5 px-4 font-bold text-emerald-400 text-sm">
                              ₹{payout.amount.toLocaleString()}
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="uppercase text-[10px] font-bold px-2 py-0.5 rounded bg-white/5 border border-white/10">
                                {payout.payoutMethod}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-slate-300 font-mono text-[11px]">
                              {payout.payoutDetails?.upiId ? (
                                <div className="flex items-center gap-2">
                                  <span>UPI: {payout.payoutDetails.upiId}</span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      copyToClipboard(payout.payoutDetails!.upiId!, payoutId)
                                    }
                                    className="text-slate-500 hover:text-white cursor-pointer"
                                    title="Copy UPI ID"
                                  >
                                    {copiedId === payoutId ? (
                                      <Check size={12} className="text-emerald-400" />
                                    ) : (
                                      <Copy size={12} />
                                    )}
                                  </button>
                                </div>
                              ) : (
                                <div>
                                  {payout.payoutDetails?.bankName} (
                                  {payout.payoutDetails?.accountNumber})
                                </div>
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
                            <td className="py-3.5 px-4 font-mono text-slate-400 text-[11px]">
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
                                  Review &amp; Pay
                                </button>
                              )}
                              {payout.status === "paid" && (
                                <span className="text-[11px] text-emerald-400 flex items-center justify-end gap-1 font-semibold">
                                  <CheckCircle2 size={13} /> Settled
                                </span>
                              )}
                              {payout.status === "rejected" && (
                                <span className="text-[11px] text-rose-400 flex items-center justify-end gap-1 font-semibold">
                                  <XCircle size={13} /> Rejected
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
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
                  <h2 className="text-lg font-bold text-white font-display">
                    User Directory &amp; Wallets
                  </h2>
                  <p className="text-xs text-slate-400">
                    Search users, view balances, and manually grant or deduct credits
                  </p>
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
                        <th className="py-3 px-4">Birth Place</th>
                        <th className="py-3 px-4">Free Credits</th>
                        <th className="py-3 px-4">Paid Credits</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredUsers.map((user) => (
                        <tr key={user._id} className="hover:bg-white/5 transition-colors">
                          <td className="py-3.5 px-4 font-bold text-white">
                            {user.displayName || "Anonymous User"}
                          </td>
                          <td className="py-3.5 px-4 text-slate-300 font-mono text-[11px]">
                            {user.phoneNumber || "—"}
                          </td>
                          <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                            {user.birthPlace || "India"}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-amber-300">
                            {user.freeCredits || 0} pts
                          </td>
                          <td className="py-3.5 px-4 font-bold text-emerald-400">
                            {user.paidCredits || 0} pts
                          </td>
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

          {/* TAB: DYNAMIC FEATURES & PRICING CONTROL ENGINE */}
          {activeTab === "features" && (
            <FeaturePricingManager />
          )}

          {/* TAB 5: LLM QUOTA ROUTER */}
          {activeTab === "llm" && (
            <div className="space-y-4 animate-fadeIn">
              <div>
                <h2 className="text-lg font-bold text-white font-display">
                  AI Infrastructure &amp; Quota Observability
                </h2>
                <p className="text-xs text-slate-400">
                  Real-time quota tracking and failover metrics across Groq, Gemini, SambaNova, and Parashari cache
                </p>
              </div>
              <QuotaDashboard />
            </div>
          )}

          {/* TAB 6: ADMIN SETTINGS (CHANGE PASSWORD) */}
          {activeTab === "settings" && (
            <div className="space-y-6 max-w-xl animate-fadeIn">
              <div>
                <h2 className="text-lg font-bold text-white font-display">
                  Administrative Settings &amp; Security
                </h2>
                <p className="text-xs text-slate-400">
                  Change the Master Administrator Security Password. Changes are persisted securely in the database.
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-[#0b101f] border border-indigo-500/30 space-y-4 shadow-xl">
                <div className="flex items-center gap-3 pb-3 border-b border-white/10">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                    <KeyRound size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">Update Master Admin Password</h3>
                    <p className="text-[11px] text-slate-400">Enforces HMAC constant-time verification</p>
                  </div>
                </div>

                {adminPassMsg && (
                  <div
                    className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                      adminPassMsg.type === "success"
                        ? "bg-emerald-500/15 border border-emerald-500/40 text-emerald-300"
                        : "bg-rose-500/15 border border-rose-500/40 text-rose-300"
                    }`}
                  >
                    {adminPassMsg.type === "success" ? <Check size={14} /> : <AlertCircle size={14} />}
                    <span>{adminPassMsg.text}</span>
                  </div>
                )}

                <form onSubmit={handleChangeAdminMasterPassword} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      Current Master Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={currentAdminPass}
                      onChange={(e) => setCurrentAdminPass(e.target.value)}
                      placeholder="Enter current master password"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      New Master Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={newAdminPass}
                      onChange={(e) => setNewAdminPass(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">
                      Confirm New Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmAdminPass}
                      onChange={(e) => setConfirmAdminPass(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isChangingAdminPass}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isChangingAdminPass ? "Updating Password..." : "Update Master Password"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MODAL 1: ADD REAL ASTROLOGER MODAL */}
      {isAddAstroModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e1428] border border-indigo-500/40 rounded-3xl p-6 sm:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white font-display">
                  Onboard Real Astrologer
                </h3>
                <p className="text-xs text-slate-400">
                  Configure Cloudinary portrait, 0% commission, and login credentials
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddAstroModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAstrologer} className="space-y-4 text-xs">
              {/* Profile Photo Uploader (Cloudinary) */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">
                  Profile Photo (Cloudinary Integrated)
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={newAstroForm.portrait}
                    alt="Preview"
                    className="w-14 h-14 rounded-full object-cover object-top border-2 border-indigo-500 shrink-0"
                  />
                  <div className="flex-1">
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 text-xs font-semibold cursor-pointer transition-all">
                      <Upload size={14} />
                      <span>{isUploadingPortrait ? "Uploading to Cloudinary..." : "Upload Real Photo"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={isUploadingPortrait}
                        onChange={handlePortraitUpload}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Uploads directly to Cloudinary CDN with automatic optimization
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Astrologer Full Name *
                </label>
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
                  <label className="block text-slate-300 font-semibold mb-1">
                    Login Email / Username *
                  </label>
                  <input
                    type="email"
                    required
                    value={newAstroForm.email}
                    onChange={(e) => setNewAstroForm({ ...newAstroForm, email: e.target.value })}
                    placeholder="dharmendra@nakshvya.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-slate-300 font-semibold">
                      Login Password *
                    </label>
                    <button
                      type="button"
                      onClick={handleGeneratePassword}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 underline cursor-pointer"
                    >
                      Generate Strong
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    value={newAstroForm.password}
                    onChange={(e) =>
                      setNewAstroForm({ ...newAstroForm, password: e.target.value })
                    }
                    placeholder="e.g. Astro#7821"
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
                  <label className="block text-slate-300 font-semibold mb-1">
                    Price Per Minute (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={200}
                    value={newAstroForm.pricePerMin}
                    onChange={(e) =>
                      setNewAstroForm({ ...newAstroForm, pricePerMin: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-indigo-500 font-bold text-amber-400"
                  />
                </div>
              </div>

              {/* Commission Options including 0% */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-slate-300 font-semibold">
                    Platform Commission Split
                  </label>
                  <span className="text-[11px] font-bold text-emerald-400">
                    Astrologer Gets: {Math.round(newAstroForm.commissionRate * 100)}%
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { label: "0% Cut (100% Astro)", val: 1.0 },
                    { label: "10% Cut (90% Astro)", val: 0.9 },
                    { label: "20% Cut (80% Astro)", val: 0.8 },
                    { label: "30% Cut (70% Astro)", val: 0.7 },
                  ].map((com) => (
                    <button
                      key={com.val}
                      type="button"
                      onClick={() =>
                        setNewAstroForm({ ...newAstroForm, commissionRate: com.val })
                      }
                      className={`p-2 rounded-xl border text-[11px] font-bold cursor-pointer transition-all ${
                        newAstroForm.commissionRate === com.val
                          ? "bg-indigo-600 border-indigo-400 text-white shadow-md"
                          : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                      }`}
                    >
                      {com.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Bio / Description (Optional)
                </label>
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
                  className="px-4 py-2 rounded-xl bg-white/5 text-slate-400 hover:text-white cursor-pointer"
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

      {/* MODAL 2: CHANGE ASTROLOGER PASSWORD */}
      {selectedAstroForPassword && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e1428] border border-indigo-500/40 rounded-3xl p-6 sm:p-7 max-w-sm w-full space-y-4 shadow-2xl">
            <div>
              <h3 className="font-bold text-base text-white">Reset Astrologer Password</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Astrologer: <span className="text-white font-bold">{selectedAstroForPassword.name}</span>
              </p>
            </div>

            <form onSubmit={handleUpdateAstroPassword} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  New Password *
                </label>
                <input
                  type="text"
                  required
                  value={astroNewPasswordInput}
                  onChange={(e) => setAstroNewPasswordInput(e.target.value)}
                  placeholder="Set new password (e.g. Guru@2026)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedAstroForPassword(null)}
                  className="px-3.5 py-2 rounded-xl bg-white/5 text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !astroNewPasswordInput.trim()}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold disabled:opacity-50 cursor-pointer shadow-md"
                >
                  {loading ? "Saving..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: DELETE ASTROLOGER CONFIRMATION */}
      {selectedAstroForDelete && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e1428] border border-rose-500/40 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0">
                <Trash2 size={20} />
              </div>
              <div>
                <h3 className="font-bold text-base text-white">Delete Astrologer?</h3>
                <p className="text-xs text-slate-400">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to permanently remove{" "}
              <strong className="text-white">{selectedAstroForDelete.name}</strong> ({selectedAstroForDelete.email}) from the platform?
            </p>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedAstroForDelete(null)}
                className="px-3.5 py-2 rounded-xl bg-white/5 text-slate-400 hover:text-white text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleDeleteAstro}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs disabled:opacity-50 cursor-pointer shadow-md"
              >
                {loading ? "Deleting..." : "Yes, Delete Astrologer"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: REVIEW & MARK PAYOUT PAID */}
      {selectedPayoutToPay && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e1428] border border-emerald-500/40 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white font-display">
                  Settle Astrologer Payout
                </h3>
                <p className="text-xs text-slate-400">
                  Transfer funds to astrologer and enter confirmation UTR
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPayoutToPay(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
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
                <span className="font-bold text-emerald-400 text-sm">
                  ₹{selectedPayoutToPay.amount.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Method:</span>
                <span className="font-bold uppercase text-indigo-300">
                  {selectedPayoutToPay.payoutMethod}
                </span>
              </div>

              {selectedPayoutToPay.payoutDetails?.upiId ? (
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 mt-2">
                  <div className="text-[10px] text-slate-400">Target UPI ID for Payment:</div>
                  <div className="font-mono font-bold text-sm mt-0.5 flex items-center justify-between">
                    <span>{selectedPayoutToPay.payoutDetails.upiId}</span>
                    <button
                      type="button"
                      onClick={() =>
                        copyToClipboard(selectedPayoutToPay.payoutDetails!.upiId!, "modal_upi")
                      }
                      className="text-emerald-400 hover:text-emerald-200 text-xs flex items-center gap-1 cursor-pointer"
                    >
                      {copiedId === "modal_upi" ? <Check size={12} /> : <Copy size={12} />}
                      <span>Copy</span>
                    </button>
                  </div>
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
                <label className="block text-slate-300 font-semibold mb-1">
                  Admin Notes (Optional)
                </label>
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
                className="px-4 py-2 rounded-xl bg-white/5 text-slate-400 hover:text-white text-xs cursor-pointer"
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

      {/* MODAL 5: ADJUST USER CREDITS */}
      {selectedUserForCredit && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e1428] border border-indigo-500/40 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">Adjust User Wallet Credits</h3>
            <p className="text-xs text-slate-400">
              User:{" "}
              <span className="text-white font-bold">
                {selectedUserForCredit.displayName || "User"}
              </span>{" "}
              (Current: {selectedUserForCredit.paidCredits || 0} pts)
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setCreditAction("add")}
                className={`py-2 rounded-xl font-bold border cursor-pointer ${
                  creditAction === "add"
                    ? "bg-emerald-600 border-emerald-400 text-white"
                    : "bg-slate-950 text-slate-400"
                }`}
              >
                + Add Bonus
              </button>
              <button
                type="button"
                onClick={() => setCreditAction("deduct")}
                className={`py-2 rounded-xl font-bold border cursor-pointer ${
                  creditAction === "deduct"
                    ? "bg-rose-600 border-rose-400 text-white"
                    : "bg-slate-950 text-slate-400"
                }`}
              >
                - Deduct Credits
              </button>
            </div>

            <div>
              <label className="block text-slate-300 text-xs font-semibold mb-1">
                Credit Points Amount
              </label>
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
                className="px-3 py-1.5 rounded-lg bg-white/5 text-slate-400 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAdjustCredits}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white font-bold text-xs shadow-md cursor-pointer"
              >
                Apply Adjustment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 6: ASTROLOGER CHAT INSPECTOR */}
      {selectedAstroForChats && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
          <div className="bg-[#0e1428] border border-indigo-500/40 rounded-3xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-slate-900/60">
              <div className="flex items-center gap-3">
                <img
                  src={selectedAstroForChats.portrait || "/portraits/rohan.png"}
                  alt={selectedAstroForChats.name}
                  className="w-10 h-10 rounded-full object-cover border border-indigo-500/50"
                />
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <span>{selectedAstroForChats.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {astroChatThreads.length} Seeker Conversations
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Chat logs &amp; transcripts ({selectedAstroForChats.isAI ? "AI Counsellor" : "Real Astrologer"})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAstroForChats(null)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Split Body */}
            <div className="flex-1 flex flex-col md:flex-row min-h-0">
              {/* Left Pane: Seeker Threads */}
              <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-white/10 flex flex-col bg-[#0b101f] max-h-60 md:max-h-none">
                <div className="p-3 border-b border-white/10">
                  <div className="relative">
                    <Search size={13} className="absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      value={chatThreadSearch}
                      onChange={(e) => setChatThreadSearch(e.target.value)}
                      placeholder="Search seeker or userId..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-white/10 text-white placeholder-slate-500 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-white/5">
                  {loadingChatThreads ? (
                    <div className="p-6 text-center text-xs text-slate-400">
                      Loading conversations...
                    </div>
                  ) : astroChatThreads.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">
                      No chats recorded for this astrologer yet.
                    </div>
                  ) : (
                    astroChatThreads
                      .filter((th) => {
                        const q = chatThreadSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          (th.displayName || "").toLowerCase().includes(q) ||
                          (th.userId || "").toLowerCase().includes(q) ||
                          (th.lastMessage || "").toLowerCase().includes(q)
                        );
                      })
                      .map((th) => {
                        const active = selectedChatUserId === th.userId;
                        return (
                          <button
                            key={th.userId}
                            type="button"
                            onClick={() =>
                              selectAstroChatThread(selectedAstroForChats.slug, th.userId)
                            }
                            className={`w-full text-left p-3.5 transition-colors cursor-pointer ${
                              active
                                ? "bg-indigo-600/20 border-l-2 border-indigo-400"
                                : "hover:bg-white/5"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="font-bold text-xs text-white truncate">
                                {th.displayName}
                              </span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 shrink-0">
                                {th.messageCount} msgs
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 truncate">
                              {th.lastMessageRole === "assistant" ? "Astro: " : "User: "}
                              {th.lastMessage}
                            </p>
                            <div className="flex items-center justify-between mt-1.5 text-[10px] text-slate-500">
                              <span>
                                {th.lastMessageTime
                                  ? new Date(th.lastMessageTime).toLocaleDateString("en-IN", {
                                      day: "2-digit",
                                      month: "short",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })
                                  : ""}
                              </span>
                              {th.creditsCharged > 0 && (
                                <span className="text-amber-400 font-semibold">
                                  {th.creditsCharged} pts
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })
                  )}
                </div>
              </div>

              {/* Right Pane: Transcript */}
              <div className="flex-1 flex flex-col min-h-0 bg-[#070b16]">
                {astroChatUserProfile && (
                  <div className="px-5 py-3 border-b border-white/10 bg-slate-900/40 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-white">
                        {astroChatUserProfile.displayName}
                      </span>
                      {astroChatUserProfile.phoneNumber && (
                        <span className="text-slate-400 ml-2">
                          ({astroChatUserProfile.phoneNumber})
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {astroChatUserProfile.birthDate && (
                        <span>DOB: {astroChatUserProfile.birthDate}</span>
                      )}
                      {astroChatUserProfile.birthTime && (
                        <span className="ml-2">TOB: {astroChatUserProfile.birthTime}</span>
                      )}
                      {astroChatUserProfile.birthPlace && (
                        <span className="ml-2">POB: {astroChatUserProfile.birthPlace}</span>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex-1 overflow-y-auto p-5 space-y-3">
                  {!selectedChatUserId ? (
                    <div className="h-full flex items-center justify-center text-xs text-slate-500">
                      Select a seeker conversation on the left to read the transcript.
                    </div>
                  ) : loadingChatTranscript ? (
                    <div className="h-full flex items-center justify-center text-xs text-slate-400">
                      Loading transcript...
                    </div>
                  ) : astroChatMessages.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-slate-500">
                      No messages in this conversation.
                    </div>
                  ) : (
                    astroChatMessages.map((msg) => {
                      const isUser = msg.role === "user";
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${
                            isUser ? "items-start" : "items-end"
                          }`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                              isUser
                                ? "bg-slate-800/90 text-slate-100 border border-white/10 rounded-tl-sm"
                                : "bg-indigo-600/25 text-indigo-50 border border-indigo-500/30 rounded-tr-sm"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-4 mb-1 text-[10px] text-slate-400">
                              <span className="font-bold uppercase tracking-wider">
                                {isUser ? "Seeker" : selectedAstroForChats.name}
                              </span>
                              <span>
                                {new Date(msg.timestamp).toLocaleString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>
                            <p className="whitespace-pre-wrap">{msg.content}</p>
                            {!isUser && (msg.provider || msg.creditsCharged > 0) && (
                              <div className="mt-1.5 pt-1 border-t border-white/10 flex items-center justify-between gap-3 text-[10px] text-slate-400">
                                <span>{msg.provider}</span>
                                {msg.creditsCharged > 0 && (
                                  <span className="text-amber-300">
                                    -{msg.creditsCharged} credits
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 7: EDIT ASTROLOGER */}
      {selectedAstroForEdit && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleEditAstro}
            className="bg-[#0e1428] border border-amber-500/40 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl my-8 text-xs"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">Edit Astrologer</h3>
                <p className="text-[11px] text-slate-400">
                  Update details for {selectedAstroForEdit.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAstroForEdit(null)}
                className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <img
                src={editAstroForm.portrait || "/portraits/rohan.png"}
                alt={editAstroForm.name}
                className="w-14 h-14 rounded-full object-cover object-top border border-amber-500/50 shrink-0"
              />
              <div className="flex-1 space-y-1.5">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-200 font-semibold cursor-pointer">
                  <Upload size={13} />
                  <span>{isUploadingPortrait ? "Uploading..." : "Change Photo (DP)"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleEditPortraitUpload}
                    disabled={isUploadingPortrait}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  value={editAstroForm.portrait}
                  onChange={(e) => setEditAstroForm({ ...editAstroForm, portrait: e.target.value })}
                  placeholder="Photo URL"
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-300 text-[11px] outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={editAstroForm.name}
                  onChange={(e) => setEditAstroForm({ ...editAstroForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Login Email *</label>
                <input
                  type="email"
                  required
                  value={editAstroForm.email}
                  onChange={(e) => setEditAstroForm({ ...editAstroForm, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Phone</label>
                <input
                  type="text"
                  value={editAstroForm.phone}
                  onChange={(e) => setEditAstroForm({ ...editAstroForm, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Rate (₹/min, 0=Free)</label>
                <input
                  type="number"
                  min={0}
                  max={200}
                  required
                  value={editAstroForm.pricePerMin}
                  onChange={(e) =>
                    setEditAstroForm({ ...editAstroForm, pricePerMin: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-amber-400 font-bold outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Exp (Years, 0=Hide)</label>
                <input
                  type="number"
                  min={0}
                  max={80}
                  value={editAstroForm.experienceYears}
                  onChange={(e) =>
                    setEditAstroForm({ ...editAstroForm, experienceYears: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Specialties</label>
                <input
                  type="text"
                  value={editAstroForm.specialties}
                  onChange={(e) => setEditAstroForm({ ...editAstroForm, specialties: e.target.value })}
                  placeholder="Love & Marriage, Career"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Languages</label>
                <input
                  type="text"
                  value={editAstroForm.languages}
                  onChange={(e) => setEditAstroForm({ ...editAstroForm, languages: e.target.value })}
                  placeholder="Hindi, English"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Location (Optional)</label>
                <input
                  type="text"
                  value={editAstroForm.hometown}
                  onChange={(e) => setEditAstroForm({ ...editAstroForm, hometown: e.target.value })}
                  placeholder="Leave blank to hide"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Astrologer Share</label>
                <select
                  value={editAstroForm.commissionRate}
                  onChange={(e) =>
                    setEditAstroForm({ ...editAstroForm, commissionRate: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-amber-500"
                >
                  <option value={1.0}>100% Astrologer (0% Cut)</option>
                  <option value={0.9}>90% Astrologer (10% Cut)</option>
                  <option value={0.8}>80% Astrologer (20% Cut)</option>
                  <option value={0.7}>70% Astrologer (30% Cut)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Bio</label>
              <textarea
                rows={2}
                value={editAstroForm.bio}
                onChange={(e) => setEditAstroForm({ ...editAstroForm, bio: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white outline-none focus:border-amber-500 resize-none"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="inline-flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editAstroForm.isActive}
                  onChange={(e) => setEditAstroForm({ ...editAstroForm, isActive: e.target.checked })}
                  className="rounded accent-emerald-500"
                />
                <span>Active on Platform</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedAstroForEdit(null)}
                  className="px-4 py-2 rounded-xl bg-white/5 text-slate-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {cropTarget && (
        <AvatarCropModal
          file={cropTarget.file}
          onCancel={() => setCropTarget(null)}
          onConfirm={handleConfirmAdminCrop}
        />
      )}
    </div>
  );
};
