import Link from "next/link";

import { AiToolLogo } from "@/components/ai-tools/AiToolLogo";
import type { AiToolListing } from "@/lib/ai-tools";

export function AiToolCard({ tool }: { tool: AiToolListing }) {
  return (
    <Link
      href={`/ai-tools/${tool.id}`}
      className="group flex h-full flex-col rounded-2xl border border-surface-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-card-hover dark:border-surface-800 dark:bg-surface-900 dark:hover:border-primary-700"
    >
      <div className="flex items-center gap-3">
        <AiToolLogo tool={tool} />
        <span className="min-w-0 truncate text-sm font-semibold text-surface-900 group-hover:text-primary-600 dark:text-white dark:group-hover:text-primary-400">
          {tool.name}
        </span>
      </div>
      <p className="mt-3 line-clamp-2 text-xs text-surface-600 dark:text-surface-400">{tool.tagline}</p>
      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        <span className="rounded-full bg-success-50 px-2 py-0.5 text-[10px] font-semibold text-success-700 dark:bg-success-500/10 dark:text-success-300">
          {tool.pricingModel === "free" ? "Free" : "Free tier"}
        </span>
        {tool.editorsPick && (
          <span className="rounded-full bg-accent-50 px-2 py-0.5 text-[10px] font-semibold text-accent-700 dark:bg-accent-500/10 dark:text-accent-300">
            Editor&apos;s Pick
          </span>
        )}
      </div>
    </Link>
  );
}
