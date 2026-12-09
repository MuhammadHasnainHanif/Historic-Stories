import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initReader() {
  const reader = document.querySelector<HTMLElement>('.reader');
  if (!reader) return;

  setupProgress();
  setupShare(reader);
  if (reduceMotion) return;

  gsap.registerPlugin(ScrollTrigger);

  // Hero: layers drift apart as the reader scrolls away.
  gsap.utils.toArray<HTMLElement>('.hero-layer').forEach((layer) => {
    const depth = Number(layer.dataset.depth ?? 0);
    gsap.to(layer, {
      yPercent: 6 + depth * 10,
      scale: 1 + (depth || (document.querySelectorAll('.hero-layer').length === 1 ? 1.5 : 0)) * 0.06,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });
  });
  gsap.to('.hero-text', {
    opacity: 0, y: -60, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: '60% top', scrub: true },
  });

  // Panels: each layer moves at its own speed → depth.
  gsap.utils.toArray<HTMLElement>('.panel').forEach((panel) => {
    const layers = panel.querySelectorAll<HTMLElement>('.layer');
    layers.forEach((layer) => {
      const depth = Number(layer.dataset.depth ?? 0);
      // A single flat image gets a slow push-in instead, so it still feels alive.
      const solo = layers.length === 1;
      const travel = solo ? 5 : [3, 7, 12][depth] ?? 12;
      gsap.fromTo(layer, { yPercent: -travel, scale: 1 }, {
        yPercent: travel, scale: solo ? 1.08 : 1, ease: 'none',
        scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
    gsap.from(panel.querySelector('.art'), {
      opacity: 0, scale: 0.96, duration: 0.8, ease: 'power2.out',
      scrollTrigger: { trigger: panel, start: 'top 85%' },
    });
  });

  // Narration boxes, chapter cards and ayah cards pop in like comic captions.
  gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => {
    const isBox = el.classList.contains('box');
    gsap.from(el, {
      opacity: 0,
      y: isBox ? 24 : 40,
      rotate: isBox ? (Math.random() - 0.5) * 3 : 0,
      duration: 0.6,
      ease: 'back.out(1.6)',
      scrollTrigger: { trigger: el, start: 'top 88%' },
    });
  });
}

function setupProgress() {
  const bar = document.querySelector<HTMLElement>('.bar');
  const fill = document.querySelector<HTMLElement>('.progress-fill');
  const marks = [...document.querySelectorAll<HTMLElement>('.progress-mark')];
  const chapters = [...document.querySelectorAll<HTMLElement>('.chapter')];
  const rtl = document.documentElement.dir === 'rtl';

  const place = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    chapters.forEach((ch, i) => {
      const f = Math.min(1, ch.offsetTop / max);
      marks[i].style.left = `${(rtl ? 1 - f : f) * 100}%`;
    });
  };
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const f = max > 0 ? scrollY / max : 0;
    if (fill) fill.style.width = `${f * 100}%`;
    bar?.classList.toggle('scrolled', scrollY > innerHeight * 0.6);
    let current = -1;
    chapters.forEach((ch, i) => { if (ch.getBoundingClientRect().top < innerHeight * 0.5) current = i; });
    marks.forEach((m, i) => m.classList.toggle('on', i <= current));
  };
  place();
  update();
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', () => { place(); update(); });
  addEventListener('load', place);
}

function toast(text: string) {
  const el = document.querySelector<HTMLElement>('.toast');
  if (!el) return;
  el.textContent = text;
  el.hidden = false;
  setTimeout(() => (el.hidden = true), 1800);
}

function setupShare(reader: HTMLElement) {
  const url = reader.dataset.shareUrl ?? location.href;
  const site = reader.dataset.site ?? '';

  document.querySelector('.copy-link')?.addEventListener('click', async () => {
    if (navigator.share) {
      try { await navigator.share({ title: document.title, url }); return; } catch { /* cancelled */ }
    }
    await navigator.clipboard?.writeText(url);
    toast(reader.dataset.copied ?? 'Copied');
  });

  reader.addEventListener('click', async (e) => {
    const btn = (e.target as Element).closest('.share-panel');
    if (!btn) return;
    const panel = btn.closest<HTMLElement>('.panel')!;
    const blob = await renderShareCard(panel, site, url);
    const index = Number(panel.dataset.panel ?? 0) + 1;
    const anchor = panel.closest('.chapter')?.id;
    const panelUrl = anchor ? `${url}#${anchor}` : url;
    const file = new File([blob], `historic-stories-${index}.png`, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: document.title, text: panelUrl }); return; } catch { /* cancelled */ }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
}

/** Draws a panel as a 1080×1350 (4:5) image card for Instagram / WhatsApp, with the site watermark. */
async function renderShareCard(panel: HTMLElement, site: string, url: string): Promise<Blob> {
  const W = 1080, H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0b0f1a';
  ctx.fillRect(0, 0, W, H);

  const artH = 980;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, artH);
  ctx.clip(); // keep the art inside its frame so the caption sits on the dark band
  for (const img of panel.querySelectorAll<HTMLImageElement>('.layer')) {
    const el = await loadImage(img.currentSrc || img.src);
    const iw = el.naturalWidth || 800, ih = el.naturalHeight || 1000;
    const s = Math.max(W / iw, artH / ih);
    ctx.drawImage(el, (W - iw * s) / 2, (artH - ih * s) / 2, iw * s, ih * s);
  }
  ctx.restore();
  const g = ctx.createLinearGradient(0, artH - 260, 0, artH);
  g.addColorStop(0, 'rgba(11,15,26,0)');
  g.addColorStop(1, 'rgba(11,15,26,1)');
  ctx.fillStyle = g;
  ctx.fillRect(0, artH - 260, W, 260);

  const caption = panel.querySelector('figcaption');
  const text = [...(caption?.querySelectorAll('.box') ?? [])].map((b) => b.textContent?.trim()).join(' ');
  const rtl = caption?.getAttribute('dir') === 'rtl';
  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.textAlign = rtl ? 'right' : 'left';
  ctx.fillStyle = '#f3e9d2';
  const lang = caption?.getAttribute('lang') ?? 'en';
  const urdu = lang === 'ur';
  ctx.font = urdu ? `34px "Noto Nastaliq Urdu", serif` : `40px ${rtl ? 'Amiri, serif' : 'Lora, Georgia, serif'}`;
  const lineH = urdu ? 72 : 54; // Nastaliq needs much taller lines
  const x = rtl ? W - 64 : 64;
  const maxLines = Math.floor((H - 110 - (artH - 40)) / lineH) + 1;
  wrap(ctx, text, W - 128).slice(0, maxLines).forEach((line, i) => ctx.fillText(line, x, artH - 40 + i * lineH));

  ctx.textAlign = 'left';
  ctx.direction = 'ltr';
  ctx.fillStyle = '#e8b64c';
  ctx.font = '600 30px Inter Variable, system-ui, sans-serif';
  ctx.fillText(site.toUpperCase(), 64, H - 50);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8b93a7';
  ctx.font = '26px Inter Variable, system-ui, sans-serif';
  ctx.fillText(new URL(url).host, W - 64, H - 50);

  return new Promise((resolve) => canvas.toBlob((b) => resolve(b!), 'image/png'));
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}
