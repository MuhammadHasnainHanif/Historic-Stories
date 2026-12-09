# Historic Stories

History told as illustrated, scroll-driven stories. You browse a histography-style timeline of
dots and open any story as a vertical scroll comic.

Phase 1: **Stories of the Prophets**. All 25 prophets named in the Qur’an are on the timeline,
and **Musa (AS)** is the complete pilot story. Wars, Politics, Epidemics and Disasters are
shown as “coming soon”.

Languages: English, Urdu (RTL) and Arabic (RTL).

## Run it

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/, deploy to Netlify, Vercel, Cloudflare Pages, etc.
```

## How it is organised

| Path | What it is |
|---|---|
| `src/data/prophets.ts` | The 25 prophets: order, names, one-line hooks and episodes (en/ur/ar). Each episode becomes a dot on the timeline. |
| `src/content/stories/<locale>/<prophet>.yaml` | A story: chapters → panels (art layers, narration boxes, Qur’an reference), lessons, sources. |
| `src/components/TimelineField.astro` | The histography-style timeline (pan, zoom, hover and tap cards, minimap). |
| `src/pages/[lang]/prophets/[id].astro` + `src/scripts/reader.ts` | The scroll-comic reader: parallax layers, captions, progress bar, share buttons and exporting a panel as a share image. |
| `src/lib/quran.ts` | Loads Qur’an text at build time from the `quran-json` package. Stories only store references such as `"26:61-62"`. |
| `src/pages/og/[id].png.ts` | Social preview images generated at build time. |
| `src/i18n/ui.ts` | Interface text in the three languages. |
| `scripts/make-placeholders.mjs` | Generates the temporary SVG art. |
| `scripts/prompt-sheet.mjs` | `npm run prompts -- <id>`: builds the ready-to-paste image prompt sheet in `docs/prompts/`. |
| `scripts/import-art.mjs` | `npm run import-art -- <id> incoming/<id>`: fits generated images into the story. |
| `docs/art-style.md` | Rules and prompts for the AI artwork. |

## Adding a story

1. Copy `src/content/stories/en/musa.yaml` to `src/content/stories/en/<prophet-id>.yaml`.
2. Each chapter’s `episode` must be an episode id from `src/data/prophets.ts`. The build fails if it isn’t.
3. Give a Qur’an reference as `ayah: "20:12"`. The Arabic text and the translation are filled in automatically:
   Saheeh International for English, Maududi for Urdu.
4. Create the art following `docs/art-style.md` (prompt sheet → generate → `npm run import-art`).
5. For a translation, add `src/content/stories/ur/<prophet-id>.yaml` (same structure). Until a translation
   exists, the Urdu and Arabic pages show the English narration with a notice. The interface,
   chapter titles and Qur’an verses are already localised.

## Content rules

- Prophets are never drawn. See `docs/art-style.md`.
- Stories follow the Qur’an and authentic hadith. Isra’iliyyat details are left out, and every story lists its sources.
- The Urdu and Arabic interface text and hooks should be reviewed by a native speaker.

## Before going live

- Set the real domain in `astro.config.mjs` (`site`). It is used for canonical links, share links and preview images.
