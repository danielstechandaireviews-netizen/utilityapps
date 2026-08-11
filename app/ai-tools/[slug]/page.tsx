import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, ChevronRight } from "lucide-react";

import { AdSlot } from "@/components/ads/AdSlot";
import { AiToolLogo } from "@/components/ai-tools/AiToolLogo";
import { StartFreeFunnel } from "@/components/apps/StartFreeFunnel";
import { ToolFAQ, type FAQItem } from "@/components/tools/ToolFAQ";
import { AI_TOOL_CATEGORIES, ALL_AI_TOOLS, getAiToolById, type AiToolListing } from "@/lib/ai-tools";
import { generateAiToolSchema, generateBreadcrumbSchema, jsonLdString } from "@/lib/schema";
import { TOOLS_BY_ID } from "@/lib/tools";
import { SITE_CONFIG } from "@/lib/utils";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return ALL_AI_TOOLS.map((tool) => ({ slug: tool.id }));
}

export async function generateMetadata({ params }: RouteParams): Promise<Metadata> {
  const { slug } = await params;
  const tool = getAiToolById(slug);
  if (!tool) return { title: "Tool not found" };

  const title = `${tool.name} — Free AI Tool: Features, Free Tier & Alternatives`;
  const description = `${tool.tagline} ${tool.freeTierNote}`;
  const url = `${SITE_CONFIG.url}/ai-tools/${tool.id}`;

  return {
    title,
    description,
    keywords: [tool.name, `${tool.name} free`, `${tool.name} alternatives`, `free ${tool.category.replace(/-/g, " ")} ai tool`],
    alternates: { canonical: `/ai-tools/${tool.id}` },
    openGraph: {
      type: "website",
      title,
      description,
      url,
      siteName: SITE_CONFIG.name,
      images: [{ url: SITE_CONFIG.ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [SITE_CONFIG.ogImage] },
  };
}

function ScriptJsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(data) }} />;
}

function buildFAQs(tool: AiToolListing): FAQItem[] {
  return [
    {
      q: `Is ${tool.name} free?`,
      a: `Yes — ${tool.freeTierNote}`,
    },
    {
      q: `What is ${tool.name} best for?`,
      a: tool.bestFor.length > 0 ? tool.bestFor.join(" ") : `See the key features above for what ${tool.name} does well.`,
    },
    {
      q: `What platforms does ${tool.name} run on?`,
      a: `${tool.name} is available on: ${tool.platforms.join(", ")}.`,
    },
  ];
}

