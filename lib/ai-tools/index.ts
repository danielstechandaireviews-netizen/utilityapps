import Fuse from "fuse.js";

import { THREE_D_AVATAR_TOOLS } from "./data/3d-avatar";
import { AUTOMATION_TOOLS } from "./data/automation";
import { CHATBOTS_ASSISTANTS_TOOLS } from "./data/chatbots-assistants";
import { CODE_DEV_TOOLS } from "./data/code-dev";
import { DATA_ANALYTICS_AI_TOOLS } from "./data/data-analytics";
import { DESIGN_AI_TOOLS } from "./data/design";
import { EDUCATION_AI_TOOLS } from "./data/education";
import { IMAGE_EDITING_TOOLS } from "./data/image-editing";
import { IMAGE_GENERATION_TOOLS } from "./data/image-generation";
import { MARKETING_AI_TOOLS } from "./data/marketing";
import { MUSIC_GENERATION_TOOLS } from "./data/music-generation";
import { PRESENTATIONS_TOOLS } from "./data/presentations";
import { PRODUCTIVITY_AI_TOOLS } from "./data/productivity";
import { RESEARCH_SEARCH_TOOLS } from "./data/research-search";
import { RESUME_CAREER_TOOLS } from "./data/resume-career";
import { TRANSLATION_AI_TOOLS } from "./data/translation";
import { VIDEO_GENERATION_TOOLS } from "./data/video-generation";
import { VOICE_AUDIO_TTS_TOOLS } from "./data/voice-audio-tts";
import { WRITING_COPYWRITING_TOOLS } from "./data/writing-copywriting";
import type { AiToolListing } from "./types";

// Aggregates every category data file into one array. New categories drop
// in here as `...NEW_CATEGORY_TOOLS` — nothing else in this module changes.
// Every listing is published as soon as it's in a data file — there's no
// isPricingVerified()-style gate like lib/apps/index.ts, because this
// directory doesn't track dated pricing facts (see the note atop
// lib/ai-tools/types.ts for why).
export const ALL_AI_TOOLS: AiToolListing[] = [
  ...VIDEO_GENERATION_TOOLS,
  ...IMAGE_GENERATION_TOOLS,
  ...IMAGE_EDITING_TOOLS,
  ...WRITING_COPYWRITING_TOOLS,
  ...CHATBOTS_ASSISTANTS_TOOLS,
  ...CODE_DEV_TOOLS,
  ...VOICE_AUDIO_TTS_TOOLS,
  ...MUSIC_GENERATION_TOOLS,
  ...THREE_D_AVATAR_TOOLS,
  ...PRESENTATIONS_TOOLS,
  ...RESEARCH_SEARCH_TOOLS,
  ...AUTOMATION_TOOLS,
  ...DESIGN_AI_TOOLS,
  ...MARKETING_AI_TOOLS,
  ...PRODUCTIVITY_AI_TOOLS,
  ...EDUCATION_AI_TOOLS,
  ...RESUME_CAREER_TOOLS,
  ...TRANSLATION_AI_TOOLS,
  ...DATA_ANALYTICS_AI_TOOLS,
];

export const ALL_AI_TOOLS_BY_ID: Record<string, AiToolListing> = Object.fromEntries(
  ALL_AI_TOOLS.map((tool) => [tool.id, tool])
);

export function getAiToolById(id: string): AiToolListing | undefined {
  return ALL_AI_TOOLS_BY_ID[id];
}

export function getAiToolsByCategory(category: string): AiToolListing[] {
  return ALL_AI_TOOLS.filter((tool) => tool.category === category);
}

export function getTrendingAiTools(): AiToolListing[] {
  return ALL_AI_TOOLS.filter((tool) => tool.trending);
}

export function getAiToolsEditorsPicks(): AiToolListing[] {
  return ALL_AI_TOOLS.filter((tool) => tool.editorsPick);
}

export interface AiToolFilters {
  category?: string;
  pricingModel?: string;
}

export function filterAiTools(filters: AiToolFilters): AiToolListing[] {
  return ALL_AI_TOOLS.filter((tool) => {
    if (filters.category && tool.category !== filters.category) return false;
    if (filters.pricingModel && tool.pricingModel !== filters.pricingModel) return false;
    return true;
  });
}

const SEARCH_OPTIONS = {
  includeScore: true,
  threshold: 0.35,
  keys: [
    { name: "name", weight: 0.4 },
    { name: "tagline", weight: 0.25 },
    { name: "keyFeatures", weight: 0.2 },
    { name: "useCases", weight: 0.15 },
  ],
};

/** Fuzzy search over name/tagline/features/useCases. */
export function searchAiTools(query: string): AiToolListing[] {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const fuse = new Fuse(ALL_AI_TOOLS, SEARCH_OPTIONS);
  return fuse.search(trimmed).map((result) => result.item);
}

export * from "./types";
