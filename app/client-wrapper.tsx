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
              colorPrimary: "#f97316",
              colorBackground: "#0b1528",
              colorText: "#f8fafc",
              colorTextSecondary: "#94a3b8",
              colorInputBackground: "#070d1a",
              colorInputText: "#f8fafc",
              borderRadius: "0.75rem",
            },
            elements: {
              card: "border border-cyan-500/30 bg-[#0b1528] shadow-2xl",
              navbar: "bg-[#0b1528]",
              headerTitle: "text-white font-display",
              headerSubtitle: "text-slate-400",
              socialButtonsBlockButton: "border-slate-700 bg-slate-900/80 text-white hover:bg-slate-800",
              formButtonPrimary: "bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white",
              footerActionLink: "text-cyan-400 hover:text-cyan-300",
              userButtonPopoverCard: "border border-cyan-500/30 bg-[#0b1528] shadow-2xl text-white",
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
