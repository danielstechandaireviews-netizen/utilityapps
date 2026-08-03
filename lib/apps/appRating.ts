import { unstable_cache } from "next/cache";

import type { AppReviewRow } from "../supabase";

/**
 * Shared aggregate-rating helper for Apps directory listings — same shape as
 * lib/toolRating.ts for the free tools, applied to user-submitted app
 * reviews instead of tool star-ratings.
 *
 * Wraps the raw getAppRatingAggregate() DB query in unstable_cache so each
 * listing page fetches its own rating without hitting Supabase on every
 * request. Returns null when the DB call fails or the listing has fewer
 * than MIN_RATINGS_FOR_BADGE reviews — same three reasons as the tools
 * version: no misleading "1 star (1 review)" badge, stays above Google's
 * expected sample size for rich snippets, and a single drive-by 1-star
 * review can't define a listing.
 */

const MIN_RATINGS_FOR_BADGE = 3;

export interface AppRatingSummary {
  averageRating: number; // 1.0–5.0, two decimals
  ratingCount: number;
}

const fetchRating = unstable_cache(
  async (appId: string): Promise<AppRatingSummary | null> => {
    // Lazy-import so static prerendering of app pages doesn't eagerly pull
    // in the Supabase client, which throws at module-eval when its env vars
    // are missing (e.g. local builds without .env.local keys).
    const { getAppRatingAggregate } = await import("../db/queries");
    const res = await getAppRatingAggregate(appId);
    if (res.error || !res.data) return null;
    const { average, count } = res.data;
    if (count < MIN_RATINGS_FOR_BADGE) return null;
    return { averageRating: average, ratingCount: count };
  },
  ["app-aggregate-rating"],
  {
    revalidate: 60 * 60, // 1 hour
    tags: ["app-rating"],
  }
);

/** Public entry — call from an app listing page to fetch its cached rating. */
export async function getCachedAppRating(appId: string): Promise<AppRatingSummary | null> {
  if (!appId) return null;
  try {
    return await fetchRating(appId);
  } catch {
    // Never break a listing page over a rating fetch error.
    return null;
  }
}

const fetchReviews = unstable_cache(
  async (appId: string): Promise<AppReviewRow[]> => {
    const { getApprovedAppReviews } = await import("../db/queries");
    const res = await getApprovedAppReviews(appId);
    return res.data ?? [];
  },
  ["app-approved-reviews"],
  {
    revalidate: 60 * 60, // 1 hour — a new review shows up within the hour, not instantly
    tags: ["app-rating"],
  }
);

/** Public entry — call from an app listing page to fetch its cached,
 *  approved reviews. Never throws; returns [] on any failure so a review
 *  fetch error can't take down the whole listing page. */
export async function getCachedAppReviews(appId: string): Promise<AppReviewRow[]> {
  if (!appId) return [];
  try {
    return await fetchReviews(appId);
  } catch {
    return [];
  }
}

/** Build the schema.org AggregateRating fragment. Caller should only include
 *  this when `rating` is non-null. */
export function toAppAggregateRatingSchema(rating: AppRatingSummary) {
  return {
    "@type": "AggregateRating",
    ratingValue: rating.averageRating,
    ratingCount: rating.ratingCount,
    bestRating: 5,
    worstRating: 1,
  };
}
