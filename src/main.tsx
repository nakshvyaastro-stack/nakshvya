import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ClerkProvider } from "@clerk/clerk-react";
import App from "./App.tsx";
import "./index.css";

const clerkPubKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || "";
const isClerkConfigured = Boolean(
  clerkPubKey && clerkPubKey.trim() !== "" && !clerkPubKey.includes("MY_") && clerkPubKey.startsWith("pk_")
);

import { LanguageProvider } from "./lib/languageContext.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LanguageProvider>
      {isClerkConfigured ? (
        <ClerkProvider
          publishableKey={clerkPubKey}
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
              formButtonPrimary: "bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold shadow-lg shadow-amber-500/30 border border-amber-400/40 text-sm py-2.5 transition-all",
              formFieldInput: "border border-slate-700/80 bg-[#171e38] text-slate-100 placeholder:text-slate-400 focus:border-amber-400 focus:ring-1 focus:ring-amber-500/50 rounded-xl px-4 py-2.5",
              footerActionLink: "text-amber-400 hover:text-amber-300 font-bold",
            },
          }}
        >
          <App isClerkConfigured={true} />
        </ClerkProvider>
      ) : (
        <App isClerkConfigured={false} />
      )}
    </LanguageProvider>
  </StrictMode>
);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(error => {
      console.log('SW registration failed: ', error);
    });
  });
}
