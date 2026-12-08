import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Every geometry fits a unit box around its centre (except `crown`, kept at radius 1 for the scenery),
// so a piece's w/h/d are its real size.

function hash(x: number, y: number, z: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Organic, faceted blob: an icosphere whose vertices are nudged in or out. */
function lumpy(detail: number, amount: number) {
  const geometry = new T.IcosahedronGeometry(.5, detail);
  const position = geometry.getAttribute('position');
  const v = new T.Vector3();
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i);
    const k = 1 + amount * (hash(Math.round(v.x * 100), Math.round(v.y * 100), Math.round(v.z * 100)) - .5);
    position.setXYZ(i, v.x * k, v.y * k, v.z * k);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function lathe(profile: [number, number][], segments = 18) {
  return new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), segments);
}

function wedge() {
  const shape = new T.Shape([new T.Vector2(-.5, -.5), new T.Vector2(.5, -.5), new T.Vector2(0, .5)]);
  return new T.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5);
}

export const shapes = {
  box: new T.BoxGeometry(),
  rbox: new RoundedBoxGeometry(1, 1, 1, 1, .12),
  crown: new T.IcosahedronGeometry(1, 0),
  rock: lumpy(1, .28),
  leafy: lumpy(1, .16),
  pole: new T.CylinderGeometry(.5, .5, 1, 10),
  wheel: new T.CylinderGeometry(.5, .5, 1, 16).rotateX(Math.PI / 2),
  cone: new T.ConeGeometry(.5, 1, 14),
  pyramid: new T.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4),
  wedge: wedge(),
  gem: new T.OctahedronGeometry(.5),
  prism: new T.CylinderGeometry(.32, .5, 1, 6),
  frustum: new T.CylinderGeometry(.25, .5, 1, 18),
  crystal: lathe([[0, -.5], [.36, -.5], [.5, -.36], [.5, .18], [0, .5]], 6).toNonIndexed(),
  hex: new T.CylinderGeometry(.5, .5, 1, 6),
  taper: new T.CylinderGeometry(.42, Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4),
  ring: new T.TorusGeometry(.39, .11, 6, 24).rotateX(-Math.PI / 2),
  arc: new T.TorusGeometry(.43, .07, 6, 16, Math.PI).translate(0, -.25, 0).scale(1, 2, 1 / .14),
  sphere: new T.SphereGeometry(.5, 14, 9),
  dome: new T.SphereGeometry(.5, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 2, 1).translate(0, -.5, 0),
  bowl: new T.SphereGeometry(.5, 16, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 2, 1).translate(0, .5, 0),
  capsule: new T.CapsuleGeometry(.5, 2, 3, 8).scale(1, 1 / 3, 1),
  hull: new T.CylinderGeometry(.57, .38, 1, 6).rotateY(Math.PI / 6),
  sail: new T.CylinderGeometry(1, 1, 1, 10, 1, true, -.55, 1.1).translate(0, 0, -.93),
  spindle: lathe(Array.from({ length: 11 }, (_, i) => [.5 * Math.sin(Math.PI * i / 10) ** .7, i / 10 - .5] as [number, number]), 10),
  vase: lathe([[0, -.5], [.3, -.5], [.46, -.3], [.5, -.12], [.42, .1], [.2, .26], [.16, .4], [.26, .5], [.2, .5]]),
  barrel: lathe([[0, -.5], [.4, -.5], [.47, -.3], [.5, 0], [.47, .3], [.4, .5], [0, .5]]),
} satisfies Record<string, T.BufferGeometry>;
shapes.crystal.computeVertexNormals();

export type Shape = keyof typeof shapes;
export type Finish = 'matte' | 'gloss' | 'glow';
export const finishes: Finish[] = ['matte', 'gloss', 'glow'];

export function materials() {
  return {
    matte: new T.MeshStandardMaterial({ roughness: .78, side: T.DoubleSide }),
    gloss: new T.MeshStandardMaterial({ roughness: .22, metalness: .12, side: T.DoubleSide }),
    glow: new T.MeshBasicMaterial({ side: T.DoubleSide }),
  } satisfies Record<Finish, T.Material>;
}
