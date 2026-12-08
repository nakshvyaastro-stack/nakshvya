"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { X, Mail, Lock, User, Eye, EyeOff, Sparkles, LogOut, ShieldCheck } from "lucide-react";

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
}

interface AuthContextValue {
  isLoaded: boolean;
  isSignedIn: boolean;
  userId: string | null;
  user: AuthUser | null;
  openAuthModal: (mode?: "login" | "signup") => void;
  closeAuthModal: () => void;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  isLoaded: false,
  isSignedIn: false,
  userId: null,
  user: null,
  openAuthModal: () => {},
  closeAuthModal: () => {},
  logout: async () => {},
  refreshAuth: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");

  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && data.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      }
    } catch {
      // Keep existing state on transient network error
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const openAuthModal = useCallback((initialMode: "login" | "signup" = "login") => {
    setMode(initialMode);
    setError(null);
    setModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setModalOpen(false);
    setError(null);
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    } catch {
      // ignore
    }
    setUser(null);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (mode === "signup" && name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const payload =
        mode === "signup"
          ? { name: name.trim(), email: cleanEmail, password }
          : { email: cleanEmail, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Authentication failed. Please check your details.");
        return;
      }

      if (data.user) {
        setUser(data.user);
        setModalOpen(false);
        setPassword("");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isLoaded,
        isSignedIn: Boolean(user),
        userId: user?.id || null,
        user,
        openAuthModal,
        closeAuthModal,
        logout,
        refreshAuth,
      }}
    >
      {children}

      {modalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="relative w-full max-w-md rounded-3xl bg-[#FAF7F2] border border-amber-500/40 shadow-2xl p-6 sm:p-8 text-[#1A1024]">
            <button
              type="button"
              onClick={closeAuthModal}
              aria-label="Close login modal"
              className="absolute top-4 right-4 p-2 rounded-full text-slate-500 hover:text-slate-900 hover:bg-amber-100/70 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-slate-950 flex items-center justify-center mx-auto mb-3 shadow-md">
                <Sparkles size={22} />
              </div>
              <h2 className="font-display text-2xl font-bold text-[#3B0759]">
                {mode === "login" ? "Welcome Back" : "Create Free Account"}
              </h2>
              <p className="text-xs text-[#5A5266] mt-1">
                {mode === "login"
                  ? "Sign in with your verified email & password"
                  : "Use a real email ID to save your Kundli & consultations"}
              </p>
            </div>

            <div className="flex rounded-xl bg-amber-100/70 p-1 mb-5 border border-amber-300/60">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  mode === "login"
                    ? "bg-white text-[#3B0759] shadow-xs"
                    : "text-[#5A5266] hover:text-[#1A1024]"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError(null);
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  mode === "signup"
                    ? "bg-white text-[#3B0759] shadow-xs"
                    : "text-[#5A5266] hover:text-[#1A1024]"
                }`}
              >
                Sign Up
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" && (
                <div>
                  <label className="block text-xs font-bold text-[#1A1024] mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-700" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      required
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-amber-900/20 text-sm text-[#1A1024] focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#1A1024] mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-700" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-amber-900/20 text-sm text-[#1A1024] focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1A1024] mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-700" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    required
                    minLength={6}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white border border-amber-900/20 text-sm text-[#1A1024] focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/25 transition-all cursor-pointer disabled:opacity-60"
              >
                {submitting
                  ? mode === "login"
                    ? "Signing in..."
                    : "Verifying email & creating account..."
                  : mode === "login"
                  ? "Sign In"
                  : "Create Account"}
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-amber-900/10 flex items-center justify-center gap-1.5 text-[11px] text-[#5A5266]">
              <ShieldCheck size={14} className="text-emerald-600" />
              <span>Real Email Verification • Encrypted Session • 100% Free</span>
            </div>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  return {
    isLoaded: ctx.isLoaded,
    isSignedIn: ctx.isSignedIn,
    userId: ctx.userId,
    openAuthModal: ctx.openAuthModal,
    logout: ctx.logout,
    getToken: async () => null as string | null,
  };
}

export function useUser() {
  const ctx = useContext(AuthContext);
  return {
    isLoaded: ctx.isLoaded,
    isSignedIn: ctx.isSignedIn,
    user: ctx.user
      ? {
          id: ctx.user.id,
          fullName: ctx.user.displayName,
          firstName: ctx.user.displayName.split(" ")[0],
          primaryEmailAddress: { emailAddress: ctx.user.email },
        }
      : null,
  };
}

export function Show({
  when,
  children,
}: {
  when: "signed-in" | "signed-out";
  children: React.ReactNode;
}) {
  const { isSignedIn, isLoaded } = useContext(AuthContext);
  if (!isLoaded) return null;
  if (when === "signed-in" && isSignedIn) return <>{children}</>;
  if (when === "signed-out" && !isSignedIn) return <>{children}</>;
  return null;
}

export function SignInButton({
  children,
}: {
  mode?: string;
  children: React.ReactNode;
}) {
  const { openAuthModal } = useContext(AuthContext);
  return (
    <span onClick={() => openAuthModal("login")} className="inline-flex">
      {children}
    </span>
  );
}

export function SignUpButton({
  children,
}: {
  mode?: string;
  children: React.ReactNode;
}) {
  const { openAuthModal } = useContext(AuthContext);
  return (
    <span onClick={() => openAuthModal("signup")} className="inline-flex">
      {children}
    </span>
  );
}

export function UserButton() {
  const { user, logout } = useContext(AuthContext);
  if (!user) return null;
  const initial = (user.displayName || user.email || "U")[0].toUpperCase();
  return (
    <button
      type="button"
      onClick={logout}
      title={`Signed in as ${user.email} — Click to Sign Out`}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-100 border border-purple-300 text-[#3B0759] text-xs font-bold hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700 transition-colors cursor-pointer"
    >
      <span className="w-5 h-5 rounded-full bg-[#3B0759] text-white text-[10px] flex items-center justify-center">
        {initial}
      </span>
      <LogOut size={12} />
    </button>
  );
}
