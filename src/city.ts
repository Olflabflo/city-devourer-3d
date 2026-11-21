import * as T from 'three';
import { Grid, maximumRadius } from './rules.ts';
import { harbor, type Landscape } from './landscapes.ts';
import { mapScale, planWorld, type Patrol } from './world-layout.ts';
import { model, type Piece } from './world-models.ts';
import { landscapeSurface, surfaceMaterial } from './surfaces.ts';

export const block = 30;
const sectorSize = block * mapScale;
export const extent = sectorSize * 7 / 2;
const shipOutline = new T.Shape([
  new T.Vector2(-.50, -.29), new T.Vector2(-.38, -.50), new T.Vector2(.12, -.48),
  new T.Vector2(.36, -.33), new T.Vector2(.50, 0), new T.Vector2(.36, .33),
  new T.Vector2(.12, .48), new T.Vector2(-.38, .50), new T.Vector2(-.50, .29),
]);
const shapes = {
  box: new T.BoxGeometry(),
  crown: new T.IcosahedronGeometry(1, 0), pole: new T.CylinderGeometry(.5, .5, 1, 7),
  wheel: new T.CylinderGeometry(.5, .5, 1, 10).rotateX(Math.PI / 2),
  cone: new T.ConeGeometry(.5, 1, 9),
  pyramid: new T.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4),
  gem: new T.OctahedronGeometry(.5),
  ring: new T.TorusGeometry(.39, .11, 6, 32).rotateX(-Math.PI / 2),
  sphere: new T.SphereGeometry(.5, 10, 6),
  hull: new T.CylinderGeometry(.57, .38, 1, 6).rotateY(Math.PI / 6),
  ship: new T.ExtrudeGeometry(shipOutline, { depth:1, bevelEnabled:false }).rotateX(-Math.PI / 2).translate(0, -.5, 0),
};
type Shape = keyof typeof shapes;
type Part = {
  shape: Shape; color: number; local: T.Matrix4;
  mesh?: T.InstancedMesh; slot?: number;
  motion?: Piece['motion'];
  masonry?: boolean;
  surface?: Piece['surface'];
};
type Traffic = { axis: 'x' | 'z'; center: number; span: number; speed: number };
export type Prop = {
  x: number; z: number; y: number; angle: number; parts: Part[];
  tier: number; footprint: number; points: number; traffic?: Traffic; patrol?: Patrol; building?: boolean;
};
const pivot = new T.Object3D();
const scratch = new T.Matrix4();
const animatedPart = new T.Matrix4();
const crushedPart = new T.Matrix4();
const compression = new T.Matrix4();
const structures = new Set(['awning','tower','keep','cabin','longhouse','stilt','palazzo','temple','arena',
  'arch','pyramid','station','module','neon','dome','airlock','caravan','crane','wall','massif']);
const cement = 0x989187;
const grass = 0x526c40;
const dark = 0x283949;
const glass = 0x729eae;
const warm = 0xffd675;
const palette = [0x8e4634, 0x526c70, 0xc88b4e, 0xbab4a1, 0x65434a, 0x476783];

function part(color: number, x: number, y: number, z: number, w: number, h: number, d: number, shape: Shape = 'box', angle = 0) {
  pivot.position.set(x, y, z);
  pivot.rotation.set(0, angle, 0);
  pivot.scale.set(w, h, d);
  pivot.updateMatrix();
  return { color, shape, local: pivot.matrix.clone() };
}

function toPart(p: Piece): Part {
  pivot.position.set(p.x, p.y, p.z);
  pivot.rotation.set(p.pitch, p.yaw, p.roll);
  pivot.scale.set(p.w, p.h, p.d);
  pivot.updateMatrix();
  return { color: p.color, shape: p.shape, local: pivot.matrix.clone(), motion:p.motion, surface:p.surface };
}

