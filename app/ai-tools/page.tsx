import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Check, ChevronRight } from "lucide-react";

import { AdSlot } from "@/components/ads/AdSlot";
import { AiToolsDirectory } from "@/components/ai-tools/AiToolsDirectory";
import { ToolFAQ, type FAQItem } from "@/components/tools/ToolFAQ";
import { AI_TOOL_CATEGORIES, ALL_AI_TOOLS } from "@/lib/ai-tools";
import { generateBreadcrumbSchema, generateCollectionPageSchema, jsonLdString } from "@/lib/schema";
import { SITE_CONFIG } from "@/lib/utils";

const TITLE = "Free AI Tools Directory — Video, Image, Writing, Code & More";
const DESCRIPTION =
  "Find free AI tools by category: video generation, image generation and editing, writing, chatbots, code, voice, music, and more. Every listing offers genuine free access — no signup required to browse.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "free ai tools",
    "free ai video generator",
    "free ai image generator",
    "free ai writing tools",
    "ai tools directory",
    "best free ai tools",
  ],
  alternates: { canonical: "/ai-tools" },
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_CONFIG.url}/ai-tools`,
    siteName: SITE_CONFIG.name,
    images: [{ url: SITE_CONFIG.ogImage, width: 1200, height: 630, alt: TITLE }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [SITE_CONFIG.ogImage],
  },
};

const breadcrumbJsonLd = generateBreadcrumbSchema([
  { name: "Home", url: "/" },
  { name: "AI Tools", url: "/ai-tools" },
]);

const collectionJsonLd = generateCollectionPageSchema({
  name: "Free AI Tools Directory",
  description: DESCRIPTION,
  url: "/ai-tools",
  itemCount: ALL_AI_TOOLS.length,
});

const TRUST_ITEMS = ["Every tool genuinely offers free access", "No signup to browse", "Organized by what you're trying to do"];

const FAQS: FAQItem[] = [
  {
    q: "Are all of these tools really free?",
    a: "Every listing here offers real free access — either free forever with some limits, or a genuinely usable free tier, not just a time-limited trial. The \"free tier reality\" line on each listing tells you exactly what the free version includes and what's gated behind a paid plan.",
  },
  {
    q: "How is this different from the Apps directory?",
    a: "The Apps directory (/apps) compares paid business software by function — CRM, invoicing, HR. This directory is specifically free AI tools, organized by what kind of AI task you're doing — generating video, editing images, writing, and so on.",
  },
  {
    q: "How many AI tools are listed here?",
    a: `${ALL_AI_TOOLS.length} so far, across ${AI_TOOL_CATEGORIES.length} categories, with more added regularly as we research and verify new tools.`,
  },
  {
    q: "Do you get paid for these listings?",
    a: "Some links may be affiliate links where a relationship exists — that's disclosed on the individual tool's page when it applies. Most listings link straight to the tool with no commission involved. Being free to use is what gets a tool listed, not whether it pays us.",
  },
  {
    q: "Can I suggest a tool to add?",
    a: "Yes — reach out via the Contact page with the tool's name and what it does. We only add tools we're confident genuinely exist and offer real free access.",
  },
];

function DirectoryFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="h-12 animate-pulse rounded-xl bg-surface-100 dark:bg-surface-900" />
      <div className="mt-6 h-10 animate-pulse rounded-2xl bg-surface-100 dark:bg-surface-900" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-56 animate-pulse rounded-2xl bg-surface-100 dark:bg-surface-900" />
        ))}
      </div>
    </div>
  );
}

export default function AiToolsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(collectionJsonLd) }} />

      <section className="border-b border-surface-200 bg-gradient-to-b from-surface-50 to-white pb-10 pt-12 dark:border-surface-800 dark:from-surface-950 dark:to-surface-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="text-sm text-surface-500 dark:text-surface-400">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href="/" className="hover:text-surface-700 dark:hover:text-surface-200">
                  Home
                </Link>
              </li>
              <ChevronRight className="h-3.5 w-3.5 text-surface-400" />
              <li className="font-medium text-surface-700 dark:text-surface-200" aria-current="page">
                AI Tools
              </li>
            </ol>
          </nav>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-surface-900 sm:text-5xl dark:text-white">
            Free AI tools, organized by what you&apos;re trying to do
          </h1>
          <p className="mt-3 max-w-2xl text-base text-surface-600 dark:text-surface-300">
            {ALL_AI_TOOLS.length}+ free AI tools across {AI_TOOL_CATEGORIES.length} categories — video
            generation, image generation and editing, writing, chatbots, code, voice, and more. No
            signup to browse.
          </p>

          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-surface-700 dark:text-surface-200">
            {TRUST_ITEMS.map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-success-600 dark:text-success-400" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <AdSlot position="top" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Suspense fallback={<DirectoryFallback />}>
          <AiToolsDirectory />
        </Suspense>
      </div>

      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <AdSlot position="mid" />
      </div>

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ToolFAQ items={FAQS} title="AI Tools FAQ" heading="Common questions about this directory" centered />
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <AdSlot position="bottom" />
      </div>
    </>
  );
}
