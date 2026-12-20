import { NextRequest, NextResponse } from "next/server";

import { DEPRECATED_API_PREFIXES } from "@/lib/features";

// In Next 16, the `middleware.ts` file convention was renamed to `proxy.ts`
// (and the function from `middleware` to `proxy`). Behavior is identical.
// Backward-compat docs: https://nextjs.org/docs/app/api-reference/file-conventions/proxy

export const ADMIN_COOKIE = "ua_admin";
const LOGIN_PATH = "/admin/login";
const AUTH_API = "/api/admin/auth";

/** Constant-time string compare so the cookie check doesn't leak via timing. */
function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Deprecated features (lib/deprecations.json): answer 410 Gone without
  // running the route, so no database or paid third-party calls happen.
  // Bodies carry both `ok` and `success` so existing client error handling
  // shows the message.
  if (DEPRECATED_API_PREFIXES.some((p) => pathname.startsWith(p))) {
    const error = "This feature has been retired and is no longer available.";
    return NextResponse.json({ ok: false, success: false, error }, { status: 410 });
  }

  // Allow the login page and auth API through without checking the cookie.
  if (pathname.startsWith(LOGIN_PATH) || pathname.startsWith(AUTH_API)) {
    return NextResponse.next();
  }

  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    // No password configured — fail closed: redirect to login with an error
    // so the operator notices their env var is missing rather than the
    // dashboard being publicly accessible.
    const url = request.nextUrl.clone();
    url.pathname = LOGIN_PATH;
    url.searchParams.set("error", "not-configured");
    return NextResponse.redirect(url);
  }

  const cookie = request.cookies.get(ADMIN_COOKIE)?.value ?? "";
  if (!cookie || !constantTimeEqual(cookie, expected)) {
    const url = request.nextUrl.clone();
    url.pathname = LOGIN_PATH;
    url.searchParams.set("from", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Both the admin UI pages AND the /api/admin/* routes need the cookie
  // check. /api/admin/auth itself is allowed through inside `proxy()` so
  // the login flow can issue the cookie.
  //
  // The rest are deprecated APIs (keep in sync with apiPrefixes in
  // lib/deprecations.json — matchers must be literal, so they can't be
  // generated from that file). Kept narrow so normal traffic never runs
  // the proxy.
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    "/api/checkout/:path*",
    "/api/webhooks/:path*",
    "/api/convert/:path*",
    "/api/tools/html-to-image/:path*",
    "/api/search/suggest/:path*",
    "/api/business-card/:path*",
    "/api/poll/:path*",
    "/api/share/:path*",
    "/api/apps/reviews/:path*",
    "/api/email-signature/upload/:path*",
  ],
};
