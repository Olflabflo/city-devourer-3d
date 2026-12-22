import { piece, shade, withContactShadow, type Piece } from './world-models.ts';
import type { Shape } from './shapes.ts';

// Harbor props use absolute sizes (metres-ish); the harbor generator places them as they are.
type Args = [color: number, x: number, y: number, z: number, w: number, h: number, d: number, shape?: Shape, yaw?: number, pitch?: number, roll?: number];
const m = (...a: Args) => piece(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9], a[10], 'matte');
const g = (...a: Args) => piece(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9], a[10], 'gloss');
const l = (...a: Args) => piece(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9], a[10], 'glow');

const dark = 0x283949, glass = 0x5ab8e8, glassDeep = 0x3b7fa8, warm = 0xffc85a, concrete = 0xb8ada0;
const steel = 0xa9b3bf, ink = 0x22252e, trim = 0xf1ece0;

export function building(w: number, h: number, d: number, color: number, tower: boolean): Piece[] {
  const parts: Piece[] = [
    m(0xa99588, 0, .18, 0, w + .4, .36, d + .4, 'rbox'),
    m(color, 0, h / 2, 0, w, h, d),
    m(shade(color, .75), 0, .9, 0, w + .06, 1.5, d + .06),
  ];
  // Ground floor: shop windows, door and awning on the street side
  parts.push(g(glassDeep, -w * .18, .95, d / 2 + .04, w * .45, 1.1, .05), l(warm, -w * .18, .95, d / 2 + .02, w * .42, .9, .02),
    m(ink, w * .28, .8, d / 2 + .04, .9, 1.5, .06), m(trim, w * .28, 1.58, d / 2 + .06, 1.05, .08, .06));
  if (!tower) parts.push(m(color === 0xf0c98f ? 0x3c8a6a : 0xf15636, -w * .18, 1.7, d / 2 + .35, w * .5, .08, .7, 'box', 0));
  const floors = Math.max(1, Math.floor((h - 1.8) / 1.55));
  const cols = Math.max(2, Math.round(w / 1.6));
  for (let i = 0; i < floors; i++) {
    const y = 2.25 + i * 1.55;
    if (tower) {
      for (const side of [-1, 1]) {
        parts.push(g(i % 4 === 2 ? 0x7fc7da : glass, 0, y, side * (d / 2 + .02), w * .9, 1.05, .05));
        parts.push(g(i % 4 === 2 ? 0x7fc7da : glass, side * (w / 2 + .02), y, 0, .05, 1.05, d * .9));
      }
      continue;
    }
    for (const side of [-1, 1]) {
      for (let c = 0; c < cols; c++) {
        const x = (c - (cols - 1) / 2) * (w * .8 / cols);
        const lit = (i * 7 + c * 3 + (side > 0 ? 1 : 0)) % 5 === 0;
        parts.push((lit ? l : g)(lit ? 0xffe2a0 : glass, x, y, side * (d / 2 + .02), w * .45 / cols, .75, .05));
        parts.push(m(trim, x, y - .43, side * (d / 2 + .06), w * .55 / cols, .07, .1));
        if ((i + c) % 3 === 0 && side > 0) parts.push(m(0x8a5a36, x, y - .36, d / 2 + .12, w * .45 / cols, .12, .14),
          ...[-1, 0, 1].map(k => m([0xff6f91, 0xffd23a, 0xf15636][(c + k + 3) % 3], x + k * w * .14 / cols, y - .27, d / 2 + .13, .07, .06, .06, 'crown')));
      }
      parts.push(g(glass, side * (w / 2 + .02), y, 0, .05, .75, d * .55));
    }
    if (i % 2 === 1) parts.push(m(trim, 0, y - .5, d / 2 + .3, w * .5, .07, .6), ...[-1, 1].map(s => m(dark, s * w * .25, y - .3, d / 2 + .58, .04, .4, .04, 'pole')),
      m(dark, 0, y - .1, d / 2 + .58, w * .5, .04, .04));
  }
  // Floor bands and corners
  for (let i = 0; i <= floors; i++) parts.push(m(shade(color, tower ? .7 : 1.12), 0, 1.6 + i * 1.55, 0, w + .08, .1, d + .08));
  if (tower) for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push(m(shade(color, .8), sx * w / 2, h / 2, sz * d / 2, .3, h, .3));
  // Roof
  parts.push(m(dark, 0, h + .12, 0, w + .15, .24, d + .15));
  if (tower) {
    parts.push(m(shade(color, .85), 0, h + 1, 0, w * .6, 1.8, d * .6), g(glass, 0, h + 1.1, d * .3 + .01, w * .5, 1.2, .04),
      m(dark, 0, h + 1.95, 0, w * .65, .12, d * .65), m(steel, 0, h + 3.2, 0, .14, 2.5, .14, 'pole'), l(0xff4a3a, 0, h + 4.5, 0, .3, .3, .3, 'sphere'),
      m(0x56606a, 0, h + 2.05, 0, w * .5, .04, w * .5, 'ring'));
  } else {
    parts.push(...[-1, 1].map(s => m(steel, s * w * .22, h + .55, -d * .15, 1.1, .7, .9, 'rbox')),
      m(0x8a6a4a, w * .25, h + .9, d * .2, .9, 1.2, .9, 'pole'), m(0x6a4a32, w * .25, h + 1.55, d * .2, 1.0, .25, 1.0, 'cone'),
      ...[-1, 1].flatMap(s => [m(0x6a4a32, w * .25 + s * .35, h + .35, d * .2, .06, .7, .06, 'pole')]));
  }
  return parts.map(p => p.shape === 'sphere' && Math.max(p.w, p.h, p.d) < .15 ? { ...p, shape: 'bead' as const } : p);
}

