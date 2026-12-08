#!/usr/bin/env node
/**
 * Generates stylised, layered placeholder SVG art for the Musa pilot story.
 * Each scene is split into 3 transparent layers (bg, mid, fg) so the story reader
 * can parallax them while scrolling. Replace with AI-generated art later
 * (see docs/art-style.md). Prophets are never drawn.
 *
 *   node scripts/make-placeholders.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public', 'art', 'musa');

const SIZES = { square: [800, 1000], wide: [1600, 900], tall: [900, 1600] };
const GOLD = '#e8b64c';

// ---------- deterministic random ----------
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// ---------- svg helpers ----------
const svg = (W, H, body, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">` +
  `<defs>${defs}<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>` +
  `<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs>${body}</svg>`;

const lin = (id, stops, vertical = true) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">` +
  stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('') +
  `</linearGradient>`;
const rad = (id, stops) =>
  `<radialGradient id="${id}">` +
  stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('') +
  `</radialGradient>`;

const sky = (W, H, top, bottom, mid) => ({
  defs: lin('sky', mid ? [[0, top], [0.55, mid], [1, bottom]] : [[0, top], [1, bottom]]),
  body: `<rect width="${W}" height="${H}" fill="url(#sky)"/>`,
});

function stars(W, H, n, seed, maxY = 0.6) {
  const r = rng(seed);
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * H * maxY, rr = r() * 1.8 + 0.4;
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(2)}" fill="#fff" opacity="${(0.3 + r() * 0.7).toFixed(2)}"/>`;
  }
  return s;
}

const glowOrb = (x, y, r, color, id) => ({
  defs: rad(id, [[0, color, 0.9], [0.35, color, 0.35], [1, color, 0]]),
  body: `<circle cx="${x}" cy="${y}" r="${r * 3}" fill="url(#${id})"/><circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`,
});

function ridge(W, H, baseY, amp, color, seed, points = 8, opacity = 1) {
  const r = rng(seed);
  let d = `M0 ${H} L0 ${baseY}`;
  const step = W / points;
  for (let i = 0; i <= points; i++) {
    const x = i * step, y = baseY - r() * amp;
    const cx = x - step / 2;
    d += ` Q${cx.toFixed(0)} ${(y - amp * 0.3).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)}`;
  }
  d += ` L${W} ${H} Z`;
  return `<path d="${d}" fill="${color}" opacity="${opacity}"/>`;
}

function dunes(W, H, baseY, color, seed, amp = 60) {
  const r = rng(seed);
  let d = `M0 ${H} L0 ${baseY}`;
  let x = 0;
  while (x < W) {
    const w = 200 + r() * 300;
    d += ` Q${(x + w / 2).toFixed(0)} ${(baseY - amp - r() * amp).toFixed(0)} ${(x + w).toFixed(0)} ${baseY + (r() - 0.5) * 30}`;
    x += w;
  }
  return `<path d="${d} L${W} ${H} Z" fill="${color}"/>`;
}

const pyramid = (x, y, s, c, shade) =>
  `<polygon points="${x - s},${y} ${x},${y - s * 0.95} ${x + s},${y}" fill="${c}"/>` +
  `<polygon points="${x},${y - s * 0.95} ${x + s},${y} ${x + s * 0.25},${y}" fill="${shade}"/>`;

const palm = (x, y, h, c) => {
  let s = `<path d="M${x} ${y} Q${x + 8} ${y - h / 2} ${x + 4} ${y - h}" stroke="${c}" stroke-width="${h / 22}" fill="none"/>`;
  for (const a of [-70, -35, 0, 35, 70, 110, -110]) {
    const rad = ((a - 90) * Math.PI) / 180;
    const ex = x + 4 + Math.cos(rad) * h * 0.4, ey = y - h + Math.sin(rad) * h * 0.25 + h * 0.12;
    s += `<path d="M${x + 4} ${y - h} Q${(x + 4 + ex) / 2} ${y - h - h * 0.12} ${ex} ${ey}" stroke="${c}" stroke-width="${h / 30}" fill="none" stroke-linecap="round"/>`;
  }
  return s;
};

const house = (x, y, w, h, c, lamp = false) =>
  `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${c}"/>` +
  `<rect x="${x - 4}" y="${y - h - 8}" width="${w + 8}" height="10" fill="${c}"/>` +
  `<rect x="${x + w * 0.38}" y="${y - h * 0.55}" width="${w * 0.24}" height="${h * 0.3}" fill="${lamp ? '#ffcf6e' : '#0a0a14'}"/>` +
  (lamp ? `<circle cx="${x + w * 0.5}" cy="${y - h * 0.4}" r="${w * 0.7}" fill="#ffb84d" opacity="0.18" filter="url(#blur)"/>` : '');

function village(W, baseY, c, seed, lampIndex = -1, count = 9) {
  const r = rng(seed);
  let s = '';
  for (let i = 0; i < count; i++) {
    const w = 70 + r() * 70, h = 60 + r() * 80;
    const x = (i / count) * W + r() * 20;
    s += house(x, baseY + r() * 10, w, h, c, i === lampIndex);
  }
  return s;
}

function reeds(x0, x1, baseY, h, c, seed) {
  const r = rng(seed);
  let s = '';
  for (let x = x0; x < x1; x += 6 + r() * 10) {
    const hh = h * (0.5 + r() * 0.6), lean = (r() - 0.5) * 40;
    s += `<path d="M${x.toFixed(0)} ${baseY} Q${(x + lean / 2).toFixed(0)} ${(baseY - hh / 2).toFixed(0)} ${(x + lean).toFixed(0)} ${(baseY - hh).toFixed(0)}" stroke="${c}" stroke-width="3" fill="none"/>`;
    if (r() > 0.6) s += `<ellipse cx="${(x + lean).toFixed(0)}" cy="${(baseY - hh).toFixed(0)}" rx="10" ry="16" fill="${c}"/>`;
  }
  return s;
}

const water = (W, H, y, top, bottom, id = 'water') => ({
  defs: lin(id, [[0, top], [1, bottom]]),
  body: `<rect x="0" y="${y}" width="${W}" height="${H - y}" fill="url(#${id})"/>`,
});

function ripples(W, y0, y1, c, seed, n = 30) {
  const r = rng(seed);
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = y0 + r() * (y1 - y0), w = 30 + r() * 120;
    s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q${w / 2} -6 ${w} 0" stroke="${c}" stroke-width="2" fill="none" opacity="${(0.25 + r() * 0.5).toFixed(2)}"/>`;
  }
  return s;
}

const chest = (x, y, s) =>
  `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="${s * 0.45}" rx="${s * 1.3}" ry="${s * 0.18}" fill="#000" opacity="0.25"/>` +
  `<rect x="${-s}" y="${-s * 0.35}" width="${s * 2}" height="${s * 0.75}" rx="${s * 0.08}" fill="#8a5a2b"/>` +
  `<path d="M${-s} ${-s * 0.35} Q0 ${-s * 0.85} ${s} ${-s * 0.35} Z" fill="#a06a35"/>` +
  `<rect x="${-s}" y="${-s * 0.05}" width="${s * 2}" height="${s * 0.08}" fill="${GOLD}" opacity="0.8"/></g>`;

/** Faceless robed figure; scale s, colour c. */
const figure = (x, y, s, c) =>
  `<g transform="translate(${x} ${y})"><circle cx="0" cy="${-s * 1.55}" r="${s * 0.28}" fill="${c}"/>` +
  `<path d="M${-s * 0.45} 0 L${-s * 0.25} ${-s * 1.25} Q0 ${-s * 1.4} ${s * 0.25} ${-s * 1.25} L${s * 0.45} 0 Z" fill="${c}"/></g>`;