function sizedParts(pieces: Piece[], footprint: number) {
  const parts = pieces.map(toPart);
  let radius = 0, floor = Infinity;
  const bounds = new T.Box3();
  for (const p of parts) {
    const geometry = shapes[p.shape];
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    bounds.copy(geometry.boundingBox!).applyMatrix4(p.local);
    radius = Math.max(radius, Math.hypot(
      Math.max(Math.abs(bounds.min.x), Math.abs(bounds.max.x)),
      Math.max(Math.abs(bounds.min.z), Math.abs(bounds.max.z)),
    ));
    floor = Math.min(floor, bounds.min.y);
  }
  const scale = footprint / radius;
  const transform = new T.Matrix4().makeScale(scale, scale, scale);
  transform.setPosition(0, -floor * scale, 0);
  for (const p of parts) p.local.premultiply(transform);
  return parts;
}

export function pose(prop: Prop, x = prop.x, y = prop.y, z = prop.z, pitch = 0, roll = 0, scale = 1, time?: number, collapse = 0) {
  pivot.position.set(x, y, z);
  pivot.rotation.set(pitch, prop.angle, roll);
  pivot.scale.setScalar(scale);
  pivot.updateMatrix();
  if (collapse) compression.makeScale(1, 1 - .84 * collapse, 1);
  for (const p of prop.parts) {
    const mesh = p.mesh!;
    let local = p.local;
    if (p.motion && time !== undefined) {
      const {kind,phase} = p.motion;
      const px = p.local.elements[12], py = p.local.elements[13], pz = p.local.elements[14];
      if (kind === 'spin') animatedPart.makeRotationY(time * (phase ? 21 * phase : 3.2));
      else animatedPart.makeRotationZ(Math.sin(time * 11) * phase * .52);
      animatedPart.multiply(p.local);
      animatedPart.setPosition(px + (kind === 'swing' ? Math.sin(time * 11) * phase * py * .25 : 0),py,pz);
      local = animatedPart;
    }
    if (collapse) {
      crushedPart.multiplyMatrices(compression,local);
      const height = Math.min(local.elements[13], 7);
      const slide = Math.sin(collapse * Math.PI) * height * .13;
      crushedPart.elements[12] += Math.sin(p.slot! * 1.93) * slide;
      crushedPart.elements[14] += Math.cos(p.slot! * 1.93) * slide;
      local = crushedPart;
    }
    mesh.setMatrixAt(p.slot!, scratch.multiplyMatrices(pivot.matrix, local));
    mesh.instanceMatrix.needsUpdate = true;
  }
}

function building(w: number, h: number, d: number, color: number, tower: boolean) {
  const parts: Part[] = [
    part(0xa99588, 0, .18, 0, w + .3, .36, d + .3),
    { ...part(color, 0, h / 2, 0, w, h, d), masonry:true },
    part(dark, 0, h + .12, 0, w + .15, .24, d + .15),
    part(0x717b7e, w * .15, h + .5, 0, w * .25, .85, d * .35),
    part(0x3e494f, -w * .27, h + .37, -d * .24, w * .22, .27, d * .30),
    ...[-1, 1].map(side => part(0x5d5953, side * w * .49, h + .27, 0, .18, .25, d)),
    ...[-1, 1].map(side => part(0x5d5953, 0, h + .27, side * d * .49, w, .25, .18)),
    part(dark, 0, .75, d / 2 + .02, .9, 1.5, .08),
    part(0xe0b67c, 0, 1.65, d / 2 + .2, 1.65, .14, .55),
    part(glass, w * .27, .76, d / 2 + .04, w * .23, .9, .07),
    ...[-1,0,1].map(i => part(i ? 0xf3dca4 : color, i * .43, 1.735,
      d / 2 + .27, .41, .07, .49)),
  ];
  const floors = Math.max(1, Math.floor((h - 1.5) / 1.55));
  for (let i = 0; i < floors; i++) {
    const y = 1.85 + i * 1.55;
    const tint = i % 3 === 1 ? 0xb59663 : glass;
    for (const side of [-1, 1]) {
      parts.push(part(tint, 0, y, side * (d / 2 + .02), w * .74, .53, .06));
      parts.push(part(tint, side * (w / 2 + .02), y, 0, .06, .53, d * .72));
      parts.push(part(0xd6e3dc, 0, y - .32, side * (d / 2 + .035), w * .8, .065, .085));
      parts.push(part(color, side * (w / 2 + .052), y, d * .14, .065, .55, .1));
      if (!tower) parts.push(part(color, 0, y, side * (d / 2 + .055), .24, .56, .065));
    }
  }
  if (tower) {
    parts.push(part(warm, w * .15, h + 1.48, 0, .14, 1.25, .14, 'pole'));
    parts.push({ ...part(0xf2dca0, w * .15, h + 2.03, 0, .83, .11, .18), motion:{kind:'spin',phase:0} });
  }
  return parts;
}

