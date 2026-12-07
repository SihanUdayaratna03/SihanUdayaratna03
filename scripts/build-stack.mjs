#!/usr/bin/env node
// Builds assets/stack-dark.svg and assets/stack-light.svg from stack.config.json.
//
//   node scripts/build-stack.mjs            # build (logos cached in .cache/devicon)
//   node scripts/build-stack.mjs --refresh  # re-download logos
//
// Zero dependencies: Node >= 18 (global fetch). The tech stack is drawn as a
// literal stack: isometric platforms, bottom layer first, each technology an
// extruded tile with its devicon logo projected flat onto the tile's top face.
//
// Lighting rules (deliberately strict): depth comes from luminance only.
// Top faces 100%, left faces 70%, right faces 45%, one light direction for
// everything, a 1px rim light in the primary accent, and soft contact
// shadows built from stacked low-opacity polygons. No blur, no glow; colour comes from the logos and the one rim accent.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REFRESH = process.argv.includes('--refresh');
const cfg = JSON.parse(await readFile(join(ROOT, 'stack.config.json'), 'utf8'));

// ───────────────────────── geometry (world units) ─────────────────────────
// World axes: +X runs to the screen's lower right, +Y to the lower left, +Z up.
// True isometric projection (30° axonometric): X and Y edges sit at ±30°.
const C = Math.cos(Math.PI / 6); // 0.8660
const project = (x, y, z) => [(x - y) * C, (x + y) / 2 - z];

const G = {
  tile: 84,        // tile footprint (square)
  gapX: 42,        // gap between tiles in a row (room for long names)
  tileH: 20,       // tile extrusion height
  slabT: 24,       // platform thickness
  layerGap: 16,    // air between platforms
  backPad: 16,     // between the platform above and a row of tiles
  frontPad: 54,    // room in front of a row for the technology names
  sidePad: 34,     // platform margin left/right of a row
  widthStep: 46,   // each platform is at least this much narrower per side than the one below
  logo: 0.78,      // logo side as a fraction of tile side
  bob: 2.5,        // tile bob amplitude: barely there on purpose
  saturation: cfg.saturation ?? 0.88 // logos near brand colour; neutral tiles keep them from clashing
};

const SHADE = { top: 1, left: 0.7, right: 0.45 };

// Contact shadow: footprint grown in steps, each a faint layer, so the edge
// falls off softly without any blur filter.
const SHADOW_STEPS = [[3, 0.16], [8, 0.09], [15, 0.05], [24, 0.03]];

// ───────────────────────────── colour helpers ─────────────────────────────
const rgb = (h) => {
  h = h.replace('#', '');
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const hex = (a) => '#' + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const shade = (a, f) => hex(rgb(a).map((v) => v * f));
const mix = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));

// Per-theme colours come from stack.config.json → palette.{dark,light}.
const THEMES = Object.fromEntries(['dark', 'light'].map((t) => [t, cfg.palette[t]]));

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
// namespace every id so many logos can share one document, apply recolours.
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
const silhouette = (x0, x1, y0, y1, z0, z1) =>
  [project(x0, y0, z1), project(x1, y0, z1), project(x1, y0, z0), project(x1, y1, z0), project(x0, y1, z0), project(x0, y1, z1)];

