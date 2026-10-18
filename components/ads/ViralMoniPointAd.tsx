"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

import type { AdFormat } from "@/components/ads/AdUnit";
import { cn } from "@/lib/utils";

/**
 * House ad for ViralMoniPoint (creator digital products). <AdUnit/> renders
 * this in place of the empty placeholder whenever AdSense isn't enabled, so
 * every <AdSlot/> on the site carries a sized banner until real ads take over.
 *
 * Brand palette: black / #FFCC00 yellow / #E8141B red — literals because they
 * belong to the partner, not to the UtilityApps theme.
 */
const BASE_URL = "https://viralmonipoint.com";

const PRODUCTS = [
  {
    src: "/partners/viralmonipoint/subscriber-growth-playbook.png",
    title: "The Subscriber Growth Playbook",
    tagline: "111 proven strategies",
  },
  {
    src: "/partners/viralmonipoint/faceless-channel-blueprint.png",
    title: "The Faceless Channel Blueprint",
    tagline: "14 lessons to monetization",
  },
  {
    src: "/partners/viralmonipoint/long-form-monetization.png",
    title: "Long Form Monetization",
    tagline: "Faceless AI niche videos, done for you",
  },
  {
    src: "/partners/viralmonipoint/idea-to-viral.png",
    title: "From Idea to Viral",
    tagline: "Build websites, apps & software with AI",
  },
  {
    src: "/partners/viralmonipoint/viral-to-paid.png",
    title: "From Viral to Paid",
    tagline: "AI automations that handle the rush",
  },
  {
    src: "/partners/viralmonipoint/watch-it-happen.png",
    title: "Watch It Happen",
    tagline: "Real subscriber growth, recorded live",
  },
] as const;

const ROTATE_MS = 5000;

function adHref(format: AdFormat) {
  const params = new URLSearchParams({
    utm_source: "utilityapps",
    utm_medium: "banner",
    utm_campaign: `house-${format}`,
  });
  return `${BASE_URL}/?${params}`;
}

function useRotation(count: number) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % count), ROTATE_MS);
    return () => window.clearInterval(id);
  }, [paused, count]);

  return {
    active,
    hoverProps: { onMouseEnter: () => setPaused(true), onMouseLeave: () => setPaused(false) },
  };
}

function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <rect width="64" height="64" rx="14" fill="#FFCC00" />
      <path
        d="M12 13.5c0-1.6 1.7-2.6 3.1-1.8l12.6 6.9c1.4.8 1.4 2.8 0 3.6l-12.6 6.9c-1.4.8-3.1-.2-3.1-1.8z"
        fill="#E8141B"
      />
      <path
        d="M18 31.5l7-2.9h4.4c.9 0 1.7.5 2.1 1.3l3.6 7.4 10.5-21.4c.4-.8 1.2-1.3 2.1-1.3h6.6c1.2 0 2 1.3 1.5 2.4L39.4 52.4c-.8 1.6-2.4 2.6-4.2 2.6h-4.3c-1.8 0-3.4-1-4.2-2.6l-9.1-19.2c-.3-.7 0-1.5.4-1.7z"
        fill="#0A0A0A"
      />
    </svg>
  );
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <Mark className={compact ? "h-8 w-8 shrink-0" : "h-10 w-10 shrink-0"} />
      <div className="leading-tight">
        <p className={cn("font-extrabold tracking-tight", compact ? "text-sm" : "text-base")}>
          ViralMoniPoint
        </p>
        <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-white/55">
          Creator Services
        </p>
      </div>
    </div>
  );
}

/** Cross-fading product artwork. Images are 2:1. */
function ProductSlides({ active, sizes, className }: { active: number; sizes: string; className?: string }) {
  return (
    <div className={cn("relative aspect-[2/1] overflow-hidden rounded-xl bg-black ring-1 ring-[#FFCC00]/50", className)}>
      {PRODUCTS.map((p, i) => (
        <Image
          key={p.src}
          src={p.src}
          alt={i === active ? `${p.title} — ${p.tagline}` : ""}
          fill
          sizes={sizes}
          className={cn(
            "object-cover transition-opacity duration-700",
            i === active ? "opacity-100" : "opacity-0",
          )}
        />
      ))}
    </div>
  );
}

function Cta({ label = "Explore products" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#FFCC00] px-4 py-2 text-xs font-bold text-black shadow-[0_0_20px_rgba(255,204,0,0.3)] transition group-hover:bg-[#ffd633] sm:text-sm">
      {label}
      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
    </span>
  );
}

function SponsoredTag() {
  return (
    <span className="absolute right-2 top-2 z-10 rounded-full bg-black/70 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white/75 ring-1 ring-white/15">
      Sponsored
    </span>
  );
}

const shell =
  "group relative block w-full overflow-hidden rounded-2xl border border-[#FFCC00]/40 text-white shadow-lg transition hover:border-[#FFCC00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCC00] focus-visible:ring-offset-2";