function tree(large: boolean) {
  const size = large ? 1.57 : .82;
  const shades = [0x3e5e32, 0x587339, 0x637840, 0x425a35];
  return [
    part(0x6c5742, 0, size * .99, 0, .27, size * 1.98, .25, 'pole'),
    ...[-1, 1].map(side => part(0x745b41, side * size * .13, size * 1.59, 0,
      size * .08, size * .9, size * .08, 'pole', side * .34)),
    ...shades.map((shade, i) => {
      const angle = i * Math.PI / 2 + .35;
      return part(shade, Math.cos(angle) * size * .35, size * (1.98 + .12 * (i % 2)),
        Math.sin(angle) * size * .36, size * 1.16, size * 1.05, size * 1.15, 'sphere');
    }),
    part(0x758447, -.15 * size, size * 2.43, .06, size, size * .81, size * .9, 'sphere'),
  ];
}
function bench() {
  return [
    part(0xb76f49, 0, .53, 0, 1.68, .15, .55),
    part(0xc28657, 0, .87, -.25, 1.68, .37, .11),
    ...[-.62, .62].map(x => part(dark, x, .27, 0, .12, .55, .45)),
  ];
}
function car(truck: boolean, color: number) {
  const length = truck ? 6 : 3.75;
  const width = truck ? 2.13 : 1.52;
  const body = truck ? 0xa99279 : color;
  const parts = [
    part(body, 0, .49, 0, length, .58, width),
    part(0x30353b, .2, .96, 0, truck ? 1.63 : 1.74, .54, width * .82, 'ship'),
    part(body, .06, 1.24, 0, truck ? 1.24 : 1.15, .17, width * .78, 'ship'),
    part(0x7296a4, .92, 1.05, 0, .14, .28, width * .72, 'box'),
    part(0x31383e, length / 2 + .02, .39, 0, .1, .16, width * .89),
    part(0xa5abb0, -length / 2 - .03, .39, 0, .11, .15, width * .88),
  ];
  if (truck) {
    parts.push(part(0xb6ad98, -1.07, 1.43, 0, 3.46, 1.64, width));
    parts.push(part(0x746f60, -2.83, 1.45, 0, .07, 1.35, .08));
  } else if (color === 0xd6a238) {
    parts.push(part(0xf8d179, 0, 1.4, 0, .32, .19, .48));
  }
  for (const z of [-1, 1]) {
    for (const x of [-length * .32, length * .32]) {
      parts.push(part(dark, x, .3, z * width / 2, .59, .59, .22, 'wheel'));
      parts.push(part(0x9aa1a3, x, .3, z * (width / 2 + .12), .27, .27, .038, 'wheel'));
    }
    parts.push(part(0x7693a1, .33, 1.02, z * width * .42, .85, .23, .045));
    parts.push(part(0x31383e, .41, .68, z * width * .51, .23, .05, .06));
    parts.push(part(0xffdfa0, length / 2, .63, z * width * .33, .09, .19, .24));
    parts.push(part(0xc64434, -length / 2, .63, z * width * .33, .09, .15, .22));
  }
  return parts;
}

