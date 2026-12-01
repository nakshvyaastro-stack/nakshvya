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
  CheckCheck,
  Upload,
  Search,
  ArrowLeft,
  X,
  Eye,
  Compass,
  Menu,
  Bell,
  BellOff,
  Volume2,
  VolumeX,
  Download,
} from "lucide-react";
import type { PageRoute, AstrologerAdminRecord, PayoutRequestItem, KundliData } from "../../types";
import { AvatarCropModal } from "../AvatarCropModal";
import VedicChartRenderer from "../VedicChartRenderer";

interface AstrologerPortalPageProps {
  onNavigate: (route: PageRoute) => void;
}

interface ChatThread {
  userId: string;
  displayName: string;
  phoneNumber?: string;
  birthDate?: string;
  birthTime?: string;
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

  const [activeTab, setActiveTab] = useState<"dashboard" | "chats" | "payouts" | "settings">("chats");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [chatFilter, setChatFilter] = useState<"all" | "unread">("all");
  const [chatSearchQuery, setChatSearchQuery] = useState("");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return localStorage.getItem("nakshvya_astro_sound") !== "off";
  });
  const [pushPermission, setPushPermission] = useState<NotificationPermission | "unsupported">("default");
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [pushLoading, setPushLoading] = useState(false);
  const [incomingToast, setIncomingToast] = useState<{
    userId: string;
    name: string;
    text: string;
  } | null>(null);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<any>(null);
  const [isAppInstalled, setIsAppInstalled] = useState(false);
  const [installHint, setInstallHint] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const prevMsgCountRef = useRef<number>(0);
  const prevThreadUserRef = useRef<string | null>(null);
  const prevThreadsTimeRef = useRef<Map<string, string>>(new Map());
  const hasInitialThreadsRef = useRef<boolean>(false);

  // View Kundali Modal State
  const [kundliModalOpen, setKundliModalOpen] = useState(false);
  const [kundliLoading, setKundliLoading] = useState(false);
  const [kundliError, setKundliError] = useState("");
  const [kundliData, setKundliData] = useState<KundliData | null>(null);
  const [selectedKundliHouse, setSelectedKundliHouse] = useState<number>(1);
  const [kundliTargetInfo, setKundliTargetInfo] = useState<{
    name: string;
    dob: string;
    tob: string;
    pob: string;
  } | null>(null);

  const handleOpenKundli = useCallback(
    async (info: { name?: string; dob?: string; tob?: string; pob?: string }) => {
      const name = info.name || selectedThread?.displayName || "Seeker";
      const dob = info.dob || threadUserProfile?.birthDate || selectedThread?.birthDate || "";
      const tob = info.tob || threadUserProfile?.birthTime || selectedThread?.birthTime || "12:00 PM";
      const pob = info.pob || threadUserProfile?.birthPlace || selectedThread?.birthPlace || "";

      setKundliTargetInfo({ name, dob, tob, pob });
      setKundliModalOpen(true);
      setKundliData(null);
      setKundliError("");

      if (!dob) {
        setKundliError("Seeker has not provided their Date of Birth yet.");
        return;
      }

      setKundliLoading(true);
      try {
        const res = await fetch("/api/kundli", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            dob,
            tob: tob || "12:00 PM",
            pob: pob || "New Delhi, India",
          }),
        });
        const data = await res.json();
        if (!res.ok || data?.error) {
          setKundliError(data?.error || "Failed to generate Kundali.");
        } else {
          setKundliData(data);
        }
      } catch {
        setKundliError("Network error while calculating Kundali. Please try again.");
      } finally {
        setKundliLoading(false);
      }
    },
    [selectedThread, threadUserProfile]
  );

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

          // Refresh live profile from server so specialties/price/bio are never stale
          fetch(`/api/astrologer/profile?slug=${encodeURIComponent(parsed.slug)}`, { cache: "no-store" })
            .then((r) => r.json())
            .then((d) => {
              if (d?.status === "ok" && d.astrologer) {
                const fresh = d.astrologer;
                setAstro(fresh);
                setCustomPrice(fresh.pricePerMin ?? 25);
                setProfileName(fresh.name || "");
                setProfilePortrait(fresh.portrait || "/portraits/rohan.png");
                setProfileSpecialties(Array.isArray(fresh.specialties) ? fresh.specialties.join(", ") : "");
                setProfileLanguages(Array.isArray(fresh.languages) ? fresh.languages.join(", ") : "");
                setProfileBio(fresh.bio || "");
                setProfileHometown(fresh.hometown || "");
                setProfileExpYears(Number(fresh.experienceYears) || 0);
                localStorage.setItem("nakshvya_astrologer_session", JSON.stringify(fresh));
              }
            })
            .catch(() => {});
        } catch {
          // Ignore
        }
      }
    }
  }, []);

  const playNotificationChime = useCallback(() => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [587.33, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.12);
        gain.gain.setValueAtTime(0.001, now + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.12 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 0.3);
      });
    } catch {
      // Ignore autoplay restrictions
    }
  }, [soundEnabled]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        localStorage.setItem("nakshvya_astro_sound", next ? "on" : "off");
      }
      return next;
    });
  }, []);

  const syncPushSubscription = useCallback(
    async (slug: string) => {
      if (typeof window === "undefined" || !("serviceWorker" in navigator) || !("PushManager" in window)) {
        return false;
      }
      try {
        const reg = await navigator.serviceWorker.register("/sw.js");
        await navigator.serviceWorker.ready;
        const res = await fetch(`/api/astrologer/push?slug=${encodeURIComponent(slug)}`, {
          headers: getAstroHeaders(),
          cache: "no-store",
        });
        const info = await res.json();
        const publicKey = info?.publicKey || process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "";
        if (!publicKey) {
          setPushSubscribed(true); // Browser Notification + Sound active even without VAPID
          return true;
        }

        let sub = await reg.pushManager.getSubscription();
        if (!sub) {
          const padding = "=".repeat((4 - (publicKey.length % 4)) % 4);
          const base64 = (publicKey + padding).replace(/-/g, "+").replace(/_/g, "/");
          const rawData = window.atob(base64);
          const outputArray = new Uint8Array(rawData.length);
          for (let i = 0; i < rawData.length; ++i) {
            outputArray[i] = rawData.charCodeAt(i);
          }
          sub = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: outputArray,
          });
        }

        const saveRes = await fetch("/api/astrologer/push", {
          method: "POST",
          headers: getAstroHeaders(),
          body: JSON.stringify({ slug, subscription: sub.toJSON() }),
        });
        if (saveRes.ok) {
          setPushSubscribed(true);
          return true;
        }
      } catch {
        // Fallback cleanly to in-browser notifications
      }
      return false;
    },
    [getAstroHeaders]
  );

  const handleEnableNotifications = useCallback(async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPushPermission("unsupported");
      return;
    }
    setPushLoading(true);
    try {
      const perm = await Notification.requestPermission();
      setPushPermission(perm);
      if (perm === "granted" && astro?.slug) {
        await syncPushSubscription(astro.slug);
        playNotificationChime();
      }
    } finally {
      setPushLoading(false);
    }
  }, [astro?.slug, syncPushSubscription, playNotificationChime]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("Notification" in window)) {
      setPushPermission("unsupported");
      return;
    }
    setPushPermission(Notification.permission);
    if (isLoggedIn && astro?.slug && Notification.permission === "granted") {
      syncPushSubscription(astro.slug);
    }
  }, [isLoggedIn, astro?.slug, syncPushSubscription]);

  useEffect(() => {
    if (!incomingToast) return;
    const timer = setTimeout(() => setIncomingToast(null), 5500);
    return () => clearTimeout(timer);
  }, [incomingToast]);

  // PWA Install Prompt listener
  useEffect(() => {
    if (typeof window === "undefined") return;
    const isStandalone =
      window.matchMedia?.("(display-mode: standalone)")?.matches ||
      (window.navigator as any)?.standalone === true;
    if (isStandalone) {
      setIsAppInstalled(true);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    const handleAppInstalled = () => {
      setIsAppInstalled(true);
      setDeferredInstallPrompt(null);
      setInstallHint("");
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallPwa = useCallback(async () => {
    if (isAppInstalled) {
      setInstallHint("App pehle se installed hai.");
      return;
    }
    if (deferredInstallPrompt) {
      try {
        await deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice?.outcome === "accepted") {
          setIsAppInstalled(true);
          setInstallHint("");
        }
        setDeferredInstallPrompt(null);
      } catch {
        setInstallHint("Browser menu (⋮) se 'Install App' par tap karein.");
      }
      return;
    }
    const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    if (isIos) {
      setInstallHint("iPhone/iPad par Share button dabakar 'Add to Home Screen' chunein.");
    } else {
      setInstallHint("Browser ke menu (⋮) mein jaakar 'Install App' ya 'Add to Home Screen' par tap karein.");
    }
  }, [deferredInstallPrompt, isAppInstalled]);

  // Poll chats periodically
  const fetchChatThreads = useCallback(async (slug: string) => {
    try {
      const res = await fetch(`/api/astrologer/chats?slug=${encodeURIComponent(slug)}`, {
        headers: getAstroHeaders(),
        cache: "no-store",
      });
      const data = await res.json();
      if (data.status === "ok" && Array.isArray(data.threads)) {
        const incoming: ChatThread[] = data.threads;
        if (hasInitialThreadsRef.current) {
          for (const t of incoming) {
            const prevTime = prevThreadsTimeRef.current.get(t.userId);
            const isNewIncoming =
              t.lastMessageRole === "user" &&
              (!prevTime || new Date(t.lastMessageTime).getTime() > new Date(prevTime).getTime());

            if (isNewIncoming) {
              playNotificationChime();
              setIncomingToast({
                userId: t.userId,
                name: t.displayName || "Seeker",
                text: t.lastMessage || "Sent a new message",
              });

              if (
                typeof document !== "undefined" &&
                document.visibilityState === "hidden" &&
                "Notification" in window &&
                Notification.permission === "granted"
              ) {
                try {
                  new Notification(`New message from ${t.displayName || "Seeker"}`, {
                    body: t.lastMessage || "Open Astrologer Portal to reply",
                    icon: "/icon-192.png",
                    tag: `chat-${t.userId}`,
                  });
                } catch {
                  // Ignore if SW handles it
                }
              }
              break;
            }
          }
        }
        const nextMap = new Map<string, string>();
        for (const t of incoming) {
          nextMap.set(t.userId, t.lastMessageTime);
        }
        prevThreadsTimeRef.current = nextMap;
        hasInitialThreadsRef.current = true;
        setChatThreads(incoming);
      }
    } catch {
      // Ignore
    }
  }, [getAstroHeaders, playNotificationChime]);

  const fetchThreadMessages = useCallback(async (slug: string, userId: string, silent = false) => {
    if (!silent) setIsLoadingMessages(true);
    try {
      const res = await fetch(`/api/astrologer/chats?slug=${encodeURIComponent(slug)}&userId=${encodeURIComponent(userId)}`, {
        headers: getAstroHeaders(),
        cache: "no-store",
      });
      const data = await res.json();
      if (data.status === "ok") {
        const incoming: any[] = data.messages || [];
        setThreadMessages((prev) => {
          if (prev.length === incoming.length) {
            const prevLast = prev[prev.length - 1];
            const incLast = incoming[incoming.length - 1];
            if (
              !prevLast &&
              !incLast
            ) {
              return prev;
            }
            if (
              prevLast &&
              incLast &&
              prevLast.timestamp === incLast.timestamp &&
              prevLast.content === incLast.content
            ) {
              return prev;
            }
          }
          return incoming;
        });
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
    if (isLoggedIn && astro?.slug) {
      fetchChatThreads(astro.slug);
      let tick = 0;
      const interval = setInterval(() => {
        tick += 1;
        const isHidden = typeof document !== "undefined" && document.visibilityState === "hidden";
        // When tab is hidden, poll every 6s (every 3rd tick) so background alerts still fire
        if (isHidden && tick % 3 !== 0) return;
        fetchChatThreads(astro.slug);
        if (!isHidden && activeTab === "chats" && selectedThread) {
          fetchThreadMessages(astro.slug, selectedThread.userId, true);
        }
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [isLoggedIn, astro?.slug, activeTab, selectedThread, fetchChatThreads, fetchThreadMessages]);

  useEffect(() => {
    if (selectedThread && astro?.slug) {
      fetchThreadMessages(astro.slug, selectedThread.userId);
    }
  }, [selectedThread, astro?.slug, fetchThreadMessages]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    const currentThreadId = selectedThread?.userId || null;
    const threadChanged = currentThreadId !== prevThreadUserRef.current;
    const newMsgCount = threadMessages.length;
    const hasNewMessages = newMsgCount > prevMsgCountRef.current;
    const lastMsg = threadMessages[newMsgCount - 1];
    const lastIsOwnReply = lastMsg?.role === "assistant";

    prevThreadUserRef.current = currentThreadId;
    prevMsgCountRef.current = newMsgCount;

    if (!container) return;

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    const isNearBottom = distanceFromBottom < 140;

    if (threadChanged || (hasNewMessages && (isNearBottom || lastIsOwnReply))) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: threadChanged ? "auto" : "smooth",
      });
    }
  }, [threadMessages, selectedThread?.userId]);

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
  const unreadThreadsCount = chatThreads.filter((t) => t.lastMessageRole === "user").length;

  const navItems: Array<{
    id: "chats" | "dashboard" | "payouts" | "settings";
    label: string;
    subtitle: string;
    icon: any;
    badge?: number;
  }> = [
    {
      id: "chats",
      label: "Seeker Chats",
      subtitle: "Live WhatsApp-style inbox",
      icon: MessageCircle,
      badge: unreadThreadsCount > 0 ? unreadThreadsCount : chatThreads.length,
    },
    {
      id: "dashboard",
      label: "Overview & Earnings",
      subtitle: "Balance, rate & live stats",
      icon: TrendingUp,
    },
    {
      id: "payouts",
      label: "Payout Requests",
      subtitle: "Withdraw to UPI / Bank",
      icon: IndianRupee,
    },
    {
      id: "settings",
      label: "Profile, Fee & Bank",
      subtitle: "DP, bio, rate & bank details",
      icon: Sliders,
    },
  ];

  return (
    <div
      className={
        activeTab === "chats"
          ? "fixed inset-0 z-30 w-full h-[100dvh] bg-[#0b141a] text-slate-100 flex flex-col overflow-hidden"
          : "w-full min-h-screen bg-[#0b141a] text-slate-100 flex flex-col"
      }
    >
      {/* Network Connectivity Banner */}
      {!isNetworkOnline && (
        <div className="bg-rose-600 text-white px-4 py-2 text-xs font-semibold flex items-center justify-center gap-2 sticky top-0 z-50 animate-pulse">
          <WifiOff size={14} />
          <span>No Internet Connection. Consultations paused until reconnected.</span>
        </div>
      )}

      {/* Floating In-App WhatsApp/Instagram Notification Toast */}
      {incomingToast && (
        <div className="fixed top-16 right-4 z-50 max-w-sm w-[calc(100%-2rem)] bg-[#202c33] border border-emerald-500/40 rounded-2xl shadow-2xl p-3.5 flex items-center gap-3 animate-fadeIn">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Bell size={18} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-white truncate">{incomingToast.name}</div>
            <div className="text-[11px] text-[#aebac1] truncate">{incomingToast.text}</div>
          </div>
          <button
            type="button"
            onClick={() => {
              const found = chatThreads.find((t) => t.userId === incomingToast.userId);
              if (found) setSelectedThread(found);
              setActiveTab("chats");
              setIncomingToast(null);
            }}
            className="px-3 py-1.5 rounded-full bg-[#00a884] hover:bg-[#029676] text-[#111b21] text-[11px] font-bold shrink-0 cursor-pointer"
          >
            Reply
          </button>
          <button
            type="button"
            onClick={() => setIncomingToast(null)}
            className="p-1 text-[#8696a0] hover:text-white cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* WhatsApp / Instagram-style Top App Bar */}
      <header className="h-[60px] bg-[#202c33] border-b border-[#2a3942] px-3 sm:px-5 flex items-center justify-between gap-3 sticky top-0 z-40">
        <div className="flex items-center gap-3 min-w-0">
          {/* Hamburger Menu Trigger */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="p-2 rounded-full hover:bg-white/10 text-[#e9edef] transition-colors cursor-pointer shrink-0"
            aria-label="Open menu"
            title="Menu"
          >
            <Menu size={22} />
          </button>

          <div className="relative shrink-0">
            <img
              src={astro?.portrait || "/portraits/rohan.png"}
              alt={astro?.name || "Astrologer"}
              className="w-9 h-9 rounded-full object-cover object-top border border-emerald-500/50"
            />
            <span
              className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#202c33] ${
                isOnline && isNetworkOnline ? "bg-emerald-400" : "bg-slate-500"
              }`}
            />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm sm:text-base font-bold text-[#e9edef] truncate">
                {astro?.name || "Astrologer"}
              </h1>
              <span className="hidden sm:inline-flex text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                ₹{customPrice}/min
              </span>
            </div>
            <p className="text-[11px] text-[#8696a0] truncate">
              {activeTab === "chats"
                ? isOnline && isNetworkOnline
                  ? "Online • Ready for seekers"
                  : "Offline • Tap to go live"
                : navItems.find((n) => n.id === activeTab)?.label}
            </p>
          </div>
        </div>

        {/* Right Quick Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Notification Bell */}
          <button
            type="button"
            onClick={handleEnableNotifications}
            disabled={pushLoading}
            className={`relative p-2 rounded-full transition-colors cursor-pointer ${
              pushPermission === "granted"
                ? "bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25"
                : "bg-amber-500/15 text-amber-300 hover:bg-amber-500/25"
            }`}
            title={
              pushPermission === "granted"
                ? "Notifications Active"
                : "Tap to Enable Notifications"
            }
          >
            {pushPermission === "denied" ? <BellOff size={18} /> : <Bell size={18} />}
            {unreadThreadsCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#00a884] text-[#111b21] text-[10px] font-extrabold flex items-center justify-center">
                {unreadThreadsCount}
              </span>
            )}
            {unreadThreadsCount === 0 && pushPermission !== "granted" && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            )}
          </button>

          {/* Compact Online / Offline Pill */}
          <button
            type="button"
            onClick={handleToggleOnline}
            className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
              isOnline && isNetworkOnline
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                : "bg-[#2a3942] text-[#aebac1] border border-white/10"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isOnline && isNetworkOnline ? "bg-emerald-400 animate-pulse" : "bg-slate-500"
              }`}
            />
            <span className="hidden xs:inline sm:inline">
              {isOnline && isNetworkOnline ? "Live" : "Offline"}
            </span>
          </button>
        </div>
      </header>

      {/* Hamburger Slide-Over Drawer (Instagram / WhatsApp style) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-72 sm:w-80 max-w-[85vw] h-full bg-[#111b21] border-r border-[#2a3942] flex flex-col shadow-2xl">
            {/* Drawer Profile Header */}
            <div className="p-5 bg-[#202c33] border-b border-[#2a3942]">
              <div className="flex items-start justify-between gap-2">
                <img
                  src={astro?.portrait || "/portraits/rohan.png"}
                  alt={astro?.name || "Astrologer"}
                  className="w-14 h-14 rounded-full object-cover object-top border-2 border-[#00a884]"
                />
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded-full hover:bg-white/10 text-[#aebac1] cursor-pointer"
                  aria-label="Close menu"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="mt-3">
                <div className="text-base font-bold text-[#e9edef] flex items-center gap-2">
                  <span className="truncate">{astro?.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">
                    Verified
                  </span>
                </div>
                <div className="text-xs text-[#8696a0] truncate mt-0.5">{astro?.email}</div>
              </div>
              <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                <div>
                  <div className="text-[10px] text-[#8696a0]">Withdrawable</div>
                  <div className="font-bold text-emerald-400">
                    ₹{(astro?.withdrawableBalance || 0).toLocaleString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-[#8696a0]">Fee Rate</div>
                  <div className="font-bold text-[#e9edef]">₹{customPrice}/min</div>
                </div>
              </div>
            </div>

            {/* Drawer Navigation Options */}
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setDrawerOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-left transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#00a884]/15 text-[#00a884] border border-[#00a884]/30"
                        : "text-[#e9edef] hover:bg-[#202c33]"
                    }`}
                  >
                    <Icon size={18} className="shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold leading-tight">{item.label}</div>
                      <div className="text-[11px] text-[#8696a0] truncate">{item.subtitle}</div>
                    </div>
                    {typeof item.badge === "number" && item.badge > 0 && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#00a884] text-[#111b21] font-bold">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}

              <div className="pt-3 mt-3 border-t border-[#2a3942] space-y-1">
                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8696a0]">
                  Alerts &amp; Status
                </div>

                <button
                  type="button"
                  onClick={handleEnableNotifications}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-[#202c33] text-sm text-[#e9edef] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Bell size={17} className={pushPermission === "granted" ? "text-emerald-400" : "text-amber-400"} />
                    <span>Push Notifications</span>
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      pushPermission === "granted"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {pushPermission === "granted"
                      ? pushSubscribed
                        ? "Active"
                        : "On"
                      : pushPermission === "denied"
                      ? "Blocked"
                      : "Enable"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={toggleSound}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-[#202c33] text-sm text-[#e9edef] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    {soundEnabled ? (
                      <Volume2 size={17} className="text-emerald-400" />
                    ) : (
                      <VolumeX size={17} className="text-slate-500" />
                    )}
                    <span>Message Sound</span>
                  </span>
                  <span className="text-[11px] font-semibold text-[#8696a0]">
                    {soundEnabled ? "On" : "Muted"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleOnline}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-[#202c33] text-sm text-[#e9edef] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Power size={17} className={isOnline ? "text-emerald-400" : "text-slate-500"} />
                    <span>Availability</span>
                  </span>
                  <span
                    className={`text-[11px] font-bold ${
                      isOnline ? "text-emerald-400" : "text-slate-400"
                    }`}
                  >
                    {isOnline ? "Online" : "Offline"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleInstallPwa}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-[#202c33] text-sm text-[#e9edef] cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Download
                      size={17}
                      className={isAppInstalled ? "text-emerald-400" : "text-[#00a884]"}
                    />
                    <span>Install App (PWA)</span>
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      isAppInstalled
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-[#00a884]/20 text-[#00a884]"
                    }`}
                  >
                    {isAppInstalled ? "Installed" : "Install"}
                  </span>
                </button>

                {installHint && (
                  <div className="mx-3 mt-1 p-2.5 rounded-xl bg-[#202c33] border border-[#2a3942] text-[11px] text-[#aebac1] leading-relaxed">
                    {installHint}
                  </div>
                )}
              </div>
            </div>

            {/* Drawer Footer Logout */}
            <div className="p-3 border-t border-[#2a3942]">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 font-semibold text-xs border border-rose-500/20 cursor-pointer"
              >
                <LogOut size={15} />
                <span>Log Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Workspace Body */}
      <main
        className={
          activeTab === "chats"
            ? "flex-1 min-h-0 w-full flex flex-col overflow-hidden"
            : "max-w-5xl w-full mx-auto p-4 sm:p-6 space-y-6 pb-16"
        }
      >
        {activeTab !== "chats" && (
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveTab("chats")}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#202c33] hover:bg-[#2a3942] text-[#e9edef] text-xs font-semibold border border-[#2a3942] cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Back to Chats</span>
            </button>
            <span className="text-xs font-bold text-[#8696a0]">
              {navItems.find((n) => n.id === activeTab)?.label}
            </span>
          </div>
        )}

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

        {/* TAB 2: LIVE SEEKER CHATS (WhatsApp / Instagram-style full-height UI) */}
        {activeTab === "chats" && (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            <div className="bg-[#111b21] flex-1 min-h-0 flex overflow-hidden">
              {/* Left Pane: WhatsApp-style Chats Sidebar */}
              <div
                className={`w-full md:w-[350px] lg:w-[390px] shrink-0 min-h-0 bg-[#111b21] border-r border-[#2a3942] flex flex-col ${
                  selectedThread ? "hidden md:flex" : "flex"
                }`}
              >
                {/* Sidebar Subheader + Filter Chips */}
                <div className="px-3.5 py-2.5 bg-[#111b21] border-b border-[#2a3942]/70 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setChatFilter("all")}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        chatFilter === "all"
                          ? "bg-[#00a884]/20 text-[#00a884]"
                          : "bg-[#202c33] text-[#8696a0] hover:text-[#e9edef]"
                      }`}
                    >
                      All ({chatThreads.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setChatFilter("unread")}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        chatFilter === "unread"
                          ? "bg-[#00a884]/20 text-[#00a884]"
                          : "bg-[#202c33] text-[#8696a0] hover:text-[#e9edef]"
                      }`}
                    >
                      Unread ({unreadThreadsCount})
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => astro?.slug && fetchChatThreads(astro.slug)}
                    className="p-2 rounded-full hover:bg-white/10 text-[#aebac1] hover:text-white transition-colors cursor-pointer"
                    title="Refresh Chats"
                  >
                    <RefreshCw size={15} />
                  </button>
                </div>

                {/* Search Box */}
                <div className="p-2.5 bg-[#111b21] border-b border-[#2a3942]/60">
                  <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#202c33] text-[#aebac1]">
                    <Search size={14} className="shrink-0" />
                    <input
                      type="text"
                      value={chatSearchQuery}
                      onChange={(e) => setChatSearchQuery(e.target.value)}
                      placeholder="Search seeker by name or place..."
                      className="w-full bg-transparent text-xs text-[#e9edef] placeholder-[#8696a0] outline-none"
                    />
                  </div>
                </div>

                {/* Thread List */}
                <div className="flex-1 overflow-y-auto divide-y divide-[#2a3942]/40">
                  {chatThreads.length === 0 ? (
                    <div className="text-center py-16 px-4 text-[#8696a0] text-xs">
                      <MessageCircle size={32} className="mx-auto mb-2 opacity-40" />
                      <span>No active chat inquiries yet. Keep status Live to receive seekers!</span>
                    </div>
                  ) : (
                    chatThreads
                      .filter((t) => {
                        if (chatFilter === "unread" && t.lastMessageRole !== "user") return false;
                        if (!chatSearchQuery.trim()) return true;
                        const q = chatSearchQuery.toLowerCase();
                        return (
                          t.displayName.toLowerCase().includes(q) ||
                          (t.birthPlace || "").toLowerCase().includes(q) ||
                          (t.lastMessage || "").toLowerCase().includes(q)
                        );
                      })
                      .map((thread) => {
                        const isSelected = selectedThread?.userId === thread.userId;
                        const isUnread = thread.lastMessageRole === "user";
                        const initials = (thread.displayName || "S")
                          .split(" ")
                          .map((w) => w[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase();
                        return (
                          <button
                            key={thread.userId}
                            type="button"
                            onClick={() => setSelectedThread(thread)}
                            className={`w-full text-left px-3.5 py-3 flex items-center gap-3 transition-colors cursor-pointer ${
                              isSelected ? "bg-[#2a3942]" : "hover:bg-[#202c33]/70"
                            }`}
                          >
                            <div className="relative shrink-0">
                              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-emerald-600 to-teal-700 text-white font-bold text-sm flex items-center justify-center shadow-xs">
                                {initials}
                              </div>
                              {isUnread && (
                                <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#00a884] border-2 border-[#111b21]" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`text-sm truncate ${
                                    isUnread ? "font-bold text-white" : "font-semibold text-[#e9edef]"
                                  }`}
                                >
                                  {thread.displayName}
                                </span>
                                <span
                                  className={`text-[11px] shrink-0 ${
                                    isUnread ? "text-[#00a884] font-semibold" : "text-[#8696a0]"
                                  }`}
                                >
                                  {new Date(thread.lastMessageTime).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-2 mt-0.5">
                                <p
                                  className={`text-xs truncate ${
                                    isUnread ? "text-[#e9edef] font-medium" : "text-[#8696a0]"
                                  }`}
                                >
                                  {thread.lastMessageRole === "assistant" && (
                                    <span className="text-[#53bdeb] mr-1">✓✓</span>
                                  )}
                                  {thread.lastMessage || "Started consultation..."}
                                </p>
                                {isUnread && (
                                  <span className="px-1.5 py-0.5 rounded-full bg-[#00a884] text-[#111b21] text-[10px] font-bold shrink-0">
                                    New
                                  </span>
                                )}
                              </div>
                              {(thread.birthDate || thread.birthPlace) && (
                                <div className="text-[10px] text-emerald-400/80 flex items-center gap-1.5 mt-0.5 truncate">
                                  {thread.birthDate && <span>🎂 {thread.birthDate}</span>}
                                  {thread.birthPlace && (
                                    <span className="truncate">• 📍 {thread.birthPlace}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })
                  )}
                </div>
              </div>

              {/* Right Pane: WhatsApp-style Active Chat Window */}
              <div
                className={`flex-1 min-h-0 flex flex-col bg-[#0b141a] min-w-0 overflow-hidden ${
                  selectedThread ? "flex" : "hidden md:flex"
                }`}
              >
                {selectedThread ? (
                  <>
                    {/* Chat Header */}
                    <div className="shrink-0 px-4 py-2.5 bg-[#202c33] border-b border-[#2a3942] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => setSelectedThread(null)}
                          className="md:hidden p-1.5 -ml-1 rounded-full hover:bg-white/10 text-[#aebac1] cursor-pointer"
                          aria-label="Back to chats"
                        >
                          <ArrowLeft size={18} />
                        </button>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-600 to-teal-700 text-white font-bold text-sm flex items-center justify-center shrink-0">
                          {(selectedThread.displayName || "S")
                            .split(" ")
                            .map((w) => w[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-[#e9edef] flex items-center gap-2 truncate">
                            <span className="truncate">{selectedThread.displayName}</span>
                            <span className="hidden sm:inline-flex text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
                              Consultation
                            </span>
                          </div>
                          <div className="text-[11px] text-[#8696a0] flex items-center gap-2 truncate">
                            {(threadUserProfile?.birthDate || selectedThread.birthDate) ? (
                              <span className="truncate">
                                DOB: {threadUserProfile?.birthDate || selectedThread.birthDate}
                                {(threadUserProfile?.birthTime || selectedThread.birthTime) &&
                                  ` • ${threadUserProfile?.birthTime || selectedThread.birthTime}`}
                                {(threadUserProfile?.birthPlace || selectedThread.birthPlace) &&
                                  ` • ${threadUserProfile?.birthPlace || selectedThread.birthPlace}`}
                              </span>
                            ) : (
                              <span>Seeker</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            handleOpenKundli({
                              name: threadUserProfile?.displayName || selectedThread.displayName,
                              dob: threadUserProfile?.birthDate || selectedThread.birthDate,
                              tob: threadUserProfile?.birthTime || selectedThread.birthTime,
                              pob: threadUserProfile?.birthPlace || selectedThread.birthPlace,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-colors cursor-pointer"
                        >
                          <Eye size={13} />
                          <span>View Kundali</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            astro?.slug && fetchThreadMessages(astro.slug, selectedThread.userId)
                          }
                          className="p-2 rounded-full hover:bg-white/10 text-[#aebac1] hover:text-white cursor-pointer"
                          title="Reload Messages"
                        >
                          <RefreshCw size={15} />
                        </button>
                      </div>
                    </div>

                    {/* Messages Body (WhatsApp-style wallpaper & bubbles) */}
                    <div
                      ref={messagesContainerRef}
                      className="flex-1 min-h-0 p-4 space-y-2.5 overflow-y-auto overscroll-contain bg-[#0b141a]"
                      style={{
                        backgroundImage:
                          "radial-gradient(rgba(255,255,255,0.03) 1px, transparent 0)",
                        backgroundSize: "20px 20px",
                      }}
                    >
                      {isLoadingMessages && threadMessages.length === 0 ? (
                        <div className="text-center py-12 text-xs text-[#8696a0] animate-pulse">
                          Loading seeker consultation history...
                        </div>
                      ) : threadMessages.length === 0 ? (
                        <div className="text-center py-12 text-xs text-[#8696a0]">
                          No messages yet. Send a greeting to begin consultation!
                        </div>
                      ) : (
                        threadMessages.map((msg, idx) => {
                          // Special Kundali Birth Details Card sent on first chat
                          if (msg.intentLabel === "kundli_card") {
                            let card: any = {};
                            try {
                              card = JSON.parse(msg.content || "{}");
                            } catch {
                              card = {};
                            }
                            const cName =
                              card.name || threadUserProfile?.displayName || selectedThread.displayName;
                            const cDob =
                              card.birthDate || threadUserProfile?.birthDate || selectedThread.birthDate || "—";
                            const cTob =
                              card.birthTime || threadUserProfile?.birthTime || selectedThread.birthTime || "—";
                            const cPob =
                              card.birthPlace || threadUserProfile?.birthPlace || selectedThread.birthPlace || "—";

                            return (
                              <div key={idx} className="flex justify-start my-2">
                                <div className="w-full max-w-[320px] rounded-xl bg-[#202c33] border border-amber-500/40 p-3.5 shadow-md text-[#e9edef]">
                                  <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2.5">
                                    <div className="flex items-center gap-1.5 text-amber-400 font-bold text-xs">
                                      <Sparkles size={14} />
                                      <span>Seeker Kundali Details</span>
                                    </div>
                                    <span className="text-[10px] text-[#8696a0]">
                                      {new Date(msg.timestamp).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })}
                                    </span>
                                  </div>

                                  <div className="space-y-1.5 text-xs">
                                    <div className="flex justify-between gap-2">
                                      <span className="text-[#8696a0]">Name:</span>
                                      <span className="font-semibold text-white text-right">{cName}</span>
                                    </div>
                                    <div className="flex justify-between gap-2">
                                      <span className="text-[#8696a0]">DOB:</span>
                                      <span className="font-semibold text-white text-right">{cDob}</span>
                                    </div>
                                    <div className="flex justify-between gap-2">
                                      <span className="text-[#8696a0]">Birth Time:</span>
                                      <span className="font-semibold text-white text-right">{cTob}</span>
                                    </div>
                                    <div className="flex justify-between gap-2">
                                      <span className="text-[#8696a0]">Birth Place:</span>
                                      <span className="font-semibold text-white text-right truncate max-w-[180px]">
                                        {cPob}
                                      </span>
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleOpenKundli({
                                        name: cName,
                                        dob: card.birthDate || threadUserProfile?.birthDate || selectedThread.birthDate,
                                        tob: card.birthTime || threadUserProfile?.birthTime || selectedThread.birthTime,
                                        pob: card.birthPlace || threadUserProfile?.birthPlace || selectedThread.birthPlace,
                                      })
                                    }
                                    className="mt-3 w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                                  >
                                    <Eye size={14} />
                                    <span>View Kundali</span>
                                  </button>
                                </div>
                              </div>
                            );
                          }

                          const isAstrologer = msg.role === "assistant";
                          return (
                            <div
                              key={idx}
                              className={`flex ${isAstrologer ? "justify-end" : "justify-start"}`}
                            >
                              <div
                                className={`relative max-w-[82%] sm:max-w-[70%] rounded-xl px-3.5 py-2 text-[13px] leading-relaxed shadow-xs ${
                                  isAstrologer
                                    ? "bg-[#005c4b] text-[#e9edef] rounded-tr-xs"
                                    : "bg-[#202c33] text-[#e9edef] rounded-tl-xs"
                                }`}
                              >
                                <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                                <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-[#8696a0]/90">
                                  <span>
                                    {new Date(msg.timestamp).toLocaleTimeString([], {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </span>
                                  {isAstrologer && (
                                    <CheckCheck size={13} className="text-[#53bdeb]" />
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                      <div ref={messagesEndRef} />
                    </div>

                    {/* Quick Guidance Templates */}
                    <div className="shrink-0 px-3 py-1.5 bg-[#182229] border-t border-[#2a3942]/70 flex items-center gap-1.5 overflow-x-auto text-[11px]">
                      <span className="text-[#8696a0] shrink-0 text-[10px]">Quick:</span>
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
                          className="px-2.5 py-1 rounded-full bg-[#202c33] hover:bg-[#2a3942] border border-white/10 text-[#e9edef] text-[10px] whitespace-nowrap cursor-pointer"
                        >
                          {tmpl.slice(0, 26)}...
                        </button>
                      ))}
                    </div>

                    {/* WhatsApp-style Input Footer */}
                    <form
                      onSubmit={handleSendReply}
                      className="shrink-0 px-3 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] bg-[#202c33] border-t border-[#2a3942] flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={replyMessage}
                        onChange={(e) => setReplyMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-2.5 rounded-full bg-[#2a3942] text-[#e9edef] placeholder-[#8696a0] text-xs outline-none focus:ring-1 focus:ring-emerald-500/60"
                      />
                      <button
                        type="submit"
                        disabled={isSendingReply || !replyMessage.trim()}
                        className="w-10 h-10 rounded-full bg-[#00a884] hover:bg-[#029676] text-[#111b21] font-bold flex items-center justify-center disabled:opacity-40 cursor-pointer shadow-md shrink-0 transition-colors"
                        title="Send"
                      >
                        <Send size={16} />
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#8696a0] text-xs bg-[#222e35]">
                    <div className="w-16 h-16 rounded-full bg-[#2a3942] flex items-center justify-center mb-4">
                      <MessageCircle size={32} className="text-emerald-400/80" />
                    </div>
                    <span className="font-semibold text-[#e9edef] text-base">
                      Nakshvya Astrologer Web Chat
                    </span>
                    <span className="text-xs text-[#8696a0] mt-1.5 max-w-xs leading-relaxed">
                      Select a seeker from the left list to view their Kundali details and reply in real-time.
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

      {/* Seeker Kundali Viewer Modal for Astrologer */}
      {kundliModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md"
          onClick={() => setKundliModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0b101f] border border-amber-500/30 shadow-2xl text-slate-100 p-4 sm:p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-3">
              <div>
                <h3 className="text-lg font-bold font-display text-amber-300 flex items-center gap-2">
                  <Compass size={18} className="text-amber-400" />
                  <span>{kundliTargetInfo?.name || "Seeker"} — Janma Kundali</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  DOB: {kundliTargetInfo?.dob || "—"} • Time: {kundliTargetInfo?.tob || "—"} • Place:{" "}
                  {kundliTargetInfo?.pob || "—"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setKundliModalOpen(false)}
                className="p-2 rounded-full hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
                aria-label="Close Kundali"
              >
                <X size={18} />
              </button>
            </div>

            {kundliLoading ? (
              <div className="py-16 text-center text-sm text-amber-300 animate-pulse">
                Calculating Vedic Lagna, Navamsha &amp; Planetary Positions...
              </div>
            ) : kundliError ? (
              <div className="py-12 text-center space-y-2">
                <AlertCircle size={28} className="mx-auto text-rose-400" />
                <p className="text-sm text-rose-300">{kundliError}</p>
              </div>
            ) : kundliData ? (
              <div className="space-y-5">
                {/* Summary Badges */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-900/90 border border-white/10">
                    <div className="text-slate-400 text-[10px] uppercase">Lagna (Ascendant)</div>
                    <div className="font-bold text-amber-300 mt-0.5">{kundliData.lagna}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/90 border border-white/10">
                    <div className="text-slate-400 text-[10px] uppercase">Moon Sign (Rashi)</div>
                    <div className="font-bold text-emerald-300 mt-0.5">{kundliData.moonSign}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/90 border border-white/10">
                    <div className="text-slate-400 text-[10px] uppercase">Nakshatra</div>
                    <div className="font-bold text-purple-300 mt-0.5">
                      {kundliData.nakshatra} {kundliData.nakshatraPada ? `(Pada ${kundliData.nakshatraPada})` : ""}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/90 border border-white/10">
                    <div className="text-slate-400 text-[10px] uppercase">Current Dasha</div>
                    <div className="font-bold text-sky-300 mt-0.5 truncate">
                      {kundliData.currentDasha}
                      {kundliData.currentAntardasha ? ` / ${kundliData.currentAntardasha}` : ""}
                    </div>
                  </div>
                </div>

                {/* Lagna & Navamsha Vedic Charts */}
                <div className="p-3 rounded-xl bg-slate-900/60 border border-white/10">
                  <VedicChartRenderer
                    kundli={kundliData}
                    selectedHouse={selectedKundliHouse}
                    onSelectHouse={setSelectedKundliHouse}
                  />
                </div>

                {/* Planetary Positions Table */}
                {kundliData.planetsDetailed && kundliData.planetsDetailed.length > 0 && (
                  <div className="overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-900 text-slate-400 uppercase text-[10px]">
                        <tr>
                          <th className="px-3 py-2.5">Planet</th>
                          <th className="px-3 py-2.5">Sign</th>
                          <th className="px-3 py-2.5">Degree</th>
                          <th className="px-3 py-2.5">House</th>
                          <th className="px-3 py-2.5">Nakshatra</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {kundliData.planetsDetailed.map((p, i) => (
                          <tr key={i} className="hover:bg-white/5">
                            <td className="px-3 py-2 font-semibold text-white">
                              {p.name} {p.isRetrograde ? "(R)" : ""}
                            </td>
                            <td className="px-3 py-2 text-amber-300">{p.rashi}</td>
                            <td className="px-3 py-2 font-mono text-slate-300">{p.formattedDegree}</td>
                            <td className="px-3 py-2 text-slate-300">H{p.house}</td>
                            <td className="px-3 py-2 text-slate-400">
                              {p.nakshatra} ({p.pada})
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};
