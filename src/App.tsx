/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from "react";
import {
  Search,
  Sparkles,
  ShieldCheck,
  Phone,
  MessageCircle,
  Clock,
  Filter,
  Flame,
  Award,
  ChevronRight,
  HeartHandshake,
  HeartPulse,
  Wallet,
  Scale,
  Landmark,
  Briefcase,
  Cpu,
  ArrowRight,
} from "lucide-react";
import type {
  Counsellor,
  UserProfile,
  CategorySlug,
  FilterMode,
  KundliData,
  OrchestratorTrace,
  PageRoute,
} from "./types";
import { SEED_COUNSELLORS, CATEGORIES, FILTER_MODES } from "./data/counsellors";
import Navbar from "./components/Navbar";
import BottomNav from "./components/BottomNav";
import { Footer } from "./components/Footer";
import CounsellorCard from "./components/CounsellorCard";
import CounsellorModal from "./components/CounsellorModal";
import AiChatClient from "./components/AiChatClient";
import VoiceCallClient from "./components/VoiceCallClient";
import KundliViewer from "./components/KundliViewer";
import { KundliAuthGatekeeper } from "./components/KundliAuthGatekeeper";
import HoroscopePanchang from "./components/HoroscopePanchang";
import TarotReader from "./components/TarotReader";
import WalletModal from "./components/WalletModal";
import OnboardingModal from "./components/OnboardingModal";
import OrchestratorHUD from "./components/OrchestratorHUD";
import { AICreditManager } from "./lib/orchestrator/creditManager";
import { getCurrentRoute, navigateTo, triggerAuthSignIn } from "./lib/router";
import { useUserSession } from "./hooks/useUserSession";

import { isDummyBirthDate, isDummyDisplayName, isProfileFullySet } from "./lib/profileSanitizer";
import { useLanguage } from "./lib/languageContext";

// Pages & Components
import { StarCanvas } from "./components/StarCanvas";
import { PWAInstallPrompt } from "./components/PWAInstallPrompt";
import { LandingPage } from "./components/pages/LandingPage";
import { HomePage } from "./components/pages/HomePage";
import { ArchetypePage } from "./components/pages/ArchetypePage";
import { LifeTimelinePage } from "./components/pages/LifeTimelinePage";
import { RemediesPage } from "./components/pages/RemediesPage";
import { AstrologerProfilePage } from "./components/pages/AstrologerProfilePage";
import { KundliMatchingPage } from "./components/pages/KundliMatchingPage";
import { LoveProblemPage } from "./components/pages/LoveProblemPage";
import { AdminPage } from "./components/admin/AdminPage";
import { AstrologerPortalPage } from "./components/astrologer/AstrologerPortalPage";
import { UserProfilePage } from "./components/pages/UserProfilePage";
import { SEOArticleHubPage } from "./components/pages/SEOArticleHubPage";
import { FestivalCalendar } from "./components/festivals/FestivalCalendar";
import { PrivacyPolicy } from "./screens/PrivacyPolicy";
import { TermsOfService } from "./screens/TermsOfService";
import { RefundPolicy } from "./screens/RefundPolicy";
import { ShastraModal } from "./components/shastra/ShastraModal";

import { useUser, Show, SignInButton } from "@clerk/nextjs";

const STORAGE_PROFILE_KEY = "nakshvya_user_profile";

const DEFAULT_PROFILE: UserProfile = {
  displayName: "",
  gender: "male",
  birthDate: "",
  birthTime: "12:00",
  birthTimeUnknown: false,
  birthPlace: "",
  isProfileComplete: false,
};

interface AppProps {
  isClerkConfigured?: boolean;
}

function ClerkDataSyncer({
  onUserLoaded,
  onAuthStateChange,
}: {
  onUserLoaded: (userId: string, fullName: string) => void;
  onAuthStateChange?: (isSignedIn: boolean) => void;
}) {
  const { isLoaded, isSignedIn, user } = useUser();
  useEffect(() => {
    if (isLoaded) {
      onAuthStateChange?.(Boolean(isSignedIn));
      if (isSignedIn && user) {
        onUserLoaded(user.id, user.fullName || "");
      }
    }
  }, [isLoaded, isSignedIn, user, onUserLoaded, onAuthStateChange]);
  return null;
}