export class City {
  readonly root = new T.Group();
  readonly grid = new Grid<Prop>();
  readonly objects: Prop[] = [];
  readonly traffic: Prop[] = [];
  private readonly material = surfaceMaterial('object');
  private readonly masonry = surfaceMaterial('facade');
  private readonly pavingMaterial = surfaceMaterial('stone');
  private readonly softGround = surfaceMaterial('soil');
  private readonly surfaceTime = { value: 0 };
  private readonly ground: T.Mesh<T.PlaneGeometry, T.MeshStandardMaterial>;
  private readonly waterMaterial = surfaceMaterial('water', 0xffffff, this.surfaceTime);
  private basin?: T.Mesh<T.PlaneGeometry, T.MeshStandardMaterial>;

  private readonly start = new Map<Prop, [number, number, number]>();
  private travel = 0;
  private readonly animatedScenery: Prop[] = [];
  private readonly fragments = new Map<Prop, { remaining: number }>();
  private readonly completedFragments = new Set<Prop>();
  private readonly broken = new Set<Prop>();
  private readonly fragmentMeshes: T.InstancedMesh[] = [];

  constructor(shadows: boolean, landscape: Landscape = harbor) {
    const ground = this.ground = new T.Mesh(new T.PlaneGeometry(270, 270),
      surfaceMaterial(landscapeSurface(landscape), landscape.ground, this.surfaceTime));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = shadows;
    this.root.add(ground);
    if (landscape.id !== harbor.id) {
      this.buildLandscape(landscape, shadows);
      this.reset();
      return;
    }
    const basin = this.basin = new T.Mesh(new T.PlaneGeometry(220, 50),
      surfaceMaterial('water', 0x254d56, this.surfaceTime));
    basin.rotation.x = -Math.PI / 2;
    basin.position.set(0, .012, -extent - 25);
    basin.receiveShadow = shadows;
    this.root.add(basin);
    let seed = 1337;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const color = () => palette[Math.floor(random() * palette.length)];

    for (let ix = -3; ix <= 3; ix++) {
      for (let iz = -3; iz <= 3; iz++) {
        const cx = ix * block, cz = iz * block;
        const lot: Prop[] = [];
        const add = (x: number, z: number, tier: number, footprint: number, points: number, parts: Part[], angle = 0, traffic?: Traffic, patrol?: Patrol, building = false) => {
          const transform = new T.Matrix4().makeScale(mapScale, mapScale, mapScale);
          for (const p of parts) p.local.premultiply(transform);
          if (traffic) traffic = { ...traffic, center:traffic.center * mapScale, span:traffic.span * mapScale, speed:traffic.speed * mapScale };
          if (patrol) patrol = { ...patrol, x:patrol.x * mapScale, z:patrol.z * mapScale, rx:patrol.rx * mapScale, rz:patrol.rz * mapScale };
          const prop = { x: (cx + x) * mapScale, z: (cz + z) * mapScale, y: tier ? .035 : 0,
            tier, footprint:footprint * mapScale, points, parts, angle, traffic, patrol, building };
          lot.push(prop);
          if (tier) {
            this.objects.push(prop);
            this.start.set(prop, [prop.x, prop.z, prop.angle]);
          }
          if (traffic || patrol) this.traffic.push(prop);
          else if (parts.some(p => p.motion)) this.animatedScenery.push(prop);
        };
        const park = (ix + iz * 2) % 4 === 0;
        const paving = [part(cement, 0, .08, 0, 21.2, .16, 21.2)];
        for (const side of [-1, 1]) paving.push(
          part(0xa39886, side * 10.47, .17, 0, .27, .065, 21.1),
          part(0xa39886, 0, .172, side * 10.47, 21.1, .067, .27));
        if ((ix + iz) % 2 === 0) {
          paving.push(part(0x555451, -8.7, .014, 17.6, .74, .017, .57));
          for (const gap of [-.24, -.12, 0, .12, .24]) {
            paving.push(part(0x34383a, -8.7 + gap, .024, 17.6, .045, .009, .44));
          }
        }
        if (park) {
          paving.push(part(grass, 0, .165, 0, 17.8, .05, 17.8),
            part(0xb7a694, 0, .194, 0, 2.35, .02, 18.1), part(0xb7a694, 0, .195, 0, 18.1, .02, 2.35),
            part(0xaaa497, 0, .28, 0, 3.2, .19, 3.2, 'pole'),
            part(0x406e77, 0, .385, 0, 2.71, .06, 2.71, 'pole'),
            part(0x7ea3a4, 0, .421, 0, 2.17, .027, 2.17, 'ring'),
            part(0x8b9086, 0, .56, 0, .5, .43, .5, 'pole'),
            part(0xbbc8c0, 0, .81, 0, .57, .14, .57, 'pole'));
          for (const x of [-5.9, 5.9]) for (const z of [-3.4, 3.4]) {
            paving.push(part(0x765841, x, .211, z, 2.9, .055, 1.15));
            for (const offset of [-.85, -.28, .28, .85]) {
              paving.push(part(0x4a6137, x + offset, .36, z, .65, .4, .6, 'sphere'));
              paving.push(part(offset < 0 ? 0xa64c3d : 0xd6aa5e, x + offset, .57, z, .13, .12, .15, 'sphere'));
            }
          }
        }
        for (let s = -1; s <= 1; s++) {
          paving.push(part(0xd4aa64, s * 7.6, .014, 15, 2.6, .018, .12), part(0xd4aa64, 15, .014, s * 7.6, .12, .018, 2.6));
        }
        for (let s = -3; s <= 3; s++) {
          paving.push(part(0xe4e2c5, 15 + s * .87, .014, 9.6, .46, .02, 1.36), part(0xe4e2c5, 9.6, .014, 15 + s * .87, 1.36, .02, .46));
        }
        add(0, 0, 0, 0, 0, paving);
        if (park) {
          for (const x of [-5.7, 5.7]) for (const z of [-5.7, 5.7]) {
            add(x, z, z < 0 ? 3 : 2, z < 0 ? 1.65 : .89, z < 0 ? 30 : 16, tree(z < 0));
            add(x, z * .44, 2, .9, 15, bench(), x > 0 ? Math.PI : 0);
          }
          for (const x of [-3,0,3]) for (const z of [3.8,5.4,7]) {
            add(x,z,1,.28,6,sizedParts(model('crop',0xe9c368,grass),.28));
          }
          for (const x of [-6, 6]) add(x, -9.25, 3, 1.85, 22, [
            part(0x476555, 0, .83, 0, 3.5, .11, .13),
            part(0x476555, 0, .43, 0, 3.5, .1, .13),
            ...[-1.65, -.83, 0, .83, 1.65].map(v => part(0x476555, v, .55, 0, .1, 1.1, .12)),
          ]);
        } else if (ix === 3 && iz === -3) {
          add(-2,2,6,20,480,building(32,20,23,0x8398a3,true),0,undefined,undefined,true);
          add(-10,-9,4,2.9,52,sizedParts(model('crane',0xe9b95e,dark),2.9),0,undefined,undefined,true);
        } else {
          const tier = Math.abs(ix) + Math.abs(iz) < 3 ? 4 : (ix - iz) % 3 === 0 ? 6 : 5;
          if (tier === 6) {
            add(0, -.9, 6, 7.4, 260, building(10.5, 18 + random() * 12, 9.6, color(), true), 0, undefined, undefined, true);
            add(-7.8, 5.5, 2, .89, 16, tree(false));
            add(7.8, 5.5, 2, .89, 16, tree(false));
          } else {
            const w = tier === 5 ? 7.7 : 5.2, d = tier === 5 ? 6.8 : 4.8;
            for (const x of [-4.8, 4.8]) for (const z of [-4.65, 4.65]) {
              add(x, z, tier, Math.hypot(w + .3, d + .3) / 2, tier === 5 ? 95 : 55,
                building(w, (tier === 5 ? 7.2 : 3.9) + random() * 2.4, d, color(), false),
                z < 0 ? Math.PI : 0, undefined, undefined, true);
            }
          }
        }
        for (const side of [-1, 1]) {
          add(side * 9.2, -8.8, 3, 1.22, 23, [
            part(dark, 0, 1.45, 0, .16, 2.9, .16, 'pole'),
            part(dark, 0, 2.87, .28, .16, .15, .72), part(warm, 0, 2.8, .65, .4, .15, .28),
          ]);
          add(side * 8.7, 8.8, 1, .43, 7, [
            part(dark, 0, .67, 0, .09, 1.34, .09, 'pole'),
            part(0xf47565, 0, 1.39, 0, .49, .43, .11),
            part(0xffeed0, 0, 1.39, .066, .28, .066, .025),
          ]);
          add(side * 7.5, 9.3, 1, .37, 6, [part(0x446c69, 0, .33, 0, .52, .66, .52, 'pole'), part(dark, 0, .68, 0, .56, .12, .56, 'pole')]);
          const x = side * 9;
          add(x, 2.1, 2, .43, 13, sizedParts(model(side > 0 ? 'woman' : 'walker', color(), dark), .43), random() * 6, undefined,
            {x:cx + x,z:cz - .7,rx:.45,rz:2.8,speed:.73,phase:0,stride:true});
          if (ix === 0 && iz === 0) {
            add(side * 4, 7.3, 2, .43, 13, sizedParts(model(side < 0 ? 'woman' : 'walker', 0xe9b95e, dark), .43), 0, undefined,
              {x:side * 4,z:5,rx:2,rz:2.3,speed:.81,phase:0,stride:true});
          }
        }
        add(-9.3, 7, 1, .4, 5, sizedParts(model('hydrant',0xc06349,dark),.4));
        add(9.15, -6.8, 2, .8, 13, sizedParts(model('bike',0x5d9d8e,dark),.8), Math.PI / 2);
        if ((ix + iz) % 3 === 0) {
          add(-6.5, 8.85, 2, .94, 16, sizedParts(model('stop',0x708eb1,dark),.94));
        }
        add(-4.7, 9.25, 2, .95, 16, [part(0x40877e, 0, .56, 0, 1.58, .93, .87), part(dark, 0, 1.05, 0, 1.68, .16, .95)]);
        for (let i = 0; i < 7; i++) {
          const bay = i < 4 ? -7.8 : 5.7;
          const offset = (i < 4 ? i : i - 4) * 1.28;
          const paint = color();
          random();
          random();
          add(bay + offset, 9.8 + (i % 2) * .88, 1, .31, 5,
            sizedParts(model(park ? 'jar' : 'crate', paint, cement), .31));
          add(-8 + i * 2.65, -10.1, 1, .32, 5,
            sizedParts(model(i % 3 === 0 ? 'sack' : 'crate', paint, cement), .32));
        }
        const edge = (ix + iz) % 2 === 0 ? -1 : 1;
        add(6.9, -11.8, 3, 2.1, 35, car(false, edge < 0 ? 0x874438 : 0x3c6f77));
        for (const side of [-1, 1]) {
          for (let i = 0; i < 3; i++) {
            add(side * 9.85, -5.1 + i * 3.65, 1, .31, 4, [
              part(0xb8795d, 0, .21, 0, .42, .39, .42, 'pole'),
              part(0x63966b, 0, .46, 0, .44, .34, .44, 'sphere'),
              part(i % 2 ? 0xffba78 : 0xf19ba7, .05, .61, 0, .18, .19, .18, 'sphere'),
            ]);
          }
        }
        if (ix === 0 && iz === 0) {
          for (let i = 1; i <= 8; i++) {
            add(-i * 1.55, 11.25 + i * .815, 1, .34, 6, [
              part(0x373835, 0, .035, 0, .47, .07, .47),
              part(0xf27b35, 0, .33, 0, .35, .61, .35, 'cone'),
              part(0xf9edd1, 0, .32, 0, .21, .065, .21, 'pole'),
            ]);
          }
        }
        const truck = (ix - iz * 2) % 4 === 0;
        if (iz !== 3) add(-7, 13.3, truck ? 4 : 3, truck ? 3.25 : 2.1, truck ? 58 : 35, car(truck, color()), 0, { axis:'x', center:cx, span:14.5, speed:1.1 + random() });
        if (ix !== 3) add(16.6, 6, 3, 2.1, 35, car(false, color()), Math.PI / 2, { axis:'z', center:cz, span:14.5, speed:-1.3 - random() });
        if (ix === 0 && iz === 0) {
          add(4.3, 13.45, 3, 2.1, 35, car(false, 0xd6a238), 0,
            { axis:'x', center:cx, span:14.5, speed:2.1 });
        }
        if (iz === -3) paving.push(part(0x8b8072, 0, .42, -14.65, 30, .85, .85));
        this.batch(lot, shadows);
      }
    }
    this.reset();
  }

