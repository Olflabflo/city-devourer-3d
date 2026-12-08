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
  bead: new T.IcosahedronGeometry(.5, 1),
  dome: new T.SphereGeometry(.5, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 2, 1).translate(0, -.5, 0),
  bowl: new T.SphereGeometry(.5, 16, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 2, 1).translate(0, .5, 0),
  capsule: new T.CapsuleGeometry(.5, 2, 3, 8).scale(1, 1 / 3, 1),
  hull: new T.CylinderGeometry(.57, .38, 1, 6).rotateY(Math.PI / 6),
  ship: new T.ExtrudeGeometry(new T.Shape([
    new T.Vector2(-.50, -.29), new T.Vector2(-.38, -.50), new T.Vector2(.12, -.48),
    new T.Vector2(.36, -.33), new T.Vector2(.50, 0), new T.Vector2(.36, .33),
    new T.Vector2(.12, .48), new T.Vector2(-.38, .50), new T.Vector2(-.50, .29),
  ]), { depth: 1, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -.5, 0),
  sail: new T.CylinderGeometry(1, 1, 1, 10, 1, true, -.55, 1.1).translate(0, 0, -.93),
  spindle: lathe(Array.from({ length: 11 }, (_, i) => [.5 * Math.sin(Math.PI * i / 10) ** .7, i / 10 - .5] as [number, number]), 10),
  vase: lathe([[0, -.5], [.3, -.5], [.46, -.3], [.5, -.12], [.42, .1], [.2, .26], [.16, .4], [.26, .5], [.2, .5]]),
  blob: new T.CircleGeometry(.5, 28).rotateX(-Math.PI / 2),
  barrel: lathe([[0, -.5], [.4, -.5], [.47, -.3], [.5, 0], [.47, .3], [.4, .5], [0, .5]]),
} satisfies Record<string, T.BufferGeometry>;
shapes.crystal.computeVertexNormals();

export type Shape = keyof typeof shapes;

/** Low-poly stand-ins for the hundreds of small collectibles; at their on-screen size the difference is invisible. */
export const liteShapes: Partial<Record<Shape, T.BufferGeometry>> = {
  rbox: shapes.box,
  rock: lumpy(0, .28),
  leafy: lumpy(0, .16),
  pole: new T.CylinderGeometry(.5, .5, 1, 6),
  wheel: new T.CylinderGeometry(.5, .5, 1, 8).rotateX(Math.PI / 2),
  cone: new T.ConeGeometry(.5, 1, 7),
  frustum: new T.CylinderGeometry(.25, .5, 1, 8),
  ring: new T.TorusGeometry(.39, .11, 3, 10).rotateX(-Math.PI / 2),
  arc: new T.TorusGeometry(.43, .07, 3, 7, Math.PI).translate(0, -.25, 0).scale(1, 2, 1 / .14),
  sphere: new T.SphereGeometry(.5, 8, 5),
  bead: new T.OctahedronGeometry(.5),
  dome: new T.SphereGeometry(.5, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 2, 1).translate(0, -.5, 0),
  bowl: new T.SphereGeometry(.5, 8, 3, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 2, 1).translate(0, .5, 0),
  capsule: new T.CapsuleGeometry(.5, 2, 1, 6).scale(1, 1 / 3, 1),
  spindle: lathe(Array.from({ length: 5 }, (_, i) => [.5 * Math.sin(Math.PI * i / 4) ** .7, i / 4 - .5] as [number, number]), 6),
  vase: lathe([[0, -.5], [.4, -.5], [.5, -.12], [.2, .26], [.26, .5], [.2, .5]], 7),
  barrel: lathe([[0, -.5], [.4, -.5], [.5, 0], [.4, .5], [0, .5]], 7),
  blob: new T.CircleGeometry(.5, 10).rotateX(-Math.PI / 2),
};
/** Geometry for a piece; small props use the low-poly variant. */
export const geometryFor = (shape: Shape, lite = false) => (lite && liteShapes[shape]) || shapes[shape];
export type Finish = 'matte' | 'gloss' | 'glow' | 'shade';
export const finishes: Finish[] = ['matte', 'gloss', 'glow', 'shade'];

/** Soft radial falloff for contact shadows, built without a canvas so it also works in tests. */
function falloff() {
  const size = 64, data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const r = Math.hypot(x - size / 2 + .5, y - size / 2 + .5) / (size / 2);
    const v = Math.round(255 * Math.max(0, 1 - r) ** 1.6);
    data.set([v, v, v, 255], (y * size + x) * 4);
  }
  const texture = new T.DataTexture(data, size, size);
  texture.needsUpdate = true;
  return texture;
}

/** Darkens the lower part of every piece a little, a cheap stand-in for ambient occlusion. */
function occlusion<M extends T.MeshStandardMaterial>(material: M, strength: number) {
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying float vLift;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvLift = clamp(position.y + .5, 0.0, 1.0);');
    shader.fragmentShader = 'varying float vLift;\n' + shader.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>\ndiffuseColor.rgb *= mix(${(1 - strength).toFixed(2)}, 1.04, smoothstep(0.0, 0.85, vLift));`);
  };
  material.customProgramCacheKey = () => `occlusion-${strength}`;
  return material;
}

export function materials() {
  return {
    matte: occlusion(new T.MeshStandardMaterial({ roughness: .74, side: T.DoubleSide }), .22),
    gloss: occlusion(new T.MeshStandardMaterial({ roughness: .2, metalness: .15, side: T.DoubleSide, envMapIntensity: 1.6 }), .15),
    glow: new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false }),
    shade: new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .32, depthWrite: false, alphaMap: falloff() }),
  } satisfies Record<Finish, T.Material>;
}
