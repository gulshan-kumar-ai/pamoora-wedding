import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build as esbuild } from 'esbuild';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { wedding } from './src/config/wedding.js';
import { weddingDayLine, weddingDays } from './src/config/weddingDays.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/**
 * Builds <title>, description and OpenGraph / Twitter tags from the wedding
 * config, so WhatsApp link previews always match the names and dates.
 * Crawlers need absolute image URLs: they come from wedding.siteUrl
 * (a VITE_SITE_URL environment variable overrides it).
 */
function socialMeta(mode) {
  const env = loadEnv(mode, process.cwd(), '');
  const site = (env.VITE_SITE_URL || wedding.siteUrl || '').replace(/\/+$/, '');
  const [a, b] = wedding.couples;
  const names = `${a.groom} & ${a.bride} · ${b.groom} & ${b.bride}`;
  // The bold first line of a link preview: what the link is, and whose
  const title = `Wedding Invitation · ${a.groom} & ${a.bride} and ${b.groom} & ${b.bride}`;
  // "… the weddings of twin brothers: Grouve & Payal — 19 January 2027 · Mithi; Gulshan & Prena — 31 January
  // 2027 · Karachi. Celebrations begin 16 January · Kunri, Sindh."
  const days = weddingDays(wedding).map(weddingDayLine).join('; ');
  const description = `You are warmly invited to the weddings of twin brothers: ${days}. ${wedding.startLine}.`;
  // Drawn by scripts/make-share-cards.mjs (npm run share-cards)
  const image = `${site}/share-card.jpg`;

  const tags = [
    `<title>${esc(title)} · ${esc(wedding.location)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Pamoora Wedding" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    site && `<meta property="og:url" content="${esc(site)}/" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    site.startsWith('https') && `<meta property="og:image:secure_url" content="${esc(image)}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(`Wedding invitation: ${names}, ${wedding.location}`)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
  ].filter(Boolean);

  return {
    name: 'social-meta',
    transformIndexHtml(html) {
      if (!site && mode !== 'development') {
        console.warn('\n⚠  No site address (wedding.siteUrl), so WhatsApp link previews will show no thumbnail.\n');
      }
      return html.replace('<!-- __SOCIAL_META__ -->', tags.join('\n    '));
    },
  };
}

const here = (path) => fileURLToPath(new URL(path, import.meta.url));

/** [start, end] of the element whose opening tag holds `marker` (nested elements of the same tag included). */
function elementRange(html, marker, tag) {
  const at = html.indexOf(marker);
  if (at < 0) throw new Error(`static gate: ${marker} not found`);
  const start = html.lastIndexOf(`<${tag}`, at);
  const tags = new RegExp(`<${tag}[\\s>]|</${tag}>`, 'g');
  tags.lastIndex = start;
  let depth = 0;
  for (let m = tags.exec(html); m; m = tags.exec(html)) {
    depth += m[0].startsWith('</') ? -1 : 1;
    if (depth === 0) return [start, m.index + m[0].length];
  }
  throw new Error(`static gate: ${marker} has no end`);
}

/** Gives every id in `markup` a suffix (and the references to it), so the language copies don't share ids. */
function suffixIds(markup, suffix) {
  const ids = new Set([...markup.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  let out = markup;
  for (const id of ids) {
    const to = `${id}-${suffix}`;
    out = out
      .split(` id="${id}"`).join(` id="${to}"`)
      .split(`url(#${id})`).join(`url(#${to})`)
      .split(`href="#${id}"`).join(`href="#${to}"`)
      .split(`aria-labelledby="${id}"`).join(`aria-labelledby="${to}"`);
  }
  return out;
}

/**
 * The opening doors written into the page, so the names and "Open the Invitation" show as soon as the
 * first part of the page arrives, before its script (about half a megabyte) has loaded:
 *  · the doors are drawn at build time (src/boot/staticGate.jsx) and put in #root: the doors and toran
 *    once, the words (the greeting card) once per language;
 *  · src/boot/gate-boot.js, at the top of the page, shows the guest's language, greets them by name on
 *    a personal link, and keeps a tap until the page is ready to carry it out (OpeningGate);
 *  · the page's script moves to the end of <body>, so it no longer holds up the doors.
 * React then draws the same doors in their place.
 */
function staticGate() {
  return {
    name: 'static-gate',
    apply: 'build',
    enforce: 'post', // after vite-plugin-singlefile has put the script into the page
    async generateBundle(_, bundle) {
      const page = bundle['index.html'];
      if (!page || page.type !== 'asset') return;
      let html = String(page.source);

      // Draw the doors in every language
      const outfile = here('./node_modules/.cache/static-gate/staticGate.mjs');
      await esbuild({
        entryPoints: [here('./src/boot/staticGate.jsx')],
        outfile,
        bundle: true,
        platform: 'node',
        format: 'esm',
        jsx: 'automatic',
        packages: 'external',
        logLevel: 'warning',
      });
      const { renderStaticGates } = await import(`${pathToFileURL(outfile).href}?t=${Date.now()}`);
      const gates = renderStaticGates();
      const copies = (marker, tag) =>
        gates
          .map(({ code, html: g }) => {
            const [a, b] = elementRange(g, marker, tag);
            return `<div data-static-lang="${code}">${suffixIds(g.slice(a, b), code)}</div>`;
          })
          .join('');
      const base = gates.find((g) => g.code === 'en').html;
      const [cardStart, cardEnd] = elementRange(base, 'data-gate-card=""', 'div');
      const gate = (base.slice(0, cardStart) + copies('data-gate-card=""', 'div') + base.slice(cardEnd))
        .replace('<div role="dialog"', '<div data-static-gate="" role="dialog"')
        .replace('aria-labelledby="gate-title"', 'aria-labelledby="gate-title-en"');

      const splash = '<div id="root"><div class="boot" aria-hidden="true"><div class="boot-om">ॐ</div></div></div>';
      if (!html.includes(splash)) throw new Error('static gate: #root splash not found in index.html');
      html = html.replace(splash, () => `<div id="root">${gate}<script>window.__gateFill && window.__gateFill();</script></div>`);
      const css = readFileSync(here('./src/boot/gate-boot.css'), 'utf8');
      const js = readFileSync(here('./src/boot/gate-boot.js'), 'utf8');
      html = html.replace('</head>', () => `<style>\n${css}</style>\n<script>\n${js}</script>\n</head>`);

      // The page's script after the doors
      const start = html.indexOf('<script type="module"');
      if (start < 0) throw new Error('static gate: module script not found');
      const end = html.indexOf('</script>', start) + '</script>'.length;
      const script = html.slice(start, end);
      html = html.slice(0, start) + html.slice(end);
      html = html.replace('</body>', () => `${script}\n</body>`);

      page.source = html;
    },
  };
}

export default defineConfig(({ mode }) => {
  // `npm run standalone`: one self-contained HTML file that opens with a double-click (no server needed)
  if (mode === 'standalone') {
    return {
      base: './',
      plugins: [react(), socialMeta(mode), viteSingleFile(), staticGate()],
      build: { outDir: 'dist-standalone', assetsInlineLimit: 100000000 },
    };
  }
  // `vite build --mode rk`: the Radha-Krishna card's own page (rk-invite/index.html), also as one
  // self-contained file. Its pictures are copied beside it by scripts/release.mjs.
  if (mode === 'rk') {
    return {
      base: './',
      publicDir: false,
      plugins: [react(), viteSingleFile()],
      build: { outDir: 'dist-rk', assetsInlineLimit: 100000000, rollupOptions: { input: 'rk-invite/index.html' } },
    };
  }
  // `vite build --mode chowk3d`: the village page's 3D Om Chowk (src/village3d/), with three.js, as one
  // file of its own. scripts/release.mjs puts it at art/village/chowk3d.js; the card fetches it only
  // when the village page is near, so the card itself stays light.
  if (mode === 'chowk3d') {
    return {
      publicDir: false,
      build: {
        outDir: 'dist-chowk3d',
        target: 'es2020',
        chunkSizeWarningLimit: 600, // three.js, on its own and fetched late
        rollupOptions: {
          input: 'src/village3d/chowk3d.js',
          preserveEntrySignatures: 'strict',
          output: { entryFileNames: 'chowk3d.js', inlineDynamicImports: true },
        },
      },
    };
  }
  return { plugins: [react(), socialMeta(mode), staticGate()] };
});
