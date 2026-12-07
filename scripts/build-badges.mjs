#!/usr/bin/env node
// Prints the README footer: three tiny shields.io "flat" badges (LinkedIn,
// Portfolio, Email), each rendered at height="18" so the size is exact.
//
//   node scripts/build-badges.mjs        # paste the output over the footer in README.md
//
// Fill: a low-saturation tint of the primary accent (22% of #6EA8DC over the
// #161B22 surface), so the badges sit in the palette without drawing the eye.
// Icons are white, inlined as base64 data URIs: Simple Icons no longer ships a
// LinkedIn mark, and one icon source keeps the three consistent.

import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(await readFile(join(ROOT, 'stack.config.json'), 'utf8'));

const SURFACE = '#161B22', TINT = 0.22, HEIGHT = 18, INK = '#FFFFFF';
const mix = (a, b, t) => [1, 3, 5].map((i) =>
  Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t)
    .toString(16).padStart(2, '0')).join('').toUpperCase();
const FILL = mix(SURFACE, cfg.palette.dark.primary, TINT);

const LINKS = [
  {
    label: 'LinkedIn', href: 'https://www.linkedin.com/in/sihan-udayaratna',
    // LinkedIn's mark, from devicon's linkedin-plain.
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><path fill="${INK}" d="M116 3H12a8.91 8.91 0 00-9 8.8v104.42a8.91 8.91 0 009 8.78h104a8.93 8.93 0 009-8.81V11.77A8.93 8.93 0 00116 3zM39.17 107H21.06V48.73h18.11zm-9-66.21a10.5 10.5 0 1110.49-10.5 10.5 10.5 0 01-10.54 10.48zM107 107H88.89V78.65c0-6.75-.12-15.44-9.41-15.44s-10.87 7.36-10.87 15V107H50.53V48.73h17.36v8h.24c2.42-4.58 8.32-9.41 17.13-9.41C103.6 47.28 107 59.35 107 75z"/></svg>`,
  },
  {
    label: 'Portfolio', href: 'https://sihan-udayaratna-n2lh.vercel.app/',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><g fill="none" stroke="${INK}" stroke-width="1.6"><circle cx="10" cy="10" r="8.6"/><ellipse cx="10" cy="10" rx="3.8" ry="8.6"/><path d="M1.4 10h17.2"/></g></svg>`,
  },
  {
    label: 'Email', href: 'mailto:sihanudayaratna92@gmail.com',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><g fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"><rect x="1.3" y="3.8" width="17.4" height="12.4" rx="1.6"/><path d="M1.8 4.6 10 11 18.2 4.6"/></g></svg>`,
  },
];

const badge = ({ label, icon }) => {
  const logo = encodeURIComponent('data:image/svg+xml;base64,' + Buffer.from(icon).toString('base64'));
  return `https://img.shields.io/badge/${encodeURIComponent(label)}-${FILL}?style=flat&labelColor=${FILL}&logo=${logo}`;
};

console.log(LINKS.map((l) =>
  `<a href="${l.href}"><img height="${HEIGHT}" alt="${l.label}" src="${badge(l)}" /></a>`).join('&nbsp;\n'));
