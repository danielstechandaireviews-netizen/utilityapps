import { NextRequest } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";

// Reviews auto-publish (no moderation queue before going live — see
// lib/db/schema.sql section 20), so this is the only line of defense before
// a submission is visible on the listing page. A link in the body is the
// single most common spam pattern for a free-text public field like this;
// real software reviews essentially never need one.
const URL_PATTERN = /https?:\/\/|www\./i;

const ReviewSchema = z.object({
  appId: z.string().trim().min(1).max(200),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(150).optional().nullable(),
  body: z
    .string()
    .trim()
    .min(10, "Review needs to be at least 10 characters")
    .max(2000)
    .refine((v) => !URL_PATTERN.test(v), { message: "Links aren't allowed in reviews" }),
  reviewerName: z.string().trim().min(1).max(100),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .optional()
    .nullable()
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), { message: "Invalid email address" }),
  userSession: z.string().trim().min(1).max(200),
});

export async function POST(request: NextRequest) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ success: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = ReviewSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return Response.json({ success: false, error: issue?.message ?? "Invalid body" }, { status: 400 });
  }

  const { appId, rating, title, body, reviewerName, email, userSession } = parsed.data;

  try {
    const { getAppById } = await import("@/lib/apps");
    if (!getAppById(appId)) {
      return Response.json({ success: false, error: "Unknown app" }, { status: 404 });
    }

    const queries = await import("@/lib/db/queries").catch(() => null);
    if (!queries) {
      return Response.json({ success: false, error: "Reviews aren't available right now" }, { status: 503 });
    }

    const res = await queries.submitAppReview(
      { appId, rating, title: title || null, body, reviewerName, email: email || null },
      userSession
    );
    if (res.error) {
      const status = res.error.includes("already reviewed") ? 409 : 500;
      return Response.json({ success: false, error: res.error }, { status });
    }
    return Response.json({ success: true, review: res.data });
  } catch (err) {
    console.error("[apps/reviews]", err);
    return Response.json({ success: false, error: "Failed to submit review" }, { status: 500 });
  }
}
