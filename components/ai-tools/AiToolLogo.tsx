import Image from "next/image";

import type { AiToolListing } from "@/lib/ai-tools";

/** Identical pattern to components/apps/AppLogo.tsx — Google's favicon
 *  service keyed off each tool's own website domain, with a colored-initial
 *  fallback for the rare listing without a resolvable logoUrl. */
export function AiToolLogo({ tool, size = 40 }: { tool: AiToolListing; size?: number }) {
  if (tool.logoUrl.startsWith("http")) {
    return (
      <span
        className="flex shrink-0 items-center justify-center rounded-xl border border-surface-200 bg-white p-1.5 dark:border-surface-800 dark:bg-surface-950"
        style={{ width: size, height: size }}
      >
        <Image
          src={tool.logoUrl}
          alt=""
          width={size}
          height={size}
          className="h-full w-full object-contain"
        />
      </span>
    );
  }
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 font-bold text-white"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      aria-hidden="true"
    >
      {tool.name.charAt(0)}
    </span>
  );
}