export default function App({ isClerkConfigured = false }: AppProps) {
  const { t, isHi } = useLanguage();
  // Clerk Auth state tracking
  const [clerkIsSignedIn, setClerkIsSignedIn] = useState(false);

  // Routing State
  const [currentRoute, setCurrentRoute] = useState<PageRoute>(() => getCurrentRoute());

  // Listen to popstate and custom app:routechange events
  useEffect(() => {
    // Ensure initial history state has route object for smooth back navigation
    if (typeof window !== "undefined" && !window.history.state?.route) {
      window.history.replaceState(
        { route: getCurrentRoute() },
        "",
        window.location.pathname + window.location.search
      );
    }

    const handlePopState = (e: PopStateEvent) => {
      if (e.state && e.state.route) {
        setCurrentRoute(e.state.route);
      } else {
        setCurrentRoute(getCurrentRoute());
      }
    };
    const handleCustomRoute = (e: Event) => {
      const customEvent = e as CustomEvent<PageRoute>;
      if (customEvent.detail) {
        setCurrentRoute(customEvent.detail);
      }
    };

    window.addEventListener("popstate", handlePopState);
    window.addEventListener("app:routechange", handleCustomRoute);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("app:routechange", handleCustomRoute);
    };
  }, []);

  // ─── Session (localStorage-backed, Clerk-synced) ────────────────────────────
  const {
    userId: clerkUserId,
    freeCredits,
    paidCredits,
    claimStreak,
    activeTrial,
    profile: sessionProfile,
    setFreeCredits,
    setPaidCredits,
    setClaimStreak,
    setActiveTrial,
    updateProfile,
    syncWithClerk,
    forceSync,
  } = useUserSession();

  // Build UserProfile from session (merge with localStorage legacy profile)
  const [localProfile, setLocalProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PROFILE_KEY);
      if (!saved) return DEFAULT_PROFILE;
      const parsed = JSON.parse(saved);

      const isNameMissingOrDummy =
        !parsed.displayName ||
        !parsed.displayName.trim() ||
        isDummyDisplayName(parsed.displayName) ||
        parsed.displayName === "Golden Fixture Native";

      const isFixtureDate = isDummyBirthDate(parsed.birthDate);

      if (isNameMissingOrDummy || isFixtureDate) {
        parsed.displayName = "";
        parsed.birthDate = "";
        parsed.birthPlace = "";
        parsed.isProfileComplete = false;
        try {
          localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(parsed));
        } catch {}
      }

      return { ...DEFAULT_PROFILE, ...parsed };
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  // Merge: sessionProfile (from DB sync) takes priority over localProfile
  const userProfile: UserProfile = useMemo(() => {
    const merged = {
      ...localProfile,
      ...(sessionProfile && sessionProfile.birthDate ? sessionProfile : {}),
    };

    const isNameMissingOrDummy =
      !merged.displayName ||
      !merged.displayName.trim() ||
      isDummyDisplayName(merged.displayName) ||
      merged.displayName === "Golden Fixture Native";

    const isFixtureDate = isDummyBirthDate(merged.birthDate);

    if (isNameMissingOrDummy || isFixtureDate) {
      merged.displayName = "";
      merged.birthDate = "";
      merged.birthPlace = "";
      merged.isProfileComplete = false;
    }

    return merged;
  }, [localProfile, sessionProfile]);

  const isUserAuthenticated = isClerkConfigured
    ? (clerkIsSignedIn || Boolean(clerkUserId))
    : true;

  const requireAuth = (callback: () => void) => {
    if (isClerkConfigured && !isUserAuthenticated) {
      triggerAuthSignIn();
      return;
    }
    callback();
  };

  const PROTECTED_PAGES: PageRoute["page"][] = ["kundli", "kundli-matching", "love-problem", "profile", "wallet"];
  const isSpecialPortal = currentRoute.page === "admin" || currentRoute.page === "astrologer-portal";

  const handleNavigate = (route: PageRoute) => {
    if (PROTECTED_PAGES.includes(route.page)) {
      requireAuth(() => {
        const chartPages = ["kundli", "archetype", "life-timeline", "remedies"];
        if (chartPages.includes(route.page) && !isProfileFullySet(userProfile)) {
          setIsOnboardingOpen(true);
        }
        setCurrentRoute(route);
        navigateTo(route);
      });
      return;
    }

    const chartPages = ["archetype", "life-timeline", "remedies"];
    if (chartPages.includes(route.page) && !isProfileFullySet(userProfile)) {
      setIsOnboardingOpen(true);
    }
    setCurrentRoute(route);
    navigateTo(route);
  };

  // Clerk syncer callback — uses the hook to sync
  const handleClerkUserLoaded = (userId: string, fullName: string) => {
    syncWithClerk(userId, fullName);
  };

  // Consult filtering state
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug | "all">(() => {
    if (currentRoute.page === "consult" && currentRoute.category) {
      return currentRoute.category as CategorySlug;
    }
    return "all";
  });
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals & Active Session state
  const [inspectedCounsellor, setInspectedCounsellor] = useState<Counsellor | null>(null);
  const [activeChatCounsellor, setActiveChatCounsellor] = useState<Counsellor | null>(null);
  const [activeCallCounsellor, setActiveCallCounsellor] = useState<Counsellor | null>(null);
  const [pendingSession, setPendingSession] = useState<{ type: "chat" | "call"; counsellor: Counsellor } | null>(null);
  const [isWalletOpen, setIsWalletOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isOrchestratorOpen, setIsOrchestratorOpen] = useState(false);
  const [activeTrace, setActiveTrace] = useState<OrchestratorTrace | null>(null);
  const [kundli, setKundli] = useState<KundliData | null>(null);
  const [creditProfile, setCreditProfile] = useState(AICreditManager.getProfile);

  // Classified Astrologer Catalog State (Real vs AI)
  const [counsellorCatalog, setCounsellorCatalog] = useState<Counsellor[]>(SEED_COUNSELLORS);
  const [consultTypeTab, setConsultTypeTab] = useState<"all" | "real" | "ai">("all");
  const [realAstroRechargePrompt, setRealAstroRechargePrompt] = useState<Counsellor | null>(null);

  // Fetch dynamic counsellors list (combines seeded AI with real onboarded astrologers)
  useEffect(() => {
    const fetchCounsellors = async () => {
      try {
        const res = await fetch("/api/counsellors");
        const data = await res.json();
        if (data?.counsellors && data.counsellors.length > 0) {
          setCounsellorCatalog(data.counsellors);
        }
      } catch (e) {
        console.error("Failed to fetch dynamic counsellors catalog", e);
      }
    };
    fetchCounsellors();
  }, []);

  const handleStartChat = (c: Counsellor) => {
    requireAuth(() => {
      if (!isProfileFullySet(userProfile)) {
        setPendingSession({ type: "chat", counsellor: c });
        setIsOnboardingOpen(true);
        return;
      }
      // Mandatory Paid Balance Check for Real Human Astrologers (only if pricePerMin > 0)
      if (!c.isAI && c.pricePerMin > 0 && paidCredits < 5) {
        setRealAstroRechargePrompt(c);
        return;
      }
      setActiveChatCounsellor(c);
    });
  };

  const handleStartCall = (c: Counsellor) => {
    if (!c.isAI && c.phone) {
      window.location.href = `tel:${c.phone.replace(/\s+/g, "")}`;
      return;
    }
    requireAuth(() => {
      if (!isProfileFullySet(userProfile)) {
        setPendingSession({ type: "call", counsellor: c });
        setIsOnboardingOpen(true);
        return;
      }
      // Mandatory Paid Balance Check for Real Human Astrologers (only if pricePerMin > 0)
      if (!c.isAI && c.pricePerMin > 0 && paidCredits < c.pricePerMin) {
        setRealAstroRechargePrompt(c);
        return;
      }
      setActiveCallCounsellor(c);
    });
  };

  // Auto-prompt onboarding modal if user is on a chart page and profile is not fully set
  useEffect(() => {
    const chartPages = ["kundli", "archetype", "life-timeline", "remedies"];
    if (chartPages.includes(currentRoute.page) && !isProfileFullySet(userProfile)) {
      setIsOnboardingOpen(true);
    }
  }, [currentRoute.page, userProfile]);

  // Resume pending chat/call after onboarding completes
  useEffect(() => {
    if (isProfileFullySet(userProfile) && pendingSession) {
      const { type, counsellor } = pendingSession;
      setPendingSession(null);
      if (type === "chat") {
        setActiveChatCounsellor(counsellor);
      } else if (type === "call") {
        setActiveCallCounsellor(counsellor);
      }
    }
  }, [userProfile, pendingSession]);

  // Sync Kundli data with birth chart profile
  useEffect(() => {
    async function loadKundli() {
      if (!userProfile.birthDate) return;
      try {
        const res = await fetch("/api/kundli", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: userProfile.displayName || "Seeker",
            dob: userProfile.birthDate,
            tob: userProfile.birthTime || "12:00 PM",
            pob: userProfile.birthPlace || "India",
          }),
        });
        const data = await res.json();
        setKundli(data);
      } catch (err) {
        console.error("Kundli fetch error:", err);
      }
    }
    loadKundli();
  }, [userProfile.birthDate, userProfile.birthTime, userProfile.birthPlace, userProfile.displayName]);

  // Profile persistence — handled by useUserSession hook, but we still sync localProfile
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(localProfile));
    } catch (e) {
      console.error(e);
    }
  }, [localProfile]);

  // Wallet operations
  const handleRecharge = (amount: number, bonus: number, isTrial: boolean = false) => {
    if (isTrial) {
      setActiveTrial({ isActive: true, expiresAt: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString() });
    } else {
      setPaidCredits((prev) => prev + amount + bonus);
    }
    // Force a fresh sync from DB after recharge so balance is confirmed
    setTimeout(() => forceSync(), 1500);
  };

  const handleDeductChat = (cost: number = 25): boolean => {
    if (cost <= 0) {
      return true;
    }

    if (activeTrial.isActive && activeTrial.expiresAt) {
      if (new Date() < new Date(activeTrial.expiresAt)) {
        return true; // Use trial, don't deduct credits
      } else {
        setActiveTrial({ isActive: false, expiresAt: null }); // Expired
      }
    }
    
    // Prioritize consuming free promotional credits first, preserving real money (paidCredits)
    if (freeCredits >= cost) {
      setFreeCredits((prev) => Math.max(0, prev - cost));
      return true;
    }
    if (paidCredits >= cost) {
      setPaidCredits((prev) => Math.max(0, prev - cost));
      return true;
    }
    return false;
  };

  const handleDeductCall = (costPerMin: number): boolean => {
    if (paidCredits >= costPerMin) {
      setPaidCredits((prev) => Math.max(0, prev - costPerMin));
      return true;
    }
    return false;
  };

  // Filter counsellors for Consult catalog
  const filteredCounsellors = useMemo(() => {
    return counsellorCatalog.filter((c) => {
      // Type classification filter (Real vs AI)
      if (consultTypeTab === "real" && c.isAI) return false;
      if (consultTypeTab === "ai" && !c.isAI) return false;

      // Category filter
      if (selectedCategory !== "all" && !c.categories.includes(selectedCategory)) {
        return false;
      }
      // Mode filter
      if (filterMode === "celebrity" && !c.isCelebrity) {
        return false;
      }
      if (filterMode === "new" && !c.isNew) {
        return false;
      }
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = c.name.toLowerCase().includes(q);
        const matchesSpecialty = c.specialties.some((s) => s.toLowerCase().includes(q));
        const matchesLang = c.languages.some((l) => l.toLowerCase().includes(q));
        const matchesHometown = (c.hometown || "").toLowerCase().includes(q);
        if (!matchesName && !matchesSpecialty && !matchesLang && !matchesHometown) {
          return false;
        }
      }
      return true;
    });
  }, [counsellorCatalog, consultTypeTab, selectedCategory, filterMode, searchQuery]);

  // Active Live Voice Call View
  if (activeCallCounsellor) {
    if (!isProfileFullySet(userProfile)) {
      setActiveCallCounsellor(null);
      setIsOnboardingOpen(true);
    } else {
      return (
        <VoiceCallClient
          counsellor={activeCallCounsellor}
          userProfile={userProfile}
          paidCredits={paidCredits}
          onEndCall={() => setActiveCallCounsellor(null)}
          onDeductBalance={handleDeductCall}
          onOpenWallet={() => setIsWalletOpen(true)}
          onSwitchToChat={() => {
            const c = activeCallCounsellor;
            setActiveCallCounsellor(null);
            handleStartChat(c);
          }}
        />
      );
    }
  }

  // Active Live Astrologer Chat View
  if (activeChatCounsellor) {
    if (!isProfileFullySet(userProfile)) {
      setActiveChatCounsellor(null);
      setIsOnboardingOpen(true);
    } else {
      return (
        <div className="h-[100dvh] flex flex-col bg-void">
          <AiChatClient
            counsellor={activeChatCounsellor}
            userProfile={userProfile}
            kundli={kundli}
            freeCredits={freeCredits}
            paidCredits={paidCredits}
            onBack={() => setActiveChatCounsellor(null)}
            onStartCall={(c) => {
              setActiveChatCounsellor(null);
              handleStartCall(c);
            }}
            onDeductChat={handleDeductChat}
            onOpenWallet={() => setIsWalletOpen(true)}
            onOpenOrchestrator={(trace) => {
              if (trace) setActiveTrace(trace);
              setIsOrchestratorOpen(true);
            }}
            onOpenOnboarding={() => setIsOnboardingOpen(true)}
            onSwitchCounsellor={(c) => setActiveChatCounsellor(c)}
          />
          {isWalletOpen && (
            <WalletModal
              freeCredits={freeCredits}
              paidCredits={paidCredits}
              claimStreak={claimStreak}
              userProfile={userProfile}
              onClose={() => setIsWalletOpen(false)}
              onRecharge={(amount, bonus, isTrial) => handleRecharge(amount, bonus, isTrial)}
            />
          )}
          <OrchestratorHUD
            isOpen={isOrchestratorOpen}
            onClose={() => setIsOrchestratorOpen(false)}
            activeTrace={activeTrace}
            userProfile={userProfile}
            kundli={kundli}
          />
        </div>
      );
    }
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#FAF7F2] text-[#1A1024] relative overflow-x-hidden w-full max-w-full">
      {isClerkConfigured && (
        <ClerkDataSyncer
          onUserLoaded={handleClerkUserLoaded}
          onAuthStateChange={setClerkIsSignedIn}
        />
      )}
      <StarCanvas />
      {!isSpecialPortal && <PWAInstallPrompt />}

      {/* Hidden Sign-in button for imperative auth triggers */}
      {isClerkConfigured && (
        <div className="hidden">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button id="hidden-sign-in-btn">Sign In</button>
            </SignInButton>
          </Show>
        </div>
      )}

      {/* Top Header Navbar */}
      {!isSpecialPortal && (
        <Navbar
          currentRoute={currentRoute}
          onNavigate={handleNavigate}
          freeCredits={freeCredits}
          paidCredits={paidCredits}
          userProfile={userProfile}
          onOpenWallet={() => requireAuth(() => setIsWalletOpen(true))}
          onOpenProfile={() => requireAuth(() => handleNavigate({ page: "profile" }))}
          onOpenOrchestrator={() => setIsOrchestratorOpen(true)}
          onOpenOnboarding={() => requireAuth(() => setIsOnboardingOpen(true))}
          aiCredits={creditProfile.creditsRemaining}
          isClerkConfigured={isClerkConfigured}
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1 pb-20 md:pb-0 relative z-10">
        {/* 1. LANDING PAGE */}
        {currentRoute.page === "landing" && (
          <LandingPage
            onNavigate={handleNavigate}
            onStartChat={handleStartChat}
            onStartCall={handleStartCall}
            userProfile={userProfile}
            onOpenOnboarding={() => setIsOnboardingOpen(true)}
          />
        )}

        {/* 2. HOME DASHBOARD PAGE (/home) */}
        {currentRoute.page === "home" && (
          <HomePage
            onNavigate={handleNavigate}
            userProfile={userProfile}
            onOpenOnboarding={() => setIsOnboardingOpen(true)}
          />
        )}

        {/* 3. ASTRO ARCHETYPE PAGE (/archetype) */}
        {currentRoute.page === "archetype" && (
          <ArchetypePage userProfile={userProfile} onNavigate={handleNavigate} />
        )}

        {/* 4. LIFE TIMELINE PAGE (/life-timeline) */}
        {currentRoute.page === "life-timeline" && (
          <LifeTimelinePage userProfile={userProfile} onNavigate={handleNavigate} />
        )}

        {/* 5. REMEDIES PAGE (/remedies) */}
        {currentRoute.page === "remedies" && (
          <RemediesPage userProfile={userProfile} onNavigate={handleNavigate} />
        )}

        {/* 2. DEDICATED ASTROLOGER PROFILE PAGE (/astrologer/:slug) */}
        {currentRoute.page === "astrologer-detail" && (
          <AstrologerProfilePage
            slug={currentRoute.slug}
            onNavigate={handleNavigate}
            onStartChat={handleStartChat}
            onStartCall={handleStartCall}
            userProfile={userProfile}
          />
        )}

        {/* 3. KUNDLI MATCHING (GUN MILAN 36 GUNAS) */}
        {currentRoute.page === "kundli-matching" && (
          isClerkConfigured ? (
            <>
              <Show when="signed-in">
                <KundliMatchingPage
                  onNavigate={handleNavigate}
                  userProfile={userProfile}
                  freeCredits={freeCredits}
                  paidCredits={paidCredits}
                  onDeductCredits={(amount) => {
                    if (freeCredits >= amount) {
                      setFreeCredits((prev) => Math.max(0, prev - amount));
                      return true;
                    } else if (paidCredits >= amount) {
                      setPaidCredits((prev) => Math.max(0, prev - amount));
                      return true;
                    }
                    return false;
                  }}
                  onOpenWallet={() => requireAuth(() => setIsWalletOpen(true))}
                />
              </Show>
              <Show when="signed-out">
                <KundliAuthGatekeeper
                  type="matching"
                  onNavigate={handleNavigate}
                  onSignIn={triggerAuthSignIn}
                />
              </Show>
            </>
          ) : (
            <KundliMatchingPage
              onNavigate={handleNavigate}
              userProfile={userProfile}
              freeCredits={freeCredits}
              paidCredits={paidCredits}
              onDeductCredits={(amount) => {
                if (freeCredits >= amount) {
                  setFreeCredits((prev) => Math.max(0, prev - amount));
                  return true;
                } else if (paidCredits >= amount) {
                  setPaidCredits((prev) => Math.max(0, prev - amount));
                  return true;
                }
                return false;
              }}
              onOpenWallet={() => requireAuth(() => setIsWalletOpen(true))}
            />
          )
        )}

        {/* 3B. LOVE PROBLEMS & RELATIONSHIP FACT-CHECK (/love-problem) */}
        {currentRoute.page === "love-problem" && (
          isClerkConfigured ? (
            <>
              <Show when="signed-in">
                <LoveProblemPage
                  onNavigate={handleNavigate}
                  userProfile={userProfile}
                  freeCredits={freeCredits}
                  paidCredits={paidCredits}
                  onDeductCredits={(amount) => {
                    if (freeCredits >= amount) {
                      setFreeCredits((prev) => Math.max(0, prev - amount));
                      return true;
                    } else if (paidCredits >= amount) {
                      setPaidCredits((prev) => Math.max(0, prev - amount));
                      return true;
                    }
                    return false;
                  }}
                  onOpenWallet={() => requireAuth(() => setIsWalletOpen(true))}
                />
              </Show>
              <Show when="signed-out">
                <KundliAuthGatekeeper
                  type="love-problem"
                  onNavigate={handleNavigate}
                  onSignIn={triggerAuthSignIn}
                />
              </Show>
            </>
          ) : (
            <LoveProblemPage
              onNavigate={handleNavigate}
              userProfile={userProfile}
              freeCredits={freeCredits}
              paidCredits={paidCredits}
              onDeductCredits={(amount) => {
                if (freeCredits >= amount) {
                  setFreeCredits((prev) => Math.max(0, prev - amount));
                  return true;
                } else if (paidCredits >= amount) {
                  setPaidCredits((prev) => Math.max(0, prev - amount));
                  return true;
                }
                return false;
              }}
              onOpenWallet={() => requireAuth(() => setIsWalletOpen(true))}
            />
          )
        )}

        {/* 3C. ADMIN CONTROL CENTER (/admin) */}
        {currentRoute.page === "admin" && (
          <AdminPage
            onNavigate={handleNavigate}
            initialTab={currentRoute.tab}
          />
        )}

        {/* 3D. ASTROLOGER PARTNER PORTAL (/astrologer/portal) */}
        {currentRoute.page === "astrologer-portal" && (
          <AstrologerPortalPage
            onNavigate={handleNavigate}
          />
        )}

        {/* 4. USER PROFILE & SAVED KUNDLIS */}
        {currentRoute.page === "profile" && (
          isClerkConfigured ? (
            <>
              <Show when="signed-in">
                <UserProfilePage
                  initialTab={currentRoute.tab}
                  userProfile={userProfile}
                  freeCredits={freeCredits}
                  paidCredits={paidCredits}
                  onUpdateProfile={(up) => { setLocalProfile(up); updateProfile(up); }}
                  onOpenWallet={() => requireAuth(() => setIsWalletOpen(true))}
                  onNavigate={handleNavigate}
                  onStartChat={(c) => handleStartChat(c)}
                />
              </Show>
              <Show when="signed-out">
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 bg-[#0b101d] border border-white/10 rounded-2xl">
                  <div className="w-16 h-16 bg-amber-500/15 rounded-full flex items-center justify-center mb-4 border border-amber-500/30">
                    <ShieldCheck size={32} className="text-amber-400" />
                  </div>
                  <h2 className="text-2xl font-display font-bold text-slate-100 mb-2">Secure Access</h2>
                  <p className="text-slate-300 mb-6 max-w-md">Please sign in to view your profile, saved Kundlis, and manage your wallet.</p>
                  <button onClick={() => triggerAuthSignIn()} className="btn-saffron px-8 py-2.5 shadow-md">
                    Sign In
                  </button>
                </div>
              </Show>
            </>
          ) : (
            <UserProfilePage
              initialTab={currentRoute.tab}
              userProfile={userProfile}
              freeCredits={freeCredits}
              paidCredits={paidCredits}
              onUpdateProfile={(up) => { setLocalProfile(up); updateProfile(up); }}
              onOpenWallet={() => requireAuth(() => setIsWalletOpen(true))}
              onNavigate={handleNavigate}
              onStartChat={(c) => handleStartChat(c)}
            />
          )
        )}

        {/* 5. SEO ARTICLE KNOWLEDGE HUB (/blogs or /blog/:slug) */}
        {currentRoute.page === "blogs" && (
          <SEOArticleHubPage slug={currentRoute.slug} onNavigate={handleNavigate} />
        )}

        {/* 5.5 CANONICAL SHASTRIC SCRIPTURES (/shastra or /shastra/:slug) */}
        {currentRoute.page === "shastra" && (
          <div className="max-w-4xl mx-auto p-4 sm:p-6 text-center">
            <ShastraModal
              isOpen={true}
              onClose={() => handleNavigate({ page: "landing" })}
              scriptureSlug={currentRoute.slug}
            />
          </div>
        )}

        {/* 6. CONSULT DIRECTORY CATALOG (/consult) */}
        {currentRoute.page === "consult" && (
          <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
            {/* Welcome Banner */}
            <div className="p-5 rounded-2xl bg-[#0b101d] border border-amber-500/30 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-slate-100">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
                  <Sparkles size={24} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                      {t("Welcome Bonus Active", "स्वागत बोनस सक्रिय")}
                    </span>
                    <span className="h-1 w-1 rounded-full bg-amber-500/50" />
                    <span className="text-xs text-slate-400">{t("150 Free Starter Credits", "150 मुफ़्त स्टार्टर क्रेडिट्स")}</span>
                  </div>
                  <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-100 mt-0.5">
                    {t("Consult India’s Best Astrologers in Real-Time", "भारत के सर्वश्रेष्ठ ज्योतिषियों से तुरंत परामर्श लें")}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1">
                    {t("Vedic Jyotish, Prashna Kundli, Tarot & Vastu guidance with live voice calls & chat.", "वैदिक ज्योतिष, प्रश्न कुंडली, टैरो व वास्तु मार्गदर्शन — लाइव ऑडियो कॉल और चैट द्वारा।")}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">

                <button
                  id="banner-btn-kundli"
                  type="button"
                  onClick={() => handleNavigate({ page: "kundli" })}
                  className="btn-outline text-xs px-3.5 py-1.5"
                >
                  {t("View My Kundli", "मेरी कुंडली देखें")}
                </button>
                <button
                  id="banner-btn-recharge"
                  type="button"
                  onClick={() => requireAuth(() => setIsWalletOpen(true))}
                  className="btn-saffron text-xs px-4 py-1.5"
                >
                  {t("Add Money", "वॉलेट रिचार्ज")}
                </button>
              </div>
            </div>

            {/* Classification Tabs: Real Human Astrologers vs 24x7 AI */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2 overflow-x-auto text-xs pb-1">
                {[
                  {
                    id: "all",
                    label: t("All Astrologers", "सभी ज्योतिषी"),
                    count: counsellorCatalog.length,
                    icon: Sparkles,
                  },
                  {
                    id: "real",
                    label: t("Verified Real Astrologers", "प्रमाणित असली ज्योतिषी"),
                    count: counsellorCatalog.filter((c) => !c.isAI).length,
                    icon: ShieldCheck,
                    badge: t("Recharge Mandatory", "रिचार्ज आवश्यक"),
                  },
                  {
                    id: "ai",
                    label: t("24x7 Vedic AI", "24x7 वैदिक एआई"),
                    count: counsellorCatalog.filter((c) => c.isAI).length,
                    icon: MessageCircle,
                    badge: t("Free Credits OK", "मुफ़्त क्रेडिट्स मान्य"),
                  },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = consultTypeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setConsultTypeTab(tab.id as any)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                        isActive
                          ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                          : "bg-[#0b101d] text-slate-300 border border-white/10 hover:border-amber-500/40"
                      }`}
                    >
                      <Icon size={14} />
                      <span>{tab.label}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                          isActive
                            ? "bg-slate-950/20 text-slate-950"
                            : "bg-white/10 text-slate-400"
                        }`}
                      >
                        {tab.count}
                      </span>
                      {tab.badge && (
                        <span
                          className={`text-[9px] px-1.5 py-0.2 rounded-md font-bold uppercase hidden sm:inline ${
                            isActive
                              ? "bg-slate-950 text-amber-300"
                              : tab.id === "real"
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          }`}
                        >
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-64 shrink-0">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("Search astrologer, city, topic...", "ज्योतिषी, शहर, समस्या खोजें...")}
                  className="w-full pl-3.5 pr-8 py-2 rounded-xl bg-[#0b101d] border border-white/10 text-white placeholder-slate-500 text-xs outline-none focus:border-amber-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white text-xs"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Category Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto text-xs pb-1">
              {[
                { id: "all", label: t("All Topics", "सभी विषय") },
                { id: "love", label: t("Love & Marriage", "प्रेम व विवाह") },
                { id: "career", label: t("Career & Business", "करियर व व्यापार") },
                { id: "kundli", label: t("Kundli Dosh", "कुंडली दोष") },
                { id: "wealth", label: t("Wealth & Finance", "धन व समृद्धि") },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    selectedCategory === cat.id
                      ? "bg-white/15 text-white font-bold border border-white/30"
                      : "bg-[#0b101d] text-slate-400 hover:text-slate-200 border border-transparent"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Catalog Grid */}
            {filteredCounsellors.length === 0 ? (
              consultTypeTab === "real" ? (
                <div className="p-10 sm:p-14 text-center bg-[#0b101d] border border-amber-500/20 rounded-3xl text-slate-300 space-y-4 max-w-xl mx-auto shadow-xl">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto">
                    <ShieldCheck size={28} />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-white text-lg sm:text-xl">
                      {t("Real Astrologers are Onboarding", "असली ज्योतिषी ऑनबोर्ड हो रहे हैं")}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                      {t(
                        "Verified human Vedic scholars and certified astrologers are joining the platform. Meanwhile, our 24x7 Vedic AI is ready to answer your questions instantly.",
                        "प्रमाणित वैदिक ज्योतिषी एवं विद्वान पोर्टल पर ऑनबोर्ड हो रहे हैं। इस बीच आप 24x7 वैदिक एआई से तुरंत सटीक परामर्श ले सकते हैं।"
                      )}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => handleNavigate({ page: "astrologer-portal" })}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer"
                    >
                      {t("Join as Astrologer Partner →", "ज्योतिषी के रूप में जुड़ें →")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConsultTypeTab("ai")}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-white/10 transition-all cursor-pointer"
                    >
                      {t("Chat with 24x7 AI Guru", "24x7 वैदिक एआई से बात करें")}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-12 text-center bg-[#0b101d] border border-white/10 rounded-2xl text-slate-400 space-y-2">
                  <Sparkles size={28} className="mx-auto text-amber-400/60" />
                  <p className="font-bold text-white text-sm">{t("No astrologers found matching your filters", "आपके फिल्टर से मेल खाता कोई ज्योतिषी नहीं मिला")}</p>
                  <p className="text-xs">{t("Try selecting a different topic or clear your search query.", "कृपया कोई अन्य विषय चुनें या सर्च क्वेरी हटाएं।")}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setConsultTypeTab("all");
                      setSelectedCategory("all");
                      setSearchQuery("");
                    }}
                    className="mt-2 text-xs text-amber-400 hover:underline"
                  >
                    {t("Reset all filters", "सभी फिल्टर रीसेट करें")}
                  </button>
                </div>
              )
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCounsellors.map((counsellor, idx) => (
                  <CounsellorCard
                    key={counsellor.slug}
                    c={counsellor}
                    index={idx}
                    onSelect={(c) => setInspectedCounsellor(c)}
                    onStartChat={handleStartChat}
                    onStartCall={handleStartCall}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* 7. JANAM KUNDLI VIEWER (/kundli) */}
        {currentRoute.page === "kundli" && (
          isClerkConfigured ? (
            <>
              <Show when="signed-in">
                <KundliViewer
                  userProfile={userProfile}
                  onEditProfile={() => setIsOnboardingOpen(true)}
                  onSaveProfile={(updated) => {
                    setLocalProfile(updated);
                    updateProfile(updated);
                  }}
                  onConsultChart={() => handleNavigate({ page: "consult" })}
                />
              </Show>
              <Show when="signed-out">
                <KundliAuthGatekeeper
                  type="kundli"
                  onNavigate={handleNavigate}
                  onSignIn={triggerAuthSignIn}
                />
              </Show>
            </>
          ) : (
            <KundliViewer
              userProfile={userProfile}
              onEditProfile={() => setIsOnboardingOpen(true)}
              onSaveProfile={(updated) => {
                setLocalProfile(updated);
                updateProfile(updated);
              }}
              onConsultChart={() => handleNavigate({ page: "consult" })}
            />
          )
        )}

        {/* 8. HOROSCOPE & PANCHANG (/horoscope) */}
        {currentRoute.page === "horoscope" && (
          <HoroscopePanchang initialTab={currentRoute.initialTab || "panchang"} />
        )}

        {/* 8.5. HINDU VRAT & FESTIVALS CALENDAR (/vrat-tyohar, /festivals) */}
        {currentRoute.page === "festivals" && (
          <FestivalCalendar
            onNavigate={handleNavigate}
            initialMonth={currentRoute.month}
          />
        )}

        {/* 9. TAROT CARD READING (/tarot) */}
        {currentRoute.page === "tarot" && (
          <TarotReader
            userProfile={userProfile}
            credits={freeCredits + paidCredits}
            onOpenWallet={() => requireAuth(() => setIsWalletOpen(true))}
            onDeductCredits={(amount, _reason) => {
              if (freeCredits >= amount) {
                setFreeCredits((c) => c - amount);
                return true;
              }
              if (paidCredits >= amount) {
                setPaidCredits((c) => c - amount);
                return true;
              }
              return false;
            }}
          />
        )}

        {/* 10. WALLET / LEDGER (/wallet) */}
        {currentRoute.page === "wallet" && (
          <UserProfilePage
            initialTab="ledger"
            userProfile={userProfile}
            freeCredits={freeCredits}
            paidCredits={paidCredits}
            onUpdateProfile={updateProfile}
            onOpenWallet={() => requireAuth(() => setIsWalletOpen(true))}
            onNavigate={handleNavigate}
          />
        )}

        {/* 11. SUPPORT & HELP (/support) */}
        {currentRoute.page === "support" && (
          <LandingPage
            onNavigate={handleNavigate}
            onStartChat={handleStartChat}
            onStartCall={handleStartCall}
            userProfile={userProfile}
            onOpenOnboarding={() => setIsOnboardingOpen(true)}
          />
        )}

        {/* Legal Pages */}
        {currentRoute.page === "privacy" && <PrivacyPolicy onNavigate={handleNavigate} />}
        {currentRoute.page === "terms" && <TermsOfService onNavigate={handleNavigate} />}
        {currentRoute.page === "refunds" && <RefundPolicy onNavigate={handleNavigate} />}
      </main>

      {/* Global Enterprise Footer */}
      {!isSpecialPortal && <Footer onNavigate={handleNavigate} />}

      {/* Floating First Recharge Offer Bar (High-Converting Conversion Hook) */}
      {!isSpecialPortal && paidCredits < 25 && !activeChatCounsellor && !activeCallCounsellor && (
        <div className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] lg:bottom-4 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-lg p-2 px-3.5 rounded-full card-paper bg-white/95 border border-amber-500/40 backdrop-blur-md shadow-xl flex items-center justify-between gap-2.5 animate-in slide-in-from-bottom duration-300">
          <div className="flex items-center gap-2 truncate">
            <span className="w-5 h-5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 flex items-center justify-center shrink-0">
              <Sparkles size={11} strokeWidth={2.5} />
            </span>
            <div className="text-[11px] truncate">
              <strong className="text-[#3B0759] font-bold hidden xs:inline sm:inline">{t("First Recharge Offer: ", "शुभ शुरुआत ऑफर: ")}</strong>
              <span className="text-[#5A5266] font-medium">{t("Recharge ₹50, Get ₹75 (+50% Extra)", "₹50 का रिचार्ज करें, ₹75 पाएं (+50% अतिरिक्त)")}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => requireAuth(() => setIsWalletOpen(true))}
            className="shrink-0 min-h-[44px] px-4 py-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-xs shadow-sm cursor-pointer transition-all active:scale-95 notranslate"
          >
            {t("Recharge", "रिचार्ज")}
          </button>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      {!isSpecialPortal && (
        <BottomNav 
          currentRoute={currentRoute} 
          onNavigate={handleNavigate} 
          isClerkConfigured={isClerkConfigured} 
        />
      )}

      {/* Astrologer Profile Modal */}
      {inspectedCounsellor && (
        <CounsellorModal
          counsellor={inspectedCounsellor}
          onClose={() => setInspectedCounsellor(null)}
          onStartChat={(c) => {
            setInspectedCounsellor(null);
            handleStartChat(c);
          }}
          onStartCall={(c) => {
            setInspectedCounsellor(null);
            handleStartCall(c);
          }}
        />
      )}

      {/* Wallet Modal */}
      {isWalletOpen && (
        <WalletModal
          freeCredits={freeCredits}
          paidCredits={paidCredits}
          claimStreak={claimStreak}
          userProfile={userProfile}
          onClose={() => setIsWalletOpen(false)}
          onRecharge={(amount, bonus, isTrial) => handleRecharge(amount, bonus, isTrial)}
        />
      )}

      {/* Mandatory Recharge Modal for Real Human Astrologer Consultation */}
      {realAstroRechargePrompt && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-[#0e1428] border border-amber-500/40 rounded-3xl p-6 sm:p-7 max-w-md w-full space-y-5 shadow-2xl text-slate-100">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">Paid Recharge Mandatory</h3>
                  <span className="text-[11px] text-amber-400">Verified Human Astrologer</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRealAstroRechargePrompt(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2 text-xs">
              <div className="flex items-center gap-3">
                <img
                  src={realAstroRechargePrompt.portrait}
                  alt={realAstroRechargePrompt.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-amber-400"
                />
                <div>
                  <div className="font-bold text-white text-sm">{realAstroRechargePrompt.name}</div>
                  <div className="text-slate-400 text-[11px]">Fee: ₹{realAstroRechargePrompt.pricePerMin}/min</div>
                </div>
              </div>
              <p className="text-slate-300 leading-relaxed pt-2 border-t border-amber-500/20">
                You are connecting with a <strong>Certified Vedic Master</strong> for personal 1-on-1 consultation. Real human astrologers require paid wallet balance.
              </p>
              <p className="text-amber-300/90 text-[11px]">
                💡 Your <strong>150 Free Starter Credits</strong> can be used anytime with our 24x7 Vedic AI Astrologers.
              </p>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setRealAstroRechargePrompt(null);
                  setIsWalletOpen(true);
                }}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Sparkles size={16} />
                <span>Add Money / Recharge Wallet (from ₹50)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const aiAstro = counsellorCatalog.find((c) => c.isAI) || SEED_COUNSELLORS[0];
                  setRealAstroRechargePrompt(null);
                  setActiveChatCounsellor(aiAstro);
                }}
                className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Consult 24x7 AI Astrologer (Use Free Credits)</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Onboarding / Edit Birth Chart Modal */}
      {isOnboardingOpen && (
        <OnboardingModal
          initialProfile={userProfile}
          onClose={() => {
            setIsOnboardingOpen(false);
            setPendingSession(null);
            try {
              sessionStorage.setItem("nakshvya_onboarding_dismissed", "true");
            } catch {}
          }}
          onSave={(updated) => {
            setLocalProfile(updated);
            updateProfile(updated);
            try {
              sessionStorage.removeItem("nakshvya_onboarding_dismissed");
            } catch {}
          }}
        />
      )}

      {/* AI Orchestrator & Evidence Architecture HUD */}
      <OrchestratorHUD
        isOpen={isOrchestratorOpen}
        onClose={() => setIsOrchestratorOpen(false)}
        activeTrace={activeTrace}
        userProfile={userProfile}
        kundli={kundli}
      />
    </div>
  );
}