/** Leaderboard: wide and short (top / bottom slots). */
function Horizontal({ className }: { className?: string }) {
  const { active, hoverProps } = useRotation(PRODUCTS.length);
  const product = PRODUCTS[active];

  return (
    <a
      href={adHref("horizontal")}
      target="_blank"
      rel="sponsored noopener noreferrer"
      aria-label="ViralMoniPoint — digital products for creators and entrepreneurs (sponsored)"
      className={cn(shell, className)}
      style={{ backgroundColor: "#0A0A0A" }}
      {...hoverProps}
    >
      <span aria-hidden="true" className="pointer-events-none absolute -left-6 top-0 h-full w-12 -skew-x-[35deg] bg-[#FFCC00]" />
      <span aria-hidden="true" className="pointer-events-none absolute left-9 top-0 h-full w-1.5 -skew-x-[35deg] bg-[#FFCC00]" />
      <span aria-hidden="true" className="pointer-events-none absolute -right-16 top-0 hidden h-full w-[30%] -skew-x-[28deg] bg-[#FFCC00] md:block" />
      <SponsoredTag />

      <div className="relative flex items-center gap-4 py-4 pl-14 pr-4 sm:gap-6 sm:pl-20 sm:pr-6 md:min-h-[120px]">
        <div className="hidden shrink-0 lg:block">
          <Brand />
        </div>
        <div className="min-w-0 flex-1">
          <div className="lg:hidden">
            <Brand compact />
          </div>
          <p className="mt-2 text-base font-extrabold leading-tight tracking-tight sm:text-xl lg:mt-0">
            Grow &amp; monetize your <span className="text-[#FFCC00]">YouTube channel</span>
          </p>
          <p className="mt-1 truncate text-xs text-white/65 sm:text-sm">
            <span className="font-semibold text-white">{product.title}</span> · {product.tagline}
          </p>
          <div className="mt-3 md:hidden">
            <Cta />
          </div>
        </div>
        <div className="hidden shrink-0 items-center gap-5 md:flex">
          <ProductSlides active={active} sizes="200px" className="w-[180px] lg:w-[200px]" />
          <Cta />
        </div>
      </div>
    </a>
  );
}

/** Medium rectangle / in-article: image-led card. */
function Rectangle({ format, className }: { format: AdFormat; className?: string }) {
  const { active, hoverProps } = useRotation(PRODUCTS.length);
  const product = PRODUCTS[active];

  return (
    <a
      href={adHref(format)}
      target="_blank"
      rel="sponsored noopener noreferrer"
      aria-label="ViralMoniPoint — digital products for creators and entrepreneurs (sponsored)"
      className={cn(shell, className)}
      style={{ backgroundColor: "#0A0A0A" }}
      {...hoverProps}
    >
      <span aria-hidden="true" className="pointer-events-none absolute -right-20 top-0 hidden h-full w-[42%] -skew-x-[28deg] bg-[#FFCC00] sm:block" />
      <SponsoredTag />

      <div className="relative grid items-center gap-5 p-5 sm:min-h-[250px] sm:grid-cols-[1fr_1.15fr] sm:p-7">
        <div>
          <Brand />
          <p className="mt-4 text-xl font-extrabold leading-tight tracking-tight sm:text-2xl">
            Digital products for <span className="text-[#FFCC00]">creators &amp; entrepreneurs</span>
          </p>
          <p className="mt-2 text-xs font-medium text-white/65">
            Learn · Build · Automate · Grow · Monetize
          </p>
          <p className="mt-3 text-sm text-white/80">
            <span className="font-semibold text-white">{product.title}</span>
            <br />
            {product.tagline}
          </p>
          <div className="mt-4">
            <Cta />
          </div>
        </div>
        <ProductSlides
          active={active}
          sizes="(min-width: 640px) 420px, 100vw"
          className="order-first shadow-2xl sm:order-none"
        />
      </div>
    </a>
  );
}

/** Skyscraper: tall sidebar card. */
function Vertical({ className }: { className?: string }) {
  const { active, hoverProps } = useRotation(PRODUCTS.length);
  const product = PRODUCTS[active];

  return (
    <a
      href={adHref("vertical")}
      target="_blank"
      rel="sponsored noopener noreferrer"
      aria-label="ViralMoniPoint — digital products for creators and entrepreneurs (sponsored)"
      className={cn(shell, "flex min-h-[600px] flex-col", className)}
      style={{ backgroundColor: "#0A0A0A" }}
      {...hoverProps}
    >
      <span aria-hidden="true" className="pointer-events-none absolute -left-6 top-0 h-full w-10 -skew-x-[12deg] bg-[#FFCC00]" />
      <SponsoredTag />
      <div className="relative flex flex-1 flex-col gap-4 py-5 pl-9 pr-5">
        <Brand compact />
        <p className="text-xl font-extrabold leading-tight tracking-tight">
          Grow &amp; monetize your <span className="text-[#FFCC00]">YouTube channel</span>
        </p>
        <ul className="space-y-1 text-xs font-medium text-white/70">
          {["Learn", "Build", "Automate", "Grow", "Monetize"].map((p) => (
            <li key={p} className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-[#FFCC00]" />
              {p}
            </li>
          ))}
        </ul>
        <ProductSlides active={active} sizes="300px" />
        <p className="text-sm text-white/80">
          <span className="font-semibold text-white">{product.title}</span> — {product.tagline}
        </p>
        <div className="mt-auto">
          <Cta label="Explore" />
        </div>
      </div>
    </a>
  );
}

export function ViralMoniPointAd({ format, className }: { format: AdFormat; className?: string }) {
  if (format === "horizontal") return <Horizontal className={className} />;
  if (format === "vertical") return <Vertical className={className} />;
  return <Rectangle format={format} className={className} />;
}
