// Fits AI-generated images into a story.
//   node scripts/import-art.mjs musa incoming/musa
// For each file named after a slot (cover.png, 01.jpg, 07-fg.png …) in the input folder:
//   - crops/resizes it to the slot's shape (see docs/art-style.md) and writes
//     public/art/<id>/<slot>/full.webp (+ fg.webp for a transparent "<slot>-fg" cut-out)
//   - points that slot's `layers` at the new files in every locale's YAML.
// Slots without a new image keep their current layers.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { join, parse as parsePath } from 'node:path';
import sharp from 'sharp';
import { parse } from 'yaml';

const [id = 'musa', dir = `incoming/${id}`] = process.argv.slice(2);
const SIZES = { square: [1600, 2000], wide: [2400, 1350], tall: [1350, 2400] };

// Slot → shape, from the English story (all locales share the same art).
const story = parse(readFileSync(`src/content/stories/en/${id}.yaml`, 'utf8'));
const shapes = { cover: 'wide' };
let n = 0;
for (const ch of story.chapters) for (const p of ch.panels) shapes[String(++n).padStart(2, '0')] = p.shape ?? 'square';

const files = readdirSync(dir).filter((f) => /\.(png|jpe?g|webp|avif)$/i.test(f));
const done = {};
for (const f of files) {
  const m = parsePath(f).name.toLowerCase().match(/^(cover|\d{1,2})(-fg)?$/);
  if (!m) { console.warn(`skip ${f}: name it cover.png, 01.png … or 01-fg.png`); continue; }
  const slot = m[1] === 'cover' ? 'cover' : m[1].padStart(2, '0');
  if (!shapes[slot]) { console.warn(`skip ${f}: story has no slot ${slot}`); continue; }
  const [w, h] = SIZES[shapes[slot]];
  const out = `public/art/${id}/${slot}`;
  mkdirSync(out, { recursive: true });
  const name = m[2] ? 'fg' : 'full';
  // Cover: centre crop so phones keep the subject; panels: smart crop on the most interesting area.
  const position = slot === 'cover' || m[2] ? 'centre' : sharp.strategy.attention;
  await sharp(join(dir, f)).rotate()
    .resize(w, h, { fit: 'cover', position })
    .webp({ quality: 80, effort: 5, alphaQuality: 90 })
    .toFile(join(out, `${name}.webp`));
  if (name === 'full') {
    // Small copy for the timeline hover card, and a JPEG backdrop for the link-preview image.
    await sharp(join(out, 'full.webp')).resize(640).webp({ quality: 75 }).toFile(join(out, 'thumb.webp'));
    if (slot === 'cover') await sharp(join(out, 'full.webp')).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 82 }).toFile(join(out, 'og.jpg'));
  }
  const kb = Math.round(statSync(join(out, `${name}.webp`)).size / 1024);
  console.log(`${f} → ${out}/${name}.webp  ${w}×${h}  ${kb} KB${kb > 350 ? '  (heavy: consider a simpler image)' : ''}`);
  (done[slot] ??= new Set()).add(name);
}

// Rewrite the layers line of each updated slot in every locale file (keeps comments and formatting).
const locales = readdirSync('src/content/stories').filter((l) => existsSync(`src/content/stories/${l}/${id}.yaml`));
for (const l of locales) {
  const path = `src/content/stories/${l}/${id}.yaml`;
  let text = readFileSync(path, 'utf8');
  for (const [slot, names] of Object.entries(done)) {
    const hasFull = names.has('full') || existsSync(`public/art/${id}/${slot}/full.webp`);
    if (!hasFull) continue; // a cut-out alone needs its background first
    const layers = [`/art/${id}/${slot}/full.webp`];
    if (existsSync(`public/art/${id}/${slot}/fg.webp`)) layers.push(`/art/${id}/${slot}/fg.webp`);
    // Either flow style `layers: [a, b]` or block style `layers:` followed by `- a` lines.
    const flow = new RegExp(`layers: \\[[^\\]]*/art/${id}/${slot}/[^\\]]*\\]`);
    const block = new RegExp(`layers:\\n((?:[ \\t]*- ['"]?/art/${id}/${slot}/[^\\n]*\\n)+)`);
    if (flow.test(text)) text = text.replace(flow, `layers: [${layers.join(', ')}]`);
    else if (block.test(text)) text = text.replace(block, (_, items) => {
      const indent = items.match(/^[ \t]*/)[0];
      return `layers:\n${layers.map((x) => `${indent}- ${x}\n`).join('')}`;
    });
    else console.warn(`${path}: no layers entry for ${slot}`);
  }
  writeFileSync(path, text);
}
console.log(`updated ${Object.keys(done).length} slot(s) in ${locales.join(', ')}`);