// Soft contact shadow of a footprint lying on the plane z. Grows to the sides
// and the front only (the back is hidden by the object itself).
function contactShadow(x0, x1, y0, y1, z, color, steps = SHADOW_STEPS) {
  return steps.map(([e, o]) =>
    `<polygon points="${pts([project(x0 - e, y0, z), project(x1 + e, y0, z), project(x1 + e, y1 + e, z), project(x0 - e, y1 + e, z)])}" fill="${color}" opacity="${o}"/>`
  ).join('');
}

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
    const x0 = -W[li] / 2, x1 = W[li] / 2, y0 = 0, y1 = D[li], z0 = Zb[li], z1 = Zb[li] + G.slabT;
    // Higher platforms sit a little closer to the light: up to half way to the tile luminance.
    const top = mix(T.platform, T.tile, nL === 1 ? 0 : (li / (nL - 1)) * 0.5);
    const fc = boxFaces(x0, x1, y0, y1, z0, z1);
    for (const p of silhouette(x0, x1, y0, y1, z0, z1)) grow(...p, 4);
    // Shadow lands on the platform below (or on the ground for the base).
    const shadowZ = li === 0 ? z0 : Zb[li - 1] + G.slabT;
    if (li === 0) for (const p of [project(x0 - 24, y1 + 24, z0), project(x1 + 24, y1 + 24, z0)]) grow(...p, 2);

    const LABEL = 15, labelLen = layer.label.length * (LABEL * 0.6 + 3.5);
    const [lx, ly] = project(x1, y0 + labelLen / 2 + 16, (z0 + z1) / 2);
    slabs.push(`<g>
  ${contactShadow(x0, x1, y0, y1, shadowZ, T.shadow)}
  <polygon points="${pts(fc.top)}" fill="${top}"/>
  <polygon points="${pts(fc.left)}" fill="${shade(top, SHADE.left)}"/>
  <polygon points="${pts(fc.right)}" fill="${shade(top, SHADE.right)}"/>
  <polyline points="${pts([fc.left[3], fc.left[2], fc.right[3]])}" fill="none" stroke="${T.edge}" stroke-width="1"/>
  <polyline points="${pts([fc.top[3], fc.left[3]])} ${pts([fc.top[2], fc.left[2]])}" fill="none" stroke="${T.edge}" stroke-width="1"/>
  <polygon points="${pts(fc.top)}" fill="none" stroke="${T.primary}" stroke-width="1" opacity=".9"/>
  <text transform="matrix(${f(C)},-0.5,0,1,${f(lx)},${f(ly)})" text-anchor="middle" dominant-baseline="central" font-family="${FONT}" font-size="${LABEL}" font-weight="600" letter-spacing="3.5" fill="${T.label}">${layer.label}</text>
</g>`);

    const n = layer.techs.length;
    const ty0 = (li === nL - 1 ? 0 : D[li + 1]) + G.backPad;
    const rowLayer = [];
    layer.techs.forEach((tech, i) => {
      const tx0 = -rowW(n) / 2 + i * (G.tile + G.gapX), tx1 = tx0 + G.tile;
      const ty1 = ty0 + G.tile, tz0 = z1, tz1 = z1 + G.tileH;
      const tf = boxFaces(tx0, tx1, ty0, ty1, tz0, tz1);
      for (const p of silhouette(tx0, tx1, ty0, ty1, tz0, tz1)) grow(p[0], p[1] - G.bob, 4);

      // Logo lying flat on the top face: logo +u -> world -Y, logo +v -> world +X.
      // Composed with the isometric projection this gives the affine matrix
      // below (det > 0, so the logo is never mirrored).
      const lg = logos[themeName][`${li}:${i}`];
      const [vx, vy, vw, vh] = lg.vb;
      const k = (G.tile * G.logo) / Math.max(vw, vh);
      const [cx, cy] = project((tx0 + tx1) / 2, (ty0 + ty1) / 2, tz1);
      const a = k * C, b = -k / 2, c = k * C, d = k / 2;
      const e = cx - (a * (vx + vw / 2) + c * (vy + vh / 2));
      const ff = cy - (b * (vx + vw / 2) + d * (vy + vh / 2));

      const dur = 9 + (tileIndex % 4) * 1.3;           // 9s – 12.9s, never in sync
      const begin = -((tileIndex * 2.11) % dur);
      tileIndex++;
      rowLayer.push(`<g>
  ${contactShadow(tx0, tx1, ty0, ty1, tz0, T.shadow, [[2, 0.18], [6, 0.08]])}
  <g>
    <animateTransform attributeName="transform" type="translate" values="0 0;0 ${-G.bob};0 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="${f(dur)}s" begin="${f(begin)}s" repeatCount="indefinite"/>
    <polygon points="${pts(tf.top)}" fill="${T.tile}"/>
    <polygon points="${pts(tf.left)}" fill="${shade(T.tile, SHADE.left)}"/>
    <polygon points="${pts(tf.right)}" fill="${shade(T.tile, SHADE.right)}"/>
    <polyline points="${pts([tf.top[3], tf.left[3]])}" fill="none" stroke="${T.edge}" stroke-width="1"/>
    <polyline points="${pts([tf.top[2], tf.left[2]])}" fill="none" stroke="${T.edge}" stroke-width="1"/>
    <polygon points="${pts(tf.top)}" fill="none" stroke="${T.primary}" stroke-width="1" opacity=".75"/>
    <g filter="url(#mute)"><g transform="matrix(${f(a)},${f(b)},${f(c)},${f(d)},${f(e)},${f(ff)})"><title>${tech.name}</title>${lg.inner}</g></g>
  </g>
</g>`);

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
  <filter id="mute" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="${G.saturation}"/></filter>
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
  const svg = build(theme, logos);
  await writeFile(join(ROOT, 'assets', `stack-${theme}.svg`), svg);
  console.log(`wrote assets/stack-${theme}.svg  (${(svg.length / 1024).toFixed(1)} KB)`);
}