function crowd(W, y, n, s, c, seed, x0 = 0, x1 = W) {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < n; i++) out += figure(x0 + r() * (x1 - x0), y + r() * s * 0.6, s * (0.8 + r() * 0.4), c);
  return out;
}

const prostrate = (x, y, s, c) =>
  `<g transform="translate(${x} ${y})"><path d="M${-s * 1.2} 0 Q${-s} ${-s * 0.9} 0 ${-s * 0.8} Q${s * 0.8} ${-s * 0.7} ${s * 1.1} 0 Z" fill="${c}"/>` +
  `<circle cx="${s * 1.15}" cy="${-s * 0.12}" r="${s * 0.22}" fill="${c}"/></g>`;

const tree = (x, y, h, c) =>
  `<path d="M${x} ${y} L${x - 6} ${y - h * 0.6} L${x + 6} ${y - h * 0.6} Z" fill="${c}"/>` +
  `<ellipse cx="${x}" cy="${y - h * 0.7}" rx="${h * 0.7}" ry="${h * 0.16}" fill="${c}"/>` +
  `<ellipse cx="${x + h * 0.1}" cy="${y - h * 0.82}" rx="${h * 0.45}" ry="${h * 0.12}" fill="${c}"/>`;

const sheep = (x, y, s, c = '#efe6d2') =>
  `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="${s}" ry="${s * 0.6}" fill="${c}"/>` +
  `<ellipse cx="${s * 0.95}" cy="${-s * 0.15}" rx="${s * 0.3}" ry="${s * 0.22}" fill="#3a2f28"/>` +
  `<rect x="${-s * 0.6}" y="${s * 0.4}" width="${s * 0.12}" height="${s * 0.5}" fill="#3a2f28"/>` +
  `<rect x="${s * 0.45}" y="${s * 0.4}" width="${s * 0.12}" height="${s * 0.5}" fill="#3a2f28"/></g>`;

function flock(x0, x1, y, n, s, seed) {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < n; i++) out += sheep(x0 + r() * (x1 - x0), y + r() * s * 2, s * (0.8 + r() * 0.4));
  return out;
}

const fire = (x, y, s) =>
  `<circle cx="${x}" cy="${y - s}" r="${s * 4}" fill="#ffae42" opacity="0.35" filter="url(#blur)"/>` +
  `<path d="M${x - s} ${y} Q${x - s * 1.2} ${y - s * 1.4} ${x} ${y - s * 2.6} Q${x + s * 1.3} ${y - s * 1.3} ${x + s} ${y} Z" fill="#ff8a1f"/>` +
  `<path d="M${x - s * 0.5} ${y} Q${x - s * 0.6} ${y - s * 0.9} ${x} ${y - s * 1.7} Q${x + s * 0.7} ${y - s * 0.8} ${x + s * 0.5} ${y} Z" fill="#ffe07a"/>`;

function rays(x, y, W, H, c, n = 9, opacity = 0.12) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (0.15 + (0.7 * i) / (n - 1));
    const len = Math.max(W, H) * 1.5;
    const a1 = a - 0.03, a2 = a + 0.03;
    s += `<polygon points="${x},${y} ${x + Math.cos(a1) * len},${y + Math.sin(a1) * len} ${x + Math.cos(a2) * len},${y + Math.sin(a2) * len}" fill="${c}" opacity="${opacity}"/>`;
  }
  return s;
}

function columns(W, H, n, c, top, bottom, cap = GOLD) {
  let s = '';
  const w = W / (n * 2.2);
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * (W / n) - w / 2;
    s += `<rect x="${x}" y="${top}" width="${w}" height="${bottom - top}" fill="${c}"/>` +
      `<rect x="${x - w * 0.15}" y="${top}" width="${w * 1.3}" height="${w * 0.35}" fill="${cap}" opacity="0.7"/>` +
      `<rect x="${x + w * 0.2}" y="${top + w}" width="${w * 0.08}" height="${bottom - top - w * 1.5}" fill="#000" opacity="0.15"/>`;
  }
  return s;
}