  private buildLandscape(landscape: Landscape, shadows: boolean) {
    const { scenery, objects } = planWorld(landscape);
    this.batch([{ x:0, z:0, y:0, angle:0, tier:0, footprint:0, points:0, parts:scenery.map(toPart) }], false, shadows);
    const chunks = new Map<string, Prop[]>();
    for (const object of objects) {
      const { x, z, tier, points, radius, yaw, pieces, patrol } = object;
      const prop = { x, z, tier, points, footprint:radius, angle:yaw, y:.083, parts:sizedParts(pieces, radius), patrol,
        building:structures.has(object.name) };
      if (prop.building) for (const p of prop.parts) {
        if (p.shape === 'box' && p.local.elements[13] > 1) p.masonry = true;
      }
      const key = `${Math.floor((x + extent) / sectorSize)},${Math.floor((z + extent) / sectorSize)}`;
      const chunk = chunks.get(key) ?? [];
      chunk.push(prop);
      chunks.set(key, chunk);
      this.objects.push(prop);
      if (patrol) this.traffic.push(prop);
      else if (prop.parts.some(p => p.motion)) this.animatedScenery.push(prop);
      this.start.set(prop, [x,z,yaw]);
    }
    for (const chunk of chunks.values()) this.batch(chunk, shadows);
  }

