// Pure types + static reference data for the Free AI Tools directory. No
// React here — see lib/ai-tools/index.ts for the aggregation layer.
//
// Deliberately separate from lib/apps/ (the business-software directory,
// which has its own smaller "AI Tools" category for B2B AI products like
// ChatGPT Enterprise). This directory is organized by AI task — video
// generation, image editing, etc. — not business function, and every
// listing here is free to use in some form, so there's no VERIFY-sentinel
// pricing gate: verification here means "this tool is real and genuinely
// offers free access," confirmed at research time, not a dated re-check
// against a live pricing page. Free-tier terms on AI products change fast
// enough that a stale "verified" date would be misleading either way —
// freeTierNote is written to age reasonably even if the exact limits drift.

export interface AiToolListing {
  id: string;
  name: string;
  tagline: string;
  description: string;
  logoUrl: string;
  website: string;
  /** Non-null only once a real affiliate/referral relationship exists —
   *  see components/apps/AffiliateCTA.tsx for the identical pattern this
   *  mirrors. Null for every listing until one is actually set up. */
  affiliateUrl: string | null;

  category: string; // one of AI_TOOL_CATEGORIES' ids
  useCases: string[];
  /** Where it runs: "web", "ios", "android", "chrome-extension", "api",
   *  "desktop", "discord", "figma-plugin", etc. — free text, not an enum,
   *  since AI tools ship in far more varied surfaces than SaaS platforms. */
  platforms: string[];

  pricingModel: "free" | "freemium";
  /** Qualitative, not a numeric pricing table — e.g. "Free forever with a
   *  visible watermark; paid plans remove it and unlock 4K export." */
  freeTierNote: string;

  keyFeatures: string[];
  bestFor: string[];

  trending: boolean;
  editorsPick: boolean;

  /** Funnel to our own free tools where genuinely relevant — same idea as
   *  AppListing.relatedUtilityAppsTools. Empty array is fine and common. */
  relatedUtilityAppsTools: string[];
}

export interface AiToolCategory {
  id: string;
  name: string;
  description: string;
}

// Additional categories drop into this array (and get their own
// lib/ai-tools/data/<category>.ts file) as the directory grows.
export const AI_TOOL_CATEGORIES: AiToolCategory[] = [
  {
    id: "video-generation",
    name: "AI Video Generation",
    description:
      "Turn a text prompt or a still image into video — from short social clips to full text-to-video scenes.",
  },
  {
    id: "image-generation",
    name: "AI Image Generation",
    description:
      "Generate original images from a text prompt — art, product shots, illustrations, and photorealistic scenes.",
  },
  {
    id: "image-editing",
    name: "AI Image Editing",
    description:
      "Edit existing photos with AI — remove backgrounds, upscale, retouch, restyle, or swap out parts of an image.",
  },
  {
    id: "writing-copywriting",
    name: "AI Writing & Copywriting",
    description:
      "Draft, edit, and polish text — blog posts, marketing copy, emails, and everyday writing help.",
  },
  {
    id: "chatbots-assistants",
    name: "AI Chatbots & Assistants",
    description:
      "General-purpose conversational AI — ask questions, brainstorm, get help with tasks, or build a custom chatbot.",
  },
  {
    id: "code-dev",
    name: "AI Code & Developer Tools",
    description:
      "Write, complete, explain, and debug code with AI — in-editor assistants, code chat, and app-building copilots.",
  },
  {
    id: "voice-audio-tts",
    name: "AI Voice, Audio & Text-to-Speech",
    description:
      "Turn text into natural speech, clone a voice, transcribe audio, or clean up a recording.",
  },
  {
    id: "music-generation",
    name: "AI Music Generation",
    description:
      "Generate original music and songs from a text prompt or a hummed melody — instrumentals, full tracks, and vocals.",
  },
  {
    id: "3d-avatar",
    name: "AI 3D & Avatar Generation",
    description:
      "Generate 3D models, talking avatars, and digital humans — for games, video, and virtual presenters.",
  },
  {
    id: "presentations",
    name: "AI Presentation & Slide Makers",
    description:
      "Turn an outline or prompt into a designed slide deck — presentations, pitch decks, and one-pagers.",
  },
  {
    id: "research-search",
    name: "AI Research & Search",
    description:
      "Search, summarize, and synthesize information — answer-engine search, paper summarizers, and research assistants.",
  },
  {
    id: "automation",
    name: "AI Automation & Agents",
    description:
      "Connect apps and automate multi-step workflows with AI — including autonomous agents that carry out tasks on their own.",
  },
  {
    id: "design",
    name: "AI Design Tools",
    description:
      "AI-assisted graphic design, UI design, and logo/brand generation — from a prompt to an editable design file.",
  },
  {
    id: "marketing",
    name: "AI Marketing Tools",
    description:
      "AI for ads, SEO, social content, and campaign ideas — built specifically for marketing workflows.",
  },
  {
    id: "productivity",
    name: "AI Productivity Tools",
    description:
      "AI note-taking, meeting summaries, scheduling, and everyday task assistants that don't fit neatly elsewhere.",
  },
  {
    id: "education",
    name: "AI Education & Learning Tools",
    description:
      "AI tutors, study aids, flashcard generators, and tools built for learning and teaching.",
  },
  {
    id: "resume-career",
    name: "AI Resume & Career Tools",
    description:
      "AI resume builders, cover letter writers, interview prep, and job-search assistants.",
  },
  {
    id: "translation",
    name: "AI Translation & Language Tools",
    description:
      "Translate text and speech, and get AI help learning or practicing a new language.",
  },
  {
    id: "data-analytics",
    name: "AI Data & Analytics Tools",
    description:
      "Ask questions of your data in plain English, generate charts, and get AI help with spreadsheets and analysis.",
  },
];
