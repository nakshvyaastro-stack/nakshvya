/**
 * App-wide business constants.
 *
 * NEVER hardcode prices, limits, or feature flags inline —
 * change here, reflects everywhere automatically.
 */

// ─── Chat Pricing ─────────────────────────────────────────────────────────────
/** Free messages a user gets before payment prompt */
export const CHAT_FREE_MESSAGE_QUOTA = 5;

/** Extra messages added per paid pack */
export const CHAT_MESSAGES_PER_PACK = 10;

/** Price per chat message pack (INR) */
export const CHAT_PACK_PRICE_INR = 5;

/** Paid credits required to unlock a message pack directly from wallet */
export const CHAT_PAID_CREDITS_THRESHOLD = 1;

/** Free credits required to unlock a message pack directly from wallet */
export const CHAT_FREE_CREDITS_THRESHOLD = 25;

// ─── Session / Cache TTLs ────────────────────────────────────────────────────
/** How long a user session is considered fresh (ms) before re-syncing with server */
export const SESSION_STALE_MS = 5 * 60 * 1000; // 5 minutes

/** User session in-memory cache TTL on the server (ms) */
export const SERVER_SESSION_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

// ─── Voice / TTS ─────────────────────────────────────────────────────────────
/** Max character length for auto-TTS playback after assistant response */
export const TTS_AUTO_PLAY_MAX_CHARS = 180;

/** Browser SpeechSynthesis speech rate */
export const TTS_FALLBACK_SPEECH_RATE = 0.92;

// ─── Recharge / Wallet ───────────────────────────────────────────────────────
/** Starting free credits for new users */
export const INITIAL_FREE_CREDITS = 150;

// ─── Astrologer Availability ─────────────────────────────────────────────────
/** Max wait time (minutes) shown as "Online Now" */
export const ONLINE_WAIT_THRESHOLD_MINS = 3;