  private batch(lot: Prop[], shadows: boolean, receive = shadows) {
    const batches = new Map<string, { shape: Shape; material: T.MeshStandardMaterial; parts: Part[] }>();
    for (const prop of lot) for (const p of prop.parts) {
      const material = p.masonry ? this.masonry : prop.tier ? this.material :
        p.surface === 'water' ? this.waterMaterial : p.surface === 'soil' || p.color === grass ? this.softGround : this.pavingMaterial;
      const key = `${p.shape}:${material.uuid}`;
      const batch = batches.get(key);
      if (batch) batch.parts.push(p);
      else batches.set(key, { shape:p.shape, material, parts:[p] });
    }
    for (const { shape, material, parts: entries } of batches.values()) {
      const mesh = new T.InstancedMesh(shapes[shape], material, entries.length);
      mesh.castShadow = shadows;
      mesh.receiveShadow = receive;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      const tint = new T.Color();
      entries.forEach((p, i) => {
        p.mesh = mesh;
        p.slot = i;
        mesh.setColorAt(i, tint.setHex(p.color));
      });
      this.root.add(mesh);
    }
    for (const prop of lot) pose(prop);
    // Moving cars and drawn-in objects can reach beyond their initial lot bounds.
    for (const mesh of new Set(lot.flatMap(prop => prop.parts.map(p => p.mesh!)))) {
      mesh.computeBoundingSphere();
      mesh.boundingSphere!.radius += 22;
    }
  }

