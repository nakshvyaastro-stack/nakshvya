"use client";

import React, { useEffect, useState } from "react";
import { ClerkProvider } from "@clerk/clerk-react";
import App from "@/src/App";

interface ClientWrapperProps {
  initialClerkPubKey?: string;
}

export default function ClientWrapper({ initialClerkPubKey }: ClientWrapperProps) {
  const [mounted, setMounted] = useState(false);
  const [clerkKey, setClerkKey] = useState<string>(() => {
    const raw =
      initialClerkPubKey ||
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ||
      process.env.VITE_CLERK_PUBLISHABLE_KEY ||
      "";
    return raw.trim().replace(/^['"]|['"]$/g, "");
  });

  useEffect(() => {
    setMounted(true);

    // If key wasn't supplied statically, fetch from server config endpoint
    if (!clerkKey || !clerkKey.startsWith("pk_")) {
      fetch("/api/auth/config")
        .then((res) => res.json())
        .then((data) => {
          if (data.clerkPublishableKey && data.clerkPublishableKey.startsWith("pk_")) {
            setClerkKey(data.clerkPublishableKey.trim().replace(/^['"]|['"]$/g, ""));
          }
        })
        .catch(() => {});
    }

    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js").catch((error) => {
          console.log("SW registration failed: ", error);
        });
      });
    }
  }, [clerkKey]);

  if (!mounted) return null;

  const isClerkConfigured = Boolean(
    clerkKey &&
    !clerkKey.includes("MY_") &&
    clerkKey.startsWith("pk_")
  );

  return (
    <>
      {isClerkConfigured ? (
        <ClerkProvider
          publishableKey={clerkKey}
          appearance={{
            variables: {
              colorPrimary: "#f59e0b",
              colorBackground: "#0d1326",
              colorText: "#f8fafc",
              colorTextSecondary: "#94a3b8",
              colorInputBackground: "#171e38",
              colorInputText: "#ffffff",
              borderRadius: "0.85rem",
            },
            elements: {
              card: "border border-amber-500/30 bg-[#0d1326]/95 backdrop-blur-2xl shadow-[0_0_60px_rgba(245,158,11,0.15)] text-slate-100",
              navbar: "bg-[#0d1326]",
              headerTitle: "text-amber-300 font-serif text-2xl font-bold tracking-wide",
              headerSubtitle: "text-slate-300 text-sm",
              socialButtonsBlockButton: "border border-slate-700 bg-[#171e38] text-slate-100 hover:bg-[#20294a] hover:border-amber-500/50 transition-all font-semibold",
              socialButtonsBlockButtonText: "text-slate-100 font-semibold",
              socialButtonsBlockButtonArrow: "text-amber-400",
              formButtonPrimary: "bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold shadow-lg shadow-amber-500/30 border border-amber-400/40 text-sm py-2.5 transition-all",
              formFieldInput: "border border-slate-700/80 bg-[#171e38] text-slate-100 placeholder:text-slate-400 focus:border-amber-400 focus:ring-1 focus:ring-amber-500/50 rounded-xl px-4 py-2.5",
              formFieldLabel: "text-slate-200 font-semibold text-xs uppercase tracking-wider",
              footerActionLink: "text-amber-400 hover:text-amber-300 font-bold",
              dividerLine: "bg-slate-800",
              dividerText: "text-slate-400 text-xs font-semibold uppercase",
              identityPreviewText: "text-slate-200 font-medium",
              identityPreviewEditButtonIcon: "text-amber-400",
              userButtonPopoverCard: "border border-amber-500/30 bg-[#0d1326] shadow-2xl text-white",
              userButtonPopoverActionButton: "hover:bg-slate-800/80 text-slate-200",
              userButtonPopoverActionButtonText: "text-slate-200",
              userButtonPopoverFooter: "border-slate-800",
            },
          }}
        >
          <App isClerkConfigured={true} />
        </ClerkProvider>
      ) : (
        <App isClerkConfigured={false} />
      )}
    </>
  );
}
