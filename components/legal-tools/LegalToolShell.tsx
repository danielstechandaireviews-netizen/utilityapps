import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, ScrollText, Scale, ShieldAlert } from "lucide-react";

import { AdSlot } from "@/components/ads/AdSlot";
import { ToolCard } from "@/components/tools/ToolCard";
import { ToolFAQ, type FAQItem } from "@/components/tools/ToolFAQ";
import { ToolRatingBadge } from "@/components/tools/ToolRatingBadge";
import { ToolVsLinks } from "@/components/tools/ToolVsLinks";
import { ToolIcon } from "@/lib/icons";
import {
  LEGAL_TOOL_PUBLISHED,
  getLegalFeatureList,
  getLegalHowTo,
  type HowToStep,
} from "@/lib/legalFaqs";
import { TOOLS, TOOLS_BY_ID } from "@/lib/tools";
import {
  getCachedToolRating,
  toAggregateRatingSchema,
  type ToolRatingSummary,
} from "@/lib/toolRating";
import { SITE_CONFIG, cn } from "@/lib/utils";

interface LegalToolShellProps {
  toolId: string;
  title: string;
  description: string;
  children: ReactNode;
  seoContent?: ReactNode;
  faqItems?: FAQItem[];
  howToSteps?: HowToStep[];
  className?: string;
}

const TRUST_BADGES = [
  { icon: ScrollText, label: "PDF + Word output" },
  { icon: Scale, label: "Template — not legal advice" },
] as const;

function getRelatedLegalTools(currentId: string) {
  return TOOLS.filter((t) => t.category === "Legal Tools" && t.id !== currentId);
}

export async function LegalToolShell({
  toolId,
  title,
  description,
  children,
  seoContent,
  faqItems,
  howToSteps,
  className,
}: LegalToolShellProps) {
  const tool = TOOLS_BY_ID[toolId];
  const related = getRelatedLegalTools(toolId);
  const steps = howToSteps ?? getLegalHowTo(toolId);
  const rating = await getCachedToolRating(toolId);

  return (
    <div className={cn("mx-auto w-full max-w-5xl px-4 py-10 sm:py-14", className)}>
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1 text-xs text-surface-500 dark:text-surface-400"
      >
        <Link href="/" className="hover:text-primary-600 dark:hover:text-primary-400">
          Home
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/tools" className="hover:text-primary-600 dark:hover:text-primary-400">
          Tools
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link
          href="/tools/categories/legal-tools"
          className="hover:text-primary-600 dark:hover:text-primary-400"
        >
          Legal Tools
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="font-medium text-surface-700 dark:text-surface-200">{title}</span>
      </nav>

      <header className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
        <span
          aria-hidden="true"
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-700 to-indigo-800 text-white shadow-md"
        >
          <ToolIcon name={tool?.icon ?? "Scale"} className="h-7 w-7" />
        </span>
        <div className="flex-1 space-y-3">
          <h1 className="text-3xl font-bold tracking-tight text-surface-900 sm:text-4xl dark:text-white">
            {title}
          </h1>
          <p className="max-w-2xl text-base text-surface-600 dark:text-surface-300">
            {description}
          </p>
          <ul className="flex flex-wrap items-center gap-2">
            {rating && (
              <li>
                <ToolRatingBadge rating={rating} />
              </li>
            )}
            {TRUST_BADGES.map((badge) => (
              <li
                key={badge.label}
                className="inline-flex items-center gap-1.5 rounded-full bg-surface-100 px-2.5 py-1 text-[11px] font-semibold text-surface-700 dark:bg-surface-800 dark:text-surface-200"
              >
                <badge.icon className="h-3 w-3 text-blue-700 dark:text-blue-300" />
                {badge.label}
              </li>
            ))}
          </ul>
        </div>
      </header>

      {/* Persistent, prominent disclaimer — required for every legal tool. */}
      <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
        <p>
          <strong>This is a template, not legal advice.</strong> The document is generated entirely
          in your browser from a generic template — UtilityApps does not review it, and we are not
          a law firm. Before signing, filing, or sending it, have it reviewed by an attorney
          licensed in your jurisdiction. Laws differ between countries, states, and even cities.
        </p>
      </div>

      <AdSlot position="top" />

      <section className="mt-4">{children}</section>

      <AdSlot position="bottom" />

      {seoContent && (
        <section className="prose prose-surface mt-12 max-w-none dark:prose-invert">
          {seoContent}
        </section>
      )}

      {faqItems && faqItems.length > 0 && (
        <div className="mt-12">
          <ToolFAQ items={faqItems} />
        </div>
      )}

      <ToolVsLinks toolId={toolId} />

      {related.length > 0 && (
        <section className="mt-14 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                More legal tools
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-surface-900 sm:text-3xl dark:text-white">
                Related tools
              </h2>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((t) => (
              <ToolCard key={t.id} tool={t} />
            ))}
          </div>
        </section>
      )}

      <SeoSchemas
        toolId={toolId}
        title={title}
        description={description}
        steps={steps}
        rating={rating}
      />
    </div>
  );
}

function SeoSchemas({
  toolId,
  title,
  description,
  steps,
  rating,
}: {
  toolId: string;
  title: string;
  description: string;
  steps: HowToStep[];
  rating: ToolRatingSummary | null;
}) {
  const base = SITE_CONFIG.url;
  const tool = TOOLS_BY_ID[toolId];
  const longDescription = tool?.longDescription || description;
  const featureList = getLegalFeatureList(toolId);

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
      { "@type": "ListItem", position: 2, name: "Tools", item: `${base}/tools` },
      {
        "@type": "ListItem",
        position: 3,
        name: "Legal Tools",
        item: `${base}/tools/categories/legal-tools`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: title,
        item: `${base}/tools/${toolId}`,
      },
    ],
  };

  const software = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${base}/tools/${toolId}`,
    name: title,
    description: longDescription,
    url: `${base}/tools/${toolId}`,
    applicationCategory: "BusinessApplication",
    applicationSubCategory: "Legal Document Generator",
    operatingSystem: "Web Browser",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    featureList,
    ...(rating && { aggregateRating: toAggregateRatingSchema(rating) }),
    screenshot: `${base}/api/og?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}&type=legal-tool`,
    softwareVersion: "1.0",
    datePublished: LEGAL_TOOL_PUBLISHED,
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
    },
  };

  const howTo =
    steps.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: `How to use ${title}`,
          description: longDescription,
          step: steps.map((s, i) => ({
            "@type": "HowToStep",
            position: i + 1,
            name: s.name,
            text: s.text,
          })),
        }
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(software).replace(/</g, "\\u003c"),
        }}
      />
      {howTo && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(howTo).replace(/</g, "\\u003c"),
          }}
        />
      )}
    </>
  );
}
