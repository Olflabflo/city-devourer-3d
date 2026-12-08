import * as T from 'three';
import { landscapes } from '../src/landscapes.ts';
import { model, type Piece } from '../src/world-models.ts';
import { materials, shapes } from '../src/shapes.ts';
import * as harbor from '../src/harbor-models.ts';
import { landscapes as oldLandscapes } from './legacy/landscapes.ts';
import { model as oldModel } from './legacy/world-models.ts';
import * as oldHarbor from './legacy/harbor.ts';
import { legacyShapes } from './legacy/shapes.ts';
import { applyLook } from '../src/look.ts';

type Any = { shape: string; color: number; x: number; y: number; z: number; w: number; h: number; d: number;
  yaw: number; pitch: number; roll: number; finish?: string };
type Item = { label: string; tier: number; before: () => Any[]; after: () => Piece[] };

const harborItems: Item[] = [
  { label: 'Bänke', tier: 2, before: () => oldHarbor.bench(), after: () => harbor.bench() },
  { label: 'Menschen', tier: 2, before: () => oldHarbor.person(0xf15636), after: () => harbor.person(0xf15636) },
  { label: 'Kleine Bäume', tier: 2, before: () => oldHarbor.tree(false), after: () => harbor.tree(false) },
  { label: 'Autos', tier: 3, before: () => oldHarbor.car(false, 0x3276d1), after: () => harbor.car(false, 0x3276d1) },
  { label: 'Große Bäume', tier: 3, before: () => oldHarbor.tree(true), after: () => harbor.tree(true) },
  { label: 'Lastwagen', tier: 4, before: () => oldHarbor.car(true, 0xe9a524), after: () => harbor.car(true, 0xe9a524) },
  { label: 'Kleine Häuser', tier: 4, before: () => oldHarbor.building(5.2, 5, 4.8, 0x0db49e, false), after: () => harbor.building(5.2, 5, 4.8, 0x0db49e, false) },
  { label: 'Mehrstöckige Häuser', tier: 5, before: () => oldHarbor.building(7.7, 8.4, 6.8, 0xf0c98f, false), after: () => harbor.building(7.7, 8.4, 6.8, 0xf0c98f, false) },
  { label: 'Hochhäuser', tier: 6, before: () => oldHarbor.building(10.5, 24, 9.6, 0x7860cf, true), after: () => harbor.building(10.5, 24, 9.6, 0x7860cf, true) },
];

function items(id: string): Item[] {
  if (id === 'harbor') return harborItems;
  const now = landscapes.find(w => w.id === id)!;
  const old = oldLandscapes.find(w => w.id === id)!;
  return now.models.map((name, i) => ({
    label: now.goals[i], tier: i + 1,
    before: () => oldModel(old.models[i], old.accent, old.detail),
    after: () => model(name, now.accent, now.detail),
  }));
}

const W = 600, H = 500;
const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.shadowMap.enabled = true;
const camera = new T.PerspectiveCamera(32, W / H, .05, 200);
const oldMaterial = new T.MeshStandardMaterial({ roughness: .76 });
const newMaterials = materials();

function buildGroup(pieces: Any[], legacy: boolean) {
  const group = new T.Group();
  for (const p of pieces) {
    const geometry = legacy ? legacyShapes[p.shape] : shapes[p.shape as keyof typeof shapes];
    const base = legacy ? oldMaterial : newMaterials[(p.finish ?? 'matte') as keyof typeof newMaterials];
    const material = base.clone();
    (material as T.MeshStandardMaterial).color.setHex(p.color);
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(p.x, p.y, p.z);
    mesh.rotation.set(p.pitch, p.yaw, p.roll);
    mesh.scale.set(p.w, p.h, p.d);
    mesh.castShadow = mesh.receiveShadow = !(p.finish === 'glow' || p.finish === 'shade');
    if (p.finish === 'shade') (material as T.MeshBasicMaterial).color.setHex(0);
    group.add(mesh);
  }
  const box = new T.Box3();
  group.updateMatrixWorld(true);
  for (const child of group.children) if ((child as T.Mesh).geometry !== shapes.blob) box.expandByObject(child);
  const size = box.getSize(new T.Vector3());
  const scale = 2 / Math.max(size.x, size.z, size.y * .9);
  group.scale.setScalar(scale);
  group.position.set(-(box.min.x + box.max.x) / 2 * scale, -box.min.y * scale, -(box.min.z + box.max.z) / 2 * scale);
  const wrap = new T.Group();
  wrap.add(group);
  return { wrap, height: size.y * scale };
}

