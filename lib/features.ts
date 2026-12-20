import deprecations from "./deprecations.json";

/**
 * Feature switches. Everything here was turned off in Dec 2026 to cut server
 * usage and paid third-party calls. The routes involved are listed in
 * lib/deprecations.json (redirected in next.config.js, 410'd in proxy.ts).
 */
export const FEATURES = {
  /** On-site checkout (Korapay/Paystack/Stripe/BMAC) and the Support page. */
  payments: false,
  /** Office/PDF conversion via ConvertAPI and HTML-to-image via ScreenshotOne. */
  serverConversion: false,
  /** OpenAI-powered search suggestions (local fuzzy search still works). */
  aiSearch: false,
  /** Supabase-backed accounts, uploads, business cards, polls, sharing, reviews. */
  accounts: false,
} as const;

/** Tool ids hidden from every listing, sitemap, search and related-tools list. */
export const DEPRECATED_TOOL_IDS: ReadonlySet<string> = new Set(deprecations.toolIds);

/** API path prefixes that answer 410 Gone (see proxy.ts). */
export const DEPRECATED_API_PREFIXES: readonly string[] = deprecations.apiPrefixes.map(
  (p) => p.prefix
);