const crown = (x, y, s, c = GOLD) =>
  `<g transform="translate(${x} ${y})"><path d="M${-s * 0.5} 0 L${-s * 0.35} ${-s * 1.6} Q0 ${-s * 2.1} ${s * 0.35} ${-s * 1.6} L${s * 0.5} 0 Z" fill="${c}"/>` +
  `<rect x="${-s * 0.55}" y="${-s * 0.15}" width="${s * 1.1}" height="${s * 0.2}" fill="#b8862b"/>` +
  `<path d="M0 ${-s * 1.2} q${s * 0.3} -${s * 0.2} ${s * 0.15} -${s * 0.45}" stroke="#2a6fb0" stroke-width="${s * 0.08}" fill="none"/></g>`;

function snakeRopes(W, y0, y1, n, c, seed) {
  const r = rng(seed);
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = y0 + r() * (y1 - y0), w = 60 + r() * 80, a = 8 + r() * 12;
    s += `<path d="M${x} ${y} q${w / 4} -${a} ${w / 2} 0 t${w / 2} 0" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  }
  return s;
}

const serpent = (x, y, s, c) =>
  `<path d="M${x - s * 2} ${y} C${x - s * 1.4} ${y - s} ${x - s * 0.6} ${y + s} ${x} ${y} S${x + s * 1.2} ${y - s} ${x + s * 1.6} ${y - s * 0.4}" stroke="${c}" stroke-width="${s * 0.28}" fill="none" stroke-linecap="round"/>` +
  `<ellipse cx="${x + s * 1.75}" cy="${y - s * 0.5}" rx="${s * 0.3}" ry="${s * 0.2}" fill="${c}"/>` +
  `<path d="M${x - s * 2.6} ${y + s * 0.2} q${s * 0.4} -${s * 0.5} ${s * 0.8} 0 M${x + s * 2.1} ${y - s * 1} q${s * 0.3} ${s * 0.2} ${s * 0.6} -${s * 0.2}" stroke="#fff5d6" stroke-width="3" fill="none" opacity="0.6"/>`;

const tablets = (x, y, s) =>
  `<circle cx="${x}" cy="${y - s}" r="${s * 2.5}" fill="#fff2c4" opacity="0.4" filter="url(#blur)"/>` +
  [-1, 1].map((d) => `<path d="M${x + d * s * 0.55 - s * 0.5} ${y} L${x + d * s * 0.55 - s * 0.5} ${y - s * 1.6} Q${x + d * s * 0.55} ${y - s * 2.1} ${x + d * s * 0.55 + s * 0.5} ${y - s * 1.6} L${x + d * s * 0.55 + s * 0.5} ${y} Z" fill="#d9d2c0" stroke="#9e9480" stroke-width="3"/>` +
    [0.5, 0.75, 1, 1.25].map((k) => `<line x1="${x + d * s * 0.55 - s * 0.32}" y1="${y - s * k}" x2="${x + d * s * 0.55 + s * 0.32}" y2="${y - s * k}" stroke="#8a806b" stroke-width="3"/>`).join('')).join('');

const calf = (x, y, s) =>
  `<circle cx="${x}" cy="${y - s}" r="${s * 2.2}" fill="${GOLD}" opacity="0.25" filter="url(#blur)"/>` +
  `<rect x="${x - s * 1.3}" y="${y}" width="${s * 2.6}" height="${s * 0.5}" fill="#6d6152"/>` +
  `<ellipse cx="${x}" cy="${y - s * 0.9}" rx="${s}" ry="${s * 0.5}" fill="${GOLD}"/>` +
  [-0.7, -0.35, 0.35, 0.7].map((d) => `<rect x="${x + d * s - s * 0.08}" y="${y - s * 0.6}" width="${s * 0.16}" height="${s * 0.6}" fill="#c99a35"/>`).join('') +
  `<ellipse cx="${x + s * 1.05}" cy="${y - s * 1.25}" rx="${s * 0.35}" ry="${s * 0.28}" fill="${GOLD}"/>` +
  `<path d="M${x + s * 0.9} ${y - s * 1.45} q-${s * 0.1} -${s * 0.35} ${s * 0.15} -${s * 0.4} M${x + s * 1.2} ${y - s * 1.45} q${s * 0.1} -${s * 0.35} -${s * 0.15} -${s * 0.4}" stroke="#c99a35" stroke-width="${s * 0.08}" fill="none"/>`;

function footprints(points, c) {
  let s = '';
  points.forEach(([x, y], i) => {
    const off = i % 2 ? 8 : -8;
    s += `<ellipse cx="${x + off}" cy="${y}" rx="5" ry="9" fill="${c}" opacity="0.7"/>`;
  });
  return s;
}

const cradle = (x, y, s) =>
  `<path d="M${x - s} ${y - s * 0.5} Q${x} ${y + s * 0.4} ${x + s} ${y - s * 0.5} L${x + s * 0.9} ${y - s * 0.6} Q${x} ${y + s * 0.1} ${x - s * 0.9} ${y - s * 0.6} Z" fill="#b08a5a"/>` +
  `<path d="M${x - s * 0.9} ${y - s * 0.55} Q${x} ${y - s * 0.75} ${x + s * 0.9} ${y - s * 0.55}" stroke="#f5ead2" stroke-width="${s * 0.15}" fill="none"/>` +
  `<path d="M${x - s * 1.1} ${y + s * 0.25} Q${x} ${y + s * 0.55} ${x + s * 1.1} ${y + s * 0.25}" stroke="#8a6a40" stroke-width="${s * 0.08}" fill="none"/>`;

const jar = (x, y, s) =>
  `<path d="M${x - s * 0.5} ${y} Q${x - s * 0.9} ${y - s} ${x - s * 0.3} ${y - s * 1.5} L${x + s * 0.3} ${y - s * 1.5} Q${x + s * 0.9} ${y - s} ${x + s * 0.5} ${y} Z" fill="#a4562c"/>` +
  `<path d="M${x - s * 0.1} ${y - s * 1.4} l${s * 0.15} ${s * 0.5} l-${s * 0.2} ${s * 0.4}" stroke="#3a1d0e" stroke-width="3" fill="none"/>` +
  `<ellipse cx="${x + s * 1.3}" cy="${y - s * 0.05}" rx="${s * 0.6}" ry="${s * 0.1}" fill="#6a3a1a" opacity="0.5"/>`;

const tent = (x, y, s, c, lamp = true) =>
  `<polygon points="${x - s},${y} ${x},${y - s * 0.8} ${x + s},${y}" fill="${c}"/>` +
  (lamp ? `<polygon points="${x - s * 0.15},${y} ${x},${y - s * 0.35} ${x + s * 0.15},${y}" fill="#ffcf6e"/><circle cx="${x}" cy="${y - s * 0.1}" r="${s * 0.5}" fill="#ffb84d" opacity="0.2" filter="url(#blur)"/>` : '');

function chariots(W, y, n, s, c, seed, x0, x1) {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), yy = y + r() * s;
    out += `<g transform="translate(${x} ${yy})"><rect x="${-s * 0.6}" y="${-s * 0.8}" width="${s * 1.2}" height="${s * 0.5}" fill="${c}"/>` +
      `<circle cx="0" cy="${-s * 0.2}" r="${s * 0.3}" fill="none" stroke="${c}" stroke-width="4"/>` +
      `<line x1="${s * 0.2}" y1="${-s * 0.8}" x2="${s * 0.5}" y2="${-s * 1.9}" stroke="${c}" stroke-width="3"/>` +
      `<path d="M${-s * 0.6} ${-s * 0.6} q-${s * 0.6} -${s * 0.3} -${s * 1.3} 0 l${s * 0.1} ${s * 0.5} l${s * 0.6} 0" fill="${c}"/></g>`;
  }
  return out;
}

function ash(W, H, n, seed, c = '#cfc8bb') {
  const r = rng(seed);
  let s = '';
  for (let i = 0; i < n; i++) s += `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * H * 0.8).toFixed(0)}" r="${(1 + r() * 3).toFixed(1)}" fill="${c}" opacity="${(0.3 + r() * 0.5).toFixed(2)}"/>`;
  return s;
}

