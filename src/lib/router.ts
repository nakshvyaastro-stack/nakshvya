import type { PageRoute } from "../types";

/**
 * Parses current window.location into a typed PageRoute.
 * Supports both standard HTML5 pathname paths (/consult, /astrologer/:slug, etc.)
 * and fallback hash fragments (#/consult, #/kundli) for seamless hosting.
 */
export function getCurrentRoute(): PageRoute {
  if (typeof window === "undefined") {
    return { page: "landing" };
  }

  // Check hash first if present (e.g. #/kundli-matching)
  let path = window.location.pathname;
  if (window.location.hash && window.location.hash.startsWith("#/")) {
    path = window.location.hash.replace(/^#/, "");
  }

  return pathToRoute(path, window.location.search);
}

/**
 * Maps a URL pathname and search query to a typed PageRoute
 */
export function pathToRoute(pathname: string, search = ""): PageRoute {
  const cleanPath = pathname.replace(/\/+$/, "") || "/";
  const params = new URLSearchParams(search);

  if (cleanPath === "/" || cleanPath === "") {
    return { page: "landing" };
  }

  if (cleanPath === "/home") {
    return { page: "home" };
  }

  if (cleanPath === "/archetype") {
    return { page: "archetype" };
  }

  if (cleanPath === "/life-timeline" || cleanPath === "/timeline") {
    return { page: "life-timeline" };
  }

  if (cleanPath === "/remedies") {
    return { page: "remedies" };
  }

  if (cleanPath === "/consult") {
    const category = params.get("category") || undefined;
    return { page: "consult", category };
  }

  const astrologerMatch = cleanPath.match(/^\/astrologer\/([^/]+)$/);
  if (astrologerMatch) {
    return { page: "astrologer-detail", slug: decodeURIComponent(astrologerMatch[1]) };
  }

  if (cleanPath === "/kundli") {
    return { page: "kundli" };
  }

  if (cleanPath === "/kundli-matching" || cleanPath === "/matching" || cleanPath === "/gun-milan") {
    return { page: "kundli-matching" };
  }

  if (
    cleanPath === "/love-problem" ||
    cleanPath === "/love-problems" ||
    cleanPath === "/love-radar" ||
    cleanPath === "/love-guru" ||
    cleanPath === "/relationship"
  ) {
    const category = params.get("category") || undefined;
    return { page: "love-problem", category };
  }

  if (cleanPath === "/horoscope" || cleanPath === "/panchang") {
    const sign = params.get("sign") || undefined;
    const tab = params.get("tab") as "panchang" | "rashifal" | "festivals" | null;
    return { page: "horoscope", sign, initialTab: tab || undefined };
  }

  if (
    cleanPath === "/festivals" ||
    cleanPath === "/vrat-tyohar" ||
    cleanPath === "/tyohar" ||
    cleanPath === "/festival-calendar"
  ) {
    const month = params.get("month") ? parseInt(params.get("month")!, 10) : undefined;
    return { page: "festivals", month };
  }

  if (cleanPath === "/tarot") {
    return { page: "tarot" };
  }

  if (cleanPath === "/admin" || cleanPath === "/admin/dashboard") {
    const tab = params.get("tab") || undefined;
    return { page: "admin", tab };
  }

  if (
    cleanPath === "/astrologer/portal" ||
    cleanPath === "/astrologer/dashboard" ||
    cleanPath === "/astrologer-portal" ||
    cleanPath === "/counsellor/portal"
  ) {
    const tab = params.get("tab") || undefined;
    return { page: "astrologer-portal", tab };
  }

  if (cleanPath === "/wallet") {
    return { page: "wallet" };
  }

  if (cleanPath === "/profile") {
    const tabParam = params.get("tab");
    const tab = (tabParam === "charts" || tabParam === "history" || tabParam === "ledger" || tabParam === "details")
      ? tabParam
      : "details";
    return { page: "profile", tab };
  }

  if (cleanPath === "/blogs" || cleanPath === "/blog") {
    const slug = params.get("slug") || undefined;
    return { page: "blogs", slug };
  }

  const blogMatch = cleanPath.match(/^\/(?:blog|blogs)\/([^/]+)$/);
  if (blogMatch) {
    return { page: "blogs", slug: decodeURIComponent(blogMatch[1]) };
  }

  if (cleanPath === "/shastra" || cleanPath === "/shastras") {
    const slug = params.get("slug") || undefined;
    return { page: "shastra", slug };
  }

  const shastraMatch = cleanPath.match(/^\/(?:shastra|shastras)\/([^/]+)$/);
  if (shastraMatch) {
    return { page: "shastra", slug: decodeURIComponent(shastraMatch[1]) };
  }

  if (cleanPath === "/privacy") {
    return { page: "privacy" };
  }

  if (cleanPath === "/terms") {
    return { page: "terms" };
  }

  if (cleanPath === "/refunds" || cleanPath === "/refund") {
    return { page: "refunds" };
  }

  if (cleanPath === "/support" || cleanPath === "/help") {
    return { page: "support" };
  }

  // Fallback to landing page
  return { page: "landing" };
}

/**
 * Maps a PageRoute object back into a canonical URL string
 */
export function routeToPath(route: PageRoute): string {
  switch (route.page) {
    case "landing":
      return "/";
    case "home":
      return "/home";
    case "archetype":
      return "/archetype";
    case "life-timeline":
      return "/life-timeline";
    case "remedies":
      return "/remedies";
    case "consult":
      return route.category ? `/consult?category=${encodeURIComponent(route.category)}` : "/consult";
    case "astrologer-detail":
      return `/astrologer/${encodeURIComponent(route.slug)}`;
    case "kundli":
      return "/kundli";
    case "kundli-matching":
      return "/kundli-matching";
    case "love-problem":
      return route.category ? `/love-problem?category=${encodeURIComponent(route.category)}` : "/love-problem";
    case "horoscope":
      return route.sign ? `/horoscope?sign=${encodeURIComponent(route.sign)}` : "/horoscope";
    case "festivals":
      return route.month ? `/vrat-tyohar?month=${route.month}` : "/vrat-tyohar";
    case "tarot":
      return "/tarot";
    case "wallet":
      return "/wallet";
    case "profile":
      return route.tab ? `/profile?tab=${route.tab}` : "/profile";
    case "blogs":
      return route.slug ? `/blog/${encodeURIComponent(route.slug)}` : "/blogs";
    case "shastra":
      return route.slug ? `/shastra/${encodeURIComponent(route.slug)}` : "/shastra";
    case "privacy":
      return "/privacy";
    case "terms":
      return "/terms";
    case "refunds":
      return "/refunds";
    case "support":
      return "/support";
    case "admin":
      return route.tab ? `/admin?tab=${route.tab}` : "/admin";
    case "astrologer-portal":
      return route.tab ? `/astrologer/portal?tab=${route.tab}` : "/astrologer/portal";
    default:
      return "/";
  }
}

/**
 * Smoothly navigates the application and synchronizes browser history
 */
export function navigateTo(route: PageRoute, replace = false) {
  if (typeof window === "undefined") return;

  const targetPath = routeToPath(route);
  const currentFullPath = window.location.pathname + window.location.search;
  if (currentFullPath !== targetPath) {
    if (replace) {
      window.history.replaceState({ route }, "", targetPath);
    } else {
      window.history.pushState({ route }, "", targetPath);
    }
  }

  // Dispatch custom route change event for components
  window.dispatchEvent(
    new CustomEvent("app:routechange", {
      detail: route,
    })
  );
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/**
 * Programmatically triggers the Clerk Sign-In modal by simulating a click
 * on a hidden button rendered inside Navbar.tsx
 */
export function triggerAuthSignIn(): void {
  const btn = document.getElementById("hidden-sign-in-btn");
  if (btn) {
    btn.click();
  } else {
    console.warn("Clerk Sign-In button not found. Authentication might not be configured.");
  }
}
