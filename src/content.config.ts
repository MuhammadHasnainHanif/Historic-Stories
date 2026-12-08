import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** One illustration, made of 1–3 layers (back → front) that move at different speeds while scrolling. */
const art = z.object({
  layers: z.array(z.string()).min(1).max(3),
  alt: z.string(),
  /** Prompt used (or to be used) to generate the final AI artwork for this panel. */
  prompt: z.string().optional(),
});

const panel = z.object({
  art,
  /** square = 4:5 (default), wide = 16:9, tall = 9:16 */
  shape: z.enum(['square', 'wide', 'tall']).default('square'),
  /** Narration boxes, shown one after another as the reader scrolls. */
  narration: z.array(z.string()).default([]),
  /** Qur'an reference such as "28:7" or "26:61-62"; text is filled in at build time. */
  ayah: z.string().optional(),
});

const chapter = z.object({
  /** Must match an episode id in src/data/prophets.ts */
  episode: z.string(),
  title: z.string(),
  panels: z.array(panel).min(1),
});

const stories = defineCollection({
  // Files live at src/content/stories/<locale>/<prophet-id>.yaml → entry id "<locale>/<prophet-id>"
  loader: glob({ pattern: '**/*.yaml', base: './src/content/stories' }),
  schema: z.object({
    section: z.enum(['prophets', 'wars', 'politics', 'epidemics', 'disasters']).default('prophets'),
    prophet: z.string(),
    title: z.string(),
    subtitle: z.string(),
    description: z.string().max(200),
    cover: art,
    chapters: z.array(chapter).min(1),
    lessons: z.array(z.string()).default([]),
    sources: z.array(z.string()).min(1),
    note: z.string().optional(),
  }),
});

export const collections = { stories };
