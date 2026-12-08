"use client";

import React, { useEffect, useState } from "react";
import App from "@/src/App";
import { LanguageProvider } from "@/src/lib/languageContext";
import { AuthProvider } from "@/src/lib/auth/AuthContext";

interface ClientWrapperProps {
  initialClerkPubKey?: string;
  fallback?: React.ReactNode;
}

export default function ClientWrapper({ fallback }: ClientWrapperProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js").catch((error) => {
          console.log("SW registration failed: ", error);
        });
      });
    }

    // Track site visit once per browser session (avoids React StrictMode double count)
    try {
      const visitKey = "nakshvya_visit_tracked";
      if (!sessionStorage.getItem(visitKey)) {
        sessionStorage.setItem(visitKey, "1");
        fetch("/api/analytics/visit", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ path: window.location.pathname }),
        }).catch(() => {});
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  if (!mounted) {
    return <>{fallback || null}</>;
  }

  return (
    <LanguageProvider>
      <AuthProvider>
        <App isClerkConfigured={true} />
      </AuthProvider>
    </LanguageProvider>
  );
}