const newLook = new T.Scene();
applyLook(renderer, newLook, true);
const environment = newLook.environment;
function scene(sky: number, ground: number, modern: boolean) {
  const s = new T.Scene();
  if (modern) { s.environment = environment; s.environmentIntensity = .38; }
  s.background = new T.Color(sky).lerp(new T.Color(0xffffff), .25);
  s.add(new T.HemisphereLight(0xf1f6ff, 0x7d8eaa, modern ? 1.15 : 1.35));
  const sun = new T.DirectionalLight(0xffebce, 2.35);
  sun.position.set(-4.5, 8.5, 3.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = modern ? 3 : 1;
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: .1, far: 30 });
  sun.shadow.normalBias = .02;
  const fill = new T.DirectionalLight(0xa3c8ff, .65);
  fill.position.set(2.8, 1.2, -3.7);
  s.add(sun, fill);
  const floor = new T.Mesh(new T.CircleGeometry(2.4, 48), new T.MeshStandardMaterial({ color: ground, roughness: .94 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  s.add(floor);
  return s;
}

let current = 'harbor';
const tabs = document.getElementById('tabs')!;
const groups = new Map<string, string[]>();
groups.set('Erde', ['harbor']);
for (const w of landscapes.filter(w => w.id !== 'harbor')) groups.set(w.group, [...(groups.get(w.group) ?? []), w.id]);
tabs.innerHTML = [...groups].map(([g, ids]) => `<div class="grp"><b>${g}</b>${ids.map(id =>
  `<button class="w" data-id="${id}">${landscapes.find(w => w.id === id)!.name}</button>`).join('')}</div>`).join('');
tabs.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.w');
  if (b) { current = b.dataset.id!; location.hash = current; show(); }
});
const turn = document.getElementById('turn') as HTMLInputElement;
const game = document.getElementById('game') as HTMLInputElement;
turn.addEventListener('input', () => draw());
game.addEventListener('change', () => draw());

let built: { item: Item; before: ReturnType<typeof buildGroup>; after: ReturnType<typeof buildGroup>; canvases: HTMLCanvasElement[] }[] = [];
let stage: T.Scene, oldStage: T.Scene;

function show() {
  const world = landscapes.find(w => w.id === current)!;
  document.querySelectorAll<HTMLButtonElement>('.w').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === current)));
  document.getElementById('title')!.textContent = `${world.name} · ${world.group}`;
  document.getElementById('desc')!.textContent = world.description;
  stage = scene(world.sky, world.ground, true);
  oldStage = scene(world.sky, world.ground, false);
  const grid = document.getElementById('grid')!;
  grid.innerHTML = '';
  let partsBefore = 0, partsAfter = 0;
  built = items(current).map(item => {
    const b = item.before(), a = item.after();
    partsBefore += b.length; partsAfter += a.length;
    const card = document.createElement('section');
    card.className = 'card';
    card.innerHTML = `<h3>${item.label}<small>Stufe ${item.tier} · ${b.length} → ${a.length} Teile</small></h3>
      <div class="pair"><figure><canvas width="${W}" height="${H}"></canvas><figcaption>Vorher</figcaption></figure>
      <figure><canvas width="${W}" height="${H}"></canvas><figcaption class="new">Nachher</figcaption></figure></div>`;
    grid.append(card);
    return { item, before: buildGroup(b, true), after: buildGroup(a, false), canvases: [...card.querySelectorAll('canvas')] };
  });
  document.getElementById('stats')!.textContent = `Bauteile gesamt: ${partsBefore} → ${partsAfter}`;
  draw();
}

function draw() {
  const angle = Number(turn.value) * Math.PI / 180;
  for (const entry of built) {
    for (const [i, version] of [entry.before, entry.after].entries()) {
      version.wrap.rotation.y = angle;
      const target = i === 0 ? oldStage : stage;
      renderer.toneMapping = i === 0 ? T.NoToneMapping : T.NeutralToneMapping;
      renderer.shadowMap.type = i === 0 ? T.PCFShadowMap : T.PCFSoftShadowMap;
      target.add(version.wrap);
      const h = Math.max(version.height, 1);
      const elev = game.checked ? 1.0 : .5;
      const dist = 3.4 + h * .55;
      camera.position.set(Math.sin(.6) * dist * Math.cos(elev), h * .45 + Math.sin(elev) * dist, Math.cos(.6) * dist * Math.cos(elev));
      camera.lookAt(0, h * .42, 0);
      renderer.shadowMap.needsUpdate = true;
      renderer.render(target, camera);
      entry.canvases[i].getContext('2d')!.drawImage(renderer.domElement, 0, 0);
      target.remove(version.wrap);
    }
  }
}

current = landscapes.some(w => w.id === location.hash.slice(1)) ? location.hash.slice(1) : 'harbor';
show();
