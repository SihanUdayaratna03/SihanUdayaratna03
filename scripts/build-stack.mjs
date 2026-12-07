#!/usr/bin/env node
// Builds assets/stack-dark.svg and assets/stack-light.svg from stack.config.json.
//
//   node scripts/build-stack.mjs            # build (logos cached in .cache/devicon)
//   node scripts/build-stack.mjs --refresh  # re-download logos
//
// Zero dependencies: Node >= 18 (global fetch). The tech stack is drawn as a
// literal stack: isometric platforms, bottom layer first, each technology an
// extruded tile with its devicon logo projected flat onto the tile's top face.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REFRESH = process.argv.includes('--refresh');
const cfg = JSON.parse(await readFile(join(ROOT, 'stack.config.json'), 'utf8'));

// ───────────────────────── geometry (world units) ─────────────────────────
// World axes: +X runs to the screen's lower right, +Y to the lower left, +Z up.
// True isometric projection (30° axonometric): every axis is foreshortened
// equally, X and Y edges sit at ±30° from horizontal.
const C = Math.cos(Math.PI / 6); // 0.8660
const project = (x, y, z) => [(x - y) * C, (x + y) / 2 - z];

const G = {
  tile: 84,        // tile footprint (square, world units)
  gapX: 42,        // gap between tiles in a row (room for long names)
  tileH: 20,       // tile extrusion height
  slabT: 24,       // platform thickness
  layerGap: 16,    // air between platforms
  backPad: 16,     // between the platform above and a row of tiles
  frontPad: 54,    // room in front of a row for the technology names
  sidePad: 34,     // platform margin left/right of a row
  widthStep: 46,   // each platform is at least this much narrower per side than the one below
  logo: 0.78,      // logo side as a fraction of tile side
  bob: 4,          // tile bob amplitude
};

// Shading is a fixed light from the upper left: top 100%, left face 70%, right face 45%.
const SHADE = { top: 1, left: 0.7, right: 0.45 };

// ───────────────────────────── colour helpers ─────────────────────────────
const rgb = (h) => {
  h = h.replace('#', '');
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const hex = (a) => '#' + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
const shade = (a, f) => hex(rgb(a).map((v) => v * f));
const lerpStops = (stops, t) => {
  const s = t * (stops.length - 1), i = Math.min(Math.floor(s), stops.length - 2);
  return mix(stops[i], stops[i + 1], s - i);
};

const P = cfg.palette;
const THEMES = {
  dark: {
    accent: (t) => lerpStops([P.cyan, P.violet, P.magenta], t),
    slabTop: (acc) => mix('#141128', acc, 0.07),
    tileTop: (brand) => mix('#24204A', brand, 0.16),
    rimBright: (acc) => mix(acc, '#ffffff', 0.35),
    label: (acc) => mix(acc, P.void, 0.2),
    name: mix(P.violet, '#ffffff', 0.78),
    glow: 0.75,
    edge: 'rgba(255,255,255,0.10)',
  },
  light: {
    accent: (t) => shade(lerpStops([P.cyan, P.violet, P.magenta], t), 0.72),
    slabTop: (acc) => mix('#F3F1FB', acc, 0.16),
    tileTop: (brand) => mix('#FFFFFF', brand, 0.08),
    rimBright: (acc) => acc,
    label: (acc) => mix(acc, '#FFFFFF', 0.72), // sits on the 45%-shaded right face
    name: mix(P.void, P.violet, 0.3),
    glow: 0.4,
    edge: 'rgba(11,11,20,0.10)',
  },
};

// ──────────────────────────────── logos ───────────────────────────────────
async function loadLogo(slug, variant) {
  const dir = join(ROOT, '.cache', 'devicon', cfg.devicon);
  const file = join(dir, `${slug}-${variant}.svg`);
  if (!REFRESH && existsSync(file)) return readFile(file, 'utf8');
  const url = `https://cdn.jsdelivr.net/npm/devicon@${cfg.devicon}/icons/${slug}/${slug}-${variant}.svg`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`devicon ${slug}-${variant}: HTTP ${res.status} (${url})`);
  const svg = await res.text();
  await mkdir(dir, { recursive: true });
  await writeFile(file, svg);
  return svg;
}

