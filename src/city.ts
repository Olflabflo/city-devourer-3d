import * as T from 'three';
import { Grid, maximumRadius } from './rules.ts';
import { harbor, type Landscape } from './landscapes.ts';
import { mapScale, planWorld, type Patrol } from './world-layout.ts';
import { model, type Piece } from './world-models.ts';
import { landscapeSurface, surfaceMaterial } from './surfaces.ts';
import { geometryFor, materials, shapes, type Finish, type Shape } from './shapes.ts';
import * as harborModels from './harbor-models.ts';

export const block = 30;
const sectorSize = block * mapScale;
export const extent = sectorSize * 7 / 2;
const chunkSize = extent * 2 / 3 + .01;
type Part = {
  shape: Shape; finish: Finish; color: number; local: T.Matrix4; lite?: boolean;
  mesh?: T.InstancedMesh; slot?: number;
  motion?: Piece['motion'];
  masonry?: boolean;
  surface?: Piece['surface'];
};
type Traffic = { axis: 'x' | 'z'; center: number; span: number; speed: number };
export type Prop = {
  x: number; z: number; y: number; angle: number; parts: Part[];
  tier: number; footprint: number; points: number; traffic?: Traffic; patrol?: Patrol; building?: boolean;
  /** Connected structure this segment belongs to, its position in it, and how far it has collapsed (0 to 1). */
  chain?: Prop[]; link?: number; ruin?: number; tilt?: number; fall?: number;
};
const pivot = new T.Object3D();
const scratch = new T.Matrix4();
const animatedPart = new T.Matrix4();
const swayTilt = new T.Matrix4();
const crushedPart = new T.Matrix4();
const compression = new T.Matrix4();
const structures = new Set(['awning','tower','keep','cabin','longhouse','stilt','palazzo','temple','arena',
  'arch','pyramid','station','module','neon','dome','airlock','caravan','crane','wall','massif']);
const cement = 0xc8b6a0;
const grass = 0x369e46;
const dark = 0x283949;
const glass = 0x729eae;
const warm = 0xffd675;
const palette = [0xf15636, 0x0db49e, 0xe9a524, 0xf0c98f, 0x7860cf, 0x3276d1];

function part(color: number, x: number, y: number, z: number, w: number, h: number, d: number, shape: Shape = 'box', angle = 0) {
  pivot.position.set(x, y, z);
  pivot.rotation.set(0, angle, 0);
  pivot.scale.set(w, h, d);
  pivot.updateMatrix();
  return { color, shape, finish: 'matte' as Finish, local: pivot.matrix.clone() };
}

function toPart(p: Piece): Part {
  pivot.position.set(p.x, p.y, p.z);
  pivot.rotation.set(p.pitch, p.yaw, p.roll);
  pivot.scale.set(p.w, p.h, p.d);
  pivot.updateMatrix();
  return { color: p.color, shape: p.shape, finish: p.finish, local: pivot.matrix.clone(), motion:p.motion, surface:p.surface };
}

