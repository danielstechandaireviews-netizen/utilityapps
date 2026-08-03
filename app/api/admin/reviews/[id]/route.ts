import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

/**
 * Admin-only review moderation. The cookie check in proxy.ts gates access —
 * if we reach this handler, the request is authenticated (same pattern as
 * app/api/admin/shares/[slug]/route.ts). Soft hide/restore only: flips
 * status between 'approved' and 'rejected' via the service-role client,
 * since app_reviews intentionally has no public UPDATE policy for the anon
 * key (see lib/db/schema.sql section 20).
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const reviewId = Number(id);
  if (!Number.isInteger(reviewId)) {
    return NextResponse.json({ error: "Invalid review id" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const status = (body as { status?: unknown })?.status;
  if (status !== "approved" && status !== "rejected") {
    return NextResponse.json({ error: "status must be 'approved' or 'rejected'" }, { status: 400 });
  }

  const { moderateAppReview } = await import("@/lib/apps/analyticsAdmin");
  const result = await moderateAppReview(reviewId, status);
  if (!result.ok) {
    return NextResponse.json({ error: result.error ?? "Failed to update review" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