const dust = (x, y, w, h, c) =>
  `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" opacity="0.6" filter="url(#blur)"/>` +
  `<ellipse cx="${x + w * 0.3}" cy="${y - h * 0.3}" rx="${w * 0.6}" ry="${h * 0.8}" fill="${c}" opacity="0.5" filter="url(#blur)"/>`;

function seaWall(x, y0, y1, w, dir, id) {
  const curve = dir * w * 0.25;
  return {
    defs: lin(id, [[0, '#7fd3e6', 0.95], [0.5, '#1f6f99'], [1, '#0b2d4d']]),
    body: `<path d="M${x} ${y1} L${x} ${y0} Q${x + curve} ${y0 - 40} ${x + dir * w} ${y0 - 20} L${x + dir * w} ${y1} Z" fill="url(#${id})"/>` +
      `<path d="M${x} ${y0} Q${x + curve} ${y0 - 40} ${x + dir * w} ${y0 - 20}" stroke="#e8fbff" stroke-width="8" fill="none" opacity="0.8"/>`,
  };
}

function bannerRow(W, top, n, c) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * (W / n);
    s += `<path d="M${x - 30} ${top} L${x + 30} ${top} L${x + 30} ${top + 220} L${x} ${top + 190} L${x - 30} ${top + 220} Z" fill="${c}"/>` +
      `<circle cx="${x}" cy="${top + 80}" r="14" fill="${GOLD}" opacity="0.8"/>`;
  }
  return s;
}

// ---------- scene composer ----------
/** layer builder: collects defs+body pieces */
function L() {
  const defs = [], body = [];
  const api = {
    add(piece) {
      if (typeof piece === 'string') body.push(piece);
      else { if (piece.defs) defs.push(piece.defs); body.push(piece.body); }
      return api;
    },
    render(W, H) { return svg(W, H, body.join(''), defs.join('')); },
  };
  return api;
}