export function tree(large: boolean): Piece[] {
  const s = large ? 1.57 : .82;
  return withContactShadow([
    m(0x7a5a40, 0, s * .45, 0, .42, s * .9, .42, 'cone'),
    m(0x82644c, 0, s * .8, 0, .28, s * 1.6, .28, 'pole'),
    m(large ? 0x2f8a5a : 0x4b9e67, 0, s * 1.95, 0, s * 1.7, s * 1.35, s * 1.7, 'leafy'),
    m(large ? 0x3e9c64 : 0x5cae6a, s * .45, s * 2.35, s * .2, s * 1.1, s * .95, s * 1.1, 'leafy', 1),
    m(0x8cba62, -s * .3, s * 2.65, -s * .15, s * .95, s * .8, s * .95, 'leafy', 2),
    m(large ? 0x26774c : 0x3f8a58, -s * .5, s * 1.75, s * .45, s * .9, s * .7, s * .9, 'leafy', 3),
    m(0x9c8a72, 0, .03, 0, s * 1.1, .06, s * 1.1, 'pole'),
  ], .8);
}

export function bench(): Piece[] {
  return withContactShadow([
    ...[-.17, 0, .17].map(z => m(0xb76f49, 0, .55, z, 1.68, .06, .14)),
    ...[0, 1].map(i => m(0xc28657, 0, .8 + i * .17, -.28, 1.68, .12, .05)),
    ...[-.65, .65].flatMap(x => [m(dark, x, .27, 0, .08, .55, .45), m(dark, x, .7, -.26, .08, .5, .06), m(dark, x, .62, 0, .08, .06, .5)]),
  ], .9);
}

export function person(color: number): Piece[] {
  return withContactShadow([
    m(0x2e3a52, -.1, .27, 0, .15, .54, .17, 'capsule'), m(0x2e3a52, .1, .27, 0, .15, .54, .17, 'capsule'),
    m(color, 0, .78, 0, .42, .55, .26, 'capsule'),
    ...[-1, 1].map(s => m(color, s * .25, .75, 0, .11, .45, .11, 'capsule', 0, 0, s * .12)),
    m(0xe1ad81, 0, 1.18, 0, .24, .26, .24, 'sphere'),
    m(0x4a3226, 0, 1.27, -.02, .26, .14, .26, 'dome'),
  ], .9);
}

export function car(truck: boolean, color: number): Piece[] {
  const length = truck ? 6 : 3.75;
  const width = truck ? 2.13 : 1.52;
  const parts = [
    g(color, 0, .58, 0, length, .6, width, 'rbox'),
    m(0x1e2530, 0, .3, 0, length * .96, .18, width * .96),
  ];
  if (truck) {
    parts.push(g(color, 2.0, 1.25, 0, 1.6, 1.1, width * .96, 'rbox'), g(0x2a3a4a, 2.78, 1.35, 0, .06, .6, width * .8),
      m(0xe6e2c7, -.9, 1.5, 0, 3.9, 1.85, width, 'rbox'), m(color, -.9, 1.1, width / 2 + .01, 3.7, .18, .02), m(color, -.9, 1.1, -width / 2 - .01, 3.7, .18, .02));
  } else {
    parts.push(g(0x2a3a4a, .1, 1.05, 0, 1.9, .55, width * .82, 'rbox'), g(color, .1, 1.33, 0, 1.6, .1, width * .8, 'rbox'));
  }
  for (const z of [-1, 1]) {
    for (const x of truck ? [-2.1, -1.2, 2.0] : [-length * .3, length * .3]) {
      parts.push(m(0x1a1d22, x, .34, z * width / 2, .68, .68, .26, 'wheel'), g(steel, x, .34, z * (width / 2 + .13), .34, .34, .02, 'wheel'));
    }
    parts.push(l(0xfff2c8, length / 2, .68, z * width * .32, .06, .16, .3));
    parts.push(l(0xff4a3a, -length / 2, .68, z * width * .34, .06, .14, .26));
  }
  return withContactShadow(parts, .75);
}
