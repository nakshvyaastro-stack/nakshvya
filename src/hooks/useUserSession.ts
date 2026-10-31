/**
 * useUserSession - Manages user session state with proper caching
 *
 * Priority order:
 * 1. Clerk auth → POST /api/user/sync (creates user if new, fetches if existing)
 * 2. localStorage cache (survives page refresh without extra API calls)
 * 3. DB fallback defaults
 */

import { useState, useEffect, useCallback, useRef } from "react";
import type { UserProfile } from "../types";
import { SESSION_STALE_MS, INITIAL_FREE_CREDITS } from "../lib/constants";
import { useAuth } from "@clerk/nextjs";
import { UserService } from "../services/user.service";

// ─── localStorage keys ────────────────────────────────────────────────────────
const LS_SESSION_KEY = "ag_session_v2";      // { userId, freeCredits, paidCredits, claimStreak, activeTrial, profile }
const LS_PROFILE_KEY = "astroguru_user_profile";  // legacy key (still used by profile editor)

// ─── Types ────────────────────────────────────────────────────────────────────
interface SessionData {
  userId: string | null;
  displayName: string;
  freeCredits: number;
  paidCredits: number;
  claimStreak: number;
  activeTrial: { isActive: boolean; expiresAt: string | null };
  profile: Partial<UserProfile>;
  lastSynced: number; // epoch ms
}

const DEFAULT_SESSION: SessionData = {
  userId: null,
  displayName: "",
  freeCredits: INITIAL_FREE_CREDITS,
  paidCredits: 0,
  claimStreak: 0,
  activeTrial: { isActive: false, expiresAt: null },
  profile: {},
  lastSynced: 0,
};

import { isDummyBirthDate, isDummyDisplayName, isProfileFullySet } from "../lib/profileSanitizer";

// ─── Helpers ─────────────────────────────────────────────────────────────────
function loadSession(): SessionData {
  try {
    const raw = localStorage.getItem(LS_SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.profile) {
        const isNameBad =
          !parsed.profile.displayName ||
          !parsed.profile.displayName.trim() ||
          isDummyDisplayName(parsed.profile.displayName) ||
          parsed.profile.displayName === "Golden Fixture Native";
        const isDateBad =
          parsed.profile.birthDate === "2005-12-21" ||
          isDummyBirthDate(parsed.profile.birthDate);

        if (isNameBad || isDateBad) {
          parsed.profile.displayName = "";
          parsed.profile.birthDate = "";
          parsed.profile.birthPlace = "";
          parsed.profile.isProfileComplete = false;
        }
      }
      if (
        !parsed.displayName ||
        !parsed.displayName.trim() ||
        isDummyDisplayName(parsed.displayName) ||
        parsed.displayName === "Golden Fixture Native"
      ) {
        parsed.displayName = "";
      }
      return { ...DEFAULT_SESSION, ...parsed };
    }
  } catch {}
  return { ...DEFAULT_SESSION };
}

