import type { MetadataRoute } from "next";

import { SITE_CONFIG } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /embeds/ is legacy static tool bundles — full standalone exports
        // of a different, since-retired product (off-brand canonical URLs,
        // their own about/contact/privacy/blog pages). Noindex'd on
        // 2026-07-19; enough time has passed for it to drop out of Google's
        // index, so it's now safe to block crawling outright, including for
        // Mediapartners-Google (AdSense's own reviewer, which noindex alone
        // doesn't stop from reading page content for policy evaluation).
        // The live iframe widgets keep working for real visitors — robots.txt
        // only governs crawlers, not the browser requests that render them.
        disallow: ["/api/", "/admin/", "/saved", "/unsubscribe", "/embeds/"],
      },
      // Explicit allow blocks for the major search + AI crawlers. Same rules
      // as the wildcard, but listed separately so it's clear we welcome them
      // (and easy to tighten per-bot later without touching the wildcard).
      { userAgent: "Googlebot", allow: "/", disallow: ["/api/", "/admin/", "/embeds/"] },
      { userAgent: "Bingbot", allow: "/", disallow: ["/api/", "/admin/", "/embeds/"] },
      { userAgent: "DuckDuckBot", allow: "/", disallow: ["/api/", "/admin/", "/embeds/"] },
      { userAgent: "GPTBot", allow: "/", disallow: ["/api/", "/admin/", "/embeds/"] },
      { userAgent: "Claude-Web", allow: "/", disallow: ["/api/", "/admin/", "/embeds/"] },
      { userAgent: "ClaudeBot", allow: "/", disallow: ["/api/", "/admin/", "/embeds/"] },
      { userAgent: "PerplexityBot", allow: "/", disallow: ["/api/", "/admin/", "/embeds/"] },
      { userAgent: "anthropic-ai", allow: "/", disallow: ["/api/", "/admin/", "/embeds/"] },
      // AdSense's crawler — noindex alone doesn't stop it from evaluating
      // page content for ad-policy review, only this does.
      { userAgent: "Mediapartners-Google", allow: "/", disallow: ["/api/", "/admin/", "/embeds/"] },
    ],
    sitemap: `${SITE_CONFIG.url}/sitemap.xml`,
    host: SITE_CONFIG.url,
  };
}