function sizedParts(pieces: Piece[], footprint: number) {
  const parts = pieces.map(toPart);
  let radius = 0, floor = Infinity;
  const bounds = new T.Box3();
  for (const p of parts) {
    if (p.shape === 'blob') continue;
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
  if (footprint > 1.1) return parts;
  // Small collectibles: drop specks nobody can see and draw the rest with low-poly geometry.
  return parts.filter(p => {
    p.lite = true;
    const e = p.local.elements;
    return p.shape === 'blob' || Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])) > .045;
  });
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
    if (p.motion?.kind === 'sway' && time !== undefined) {
      // Trees lean gently in the wind around their base.
      const lean = Math.sin(time * 1.3 + p.motion.phase);
      animatedPart.makeRotationZ(lean * .045).multiply(swayTilt.makeRotationX(Math.cos(time * .9 + p.motion.phase) * .025));
      animatedPart.multiply(p.local);
      local = animatedPart;
    } else if (p.motion && time !== undefined) {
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

const building = (w: number, h: number, d: number, color: number, tower: boolean) =>
  harborModels.building(w, h, d, color, tower).map(toPart);
const tree = (large: boolean) => harborModels.tree(large).map(toPart);
const bench = () => harborModels.bench().map(toPart);
const car = (truck: boolean, color: number) => harborModels.car(truck, color).map(toPart);

const lengths = new WeakMap<Patrol, number>();
function pathLength(route: Patrol) {
  let length = lengths.get(route);
  if (length === undefined) {
    const path = route.path!;
    length = 0;
    for (let i = 2; i < path.length; i += 2) length += Math.hypot(path[i] - path[i - 2], path[i + 1] - path[i - 1]);
    lengths.set(route, length);
  }
  return length;
}

export class City {
  readonly root = new T.Group();
  readonly grid = new Grid<Prop>();
  readonly objects: Prop[] = [];
  readonly traffic: Prop[] = [];
  private readonly materials = materials();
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
  private readonly toppling: { prop: Prop; time: number }[] = [];
  private readonly sizes = new Map<Prop, number>();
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

    // Neighbouring blocks share their instanced meshes to keep draw calls low.
    const districts = new Map<string, Prop[]>();
    for (let ix = -3; ix <= 3; ix++) {
      for (let iz = -3; iz <= 3; iz++) {
        const cx = ix * block, cz = iz * block;
        const district = `${Math.floor((ix + 3) / 2.4)},${Math.floor((iz + 3) / 2.4)}`;
        const lot = districts.get(district) ?? [];
        districts.set(district, lot);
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
      }
    }
    for (const lot of districts.values()) this.batch(lot, shadows);
    this.reset();
  }

  private buildLandscape(landscape: Landscape, shadows: boolean) {
    const { scenery, objects } = planWorld(landscape);
    this.batch([{ x:0, z:0, y:0, angle:0, tier:0, footprint:0, points:0, parts:scenery.map(toPart) }], false, shadows);
    const chunks = new Map<string, Prop[]>();
    const chains = new Map<number, Prop[]>();
    for (const object of objects) {
      const { x, z, tier, points, radius, yaw, pieces, patrol } = object;
      const prop = { x, z, tier, points, footprint:radius, angle:yaw, y:.083, parts:sizedParts(pieces, radius), patrol,
        building:structures.has(object.name) };
      if (prop.building) for (const p of prop.parts) {
        if (p.shape === 'box' && p.local.elements[13] > 1) p.masonry = true;
      }
      const key = `${Math.floor((x + extent) / chunkSize)},${Math.floor((z + extent) / chunkSize)}`;
      const chunk = chunks.get(key) ?? [];
      chunk.push(prop);
      chunks.set(key, chunk);
      this.objects.push(prop);
      if (patrol) this.traffic.push(prop);
      else if (prop.parts.some(p => p.motion)) this.animatedScenery.push(prop);
      this.start.set(prop, [x,z,yaw]);
      if (object.chain !== undefined) {
        const chain = chains.get(object.chain) ?? [];
        chain.push(prop);
        chains.set(object.chain, chain);
        Object.assign(prop, { chain, link:object.link, fall:object.fall });
        this.sizes.set(prop, radius);
      }
    }
    for (const chunk of chunks.values()) this.batch(chunk, shadows);
  }

  private batch(lot: Prop[], shadows: boolean, receive = shadows) {
    const batches = new Map<string, { geometry: T.BufferGeometry; finish: Finish; material: T.Material; parts: Part[] }>();
    for (const prop of lot) for (const p of prop.parts) {
      const material = p.finish !== 'matte' ? this.materials[p.finish] :
        p.masonry ? this.masonry : prop.tier ? this.materials.matte :
        p.surface === 'water' ? this.waterMaterial : p.surface === 'soil' || p.color === grass ? this.softGround : this.pavingMaterial;
      const key = `${p.shape}:${p.lite ? 1 : 0}:${material.uuid}`;
      const batch = batches.get(key);
      if (batch) batch.parts.push(p);
      else batches.set(key, { geometry:geometryFor(p.shape, p.lite), finish:p.finish, material, parts:[p] });
    }
    for (const { geometry, finish, material, parts: entries } of batches.values()) {
      const mesh = new T.InstancedMesh(geometry, material, entries.length);
      mesh.castShadow = shadows && finish !== 'glow' && finish !== 'shade';
      mesh.receiveShadow = receive && finish !== 'shade';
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
    this.toppling.length = 0;
    for (const [prop, size] of this.sizes) {
      prop.footprint = size;
      prop.ruin = 0;
    }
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

  /** A segment of a connected structure was swallowed: the rest of it gives way, nearest pieces first. */
  topple(prop: Prop) {
    if (!prop.chain) return;
    const direction = prop.fall ? 1 : Math.sign(Math.sin(prop.link! * 2.3 + prop.x)) || 1;
    for (const other of prop.chain) {
      if (other === prop || other.ruin || this.toppling.some(entry => entry.prop === other)) continue;
      const gap = Math.abs(other.link! - prop.link!);
      other.tilt = prop.fall ? prop.fall * Math.sign(other.link! - prop.link!) : direction * (gap % 2 ? .34 : -.26) * (other.tier === 4 ? 3.4 : 1);
      this.toppling.push({ prop:other, time:-gap * (prop.fall ? .09 : .16) });
    }
  }

  /** Advances collapsing segments; returns the ones that just came down. */
  settle(dt: number, unavailable: ReadonlySet<Prop>) {
    const landed: Prop[] = [];
    for (let i = this.toppling.length - 1; i >= 0; i--) {
      const entry = this.toppling[i];
      const { prop } = entry;
      if (unavailable.has(prop)) { this.toppling.splice(i, 1); continue; }
      entry.time += dt;
      if (entry.time < 0) continue;
      const k = Math.min(1, entry.time / (prop.fall ? .32 : .62));
      prop.ruin = k * k;
      pose(prop, prop.x, prop.y, prop.z, 0, prop.tilt! * prop.ruin, 1, undefined, prop.fall ? 0 : prop.ruin * .55);
      if (k < 1) continue;
      // The wreckage is much smaller than the standing structure, so the hole can clear it up.
      prop.footprint = Math.max(.6, this.sizes.get(prop)! * (prop.fall ? .7 : .36));
      this.toppling.splice(i, 1);
      landed.push(prop);
    }
    return landed;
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
    for (const material of Object.values(this.materials)) material.dispose();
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
      if (car.patrol?.path) {
        // Walk to the end of the route, pause, and walk back, like someone running errands.
        const route = car.patrol;
        const path = route.path!;
        const length = pathLength(route);
        const pause = route.pause ?? 1.2;
        const cycle = 2 * length / route.speed + 2 * pause;
        let t = ((this.travel + route.phase * cycle / (Math.PI * 2)) % cycle + cycle) % cycle;
        let resting = false, forward = true;
        if (t < length / route.speed) t *= route.speed;
        else if ((t -= length / route.speed) < pause) { t = length; resting = true; }
        else if ((t -= pause) < length / route.speed) { t = length - t * route.speed; forward = false; }
        else { t = 0; resting = true; }
        let x = path[0], z = path[1], dx = 1, dz = 0;
        for (let i = 2; i < path.length; i += 2) {
          const sx = path[i] - path[i - 2], sz = path[i + 1] - path[i - 1];
          const segment = Math.hypot(sx, sz);
          dx = sx / (segment || 1); dz = sz / (segment || 1);
          if (t <= segment || i === path.length - 2) {
            const f = Math.min(1, t / (segment || 1));
            x = path[i - 2] + sx * f; z = path[i - 1] + sz * f;
            break;
          }
          t -= segment;
        }
        this.grid.move(car, x, z);
        if (!forward) { dx = -dx; dz = -dz; }
        if (!resting) car.angle = Math.atan2(-dz, dx);
        const step = resting ? 0 : route.stride ? Math.sin(this.travel * 11 + route.phase) : Math.sin(this.travel * 2.5 + route.phase);
        pose(car, car.x, car.y + Math.abs(step) * (route.stride ? .07 : .12) + (route.hover ?? 0) * (1 + .15 * Math.sin(this.travel * 1.3 + route.phase)),
          car.z, 0, step * (route.stride ? .06 : .1), 1, resting ? undefined : this.travel + route.phase);
        continue;
      }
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





