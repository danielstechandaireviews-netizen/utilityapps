"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";

import { hasReviewedApp, submitAppReview } from "@/lib/apps/analytics";
import type { AppRatingSummary } from "@/lib/apps/appRating";
import type { AppReviewRow } from "@/lib/supabase";
import { cn, formatDate } from "@/lib/utils";

interface DisplayReview {
  id: number;
  rating: number;
  title: string | null;
  body: string;
  reviewerName: string;
  createdAt: string;
}

function toDisplay(row: AppReviewRow): DisplayReview {
  return {
    id: row.id,
    rating: row.rating,
    title: row.title,
    body: row.body,
    reviewerName: row.reviewer_name,
    createdAt: row.created_at,
  };
}

function StarRow({ rating, size = "h-4 w-4" }: { rating: number; size?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cn(
            size,
            n <= Math.round(rating)
              ? "fill-amber-400 text-amber-400"
              : "fill-transparent text-surface-300 dark:text-surface-700"
          )}
        />
      ))}
    </span>
  );
}

function StarPicker({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="inline-flex items-center gap-1" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n === 1 ? "" : "s"}`}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(n)}
          className="p-0.5"
        >
          <Star
            className={cn(
              "h-7 w-7 transition-colors",
              n <= shown
                ? "fill-amber-400 text-amber-400"
                : "fill-transparent text-surface-300 dark:text-surface-700"
            )}
          />
        </button>
      ))}
    </div>
  );
}

export function AppReviews({
  appId,
  appName,
  initialReviews,
  initialRating,
}: {
  appId: string;
  appName: string;
  initialReviews: AppReviewRow[];
  initialRating: AppRatingSummary | null;
}) {
  const [reviews, setReviews] = useState<DisplayReview[]>(initialReviews.map(toDisplay));
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [reviewerName, setReviewerName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAlreadyReviewed(hasReviewedApp(appId));
  }, [appId]);

  const average =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : (initialRating?.averageRating ?? 0);
  const count = reviews.length;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (rating === 0) {
      setError("Pick a star rating");
      return;
    }
    if (!reviewerName.trim()) {
      setError("Name is required");
      return;
    }
    if (body.trim().length < 10) {
      setError("Review needs to be at least 10 characters");
      return;
    }

    setSubmitting(true);
    const res = await submitAppReview({
      appId,
      rating,
      title: title.trim() || undefined,
      body: body.trim(),
      reviewerName: reviewerName.trim(),
      email: email.trim() || undefined,
    });
    setSubmitting(false);

    if (!res.success) {
      setError(res.error ?? "Couldn't submit review");
      return;
    }

    setReviews((prev) => [
      {
        id: -Date.now(), // temporary local id until the page next reloads server data
        rating,
        title: title.trim() || null,
        body: body.trim(),
        reviewerName: reviewerName.trim(),
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    setSubmitted(true);
    setAlreadyReviewed(true);
    setShowForm(false);
  }

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-surface-900 dark:text-white">
            Reviews {count > 0 && <span className="font-normal text-surface-500 dark:text-surface-400">({count})</span>}
          </h2>
          {count > 0 && (
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-surface-600 dark:text-surface-300">
              <StarRow rating={average} />
              {average.toFixed(1)} out of 5
            </p>
          )}
        </div>
        {!alreadyReviewed && !showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="rounded-xl border border-surface-300 px-4 py-2 text-sm font-semibold text-surface-700 transition hover:bg-surface-100 dark:border-surface-700 dark:text-surface-200 dark:hover:bg-surface-800"
          >
            Write a review
          </button>
        )}
      </div>

      {submitted && (
        <div className="mt-4 rounded-2xl border border-success-200 bg-success-50 p-4 text-sm text-success-800 dark:border-success-700/40 dark:bg-success-500/10 dark:text-success-300">
          Thanks for reviewing {appName} — it&apos;s live now.
        </div>
      )}

      {showForm && !alreadyReviewed && (
        <form
          onSubmit={handleSubmit}
          className="mt-4 space-y-4 rounded-2xl border border-surface-200 bg-white p-5 dark:border-surface-800 dark:bg-surface-900"
        >
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-surface-500 dark:text-surface-400">
              Your rating
            </label>
            <StarPicker value={rating} onChange={setRating} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="review-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-surface-500 dark:text-surface-400">
                Your name
              </label>
              <input
                id="review-name"
                type="text"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                maxLength={100}
                required
                className="w-full rounded-xl border border-surface-300 bg-white px-3 py-2 text-sm text-surface-900 dark:border-surface-700 dark:bg-surface-800 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="review-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-surface-500 dark:text-surface-400">
                Email (optional, never shown)
              </label>
              <input
                id="review-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={254}
                className="w-full rounded-xl border border-surface-300 bg-white px-3 py-2 text-sm text-surface-900 dark:border-surface-700 dark:bg-surface-800 dark:text-white"
              />
            </div>
          </div>
          <div>
            <label htmlFor="review-title" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-surface-500 dark:text-surface-400">
              Title (optional)
            </label>
            <input
              id="review-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={150}
              className="w-full rounded-xl border border-surface-300 bg-white px-3 py-2 text-sm text-surface-900 dark:border-surface-700 dark:bg-surface-800 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="review-body" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-surface-500 dark:text-surface-400">
              Your review
            </label>
            <textarea
              id="review-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={2000}
              rows={4}
              required
              placeholder={`What was your experience with ${appName}?`}
              className="w-full rounded-xl border border-surface-300 bg-white px-3 py-2 text-sm text-surface-900 dark:border-surface-700 dark:bg-surface-800 dark:text-white"
            />
          </div>

          {error && (
            <p className="text-sm font-medium text-error-600 dark:text-error-400">{error}</p>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-gradient-to-r from-primary-500 to-accent-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-primary-600 hover:to-accent-600 disabled:opacity-60"
            >
              {submitting ? "Submitting…" : "Submit review"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-sm font-medium text-surface-500 hover:text-surface-700 dark:text-surface-400 dark:hover:text-surface-200"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {reviews.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-surface-200 p-6 text-center text-sm text-surface-500 dark:border-surface-800 dark:text-surface-400">
          No reviews yet — be the first to share your experience with {appName}.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {reviews.map((r) => (
            <li
              key={r.id}
              className="rounded-2xl border border-surface-200 bg-white p-4 dark:border-surface-800 dark:bg-surface-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StarRow rating={r.rating} />
                <p className="text-xs text-surface-500 dark:text-surface-400">{formatDate(r.createdAt)}</p>
              </div>
              {r.title && (
                <p className="mt-2 text-sm font-semibold text-surface-900 dark:text-white">{r.title}</p>
              )}
              <p className="mt-1 whitespace-pre-wrap text-sm text-surface-700 dark:text-surface-200">
                {r.body}
              </p>
              <p className="mt-2 text-xs font-medium text-surface-500 dark:text-surface-400">
                {r.reviewerName}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