// Turn a standalone devicon SVG into inlinable markup: keep the inner nodes,
// namespace every id so 14 logos can share one document, apply recolours.
function prepareLogo(svg, prefix, recolor = {}) {
  const vb = (svg.match(/viewBox="([^"]+)"/) || [, '0 0 128 128'])[1].trim().split(/[\s,]+/).map(Number);
  let inner = svg
    .replace(/<\?xml[\s\S]*?\?>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .replace(/<(title|desc)>[\s\S]*?<\/\1>/g, '');
  const ids = [...inner.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  for (const id of ids) {
    const esc = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    inner = inner
      .replace(new RegExp(`\\bid="${esc}"`, 'g'), `id="${prefix}-${id}"`)
      .replace(new RegExp(`url\\(#${esc}\\)`, 'g'), `url(#${prefix}-${id})`)
      .replace(new RegExp(`href="#${esc}"`, 'g'), `href="#${prefix}-${id}"`);
  }
  const norm = (h) => hex(rgb(h));
  const map = Object.fromEntries(Object.entries(recolor).map(([k, v]) => [norm(k), v]));
  if (Object.keys(map).length)
    inner = inner.replace(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g, (m) => map[norm(m)] ?? m);
  return { vb, inner };
}

// ─────────────────────────────── layout ───────────────────────────────────
const L = cfg.layers;
const nL = L.length;
const rowW = (n) => n * G.tile + (n - 1) * G.gapX;
const strip = G.backPad + G.tile + G.frontPad;

const W = new Array(nL), D = new Array(nL), Zb = new Array(nL);
for (let i = nL - 1; i >= 0; i--) {
  W[i] = rowW(L[i].techs.length) + 2 * G.sidePad;
  if (i < nL - 1) W[i] = Math.max(W[i], W[i + 1] + 2 * G.widthStep); // base is always widest
  D[i] = strip * (nL - i);                                         // shared back edge at y = 0
}
for (let i = 0; i < nL; i++) Zb[i] = i * (G.slabT + G.layerGap);

// ─────────────────────────────── drawing ──────────────────────────────────
const f = (n) => +n.toFixed(2);
const pts = (arr) => arr.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
const FONT = `'JetBrains Mono','SFMono-Regular','Cascadia Mono',Menlo,Consolas,'Liberation Mono',monospace`;

function boxFaces(x0, x1, y0, y1, z0, z1) {
  return {
    top: [project(x0, y0, z1), project(x1, y0, z1), project(x1, y1, z1), project(x0, y1, z1)],
    left: [project(x0, y1, z1), project(x1, y1, z1), project(x1, y1, z0), project(x0, y1, z0)],   // +Y face
    right: [project(x1, y0, z1), project(x1, y1, z1), project(x1, y1, z0), project(x1, y0, z0)],  // +X face
  };
}
// Outline of the whole box as seen from the camera (hexagon).
const silhouette = (x0, x1, y0, y1, z0, z1) =>
  [project(x0, y0, z1), project(x1, y0, z1), project(x1, y0, z0), project(x1, y1, z0), project(x0, y1, z0), project(x0, y1, z1)];

function build(themeName, logos) {
  const T = THEMES[themeName];
  const bounds = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const grow = (x, y, pad = 0) => {
    bounds.x0 = Math.min(bounds.x0, x - pad); bounds.x1 = Math.max(bounds.x1, x + pad);
    bounds.y0 = Math.min(bounds.y0, y - pad); bounds.y1 = Math.max(bounds.y1, y + pad);
  };
  const slabs = [], tiles = [], names = [];
  let tileIndex = 0;

  for (let li = 0; li < nL; li++) {
    const layer = L[li];
    const acc = T.accent(nL === 1 ? 0 : li / (nL - 1));
    const x0 = -W[li] / 2, x1 = W[li] / 2, y0 = 0, y1 = D[li], z0 = Zb[li], z1 = Zb[li] + G.slabT;
    const top = T.slabTop(acc);
    const fc = boxFaces(x0, x1, y0, y1, z0, z1);
    for (const p of silhouette(x0, x1, y0, y1, z0, z1)) grow(...p, 24);
    const pulse = `<animate attributeName="opacity" values="${f(T.glow * 0.45)};${T.glow};${f(T.glow * 0.45)}" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="${9 + li}s" begin="${-li * 2.2}s" repeatCount="indefinite"/>`;

    // Layer label, set on the platform's right (+X) face near its back end
    // (the front end is where the row's names sit), reading toward the back.
    const LABEL = 15, labelLen = layer.label.length * (LABEL * 0.6 + 3.5);
    const [lx, ly] = project(x1, y0 + labelLen / 2 + 16, (z0 + z1) / 2);
    slabs.push(`<g>
  <polygon points="${pts(fc.top)}" fill="${top}"/>
  <polygon points="${pts(fc.left)}" fill="${shade(top, SHADE.left)}"/>
  <polygon points="${pts(fc.right)}" fill="${shade(top, SHADE.right)}"/>
  <polygon points="${pts(fc.top)}" fill="none" stroke="${acc}" stroke-width="2" filter="url(#glow)" opacity="${T.glow}">${pulse}</polygon>
  <polyline points="${pts([fc.left[3], fc.left[2], fc.right[3]])}" fill="none" stroke="${acc}" stroke-width="1" opacity=".35"/>
  <polyline points="${pts([fc.top[3], fc.left[3]])} ${pts([fc.top[2], fc.left[2]])}" fill="none" stroke="${acc}" stroke-width="1" opacity=".5"/>
  <polygon points="${pts(fc.top)}" fill="none" stroke="${T.rimBright(acc)}" stroke-width="1"/>
  <text transform="matrix(${f(C)},-0.5,0,1,${f(lx)},${f(ly)})" text-anchor="middle" dominant-baseline="central" font-family="${FONT}" font-size="${LABEL}" font-weight="700" letter-spacing="3.5" fill="${T.label(acc)}">${layer.label}</text>
</g>`);

    // Tiles: one row, centred on the front strip of this platform.
    const n = layer.techs.length;
    const ty0 = (li === nL - 1 ? 0 : D[li + 1]) + G.backPad;
    const rowLayer = [];
    layer.techs.forEach((tech, i) => {
      const tx0 = -rowW(n) / 2 + i * (G.tile + G.gapX), tx1 = tx0 + G.tile;
      const ty1 = ty0 + G.tile, tz0 = z1, tz1 = z1 + G.tileH;
      const tTop = T.tileTop(tech.brand || acc);
      const tf = boxFaces(tx0, tx1, ty0, ty1, tz0, tz1);
      const sil = silhouette(tx0, tx1, ty0, ty1, tz0, tz1);
      for (const p of sil) grow(p[0], p[1] - G.bob, 24);

      // Logo lying flat on the top face: logo +u -> world -Y, logo +v -> world +X.
      // Composed with the isometric projection this is the affine matrix below
      // (det > 0, so the logo is never mirrored).
      const lg = logos[themeName][`${li}:${i}`];
      const [vx, vy, vw, vh] = lg.vb;
      const k = (G.tile * G.logo) / Math.max(vw, vh);
      const [cx, cy] = project((tx0 + tx1) / 2, (ty0 + ty1) / 2, tz1);
      const a = k * C, b = -k / 2, c = k * C, d = k / 2;
      const e = cx - (a * (vx + vw / 2) + c * (vy + vh / 2));
      const ff = cy - (b * (vx + vw / 2) + d * (vy + vh / 2));

      const dur = 6 + (tileIndex % 4) * 0.9;
      const begin = -((tileIndex * 1.37) % dur);
      tileIndex++;
      rowLayer.push(`<g>
  <animateTransform attributeName="transform" type="translate" values="0 0;0 ${-G.bob};0 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="${f(dur)}s" begin="${f(begin)}s" repeatCount="indefinite"/>
  <polygon points="${pts(sil)}" fill="none" stroke="${acc}" stroke-width="2.5" filter="url(#glow)" opacity="${f(T.glow * 0.8)}"/>
  <polygon points="${pts(tf.top)}" fill="${tTop}"/>
  <polygon points="${pts(tf.left)}" fill="${shade(tTop, SHADE.left)}"/>
  <polygon points="${pts(tf.right)}" fill="${shade(tTop, SHADE.right)}"/>
  <polyline points="${pts([tf.top[3], tf.left[3]])}" fill="none" stroke="${T.edge}" stroke-width="1"/>
  <polyline points="${pts([tf.top[2], tf.left[2]])}" fill="none" stroke="${T.edge}" stroke-width="1"/>
  <polygon points="${pts(tf.top)}" fill="none" stroke="${T.rimBright(acc)}" stroke-width="1"/>
  <g transform="matrix(${f(a)},${f(b)},${f(c)},${f(d)},${f(e)},${f(ff)})"><title>${tech.name}</title>${lg.inner}</g>
</g>`);

      // Name in small caps, centred under the tile's front corner.
      const NAME = 18;
      const [nx, ny] = project(tx1, ty1 + G.frontPad * 0.5, tz0);
      const nyy = ny + NAME * 0.35;
      names.push(`<text x="${f(nx)}" y="${f(nyy)}" text-anchor="middle" font-family="${FONT}" font-size="${NAME}" font-variant="small-caps" letter-spacing="0.5" fill="${T.name}">${tech.name}</text>`);
      const half = tech.name.length * NAME * 0.62 / 2;
      grow(nx - half, nyy + 6); grow(nx + half, nyy - 14);
    });
    tiles.unshift(rowLayer.join('\n')); // painter's order: back (top layer) first
  }

  const pad = 8;
  const vx = Math.floor(bounds.x0 - pad), vy = Math.floor(bounds.y0 - pad);
  const vw = Math.ceil(bounds.x1 - bounds.x0 + 2 * pad), vh = Math.ceil(bounds.y1 - bounds.y0 + 2 * pad);
  const techList = L.map((l) => `${l.label}: ${l.techs.map((t) => t.name).join(', ')}`).join('. ');

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${vx} ${vy} ${vw} ${vh}" width="${vw}" height="${vh}" role="img" aria-labelledby="t d">
<title id="t">My stack, as a stack</title>
<desc id="d">Isometric illustration of a tech stack as layered platforms, bottom to top. ${techList}.</desc>
<!-- Generated by scripts/build-stack.mjs from stack.config.json. Do not edit by hand. -->
<defs>
  <filter id="glow" x="-40%" y="-40%" width="180%" height="180%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="near"/>
    <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="far"/>
    <feMerge><feMergeNode in="far"/><feMergeNode in="near"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
</defs>
${slabs.join('\n')}
${tiles.join('\n')}
${names.join('\n')}
</svg>
`;
}

// ──────────────────────────────── main ────────────────────────────────────
const logos = { dark: {}, light: {} };
await Promise.all(L.flatMap((layer, li) => layer.techs.map(async (tech, i) => {
  const raw = await loadLogo(tech.slug, tech.variant || 'original');
  for (const theme of ['dark', 'light'])
    logos[theme][`${li}:${i}`] = prepareLogo(raw, `${tech.slug}-${theme}`, tech.recolor?.[theme]);
})));

await mkdir(join(ROOT, 'assets'), { recursive: true });
for (const theme of ['dark', 'light']) {
  const out = join(ROOT, 'assets', `stack-${theme}.svg`);
  const svg = build(theme, logos);
  await writeFile(out, svg);
  console.log(`wrote assets/stack-${theme}.svg  (${(svg.length / 1024).toFixed(1)} KB)`);
}
