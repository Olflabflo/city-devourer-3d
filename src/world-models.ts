import type { Finish, Shape } from './shapes.ts';
import { legacyModel } from './legacy-models.ts';
export type { Finish, Shape } from './shapes.ts';

export type Piece = {
  shape: Shape; color: number; x: number; y: number; z: number;
  w: number; h: number; d: number; yaw: number; pitch: number; roll: number; finish: Finish;
  surface?: 'soil' | 'water';
  motion?: { kind: 'swing' | 'spin' | 'sway'; phase: number };
};
export function piece(color: number, x: number, y: number, z: number, w: number, h: number, d: number,
  shape: Shape = 'box', yaw = 0, pitch = 0, roll = 0, finish: Finish = 'matte'): Piece {
  return { color, x, y, z, w, h, d, shape, yaw, pitch, roll, finish };
}

type Args = [color: number, x: number, y: number, z: number, w: number, h: number, d: number,
  shape?: Shape, yaw?: number, pitch?: number, roll?: number];
const m = (...a: Args) => piece(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9], a[10], 'matte');
const g = (...a: Args) => piece(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9], a[10], 'gloss');
const l = (...a: Args) => piece(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9], a[10], 'glow');

export function shade(color: number, f: number) {
  const c = (shift: number) => Math.max(0, Math.min(255, Math.round(((color >> shift) & 255) * f)));
  return (c(16) << 16) | (c(8) << 8) | c(0);
}
export function mix(a: number, b: number, t: number) {
  const c = (shift: number) => Math.round(((a >> shift) & 255) * (1 - t) + ((b >> shift) & 255) * t);
  return (c(16) << 16) | (c(8) << 8) | c(0);
}
const TAU = Math.PI * 2;
const radial = (n: number, f: (t: number, i: number) => Piece | Piece[], offset = 0) =>
  Array.from({ length: n }, (_, i) => f(offset + i * TAU / n, i)).flat();
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

// Palette shared by all worlds
const wood = 0x9a6237, darkWood = 0x5d3a20, lightWood = 0xc99a62, plank = 0xb07a45;
const stone = 0x9b9c97, darkStone = 0x5d6068, slate = 0x4a5566;
const metal = 0x3d4b63, steel = 0xa9b3bf, ivory = 0xf2dfb4, white = 0xf6f7f2, snow = 0xf4fbff;
const leaf1 = 0x2f8f46, leaf2 = 0x55b24f, leaf3 = 0x1f6b3a, straw = 0xd4ad5a, terracotta = 0xc4633a;
const glass = 0x86d4f5, warmLight = 0xffd27a, gold = 0xf4c242, red = 0xd8453a, ink = 0x22252e;

/** Cone/pyramid cap that shares the slope of the body below it, e.g. snow on a peak. */
function cap(color: number, x: number, apex: number, z: number, w: number, h: number, d: number, frac: number,
  shape: Shape = 'cone', yaw = 0) {
  return m(color, x, apex - h * frac / 2, z, w * frac, h * frac, d * frac, shape, yaw);
}
/** Gable roof (ridge along z) with an optional cap layer on the upper part. */
function gable(color: number, y: number, w: number, h: number, d: number, top?: number, topFrac = .62) {
  const roof = [m(color, 0, y + h / 2, 0, w, h, d, 'wedge')];
  if (top !== undefined) roof.push(m(top, 0, y + h * (1 - topFrac / 2) + .025, 0, w * topFrac, h * topFrac, d + .04, 'wedge'));
  return roof;
}
function windowRow(color: number, y: number, z: number, xs: number[], w = .16, h = .22, finish: 'gloss' | 'glow' = 'gloss') {
  return xs.map(x => (finish === 'glow' ? l : g)(color, x, y, z, w, h, .04));
}
function merlons(color: number, y: number, radius: number, count: number, size = .16) {
  return radial(count, t => m(color, Math.cos(t) * radius, y, Math.sin(t) * radius, size, size * 1.3, size, 'box', -t));
}
function rectMerlons(color: number, y: number, w: number, d: number, step = .28, size = .15) {
  const out: Piece[] = [];
  for (let x = -w / 2; x <= w / 2 + 1e-6; x += step) out.push(m(color, x, y, -d / 2, size, size * 1.3, size), m(color, x, y, d / 2, size, size * 1.3, size));
  for (let z = -d / 2 + step; z < d / 2 - 1e-6; z += step) out.push(m(color, -w / 2, y, z, size, size * 1.3, size), m(color, w / 2, y, z, size, size * 1.3, size));
  return out;
}
function rocks(colors: number[], spots: [number, number, number][]) {
  return spots.map(([x, z, s], i) => m(colors[i % colors.length], x, s * .35, z, s, s * .7, s * .85, 'rock', i * 1.7));
}
function grassTufts(color: number, spots: [number, number][], s = .18) {
  return spots.map(([x, z], i) => m(i % 2 ? color : shade(color, 1.18), x, s * .3, z, s, s * .6, s, 'leafy', i));
}

// ---------- Trees and plants ----------
function fir(trunkH: number, tiers: number, snowy: boolean, colors = [leaf3, 0x2a7d48, 0x35925a]) {
  const out = [m(darkWood, 0, trunkH / 2, 0, .14, trunkH, .14, 'pole')];
  for (let i = 0; i < tiers; i++) {
    const w = 1.05 - i * (.75 / tiers), h = .62 - i * .04, y = trunkH * .55 + i * .34 + h / 2;
    out.push(m(colors[i % colors.length], 0, y, 0, w, h, w, 'cone', i * .7));
    if (snowy && i >= tiers - 3) out.push(cap(snow, 0, y + h / 2 + .01, 0, w, h, w, .42, 'cone', i * .7));
  }
  return out;
}
function palm(trunk: number, frond: number, fruit: number, lean = .28, bands = 0x8a5e3b) {
  const segs = 6, height = 1.5;
  const trunkParts = range(segs).map(i => {
    const t = i / segs;
    return m(i % 2 ? bands : trunk, lean * t * t, .13 + t * height, 0, .2 - t * .05, height / segs + .03, .2 - t * .05, 'barrel', 0, 0, -lean * t * .9);
  });
  const top = [lean, .13 + height];
  // spindle points along y; lay fronds outward and droop them
  const laid = radial(8, (t, i) => m(i % 2 ? frond : shade(frond, 1.25), top[0] + Math.cos(t) * .45, top[1] - (i % 2) * .05,
    Math.sin(t) * .45, .26, .95, .05, 'spindle', -t, 0, Math.PI / 2 + .35));
  return [...trunkParts, ...laid, ...range(3).map(i => g(fruit, top[0] + Math.cos(i * 2.1) * .1, top[1] - .1, Math.sin(i * 2.1) * .1, .14, .14, .14, 'sphere'))];
}
function broadTree(trunkH: number, canopy: [number, number, number, number, number][], trunk = wood) {
  return [
    m(trunk, 0, trunkH / 2, 0, .26, trunkH, .26, 'cone'),
    m(trunk, 0, trunkH * .45, 0, .18, trunkH * .9, .18, 'pole'),
    ...canopy.map(([x, y, z, s, c], i) => m(c, x, y, z, s, s * .82, s, 'leafy', i * 1.3)),
  ];
}
function flowerHead(petal: number, center: number, y: number, r: number, count = 8, tilt = .5) {
  return [
    ...radial(count, t => m(petal, Math.cos(t) * r * .55, y, Math.sin(t) * r * .55, r * .5, r * 1.1, r * .12, 'spindle', -t, 0, tilt - Math.PI / 2)),
    g(center, 0, y + .03, 0, r * .55, r * .3, r * .55, 'sphere'),
  ];
}
function leafBlade(color: number, x: number, y: number, z: number, len: number, wid: number, yaw: number, tilt = .15, vein = shade(color, 1.35)) {
  return [
    m(color, x, y, z, wid, len, .06, 'spindle', yaw, 0, Math.PI / 2 - tilt),
    m(vein, x, y + .035, z, .035, len * .92, .035, 'pole', yaw, 0, Math.PI / 2 - tilt),
  ].map(p => ({ ...p, pitch: 0 }));
}

// ---------- Vessels ----------
function hull(len: number, wid: number, depth: number, top: number, bottom: number, deck: number) {
  return [
    m(bottom, 0, depth * .35, 0, len, depth * .7, wid, 'bowl'),
    m(top, 0, depth * .78, 0, len * .985, depth * .2, wid * .985, 'pole'),
    m(deck, 0, depth * .89, 0, len * .93, .03, wid * .9, 'pole'),
  ];
}
function vase(body: number, band: number, x = 0, z = 0, s = 1, handles = true) {
  return [
    m(body, x, .5 * s, z, .8 * s, 1 * s, .8 * s, 'vase'),
    m(band, x, .52 * s, z, .76 * s, .07 * s, .76 * s, 'ring'),
    m(shade(band, .7), x, .4 * s, z, .78 * s, .04 * s, .78 * s, 'ring'),
    ...(handles ? [-1, 1].map(side => m(body, x + side * .25 * s, .78 * s, z, .3 * s, .3 * s, .3 * s, 'ring', 0, Math.PI / 2, 0)) : []),
  ];
}
function barrel(body = wood, hoop = metal) {
  return [
    m(body, 0, .5, 0, .86, 1, .86, 'barrel'),
    ...[.17, .5, .83].map(y => m(hoop, 0, y, 0, y === .5 ? .99 : .93, .06, y === .5 ? .99 : .93, 'ring')),
    m(shade(body, .8), 0, 1.0, 0, .66, .03, .66, 'pole'),
    m(shade(body, .9), .58, .22, .35, .42, .44, .42, 'barrel', 0, Math.PI / 2, 0),
  ];
}
function chest(body: number, trim: number, loot: boolean) {
  return [
    m(body, 0, .3, 0, 1.4, .6, .82, 'rbox'),
    m(shade(body, 1.1), 0, .6, 0, .82, 1.36, .82, 'pole', 0, 0, Math.PI / 2),
    ...[-.45, .45].map(x => g(trim, x, .48, 0, .1, .85, .88, 'rbox')),
    g(trim, 0, .6, .42, .18, .22, .06, 'rbox'),
    ...(loot ? [
      ...range(7).map(i => g(gold, -.55 + i * .2 + (i % 2) * .04, .03 + (i % 3) * .03, .55 + (i % 3) * .08, .16, .04, .16, 'pole')),
      g(0x2fd0c8, .62, .1, .45, .12, .16, .12, 'gem'), g(red, -.65, .08, .5, .1, .14, .1, 'gem'),
    ] : []),
  ];
}
function mast(x: number, h: number, sail: number, sails: number, mastColor = darkWood, flag?: number) {
  const out = [m(mastColor, x, h / 2, 0, .06, h, .06, 'pole')];
  for (let i = 0; i < sails; i++) {
    const y = h * (.42 + i * .3), w = .9 - i * .22;
    out.push(m(mastColor, x, y + .2, 0, .035, w + .1, .035, 'pole', 0, Math.PI / 2, 0));
    out.push(m(sail, x + .06, y, 0, w, .45 - i * .05, .3, 'sail', Math.PI / 2));
  }
  if (flag !== undefined) out.push(m(flag, x - .12, h + .02, 0, .22, .13, .015));
  return out;
}
function person(shirt: number, skin = 0xe8b48c, hat?: number) {
  return [
    m(ink, -.06, .22, 0, .1, .44, .12, 'capsule'), m(ink, .06, .22, 0, .1, .44, .12, 'capsule'),
    m(shirt, 0, .6, 0, .3, .42, .2, 'capsule'),
    m(skin, 0, .9, 0, .18, .2, .18, 'sphere'),
    ...(hat !== undefined ? [m(hat, 0, .99, 0, .26, .04, .26, 'pole'), m(hat, 0, 1.03, 0, .15, .08, .15, 'pole')] : []),
  ];
}
function windmillBlades(color: number, x: number, y: number, z: number, r: number) {
  return radial(3, t => m(color, x + .02, y + Math.sin(t) * r / 2, z + Math.cos(t) * r / 2, .03, r, .08, 'spindle', 0, -t, 0));
}

function camel(fur: number) {
  return [
    m(fur, 0, .62, 0, .3, .8, .3, 'capsule', 0, 0, Math.PI / 2), m(shade(fur, 1.1), -.05, .85, 0, .32, .28, .26, 'sphere'),
    m(fur, .42, .85, 0, .12, .45, .12, 'capsule', 0, 0, -.5), m(fur, .55, 1.05, 0, .26, .13, .13, 'capsule', 0, 0, Math.PI / 2),
    ...[-1, 1].flatMap(z => [-.28, .28].map(x => m(shade(fur, .85), x, .25, z * .1, .07, .5, .07, 'pole'))),
    m(0xd8453a, -.05, .76, 0, .3, .05, .32, 'box'),
  ];
}

function gondolaMini(a: number) {
  return [
    m(ink, 0, .14, 0, 2, .28, .38, 'bowl'), m(0x2a2a33, 0, .27, 0, 1.9, .03, .34, 'pole'),
    m(ink, .95, .3, 0, .08, .5, .08, 'spindle', 0, 0, -.5), m(ink, -.95, .26, 0, .08, .4, .08, 'spindle', 0, 0, .5),
    g(steel, 1.06, .5, 0, .14, .22, .02), ...range(3).map(i => g(steel, 1.12, .4 + i * .06, 0, .1, .02, .02)),
    m(0xb3262e, -.05, .33, 0, .4, .1, .26, 'rbox'), g(gold, -.05, .4, 0, .42, .03, .27, 'rbox'),
    ...person(white, 0xe8b48c, ink).map(p => ({ ...p, x: p.x - .6, y: p.y * .75 + .27, w: p.w * .75, h: p.h * .75, d: p.d * .75 })),
    ...range(3).map(i => m(a, -.6, .63 + i * .06, 0, .23, .025, .16, 'pole')),
    m(darkWood, -.45, .55, .12, .03, 1.1, .03, 'pole', 0, .1, -.5),
  ];
}

// ---------- Insects ----------
function bug(head: number, body: number, legs: number, wide: boolean, extras: Piece[] = []) {
  return [
    g(body, -.42, .38, 0, wide ? .9 : .72, wide ? .55 : .42, wide ? .82 : .5, 'sphere'),
    g(shade(body, .85), .05, .36, 0, .32, .3, .3, 'sphere'),
    g(head, .38, .38, 0, .36, .32, .34, 'sphere'),
    ...[-1, 1].flatMap(side => [-.25, .05, .3].flatMap((x, i) => [
      m(legs, x, .26, side * .3, .05, .38, .05, 'capsule', 0, side * (1.05), (i - 1) * .3 * side),
      m(legs, x + (i - 1) * .1, .12, side * .56, .045, .28, .045, 'capsule', 0, side * -.6, 0),
    ])),
    ...[-1, 1].map(side => m(legs, .58, .58, side * .12, .03, .4, .03, 'capsule', 0, side * .5, -.7)),
    ...extras,
  ];
}


