"use client";

import React, { useEffect, useState } from "react";
import { ClerkProvider } from "@clerk/nextjs";
import App from "@/src/App";
import { LanguageProvider } from "@/src/lib/languageContext";
import { LanguagePromptModal } from "@/src/components/language/LanguagePromptModal";
import { GoogleTranslateIntegration } from "@/src/components/language/GoogleTranslateIntegration";

interface ClientWrapperProps {
  initialClerkPubKey?: string;
  fallback?: React.ReactNode;
}

export default function ClientWrapper({ initialClerkPubKey, fallback }: ClientWrapperProps) {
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

  if (!mounted) {
    return <>{fallback || null}</>;
  }

  const isClerkConfigured = Boolean(
    clerkKey &&
    !clerkKey.includes("MY_") &&
    clerkKey.startsWith("pk_")
  );

  return (
    <LanguageProvider>
      <GoogleTranslateIntegration />
      <LanguagePromptModal />
      {isClerkConfigured ? (
        <ClerkProvider
          publishableKey={clerkKey}
          appearance={{
            variables: {
              colorPrimary: "#f59e0b",
              borderRadius: "0.85rem",
            },
          }}
        >
          <App isClerkConfigured={true} />
        </ClerkProvider>
      ) : (
        <App isClerkConfigured={false} />
      )}
    </LanguageProvider>
  );
}
