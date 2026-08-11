"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Search, X } from "lucide-react";

import { AiToolLogo } from "@/components/ai-tools/AiToolLogo";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  AI_TOOL_CATEGORIES,
  ALL_AI_TOOLS,
  searchAiTools,
  type AiToolListing,
} from "@/lib/ai-tools";
import { cn } from "@/lib/utils";

const TOOLS_PAGE = 12;

interface FilterState {
  q: string;
  category: string | null;
}

function stateFromParams(params: URLSearchParams): FilterState {
  const categoryParam = params.get("category");
  const category = AI_TOOL_CATEGORIES.some((c) => c.id === categoryParam) ? categoryParam : null;
  return { q: params.get("q") ?? "", category };
}

function paramsFromState(state: FilterState): string {
  const params = new URLSearchParams();
  if (state.q.trim()) params.set("q", state.q.trim());
  if (state.category) params.set("category", state.category);
  return params.toString();
}

function matchesFilters(tool: AiToolListing, filters: FilterState): boolean {
  if (filters.category && tool.category !== filters.category) return false;
  return true;
}

function ChipToggle({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition",
        active
          ? "border-primary-500 bg-primary-500 text-white"
          : "border-surface-200 bg-white text-surface-700 hover:border-primary-300 hover:text-primary-700 dark:border-surface-800 dark:bg-surface-900 dark:text-surface-200 dark:hover:border-primary-700 dark:hover:text-primary-300"
      )}
    >
      {children}
    </button>
  );
}

function AiToolCardFull({ tool }: { tool: AiToolListing }) {
  const category = AI_TOOL_CATEGORIES.find((c) => c.id === tool.category);
  return (
    <article className="flex h-full flex-col rounded-2xl border border-surface-200 bg-white p-5 transition hover:border-primary-300 hover:shadow-card-hover dark:border-surface-800 dark:bg-surface-900 dark:hover:border-primary-700">
      <div className="flex items-start gap-3">
        <AiToolLogo tool={tool} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-surface-900 dark:text-white">{tool.name}</h3>
          <p className="line-clamp-2 text-sm text-surface-600 dark:text-surface-400">{tool.tagline}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {category && (
          <span className="rounded-full bg-surface-100 px-2.5 py-1 text-xs font-semibold text-surface-700 dark:bg-surface-800 dark:text-surface-200">
            {category.name}
          </span>
        )}
        <span className="rounded-full bg-success-50 px-2.5 py-1 text-xs font-semibold text-success-700 dark:bg-success-500/10 dark:text-success-300">
          {tool.pricingModel === "free" ? "Free" : "Free tier"}
        </span>
        {tool.editorsPick && (
          <span className="rounded-full bg-accent-50 px-2.5 py-1 text-xs font-semibold text-accent-700 dark:bg-accent-500/10 dark:text-accent-300">
            Editor&apos;s Pick
          </span>
        )}
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-surface-700 dark:text-surface-300">{tool.freeTierNote}</p>

      <div className="mt-4 flex items-center justify-between border-t border-surface-100 pt-4 dark:border-surface-800">
        <Link
          href={`/ai-tools/${tool.id}`}
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
        >
          Read more
          <ArrowUpRight className="h-4 w-4" />
        </Link>
        <a
          href={tool.affiliateUrl ?? tool.website}
          target="_blank"
          rel={tool.affiliateUrl ? "nofollow sponsored noopener noreferrer" : "noopener noreferrer"}
          className="inline-flex items-center gap-1 text-sm font-semibold text-surface-700 hover:text-primary-600 dark:text-surface-200 dark:hover:text-primary-400"
        >
          Visit site
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
    </article>
  );
}

export function AiToolsDirectory() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState<FilterState>(() => stateFromParams(searchParams));

  useEffect(() => {
    const qs = paramsFromState(filters);
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, pathname]);

  useEffect(() => {
    if (window.location.hash !== "#ai-tools-results") return;
    const t = setTimeout(() => {
      document.getElementById("ai-tools-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
    return () => clearTimeout(t);
  }, []);

  const base = filters.q.trim() ? searchAiTools(filters.q) : ALL_AI_TOOLS;
  const filtered = base.filter((t) => matchesFilters(t, filters));

  const filterKey = JSON.stringify(filters);
  const [visibleCount, setVisibleCount] = useState(TOOLS_PAGE);
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    setVisibleCount(TOOLS_PAGE);
  }
  const visible = filtered.slice(0, visibleCount);

  const activeCategory = filters.category
    ? AI_TOOL_CATEGORIES.find((c) => c.id === filters.category)
    : null;

  return (
    <div id="ai-tools-results" className="scroll-mt-24">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400" />
          <input
            type="search"
            value={filters.q}
            onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
            placeholder="Search 500+ free AI tools…"
            className="w-full rounded-xl border border-surface-300 bg-white py-2.5 pl-9 pr-3 text-sm text-surface-900 dark:border-surface-700 dark:bg-surface-900 dark:text-white"
          />
        </div>
        {(filters.q || filters.category) && (
          <button
            type="button"
            onClick={() => setFilters({ q: "", category: null })}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-surface-300 px-3 py-2.5 text-sm font-medium text-surface-600 hover:bg-surface-100 dark:border-surface-700 dark:text-surface-300 dark:hover:bg-surface-800"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>

      <div className="mt-4 -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <ChipToggle active={!filters.category} onClick={() => setFilters((f) => ({ ...f, category: null }))}>
          All categories
        </ChipToggle>
        {AI_TOOL_CATEGORIES.map((cat) => (
          <ChipToggle
            key={cat.id}
            active={filters.category === cat.id}
            onClick={() => setFilters((f) => ({ ...f, category: f.category === cat.id ? null : cat.id }))}
          >
            {cat.name.replace("AI ", "")}
          </ChipToggle>
        ))}
      </div>

      <p className="mt-4 text-sm text-surface-500 dark:text-surface-400">
        {filtered.length} tool{filtered.length === 1 ? "" : "s"} match your filters
        {activeCategory ? ` in ${activeCategory.name}` : ""}
      </p>

      {filtered.length === 0 ? (
        <EmptyState
          title="No tools match yet"
          description="Try a different search term or category — new tools are added regularly."
        />
      ) : (
        <>
          <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((tool) => (
              <li key={tool.id}>
                <AiToolCardFull tool={tool} />
              </li>
            ))}
          </ul>

          {visibleCount < filtered.length && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + TOOLS_PAGE)}
                className="rounded-xl border border-surface-300 px-5 py-2.5 text-sm font-semibold text-surface-700 transition hover:bg-surface-100 dark:border-surface-700 dark:text-surface-200 dark:hover:bg-surface-800"
              >
                Load More Tools
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