  reset() {
    for (const prop of this.fragments.keys()) this.grid.remove(prop);
    this.fragments.clear();
    this.completedFragments.clear();
    this.broken.clear();
    for (const mesh of this.fragmentMeshes) {
      mesh.removeFromParent();
      mesh.dispose();
    }
    this.fragmentMeshes.length = 0;
    this.travel = this.surfaceTime.value = 0;
    for (const prop of this.objects) {
      this.grid.remove(prop);
      [prop.x, prop.z, prop.angle] = this.start.get(prop)!;
      this.grid.add(prop);
      pose(prop);
    }
  }

  breakApart(prop: Prop) {
    if (prop.footprint <= maximumRadius || this.broken.has(prop)) return false;
    this.broken.add(prop);
    this.grid.remove(prop);
    pose(prop, prop.x, prop.y, prop.z, 0, 0, 0);
    const count = 5;
    const fragments: Prop[] = [];
    const collection = { remaining: count };
    for (let i = 0; i < count; i++) {
      const angle = i * Math.PI * 2 / count;
      const x = T.MathUtils.clamp(prop.x + Math.cos(angle) * 6.7, -extent + 2, extent - 2);
      const z = T.MathUtils.clamp(prop.z + Math.sin(angle) * 6.7, -extent + 2, extent - 2);
      const color = prop.parts[(i + 1) % prop.parts.length].color;
      const item = {x,z,y:.12,angle,tier:3,footprint:2.45,
        points:Math.floor(prop.points / count) + Number(i < prop.points % count),
        parts:[
          part(color, 0, .68, 0, 3.2, 1.42, 2.5, 'crown'),
          part(color, -.58, .28, .22, 1.4, .63, 1.37, 'box', .31),
        ]};
      this.fragments.set(item,collection);
      this.grid.add(item);
      fragments.push(item);
    }
    const before = this.root.children.length;
    this.batch(fragments, this.ground.receiveShadow);
    for (const mesh of this.root.children.slice(before)) {
      if (mesh instanceof T.InstancedMesh) this.fragmentMeshes.push(mesh);
    }
    return true;
  }

