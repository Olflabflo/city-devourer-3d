import { piece as part } from '../../src/world-models.ts';
const dark = 0x283949;
const glass = 0x52b8ed;
const warm = 0xffbd37;

export function building(w: number, h: number, d: number, color: number, tower: boolean) {
  const parts = [
    part(0xa99588, 0, .18, 0, w + .3, .36, d + .3),
    part(color, 0, h / 2, 0, w, h, d),
    part(dark, 0, h + .12, 0, w + .15, .24, d + .15),
    part(0x798e94, w * .15, h + .5, 0, w * .25, .85, d * .35),
    part(dark, 0, .75, d / 2 + .02, .9, 1.5, .08),
  ];
  const floors = Math.max(1, Math.floor((h - 1.5) / 1.55));
  for (let i = 0; i < floors; i++) {
    const y = 1.85 + i * 1.55;
    const tint = i % 3 === 1 ? 0x75b8c6 : glass;
    for (const side of [-1, 1]) {
      parts.push(part(tint, 0, y, side * (d / 2 + .02), w * .74, .53, .06));
      parts.push(part(tint, side * (w / 2 + .02), y, 0, .06, .53, d * .72));
      if (!tower) parts.push(part(color, 0, y, side * (d / 2 + .055), .24, .56, .065));
    }
  }
  if (tower) parts.push(part(warm, w * .15, h + 1.48, 0, .14, 1.25, .14, 'pole'));
  return parts;
}

export function tree(large: boolean) {
  const size = large ? 1.57 : .82;
  return [
    part(0x82644c, 0, size * 1.02, 0, .33, size * 2.04, .33, 'pole'),
    part(large ? 0x318a71 : 0x4b9e67, 0, size * 2.0, 0, size, size * 1.26, size, 'crown'),
    part(0x8cba62, -.23, size * 2.58, .06, size * .67, size * .86, size * .71, 'crown'),
  ];
}
export function bench() {
  return [
    part(0xb76f49, 0, .53, 0, 1.68, .15, .55),
    part(0xc28657, 0, .87, -.25, 1.68, .37, .11),
    ...[-.62, .62].map(x => part(dark, x, .27, 0, .12, .55, .45)),
  ];
}
export function person(color: number) {
  return [
    part(dark, -.11, .25, 0, .13, .5, .18), part(dark, .11, .25, 0, .13, .5, .18),
    part(color, 0, .73, 0, .38, .52, .24), part(0xe1ad81, 0, 1.13, 0, .19, .2, .19, 'crown'),
  ];
}
export function car(truck: boolean, color: number) {
  const length = truck ? 6 : 3.75;
  const width = truck ? 2.13 : 1.52;
  const parts = [
    part(color, 0, .52, 0, length, .64, width),
    part(dark, .34, .99, 0, 1.42, .6, width * .85),
    part(color, .31, 1.32, 0, 1.02, .14, width * .84),
  ];
  if (truck) parts.push(part(0xe6e2c7, -1.07, 1.43, 0, 3.46, 1.64, width));
  for (const z of [-1, 1]) {
    for (const x of [-length * .32, length * .32]) parts.push(part(dark, x, .3, z * width / 2, .59, .59, .22, 'wheel'));
    parts.push(part(warm, length / 2, .63, z * width * .33, .09, .19, .24));
    parts.push(part(0xf07868, -length / 2, .63, z * width * .33, .09, .15, .22));
  }
  return parts;
}

