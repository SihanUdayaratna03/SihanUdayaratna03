#!/usr/bin/env node
// Desaturates every colour in the generated stat cards that is not part of the
// README palette, so third-party colours (e.g. the per-language bars in the
// top-languages card) sit at the same saturation as the stack's logos (88%).
//
//   node scripts/mute-cards.mjs assets/cards/*.svg
//
// Saturation uses the same luminance weights as SVG's feColorMatrix "saturate",
// so it matches the logo treatment in scripts/build-stack.mjs exactly.

import { readFile, writeFile } from 'node:fs/promises';

const SATURATION = 0.88;
const PALETTE = new Set(['#0d1117', '#161b22', '#21262d', '#30363d', '#8b949e', '#c9d1d9', '#e6edf3', '#6ea8dc', '#e5a54b']);

const expand = (h) => (h.length === 4 ? '#' + [...h.slice(1)].map((c) => c + c).join('') : h).toLowerCase();
function mute(h) {
  const full = expand(h);
  if (PALETTE.has(full)) return h;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(full.slice(i, i + 2), 16));
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const out = [r, g, b].map((c) => Math.round(Math.max(0, Math.min(255, l + SATURATION * (c - l)))));
  return '#' + out.map((v) => v.toString(16).padStart(2, '0')).join('');
}

const files = process.argv.slice(2);
if (!files.length) { console.error('usage: mute-cards.mjs <svg>...'); process.exit(1); }
for (const file of files) {
  const src = await readFile(file, 'utf8');
  let n = 0;
  const out = src.replace(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g, (m) => { const r = mute(m); if (r !== m) n++; return r; });
  await writeFile(file, out);
  console.log(`${file}: muted ${n} colour(s)`);
}