export default async function AiToolPage({ params }: RouteParams) {
  const { slug } = await params;
  const tool = getAiToolById(slug);
  if (!tool) notFound();

  const category = AI_TOOL_CATEGORIES.find((c) => c.id === tool.category);
  const alternatives = ALL_AI_TOOLS.filter((t) => t.category === tool.category && t.id !== tool.id).slice(0, 4);
  const funnelTools = tool.relatedUtilityAppsTools
    .map((id) => TOOLS_BY_ID[id])
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const faqs = buildFAQs(tool);

  const breadcrumb = [
    { name: "Home", url: "/" },
    { name: "AI Tools", url: "/ai-tools" },
    ...(category ? [{ name: category.name, url: `/ai-tools?category=${category.id}` }] : []),
    { name: tool.name, url: `/ai-tools/${tool.id}` },
  ];

  return (
    <>
      <ScriptJsonLd data={generateBreadcrumbSchema(breadcrumb)} />
      <ScriptJsonLd data={generateAiToolSchema(tool)} />

      <div className="mx-auto max-w-4xl px-4 pb-20 pt-8 sm:px-6">
        <nav aria-label="Breadcrumb" className="text-sm text-surface-500 dark:text-surface-400">
          <ol className="flex flex-wrap items-center gap-1.5">
            {breadcrumb.slice(0, -1).map((item) => (
              <li key={item.url + item.name} className="flex items-center gap-1.5">
                <Link href={item.url} className="hover:text-surface-700 dark:hover:text-surface-200">
                  {item.name}
                </Link>
                <ChevronRight className="h-3.5 w-3.5 text-surface-400" />
              </li>
            ))}
            <li className="font-medium text-surface-700 dark:text-surface-200" aria-current="page">
              {tool.name}
            </li>
          </ol>
        </nav>

        <header className="mt-6">
          <div className="flex items-start gap-4">
            <AiToolLogo tool={tool} size={56} />
            <div className="min-w-0 flex-1">
              {category && (
                <Link
                  href={`/ai-tools?category=${category.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400"
                >
                  {category.name}
                </Link>
              )}
              <h1 className="mt-1 text-3xl font-bold tracking-tight text-surface-900 sm:text-4xl dark:text-white">
                {tool.name}
              </h1>
              <p className="mt-2 max-w-2xl text-base text-surface-600 dark:text-surface-300">{tool.tagline}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-success-50 px-2.5 py-0.5 text-xs font-semibold text-success-700 dark:bg-success-500/10 dark:text-success-300">
              {tool.pricingModel === "free" ? "Free" : "Free tier"}
            </span>
            {tool.platforms.map((p) => (
              <span
                key={p}
                className="rounded-full border border-surface-200 px-2.5 py-0.5 text-xs capitalize text-surface-600 dark:border-surface-800 dark:text-surface-400"
              >
                {p}
              </span>
            ))}
          </div>
        </header>

        <AdSlot position="top" />

        <section className="mt-8 rounded-2xl border-2 border-primary-200 bg-primary-50/50 p-6 dark:border-primary-700/40 dark:bg-primary-500/10">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-700 dark:text-primary-300">
            What it does
          </p>
          <p className="mt-2 text-base leading-relaxed text-surface-900 dark:text-white">{tool.description}</p>
        </section>

        <section className="mt-6 rounded-2xl border border-surface-200 bg-white p-6 text-center dark:border-surface-800 dark:bg-surface-900">
          <a
            href={tool.affiliateUrl ?? tool.website}
            target="_blank"
            rel={tool.affiliateUrl ? "nofollow sponsored noopener noreferrer" : "noopener noreferrer"}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary-500 to-accent-500 px-6 py-3 text-base font-semibold text-white shadow-glow transition hover:from-primary-600 hover:to-accent-600"
          >
            Visit {tool.name}
            <ArrowUpRight className="h-4 w-4" />
          </a>
          <p className="mt-3 max-w-md text-xs text-surface-500 dark:text-surface-400">
            {tool.affiliateUrl
              ? "Affiliate link — we may earn a commission. It doesn't affect our listing."
              : `This is a direct link to ${tool.name} — we don't currently earn anything from it.`}
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold tracking-tight text-surface-900 dark:text-white">Free tier reality</h2>
          <p className="mt-2 text-sm leading-relaxed text-surface-700 dark:text-surface-300">{tool.freeTierNote}</p>
        </section>

        <AdSlot position="mid" />

        <section className="mt-10 grid gap-6 sm:grid-cols-2">
          <div>
            <h2 className="text-lg font-bold text-surface-900 dark:text-white">Key features</h2>
            <ul className="mt-3 space-y-2 text-sm text-surface-700 dark:text-surface-200">
              {tool.keyFeatures.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-lg font-bold text-surface-900 dark:text-white">Best for</h2>
            <ul className="mt-3 space-y-2 text-sm text-surface-700 dark:text-surface-200">
              {tool.bestFor.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        </section>

        <StartFreeFunnel
          tools={funnelTools}
          introText={`Want something that never needs an account? Try our own free tools first.`}
          className="mt-10"
        />

        {alternatives.length > 0 && (
          <section className="mt-10">
            <h2 className="text-lg font-bold text-surface-900 dark:text-white">Alternatives</h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {alternatives.map((alt) => (
                <li key={alt.id}>
                  <Link
                    href={`/ai-tools/${alt.id}`}
                    className="group flex h-full flex-col gap-2 rounded-2xl border border-surface-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-card-hover dark:border-surface-800 dark:bg-surface-900 dark:hover:border-primary-700"
                  >
                    <div className="flex items-center gap-2">
                      <AiToolLogo tool={alt} size={28} />
                      <span className="text-sm font-semibold text-surface-900 group-hover:text-primary-600 dark:text-white dark:group-hover:text-primary-400">
                        {alt.name}
                      </span>
                    </div>
                    <p className="text-xs text-surface-600 dark:text-surface-400">{alt.tagline}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <AdSlot position="bottom" />

        <div className="mt-10">
          <ToolFAQ items={faqs} title={`${tool.name} FAQ`} />
        </div>
      </div>
    </>
  );
}