const scenes = {
  cover: ['wide', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#050a1f', '#16406a')).add(stars(W, H, 220, 1)).add(glowOrb(W * 0.5, H * 0.13, 42, '#f4ecd0', 'g1'));
    bg.add(rays(W * 0.5, H * 0.13, W, H, '#f4ecd0', 9, 0.06));
    mid.add(seaWall(W * 0.44, H * 0.28, H, W * 0.46, -1, 'sw1')).add(seaWall(W * 0.56, H * 0.3, H, W * 0.46, 1, 'sw2'));
    mid.add(`<path d="M${W * 0.36} ${H} L${W * 0.47} ${H * 0.32} L${W * 0.53} ${H * 0.32} L${W * 0.64} ${H} Z" fill="#c9b48a"/>`);
    mid.add(`<path d="M${W * 0.47} ${H * 0.32} L${W * 0.53} ${H * 0.32} L${W * 0.64} ${H} L${W * 0.36} ${H} Z" fill="url(#path)"/>`).add({ defs: lin('path', [[0, '#0b0f1a', 0.5], [1, '#0b0f1a', 0]]), body: '' });
    fg.add(crowd(W, H * 0.44, 16, 11, '#2b2218', 3, W * 0.475, W * 0.525));
  }],
  '01': ['wide', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#3b1d4a', '#f2a25c', '#c4566a')).add(glowOrb(W * 0.72, H * 0.6, 70, '#ffd27a', 'sun'));
    mid.add(pyramid(W * 0.55, H * 0.7, 260, '#7a4a3a', '#5a3329')).add(pyramid(W * 0.8, H * 0.7, 180, '#7a4a3a', '#5a3329')).add(pyramid(W * 0.35, H * 0.7, 120, '#6b4034', '#4d2c24'));
    mid.add(water(W, H, H * 0.72, '#e0915a', '#3d2a4a', 'nile'));
    mid.add(ripples(W, H * 0.74, H * 0.95, '#ffd9a0', 2, 30));
    fg.add(palm(W * 0.08, H * 0.92, 300, '#1a0f14')).add(palm(W * 0.16, H * 0.95, 240, '#1a0f14')).add(palm(W * 0.93, H * 0.95, 320, '#1a0f14'));
    fg.add(crowd(W, H * 0.7, 8, 14, '#2a1620', 9, W * 0.3, W * 0.5));
  }],
  '02': ['square', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#05060f', '#1b1f3a')).add(stars(W, H, 120, 2)).add(glowOrb(W * 0.8, H * 0.12, 28, '#e9e4d0', 'moon'));
    mid.add(village(W, H * 0.62, '#2a2a3f', 4, -1, 6)).add(village(W, H * 0.8, '#1a1a2a', 5, -1, 5));
    const r = rng(7);
    for (let i = 0; i < 9; i++) {
      const x = W * 0.1 + i * W * 0.1, y = H * 0.85 - Math.sin(i / 2) * 40 + r() * 20;
      fg.add(`<circle cx="${x}" cy="${y - 70}" r="40" fill="#ff8a1f" opacity="0.35" filter="url(#blur)"/>`);
      fg.add(figure(x, y + 40, 40, '#06060c')).add(`<line x1="${x + 18}" y1="${y + 10}" x2="${x + 24}" y2="${y - 60}" stroke="#4a3020" stroke-width="5"/>`).add(fire(x + 24, y - 60, 10));
    }
  }],
  '03': ['square', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#070b1e', '#21305a')).add(stars(W, H, 140, 3)).add(rays(W * 0.5, -40, W, H, '#fff3c4', 5, 0.08));
    bg.add(`<circle cx="${W * 0.5}" cy="0" r="${W * 0.5}" fill="#fff3c4" opacity="0.18" filter="url(#blur)"/>`);
    mid.add(water(W, H, H * 0.78, '#1d2c55', '#080c1c', 'river')).add(ripples(W, H * 0.8, H * 0.98, '#8aa0d8', 3, 18));
    fg.add(house(W * 0.36, H * 0.8, 200, 150, '#1c1626', true)).add(house(W * 0.1, H * 0.8, 150, 110, '#141020')).add(reeds(0, W * 0.25, H * 0.82, 160, '#0d1222', 4)).add(reeds(W * 0.78, W, H * 0.82, 160, '#0d1222', 5));
  }],
  '04': ['tall', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#f6c7a1', '#a6c6d6', '#f3dcc3')).add(glowOrb(W * 0.3, H * 0.2, 60, '#fff1cf', 'dawn'));
    bg.add(`<rect x="0" y="${H * 0.3}" width="${W}" height="120" fill="#fff" opacity="0.35" filter="url(#blur)"/>`);
    mid.add(water(W, H, H * 0.35, '#93b8c4', '#2f5b6e', 'riv')).add(ripples(W, H * 0.38, H, '#eef8ff', 4, 50));
    fg.add(chest(W * 0.52, H * 0.6, 90)).add(reeds(0, W * 0.3, H, 700, '#2a4a2a', 8)).add(reeds(W * 0.72, W, H, 620, '#2a4a2a', 9));
  }],
  '05': ['square', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#bcd4dc', '#f2e3c4')).add(water(W, H, H * 0.45, '#7fa6b4', '#4f7a8a', 'riv2')).add(chest(W * 0.8, H * 0.52, 16));
    mid.add(ripples(W, H * 0.47, H * 0.6, '#eef8ff', 6, 15)).add(`<path d="M0 ${H * 0.62} Q${W * 0.5} ${H * 0.58} ${W} ${H * 0.64} L${W} ${H} L0 ${H} Z" fill="#6b5a3e"/>`);
    mid.add(footprints(Array.from({ length: 9 }, (_, i) => [W * 0.1 + i * W * 0.09, H * 0.9 - i * H * 0.03]), '#3a2e1e'));
    fg.add(reeds(0, W * 0.2, H, 600, '#36552f', 11)).add(reeds(W * 0.85, W, H, 500, '#36552f', 12));
  }],
  '06': ['wide', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#8ec5dc', '#f6e7c8'));
    mid.add(`<rect x="${W * 0.15}" y="${H * 0.25}" width="${W * 0.7}" height="${H * 0.45}" fill="#d9c19a"/>`).add(columns(W * 0.7, H, 7, '#c8aa7c', H * 0.25, H * 0.7).replace(/x="([\d.]+)"/g, (m, x) => `x="${(+x + W * 0.15).toFixed(1)}"`));
    for (let i = 0; i < 6; i++) mid.add(`<rect x="${W * 0.1 + i * 20}" y="${H * 0.7 + i * 18}" width="${W * 0.8 - i * 40}" height="18" fill="${i % 2 ? '#cbb08a' : '#bfa37c'}"/>`);
    mid.add(water(W, H, H * 0.88, '#5f9bb0', '#2f5b6e', 'riv3'));
    fg.add(chest(W * 0.5, H * 0.88, 40)).add(crowd(W, H * 0.69, 4, 22, '#5a4632', 14, W * 0.3, W * 0.7)).add(palm(W * 0.05, H, 420, '#2b3a22')).add(palm(W * 0.96, H, 380, '#2b3a22'));
  }],
  '07': ['square', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#3a2a1e', '#6a4a30')).add(`<rect x="${W * 0.6}" y="${H * 0.15}" width="${W * 0.25}" height="${H * 0.3}" fill="#ffe3a8"/>`);
    bg.add(`<polygon points="${W * 0.6},${H * 0.15} ${W * 0.85},${H * 0.15} ${W * 0.55},${H} ${W * 0.05},${H}" fill="#ffd98a" opacity="0.25"/>`);
    mid.add(`<rect x="0" y="${H * 0.75}" width="${W}" height="${H * 0.25}" fill="#4a3424"/>`);
    fg.add(`<circle cx="${W * 0.45}" cy="${H * 0.68}" r="${W * 0.3}" fill="#ffd98a" opacity="0.25" filter="url(#blur)"/>`).add(cradle(W * 0.45, H * 0.75, 150));
  }],
  '08': ['square', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#f7e3b0', '#fff6dc')).add(glowOrb(W * 0.5, H * 0.08, 50, '#fffbe8', 'noon'));
    mid.add(village(W, H * 0.6, '#c99a64', 21, -1, 6)).add(`<rect x="0" y="${H * 0.6}" width="${W}" height="${H * 0.4}" fill="#d8b47e"/>`);
    for (let i = 0; i < 3; i++) mid.add(`<polygon points="${80 + i * 260},${H * 0.62} ${220 + i * 260},${H * 0.62} ${200 + i * 260},${H * 0.68} ${100 + i * 260},${H * 0.68}" fill="#8a3b2a"/>`);
    fg.add(jar(W * 0.55, H * 0.88, 70)).add(ash(W, H, 50, 22, '#fff2d0'));
  }],
  '09': ['wide', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#f0c27a', '#fbe8c3')).add(glowOrb(W * 0.82, H * 0.18, 60, '#fff6d6', 'sun9'));
    mid.add(dunes(W, H, H * 0.6, '#e0a868', 31, 40)).add(dunes(W, H, H * 0.75, '#cf8f52', 32, 50));
    const pts = Array.from({ length: 22 }, (_, i) => [W * 0.15 + i * W * 0.03, H * 0.98 - i * H * 0.016]);
    fg.add(dunes(W, H, H * 0.92, '#b97a43', 33, 30)).add(footprints(pts, '#7a4a22'));
  }],
  '10': ['square', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#e9b97a', '#f8e1b8')).add(dunes(W, H, H * 0.55, '#d6a26a', 41, 30));
    mid.add(tree(W * 0.75, H * 0.7, 300, '#3f4a2a')).add(`<rect x="0" y="${H * 0.68}" width="${W}" height="${H * 0.32}" fill="#c7955e"/>`);
    mid.add(`<ellipse cx="${W * 0.75}" cy="${H * 0.72}" rx="160" ry="22" fill="#000" opacity="0.15"/>`);
    fg.add(`<rect x="${W * 0.25}" y="${H * 0.66}" width="${W * 0.22}" height="${H * 0.12}" fill="#8a7a66"/><ellipse cx="${W * 0.36}" cy="${H * 0.66}" rx="${W * 0.11}" ry="18" fill="#3a5a6a"/>`);
    fg.add(`<rect x="${W * 0.05}" y="${H * 0.84}" width="${W * 0.6}" height="24" fill="#6a5a46"/>`).add(flock(W * 0.05, W * 0.6, H * 0.85, 9, 30, 42));
  }],
  '11': ['square', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#030614', '#1a2650')).add(stars(W, H, 260, 11, 0.8));
    bg.add(`<path d="M0 ${H * 0.5} Q${W * 0.5} ${H * 0.1} ${W} ${H * 0.2}" stroke="#cfd8ff" stroke-width="90" opacity="0.08" fill="none" filter="url(#blur)"/>`);
    mid.add(ridge(W, H, H * 0.7, 80, '#141a33', 51, 6)).add(tent(W * 0.72, H * 0.72, 90, '#3a3048'));
    fg.add(ridge(W, H, H * 0.86, 50, '#0a0d1c', 52, 5)).add(flock(W * 0.05, W * 0.5, H * 0.86, 7, 22, 53).replace(/#efe6d2/g, '#8f8ba3'));
  }],
  '12': ['tall', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#02040c', '#14213f')).add(stars(W, H, 200, 12, 0.5));
    mid.add(`<path d="M${-W * 0.2} ${H} L${W * 0.55} ${H * 0.25} L${W * 1.2} ${H} Z" fill="#1c2238"/>`).add(`<path d="M${W * 0.55} ${H * 0.25} L${W * 1.2} ${H} L${W * 0.7} ${H} Z" fill="#141a2c"/>`);
    mid.add(tree(W * 0.62, H * 0.47, 120, '#0a0d18')).add(fire(W * 0.55, H * 0.48, 26));
    fg.add(tent(W * 0.2, H * 0.95, 80, '#0b0e18', false)).add(ridge(W, H, H * 0.97, 30, '#06070e', 61, 4));
  }],
  '13': ['square', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#1a1a2e', '#3a3350')).add(rays(W * 0.5, H * 0.35, W, H, '#fff3d0', 14, 0.1));
    bg.add(`<circle cx="${W * 0.5}" cy="${H * 0.4}" r="${W * 0.45}" fill="#fff6dc" opacity="0.35" filter="url(#blur)"/>`);
    mid.add(tree(W * 0.5, H * 0.62, 340, '#2a2430')).add(`<rect x="0" y="${H * 0.62}" width="${W}" height="${H * 0.38}" fill="#4a4250"/>`);
    mid.add(`<ellipse cx="${W * 0.5}" cy="${H * 0.66}" rx="${W * 0.45}" ry="60" fill="#fff3d0" opacity="0.3" filter="url(#blur)"/>`);
    fg.add(`<path d="M${W * 0.25} ${H * 0.86} q30 -18 60 0 q-30 14 -60 0 M${W * 0.33} ${H * 0.89} q30 -18 60 0 q-30 14 -60 0" fill="#6a4a2a"/>`);
  }],
  '14': ['square', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#1f1830', '#5a4a60')).add(`<circle cx="${W * 0.5}" cy="${H * 0.55}" r="${W * 0.5}" fill="#fff0c0" opacity="0.25" filter="url(#blur)"/>`);
    mid.add(`<rect x="0" y="${H * 0.6}" width="${W}" height="${H * 0.4}" fill="#5a4a46"/>`).add(ridge(W, H, H * 0.62, 30, '#4a3c3a', 71, 6));
    fg.add(serpent(W * 0.48, H * 0.78, 110, '#7a5a2a')).add(`<circle cx="${W * 0.5}" cy="${H * 0.75}" r="220" fill="#ffe9a8" opacity="0.15" filter="url(#blur)"/>`);
  }],
  '15': ['square', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#41395e', '#f4c08a', '#c97a7a')).add(glowOrb(W * 0.5, H * 0.5, 50, '#fff0c4', 'dawn15')).add(rays(W * 0.5, H * 0.5, W, H, '#fff0c4', 11, 0.1).replace(/(\d+\.?\d*),(\d+\.?\d*) /g, (m) => m));
    mid.add(ridge(W, H, H * 0.55, 120, '#3a2e44', 81, 5)).add(ridge(W, H, H * 0.7, 90, '#2a2132', 82, 6));
    fg.add(`<path d="M${W * 0.2} ${H} Q${W * 0.45} ${H * 0.85} ${W * 0.35} ${H * 0.78} T${W * 0.55} ${H * 0.62}" stroke="#c9a77a" stroke-width="24" fill="none" opacity="0.7"/>`).add(ridge(W, H, H * 0.9, 40, '#18121e', 83, 5));
  }],
  '16': ['wide', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#1a120c', '#3c2a1a')).add(rays(W * 0.5, -60, W, H, '#ffd28a', 7, 0.1));
    mid.add(columns(W, H, 8, '#5a3e26', H * 0.05, H * 0.9));
    mid.add(`<rect x="${W * 0.42}" y="${H * 0.42}" width="${W * 0.16}" height="${H * 0.08}" fill="${GOLD}"/><rect x="${W * 0.4}" y="${H * 0.5}" width="${W * 0.2}" height="${H * 0.4}" fill="#6a4a2a"/>`);
    mid.add(figure(W * 0.5, H * 0.44, 90, '#0a0604')).add(crown(W * 0.5, H * 0.24, 24));
    fg.add(`<rect x="0" y="${H * 0.9}" width="${W}" height="${H * 0.1}" fill="#20150c"/>`).add(crowd(W, H * 0.98, 10, 50, '#0e0905', 16, 0, W * 0.25)).add(crowd(W, H * 0.98, 10, 50, '#0e0905', 17, W * 0.75, W));
  }],
  '17': ['square', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#3a0d10', '#8a2a1a')).add(bannerRow(W, 0, 4, '#5a0e12'));
    mid.add(`<circle cx="${W * 0.5}" cy="${H * 0.45}" r="${W * 0.35}" fill="#ffb060" opacity="0.25" filter="url(#blur)"/>`);
    fg.add(`<path d="M${W * 0.15} ${H} L${W * 0.3} ${H * 0.55} Q${W * 0.5} ${H * 0.45} ${W * 0.7} ${H * 0.55} L${W * 0.85} ${H} Z" fill="#0a0404"/>`);
    fg.add(`<circle cx="${W * 0.5}" cy="${H * 0.47}" r="${W * 0.11}" fill="#0a0404"/>`).add(crown(W * 0.5, H * 0.42, 70));
    fg.add(`<path d="M${W * 0.7} ${H * 0.58} L${W * 0.92} ${H * 0.2}" stroke="#0a0404" stroke-width="40" stroke-linecap="round"/>`);
  }],
  '18': ['wide', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#f6d38a', '#fff1d0')).add(glowOrb(W * 0.15, H * 0.12, 50, '#fffbe6', 'sun18')).add(bannerRow(W, 0, 10, '#9a2a1a'));
    mid.add(`<path d="M0 ${H * 0.55} Q${W * 0.5} ${H * 0.4} ${W} ${H * 0.55} L${W} ${H * 0.65} L0 ${H * 0.65} Z" fill="#a0784a"/>`).add(crowd(W, H * 0.5, 70, 18, '#6a4a2a', 18));
    mid.add(`<rect x="0" y="${H * 0.62}" width="${W}" height="${H * 0.38}" fill="#e6c48a"/>`);
    fg.add(snakeRopes(W, H * 0.7, H * 0.95, 26, '#5a3a1a', 19));
  }],
  '19': ['square', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#f0c27a', '#fbe2b0')).add(rays(W * 0.5, -40, W, H, '#fff', 9, 0.12));
    mid.add(`<rect x="0" y="${H * 0.6}" width="${W}" height="${H * 0.4}" fill="#e6c48a"/>`).add(crowd(W, H * 0.58, 30, 14, '#a07a4a', 191));
    for (let i = 0; i < 5; i++) fg.add(prostrate(W * 0.13 + i * W * 0.18, H * 0.8 + (i % 2) * 20, 60, '#4a2e44'));
    fg.add(`<path d="M${W * 0.1} ${H * 0.93} q60 -12 120 0 M${W * 0.6} ${H * 0.95} q60 -12 120 0" stroke="#5a3a1a" stroke-width="5" fill="none"/>`);
  }],
  '20': ['wide', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#03050f', '#1a2448')).add(stars(W, H, 200, 20)).add(glowOrb(W * 0.78, H * 0.18, 45, '#f2efe0', 'moon20'));
    mid.add(village(W * 0.35, H * 0.7, '#121630', 201, -1, 5)).add(dunes(W, H, H * 0.72, '#1c2340', 202, 30));
    fg.add(crowd(W, H * 0.8, 60, 22, '#06080f', 203, W * 0.2, W * 0.95)).add(dunes(W, H, H * 0.94, '#0b0f20', 204, 20));
  }],
  '21': ['wide', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#f3b27a', '#fde6c0', '#f7c99a')).add(glowOrb(W * 0.2, H * 0.45, 55, '#fff3d6', 'sun21')).add(water(W, H, H * 0.5, '#6fa2b8', '#2f5b6e', 'sea21'));
    bg.add(ripples(W * 0.5, H * 0.52, H * 0.7, '#e8f6ff', 210, 20));
    mid.add(dust(W * 0.85, H * 0.45, 360, 140, '#c99a6a')).add(chariots(W, H * 0.56, 12, 30, '#3a2614', 211, W * 0.7, W));
    mid.add(`<path d="M0 ${H * 0.7} Q${W * 0.5} ${H * 0.62} ${W} ${H * 0.6} L${W} ${H} L0 ${H} Z" fill="#d6b07a"/>`);
    fg.add(crowd(W, H * 0.82, 40, 24, '#3a2a1a', 212, W * 0.05, W * 0.6));
  }],
  '22': ['tall', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#0a1530', '#2a5a7a')).add(rays(W * 0.5, -40, W, H, '#e8fbff', 9, 0.14));
    mid.add(seaWall(W * 0.42, H * 0.12, H, W * 0.45, -1, 'w1')).add(seaWall(W * 0.58, H * 0.14, H, W * 0.45, 1, 'w2'));
    const r = rng(220);
    for (let i = 0; i < 14; i++) {
      const left = i % 2, x = left ? W * (0.05 + r() * 0.3) : W * (0.62 + r() * 0.3), y = H * (0.3 + r() * 0.6);
      mid.add(`<path d="M${x} ${y} q12 -10 26 0 q-14 10 -26 0 l-10 -7 l0 14 Z" fill="#cfeaf2" opacity="0.5"/>`);
    }
    mid.add(`<path d="M${W * 0.42} ${H} L${W * 0.47} ${H * 0.14} L${W * 0.53} ${H * 0.14} L${W * 0.58} ${H} Z" fill="#c9b48a"/>`);
    fg.add(`<ellipse cx="${W * 0.5}" cy="${H * 0.15}" rx="${W * 0.2}" ry="60" fill="#fff" opacity="0.4" filter="url(#blur)"/>`);
  }],
  '23': ['square', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#1a2230', '#4a5a6a')).add(`<circle cx="${W * 0.3}" cy="${H * 0.15}" r="120" fill="#cfd8e0" opacity="0.3" filter="url(#blur)"/>`);
    mid.add(water(W, H, H * 0.4, '#2a4a5e', '#0a1a26', 'storm'));
    for (let i = 0; i < 6; i++) mid.add(`<path d="M${-50 + i * 170} ${H * 0.55 + (i % 2) * 40} q60 -120 140 -40 q-40 -10 -60 30" fill="#cfe6ee" opacity="0.7"/>`);
    fg.add(crown(W * 0.55, H * 0.72, 40)).add(`<ellipse cx="${W * 0.55}" cy="${H * 0.73}" rx="80" ry="12" fill="#e8f6ff" opacity="0.5"/>`);
    fg.add(`<circle cx="${W * 0.2}" cy="${H * 0.85}" r="60" fill="none" stroke="#3a2a1a" stroke-width="10"/><line x1="${W * 0.2 - 60}" y1="${H * 0.85}" x2="${W * 0.2 + 60}" y2="${H * 0.85}" stroke="#3a2a1a" stroke-width="6"/>`);
    fg.add(ripples(W, H * 0.6, H, '#e8f6ff', 231, 25));
  }],
  '24': ['square', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#0a1028', '#e9b98a', '#5a4a7a')).add(stars(W, H, 80, 24, 0.35));
    mid.add(`<path d="M${W * 0.1} ${H} L${W * 0.5} ${H * 0.5} L${W * 0.9} ${H} Z" fill="#3a3046"/>`);
    mid.add(`<ellipse cx="${W * 0.2}" cy="${H * 0.72}" rx="220" ry="40" fill="#fff" opacity="0.45" filter="url(#blur)"/><ellipse cx="${W * 0.85}" cy="${H * 0.78}" rx="220" ry="40" fill="#fff" opacity="0.45" filter="url(#blur)"/>`);
    fg.add(tablets(W * 0.5, H * 0.5, 70));
  }],
  '25': ['square', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#2a1a12', '#7a4a22')).add(dunes(W, H, H * 0.62, '#5a3a1e', 251, 30));
    mid.add(tent(W * 0.15, H * 0.66, 90, '#3a2414', false)).add(tent(W * 0.85, H * 0.66, 100, '#3a2414', false)).add(`<rect x="0" y="${H * 0.65}" width="${W}" height="${H * 0.35}" fill="#8a5a2e"/>`);
    mid.add(calf(W * 0.5, H * 0.72, 90));
    fg.add(crowd(W, H * 0.95, 14, 55, '#1a0e08', 252));
  }],
  '26': ['square', (W, H, bg, mid, fg) => {
    bg.add(sky(W, H, '#6a7a9a', '#f6d8a8', '#c9a8a0')).add(glowOrb(W * 0.5, H * 0.55, 55, '#fff3d6', 'sun26')).add(rays(W * 0.5, H * 0.55, W, H, '#fff3d6', 9, 0.08));
    mid.add(water(W, H, H * 0.56, '#8aaac0', '#3a5a72', 'calm')).add(ripples(W, H * 0.58, H, '#fff6e0', 261, 35));
    fg.add(ash(W, H * 0.7, 120, 262));
  }],
};

let count = 0;
for (const [id, [shape, build]] of Object.entries(scenes)) {
  const [W, H] = SIZES[shape];
  const bg = L(), mid = L(), fg = L();
  build(W, H, bg, mid, fg);
  for (const [name, layer] of [['bg', bg], ['mid', mid], ['fg', fg]]) {
    const file = join(out, id, `${name}.svg`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, layer.render(W, H));
    count++;
  }
}
console.log(`Wrote ${count} placeholder layers to ${out}`);