  finishPickup(prop: Prop) {
    const collection = this.fragments.get(prop);
    if (!collection) return {points:prop.points, count:1};
    if (this.completedFragments.has(prop)) return {points:0, count:0};
    this.completedFragments.add(prop);
    collection.remaining--;
    return {points:prop.points, count:Number(collection.remaining === 0)};
  }

  dispose() {
    this.root.removeFromParent();
    for (const child of this.root.children) {
      if (child instanceof T.InstancedMesh) child.dispose();
    }
    this.root.clear();
    this.material.dispose();
    this.masonry.dispose();
    this.pavingMaterial.dispose();
    this.softGround.dispose();
    this.waterMaterial.dispose();
    this.basin?.material.dispose();
    this.basin?.geometry.dispose();
    this.ground.geometry.dispose();
    this.ground.material.dispose();
  }
  drive(dt: number, unavailable: ReadonlySet<Prop>) {
    this.travel += dt;
    this.surfaceTime.value = this.travel;
    for (const prop of this.animatedScenery) {
      if (!unavailable.has(prop)) pose(prop, prop.x, prop.y, prop.z, 0, 0, 1, this.travel);
    }
    for (const car of this.traffic) {
      if (unavailable.has(car)) continue;
      if (car.patrol) {
        const route = car.patrol;
        const t = route.phase + this.travel * route.speed;
        const sin = Math.sin(t), cos = Math.cos(t);
        this.grid.move(car, route.x + route.rx * sin, route.z + route.rz * cos);
        car.angle = Math.atan2(route.rz * sin, route.rx * cos);
        const step = route.stride ? Math.sin(this.travel * 11 + route.phase) : Math.sin(this.travel * 2.5 + route.phase);
        pose(car, car.x, car.y + Math.abs(step) * (route.stride ? .07 : .12) + (route.hover ?? 0),
          car.z, 0, step * (route.stride ? .06 : .1), 1, this.travel + route.phase);
        continue;
      }
      const route = car.traffic!;
      const travel = route.span * 2;
      const position = ((car[route.axis] - route.center + route.span + route.speed * dt + travel) % travel) + route.center - route.span;
      this.grid.move(car, route.axis === 'x' ? position : car.x, route.axis === 'z' ? position : car.z);
      pose(car);
    }
  }
}