function saveSession(s: SessionData) {
  try {
    localStorage.setItem(LS_SESSION_KEY, JSON.stringify(s));
  } catch {}
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useUserSession() {
  const { getToken } = useAuth();
  const [session, setSessionState] = useState<SessionData>(loadSession);
  const [isSyncing, setIsSyncing] = useState(false);
  const syncingRef = useRef(false); // prevent duplicate concurrent syncs

  // Persist to localStorage on every change
  useEffect(() => {
    saveSession(session);
  }, [session]);

  /**
   * Called by ClerkDataSyncer on every Clerk user load.
   * Syncs with backend, caches result in localStorage.
   */
  const syncWithClerk = useCallback(async (userId: string, fullName: string) => {
    // Skip if same user & data is still fresh
    if (
      session.userId === userId &&
      Date.now() - session.lastSynced < SESSION_STALE_MS &&
      session.freeCredits !== undefined
    ) {
      return;
    }

    // Prevent duplicate concurrent syncs
    if (syncingRef.current) return;
    syncingRef.current = true;
    setIsSyncing(true);

    try {
      const data = await UserService.syncProfile({ userId, displayName: fullName }, getToken);
      const user = data.user;

      if (user) {
        const hasValidDob = !isDummyBirthDate(user.birthDate);
        const hasValidPlace = user.birthPlace && user.birthPlace !== "India" && user.birthPlace !== "New Delhi, India";

        // Resilience: If DB does not have valid DOB/Place yet, check local storage before clearing
        let fallbackDob = "";
        let fallbackPlace = "";
        let fallbackTime = "12:00";
        try {
          const legacy = JSON.parse(localStorage.getItem(LS_PROFILE_KEY) || "{}");
          if (!hasValidDob && legacy.birthDate && !isDummyBirthDate(legacy.birthDate)) {
            fallbackDob = legacy.birthDate;
          }
          if (!hasValidPlace && legacy.birthPlace && legacy.birthPlace !== "India") {
            fallbackPlace = legacy.birthPlace;
          }
          if (legacy.birthTime) fallbackTime = legacy.birthTime;
        } catch {}

        const finalDob = hasValidDob ? user.birthDate : fallbackDob;
        const finalPlace = hasValidPlace ? user.birthPlace : fallbackPlace;
        const finalTime = user.birthTime || fallbackTime;
        const isComplete = Boolean(user.isProfileComplete || (finalDob && finalPlace));

        // If local had valid data that DB was missing, automatically sync it back to DB
        if ((!hasValidDob && fallbackDob) || (!hasValidPlace && fallbackPlace)) {
          UserService.updateProfile({
            birthDate: finalDob,
            birthPlace: finalPlace,
            birthTime: finalTime,
          }, getToken).catch(() => {});
        }

        const cleanDisplayName = !isDummyDisplayName(user.displayName)
          ? user.displayName
          : !isDummyDisplayName(fullName)
          ? fullName
          : "";

        const updatedSession: SessionData = {
          userId,
          displayName: cleanDisplayName,
          freeCredits: user.freeCredits ?? 150,
          paidCredits: user.paidCredits ?? 0,
          claimStreak: user.claimStreak ?? 0,
          activeTrial: user.activeTrial ?? { isActive: false, expiresAt: null },
          profile: {
            id: userId,
            displayName: cleanDisplayName,
            birthDate: finalDob,
            birthTime: finalTime,
            birthTimeUnknown: user.birthTimeUnknown ?? false,
            birthPlace: finalPlace,
            gender: user.gender || "male",
            isProfileComplete: isComplete,
          },
          lastSynced: Date.now(),
        };
        setSessionState(updatedSession);

        // Also update legacy profile key so profile editor still works
        try {
          localStorage.setItem(LS_PROFILE_KEY, JSON.stringify(updatedSession.profile));
        } catch {}
      }
    } catch (err) {
      console.error("[useUserSession] Sync error:", err);
      // Don't wipe existing session on error — use cached data
    } finally {
      syncingRef.current = false;
      setIsSyncing(false);
    }
  }, [session.userId, session.lastSynced, session.freeCredits, getToken]);

  // ─── Credit mutators (optimistic updates → persist) ──────────────────────
  const setFreeCredits = useCallback((val: number | ((prev: number) => number)) => {
    setSessionState(prev => {
      const next = typeof val === "function" ? val(prev.freeCredits) : val;
      return { ...prev, freeCredits: Math.max(0, next) };
    });
  }, []);

  const setPaidCredits = useCallback((val: number | ((prev: number) => number)) => {
    setSessionState(prev => {
      const next = typeof val === "function" ? val(prev.paidCredits) : val;
      return { ...prev, paidCredits: Math.max(0, next) };
    });
  }, []);

  const setClaimStreak = useCallback((val: number) => {
    setSessionState(prev => ({ ...prev, claimStreak: val }));
  }, []);

  const setActiveTrial = useCallback((trial: { isActive: boolean; expiresAt: string | null }) => {
    setSessionState(prev => ({ ...prev, activeTrial: trial }));
  }, []);

  const updateProfile = useCallback(async (profile: Partial<UserProfile>) => {
    setSessionState(prev => ({
      ...prev,
      profile: { ...prev.profile, ...profile },
      displayName: profile.displayName || prev.displayName,
    }));
    // Also update legacy key
    try {
      const existing = JSON.parse(localStorage.getItem(LS_PROFILE_KEY) || "{}");
      localStorage.setItem(LS_PROFILE_KEY, JSON.stringify({ ...existing, ...profile }));
    } catch {}

    // Persist to MongoDB backend!
    try {
      await UserService.updateProfile(profile, getToken);
    } catch (err) {
      console.warn("[useUserSession] Background updateProfile persistence notice:", err);
    }
  }, [getToken]);

  /**
   * Force re-sync from DB (e.g. after recharge/wallet claim)
   */
  const forceSync = useCallback(async () => {
    if (!session.userId) return;
    setSessionState(prev => ({ ...prev, lastSynced: 0 })); // mark stale
    await syncWithClerk(session.userId, session.displayName);
  }, [session.userId, session.displayName, syncWithClerk]);

  return {
    // State
    userId: session.userId,
    freeCredits: session.freeCredits,
    paidCredits: session.paidCredits,
    claimStreak: session.claimStreak,
    activeTrial: session.activeTrial,
    profile: session.profile as UserProfile,
    isSyncing,

    // Mutators
    setFreeCredits,
    setPaidCredits,
    setClaimStreak,
    setActiveTrial,
    updateProfile,

    // Actions
    syncWithClerk,
    forceSync,
  };
}
