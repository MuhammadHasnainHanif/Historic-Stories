/**
 * Build-time Open Graph images (1200×630) for link previews on WhatsApp, X, Facebook, etc.
 * /og/default.png for the timeline, /og/<prophet-id>.png for each story.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { storiesByProphet } from '../../lib/stories';
import { prophetById } from '../../data/prophets';

const require = createRequire(import.meta.url);
const font = (p: string) => readFileSync(require.resolve(p));
const fonts = [
  { name: 'Lora', data: font('@fontsource/lora/files/lora-latin-400-normal.woff'), weight: 400 as const, style: 'normal' as const },
  { name: 'Lora', data: font('@fontsource/lora/files/lora-latin-600-normal.woff'), weight: 600 as const, style: 'normal' as const },
  { name: 'Amiri', data: font('@fontsource/amiri/files/amiri-arabic-700-normal.woff'), weight: 700 as const, style: 'normal' as const },
];

export const getStaticPaths: GetStaticPaths = async () => {
  const stories = await storiesByProphet();
  return [
    { params: { id: 'default' }, props: { title: 'Stories of the Prophets', subtitle: 'From Adam to Muhammad ﷺ — history told as illustrated scroll stories.', arabic: 'قصص الأنبياء' } },
    ...[...stories.values()].map((s) => ({
      params: { id: s.data.prophet },
      props: { title: s.data.title, subtitle: s.data.subtitle, arabic: prophetById.get(s.data.prophet)?.arabic ?? '' },
    })),
  ];
};

const h = (type: string, style: Record<string, unknown>, children?: unknown) => ({ type, props: { style, children } });

export const GET: APIRoute = async ({ props }) => {
  const { title, subtitle, arabic } = props as { title: string; subtitle: string; arabic: string };
  const dots = Array.from({ length: 25 }, (_, i) =>
    h('div', { width: i === 13 ? 18 : 8, height: i === 13 ? 18 : 8, borderRadius: 999, background: i === 13 ? '#e8b64c' : 'rgba(243,233,210,.35)' }),
  );
  const tree = h('div', {
    width: 1200, height: 630, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
    padding: 64, color: '#f3e9d2', fontFamily: 'Lora',
    background: 'radial-gradient(circle at 75% 30%, #2a3a66 0%, #0b0f1a 60%)',
  }, [
    h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center' }, [
      h('div', { fontSize: 26, letterSpacing: 6, color: '#e8b64c' }, 'HISTORIC STORIES'),
      h('div', { fontSize: 96, fontFamily: 'Amiri', color: '#e8b64c' }, arabic),
    ]),
    h('div', { display: 'flex', flexDirection: 'column' }, [
      h('div', { fontSize: 66, fontWeight: 600, lineHeight: 1.1 }, title),
      h('div', { fontSize: 30, marginTop: 18, color: '#c9bfa9', maxWidth: 1000 }, subtitle),
    ]),
    h('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, dots),
  ]);
  const svg = await satori(tree as any, { width: 1200, height: 630, fonts });
  const png = new Resvg(svg).render().asPng();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