// ---------- Charm: small friendly details shared by all worlds ----------
type Spot = [x: number, y: number, z: number];
const at = (parts: Piece[], [x, y, z]: Spot, k = 1, yaw = 0) => parts.map(p => {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return { ...p, x: x + (p.x * c + p.z * s) * k, y: y + p.y * k, z: z + (-p.x * s + p.z * c) * k, w: p.w * k, h: p.h * k, d: p.d * k, yaw: p.yaw + yaw };
});
/** Two friendly eyes looking along +x. */
function eyes(x: number, y: number, z: number, size: number, gap = size * 1.1) {
  return [-1, 1].flatMap(sz => [
    g(white, x, y, z + sz * gap / 2, size * .7, size, size, 'sphere'),
    g(ink, x + size * .28, y, z + sz * gap / 2, size * .3, size * .55, size * .55, 'sphere'),
    l(white, x + size * .4, y + size * .14, z + sz * gap / 2 - size * .08, size * .1, size * .14, size * .14, 'sphere'),
  ]);
}
function tuft(colors: number[], spots: [number, number][], y = 0, s = .09) {
  return spots.flatMap(([x, z], i) => [
    m(i % 2 ? leaf2 : leaf1, x, y + s * .5, z, .02, s, .02, 'pole'),
    m(colors[i % colors.length], x, y + s * 1.05, z, s * .7, s * .5, s * .7, 'sphere'),
    l(0xfff2a8, x, y + s * 1.25, z, s * .22, s * .15, s * .22, 'sphere'),
  ]);
}
function puff(x: number, y: number, z: number, s: number, color = 0xf4f1ea) {
  return [[0, 0, 0, 1], [.5, .15, .1, .75], [-.45, .1, -.1, .7], [.1, .45, 0, .65]].map(([dx, dy, dz, k]) =>
    m(color, x + dx * s, y + dy * s, z + dz * s, s * k, s * k * .85, s * k, 'leafy'));
}
function bird(color: number, belly = white) {
  return [
    m(color, 0, .1, 0, .22, .16, .14, 'sphere'), m(belly, .04, .08, 0, .14, .1, .12, 'sphere'),
    m(color, .11, .18, 0, .12, .12, .12, 'sphere'), m(0xffa21a, .19, .18, 0, .07, .03, .03, 'cone', 0, 0, -Math.PI / 2),
    m(ink, .14, .2, .045, .025, .025, .02, 'sphere'), m(ink, .14, .2, -.045, .025, .025, .02, 'sphere'),
    m(shade(color, .8), -.13, .13, 0, .1, .03, .08, 'box', 0, 0, .4),
  ];
}
function heart(color: number, x: number, y: number, z: number, s: number, yaw = 0) {
  return [
    ...[-1, 1].map(k => m(color, x + Math.cos(yaw) * k * s * .22, y + s * .12, z - Math.sin(yaw) * k * s * .22, s * .5, s * .5, s * .18, 'sphere', yaw)),
    m(color, x, y - s * .16, z, s * .6, s * .6, s * .16, 'pyramid', yaw, 0, Math.PI),
  ];
}
function bunting(colors: number[], from: Spot, to: Spot, count: number, sag = .08) {
  const out: Piece[] = [];
  const dx = to[0] - from[0], dz = to[2] - from[2], yaw = Math.atan2(-dz, dx);
  for (let i = 0; i <= count; i++) {
    const t = i / count, drop = Math.sin(Math.PI * t) * sag;
    out.push(m(colors[i % colors.length], from[0] + dx * t, from[1] + (to[1] - from[1]) * t - drop - .035, from[2] + dz * t, .06, .07, .012, 'pyramid', yaw, 0, Math.PI));
  }
  out.push(m(ink, (from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - sag * .6, (from[2] + to[2]) / 2, Math.hypot(dx, dz), .006, .006, 'box', yaw));
  return out;
}
function lights(color: number, from: Spot, to: Spot, count: number, sag = .06) {
  return range(count + 1).map(i => {
    const t = i / count;
    return l(color, from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - Math.sin(Math.PI * t) * sag, from[2] + (to[2] - from[2]) * t, .045, .055, .045, 'sphere');
  });
}
function snowman() {
  return [
    m(snow, 0, .14, 0, .28, .26, .28, 'sphere'), m(snow, 0, .36, 0, .2, .19, .2, 'sphere'), m(snow, 0, .52, 0, .15, .14, .15, 'sphere'),
    m(0xff7a1a, .09, .52, 0, .025, .08, .025, 'cone', 0, 0, -Math.PI / 2), ...eyes(.06, .55, 0, .025, .05),
    m(red, 0, .45, 0, .17, .04, .17, 'ring'), m(ink, 0, .62, 0, .13, .03, .13, 'pole'), m(ink, 0, .67, 0, .08, .08, .08, 'pole'),
    ...[-1, 1].map(k => m(darkWood, 0, .38, k * .14, .015, .18, .015, 'pole', 0, k * .9, 0)),
  ];
}
function frog(color = 0x6fcf4a) {
  return [
    g(color, 0, .08, 0, .22, .14, .2, 'sphere'), g(shade(color, 1.2), .03, .06, 0, .14, .08, .16, 'sphere'),
    ...[-1, 1].flatMap(k => [g(color, .07, .16, k * .055, .07, .07, .07, 'sphere'), g(ink, .095, .17, k * .055, .03, .035, .035, 'sphere')]),
    m(0xd84a6a, .11, .09, 0, .02, .01, .08),
  ];
}
function fish(body: number, stripe = white) {
  return [
    g(body, 0, 0, 0, .3, .16, .1, 'spindle', 0, 0, Math.PI / 2),
    m(stripe, .04, 0, 0, .03, .15, .105), m(stripe, -.06, 0, 0, .025, .12, .105),
    g(body, -.17, 0, 0, .1, .12, .02, 'pyramid', 0, 0, Math.PI / 2), g(ink, .1, .02, .045, .025, .025, .02, 'sphere'), g(ink, .1, .02, -.045, .025, .025, .02, 'sphere'),
  ];
}
function mushroom(cap: number) {
  return [m(ivory, 0, .05, 0, .04, .1, .04, 'pole'), g(cap, 0, .1, 0, .12, .07, .12, 'dome'), ...range(3).map(i => m(white, Math.cos(i * 2) * .035, .125, Math.sin(i * 2) * .035, .02, .012, .02, 'sphere'))];
}
function butterfly(color: number) {
  return [m(ink, 0, 0, 0, .02, .1, .02, 'capsule', 0, 0, Math.PI / 2), ...[-1, 1].flatMap(k => [
    m(color, .01, .02, k * .05, .07, .015, .08, 'sphere', 0, k * .4, 0), m(shade(color, 1.2), -.04, .01, k * .04, .05, .012, .06, 'sphere', 0, k * .4, 0)])];
}
function lantern(color: number) {
  return [m(ink, 0, .12, 0, .01, .08, .01), l(color, 0, .05, 0, .07, .1, .07, 'barrel'), m(ink, 0, .105, 0, .05, .01, .05, 'pole')];
}
function cat(color = 0xf2a14a) {
  return [
    m(color, 0, .08, 0, .18, .13, .11, 'sphere'), m(color, .08, .17, 0, .11, .1, .1, 'sphere'),
    ...[-1, 1].map(k => m(color, .08, .23, k * .03, .035, .05, .03, 'pyramid')),
    m(ink, .135, .18, .022, .015, .02, .015, 'sphere'), m(ink, .135, .18, -.022, .015, .02, .015, 'sphere'),
    m(color, -.1, .14, 0, .025, .16, .025, 'capsule', 0, 0, .5),
  ];
}
function teddy(color = 0xb87a45) {
  return [
    m(color, 0, .14, 0, .2, .22, .16, 'sphere'), m(color, 0, .32, 0, .16, .15, .15, 'sphere'), m(shade(color, 1.3), .06, .3, 0, .06, .05, .07, 'sphere'),
    m(ink, .09, .31, 0, .02, .02, .025, 'sphere'), ...[-1, 1].flatMap(k => [m(color, 0, .4, k * .06, .06, .06, .03, 'sphere'), m(ink, .065, .35, k * .035, .015, .018, .015, 'sphere'),
      m(color, .02, .06, k * .07, .08, .07, .08, 'sphere'), m(color, .03, .18, k * .1, .06, .1, .06, 'capsule', 0, k * .5, 0)]),
    m(red, .02, .24, 0, .14, .03, .14, 'ring'),
  ];
}

type Build = (a: number, b: number) => Piece[];
const catalog: Record<string, Build> = {
  // ---------- Alpental ----------
  stone: () => [
    m(0x9a9b95, 0, .3, 0, 1, .6, .8, 'rock', .3), m(0x7f817d, .5, .2, .3, .5, .38, .45, 'rock', 1.2),
    m(0xb3b2aa, -.45, .16, -.25, .42, .3, .38, 'rock', 2), m(0x6aa44c, -.08, .55, .05, .42, .1, .32, 'leafy'),
  ],
  sapling: () => [...fir(.25, 3, false, [0x3c9a52, 0x4fae5c, 0x62bf66]), ...grassTufts(0x5aa646, [[.4, .2], [-.35, -.3]], .22)],
  fir: () => [...fir(.45, 5, true), ...rocks([stone, 0x85867f], [[.45, .3, .3], [-.4, .35, .22]])],
  chalet: a => [
    m(darkStone, 0, .14, 0, 1.3, .28, 1.05, 'rbox'),
    m(lightWood, 0, .55, 0, 1.2, .56, .95),
    ...range(4).map(i => m(shade(lightWood, .82), 0, .32 + i * .14, .48, 1.21, .02, .02)),
    ...gable(darkWood, .83, 1.5, .5, 1.3, snow, .7),
    m(darkWood, 0, .62, .6, 1.2, .04, .25), ...range(9).map(i => m(darkWood, -.56 + i * .14, .7, .72, .025, .16, .025)),
    m(darkWood, 0, .79, .72, 1.18, .025, .03),
    ...windowRow(warmLight, .55, .48, [-.35, .35], .2, .2, 'glow'),
    ...[-.35, .35].map(x => m(a, x, .42, .53, .26, .05, .07)), ...[-.42, -.35, -.28, .28, .35, .42].map(x => m(red, x, .46, .55, .05, .05, .05, 'sphere')),
    m(darkWood, 0, .33, .48, .22, .38, .04),
    m(darkStone, .42, 1.15, -.15, .16, .38, .16), m(snow, .42, 1.35, -.15, .2, .04, .2),
    ...rocks([stone], [[-.75, .4, .2]]), ...fir(.1, 2, true).map(p => ({ ...p, x: p.x + .8, z: p.z - .35, w: p.w * .45, h: p.h * .45, d: p.d * .45, y: p.y * .45 })),
  ],
  ridge: () => [
    m(0x8b8e8f, 0, .45, 0, 1.9, .9, 1, 'rock', .2), m(0x767a7e, .65, .35, .25, 1, .72, .8, 'rock', 1.1),
    m(0xa0a29f, -.7, .3, -.15, .9, .6, .75, 'rock', 2.1), m(0x6d7174, .15, .8, -.1, .8, .5, .55, 'rock', .8),
    m(snow, .12, 1.03, -.1, .4, .1, .3, 'rock'), ...grassTufts(0x5aa646, [[-.9, .45], [.9, -.35], [0, .55], [-.3, -.5]], .32),
    ...fir(.12, 3, true).map(p => ({ ...p, x: p.x - .95, z: p.z + .5, w: p.w * .5, h: p.h * .5, d: p.d * .5, y: p.y * .5 })),
  ],
  peak: () => [
    m(0x7c8088, 0, 1.0, 0, 1.9, 2.0, 1.7, 'cone', .3), cap(snow, 0, 2.0, 0, 1.9, 2.0, 1.7, .42, 'cone', .3),
    m(0x6c7078, .62, .62, .25, 1.1, 1.24, 1.0, 'cone', 1), cap(snow, .62, 1.24, .25, 1.1, 1.24, 1.0, .35, 'cone', 1),
    m(0x8d9196, -.6, .5, -.2, 1, 1, .9, 'cone', 2), cap(snow, -.6, 1, -.2, 1, 1, .9, .3, 'cone', 2),
    ...rocks([0x80848a, 0x9a9da0], [[.2, .8, .45], [-.75, .55, .4], [.85, -.45, .35]]),
    ...[[-.95, .3], [.95, .55], [-.2, .95]].flatMap(([x, z]) => fir(.1, 3, false).map(p => ({ ...p, x: p.x + x, z: p.z + z, w: p.w * .35, h: p.h * .35, d: p.d * .35, y: p.y * .35 }))),
  ],

  // ---------- Sahara ----------
  jar: a => [...vase(terracotta, a), ...vase(0xd9884f, 0x2c6f9e, .5, .3, .55, false)],
  palm: () => [...palm(0xa6784c, 0x4f9a3a, 0x7a4b25), m(0xe7b46c, 0, .06, 0, .9, .12, .9, 'dome')],
  mound: () => [
    m(0xe8a94e, 0, .3, 0, 1.8, .6, 1.4, 'dome'), m(0xf1c072, -.25, .42, .1, 1.1, .5, .9, 'dome'),
    ...range(4).map(i => m(0xd6923d, -.6 + i * .35, .06 + Math.sin(i) * .02, .55, .28, .02, .04, 'box', .3)),
    m(0x6f7a3a, .55, .58, -.1, .28, .2, .28, 'leafy'), m(0x8a6a3a, .55, .48, -.1, .03, .14, .03, 'pole'),
    ...rocks([0xb07a4a], [[-.7, -.35, .22]]),
  ],
  adobe: a => [
    m(0xd9935a, 0, .35, 0, 1.4, .7, 1, 'rbox'), m(0xe0a066, -.2, .86, -.1, .85, .45, .7, 'rbox'),
    m(0xc9824b, .48, .74, 0, .42, .06, 1.02), ...range(3).map(i => m(0xc9824b, .3 + i * .16, .79, .5, .08, .1, .03)),
    m(white, -.2, 1.12, -.1, .5, .32, .5, 'dome'), m(a, -.2, 1.3, -.1, .05, .1, .05, 'cone'),
    m(0x4a2c1a, .2, .26, .505, .24, .42, .03), ...[-.45, .5].map(x => m(0x3b2416, x, .5, .505, .16, .16, .03)),
    m(0x3b2416, -.2, .9, .255, .14, .16, .03),
    ...range(4).map(i => m(darkWood, -.55 + i * .22, .66, .55, .05, .05, .16)),
    ...range(4).map(i => m(0xc9824b, .72 - i * 0, .1 + i * .15, .3 - i * .12, .2, .06, .14)),
    ...vase(terracotta, a, .85, .55, .3, false),
  ],
  dune: () => [
    m(0xe39a42, 0, .3, 0, 2, .6, 1.3, 'cone', .4), m(0xf2b860, -.35, .42, -.1, 1.2, .55, .9, 'cone', 1.1),
    m(0xd0883a, .55, .22, .3, .9, .44, .7, 'cone', 2),
    ...range(6).map(i => m(0xf6c986, -.75 + i * .3, .05 + (i % 2) * .02, .55 - Math.abs(i - 2.5) * .05, .32, .015, .04, 'box', .5)),
    ...camel(0xc98a4a).map(p => ({ ...p, x: p.x * .28 + .7, y: p.y * .28, z: p.z * .28 - .45, w: p.w * .28, h: p.h * .28, d: p.d * .28 })),
  ],
  duneridge: () => [
    m(0xe39a42, 0, .5, 0, 2, 1, 1.3, 'cone', .2), m(0xf2b860, .65, .38, .25, 1.2, .76, .9, 'cone', .9),
    m(0xd0883a, -.7, .32, -.2, 1.1, .64, .9, 'cone', 1.6), m(0xf6c986, .05, .45, .5, 1.6, .2, .3, 'dome', .2),
    ...range(7).map(i => m(0xf6c986, -.9 + i * .3, .04, .7 - Math.abs(i - 3) * .04, .3, .015, .04, 'box', .4)),
    ...[0, 1, 2].flatMap(i => camel(i === 1 ? 0xb87a40 : 0xc98a4a).map(p => ({
      ...p, x: p.x * .3 - .3 + i * .42, y: p.y * .3, z: p.z * .3 + .8, w: p.w * .3, h: p.h * .3, d: p.d * .3 }))),
    ...rocks([0xa8703f], [[.95, -.5, .25]]),
  ],

  // ---------- Amazonas ----------
  seed: a => [
    m(0x7a4a26, 0, .25, 0, .55, .45, .85, 'sphere'), m(0x5a3519, 0, .25, 0, .57, .06, .87, 'ring', 0, Math.PI / 2, 0),
    m(0x9c6a3c, .35, .18, .3, .32, .28, .45, 'sphere', 1), m(0x4d9a3c, 0, .52, -.1, .05, .2, .05, 'pole'),
    ...leafBlade(0x5cbf4a, .1, .62, -.1, .35, .16, .4), ...leafBlade(a === 0 ? leaf2 : 0x4fb04f, -.1, .62, -.1, .3, .14, 3.5),
  ],
  leaf: () => [
    ...leafBlade(0x2e9b4a, 0, .2, 0, 1.9, .9, .3, .1), ...leafBlade(0x47b351, .35, .16, .35, 1.1, .5, 1.3, .1),
    ...range(4).flatMap(i => [-1, 1].map(s => m(0x7fd16b, -.5 + i * .3, .24, s * .16, .02, .3, .02, 'pole', .3 + s * .6, 0, Math.PI / 2))),
    g(0xbfeaff, -.2, .3, .05, .12, .1, .12, 'sphere'),
  ],
  'palm-amazon': () => [...palm(0x7d5a3a, 0x2e8f3c, 0x5c3a1d, .12, 0x6a4a2e), ...grassTufts(0x3f9a3f, [[.4, .3], [-.35, .25], [0, -.4]], .3)],
  stilt: a => [
    ...[-1, 1].flatMap(x => [-1, 1].map(z => m(darkWood, x * .55, .3, z * .4, .08, .6, .08, 'pole'))),
    m(plank, 0, .62, 0, 1.4, .06, 1.05), m(lightWood, 0, .88, -.05, 1.05, .48, .78),
    ...range(4).map(i => m(shade(lightWood, .85), 0, .7 + i * .12, .34, 1.06, .02, .02)),
    m(straw, 0, 1.35, -.05, 1.6, .55, 1.25, 'pyramid'), m(0xbf9440, 0, 1.68, -.05, .8, .3, .65, 'pyramid'),
    m(darkWood, .1, .82, .345, .22, .36, .03), g(warmLight, -.3, .92, .345, .18, .16, .03),
    ...[-1, 1].map(s => m(darkWood, .45 + s * .07, .3, .62, .03, .65, .03, 'pole', 0, -.4, 0)),
    ...range(4).map(i => m(darkWood, .45, .1 + i * .14, .55 + i * .05, .18, .02, .03)),
    m(0x3b8398, 0, .02, 0, 2, .03, 1.6, 'pole'),
    m(wood, -.55, .08, .72, .8, .14, .2, 'bowl'), m(a, -.4, .14, .72, .03, .5, .03, 'pole', .6, Math.PI / 2, 0),
  ],
  grove: () => [
    ...broadTree(.7, [[0, 1.0, 0, .9, leaf1], [.25, 1.25, .1, .6, leaf2], [-.2, 1.15, -.15, .6, leaf3]]),
    ...broadTree(.5, [[0, .75, 0, .7, leaf2], [.15, .95, 0, .45, 0x6fc25a]]).map(p => ({ ...p, x: p.x + .65, z: p.z + .35 })),
    ...broadTree(.45, [[0, .7, 0, .6, leaf3], [-.1, .88, .1, .4, leaf1]]).map(p => ({ ...p, x: p.x - .6, z: p.z + .4 })),
    ...range(5).flatMap(i => leafBlade(i % 2 ? 0x3f9a3f : 0x58b04a, Math.cos(i * 1.3) * .5, .12, Math.sin(i * 1.3) * .55 - .3, .5, .2, i * 1.3, .5)),
  ],
  banyan: a => [
    m(0x6b4428, 0, .55, 0, .7, 1.1, .7, 'cone'), m(0x6b4428, 0, .8, 0, .36, 1.4, .36, 'pole'),
    ...radial(7, t => m(0x5a3a22, Math.cos(t) * .55, .45, Math.sin(t) * .55, .05, .9, .05, 'pole', 0, Math.sin(t) * .08, -Math.cos(t) * .08)),
    ...radial(5, t => m(0x7a5030, Math.cos(t) * .3, .14, Math.sin(t) * .3, .14, .2, .5, 'capsule', -t, 0, Math.PI / 2 - .3)),
    ...[[0, 1.62, 0, 1.3, leaf1], [.6, 1.42, .3, 1, leaf2], [-.6, 1.45, -.2, 1.05, leaf3], [.15, 1.45, -.6, .9, leaf2], [-.3, 1.4, .6, .9, leaf1], [.2, 1.95, .1, .8, 0x4fae5c]]
      .map(([x, y, z, s, c], i) => m(c, x, y, z, s, s * .7, s, 'leafy', i)),
    ...range(6).map(i => m(a, Math.cos(i * 1.1) * .75, 1.35 + (i % 2) * .3, Math.sin(i * 1.1) * .7, .09, .09, .09, 'sphere')),
    ...range(4).map(i => m(0x3d7a2e, Math.cos(i * 1.6 + .4) * .7, .95, Math.sin(i * 1.6 + .4) * .7, .025, .7, .025, 'pole')),
  ],

  // ---------- Arktis ----------
  shard: () => [
    g(0xbfe9f2, 0, .4, 0, .4, .8, .4, 'gem', .3, 0, .15), g(0xe6fbff, .3, .28, .15, .3, .55, .3, 'gem', 1, 0, -.4),
    g(0x9ed8e8, -.28, .22, -.1, .26, .44, .26, 'gem', 2, 0, .5), m(snow, 0, .03, 0, .9, .06, .7, 'pole'),
  ],
  iceblock: () => [
    g(0xbfe7ef, 0, .3, 0, .9, .6, .8, 'rbox', .1), g(0xd7f4fa, .4, .22, .45, .55, .44, .5, 'rbox', .6),
    g(0xa9dbe8, -.1, .78, -.05, .6, .4, .55, 'rbox', -.3), m(snow, -.1, 1.0, -.05, .62, .06, .57, 'rbox', -.3),
    m(snow, 0, .61, 0, .92, .05, .82, 'rbox', .1),
  ],
  floe: () => [
    m(0xeaf7fb, 0, .08, 0, 1.9, .16, 1.4, 'rock'), m(0x9fd5e6, 0, .03, 0, 2, .06, 1.5, 'rock', .4),
    g(0xc9eef6, .5, .3, -.2, .45, .45, .4, 'gem', .5),
    m(0x8c8f96, -.3, .25, .15, .26, .7, .3, 'capsule', .4, 0, Math.PI / 2), m(0x9ea2a8, -.63, .32, .27, .22, .2, .2, 'sphere'),
    m(ink, -.72, .34, .3, .04, .04, .04, 'sphere'),
  ],
  polarhut: a => [
    m(snow, 0, .06, 0, 1.6, .12, 1.2, 'rock'),
    m(a, 0, .38, 0, 1.3, .5, .85, 'rbox'), m(white, 0, .62, 0, 1.36, .55, .9, 'dome'),
    m(shade(a, .7), 0, .38, .43, 1.3, .06, .02), m(ink, .35, .32, .43, .22, .38, .03),
    ...windowRow(warmLight, .45, .43, [-.15, -.45], .18, .14, 'glow'),
    m(metal, -.45, .9, -.2, .04, .7, .04, 'pole'), l(red, -.45, 1.27, -.2, .07, .07, .07, 'sphere'),
    m(steel, .35, .95, -.15, .32, .14, .32, 'bowl', 0, -.6, 0), m(metal, .35, .82, -.15, .03, .2, .03, 'pole'),
    ...range(3).map(i => m(0x5a6f86, -.7 + i * .17, .14, .55, .15, .22, .15, 'barrel')),
  ],
  iceberg: () => [
    m(0x3f86a8, 0, .02, 0, 2, .04, 1.6, 'pole'),
    g(0xd6f2f8, 0, .7, 0, 1.4, 1.4, 1.1, 'rock', .2), g(0xbfe7ef, .5, .5, .3, .9, 1, .8, 'rock', 1),
    g(0xe8fbff, -.25, 1.25, -.1, .7, .8, .6, 'gem', .4), g(0xa6d9e8, -.6, .4, .2, .7, .8, .6, 'rock', 2),
    m(snow, -.05, 1.38, 0, .9, .16, .7, 'rock'), g(0x7fc3da, .35, .25, .55, .4, .3, .3, 'gem'),
  ],
  station: a => [
    m(snow, 0, .03, 0, 2, .06, 1.6, 'rock'),
    ...[-1, 1].flatMap(x => [-1, 1].map(z => m(metal, x * .55, .2, z * .3, .06, .4, .06, 'pole'))),
    m(a, 0, .58, 0, 1.4, .38, .72, 'rbox'), ...windowRow(warmLight, .62, .365, [-.45, -.15, .15, .45], .16, .12, 'glow'),
    m(white, 0, .8, 0, 1.42, .06, .74),
    m(white, -.4, 1.05, 0, .45, .45, .45, 'sphere'), m(steel, -.4, .86, 0, .08, .15, .08, 'pole'),
    ...range(5).map(i => m(steel, .45, .85 + i * .18, -.15, .2 - i * .025, .02, .02, 'box', i)), m(steel, .45, 1.2, -.15, .03, .8, .03, 'pole'),
    l(red, .45, 1.62, -.15, .06, .06, .06, 'sphere'),
    m(steel, .85, .6, .5, .04, 1.2, .04, 'pole'), m(white, .87, 1.2, .5, .1, .16, .1, 'capsule', 0, 0, Math.PI / 2), ...windmillBlades(white, .92, 1.2, .5, .5),
    m(metal, -.85, .45, .55, .03, .9, .03, 'pole'), m(a, -.75, .82, .55, .2, .13, .01),
    ...[-.2, .1].map(x => m(0xb6c2cc, x - .6, .15, -.6, .2, .45, .2, 'capsule', 0, 0, Math.PI / 2)),
  ],

  // ---------- Vulkaninsel ----------
  lavastone: () => [
    m(0x2c2730, 0, .3, 0, 1, .6, .8, 'rock', .3), m(0x3a3340, .45, .2, .3, .5, .38, .45, 'rock', 1.2),
    l(0xff6a1f, .05, .45, .38, .25, .04, .04, 'box', .4), l(0xffa133, -.2, .35, .3, .04, .2, .04, 'box', 0, 0, .5),
    l(0xff6a1f, .5, .3, .5, .12, .03, .03), m(0x24202a, -.45, .14, -.2, .4, .28, .36, 'rock', 2),
  ],
  'crystal-volcano': a => [
    m(0x2c2730, 0, .12, 0, 1.1, .24, .9, 'rock'),
    g(a, 0, .65, 0, .34, 1.1, .34, 'crystal', .2, 0, .05), g(shade(a, 1.2), .3, .45, .15, .24, .75, .24, 'crystal', 1, 0, -.35),
    g(0xa34cff, -.28, .42, -.05, .24, .7, .24, 'crystal', 2, 0, .4), g(shade(a, .8), .05, .35, -.3, .2, .5, .2, 'crystal', 0, .4, 0),
    l(0xffd38a, 0, .9, 0, .08, .2, .08, 'gem'),
  ],
  basalt: () => [
    ...[[0, 0, 1.4], [.36, .1, 1.1], [-.34, .12, 1.2], [.12, .38, .9], [-.18, -.34, 1.0], [.32, -.3, .75], [-.5, .4, .6], [.55, .45, .5]]
      .flatMap(([x, z, h], i) => [m(i % 2 ? 0x3a3a44 : 0x46454f, x, h / 2, z, .36, h, .36, 'hex'), m(0x5e5c66, x, h + .01, z, .34, .02, .34, 'hex')]),
    l(0xff7a26, .1, .03, .7, .5, .03, .08, 'box', .3),
  ],
  'ridge-volcano': () => [
    m(0x3b3540, 0, .45, 0, 1.9, .9, 1, 'rock', .2), m(0x2e2933, .65, .35, .25, 1, .72, .8, 'rock', 1.1),
    m(0x4a4350, -.7, .3, -.15, .9, .6, .75, 'rock', 2.1), m(0x332e38, .15, .8, -.1, .8, .5, .55, 'rock', .8),
    l(0xff6a1f, .1, .5, .48, .06, .5, .04, 'box', 0, 0, .3), l(0xffa133, -.4, .3, .4, .05, .35, .04, 'box', 0, 0, -.4),
    l(0xff6a1f, 0, .03, .65, .9, .03, .12, 'box', .2),
  ],
  'side-cone': () => [
    m(0x3a3340, 0, .45, 0, 1.9, .9, 1.7, 'frustum', .3), m(0x2c2730, 0, .9, 0, .5, .05, .45, 'ring'),
    l(0xff5a1a, 0, .9, 0, .38, .04, .34, 'pole'),
    ...[.4, 2.6].map(t => l(0xff8a2a, Math.cos(t) * .62, .42, Math.sin(t) * .55, .09, .95, .05, 'capsule', -t, 0, .5)),
    ...[[0, 1.25, .45], [.1, 1.6, .36], [-.05, 1.9, .28]].map(([x, y, s]) => m(0x8a8790, x, y, 0, s, s * .8, s, 'leafy')),
    ...rocks([0x2c2730], [[.9, .4, .25]]),
  ],
  volcano: () => [
    m(0x3a3340, 0, .5, 0, 2, 1, 1.9, 'frustum', .2), m(0x2e2933, 0, 1.15, 0, 1.1, .5, 1.05, 'frustum'),
    m(0x26222b, 0, 1.41, 0, .6, .1, .56, 'ring'), l(0xff5a1a, 0, 1.4, 0, .48, .05, .45, 'pole'), l(0xffc04a, 0, 1.43, 0, .22, .03, .22, 'pole'),
    ...[.3, 2.3, 4.2].map(t => l(0xff7a26, Math.cos(t) * .44, 1.15, Math.sin(t) * .42, .08, .58, .05, 'capsule', -t, 0, .5)),
    ...[.5, 2.6, 4.5].map(t => l(0xff5a1a, Math.cos(t) * .78, .5, Math.sin(t) * .74, .1, 1.08, .05, 'capsule', -t, 0, .46)),
    ...[[0, 1.75, .5], [.12, 2.15, .42], [-.05, 2.5, .34], [.2, 2.8, .26]].map(([x, y, s]) => m(0x7d7a84, x, y, 0, s, s * .8, s, 'leafy')),
    ...rocks([0x2c2730, 0x46404c], [[.95, .3, .3], [-.85, -.5, .35], [.3, -.9, .25]]),
  ],

  // ---------- Containerhafen ----------
  crate: a => [
    m(plank, 0, .4, 0, 1.2, .8, .85, 'rbox'),
    ...[-.4, 0, .4].map(x => m(shade(plank, .8), x, .4, .43, .04, .8, .02)),
    ...[-1, 1].map(s => m(shade(plank, .75), 0, .4, .43, 1.3, .07, .02, 'box', 0, 0, s * .58)),
    m(a, .3, .55, .435, .22, .1, .01), m(steel, 0, .81, 0, 1.22, .03, .05),
    m(0x6a8db0, .55, .22, .55, .45, .44, .45, 'rbox', .4),
  ],
  buoy: a => [
    m(a, 0, .2, 0, .9, .4, .9, 'bowl'), m(white, 0, .43, 0, .92, .08, .92, 'pole'),
    ...radial(4, t => m(metal, Math.cos(t) * .22, .72, Math.sin(t) * .22, .04, .55, .04, 'pole', 0, -Math.sin(t) * .25, Math.cos(t) * .25)),
    m(a, 0, .78, 0, .3, .3, .3, 'pole'), m(white, 0, .88, 0, .31, .08, .31, 'pole'),
    m(metal, 0, 1.0, 0, .12, .1, .12, 'pole'), l(0xfff0a0, 0, 1.1, 0, .12, .12, .12, 'sphere'),
  ],
  container: (a, b) => {
    const box = (c: number, x: number, y: number, z: number, yaw = 0) => [
      m(c, x, y, z, 1.6, .5, .55, 'box', yaw),
      ...range(9).map(i => m(shade(c, .82), x + (-.7 + i * .175) * Math.cos(yaw), y, z - (-.7 + i * .175) * Math.sin(yaw) + .28 * Math.cos(yaw), .03, .46, .02, 'box', yaw)),
      m(shade(c, .7), x + .805 * Math.cos(yaw), y, z - .805 * Math.sin(yaw), .02, .48, .5, 'box', yaw),
    ];
    return [...box(a, 0, .25, 0), ...box(0x2f6fb0, .05, .75, 0, 0), ...box(b === 0 ? red : 0xc23b2f, .1, .25, .62, .05)];
  },
  crane: a => [
    ...[-1, 1].flatMap(x => [-1, 1].map(z => m(a, x * .45, .65, z * .35, .1, 1.3, .1))),
    ...[-1, 1].map(z => m(a, 0, .5, z * .35, 1, .07, .07)), ...[-1, 1].map(x => m(a, x * .45, 1.3, 0, .1, .1, .8)),
    m(a, .3, 1.4, 0, 2.4, .12, .22), m(shade(a, .8), -.7, 1.55, 0, .5, .25, .5),
    m(metal, .1, 1.25, .2, .3, .2, .22), g(glass, .1, 1.25, .315, .26, .14, .01),
    m(ink, 1.2, 1.05, 0, .02, .65, .02, 'pole'), m(0xf28c28, 1.2, .7, 0, .5, .08, .2),
    ...range(6).map(i => m(i % 2 ? ink : 0xf2d43a, -.2 + i * .25, 1.47, 0, .12, .02, .23)),
    l(red, 1.45, 1.47, 0, .05, .05, .05, 'sphere'),
  ],
  coaster: (a, b) => [
    ...hull(1.9, .62, .45, 0x2d3a4a, 0x9a2d2d, 0x6c7a6a),
    m(white, -.65, .6, 0, .35, .3, .45, 'rbox'), ...windowRow(glass, .65, .23, [-.72, -.6], .08, .07), g(glass, -.48, .68, 0, .01, .08, .3),
    m(metal, -.72, .85, 0, .08, .2, .08, 'pole'), m(a, -.72, .93, 0, .09, .05, .09, 'pole'),
    ...[-.1, .3, .65].map((x, i) => m([a, b, 0x2f6fb0][i], x, .55, 0, .36, .2, .4, 'rbox')),
    m(steel, .45, .78, 0, .03, .5, .03, 'pole'), m(steel, .6, .9, 0, .4, .025, .025, 'box', 0, 0, -.3),
  ],
  cargo: (a, b) => [
    ...hull(2, .66, .45, 0x1f3a5a, 0xa42f2f, 0x55606a),
    m(white, -.75, .75, 0, .28, .6, .5, 'rbox'), m(white, -.75, 1.07, 0, .34, .06, .6),
    ...[.62, .8, .98].flatMap(y => windowRow(glass, y, .255, [-.83, -.75, -.67], .05, .06)),
    m(0x2c2c34, -.88, 1.15, 0, .12, .2, .14), m(a, -.88, 1.2, 0, .125, .05, .145),
    ...range(5).flatMap(i => range(2).flatMap(row => range(2).map(level => {
      const colors = [a, b, 0x2f6fb0, red, 0xe8e2d0, 0x3c9a6a];
      return m(colors[(i * 3 + row * 2 + level) % colors.length], -.35 + i * .25, .54 + level * .15, (row - .5) * .26, .23, .14, .24, 'box');
    }))),
    m(steel, .9, .65, 0, .03, .4, .03, 'pole'), l(0xfff0a0, .9, .86, 0, .04, .04, .04, 'sphere'),
  ],

  // ---------- Piratenbucht ----------
  barrel: () => barrel(),
  chest: a => chest(0x7a4a26, a === 0 ? gold : gold, true),
  'palm-pirate': () => [...palm(0xa6784c, 0x3e9a46, 0x6b4421, .4), m(0xe9cf8a, .1, .06, 0, 1.1, .12, 1, 'dome')],
  dinghy: a => [
    ...hull(1.5, .6, .4, wood, darkWood, plank), m(plank, 0, .38, 0, .1, .04, .5), m(plank, .35, .38, 0, .1, .04, .45),
    ...[-1, 1].map(s => m(lightWood, .15, .42, s * .38, .04, .9, .04, 'pole', s * .4, Math.PI / 2, 0)),
    m(a, -.45, .36, 0, .24, .1, .3, 'rbox'),
  ],
  sloop: (a) => [
    ...hull(1.9, .7, .55, darkWood, 0x3e2716, plank), m(a, 0, .4, 0, 1.92, .04, .71, 'pole'),
    ...mast(.05, 1.5, 0x26232a, 2, darkWood, ink), m(darkWood, 1.05, .5, 0, .6, .03, .03, 'box', 0, 0, .3),
    m(0x26232a, .65, .75, 0, .45, .55, .15, 'sail', 0, 0, .3),
    ...[-1, 1].flatMap(s => [-.4, .2].map(x => m(ink, x, .36, s * .36, .05, .14, .05, 'pole', 0, Math.PI / 2, 0))),
    l(warmLight, -.85, .65, 0, .08, .1, .08, 'rbox'),
  ],
  galleon: a => [
    ...hull(2, .78, .62, darkWood, 0x3e2716, plank), m(a, 0, .45, 0, 2.02, .05, .8, 'pole'),
    m(darkWood, -.72, .72, 0, .5, .35, .66, 'rbox'), m(plank, -.72, .91, 0, .52, .03, .68), m(gold, -.98, .72, 0, .02, .2, .4),
    ...windowRow(warmLight, .74, .34, [-.85, -.7, -.55], .08, .08, 'glow'),
    ...mast(-.3, 1.6, 0x26232a, 3, darkWood, ink), ...mast(.35, 1.4, 0x26232a, 2, darkWood),
    m(darkWood, 1.15, .6, 0, .7, .04, .04, 'box', 0, 0, .35), m(0x26232a, .85, .85, 0, .4, .55, .15, 'sail', 0, 0, .3),
    m(white, -.42, 1.62, 0, .06, .06, .02, 'sphere'),
    ...[-1, 1].flatMap(s => [-.35, 0, .35].map(x => m(ink, x, .38, s * .41, .06, .12, .06, 'pole', 0, Math.PI / 2, 0))),
    l(warmLight, -1.0, .98, 0, .08, .12, .08, 'rbox'),
  ],

  // ---------- Korallenriff ----------
  shell: a => [
    ...range(7).map(i => m(i % 2 ? 0xffd6c4 : 0xffbfa6, Math.cos((i - 3) * .3) * .05, .14, Math.sin((i - 3) * .3) * .05 + .02,
      .22, .9, .12, 'spindle', (i - 3) * .3, 0, Math.PI / 2 - .15)),
    m(0xf2a98d, -.45, .1, 0, .2, .14, .3, 'rbox'), g(white, .1, .2, .3, .14, .14, .14, 'sphere'),
    m(a, .45, .12, -.35, .28, .2, .2, 'vase', .4, 0, Math.PI / 2 - .3),
  ],
  coral: a => [
    m(0xd9c7a0, 0, .06, 0, .9, .12, .8, 'rock'),
    ...range(9).map(i => {
      const t = i * 2.4, r = .15 + (i % 3) * .12;
      return m(i % 2 ? a : shade(a, 1.2), Math.cos(t) * r, .35 + (i % 3) * .1, Math.sin(t) * r, .1, .55 + (i % 3) * .12, .1, 'capsule', -t, Math.sin(t) * .5, Math.cos(t) * .5);
    }),
    ...range(5).map(i => l(0xffe0ec, Math.cos(i * 2.4) * .3, .62 + (i % 2) * .1, Math.sin(i * 2.4) * .3, .05, .05, .05, 'sphere')),
  ],
  fan: () => [
    m(0xd9c7a0, 0, .06, 0, .8, .12, .7, 'rock'),
    m(0xff8a3d, 0, .6, 0, 1.1, 1.0, .06, 'spindle', 0, 0, 0), m(0xffb070, 0, .6, .01, .8, .8, .06, 'spindle'),
    ...range(5).map(i => m(0xe0602a, (i - 2) * .16, .45 + Math.abs(i - 2) * -.03, .04, .02, .7, .02, 'pole', 0, 0, (i - 2) * .25)),
    m(0x9558ff, .4, .55, .3, .6, .55, .05, 'spindle', .7), ...range(6).map(i => m(0xff5fa0, -.35 + Math.cos(i) * .1, .22, .35 + Math.sin(i) * .1, .05, .22, .05, 'capsule')),
  ],
  colony: a => [
    m(0xd9c7a0, 0, .08, 0, 1.9, .16, 1.5, 'rock'),
    g(0xe58bb0, -.45, .38, -.2, .7, .55, .65, 'leafy'), ...range(4).map(i => m(0xc96a90, -.45, .4 + (i - 1.5) * .1, -.2, .72, .02, .67, 'ring')),
    ...range(7).map(i => m(i % 2 ? 0xffa226 : 0xffc25a, .45 + Math.cos(i) * .18, .35 + (i % 3) * .1, -.25 + Math.sin(i) * .18, .1, .5 + (i % 3) * .2, .1, 'pole')),
    ...range(7).map(i => l(0xfff0b0, .45 + Math.cos(i) * .18, .62 + (i % 3) * .2, -.25 + Math.sin(i) * .18, .08, .02, .08, 'pole')),
    ...range(8).map(i => m(a, .1 + Math.cos(i * 2.4) * .2, .4, .45 + Math.sin(i * 2.4) * .15, .08, .55, .08, 'capsule', -i, Math.sin(i * 2.4) * .5, Math.cos(i * 2.4) * .5)),
    m(0x9558ff, -.5, .5, .45, .6, .55, .05, 'spindle', .4),
    ...[[.6, .9, .3, 0xffd23a], [-.2, 1.0, .1, 0x2fd0e8], [.2, .85, -.6, 0xff7a3d]].flatMap(([x, y, z, c]) => [
      g(c, x, y, z, .28, .14, .08, 'spindle', 0, 0, Math.PI / 2), g(c, x - .16, y, z, .1, .1, .03, 'pyramid', 0, 0, Math.PI / 2)]),
  ],
  'reef-arch': a => [
    m(0xb69f86, 0, .55, 0, 1.8, 1.0, .5, 'arc'), m(0xa48e76, 0, .5, 0, 1.7, .95, .62, 'arc'),
    ...rocks([0xa48e76, 0x8c7864], [[-.8, 0, .55], [.8, .05, .5], [-.5, .35, .3], [.6, -.35, .3]]),
    ...range(6).map(i => m(i % 2 ? a : 0xffa226, -.5 + i * .2, 1.05 + Math.sin(i * 1.4) * .05 + (1 - Math.abs(i - 2.5) / 2.5) * .05, .1 * (i % 2), .08, .35, .08, 'capsule', i, .2, (i - 2.5) * .2)),
    m(0x3fae6a, -.7, .55, .25, .08, .9, .03, 'spindle', 0, 0, .1), m(0x4fc07a, .75, .5, -.2, .08, .8, .03, 'spindle', 0, 0, -.15),
    g(0xffd23a, 0, .35, .35, .22, .1, .06, 'spindle', 0, 0, Math.PI / 2),
  ],
  wreck: (a, b) => [
    m(0xd9c7a0, 0, .04, 0, 2.1, .08, 1.3, 'rock'),
    { ...m(0x5a4632, 0, .3, 0, 2, .6, .8, 'bowl'), roll: .25, pitch: .1 },
    { ...m(0x6e5840, 0, .6, -.08, 1.85, .04, .7, 'pole'), roll: .25, pitch: .1 },
    m(0x24201c, .4, .35, .36, .35, .2, .05, 'rbox', 0, 0, .3),
    m(0x4a3a2a, -.3, .95, -.1, .07, .9, .07, 'pole', 0, 0, .35), m(0x4a3a2a, .5, .75, -.1, .07, .45, .07, 'pole', 0, 0, .3),
    m(shade(b, 1.1), -.15, 1.05, -.1, .3, .35, .1, 'sail', Math.PI / 2, 0, .4),
    ...range(6).map(i => m(i % 2 ? a : 0xffa226, -.8 + i * .32, .3 + (i % 2) * .15, .45 - (i % 3) * .1, .08, .3, .08, 'capsule', i, .3, .2)),
    ...range(4).map(i => m(0x3fae6a, -.9 + i * .55, .35, -.45, .07, .7, .03, 'spindle', i, 0, .15 * (i - 1.5))),
    ...chest(0x6e4a2a, gold, false).map(p => ({ ...p, x: p.x * .25 + .85, y: p.y * .25, z: p.z * .25 + .5, w: p.w * .25, h: p.h * .25, d: p.d * .25 })),
  ],

  // ---------- Venedig ----------
  mooring: a => [
    ...[[-.25, -.1, 1.3], [.1, .15, 1.1], [.35, -.15, 1.2]].flatMap(([x, z, h]) => [
      ...range(6).map(i => m(i % 2 ? white : a, x, h / 12 + i * h / 6, z, .14, h / 6, .14, 'pole')),
      g(gold, x, h + .05, z, .15, .1, .15, 'sphere'),
    ]),
    m(0x2a6f7a, 0, .02, 0, 1.2, .04, .9, 'pole'),
  ],
  vase: a => [
    m(0xe8dcc4, 0, .06, 0, .7, .12, .7, 'rbox'), ...vase(0xece4d6, a, 0, 0, .8, true).map(p => ({ ...p, y: p.y + .12 })),
    ...range(6).map(i => m(i % 2 ? leaf1 : leaf2, Math.cos(i) * .16, .98 + (i % 2) * .08, Math.sin(i) * .16, .3, .25, .3, 'leafy')),
    ...range(5).map(i => m([a, 0xffd23a, white][i % 3], Math.cos(i * 1.3) * .22, 1.12, Math.sin(i * 1.3) * .22, .1, .1, .1, 'sphere')),
  ],
  gondola: a => gondolaMini(a),
  bridge: a => {
    const deck = (x: number) => .18 + .42 * (1 - (x / 1.0) ** 2);
    return [
      m(0xd6c4a6, 0, .25, 0, 1.6, .5, .62, 'arc'),
      ...range(11).map(i => { const x = -1 + i * .2; return m(0xece1cc, x, deck(x), 0, .22, .08, .74); }),
      ...range(11).map(i => { const x = -1 + i * .2; return m(0xd6c4a6, x, deck(x) / 2 - .02, 0, .21, deck(x), .6); }).filter((_, i) => i < 2 || i > 8),
      ...[-1, 1].flatMap(s => range(11).map(i => { const x = -1 + i * .2; return m(0xe5d6bd, x, deck(x) + .12, s * .34, .21, .16, .05); })),
      ...[-1, 1].flatMap(s => range(11).map(i => { const x = -1 + i * .2; return m(white, x, deck(x) + .21, s * .34, .22, .03, .08); })),
      m(ink, .8, .55, .34, .03, .35, .03, 'pole'), l(warmLight, .8, .76, .34, .08, .1, .08, 'rbox'),
      m(0x2a6f7a, 0, .01, 0, 1.2, .02, 1.0, 'pole'),
      ...gondolaMini(a).map(p => ({ ...p, x: p.x * .35, y: p.y * .35 + .02, z: p.z * .35 + .62, w: p.w * .35, h: p.h * .35, d: p.d * .35 })),
    ];
  },
  house: () => [
    ...[[-.55, 0xe9a0a0, 1.0], [0, 0xf0c98f, 1.25], [.55, 0xa8c8d8, .9]].flatMap(([x, c, h]) => [
      m(c, x, h / 2, 0, .55, h, .8, 'box'), m(white, x, h + .02, 0, .58, .04, .83),
      ...gable(terracotta, h + .04, .6, .25, .84),
      ...range(Math.floor(h / .38)).flatMap(r => [-.12, .12].flatMap(dx => [
        g(0x2b4a5a, x + dx, .3 + r * .35, .405, .1, .18, .01), m(white, x + dx, .4 + r * .35, .41, .12, .06, .01, 'arc')])),
      m(terracotta, x + .15, h + .3, -.15, .1, .18, .1, 'cone', 0, Math.PI, 0),
    ]),
    m(0x5a3a22, 0, .5, .45, .4, .03, .12), ...range(4).map(i => m(i % 2 ? red : 0xff9ac0, -.15 + i * .1, .55, .48, .07, .07, .07, 'sphere')),
    m(0x5a3a22, 0, .16, .41, .18, .32, .02),
  ],
  palazzo: a => [
    m(0xe8c9a8, 0, .7, 0, 1.8, 1.4, 1.0, 'box'), m(white, 0, .04, 0, 1.86, .08, 1.06),
    ...range(5).flatMap(i => [m(white, -.72 + i * .36, .25, .505, .26, .4, .02, 'arc'), m(0x3a4a52, -.72 + i * .36, .2, .5, .22, .38, .02)]),
    ...[.65, 1.05].flatMap(y => range(7).flatMap(i => [
      g(0x2b4a5a, -.75 + i * .25, y, .505, .1, .22, .01), m(white, -.75 + i * .25, y + .1, .51, .14, .09, .02, 'arc')])),
    m(white, 0, .85, .52, 1.4, .03, .08), ...range(14).map(i => m(white, -.68 + i * .105, .9, .55, .025, .1, .025, 'pole')),
    m(white, 0, 1.42, 0, 1.86, .06, 1.06), ...range(10).map(i => m(white, -.81 + i * .18, 1.5, .5, .08, .12, .04, 'pyramid')),
    m(terracotta, 0, 1.5, -.1, 1.6, .15, .75, 'pyramid'),
    ...[-.95, -.6, .6, .95].flatMap(x => range(4).map(i => m(i % 2 ? white : a, x, .12 + i * .25, .75, .07, .25, .07, 'pole'))),
    m(0x2a6f7a, 0, .01, .75, 2, .02, .5),
  ],

  // ---------- Ägypten ----------
  'jar-egypt': a => [...vase(0xc97a46, a), m(0xe6c38a, .45, .18, .3, .4, .36, .4, 'barrel')],
  'palm-egypt': () => [...palm(0xa07a4c, 0x5d9b3a, 0xd9762a, .2), ...range(2).map(i => m(0xc24f1f, .2 + (i - .5) * .15, 1.45, .05, .14, .2, .14, 'leafy'))],
  'obelisk-small': a => [
    m(0xd8b77a, 0, .08, 0, .7, .16, .7, 'rbox'), m(0xe8c98a, 0, .7, 0, .34, 1.1, .34, 'taper'), g(gold, 0, 1.33, 0, .22, .16, .22, 'pyramid'),
    ...range(4).map(i => m(a, 0, .4 + i * .18, .155 - i * .006, .08, .06, .02)),
  ],
  temple: a => [
    m(0xd8b77a, 0, .06, 0, 1.9, .12, 1.4, 'rbox'),
    ...[-1, 1].map(s => m(0xe8c98a, s * .55, .55, -.3, .7, 1, .5, 'taper')),
    m(0xd8b77a, 0, .9, -.3, .5, .2, .4), m(a, 0, .9, -.08, .4, .08, .02), g(gold, 0, .98, -.08, .12, .06, .02, 'sphere'),
    m(0x3b2c1f, 0, .32, -.06, .28, .5, .02),
    ...[-.6, -.2, .2, .6].map(x => m(0xe8c98a, x, .42, .35, .14, .7, .14, 'pole')),
    ...[-.6, -.2, .2, .6].map(x => m(0x6fae6a, x, .82, .35, .24, .14, .24, 'cone', 0, Math.PI, 0)),
    m(0xd8b77a, 0, .92, .35, 1.45, .1, .25),
    ...[-1, 1].map(s => m(0xd2ad6a, s * .3, .3, .62, .18, .36, .22, 'rbox')), ...[-1, 1].map(s => m(a, s * .3, .52, .62, .14, .12, .14, 'rbox')),
  ],
  obelisk: a => [
    m(0xcfae72, 0, .08, 0, 1.0, .16, 1.0, 'rbox'), m(0xd8b77a, 0, .22, 0, .7, .14, .7, 'rbox'),
    m(0xe8c98a, 0, 1.0, 0, .38, 1.5, .38, 'taper'), g(gold, 0, 1.85, 0, .24, .2, .24, 'pyramid'),
    ...range(6).map(i => m(a, 0, .5 + i * .2, .175 - i * .008, .09, .07, .02)),
    ...[-1, 1].flatMap(s => [
      m(0xd8b77a, s * .75, .18, .35, .2, .22, .5, 'rbox'), m(0xd8b77a, s * .75, .38, .52, .17, .22, .16, 'rbox'),
      m(a, s * .75, .45, .48, .2, .12, .1, 'pyramid'),
    ]),
  ],
  pyramid: a => [
    m(0xd9b36c, 0, .65, 0, 1.8, 1.3, 1.8, 'pyramid'), ...range(5).map(i => m(0xc9a35c, 0, .15 + i * .25, 0, 1.68 - i * .32, .015, 1.68 - i * .32, 'pyramid')),
    g(gold, 0, 1.22, 0, .25, .16, .25, 'pyramid'), m(0x3b2c1f, 0, .2, .78, .16, .22, .05),
    m(0xcfa862, -1.0, .2, .7, .5, .4, .5, 'pyramid'), m(0xcfa862, 1.0, .15, .75, .4, .3, .4, 'pyramid'),
    ...[-1, 1].map(s => m(0xe8c98a, s * .25, .12, 1.05, .08, .24, .08, 'pole')), m(a, 0, .05, 1.05, .6, .02, .3),
  ],

  // ---------- Rom ----------
  amphora: a => [
    m(terracotta, 0, .65, 0, .55, 1.3, .55, 'vase'), m(ink, 0, .7, 0, .52, .22, .52, 'ring'), m(a, 0, .7, 0, .5, .04, .5, 'ring'),
    ...[-1, 1].map(s => m(terracotta, s * .2, 1.1, 0, .25, .3, .25, 'ring', 0, Math.PI / 2, 0)),
    m(0xc97a46, .42, .3, .25, .4, .6, .4, 'vase', 0, 0, .3),
  ],
  column: a => [
    m(0xece4d6, 0, .06, 0, .7, .12, .7, 'rbox'), m(0xe5ddcd, 0, .16, 0, .52, .08, .52, 'pole'),
    m(0xf3ede1, 0, .85, 0, .38, 1.3, .38, 'pole'), ...range(8).map(i => m(0xdcd2bf, Math.cos(i * .785) * .18, .85, Math.sin(i * .785) * .18, .03, 1.28, .03, 'pole')),
    m(0xece4d6, 0, 1.55, 0, .5, .1, .5, 'rbox'), ...[-1, 1].map(s => m(0xe5ddcd, s * .25, 1.52, 0, .12, .12, .42, 'wheel')),
    m(a, 0, 1.62, 0, .6, .05, .6, 'rbox'),
    ...rocks([0xe5ddcd], [[.45, .3, .2]]), m(0x5aa646, -.35, .1, .3, .25, .12, .25, 'leafy'),
  ],
  'small-arch': a => [
    ...[-1, 1].map(s => m(0xe5ddcd, s * .55, .45, 0, .3, .9, .45, 'rbox')),
    m(0xece4d6, 0, .92, 0, .8, .4, .5, 'arc'), m(0xece4d6, 0, 1.15, 0, 1.45, .2, .5), m(a, 0, 1.28, 0, 1.4, .06, .52),
    ...[-1, 1].map(s => m(0xf3ede1, s * .55, .45, .26, .1, .85, .06, 'pole')),
  ],
  'temple-rome': a => [
    ...range(3).map(i => m(0xe5ddcd, 0, .05 + i * .1, .1 - i * .04, 1.8 - i * .1, .1, 1.5 - i * .14)),
    m(0xd9cfbd, 0, .75, -.25, 1.2, .8, .7),
    ...range(6).map(i => m(0xf3ede1, -.65 + i * .26, .72, .48, .12, .75, .12, 'pole')),
    ...range(6).map(i => m(0xece4d6, -.65 + i * .26, 1.12, .48, .16, .05, .16, 'rbox')),
    m(0xece4d6, 0, 1.2, .1, 1.6, .12, 1.0),
    { ...m(0xf3ede1, 0, 1.4, .61, 1.6, .3, .05, 'wedge'), z: .6 }, m(a, 0, 1.36, .64, .5, .05, .02),
    m(terracotta, 0, 1.4, .05, 1.62, .3, .98, 'wedge', Math.PI / 2),
  ],
  triumph: a => [
    m(0xe5ddcd, 0, .6, 0, 1.8, 1.2, .6), m(0x3b3a40, 0, .42, 0, .55, .84, .62), m(0xe5ddcd, 0, .9, 0, .62, .32, .62, 'arc'),
    ...[-1, 1].flatMap(s => [m(0x3b3a40, s * .62, .3, 0, .24, .5, .62), m(0xe5ddcd, s * .62, .6, 0, .28, .14, .62, 'arc')]),
    ...[-.85, -.42, .42, .85].map(x => m(0xf3ede1, x, .6, .32, .1, 1.1, .08, 'pole')),
    m(0xece4d6, 0, 1.38, 0, 1.85, .36, .62), m(a, 0, 1.4, .315, 1.0, .2, .02), ...range(4).map(i => m(gold, -.3 + i * .2, 1.4, .33, .14, .03, .01)),
    g(gold, 0, 1.68, 0, .5, .2, .3, 'rbox'), ...[-.18, -.06, .06, .18].map(x => g(gold, x, 1.62, .2, .06, .22, .14, 'rbox')),
    ...[-1, 1].map(s => g(gold, s * .75, 1.68, 0, .12, .24, .12, 'capsule')),
  ],
  arena: a => {
    const tiers = [[0, 1.0, 24], [1, 1.0, 24], [2, .92, 24]] as const;
    return [
      m(0xd8c9a8, 0, .03, 0, 2, .06, 1.7, 'pole'), m(0xe6c48a, 0, .07, 0, 1.1, .04, .85, 'pole'),
      ...tiers.flatMap(([level, r, count]) => radial(count, (t, i) => {
        if (level === 2 && i > 15) return [];
        const x = Math.cos(t) * r * .95, z = Math.sin(t) * r * .8, y = .2 + level * .36;
        return [m(0xe5d6bd, x, y, z, .12, .34, .1, 'box', -t), m(0xd6c4a6, x, y + .19, z, .25, .04, .12, 'box', -t + Math.PI / 2)];
      })),
      ...[0, 1].map(level => m(0xd6c4a6, 0, .4 + level * .36, 0, 1.92, .05, 1.54, 'ring')),
      ...radial(12, t => m(0xcbb894, Math.cos(t) * .7, .25, Math.sin(t) * .57, .25, .4, .18, 'wedge', -t + Math.PI / 2)),
      ...radial(4, t => m(a, Math.cos(t) * .93, 1.15, Math.sin(t) * .78, .02, .2, .12), .4),
    ];
  },

  // ---------- Burg ----------
  'chest-castle': () => chest(0x6e4a2a, 0x3d4652, false),
  hut: () => [
    m(darkStone, 0, .08, 0, 1.3, .16, 1, 'rbox'), m(0xf2e8d0, 0, .5, 0, 1.2, .7, .9),
    ...[-.58, -.2, .2, .58].map(x => m(darkWood, x, .5, .455, .06, .7, .02)), ...[-1, 1].map(s => m(darkWood, s * .39, .5, .455, .05, .7, .02, 'box', 0, 0, s * .55)),
    m(darkWood, 0, .5, .455, 1.2, .05, .02),
    ...gable(straw, .85, 1.45, .6, 1.15, shade(straw, .85), .4), g(warmLight, .39, .3, .455, .16, .16, .02),
    m(darkWood, -.39, .3, .456, .2, .4, .02), m(darkStone, .42, 1.25, -.2, .18, .4, .18),
    ...range(3).map(i => m(0x8a7a6a, .42, 1.55 + i * .15, -.2, .12 - i * .03, .1, .12 - i * .03, 'leafy')),
  ],
  'tower-castle': a => [
    m(0x8d8a82, 0, .7, 0, .9, 1.4, .9, 'pole'), m(0x7c7972, 0, .1, 0, 1.0, .2, 1.0, 'pole'),
    m(0x9a978f, 0, 1.45, 0, 1.05, .1, 1.05, 'pole'), ...merlons(0x9a978f, 1.58, .48, 10, .16),
    m(a, 0, 1.95, 0, .9, .8, .9, 'cone'), m(ink, 0, 2.45, 0, .03, .3, .03, 'pole'), m(a, .1, 2.52, 0, .18, .12, .01),
    ...[.6, 1.0].map((y, i) => m(ink, Math.cos(i * 2) * .45, y, Math.sin(i * 2) * .45, .05, .18, .05, 'box', -i * 2)),
    m(darkWood, 0, .25, .45, .25, .4, .05), ...range(5).map(i => m(0x7c7972, Math.cos(i * 1.3) * .46, .3 + i * .22, Math.sin(i * 1.3) * .46, .12, .06, .06, 'box', -i * 1.3)),
  ],
  gatehouse: a => [
    m(0x8d8a82, 0, .6, 0, 1.0, 1.2, .7), m(0x2a2422, 0, .38, .36, .45, .55, .02), m(0x8d8a82, 0, .65, .36, .5, .3, .03, 'arc'),
    ...range(4).map(i => m(0x3d4652, -.15 + i * .1, .38, .37, .025, .55, .01)), ...range(3).map(i => m(0x3d4652, 0, .2 + i * .17, .37, .45, .025, .01)),
    ...rectMerlons(0x9a978f, 1.27, .96, .66, .24, .13),
    ...[-1, 1].flatMap(s => [
      m(0x7c7972, s * .65, .75, .1, .55, 1.5, .55, 'pole'), ...merlons(0x9a978f, 1.55, .27, 8, .12).map(p => ({ ...p, x: p.x + s * .65, z: p.z + .1 })),
      m(a, s * .65, 1.95, .1, .62, .7, .62, 'cone'), m(ink, s * .65, .9, .38, .04, .16, .02),
      m(a, s * .5, .95, .4, .16, .45, .01), m(gold, s * .5, .95, .405, .06, .06, .01, 'sphere'),
    ]),
    m(darkWood, 0, .02, .75, .5, .04, .45),
  ],
  keep: a => [
    m(0x7c7972, 0, .1, 0, 1.5, .2, 1.4, 'rbox'), m(0x8d8a82, 0, 1.0, 0, 1.2, 1.8, 1.1),
    ...range(6).map(i => m(0x84817a, (i % 2 ? .3 : -.2), .4 + i * .28, .555, .3, .06, .01)),
    ...rectMerlons(0x9a978f, 1.97, 1.16, 1.06, .23, .14),
    ...[-1, 1].flatMap(sx => [-1, 1].flatMap(sz => [
      m(0x8d8a82, sx * .6, 1.2, sz * .55, .35, 2.4, .35, 'pole'), m(a, sx * .6, 2.65, sz * .55, .42, .5, .42, 'cone'),
    ])),
    m(0x8d8a82, 0, 2.15, 0, .55, .4, .55), m(a, 0, 2.6, 0, .7, .55, .7, 'pyramid'), m(ink, 0, 3.05, 0, .03, .4, .03, 'pole'), m(a, .15, 3.15, 0, .28, .17, .01),
    ...[[.8, 0], [1.3, .25], [1.3, -.25]].map(([y, x]) => g(warmLight, x, y, .555, .08, .2, .01)),
    m(darkWood, 0, .38, .555, .3, .5, .02), m(a, -.35, 1.2, .56, .2, .6, .01), m(a, .35, 1.2, .56, .2, .6, .01),
  ],

  // ---------- Basar ----------
  'jar-bazaar': a => [...vase(0x2c6f9e, white), ...vase(a, gold, .5, .35, .6, false), m(0x8f5a2e, -.5, .2, .3, .45, .4, .45, 'barrel')],
  cloth: a => [
    ...[[0, .15, 0, a], [0, .15, .32, 0x2c6f9e], [0, .44, .16, 0xf2c14e], [.1, .15, -.32, 0x3c9a6a], [.05, .44, -.16, 0x8e3a8e]]
      .flatMap(([x, y, z, c]) => [m(c, x, y, z, .3, 1.3, .3, 'capsule', 0, 0, Math.PI / 2), m(shade(c, .7), x + .65, y, z, .02, .3, .3, 'pole', 0, 0, Math.PI / 2)]),
    ...range(4).map(i => m([0xd85a3a, 0xf2e3c0, 0x2c6f9e, gold][i], -.9, .05 + i * .08, .1, .5, .07, .6, 'rbox', .1 * i)),
  ],
  table: a => [
    m(wood, 0, .42, 0, 1.4, .06, .85), ...[-1, 1].flatMap(x => [-1, 1].map(z => m(darkWood, x * .62, .2, z * .36, .06, .4, .06))),
    m(a, 0, .46, 0, 1.3, .02, .8), m(gold, 0, .462, .38, 1.3, .03, .04),
    g(gold, -.35, .6, 0, .24, .28, .24, 'vase'), ...range(3).map(i => g(gold, -.35 + Math.cos(i * 2) * .25, .5, Math.sin(i * 2) * .2, .1, .08, .1, 'vase')),
    m(0xd9c6a0, .3, .5, -.1, .45, .06, .45, 'pole'), ...range(6).map(i => m([0xff7a26, 0xd8453a, 0x7cbf3a][i % 3], .3 + Math.cos(i) * .12, .57, -.1 + Math.sin(i) * .12, .1, .1, .1, 'sphere')),
    m(0x2c6f9e, .45, .55, .25, .2, .14, .2, 'vase'),
  ],
  stall: a => [
    m(0x8f2f3a, 0, .02, .3, 1.6, .02, .9), ...range(5).map(i => m(gold, 0, .035, .3 + (i - 2) * .17, 1.4, .01, .02)),
    ...[-1, 1].flatMap(x => [-1, 1].map(z => m(darkWood, x * .65, .65, z * .4, .06, 1.3, .06, 'pole'))),
    m(wood, 0, .45, .38, 1.35, .45, .2), m(plank, 0, .69, .38, 1.4, .04, .25),
    ...range(6).map(i => m(i % 2 ? white : a, -.58 + i * .232, 1.3, .05, .24, .05, 1.1, 'box', 0, -.25, 0)),
    ...range(6).map(i => m(i % 2 ? white : a, -.58 + i * .232, 1.16, .62, .24, .18, .03, 'box')),
    ...range(5).map(i => m([0xff7a26, 0xd8453a, 0xf2c14e, 0x7cbf3a, 0x8e3a8e][i], -.45 + i * .22, .76, .38, .14, .12, .14, 'sphere')),
    ...[-.4, .4].flatMap(x => [m(ink, x, 1.08, .5, .01, .1, .01), l(warmLight, x, .98, .5, .1, .13, .1, 'rbox')]),
    ...vase(0xc97a46, 0x2c6f9e, .9, .45, .4, false),
  ],
  'market-gate': a => [
    ...[-1, 1].flatMap(s => [
      m(0xe2b779, s * .65, .7, 0, .45, 1.4, .5, 'rbox'), m(0x2c6f9e, s * .65, 1.1, .255, .3, .3, .01),
      m(white, s * .65, 1.55, 0, .45, .35, .45, 'dome'), g(gold, s * .65, 1.78, 0, .05, .12, .05, 'cone'),
    ]),
    m(0xe2b779, 0, 1.15, 0, .9, .5, .5), m(0x2c6f9e, 0, 1.15, .255, .7, .2, .01), ...range(6).map(i => m(gold, -.3 + i * .12, 1.15, .26, .05, .05, .01, 'gem')),
    m(0xd9a868, 0, .82, 0, .85, .3, .5, 'arc'), m(a, 0, 1.43, 0, .95, .06, .52),
    ...[-.25, .25].flatMap(x => [m(ink, x, .78, .28, .01, .1, .01), l(warmLight, x, .68, .28, .1, .13, .1, 'rbox')]),
  ],
  caravan: a => [
    m(0xe2b779, 0, .3, 0, 1.8, .6, 1.6), m(0xd9a868, 0, .03, 0, 1.6, .04, 1.4),
    ...rectMerlons(0xe2b779, .66, 1.8, 1.6, .24, .12),
    ...[-1, 1].flatMap(x => [-1, 1].flatMap(z => [
      m(0xd9a868, x * .9, .45, z * .8, .32, .9, .32, 'pole'), m(white, x * .9, .98, z * .8, .32, .2, .32, 'dome'),
    ])),
    m(0x3b2416, 0, .24, .805, .36, .44, .02), m(0xd9a868, 0, .53, .81, .4, .24, .03, 'arc'), m(a, 0, .62, .81, .55, .06, .02),
    m(0xe2b779, 0, .78, -.2, .7, .3, .7), m(white, 0, 1.18, -.2, .6, .5, .6, 'dome'), g(gold, 0, 1.48, -.2, .06, .14, .06, 'cone'),
    ...palm(0xa07a4c, 0x5d9b3a, 0x6b4421, .15).map(p => ({ ...p, x: p.x * .45 + .5, y: p.y * .45 + .06, z: p.z * .45 + .45, w: p.w * .45, h: p.h * .45, d: p.d * .45 })),
    ...range(3).map(i => m([a, 0x2c6f9e, gold][i], -.55 + i * .2, .2, .45, .15, .25, .15, 'rbox')),
  ],

  // ---------- Ameisenbau ----------
  'seed-ants': () => [
    m(0x8a5a2b, 0, .25, 0, .5, .4, .85, 'sphere', .3), m(0x6d421e, 0, .25, 0, .505, .5, .06, 'sphere', .3),
    m(0xc79a5a, .35, .15, .3, .3, .25, .42, 'sphere', 1.2), m(0xe0c088, -.3, .1, .35, .22, .18, .3, 'sphere', 2),
  ],
  ant: a => bug(0x6b2a1a, 0x8a3520, ink, false, [...leafBlade(a === 0 ? leaf2 : 0x6fbf4a, .6, .7, 0, .55, .35, 0, -.5)]),
  soldier: () => bug(0x4a1d12, 0x5a2416, ink, false, [
    g(0x4a1d12, .42, .42, 0, .48, .42, .46, 'sphere'),
    ...[-1, 1].map(s => g(ink, .7, .38, s * .1, .05, .3, .05, 'cone', 0, 0, -Math.PI / 2 + s * .2)),
  ]),
  'leaf-ants': () => [
    ...leafBlade(0x4fae3a, 0, .18, 0, 1.9, .95, .4, .08), m(0x3a7a2a, .6, .22, .3, .3, .05, .35, 'pole'),
    ...range(4).flatMap(i => [-1, 1].map(s => m(0x7fd16b, -.5 + i * .3, .22, s * .16, .02, .3, .02, 'pole', .4 + s * .6, 0, Math.PI / 2))),
    m(0xd9a04a, .4, .2, .35, .25, .02, .2, 'pole'),
  ],
  root: () => [
    ...[[0, 0, 0, 1.8, .3], [.3, .4, .5, 1.2, .2], [-.3, -.35, -.4, 1.3, .22], [.1, .55, -.3, .9, .16], [-.2, -.6, .4, .8, .14]]
      .map(([x, z, yaw, len, r], i) => m(i % 2 ? 0x8a5a36 : 0x7a4a28, x, r / 2 + .05, z, r, len, r, 'capsule', yaw, 0, Math.PI / 2 - .12)),
    ...range(8).map(i => m(0xa87a50, Math.cos(i) * .7, .05, Math.sin(i) * .55, .03, .35, .03, 'capsule', i, 0, Math.PI / 2)),
    m(0x6a4a2e, -.6, .35, 0, .35, .7, .35, 'capsule', 0, 0, .3),
  ],
  nest: a => [
    m(0x8a5a36, 0, .55, 0, 2, 1.1, 1.8, 'dome'), m(0x9c6a42, .1, .6, .1, 1.6, 1.0, 1.4, 'rock'),
    m(0xa67a4c, 0, 1.08, 0, .5, .2, .5, 'rock'), m(0x2a1a10, 0, 1.15, 0, .25, .06, .25, 'pole'),
    ...[[.55, .4, .6], [-.6, .35, .55], [.3, .55, -.7]].map(([x, y, z]) => m(0x2a1a10, x, y, z, .18, .14, .06, 'sphere', Math.atan2(x, z))),
    ...range(10).map(i => m(i % 2 ? 0x6a4a2e : 0xb08a5a, Math.cos(i * 2.2) * .55, .8 + (i % 3) * .1, Math.sin(i * 2.2) * .5, .03, .5, .03, 'capsule', i, 0, 1.1)),
    ...range(4).flatMap(i => bug(0x6b2a1a, 0x8a3520, ink, false).map(p => ({
      ...p, x: p.x * .12 + Math.cos(i * 1.6) * .85, y: p.y * .12 + .25 + (i % 2) * .25, z: p.z * .12 + Math.sin(i * 1.6) * .75,
      w: p.w * .12, h: p.h * .12, d: p.d * .12, yaw: p.yaw + i * 1.6 }))),
    m(a, -.4, .05, .85, .3, .1, .2, 'rbox'),
  ],

  // ---------- Garten ----------
  drop: () => [
    g(0x8fdcff, 0, .3, 0, .6, .6, .6, 'sphere'), g(0x8fdcff, 0, .7, 0, .32, .5, .32, 'cone'),
    l(white, -.13, .42, .2, .1, .14, .06, 'sphere'), g(0xb8ecff, .45, .15, .2, .25, .25, .25, 'sphere'),
  ],
  acorn: () => [
    m(0xb07a3a, 0, .4, 0, .6, .75, .6, 'sphere'), m(0x6e4a28, 0, .75, 0, .68, .25, .68, 'leafy'),
    m(0x5a3a1e, 0, .92, 0, .05, .15, .05, 'pole'), g(0xd9a060, -.15, .35, .26, .1, .2, .04, 'sphere'),
    m(0xc08a4a, .5, .2, .2, .35, .4, .35, 'sphere', 0, 0, 1.2), m(0x6e4a28, .66, .3, .2, .4, .2, .4, 'leafy', 0, 0, 1.2),
  ],
  beetle: () => bug(ink, 0xd8302a, ink, true, [
    ...[[-.3, .2], [-.55, -.15], [-.25, -.25], [-.6, .2]].map(([x, z]) => m(ink, x, .63, z, .14, .05, .14, 'sphere')),
    m(ink, -.18, .62, 0, .62, .03, .02),
    l(white, .5, .45, .1, .05, .05, .05, 'sphere'), l(white, .5, .45, -.1, .05, .05, .05, 'sphere'),
  ]),
  'leaf-garden': () => [
    ...leafBlade(0x3fa34a, 0, .2, 0, 1.9, .95, .4, .12), ...leafBlade(0x5cbf4a, .3, .14, .4, 1, .45, 1.4, .1),
    ...range(4).flatMap(i => [-1, 1].map(s => m(0x8fdc7a, -.5 + i * .3, .24, s * .16, .02, .3, .02, 'pole', .4 + s * .6, 0, Math.PI / 2))),
    g(0xb8ecff, -.3, .32, 0, .16, .12, .16, 'sphere'), g(0xb8ecff, .2, .3, .08, .1, .08, .1, 'sphere'),
  ],
  flower: (a, b) => [
    m(leaf1, 0, .55, 0, .06, 1.1, .06, 'pole'), ...leafBlade(leaf2, .2, .4, 0, .5, .2, 0, -.5), ...leafBlade(leaf2, -.2, .3, 0, .45, .18, Math.PI, -.5),
    ...flowerHead(a, 0xffd23a, 1.12, .6, 9, .45), ...flowerHead(shade(a, 1.2), 0xffd23a, 1.14, .35, 7, .9),
    ...[[.5, .3], [-.45, -.2]].flatMap(([x, z]) => [m(leaf1, x, .25, z, .04, .5, .04, 'pole'), ...flowerHead(b === 0 ? white : 0xfff2a8, 0xff9f1a, .52, .3, 7).map(p => ({ ...p, x: p.x + x, z: p.z + z }))]),
  ],
  bloom: a => [
    m(leaf1, 0, .7, 0, .1, 1.4, .1, 'pole'),
    ...radial(5, t => leafBlade(t % 2 ? leaf2 : leaf1, Math.cos(t) * .55, .12, Math.sin(t) * .55, 1.1, .45, -t, .25)),
    ...flowerHead(a, gold, 1.42, 1.1, 10, .3), ...flowerHead(shade(a, 1.25), gold, 1.46, .7, 8, .6), ...flowerHead(0xffd0e4, gold, 1.5, .4, 6, 1.0),
    ...radial(8, t => l(0xfff2a8, Math.cos(t) * .1, 1.62, Math.sin(t) * .1, .04, .04, .04, 'sphere')),
    ...bug(ink, 0xf2c14e, ink, false, [m(white, -.1, .65, 0, .5, .05, .7, 'spindle', 0, 0, Math.PI / 2)]).map(p => ({ ...p, x: p.x * .18 + .7, y: p.y * .18 + 1.0, z: p.z * .18 + .3, w: p.w * .18, h: p.h * .18, d: p.d * .18 })),
  ],

  // ---------- Spielzeug ----------
  block: () => [
    ...[[0, .2, 0, 0xd8453a, 'A'], [.45, .2, .1, 0x2f6fb0, 'B'], [.2, .6, .05, 0xf2c14e, 'C']].flatMap(([x, y, z, c], i) => [
      m(c as number, x as number, y as number, z as number, .4, .4, .4, 'rbox', i * .3),
      m(white, (x as number) + Math.sin(i * .3) * .205, y as number, (z as number) + Math.cos(i * .3) * .205, .2, .2, .01, 'box', i * .3),
    ]),
  ],
  toy: a => [
    m(0x3c9a4a, 0, .04, 0, .7, .08, .7, 'pole'),
    m(0x2f4fa0, -.08, .25, 0, .12, .35, .14, 'rbox'), m(0x2f4fa0, .08, .25, 0, .12, .35, .14, 'rbox'),
    m(a, 0, .6, 0, .36, .4, .24, 'rbox'), m(gold, 0, .6, .125, .04, .35, .01), m(white, 0, .48, 0, .37, .05, .25),
    ...[-1, 1].map(s => m(a, s * .22, .6, 0, .1, .36, .1, 'capsule')),
    m(0xf2c8a0, 0, .9, 0, .24, .24, .24, 'sphere'), m(ink, 0, 1.13, 0, .24, .3, .24, 'pole'), m(gold, 0, 1.0, .12, .08, .04, .02),
    m(ink, .045, .92, .115, .03, .03, .01, 'sphere'), m(ink, -.045, .92, .115, .03, .03, .01, 'sphere'),
  ],
  'toy-train': (a, b) => [
    m(b, 0, .2, 0, 1.5, .15, .55, 'rbox'), m(a, .2, .5, 0, .8, .44, .44, 'pole', 0, 0, Math.PI / 2), g(gold, .62, .5, 0, .06, .3, .3, 'pole', 0, 0, Math.PI / 2),
    m(0x2f6fb0, -.45, .6, 0, .45, .65, .5, 'rbox'), m(0xd8453a, -.45, .96, 0, .55, .08, .6, 'rbox'), g(glass, -.45, .68, .255, .25, .2, .01),
    m(ink, .45, .85, 0, .14, .3, .14, 'pole'), m(ink, .45, 1.02, 0, .22, .08, .22, 'pole'),
    ...[-1, 1].flatMap(s => [-.5, 0, .45].map(x => m(x === 0 ? 0xd8453a : 0xf2c14e, x, .17, s * .28, .3, .3, .06, 'wheel'))),
    m(0xf2c14e, .8, .15, 0, .1, .1, .4, 'rbox'),
  ],
  brick: (a, b) => [
    m(a, 0, .2, 0, 1.6, .4, .8, 'rbox'), ...range(4).flatMap(i => [-1, 1].map(s => m(a, -.6 + i * .4, .44, s * .2, .24, .1, .24, 'pole'))),
    m(b === 0 ? 0x2f6fb0 : 0x2f6fb0, .2, .6, 0, .8, .4, .8, 'rbox'), ...range(2).flatMap(i => [-1, 1].map(s => m(0x2f6fb0, 0 + i * .4, .84, s * .2, .24, .1, .24, 'pole'))),
  ],
  'toy-tower': a => [
    ...range(5).map(i => m([0xd8453a, 0x2f6fb0, 0xf2c14e, 0x3c9a4a, 0xd8453a][i], 0, .18 + i * .34, 0, .8 - (i % 2) * .05, .34, .8 - (i % 2) * .05, 'rbox', i * .1)),
    ...radial(4, t => m(0xf2c14e, Math.cos(t) * .2, 1.82, Math.sin(t) * .2, .18, .08, .18, 'pole'), Math.PI / 4),
    m(a, 0, 2.1, 0, .9, .55, .9, 'cone'), m(ink, 0, 2.5, 0, .03, .35, .03, 'pole'), m(0xf2c14e, .12, 2.6, 0, .22, .14, .01),
    g(glass, 0, 1.2, .41, .2, .2, .01),
  ],
  'brick-castle': a => [
    m(0x3c9a4a, 0, .03, 0, 2, .06, 1.6, 'rbox'),
    ...[[-.5, -.55], [.5, -.55], [-.5, .55], [.5, .55]].flatMap(([x, z], i) => [
      m([0xd8453a, 0x2f6fb0, 0xf2c14e, white][i], x, .3, z, .6, .5, .2, 'rbox'),
    ]),
    ...[-1, 1].map(s => m(0xd8453a, s * .75, .3, 0, .2, .5, 1.1, 'rbox')),
    ...rectMerlons(0xf2c14e, .62, 1.5, 1.1, .3, .14),
    ...[-1, 1].flatMap(sx => [-1, 1].flatMap(sz => [
      ...range(3).map(i => m([0x2f6fb0, 0xd8453a, white][i], sx * .8, .2 + i * .34, sz * .6, .42, .34, .42, 'rbox')),
      m(a, sx * .8, 1.35, sz * .6, .5, .5, .5, 'cone'),
    ])),
    m(0x2f6fb0, 0, .55, -.1, .7, 1.1, .6, 'rbox'), m(0xf2c14e, 0, 1.25, -.1, .8, .3, .7, 'rbox'), m(a, 0, 1.7, -.1, .75, .6, .65, 'pyramid'),
    m(ink, 0, .25, .66, .3, .4, .02), m(0xf2c14e, 0, .5, .66, .34, .16, .03, 'arc'),
    m(ink, 0, 2.15, -.1, .03, .4, .03, 'pole'), m(a, .12, 2.28, -.1, .22, .14, .01),
  ],

  // ---------- Mars ----------
  'stone-mars': () => [
    m(0x9a4a2e, 0, .3, 0, 1, .6, .8, 'rock', .3), m(0x7a3a24, .5, .2, .3, .5, .38, .45, 'rock', 1.2),
    m(0xb8613c, -.45, .16, -.25, .42, .3, .38, 'rock', 2), m(0xd88a5a, .1, .05, .55, .3, .08, .25, 'rock'),
  ],
  beacon: a => [
    ...radial(3, t => m(steel, Math.cos(t) * .22, .3, Math.sin(t) * .22, .04, .65, .04, 'pole', 0, -Math.sin(t) * .35, Math.cos(t) * .35)),
    m(steel, 0, .7, 0, .05, .7, .05, 'pole'), m(white, 0, .62, 0, .22, .16, .22, 'rbox'),
    l(a, 0, 1.08, 0, .16, .16, .16, 'sphere'), m(white, 0, 1.08, 0, .24, .04, .24, 'ring'),
    m(steel, .2, .85, 0, .26, .1, .26, 'bowl', 0, 0, .8),
  ],
  solar: a => [
    m(steel, 0, .28, 0, .08, .55, .08, 'pole'), m(white, 0, .05, 0, .4, .1, .4, 'rbox'),
    ...[-.45, .45].flatMap(x => [
      g(0x1f3c78, x, .62, 0, .82, .04, .95, 'box', 0, -.35, 0),
      ...range(4).map(i => m(steel, x - .3 + i * .2, .645, 0, .015, .045, .95, 'box', 0, -.35, 0)),
      ...range(4).map(i => m(steel, x, .645 + (i - 1.5) * .22 * Math.sin(.35), (i - 1.5) * .22 * Math.cos(.35) * 1.0, .82, .045, .015, 'box', 0, -.35, 0)),
    ]),
    m(steel, 0, .58, 0, 1.75, .05, .05), l(a, 0, .4, .1, .05, .05, .02, 'sphere'),
  ],
  rover: a => [
    m(white, 0, .48, 0, 1.2, .3, .72, 'rbox'), m(0xcfd6dc, 0, .66, 0, 1.0, .06, .65),
    g(0x1f3c78, -.1, .7, 0, .85, .02, .7), m(a, .5, .5, .37, .2, .1, .01),
    ...[-1, 1].flatMap(s => [-.45, 0, .45].map(x => m(ink, x, .2, s * .42, .3, .3, .16, 'wheel'))),
    ...[-1, 1].flatMap(s => [-.45, 0, .45].map(x => m(steel, x, .2, s * .5, .14, .14, .02, 'wheel'))),
    ...[-1, 1].map(s => m(steel, 0, .32, s * .38, 1.0, .04, .04)),
    m(steel, .4, .95, .15, .04, .5, .04, 'pole'), m(white, .4, 1.22, .15, .2, .12, .16, 'rbox'), g(ink, .51, 1.22, .15, .02, .06, .1),
    m(steel, .7, .55, -.2, .35, .04, .04, 'box', 0, 0, -.4), m(steel, .85, .45, -.2, .08, .1, .08, 'rbox'),
    m(steel, -.4, .85, -.2, .03, .35, .03, 'pole'), l(a, -.4, 1.03, -.2, .05, .05, .05, 'sphere'),
  ],
  lab: a => [
    ...[-1, 1].flatMap(x => [-1, 1].map(z => m(steel, x * .6, .15, z * .3, .05, .3, .05, 'pole'))),
    m(white, 0, .55, 0, .7, 1.7, .7, 'capsule', 0, 0, Math.PI / 2), ...[-.45, 0, .45].map(x => m(a, x, .55, 0, .72, .06, .72, 'ring', 0, 0, Math.PI / 2)),
    ...[-.25, .25].map(x => l(warmLight, x, .65, .34, .16, .1, .02, 'rbox')),
    m(0xcfd6dc, .95, .5, 0, .3, .4, .4, 'rbox'), m(steel, 1.1, .5, 0, .02, .28, .25, 'rbox'),
    g(0x1f3c78, -.2, .97, 0, .8, .02, .4), m(steel, .4, 1.05, 0, .03, .3, .03, 'pole'), m(white, .4, 1.22, 0, .2, .08, .2, 'bowl', 0, .5, 0),
  ],
  'mars-dome': a => [
    m(0xcfd6dc, 0, .1, 0, 1.7, .2, 1.7, 'pole'), m(a, 0, .2, 0, 1.72, .05, 1.72, 'ring'),
    g(0xa8dcef, 0, .7, 0, 1.55, 1.0, 1.55, 'dome'),
    ...range(4).map(i => m(white, 0, .7, 0, 1.56, 1.0, .03, 'arc', i * Math.PI / 4)),
    m(white, 0, .45, 0, 1.58, .03, 1.58, 'ring'), l(0x8fe07a, 0, .3, 0, .9, .12, .9, 'leafy'),
    m(white, 0, 1.22, 0, .2, .06, .2, 'pole'), l(a, 0, 1.3, 0, .08, .08, .08, 'sphere'),
    ...[[1.05, 0], [-.75, .75]].flatMap(([x, z]) => [
      m(0xcfd6dc, x * .8, .2, z * .8, .25, .55, .25, 'capsule', Math.atan2(-z, x), 0, Math.PI / 2),
      m(white, x, .3, z, .45, .5, .45, 'dome'), l(warmLight, x, .25, z + .2, .1, .06, .02, 'rbox'),
    ]),
  ],

  // ---------- Ringstation ----------
  'beacon-space': a => [
    m(steel, 0, .4, 0, .06, .8, .06, 'pole'), m(white, 0, .05, 0, .4, .1, .4, 'pole'),
    l(a, 0, .9, 0, .25, .35, .25, 'gem'), m(steel, 0, .9, 0, .5, .05, .5, 'ring'), m(steel, 0, .9, 0, .5, .05, .5, 'ring', 0, Math.PI / 2, 0),
  ],
  'solar-space': a => [
    m(white, 0, .5, 0, .3, .3, .3, 'rbox'), l(a, 0, .5, .16, .08, .08, .01, 'sphere'),
    ...[-1, 1].flatMap(s => [
      m(steel, s * .35, .5, 0, .4, .04, .04),
      g(0x1f3c78, s * .85, .5, 0, .6, .02, .55), ...range(3).map(i => m(steel, s * .85 + (i - 1) * .2, .515, 0, .015, .02, .55)),
    ]),
    m(steel, 0, .2, 0, .04, .3, .04, 'pole'), m(white, 0, .04, 0, .3, .08, .3, 'pole'),
  ],
  drone: a => [
    g(white, 0, .5, 0, .6, .25, .6, 'sphere'), g(ink, 0, .58, 0, .4, .1, .4, 'sphere'), l(a, .26, .5, 0, .06, .08, .2, 'rbox'),
    ...radial(4, t => [
      m(steel, Math.cos(t) * .38, .52, Math.sin(t) * .38, .5, .04, .04, 'box', -t),
      m(metal, Math.cos(t) * .62, .52, Math.sin(t) * .62, .08, .1, .08, 'pole'),
      m(steel, Math.cos(t) * .62, .58, Math.sin(t) * .62, .42, .03, .42, 'ring'),
      l(a, Math.cos(t) * .62, .47, Math.sin(t) * .62, .05, .05, .05, 'sphere'),
    ], Math.PI / 4),
    ...[-1, 1].map(s => m(steel, -.05, .32, s * .15, .04, .2, .04, 'pole')), m(steel, -.05, .22, 0, .04, .04, .4),
  ],
  dock: a => [
    m(white, 0, .45, 0, .8, 1.5, .8, 'pole', 0, 0, Math.PI / 2), ...[-.5, 0, .5].map(x => m(steel, x, .45, 0, .82, .05, .82, 'ring', 0, 0, Math.PI / 2)),
    m(steel, .8, .45, 0, .5, .2, .5, 'pole', 0, 0, Math.PI / 2), m(a, .92, .45, 0, .55, .12, .55, 'ring', 0, 0, Math.PI / 2), l(a, .95, .45, 0, .3, .02, .3, 'pole', 0, 0, Math.PI / 2),
    ...[-1, 1].flatMap(s => [m(steel, -.3, .45, s * .55, .04, .04, .3), g(0x1f3c78, -.3, .45, s * .9, .5, .02, .4)]),
    ...[-.3, .2].map(x => l(warmLight, x, .62, .3, .12, .08, .02, 'rbox')),
    ...[-1, 1].map(s => m(steel, -.5, .1, s * .25, .05, .2, .05, 'pole')),
  ],
  'ring-section': a => [
    ...range(7).flatMap(i => {
      const t = (i - 3) * .17;
      const x = Math.sin(t) * 1.8, z = Math.cos(t) * 1.8 - 1.6;
      return [
        m(white, x, .4, z, .34, .5, .55, 'rbox', t), l(a, x + Math.cos(t) * 0 , .46, z + .28 * Math.cos(t), .26, .06, .02, 'box', t),
        m(steel, x, .1, z, .05, .2, .05, 'pole'),
      ];
    }),
    ...[-1, 1].map(s => m(steel, s * .5, .4, -.3, .06, .06, 1.0, 'box', s * .5)),
    m(0xcfd6dc, 0, .4, -.8, .35, .35, .35, 'sphere'),
  ],
  'station-core': a => [
    m(white, 0, .35, 0, .8, .7, .8, 'pole'), m(steel, 0, .8, 0, .6, .3, .6, 'pole'), m(white, 0, 1.1, 0, .5, .4, .5, 'sphere'),
    m(steel, 0, .5, 0, 2, .08, 2, 'ring'), l(a, 0, .5, 0, 1.94, .03, 1.94, 'ring'),
    ...radial(4, t => m(steel, Math.cos(t) * .55, .5, Math.sin(t) * .55, .7, .05, .05, 'box', -t)),
    ...radial(6, t => l(a, Math.cos(t) * .405, .4, Math.sin(t) * .405, .08, .14, .02, 'box', -t + Math.PI / 2)),
    m(steel, 0, 1.5, 0, .04, .5, .04, 'pole'), l(red, 0, 1.76, 0, .07, .07, .07, 'sphere'),
    ...[-1, 1].flatMap(s => [m(steel, s * .6, 1.0, 0, .5, .03, .03), g(0x1f3c78, s * .95, 1.0, 0, .3, .02, .45)]),
  ],

  // ---------- Neon ----------
  lamp: a => [
    m(metal, 0, .06, 0, .4, .12, .4, 'rbox'), m(metal, 0, .55, 0, .06, 1, .06, 'pole'), m(metal, .12, 1.05, 0, .3, .04, .06),
    l(a, .25, .98, 0, .1, .1, .1, 'capsule'), l(0xf345db, 0, .45, .04, .03, .5, .02),
  ],
  sign: a => [
    m(metal, 0, .06, 0, .5, .12, .3, 'rbox'), ...[-1, 1].map(s => m(metal, s * .3, .45, 0, .04, .8, .04, 'pole')),
    m(ink, 0, .9, 0, .85, .4, .06, 'rbox'), l(a, 0, .9, .035, .75, .3, .01),
    ...range(3).map(i => l(i % 2 ? 0xf345db : white, -.2 + i * .2, .9, .04, .14, .04, .005)),
  ],
  'drone-neon': a => [
    g(ink, 0, .5, 0, .6, .25, .6, 'sphere'), l(a, 0, .5, 0, .62, .03, .62, 'ring'), l(0xf345db, .26, .5, 0, .06, .08, .2, 'rbox'),
    ...radial(4, t => [
      m(metal, Math.cos(t) * .38, .52, Math.sin(t) * .38, .5, .04, .04, 'box', -t),
      m(metal, Math.cos(t) * .62, .52, Math.sin(t) * .62, .08, .1, .08, 'pole'),
      l(a, Math.cos(t) * .62, .58, Math.sin(t) * .62, .42, .03, .42, 'ring'),
    ], Math.PI / 4),
    l(0xfff0a0, 0, .32, 0, .12, .06, .12, 'cone', 0, Math.PI, 0),
  ],
  billboard: a => [
    ...[-1, 1].map(s => m(metal, s * .6, .5, 0, .08, 1, .08)), m(metal, 0, .95, -.05, 1.4, .06, .1),
    m(ink, 0, 1.4, 0, 1.6, .9, .1, 'rbox'), l(0x2a1b5a, 0, 1.4, .055, 1.45, .78, .01),
    l(a, -.35, 1.55, .06, .55, .25, .01), l(0xf345db, .35, 1.25, .06, .55, .25, .01), l(white, .35, 1.58, .06, .45, .05, .01), l(0xfff0a0, -.35, 1.2, .06, .4, .05, .01),
    l(a, 0, 1.86, 0, 1.6, .03, .11), l(a, 0, .94, 0, 1.6, .03, .11),
  ],
  'neon-tower': a => [
    m(0x24203a, 0, .9, 0, .8, 1.8, .8), m(0x2e2848, 0, 1.95, 0, .55, .3, .55),
    ...[-1, 1].flatMap(sx => [-1, 1].map(sz => l(sx * sz > 0 ? a : 0xf345db, sx * .405, .9, sz * .405, .03, 1.8, .03))),
    ...range(7).flatMap(i => [-1, 1].map(s => l(i % 3 ? 0x6a5aa8 : warmLight, 0, .25 + i * .24, s * .405, .6, .06, .01))),
    m(metal, 0, 2.35, 0, .03, .5, .03, 'pole'), l(red, 0, 2.62, 0, .06, .06, .06, 'sphere'),
    m(ink, .45, 1.2, 0, .06, .5, .3), l(0xf345db, .485, 1.2, 0, .01, .42, .24),
  ],
  skyscraper: a => [
    m(0x1d1a30, 0, .1, 0, 1.4, .2, 1.4, 'rbox'),
    m(0x24203a, 0, 1.0, 0, 1.0, 1.8, 1.0), m(0x2a2545, 0, 2.2, 0, .75, .6, .75), m(0x2e2848, 0, 2.7, 0, .5, .4, .5),
    ...range(9).flatMap(i => [-1, 1].flatMap(s => [
      l(i % 4 === 1 ? 0xf345db : 0x5a8ad8, 0, .25 + i * .19, s * .505, .8, .05, .01),
      l(i % 4 === 1 ? 0xf345db : 0x5a8ad8, s * .505, .25 + i * .19, 0, .01, .05, .8),
    ])),
    ...[1.9, 2.5, 2.9].map((y, i) => l(a, 0, y, 0, [1.04, .79, .54][i], .04, [1.04, .79, .54][i])),
    m(metal, 0, 3.25, 0, .04, .7, .04, 'pole'), l(a, 0, 3.6, 0, .08, .08, .08, 'sphere'),
    m(ink, 0, 1.4, .56, .7, .35, .04), l(a, 0, 1.4, .585, .62, .27, .01), l(white, 0, 1.4, .59, .4, .05, .005),
  ],

  // ---------- Alien ----------
  spore: a => [
    m(0x3a2a5a, 0, .05, 0, .5, .1, .5, 'leafy'),
    ...[[0, .5, 0, .3], [.25, .35, .15, .2], [-.2, .3, -.15, .22]].flatMap(([x, y, z, s]) => [
      m(0x6a4a9a, x * .5, y / 2, z * .5, .04, y, .04, 'capsule', 0, z, -x),
      l(a, x, y + s / 2, z, s, s, s, 'sphere'), m(0xffffff, x, y + s / 2, z, s * 1.1, s * .1, s * 1.1, 'ring'),
    ]),
  ],
  'shard-alien': a => [
    g(a, 0, .4, 0, .3, .8, .3, 'crystal', .3, 0, .15), g(0x9a6aff, .28, .28, .15, .22, .55, .22, 'crystal', 1, 0, -.4),
    g(shade(a, .8), -.25, .22, -.1, .2, .44, .2, 'crystal', 2, 0, .5), l(shade(a, 1.3), 0, .55, 0, .06, .2, .06, 'gem'),
    m(0x3a2a5a, 0, .04, 0, .8, .08, .6, 'rock'),
  ],
  'crystal-alien': a => [
    m(0x3a2a5a, 0, .1, 0, 1.1, .2, .9, 'rock'),
    g(a, 0, .75, 0, .4, 1.4, .4, 'crystal', .2, 0, .05), g(0x9a6aff, .35, .5, .2, .3, .9, .3, 'crystal', 1, 0, -.35),
    g(shade(a, .8), -.35, .45, -.1, .3, .8, .3, 'crystal', 2, 0, .4), g(0x6ad8ff, .1, .35, -.35, .22, .55, .22, 'crystal', 0, .45, 0),
    l(white, 0, 1.0, 0, .1, .3, .1, 'gem'), l(a, 0, .2, 0, .6, .04, .5, 'ring'),
  ],
  'spore-flower': a => [
    m(0x3a2a5a, 0, .05, 0, .7, .1, .7, 'leafy'),
    m(0x6a3aa0, .1, .55, 0, .08, 1.1, .08, 'capsule', 0, 0, -.15),
    ...radial(5, t => m(0x8a5ad0, Math.cos(t) * .3, 1.08, Math.sin(t) * .3, .26, .6, .05, 'spindle', -t, 0, .7 - Math.PI / 2)),
    l(a, .18, 1.12, 0, .26, .26, .26, 'sphere'),
    ...radial(5, t => [m(0x6a3aa0, .18 + Math.cos(t) * .15, 1.35, Math.sin(t) * .15, .02, .3, .02, 'pole', 0, Math.sin(t) * .4, -Math.cos(t) * .4),
      l(0xfff2a8, .18 + Math.cos(t) * .23, 1.5, Math.sin(t) * .23, .06, .06, .06, 'sphere')]),
    ...radial(3, t => leafBlade(0x5a3a8a, Math.cos(t) * .35, .15, Math.sin(t) * .35, .6, .25, -t, .35)),
  ],
  'crystal-group': a => [
    m(0x3a2a5a, 0, .12, 0, 1.8, .24, 1.5, 'rock'),
    ...[[0, 0, 1.6, .45, a], [.5, .25, 1.1, .35, 0x9a6aff], [-.5, .15, 1.2, .38, a], [.15, -.5, .9, .3, 0x6ad8ff], [-.3, .55, .8, .28, 0x9a6aff], [.7, -.35, .7, .25, a]]
      .flatMap(([x, z, h, w, c], i) => [g(c, x, h / 2 + .1, z, w, h, w, 'crystal', i, x * .3, -x * .3), l(white, x, h * .7, z, w * .2, h * .25, w * .2, 'gem')]),
    l(a, 0, .26, 0, 1.6, .04, 1.3, 'ring'),
  ],
  spires: a => [
    m(0x3a2a5a, 0, .12, 0, 1.8, .24, 1.6, 'rock'),
    g(a, 0, 1.4, 0, .5, 2.8, .5, 'crystal', .2), l(white, 0, 1.8, 0, .1, 1.2, .1, 'gem'),
    g(0x9a6aff, .5, 1.0, .2, .4, 2.0, .4, 'crystal', 1, 0, -.12), g(shade(a, .8), -.5, .85, -.1, .38, 1.7, .38, 'crystal', 2, 0, .15),
    g(0x6ad8ff, .15, .7, -.5, .32, 1.3, .32, 'crystal', 0, .2, 0), g(a, -.25, .55, .5, .28, 1.0, .28, 'crystal', 1.5, -.2, 0),
    ...radial(6, t => l(a, Math.cos(t) * .8, .3, Math.sin(t) * .65, .1, .1, .1, 'sphere')),
    l(0xd8b8ff, 0, 2.9, 0, .14, .14, .14, 'sphere'),
  ],
};

/** Adds a soft dark disc under a model so it sits on the ground instead of floating. */
export function withContactShadow(pieces: Piece[], spread = 1.25) {
  let ext = 0;
  for (const p of pieces) if (p.shape === 'sphere' && Math.max(p.w, p.h, p.d) < .15) p.shape = 'bead';
  for (const p of pieces) ext = Math.max(ext, Math.abs(p.x) + Math.max(p.w, p.d) / 2, Math.abs(p.z) + Math.max(p.w, p.d) / 2);
  return [...pieces, piece(0x000000, 0, .012, 0, ext * 2 * spread, 1, ext * 2 * spread, 'blob', 0, 0, 0, 'shade')];
}


const pastel = [0xff8fb1, 0xffd23a, 0x7fd0ff, 0xb59cff, 0x8fe07a];
const charm: Record<string, Build> = {
  stone: () => [...tuft([white, 0xffe680], [[.15, .35], [-.2, .3], [.35, -.15]], .02, .1), ...at(mushroom(red), [-.6, 0, .2], 1.2)],
  sapling: () => [...at(mushroom(red), [.35, 0, .35]), ...at(mushroom(0xf2a14a), [-.3, 0, .4], .8), ...tuft([0xff8fb1, white], [[.5, -.2], [-.45, 0]], 0, .09)],
  fir: () => [...range(4).map(i => m(0x8a5a2e, Math.cos(i * 1.7) * .32, .5 + i * .2, Math.sin(i * 1.7) * .32, .06, .09, .06, 'sphere')), ...at(bird(red), [.15, .95, .25], .8, 1)],
  chalet: () => [...puff(.42, 1.55, -.15, .14), ...[-.3, .3].flatMap(x => heart(red, x, .7, .735, .1)),
    ...range(6).map(i => m(i % 2 ? 0x8a5a36 : 0x9c6a3c, -.75, .06 + Math.floor(i / 3) * .1, -.2 + (i % 3) * .12, .1, .1, .1, 'pole', 0, Math.PI / 2, 0)), ...at(cat(), [.55, .28, .65], .9, -.5)],
  ridge: () => [...tuft([0xb59cff, white, 0xffe680], [[-.6, .5], [.4, .5], [.8, .1], [-.2, -.55]], .05, .1), ...at(bird(0x5a8ad8), [.1, 1.0, 0], 1)],
  peak: () => [m(darkWood, .02, 2.2, 0, .02, .3, .02, 'pole'), m(red, .1, 2.3, 0, .16, .1, .01), ...puff(.6, 1.6, .3, .18, white)],
  jar: () => [...tuft([0xff8fb1, 0xffd23a, white], [[0, 0], [.08, .05], [-.07, .04]], .95, .12)],
  palm: () => [...at(bird(0x2fb06a, 0xffd23a), [.36, 1.6, 0], 1, Math.PI)],
  mound: () => [g(0x5aa646, -.2, .78, .1, .12, .35, .12, 'capsule'), g(0x5aa646, -.12, .8, .1, .06, .16, .06, 'capsule', 0, 0, -.8), m(0xff6fa0, -.2, .98, .1, .07, .05, .07, 'sphere')],
  adobe: a => [...lights(warmLight, [-.62, 1.0, .5], [.62, .8, .5], 7), m(0x2c6f9e, .2, .26, .52, .2, .38, .02), m(a, .2, .5, .6, .4, .03, .2, 'box', 0, -.4, 0), ...at(cat(0x8a8a8a), [-.3, .7, .45], .9)],
  seed: () => [...at(frog(), [.3, .25, .3], 1.2, .5)],
  leaf: () => [...at(frog(), [.25, .25, .05], 1.6, 2.5), ...at(butterfly(0xff8a3d), [-.5, .45, -.2], 1.5)],
  'palm-amazon': () => [...at(bird(red, 0xffd23a), [.12, 1.55, .2], 1.1, 2), ...at(butterfly(0x4fa8ff), [-.5, .5, .3], 1.4)],
  stilt: () => [...range(3).map(i => lantern(warmLight).map(p => ({ ...p, x: p.x - .5 + i * .5, y: p.y + .95, z: p.z + .62 }))).flat(),
    ...tuft([0xff8fb1, 0xffd23a], [[.55, .55], [-.6, .5]], .65, .1), m(white, .7, .95, -.3, .15, .12, .01), m(0x7fd0ff, .85, .95, -.3, .12, .14, .01)],
  grove: () => [...tuft(pastel, [[.2, .7], [-.4, .6], [.7, -.2], [-.75, -.1], [0, -.6]], 0, .14), ...at(butterfly(0xb59cff), [.3, .7, .5], 1.5), ...at(bird(0x4fa8ff), [-.6, 1.05, .4], .9)],
  banyan: () => [m(plank, .35, 1.1, .1, .5, .04, .45), m(lightWood, .35, 1.25, .1, .36, .26, .3, 'rbox'), m(red, .35, 1.43, .1, .44, .14, .38, 'pyramid'),
    ...lights(warmLight, [-.6, 1.1, .5], [.6, 1.15, .55], 8, .12), m(darkWood, .55, .6, .25, .02, 1.0, .02, 'pole')],
  shard: () => [l(white, .15, .75, .05, .05, .12, .05, 'gem'), l(white, -.25, .5, .1, .04, .09, .04, 'gem')],
  iceblock: () => [...at(snowman(), [.55, 0, -.35], 1.0, .6)],
  floe: () => [...eyes(-.76, .38, .3, .04, .06).map(p => ({ ...p })), m(ink, -.8, .33, .3, .03, .02, .03, 'sphere'), ...at(fish(0xff8a3d), [.3, .2, .45], 1, 1)],
  polarhut: () => [...at(snowman(), [.65, .08, .45], .9, -.7), ...puff(.5, 1.25, -.2, .1)],
  iceberg: () => [...at(snowman(), [-.1, 1.42, 0], .7, .3), l(white, .5, .9, .3, .05, .1, .05, 'gem')],
  station: a => [...bunting([red, a, 0xffd23a, 0x4fa8ff], [-.6, 1.0, .37], [.45, 1.25, -.15], 8), ...at(snowman(), [-.3, .05, .65], .8)],
  lavastone: () => [...puff(0, .7, 0, .14, 0xc9c4cf), l(0xffc04a, .3, .52, .2, .04, .04, .04, 'sphere')],
  'crystal-volcano': () => [l(white, .35, .9, .2, .05, .1, .05, 'gem'), l(white, -.3, .75, 0, .04, .08, .04, 'gem')],
  basalt: () => [...range(5).map(i => m(i % 2 ? leaf1 : leaf2, -.5 + i * .25, .06, .55 - (i % 2) * .1, .14, .08, .14, 'leafy')), ...tuft([0xff8a3d], [[.6, .55]], 0, .12)],
  'ridge-volcano': () => [...puff(.1, 1.2, 0, .18, 0xc9c4cf)],
  'side-cone': () => [...range(4).map(i => m(i % 2 ? leaf1 : leaf2, Math.cos(i * 1.6) * .9, .06, Math.sin(i * 1.6) * .8, .2, .1, .2, 'leafy'))],
  volcano: () => [...range(5).map(i => m(i % 2 ? leaf1 : leaf2, Math.cos(i * 1.3 + .3) * 1.0, .07, Math.sin(i * 1.3 + .3) * .95, .22, .12, .22, 'leafy')), ...at(bird(white, white), [.5, 2.3, .2], 1.2, 1)],
  crate: () => [m(white, -.2, .4, .435, .3, .2, .01), heart(red, -.2, .42, .44, .12)].flat(),
  buoy: () => [...at(bird(white, white), [.12, 1.05, 0], 1, .3)],
  container: () => [...at(bird(white, white), [.2, 1.0, 0], 1.1, 2)],
  crane: () => [...bunting([red, 0xffd23a, 0x4fa8ff], [-.45, 1.32, .4], [.45, 1.32, .4], 6)],
  coaster: () => [g(red, .05, .62, .32, .14, .14, .03, 'ring', 0, Math.PI / 2, 0), ...lights(warmLight, [-.72, 1.0, 0], [.45, 1.0, 0], 6)],
  cargo: () => [...bunting([red, 0xffd23a, 0x4fa8ff, white], [-.75, 1.27, 0], [.9, .85, 0], 10), ...at(bird(white, white), [-.6, 1.12, .1], .9)],
  barrel: () => [m(0xf2e6c8, 0, 1.08, 0, .06, .14, .06, 'pole'), l(0xffc04a, 0, 1.18, 0, .05, .08, .05, 'sphere')],
  chest: () => [...at(bird(red, 0x2fd06a), [.2, .9, 0], 1.3, 1)],
  'palm-pirate': () => [m(ink, .05, .8, 0, .02, .02, .02), ...chest(0x7a4a26, gold, false).map(p => ({ ...p, x: p.x * .22 + .4, y: p.y * .22 + .1, z: p.z * .22 + .3, w: p.w * .22, h: p.h * .22, d: p.d * .22 }))],
  dinghy: () => [...lantern(warmLight).map(p => ({ ...p, x: p.x - .6, y: p.y + .4 }))],
  sloop: () => [...bunting([red, 0xffd23a, white], [.05, 1.45, 0], [1.3, .6, 0], 7), ...at(bird(red, 0x2fd06a), [-.8, .45, 0], 1.2)],
  galleon: () => [...bunting([red, 0xffd23a, white, 0x2fd06a], [-.3, 1.55, 0], [.35, 1.35, 0], 6), ...bunting([red, 0xffd23a, white], [.35, 1.35, 0], [1.45, .7, 0], 6), ...at(bird(red, 0x2fd06a), [-.72, .95, .2], 1.2)],
  shell: () => [...at(fish(0xffd23a, 0x4fa8ff), [-.4, .4, -.2], 1.2, .5)],
  coral: () => [...at(fish(0xff7a1a), [.45, .75, .2], 1.4, -.4), ...at(fish(0xff7a1a), [-.35, .55, -.3], 1.1, 2)],
  fan: () => [...at(fish(0x4fa8ff, 0xffd23a), [-.5, .8, .3], 1.4), ...at(fish(0xff7a1a), [.5, .35, -.2], 1.1, 2.5)],
  colony: () => [m(0xff6fa0, -.4, .2, .7, .18, .1, .18, 'dome'), ...range(6).map(i => m(0xff9fc0, -.4 + Math.cos(i) * .08, .28, .7 + Math.sin(i) * .08, .02, .1, .02, 'capsule'))],
  'reef-arch': () => [...at(fish(0xff7a1a), [0, .6, .5], 1.4, .2), ...at(fish(0xffd23a, 0x4fa8ff), [.3, 1.3, -.2], 1.1, 2)],
  wreck: () => [...at(fish(0xff7a1a), [-.3, .9, .4], 1.3), ...at(fish(0x4fa8ff, 0xffd23a), [.6, .6, -.4], 1.1, 2.4), g(0xb59cff, .2, .25, .55, .2, .15, .2, 'sphere'), ...range(4).map(i => m(0xb59cff, .2 + Math.cos(i * 1.6) * .14, .12, .55 + Math.sin(i * 1.6) * .14, .03, .2, .03, 'capsule', 0, Math.sin(i * 1.6), Math.cos(i * 1.6)))],
  mooring: () => [...at(bird(white, white), [.1, 1.2, .15], 1, 1)],
  vase: () => [...at(butterfly(0xffd23a), [.3, 1.25, .1], 1.4)],
  gondola: () => [...tuft([red, 0xffd23a, white], [[.7, 0], [.62, .05]], .28, .1), l(warmLight, .9, .62, 0, .07, .09, .07, 'barrel')],
  bridge: () => [...range(10).map(i => g(pastel[i % 5], -.5 + i * .11, .68 + Math.sin(i) * .02, .385, .03, .04, .02, 'rbox'))],
  house: () => [...[-.55, 0, .55].flatMap(x => [-.12, .12].map(dx => m(0x3c8a6a, x + dx + (dx > 0 ? .06 : -.06), .65, .41, .03, .2, .01))),
    m(ink, -.3, .82, .45, .6, .005, .005), ...[0xff8fb1, white, 0x7fd0ff, 0xffd23a].map((c, i) => m(c, -.52 + i * .14, .76, .45, .08, .1, .01)), ...at(cat(0x444444), [.55, .92, .43], .8, -Math.PI / 2)],
  palazzo: a => [...bunting([red, white, 0x3c8a6a, a], [-.9, 1.35, .55], [.9, 1.35, .55], 12), ...tuft([red, 0xff8fb1], range(6).map(i => [-.75 + i * .3, .58]), .86, .06)],
  'jar-egypt': () => [...tuft([0x4fa8ff, white], [[0, 0], [.07, .04]], .95, .14)],
  'palm-egypt': () => [...at(bird(0x4fa8ff, white), [-.3, .08, .4], 1.2, .5)],
  'obelisk-small': () => [...tuft([0x4fa8ff, white], [[.3, .3], [-.3, .25]], .05, .12)],
  temple: () => [...range(2).map(i => m(0x4fa8ff, -.12 + i * .24, .06, .75, .2, .02, .3)), ...tuft([0x4fa8ff, white, 0xffd23a], [[.75, .5], [-.75, .5], [.85, -.4]], .1, .14)],
  obelisk: () => [...at(cat(0x3a3530), [.3, .3, .45], 1.2, -.6)],
  pyramid: () => [...at(camel(0xc98a4a), [.9, 0, 1.05], .3, -.4), ...at(camel(0xb87a40), [.55, 0, 1.25], .28, -.4)],
  amphora: () => [m(0x6a8a3a, 0, 1.33, 0, .02, .3, .02, 'pole', 0, 0, .3), ...range(5).map(i => m(0x7fa04a, .04 + i * .02, 1.25 + i * .05, (i % 2 - .5) * .06, .07, .03, .04, 'spindle', 0, 0, Math.PI / 2))],
  column: () => [...range(8).map(i => m(i % 2 ? leaf1 : leaf2, Math.cos(i * 1.4) * .2, .3 + i * .13, Math.sin(i * 1.4) * .2, .12, .08, .12, 'leafy')), ...at(bird(0x8a8a9a, white), [0, 1.65, 0], 1)],
  'small-arch': () => [...range(6).map(i => m(i % 2 ? leaf1 : leaf2, -.6 + Math.sin(i) * .05, .2 + i * .15, .25, .12, .1, .1, 'leafy')), ...tuft([red, white], [[.6, .4], [-.3, .4]], 0, .12)],
  'temple-rome': () => [...range(5).map(i => m(leaf1, -.6 + i * .3, 1.18, .65, .1, .05, .04, 'spindle', 0, 0, Math.PI / 2)), ...at(cat(0xf2e6c8), [.5, .3, .6], 1, -.4)],
  triumph: () => [...[-1, 1].flatMap(k => [m(red, k * .62, .95, .32, .18, .5, .01), m(gold, k * .62, 1.0, .325, .08, .08, .01, 'sphere')])],
  arena: () => [...range(6).map(i => person([red, 0x4fa8ff, 0xffd23a][i % 3]).map(p => ({ ...p, x: p.x * .12 + Math.cos(i) * .3, y: p.y * .12 + .09, z: p.z * .12 + Math.sin(i) * .25, w: p.w * .12, h: p.h * .12, d: p.d * .12 }))).flat()],
  'chest-castle': () => [...at(cat(0x444444), [.2, .9, 0], 1.3, .4)],
  hut: () => [...puff(.42, 1.75, -.2, .1), ...tuft([0xff8fb1, 0xffd23a, white, 0xb59cff], [[-.55, .7], [-.35, .72], [.1, .7], [.3, .72], [.55, .68]], 0, .12), ...at(cat(0xf2a14a), [-.7, .02, .5], 1.1, .4)],
  'tower-castle': a => [...bunting([a, 0xffd23a, white], [0, 2.45, 0], [.8, .2, .6], 8, .12)],
  gatehouse: a => [...bunting([a, 0xffd23a, white, 0x4fa8ff], [-.65, 2.2, .1], [.65, 2.2, .1], 10, .2), ...tuft([red, white], [[-.4, .8], [.4, .8]], 0, .12)],
  keep: a => [...bunting([a, 0xffd23a, white], [-.6, 2.85, .55], [0, 3.15, 0], 6, .08), ...bunting([a, 0xffd23a, white], [0, 3.15, 0], [.6, 2.85, .55], 6, .08)],
  'jar-bazaar': () => [...at(cat(0xf2a14a), [-.5, .4, .3], 1.2, 2.5)],
  cloth: () => [...at(cat(0x444444), [.1, .6, .16], 1.2, 1.2)],
  table: () => [g(0xfff2c8, .1, .52, .3, .12, .06, .12, 'pole'), m(0x8a4a2a, .1, .55, .3, .1, .02, .1, 'pole')],
  stall: a => [...lights(warmLight, [-.65, 1.2, .62], [.65, 1.2, .62], 8, .05), m(a, -.85, .35, .2, .3, .02, .5)],
  'market-gate': () => [...lights(warmLight, [-.65, 1.35, .3], [.65, 1.35, .3], 10, .08), ...at(cat(0xf2a14a), [.3, 0, .45], 1.2)],
  caravan: () => [...lights(warmLight, [-.9, .75, .82], [.9, .75, .82], 12, .06), ...at(camel(0xc98a4a), [.6, 0, 1.05], .3, Math.PI), ...at(camel(0xb87a40), [-.6, 0, 1.05], .28, 0)],
  'seed-ants': () => [...at(mushroom(red), [-.45, 0, -.2], 1.4)],
  ant: () => [...eyes(.5, .44, 0, .09, .16)],
  soldier: () => [...eyes(.58, .5, 0, .1, .2).map(p => p), m(ink, .55, .62, 0, .03, .12, .22, 'box', 0, 0, .3)],
  'leaf-ants': () => [...at(bug(0x6b2a1a, 0x8a3520, ink, false, eyes(.5, .44, 0, .09, .16)), [-.2, .25, .1], .3, .5)],
  root: () => [...at(mushroom(red), [.4, .05, .3], 1.5), ...at(mushroom(0xf2a14a), [.55, .05, .2], 1.1), ...tuft([white, 0xffe680], [[-.3, .5], [.0, -.5]], 0, .1)],
  nest: () => [m(0xd9a04a, .5, .25, .65, .22, .02, .18, 'pole'), ...tuft([white, 0xffe680], [[-.7, .5], [.7, -.3]], 0, .12)],
  drop: () => [m(ink, .2, .42, .2, .04, .04, .03, 'sphere'), m(ink, .08, .42, .26, .04, .04, .03, 'sphere'), m(0xff8fb1, .26, .35, .16, .05, .03, .02, 'sphere'), m(0xff8fb1, .02, .35, .3, .05, .03, .02, 'sphere')],
  acorn: () => [...eyes(.28, .45, 0, .07, .14), m(0xff8fb1, .3, .36, .14, .05, .03, .03, 'sphere'), m(0xff8fb1, .3, .36, -.14, .05, .03, .03, 'sphere')],
  beetle: () => [...eyes(.52, .45, 0, .07, .14)],
  'leaf-garden': () => [...at(bug(ink, 0xd8302a, ink, true, eyes(.52, .45, 0, .07, .14)), [.4, .22, .1], .3, 2.6)],
  flower: () => [...at(butterfly(0x4fa8ff), [.4, 1.3, .3], 1.6, .4)],
  bloom: () => [...at(butterfly(0xffd23a), [-.6, 1.4, .3], 1.8, .4), ...at(butterfly(0xb59cff), [.5, .7, -.5], 1.4, 2)],
  block: () => [...at(teddy(), [-.5, 0, .3], 1.3, .6)],
  toy: () => [m(red, .05, .82, .121, .08, .02, .01, 'box'), m(0xff8fb1, .09, .86, .1, .04, .03, .02, 'sphere'), m(0xff8fb1, -.09, .86, .1, .04, .03, .02, 'sphere')],
  'toy-train': () => [...puff(.45, 1.2, 0, .12, white), ...at(teddy(), [-.45, .92, 0], .9, 0)],
  brick: () => [...at(teddy(0xd8a060), [-.6, .4, .15], 1.0, .5)],
  'toy-tower': () => [...at(teddy(), [.55, 0, .3], 1.3, -.5)],
  'brick-castle': () => [...bunting([red, 0xffd23a, 0x4fa8ff, white], [-.8, 1.65, .6], [0, 2.2, -.1], 6, .1), ...bunting([red, 0xffd23a, 0x4fa8ff, white], [0, 2.2, -.1], [.8, 1.65, .6], 6, .1), ...at(teddy(), [.35, .06, .8], 1.0, -.4)],
  'stone-mars': () => [l(0x8fe07a, .2, .62, .1, .05, .08, .05, 'gem')],
  beacon: a => [l(a, 0, 1.08, 0, .3, .02, .3, 'ring')],
  solar: () => [...at(bug(white, 0xcfd6dc, steel, true, eyes(.52, .45, 0, .08, .16)), [.6, 0, .55], .35, 2.4)],
  rover: a => [l(a, .52, 1.24, .19, .025, .035, .03, 'sphere'), l(a, .52, 1.24, .11, .025, .035, .03, 'sphere'), ...bunting([red, 0xffd23a, 0x4fa8ff], [-.4, 1.05, -.2], [.4, 1.2, .15], 5)],
  lab: () => [...range(4).map(i => m(i % 2 ? leaf1 : leaf2, -.5 + i * .3, .98, .2, .12, .12, .12, 'leafy')), ...tuft([0xff8fb1, 0xffd23a], [[-.35, .2], [.25, .2]], .95, .1)],
  'mars-dome': () => [...tuft([0xff8fb1, 0xffd23a, white], [[-.3, .3], [.3, -.2], [0, .45], [.4, .3]], .2, .14)],
  'beacon-space': a => [l(a, 0, .9, 0, .6, .02, .6, 'ring')],
  'solar-space': () => [...eyes(.16, .55, 0, .06, .12)],
  drone: () => [...eyes(.28, .53, 0, .07, .16)],
  dock: () => [...bunting([red, 0xffd23a, 0x4fa8ff], [-.6, .9, 0], [.6, .9, 0], 7)],
  'ring-section': () => [...range(6).map(i => m(i % 2 ? leaf1 : leaf2, -.5 + i * .2, .68, -.55 + Math.abs(i - 2.5) * -.04, .12, .1, .12, 'leafy'))],
  'station-core': a => [l(a, 0, 1.45, 0, .55, .02, .55, 'ring')],
  lamp: () => [...at(cat(0x2a2a3a), [.15, .12, .1], 1.2, 1)],
  sign: () => [...heart(0xff4fa0, 0, .9, .06, .2).map(p => ({ ...p, finish: 'glow' as const }))],
  'drone-neon': () => [...eyes(.28, .52, 0, .07, .16)],
  billboard: () => [...heart(0xff4fa0, -.35, 1.2, .07, .22).map(p => ({ ...p, finish: 'glow' as const })), ...at(cat(0x2a2a3a), [.4, .98, 0], 1.2, 1.4)],
  'neon-tower': () => [...lights(0xff4fa0, [-.4, 1.95, .4], [.4, 1.95, .4], 6, .04)],
  skyscraper: a => [...heart(a, 0, 2.2, .39, .25).map(p => ({ ...p, finish: 'glow' as const }))],
  spore: () => [...eyes(.12, .6, 0, .06, .12)],
  'shard-alien': a => [...at(bug(a, shade(a, .7), 0x6a4a9a, false, eyes(.5, .44, 0, .1, .18)), [.45, 0, .35], .3, 2)],
  'crystal-alien': () => [...at(bug(0x9a6aff, 0x6a3aa0, 0x3a2a5a, true, eyes(.52, .45, 0, .1, .18)), [.5, .18, .4], .35, 2.4)],
  'spore-flower': a => [...at(butterfly(a), [-.4, 1.1, .3], 1.8).map(p => ({ ...p, finish: 'glow' as const }))],
  'crystal-group': () => [...range(5).map(i => l(white, Math.cos(i * 1.3) * .7, .8 + (i % 2) * .4, Math.sin(i * 1.3) * .5, .04, .08, .04, 'gem'))],
  spires: a => [...at(spore(a), [.75, .2, .55], .6)],
};
function spore(a: number) { return catalog.spore(a, 0); }


// ---------- Landscaping vocabulary shared by the worlds: fences, walls, trees, animals, big set pieces ----------
Object.assign(catalog, {
  fence: (a: number) => [
    ...[-1, 1].map(x => m(lightWood, x * .95, .32, 0, .09, .64, .09, 'box')),
    ...[.22, .46].map(y => m(lightWood, 0, y, 0, 2, .07, .05)),
    ...range(7).flatMap(i => [m(white, -.75 + i * .25, .3, .05, .12, .52, .04), m(white, -.75 + i * .25, .58, .05, .085, .085, .04, 'pyramid')]),
    ...tuft([a, 0xffd23a], [[-.6, .25], [.2, .3], [.7, .22]], 0, .12),
  ],
  'fence-stone': () => [
    ...range(6).map(i => m(i % 2 ? 0xa9a79d : 0x8f8e86, -.85 + i * .34, .18, (i % 2) * .04, .36, .34, .34, 'rock', i)),
    ...range(5).map(i => m(i % 2 ? 0x9d9b92 : 0xb4b1a6, -.68 + i * .34, .46, 0, .3, .26, .28, 'rock', i + 2)),
    ...grassTufts(0x5aa646, [[-.9, .25], [.4, -.25]], .14),
  ],
  'fence-metal': (a: number) => [
    ...[-1, 1].map(x => g(steel, x * .95, .4, 0, .1, .8, .1, 'box')),
    g(metal, 0, .55, 0, 2, .12, .06), l(a, 0, .72, 0, 1.9, .05, .05), m(metal, 0, .18, 0, 2, .08, .06),
  ],
  wall: () => [
    m(0x9c9a92, 0, .5, 0, 2.4, 1, .55, 'box'),
    ...range(6).map(i => m(i % 2 ? 0x8a8880 : 0xaeaba2, -1 + i * .4, .25 + (i % 3) * .25, .28, .34, .18, .02)),
    ...range(4).map(i => m(0xa7a49b, -.9 + i * .6, 1.13, 0, .34, .26, .6, 'box')),
    m(0x6aa44c, .8, .08, .3, .5, .16, .2, 'leafy'), ...tuft([0xff8fb1, white], [[-.7, .35], [.3, .34]], 0, .1),
  ],
  hedge: (a: number) => [
    m(0x3f9443, 0, .4, 0, 2, .8, .7, 'rbox'), ...range(5).map(i => m(i % 2 ? 0x4fae5c : 0x38883f, -.8 + i * .4, .82, 0, .5, .26, .66, 'leafy', i)),
    ...range(6).map(i => m(i % 2 ? a : white, -.85 + i * .34, .3 + (i % 3) * .18, .36, .08, .08, .04, 'sphere')),
  ],
  oak: (a: number) => [
    ...broadTree(.8, [[0, 1.2, 0, 1.1, leaf1], [.4, 1.05, .25, .75, leaf2], [-.38, 1.1, -.2, .8, 0x3d9a4c], [.05, 1.55, -.1, .7, leaf2]]),
    ...range(4).map(i => m(red, Math.cos(i * 1.7) * .45, 1 + (i % 2) * .3, Math.sin(i * 1.7) * .45, .09, .09, .09, 'sphere')),
    ...at(bird(a), [.25, 1.88, .1], .9, .5), ...at(mushroom(red), [.35, 0, .3], 1.4),
  ],
  bush: (a: number) => [
    ...puff(0, .25, 0, .5, leaf2).map(p => ({ ...p, color: leaf1 })), ...range(5).map(i => m(i % 2 ? a : red, Math.cos(i * 1.3) * .28, .35 + (i % 2) * .15, Math.sin(i * 1.3) * .28, .09, .09, .09, 'sphere')),
  ],
  sheep: () => [
    ...puff(0, .42, 0, .42, 0xf6f3ea), m(ink, .38, .5, 0, .2, .2, .18, 'sphere'), ...eyes(.46, .54, 0, .055),
    ...[[-.15, -.1], [-.15, .1], [.18, -.1], [.18, .1]].map(([x, z]) => m(ink, x, .14, z, .06, .28, .06, 'pole')),
    m(ink, .32, .6, -.12, .1, .05, .06, 'sphere'), m(ink, .32, .6, .12, .1, .05, .06, 'sphere'),
  ],
  cow: () => [
    m(white, 0, .55, 0, .95, .45, .45, 'rbox'), m(ink, -.15, .64, .2, .3, .22, .08, 'sphere'), m(ink, .2, .52, -.21, .25, .2, .06, 'sphere'),
    m(white, .58, .66, 0, .3, .28, .3, 'rbox'), m(0xf2a3a6, .75, .6, 0, .12, .14, .24, 'rbox'), ...eyes(.73, .74, 0, .06, .16),
    ...[-1, 1].map(k => m(ivory, .6, .86, k * .14, .04, .12, .04, 'cone', 0, k * .5)),
    ...[[-.35, -.15], [-.35, .15], [.32, -.15], [.32, .15]].map(([x, z]) => m(white, x, .17, z, .1, .34, .1, 'pole')),
    m(ink, -.5, .55, 0, .03, .35, .03, 'pole', 0, 0, .3), m(gold, .55, .42, 0, .09, .09, .09, 'sphere'),
  ],
  haystack: () => [
    m(straw, 0, .35, 0, 1, .7, 1, 'dome'), m(shade(straw, .85), 0, .12, 0, 1.05, .25, 1.05, 'pole'),
    ...range(5).map(i => m(shade(straw, 1.1), Math.cos(i * 1.25) * .35, .45, Math.sin(i * 1.25) * .35, .04, .3, .04, 'pole', 0, i, .6)),
    m(red, .25, .82, .1, .12, .1, .12, 'sphere'),
  ],
  bench: (a: number) => [
    m(wood, 0, .4, 0, 1.6, .08, .45, 'rbox'), m(wood, 0, .7, -.2, 1.6, .3, .07, 'rbox'),
    ...[-1, 1].map(x => g(metal, x * .65, .2, 0, .08, .4, .4)), ...at(cat(a === 0 ? 0xf2a14a : 0xf2a14a), [.4, .44, 0], .9, 1.5),
  ],
  well: (a: number) => [
    m(stone, 0, .3, 0, 1, .6, 1, 'pole'), m(0x2c5f8a, 0, .58, 0, .8, .04, .8, 'pole'),
    ...[-1, 1].map(x => m(darkWood, x * .42, .9, 0, .08, .9, .08, 'pole')),
    ...gable(a, 1.35, 1.1, .35, .8), g(gold, 0, .95, 0, .14, .16, .14, 'barrel'),
  ],
  lamppost: (a: number) => [
    g(metal, 0, .9, 0, .08, 1.8, .08, 'pole'), g(metal, 0, .05, 0, .26, .1, .26, 'pole'),
    l(warmLight, 0, 1.85, 0, .22, .26, .22, 'sphere'), g(metal, 0, 2.02, 0, .3, .08, .3, 'cone'),
    m(a, 0, 1.2, .07, .26, .32, .02), ...at(bird(red), [0, 2.06, 0], .7),
  ],
  windmill: (a: number) => [
    m(white, 0, 1.5, 0, 1.4, 3, 1.4, 'frustum'), m(red, 0, 3.25, 0, 1.25, .8, 1.25, 'cone'),
    ...windmillBlades(lightWood, .75, 2.6, 0, 1.9),
    m(darkWood, .7, .4, 0, .08, .8, .45), ...windowRow(glass, 1.8, .66, [0], .22, .3), m(a, .63, 1.1, 0, .05, .2, .5),
    ...tuft([red, 0xffd23a, white], [[.9, .5], [.9, -.5], [-.8, .6], [-.7, -.7]], 0, .2),
  ],
  barn: (a: number) => [
    m(0xb8382f, 0, .7, 0, 2.4, 1.4, 1.6), ...gable(0x6b3a2a, 1.4, 2.6, .9, 1.8),
    m(white, 1.21, .55, 0, .04, 1.1, .9), 
    m(white, 1.22, .55, 0, .03, .06, 1.2, 'box', 0, .6), m(white, 1.22, .55, 0, .03, .06, 1.2, 'box', 0, -.6),
    m(white, 1.21, 1.6, 0, .04, .3, .3), ...at(haystackMini(), [-.5, 0, 1.1], .6),
    m(gold, -.5, 2.3, 0, .05, .3, .05, 'pole'), m(a, -.5, 2.45, 0, .25, .05, .02),
  ],
  chapel: () => [
    m(white, 0, .7, 0, 2, 1.4, 1.2), ...gable(0x8a3b2c, 1.4, 2.2, .8, 1.4),
    m(white, -1.05, 1.4, 0, .7, 2.8, .7), m(0x2f6e9c, -1.05, 3.2, 0, .8, 1.1, .8, 'taper'), g(gold, -1.05, 3.85, 0, .06, .4, .06, 'pole'),
    ...windowRow(glass, .9, .61, [-.4, .1, .6], .2, .4), m(darkWood, 1.01, .45, 0, .04, .8, .45),
    l(warmLight, -.69, 2.4, 0, .02, .3, .3, 'pole'),
  ],
  'ferris-wheel': (a: number) => [
    ...[-1, 1].flatMap(k => [m(steel, -.6, 1.4, k * .35, .1, 3, .1, 'pole', 0, 0, .4), m(steel, .6, 1.4, k * .35, .1, 3, .1, 'pole', 0, 0, -.4)]),
    g(white, 0, 2.8, 0, 3.4, .5, 3.4, 'ring', 0, Math.PI / 2, 0), g(white, 0, 2.8, 0, 1.9, .35, 1.9, 'ring', 0, Math.PI / 2, 0),
    ...radial(8, t => g([red, 0xffd23a, 0x3ab0ff, 0x8fe07a][Math.round(t * 8 / TAU) % 4], Math.cos(t) * 1.55, 2.8 + Math.sin(t) * 1.55, 0, .35, .3, .35, 'rbox')),
    ...radial(8, t => m(steel, Math.cos(t) * .78, 2.8 + Math.sin(t) * .78, 0, .04, 1.55, .04, 'pole', 0, 0, t + Math.PI / 2)),
    g(a, 0, 2.8, 0, .3, .3, .3, 'sphere'), ...lights(warmLight, [-1.6, 2.8, .2], [1.6, 2.8, .2], 7, .3),
  ],
  lighthouse: (a: number) => [
    m(darkStone, 0, .3, 0, 1.6, .6, 1.6, 'pole'), ...range(4).map(i => m(i % 2 ? red : white, 0, .9 + i * .6, 0, 1 - i * .08, .6, 1 - i * .08, 'frustum')),
    g(glass, 0, 3.4, 0, .6, .5, .6, 'pole'), l(warmLight, 0, 3.4, 0, .4, .4, .4, 'sphere'), m(red, 0, 3.85, 0, .75, .4, .75, 'cone'),
    m(ink, 0, 3.12, 0, .85, .06, .85, 'pole'), ...at(bird(white), [.3, 4.05, 0], 1.2), m(a, 0, 4.15, 0, .05, .3, .05, 'pole'),
  ],
  'giant-tree': (a: number) => [
    ...broadTree(1.8, [[0, 2.6, 0, 2.4, leaf1], [.9, 2.3, .6, 1.6, leaf2], [-.9, 2.4, -.4, 1.7, 0x3d9a4c], [.2, 3.4, -.2, 1.5, leaf2], [-.4, 3.1, .8, 1.3, leaf1]]),
    m(darkWood, .2, 1.4, .14, .5, .7, .04), l(warmLight, .21, 1.6, .16, .2, .22, .02),
    ...at(bird(a), [.6, 3.9, 0], 1.3), ...at(bird(red), [-.9, 3.5, .5], 1.1, 2),
    ...range(6).map(i => m(red, Math.cos(i) * 1.1, 2.1 + (i % 3) * .5, Math.sin(i) * 1.1, .16, .16, .16, 'sphere')),
  ],
  balloon: (a: number) => [
    m(a, 0, 2.2, 0, 1.6, 1.9, 1.6, 'sphere'), ...range(6).map(i => m(i % 2 ? white : 0xffd23a, 0, 2.2, 0, 1.62, 1.6, .2, 'sphere', i * Math.PI / 6)),
    m(a, 0, 1.15, 0, .7, .5, .7, 'frustum'), m(wood, 0, .25, 0, .5, .4, .5, 'rbox'),
    ...[-1, 1].flatMap(x => [-1, 1].map(z => m(ink, x * .2, .7, z * .2, .015, .8, .015, 'pole'))),
    ...at(person(red), [0, .2, 0], .4),
  ],
});
Object.assign(catalog, {
  // Arctic
  penguin: () => [
    g(ink, 0, .42, 0, .42, .7, .38, 'capsule'), g(white, .1, .4, 0, .26, .55, .3, 'capsule'), g(ink, 0, .86, 0, .3, .28, .3, 'sphere'),
    m(0xf2a13a, .18, .84, 0, .12, .05, .06, 'cone', 0, 0, -Math.PI / 2), ...eyes(.13, .9, 0, .04),
    ...[-1, 1].map(k => g(ink, 0, .48, k * .2, .08, .38, .04, 'capsule', 0, k * .3, 0)), ...[-1, 1].map(k => m(0xf2a13a, .06, .03, k * .08, .14, .04, .1, 'rbox')),
  ],
  seal: () => [
    g(0x7d8a96, 0, .2, 0, 1, .36, .4, 'capsule', 0, 0, Math.PI / 2), g(0x8e9ba7, .42, .34, 0, .3, .28, .28, 'sphere'), ...eyes(.54, .38, 0, .04, .09),
    m(ink, .57, .32, 0, .05, .04, .05, 'sphere'), m(0x6a7682, -.5, .08, 0, .2, .04, .34, 'rbox'), g(red, .7, .62, 0, .16, .16, .16, 'sphere'),
  ],
  igloo: (a: number) => [
    m(snow, 0, 0, 0, 1.6, 1.4, 1.6, 'dome'), m(snow, .78, .3, 0, .5, .6, .5, 'pole', 0, 0, Math.PI / 2),
    ...range(3).map(i => m(0xdbe9f2, 0, .3 + i * .34, 0, 1.62 - i * .28, .02, 1.62 - i * .28, 'ring')), m(ink, 1.03, .28, 0, .02, .42, .36, 'box'),
    l(warmLight, 1.02, .28, 0, .02, .3, .26, 'box'), m(a, -.2, 1.45, 0, .03, .5, .03, 'pole'), m(a, -.05, 1.6, 0, .28, .16, .02, 'box'),
  ],
  sled: (a: number) => [
    ...[-1, 1].map(k => g(steel, 0, .06, k * .28, 1.4, .05, .05, 'box')), ...[-1, 1].map(k => g(steel, .72, .14, k * .28, .1, .18, .05, 'box', 0, 0, .7)),
    m(plank, 0, .22, 0, 1.2, .08, .62, 'rbox'), m(a, -.1, .38, 0, .7, .26, .5, 'rbox'), m(0x2f5f9a, -.1, .54, 0, .5, .08, .4, 'rbox'),
    ...range(2).map(i => m(0xe8e4dc, .6 + i * .35, .25, 0, .3, .28, .2, 'capsule', 0, 0, Math.PI / 2)),
  ],
  'snow-fir': () => fir(.4, 4, true, [0x1f5d44, 0x26704f, 0x2f8058]),
  'polar-bear': () => [
    m(snow, 0, .55, 0, 1.1, .55, .6, 'capsule', 0, 0, Math.PI / 2), m(snow, .62, .66, 0, .36, .34, .34, 'sphere'), m(snow, .82, .62, 0, .16, .14, .16, 'sphere'),
    m(ink, .9, .64, 0, .06, .06, .06, 'sphere'), ...eyes(.74, .74, 0, .04, .1), ...[-1, 1].map(k => m(snow, .6, .84, k * .12, .08, .08, .05, 'sphere')),
    ...[[-.35, -.18], [-.35, .18], [.35, -.18], [.35, .18]].map(([x, z]) => m(snow, x, .2, z, .16, .4, .16, 'capsule')),
  ],
  // Rome
  cypress: () => [m(darkWood, 0, .2, 0, .1, .4, .1, 'pole'), m(0x2c6b3c, 0, 1.1, 0, .48, 1.7, .48, 'spindle'), m(0x387d48, .04, 1.25, .03, .34, 1.2, .34, 'spindle')],
  statue: (a: number) => [
    m(0xdcd6c8, 0, .3, 0, .7, .6, .7, 'box'), m(0xc8c1b0, 0, .62, 0, .8, .06, .8, 'box'),
    ...person(0xf0ebe0, 0xf0ebe0).map(p => ({ ...p, y: p.y * 1.3 + .65, w: p.w * 1.3, h: p.h * 1.3, d: p.d * 1.3 })),
    m(0xf0ebe0, 0, 1.5, .22, .06, .5, .06, 'pole', 0, -.5, 0), g(gold, 0, 1.82, .34, .14, .14, .02, 'ring'), m(a, 0, .3, .36, .4, .12, .02, 'box'),
  ],
  chariot: (a: number) => [
    ...[-1, 1].map(k => g(gold, -.3, .32, k * .36, .64, .64, .06, 'wheel', 0, Math.PI / 2)), m(a, -.25, .5, 0, .5, .44, .62, 'bowl'), g(gold, -.25, .74, 0, .52, .04, .64, 'ring'),
    m(darkWood, .4, .3, 0, .9, .05, .05, 'pole', 0, 0, Math.PI / 2 - .2), m(0xf2efe8, .85, .55, 0, .8, .4, .3, 'capsule', 0, 0, Math.PI / 2),
    m(0xf2efe8, 1.2, .82, 0, .22, .4, .18, 'capsule', 0, 0, -.5), ...[[.6, -.1], [.6, .1], [1.05, -.1], [1.05, .1]].map(([x, z]) => m(0xe2ded6, x, .2, z, .07, .4, .07, 'pole')),
    ...person(red, 0xe8b48c, gold).map(p => ({ ...p, x: p.x - .3, y: p.y * .8 + .3, w: p.w * .8, h: p.h * .8, d: p.d * .8 })),
  ],
  aqueduct: () => [
    m(0xcfb48a, 0, 2.6, 0, 4.4, .4, .8, 'box'), m(0x7fc4dc, 0, 2.82, 0, 4.3, .04, .5, 'box'),
    ...range(4).flatMap(i => [m(0xc4a77c, -1.65 + i * 1.1, 1.2, 0, .32, 2.4, .7, 'box'), m(0xcfb48a, -1.1 + i * 1.1, 2.05, 0, 1.1, .9, .7, 'arc')]).slice(0, 7),
    m(0xc4a77c, 1.65, 1.2, 0, .32, 2.4, .7, 'box'), ...range(9).map(i => m(0xb79a70, -2 + i * .5, 2.35, .41, .3, .06, .02)),
  ],
  // Egypt
  sphinx: () => [
    m(0xd9b675, 0, .35, 0, 3.2, .7, 1.4, 'box'), m(0xe0bf80, -.3, .95, 0, 2, .7, 1, 'rbox'), m(0xe0bf80, 1.05, 1.5, 0, .7, .85, .7, 'rbox'),
    m(0x2f6fa8, 1.02, 1.6, 0, .82, .85, .95, 'wedge', Math.PI / 2), ...range(5).map(i => m(gold, 1.02, 1.3 + i * .15, .48, .7, .05, .02, 'box')),
    m(0xc9a566, 1.42, 1.45, 0, .1, .2, .14, 'box'), ...[-1, 1].map(k => m(0xd9b675, 1.25, .85, k * .4, 1, .3, .3, 'rbox')), m(ink, 1.41, 1.62, 0, .02, .05, .3, 'box'),
  ],
  reed: () => range(7).map(i => m(i % 2 ? 0x6f9a3c : 0x88b04a, Math.cos(i * 2.3) * .18, .45, Math.sin(i * 2.3) * .18, .05, .9, .05, 'pole', 0, Math.cos(i) * .2, Math.sin(i) * .2))
    .concat(range(3).map(i => m(0x7a4f2a, Math.cos(i * 2) * .14, .92, Math.sin(i * 2) * .14, .07, .16, .07, 'capsule'))),
  felucca: (a: number) => [
    ...hull(1.8, .6, .3, wood, darkWood, plank), m(darkWood, .1, 1, 0, .05, 1.6, .05, 'pole'),
    m(white, -.05, 1, .02, .03, 1.5, 1.1, 'wedge', Math.PI / 2, 0, -.3), m(a, .1, 1.82, 0, .2, .08, .02, 'box'),
  ],
  'camel-rider': (a: number) => [...camel(0xc99a5e), ...person(a, 0xc48a5c, white).map(p => ({ ...p, x: p.x - .05, y: p.y * .7 + .86, w: p.w * .7, h: p.h * .7, d: p.d * .7 }))],
  // Bazaar
  carpet: (a: number) => [m(a, 0, .03, 0, 1.4, .05, .9, 'box'), m(gold, 0, .06, 0, 1.1, .01, .65, 'box'), m(shade(a, .7), 0, .07, 0, .7, .01, .38, 'box'), m(white, 0, .075, 0, .25, .01, .25, 'gem')],
  'spice-sacks': () => [0xd8453a, 0xf2b33a, 0x8a5a2e, 0xe07a2a, 0x6fa63a].flatMap((c, i) => [
    m(0xd9c3a0, -.6 + i * .3, .22, (i % 2) * .3 - .15, .28, .44, .28, 'barrel'), m(c, -.6 + i * .3, .46, (i % 2) * .3 - .15, .26, .1, .26, 'dome')]),
  tent: (a: number) => [
    m(a, 0, .7, 0, 1.6, 1.4, 1.6, 'pyramid', Math.PI / 4), m(shade(a, 1.2), 0, .4, 0, 1.7, .08, 1.7, 'hex'), ...range(6).map(i => m(i % 2 ? white : gold, Math.cos(i) * .82, .32, Math.sin(i) * .82, .14, .1, .03, 'pyramid', i, Math.PI)),
    m(darkWood, 0, 1.6, 0, .05, .5, .05, 'pole'), m(red, .12, 1.8, 0, .24, .14, .02, 'box'), m(ink, .7, .3, 0, .04, .5, .4, 'box'),
  ],
  'lantern-post': (a: number) => [m(darkWood, 0, .8, 0, .08, 1.6, .08, 'pole'), m(darkWood, .25, 1.55, 0, .5, .05, .05, 'box'), ...at(lantern(a), [.45, 1.25, 0], 3.2)],
  // Ants
  'mushroom-big': () => [m(ivory, 0, .5, 0, .35, 1, .35, 'pole'), g(red, 0, 1, 0, 1.4, .7, 1.4, 'dome'), ...range(7).map(i => m(white, Math.cos(i * .9) * .42, 1.32 - (i % 2) * .1, Math.sin(i * .9) * .42, .16, .06, .16, 'sphere'))],
  berry: () => [g(0xc8243a, 0, .3, 0, .6, .58, .6, 'sphere'), ...range(5).map(i => m(0xf0c0c8, Math.cos(i * 1.3) * .2, .34 + (i % 2) * .12, Math.sin(i * 1.3) * .26, .04, .04, .04, 'sphere')), m(leaf2, 0, .62, 0, .3, .06, .3, 'crown'), m(leaf1, 0, .72, 0, .04, .16, .04, 'pole')],
  sugar: () => [g(white, 0, .3, 0, .6, .6, .6, 'rbox', .3), g(0xeef4ff, .5, .2, .3, .4, .4, .4, 'rbox', .8), m(0xffffff, -.4, .08, .35, .14, .14, .14, 'gem')],
  twig: () => [m(wood, 0, .08, 0, 1.6, .12, .12, 'pole', .2, 0, Math.PI / 2), m(wood, .3, .12, .22, .6, .08, .08, 'pole', -.7, 0, Math.PI / 2), m(leaf2, .62, .16, .44, .26, .03, .16, 'sphere', -.7)],
  aphid: () => [g(0x8ed34a, 0, .2, 0, .5, .34, .38, 'sphere'), g(0x9fe05a, .26, .22, 0, .2, .2, .2, 'sphere'), ...eyes(.34, .26, 0, .04, .07), ...[-1, 1].map(k => m(0x6fa63a, -.2, .34, k * .1, .04, .14, .04, 'pole'))],
});
Object.assign(catalog, {
  // Alps
  goat: () => [
    m(0xf1ece2, 0, .5, 0, .7, .34, .32, 'capsule', 0, 0, Math.PI / 2), m(0xf1ece2, .4, .7, 0, .22, .26, .2, 'rbox', 0, 0, -.4),
    ...eyes(.5, .76, 0, .035, .08), m(0xe9e2d4, .46, .52, 0, .05, .14, .05, 'cone', 0, 0, Math.PI),
    ...[-1, 1].map(k => m(0x6b5a48, .36, .9, k * .06, .04, .2, .04, 'cone', 0, k * .3, .5)),
    ...[[-.22, -.1], [-.22, .1], [.2, -.1], [.2, .1]].map(([x, z]) => m(0x3a3530, x, .18, z, .06, .36, .06, 'pole')), g(gold, .3, .5, 0, .08, .1, .08, 'barrel'),
  ],
  marmot: () => [
    m(0xa47a4e, 0, .28, 0, .34, .5, .3, 'capsule'), m(0xc79f73, .07, .26, 0, .2, .34, .24, 'capsule'), m(0xa47a4e, 0, .58, 0, .24, .22, .22, 'sphere'),
    ...eyes(.1, .62, 0, .03, .07), m(ink, .12, .56, 0, .03, .03, .03, 'sphere'), m(0x8a6440, -.18, .1, 0, .3, .08, .12, 'capsule', 0, 0, Math.PI / 2),
    m(0x8a7a6a, 0, .03, 0, .6, .06, .6, 'rock'),
  ],
  cheese: () => [
    g(0xf2c94c, 0, .12, 0, .5, .24, .5, 'pole'), g(0xf6d66a, .3, .1, .25, .4, .2, .4, 'pole'), m(0xe0ae2e, -.02, .25, 0, .4, .01, .4, 'pole'),
    ...range(3).map(i => m(0xd99f24, Math.cos(i * 2) * .14, .245, Math.sin(i * 2) * .14, .06, .01, .06, 'pole')), m(wood, 0, .01, 0, .9, .02, .7, 'rbox'),
  ],
  heustadel: (a: number) => [
    m(0x7a5230, 0, .55, 0, 1.6, 1.1, 1.2, 'box'), ...range(6).map(i => m(i % 2 ? 0x6a4628 : 0x8a5e36, -.8, .15 + i * .18, 0, .02, .1, 1.18, 'box')),
    ...gable(0x5a5f66, 1.1, 1.8, .7, 1.4), m(straw, .81, .55, 0, .02, .6, .6, 'box'), m(straw, .9, .12, .3, .3, .2, .3, 'rock'),
    ...heart(a, .83, .92, 0, .2, Math.PI / 2),
  ],
  'summit-cross': () => [
    m(0x8a8f96, 0, .25, 0, 1.4, .5, 1.2, 'rock'), m(darkWood, 0, 1.4, 0, .14, 2, .14, 'box'), m(darkWood, 0, 1.85, 0, .9, .12, .12, 'box'),
    g(gold, 0, 2.48, 0, .18, .18, .04, 'ring'), ...range(5).map(i => m([red, white, 0x2f6fa8, 0xf2c94c, 0x55b24f][i], .1 + i * .14, 1.65 - i * .04, 0, .1, .14, .01, 'box')),
    m(snow, -.4, .48, .3, .5, .12, .4, 'dome'),
  ],
  'cable-car': (a: number) => [
    ...[-1, 1].flatMap(k => [
      g(steel, k * 1.9, 1.6, 0, .18, 3.2, .18, 'box'), g(steel, k * 1.9, 3.2, 0, .14, .14, .9, 'box'),
      m(0x6c717a, k * 1.9, .15, 0, .8, .3, .8, 'box'), ...range(4).map(i => g(steel, k * 1.9, .4 + i * .7, 0, .5, .05, .05, 'box', 0, 0, (i % 2 ? .6 : -.6))),
    ]),
    ...[-.3, .3].map(z => m(ink, 0, 3.15, z, 3.9, .03, .03, 'box')),
    m(steel, .5, 2.9, .3, .04, .5, .04, 'pole'), g(a, .5, 2.4, .3, .7, .55, .5, 'rbox'), g(glass, .5, 2.48, .3, .72, .22, .52, 'rbox'), m(white, .5, 2.15, .3, .72, .04, .52, 'box'),
    m(steel, -.8, 2.9, -.3, .04, .5, .04, 'pole'), g(red, -.8, 2.4, -.3, .7, .55, .5, 'rbox'), g(glass, -.8, 2.48, -.3, .72, .22, .52, 'rbox'),
  ],
});
// Segments of long connected structures. Each one is laid out along +x from -2 to 2
// so neighbouring segments join up; the layout scales them all alike.
Object.assign(catalog, {
  pylon: (a: number) => [
    ...[-1, 1].flatMap(k => [g(steel, k * .28, 2.9, 0, .08, 5.8, .08, 'box', 0, 0, -k * .045), g(steel, 0, 2.9, k * .28, .08, 5.8, .08, 'box', 0, k * .045, 0)]),
    ...range(6).map(i => g(steel, 0, .5 + i * .9, 0, .56 - i * .05, .05, .56 - i * .05, 'box', i * .6)),
    g(metal, 0, 5.9, 0, .2, .16, 1.4, 'box'), ...[-1, 1].map(k => g(a, 0, 5.82, k * .64, .16, .1, .16, 'wheel', 0, Math.PI / 2)),
    m(0x8a8f96, 0, .12, 0, .8, .24, .8, 'box'), l(red, 0, 6.05, 0, .1, .1, .1, 'sphere'),
  ],
  'cable-span': (a: number) => [
    ...[-1, 1].map(k => m(ink, 0, 5.8 - .06, k * .64, 4, .025, .025, 'box')),
    m(steel, .4, 5.4, .64, .04, .8, .04, 'pole'), g(a, .4, 4.75, .64, .62, .55, .46, 'rbox'), g(glass, .4, 4.83, .64, .64, .2, .48, 'rbox'),
    m(white, .4, 4.52, .64, .64, .04, .48, 'box'), m(shade(a, .8), .4, 5.06, .64, .5, .06, .4, 'rbox'),
    m(steel, -1.1, 5.4, -.64, .04, .8, .04, 'pole'), g(red, -1.1, 4.75, -.64, .62, .55, .46, 'rbox'), g(glass, -1.1, 4.83, -.64, .64, .2, .48, 'rbox'),
    m(white, -1.1, 4.52, -.64, .64, .04, .48, 'box'),
  ],
  colonnade: (a: number) => [
    m(0xe8dcc0, 0, .1, 0, 4, .2, .9, 'box'), m(0xe0d2b2, 0, 2.25, 0, 4, .3, .9, 'box'), m(0xd6c6a4, 0, 2.47, 0, 4, .14, .7, 'box'),
    ...range(4).flatMap(i => [m(0xf0e6d0, -1.5 + i, 1.15, 0, .3, 1.9, .3, 'pole'), m(0xe0d2b2, -1.5 + i, 2.05, 0, .42, .12, .42, 'box')]),
    ...range(3).map(i => m(i % 2 ? a : white, -1 + i, 1.85, .48, .7, .3, .05, 'wedge', 0, Math.PI / 2)),
    ...range(2).map(i => vase(terracotta, a, -1 + i * 2, .2, .35)).flat(),
  ],
  pipeline: (a: number) => [
    g(steel, 0, .9, 0, 4, .5, .5, 'capsule', 0, 0, Math.PI / 2), ...[-1.4, 0, 1.4].map(x => g(a, x, .9, 0, .1, .58, .58, 'wheel', 0, 0, Math.PI / 2)),
    ...[-1, 1].flatMap(k => [g(metal, k * 1.2, .35, 0, .12, .7, .5, 'box'), g(metal, k * 1.2, .08, 0, .5, .16, .6, 'box')]),
    l(a, .3, 1.2, 0, .1, .06, .1, 'sphere'), g(red, -.5, 1.22, 0, .14, .12, .14, 'wheel'),
  ],
  monorail: (a: number) => [
    g(0x3a3f55, 0, 2.6, 0, 4, .35, .5, 'rbox'), l(a, 0, 2.43, .26, 4, .05, .02, 'box'), l(a, 0, 2.43, -.26, 4, .05, .02, 'box'),
    g(0x2a2e40, -1.8, 1.2, 0, .4, 2.4, .4, 'box'), g(0x2a2e40, -1.8, .1, 0, .8, .2, .8, 'box'), l(a, -1.8, 1.6, .21, .05, 1.4, .02, 'box'),
    g(white, .6, 3.1, 0, 1.6, .6, .5, 'capsule', 0, 0, Math.PI / 2), g(glass, .6, 3.18, 0, 1.4, .24, .52, 'capsule', 0, 0, Math.PI / 2), l(a, 1.4, 3.1, 0, .06, .2, .3, 'box'),
  ],
  'rope-bridge': (a: number) => [
    ...range(10).map(i => m(i % 2 ? plank : lightWood, -1.8 + i * .4, .55 - Math.sin(i / 9 * Math.PI) * .12, 0, .32, .06, .9, 'box')),
    ...[-1, 1].flatMap(k => [m(straw, 0, 1.05, k * .45, 4, .03, .03, 'box'), m(darkWood, -2, .6, k * .45, .12, 1.2, .12, 'pole'), m(darkWood, 2, .6, k * .45, .12, 1.2, .12, 'pole')]),
    ...range(5).flatMap(i => [-1, 1].map(k => m(straw, -1.6 + i * .8, .8, k * .45, .02, .5, .02, 'box'))), m(a, 1.9, 1.3, .45, .3, .16, .02, 'box'),
  ],
  palisade: (a: number) => [
    ...range(9).flatMap(i => [m(i % 2 ? wood : 0x8a5a32, -1.78 + i * .445, .9, 0, .4, 1.8, .4, 'pole'), m(i % 2 ? lightWood : plank, -1.78 + i * .445, 1.95, 0, .4, .3, .4, 'cone')]),
    ...[.5, 1.4].map(y => m(darkWood, 0, y, .22, 4, .1, .06, 'box')), m(a, .9, 1.25, .26, .5, .5, .03, 'hex'), m(white, .9, 1.25, .28, .25, .25, .02, 'hex'),
  ],
  domino: (a: number) => [
    g(white, 0, 1, 0, .25, 2, 1, 'rbox'), m(ink, .13, 1, 0, .01, .04, .8, 'box'),
    ...[[.5, .25], [1.5, -.25], [1.5, .25]].map(([y, z]) => m(ink, .13, y, z, .01, .14, .14, 'sphere')), m(a, -.13, 1, 0, .01, 1.6, .7, 'box'),
  ],
});
function haystackMini() { return catalog.haystack(0, 0); }

export const modelNames = Object.keys(catalog);

export function model(name: string, a: number, b: number): Piece[] {
  const build = catalog[name];
  if (!build) {
    const legacy = legacyModel(name, a, b);
    if (!legacy) throw new Error(`Unknown landscape model: ${name}`);
    return withContactShadow(legacy);
  }
  return withContactShadow([...build(a, b), ...(charm[name]?.(a, b) ?? [])]);
}
