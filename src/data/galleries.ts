// Creative galleries shown inside case studies (rendered by CreativesGallery.astro).
// Images live in src/assets/<folder>/; a missing file name fails the build.
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/{genimage,taskscribe}/*.webp', { eager: true });
const pic = (folder: string, name: string) => {
  const f = files[`../assets/${folder}/${name}.webp`];
  if (!f) throw new Error(`Gallery image not found: src/assets/${folder}/${name}.webp`);
  return f.default;
};

export type GalleryItem = { src: ImageMetadata; alt: string; tag?: string };
export type GalleryGroup = {
  label: string;
  line: string;
  // row: snap-scroll row with desktop arrows · masonry: 2/3 columns · trio: 3 columns, row on mobile · quad: 2/4 columns
  layout: 'row' | 'masonry' | 'trio' | 'quad';
  items: GalleryItem[];
};

const gi = (name: string, alt: string, tag?: string): GalleryItem => ({ src: pic('genimage', name), alt, tag });
const storeCover = gi('store-cover-en', 'Play Store cover, English: "AI Image Generator" over a woman with a white wolf');

export const genimage: GalleryGroup[] = [
  { label: 'Play Store screenshots', line: "Store screenshots for the app's main features.", layout: 'row', items: [
    storeCover,
    gi('store-ai-photoshoot-en', 'Play Store screenshot, English: AI Photoshoot, before and after on a phone'),
    gi('store-viral-video-en', 'Play Store screenshot, English: AI Viral Video Engine on a phone'),
    gi('store-ai-viral-videos-en', 'Play Store screenshot, English: AI Viral Videos on a phone'),
    gi('store-reimagine-en', 'Play Store screenshot, English: Reimagine Your Photos with AI'),
    gi('store-old-memories-en', 'Play Store screenshot, English: Relive Your Old Memories'),
    gi('store-upscale-en', 'Play Store screenshot, English: Upscale Images, before and after'),
  ] },
  { label: 'Localization', line: 'The same assets, rebuilt for each market, across five languages.', layout: 'masonry', items: [
    { ...storeCover, tag: 'EN' },
    gi('loc-cover-de', 'Store cover, German: "KI-Bildgenerator"', 'DE'),
    gi('loc-cover-fr', 'Store cover, French: "Générateur d\'Images IA"', 'FR'),
    gi('loc-cover-pt', 'Store cover, Portuguese: "Gerador de Imagens com IA"', 'PT'),
    gi('loc-ai-photoshoot-es', 'Store screenshot, Spanish: "Sesión de Fotos con IA"', 'ES'),
    gi('loc-ai-photoshoot-fr-story', 'Story-format screenshot, French: "Séance Photo IA"', 'FR'),
    gi('loc-viral-video-engine-de', 'Store screenshot, German: "KI-Viral-Video-Engine"', 'DE'),
  ] },
  { label: 'Ad creatives', line: 'Creatives for paid campaigns on Meta and Google, in square and story formats.', layout: 'masonry', items: [
    gi('ad-veo-video', 'Square ad: "Create Unlimited Video with Veo"'),
    gi('ad-veo-video-story', 'Story ad: "Create Unlimited Video with Veo"'),
    gi('ad-motion-effect', 'Square ad: "Create Motion Effect in Seconds"'),
    gi('ad-viral-video', 'Square ad: "Viral Video in Seconds"'),
    gi('ad-relive-memories', 'Square ad: "Relive Your Old Memories", an old photo brought to colour'),
    gi('ad-muscle-effect', 'Square ad: "AI Muscle Effect"'),
  ] },
  { label: 'Campaigns and in-app visuals', line: "A seasonal Mother's Day campaign, a paywall visual and a feature creative.", layout: 'trio', items: [
    gi('campaign-mothers-day', "Mother's Day campaign visual with four family scenes"),
    gi('paywall-visual', 'Paywall visual: a collage of AI-generated scenes'),
    gi('feature-tattoo', 'Feature creative: "Ink Your Imagination", AI tattoo generator'),
  ] },
];

const ts = (name: string, alt: string, tag?: string): GalleryItem => ({ src: pic('taskscribe', name), alt, tag });

export const taskscribe: GalleryGroup[] = [
  { label: 'Screenshot set', line: 'Store screenshots, one feature per screen.', layout: 'row', items: [
    ts('01-ai-summaries', 'Taskscribe store screenshot: "Instant AI summaries", a meeting summary over the app'),
    ts('02-smart-summaries', 'Taskscribe store screenshot: "Smart summaries in seconds", an AI summary with action items'),
    ts('03-notes-to-action', 'Taskscribe store screenshot: "From notes to action instantly", a note turned into tasks'),
    ts('04-checklists', 'Taskscribe store screenshot: "Turn thoughts into actionable checklists"'),
    ts('05-deadlines', 'Taskscribe store screenshot: "Stay on top of deadlines", a calendar date picker'),
    ts('06-focus-mode', 'Taskscribe store screenshot: "Stay focused on what matters", focus mode'),
    ts('07-empty-state', 'Taskscribe store screenshot: "Start simple. Stay organized.", the empty state'),
  ] },
  { label: 'Iterations', line: 'Several versions of one screen before settling.', layout: 'quad', items: [
    ts('iter-1-all-in-one', 'Version 1: "Your Tasks. Notes. Recordings. All In One Place." with task, checklist and recording cards', 'v1'),
    ts('iter-2-record-ideas', 'Version 2: the same headline with a "Record Ideas Instantly" recorder screen', 'v2'),
    ts('iter-3-record-ideas', 'Version 3: the same headline with a simplified recorder screen', 'v3'),
    ts('iter-4-record-ideas-android', 'Version 4: "Record Ideas Instantly" in an Android phone frame', 'v4'),
  ] },
];
