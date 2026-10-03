"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

/**
 * Global error boundary for the App Router.
 * Any unhandled render error in a route segment shows this themed fallback
 * instead of a blank page, with a one-click recovery action.
 */
export default function GlobalErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[App Error Boundary]", error);
  }, [error]);

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-void text-slate-100 p-6">
      <div className="w-full max-w-md text-center bg-surface border border-amber-500/30 rounded-2xl p-8 shadow-2xl">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400">
          <AlertTriangle size={30} />
        </div>
        <h1 className="font-display text-2xl font-bold text-white mb-2">
          Kuch graha badal gaye
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed mb-6">
          Page render karte samay ek anjaan samasya hui. Kripya dobara prayas karein —
          aapka data surakshit hai.
        </p>
        {error.digest && (
          <p className="text-[11px] font-mono text-slate-600 mb-6">Error ID: {error.digest}</p>
        )}
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/25 transition-all cursor-pointer"
        >
          <RotateCcw size={15} />
          <span>Punah Prayas Karein</span>
        </button>
      </div>
    </div>
  );
}
