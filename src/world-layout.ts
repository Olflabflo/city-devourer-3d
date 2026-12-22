import type { Landscape } from './landscapes.ts';
import { model, piece, shade, type Piece } from './world-models.ts';
import { Grid } from './rules.ts';
import { districts } from './districts.ts';

type Point = readonly [number, number];
type Layout = {
  trails: readonly (readonly Point[])[];
  width: number;
  groundShape?: 'ring' | 'islands' | 'tiles' | 'planks';
};
const layouts: Record<Exclude<Landscape['layout'], 'grid'>, Layout> = {
  valley: { width:14, trails:[[[-94,38],[-42,10],[-10,0],[34,6],[94,34]], [[-85,-53],[-38,-33],[17,-47],[86,-65]], [[-88,81],[-27,63],[37,67],[91,81]]] },
  oasis: { width:8, groundShape:'ring', trails:[[[-82,27],[-44,18],[-26,-11],[-43,-49],[-84,-65]], [[-34,-84],[22,-76],[53,-38],[72,1],[88,45]], [[-65,71],[-21,51],[21,46],[69,70]]] },
  river: { width:19, trails:[[[-96,40],[-48,29],[-14,2],[28,-17],[88,1]], [[-94,-1],[-51,-9],[-23,-38],[35,-60],[95,-39]], [[-83,79],[-33,69],[10,53],[61,49],[91,69]]] },
  floes: { width:13, groundShape:'islands', trails:[[[-88,29],[-53,18],[-17,-7],[27,13],[84,-4]], [[-82,-51],[-29,-66],[10,-47],[55,-65],[89,-49]], [[-78,77],[-37,59],[12,78],[54,58],[87,81]]] },
  crater: { width:9, groundShape:'ring', trails:[[[-93,18],[-55,7],[-35,-26],[-12,-54],[31,-76],[79,-63]], [[-80,55],[-29,64],[23,57],[58,37],[82,12]], [[-76,-63],[-36,-82],[18,-85],[58,-78],[91,-37]]] },
  fleet: { width:3, trails:[[[-88,-8],[85,-8]], [[-88,-62],[87,-62]], [[-88,63],[89,63]]] },
  quays: { width:16, trails:[[[-93,10],[-31,10],[-31,-39],[23,-39],[23,-9],[83,-9]], [[-87,59],[90,59]], [[-93,-77],[90,-77]]] },
  bay: { width:12, groundShape:'islands', trails:[[[-87,3],[-53,29],[-19,42],[34,32],[78,2]], [[-91,-58],[-56,-27],[-9,-32],[39,-53],[86,-67]], [[-81,71],[-31,77],[36,72],[82,54]]] },
  reef: { width:11, groundShape:'islands', trails:[[[-89,29],[-61,8],[-27,-8],[1,-2],[39,22],[86,40]], [[-79,-51],[-32,-66],[10,-74],[49,-56],[87,-25]], [[-82,80],[-32,63],[11,72],[51,53],[81,77]]] },
  canals: { width:15, trails:[[[-91,1],[88,1]], [[-91,-54],[88,-54]], [[-57,83],[-57,38],[7,38],[7,79],[82,79]]] },
  channel: { width:6, groundShape:'islands', trails:[[[-92,-2],[-47,-2],[-14,-18],[32,-22],[87,-16]], [[-87,58],[-38,42],[20,56],[86,47]], [[-91,-62],[-38,-64],[22,-76],[88,-58]]] },
  forum: { width:16, trails:[[[-93,1],[90,1]], [[-71,-65],[71,-65],[71,-21]], [[-76,78],[-76,46],[77,46],[77,78]]] },
  terraces: { width:24, trails:[[[-92,-2],[92,-2]], [[-77,-44],[78,-44]], [[-64,53],[68,53]]] },
  courtyard: { width:10, trails:[[[-93,19],[-39,19],[-39,-14],[40,-14],[40,19],[91,19]], [[-84,-65],[-47,-65],[45,-65],[87,-65]], [[-64,79],[-64,48],[67,48],[67,79]]] },
  fjord: { width:14, trails:[[[-92,-5],[-56,-5],[-22,10],[37,6],[87,-15]], [[-91,-65],[-43,-46],[21,-63],[81,-65]], [[-91,57],[-45,67],[27,50],[85,65]]] },
  alleys: { width:7, trails:[[[-90,19],[-52,19],[-52,-9],[11,-9],[11,19],[87,19]], [[-85,-46],[-61,-73],[14,-73],[47,-46],[88,-46]], [[-91,68],[-23,68],[-23,40],[38,40],[38,78],[86,78]]] },
  branches: { width:6, trails:[[[-90,62],[-56,34],[-22,7],[-2,-17],[21,-51],[49,-81]], [[-88,-56],[-50,-35],[-2,-17],[35,-27],[86,-52]], [[-78,77],[-24,70],[12,37],[33,13],[86,13]]] },
  leaves: { width:18, groundShape:'islands', trails:[[[-91,23],[-59,12],[-24,-1],[21,18],[87,3]], [[-86,-53],[-42,-68],[4,-53],[41,-57],[89,-40]], [[-84,74],[-39,59],[17,74],[69,59]]] },
  checks: { width:7, groundShape:'tiles', trails:[[[-90,13],[-30,13],[-30,-18],[32,-18],[32,13],[91,13]], [[-89,-64],[90,-64]], [[-88,64],[88,64]]] },
  workbench: { width:11, groundShape:'planks', trails:[[[-91,-12],[91,-12]], [[-78,-77],[-78,-55],[75,-55],[75,-79]], [[-86,51],[83,51]]] },
  tracks: { width:4, trails:[[[-92,2],[-45,2],[-31,-25],[38,-25],[57,2],[91,2]], [[-88,-57],[88,-57]], [[-84,75],[-52,52],[51,52],[89,75]]] },
  paper: { width:19, trails:[[[-91,4],[-62,-9],[-16,-3],[30,-28],[89,-12]], [[-91,-65],[-39,-65],[15,-81],[87,-61]], [[-90,52],[-31,62],[12,46],[88,65]]] },
  craters: { width:5, groundShape:'ring', trails:[[[-89,19],[-50,6],[-19,7],[15,-15],[89,-15]], [[-91,-64],[-46,-74],[16,-59],[88,-66]], [[-90,62],[-29,61],[14,77],[87,64]]] },
  canyon: { width:12, trails:[[[0,0],[0,49],[0,89]], [[0,0],[-39,22],[-81,43]],
    [[0,0],[-43,-28],[-76,-57]], [[0,0],[39,-29],[79,-57]], [[0,0],[44,18],[87,38]]] },
  ring: { width:12, groundShape:'ring', trails:[[[-83,40],[-57,61],[0,71],[59,59],[83,29]], [[-85,-33],[-59,-61],[0,-71],[61,-59],[84,-32]], [[-82,0],[0,0],[83,0]]] },
  neon: { width:9, trails:[[[-95,-4],[92,-4]], [[-61,-90],[-61,89]], [[53,-89],[53,89]], [[-91,54],[92,54]]] },
  groves: { width:13, groundShape:'islands', trails:[[[-89,21],[-46,8],[-15,18],[22,-17],[58,-9],[90,-20]], [[-83,-65],[-36,-48],[13,-72],[64,-61],[89,-53]], [[-85,77],[-43,62],[12,74],[55,49],[90,76]]] },
  debris: { width:6, trails:[[[-92,16],[-52,-5],[-21,-9],[22,5],[60,-17],[92,-11]], [[-91,-62],[-54,-52],[-5,-76],[35,-54],[87,-65]], [[-87,80],[-33,60],[15,75],[51,45],[89,57]]] },
};

export const mapScale = .8;
const startZ = 11.25;
type QuarterKind = 'forest' | 'village' | 'farm' | 'pasture' | 'park' | 'castle' | 'plaza' | 'yard' | 'giant' | 'lake';
/** What a world builds its quarters from. Names are layout names or catalog models. */
type Theme = {
  quarters: QuarterKind[];
  trees: string[]; house: string; fence: string; litter: string[];
  crops?: string[]; animals?: string[]; giants: string[]; barn?: string;
  stall?: string; cargo?: string[]; verge: string[]; plazaCenter?: string; trough?: string; lawn?: number;
};
const earthy = { fence:'fence', litter:['stone', 'bush'], crops:['crop', 'crop', 'fruit'], verge:['oak', 'lamppost', 'bush'] };
const themes: Partial<Record<Landscape['id'], Theme>> = {
  alps: { ...earthy, quarters:['forest','village','lake','pasture','forest','giant','farm','forest','castle','village','giant','pasture','forest','lake'],
    trees:['snow-fir','fir','oak','fir'], house:'cabin', fence:'fence', animals:['cow','goat','sheep','goat'], giants:['chapel','summit-cross','giant-tree','heustadel'], barn:'heustadel',
    stall:'stall', cargo:['cheese','barrel','haystack'], litter:['stone','sapling','stone','cheese','stone','sapling','stone'], verge:['fir','lamppost','fence'] },
  sahara: { ...earthy, quarters:['village','forest','plaza','giant','village','park','forest','plaza','giant','village'],
    trees:['palm'], house:'cabin', fence:'fence-stone', giants:['balloon','dune','windmill'], stall:'stall', litter:['jar','stone'],
    verge:['palm','jar','lamppost'], plazaCenter:'well' },
  amazon: { ...earthy, quarters:['forest','forest','village','forest','giant','park','forest','village','giant','forest'],
    trees:['palm','oak','palm','bush'], house:'stilt', fence:'fence', giants:['giant-tree','banyan'], litter:['seed','bush','leaf'], verge:['palm','bush'] },
  arctic: { quarters:['village','yard','pasture','forest','giant','village','pasture','forest'], trees:['snow-fir','ice','snow-fir'], house:'igloo', fence:'fence-metal',
    animals:['penguin','penguin','seal','polar-bear'], trough:'supply', lawn:0xdcecf4, giants:['lighthouse','station'], cargo:['supply','sled','crate','barrel'], litter:['ice','stone'], verge:['beacon','snow-fir'] },
  volcano: { ...earthy, quarters:['forest','village','giant','forest','yard','giant','village','forest','giant'], trees:['fir','crystal','fir'],
    house:'cabin', fence:'fence-stone', giants:['peak','lighthouse'], cargo:['crate','barrel'], litter:['stone','crystal'], verge:['crystal','lamppost'] },
  cargo: { quarters:['yard','yard','village','giant','yard','park'], trees:['oak'], house:'crane', fence:'fence-metal', giants:['lighthouse'],
    cargo:['crate','barrel','supply'], litter:['crate','rope'], verge:['lamppost','bollard'] },
  pirate: { ...earthy, quarters:['village','forest','giant','park','village','forest'], trees:['palm'], house:'cabin', fence:'fence',
    giants:['lighthouse'], litter:['barrel','chest'], verge:['palm','barrel'] },
  reef: { quarters:['forest','forest','giant','forest','park'], trees:['coral','kelp','coral'], house:'coral', fence:'fence-stone',
    giants:['wreck'], litter:['shell','starfish'], verge:['coral','shell'] },
  venice: { ...earthy, quarters:['plaza','village','park','plaza','giant'], trees:['planter'], house:'palazzo', fence:'fence-stone',
    giants:['lighthouse'], stall:'stall', litter:['jar','planter'], verge:['lamppost','planter'], plazaCenter:'well' },
  egypt: { ...earthy, quarters:['forest','village','farm','plaza','giant','forest','farm','village','giant','pasture'], trees:['palm','reed','palm'], house:'adobe',
    fence:'fence-stone', animals:['cow','camel-rider'], giants:['sphinx','obelisk','pyramid'], stall:'stall', litter:['jar','amphora','stone'], verge:['palm','reed','jar'], plazaCenter:'obelisk' },
  rome: { ...earthy, quarters:['plaza','village','park','plaza','giant','farm','village','plaza','giant'], trees:['cypress','oak','cypress'], house:'house',
    fence:'fence-stone', animals:['sheep'], giants:['aqueduct','temple','arch'], stall:'stall', litter:['amphora','urn','jar'], verge:['cypress','statue','lamppost'], plazaCenter:'statue' },
  castle: { ...earthy, quarters:['castle','village','farm','forest','pasture','castle','giant','forest','village','pasture','park'], trees:['fir','oak'],
    house:'cabin', fence:'fence', animals:['sheep','cow'], giants:['windmill','barn','chapel'], barn:'barn', litter:['barrel','stone','bush'], verge:['oak','fence'] },
  bazaar: { ...earthy, quarters:['plaza','village','plaza','forest','giant','plaza','village','yard'], trees:['palm'], house:'tent', fence:'fence-stone',
    giants:['caravan','balloon'], stall:'stall', cargo:['spice-sacks','carpet','jar'], litter:['jar','cloth','carpet'], verge:['palm','lantern-post'], plazaCenter:'well' },
  ants: { quarters:['forest','pasture','village','giant','forest','park','pasture','forest','yard'], trees:['mushroom-big','leaf','root','mushroom-big'], house:'leaf', fence:'twig',
    animals:['aphid'], trough:'drop', lawn:0x7fb04a, giants:['root','flower'], cargo:['seed','sugar','berry'], litter:['seed','drop','berry','sugar'], verge:['twig','seed','berry'] },
  garden: { quarters:['forest','park','forest','giant','park','forest','village'], trees:['flower','leaf','bush'], house:'flower', fence:'hedge',
    giants:['flower','giant-tree'], litter:['drop','seed'], verge:['flower','bush'] },
  toys: { quarters:['village','yard','park','village','giant','yard'], trees:['toy'], house:'tower', fence:'fence', giants:['ferris-wheel','balloon'],
    cargo:['brick','toy'], litter:['brick','toy'], verge:['toy','brick'] },
  mars: { quarters:['village','yard','farm','giant','village','yard'], trees:['solar'], house:'module', fence:'fence-metal', crops:['solar'],
    giants:['station','dome'], cargo:['supply','battery','beacon'], litter:['stone','battery'], verge:['beacon','lamppost'] },
  ring: { quarters:['village','yard','farm','giant','yard'], trees:['planter'], house:'module', fence:'fence-metal', crops:['solar'],
    giants:['station'], cargo:['supply','battery','panel'], litter:['battery','signal'], verge:['beacon','lamppost'] },
  neon: { quarters:['village','plaza','yard','village','giant','plaza'], trees:['planter'], house:'tower', fence:'fence-metal',
    giants:['neon','ferris-wheel'], stall:'sign', cargo:['crate','supply'], litter:['signal','beacon'], verge:['lamppost','sign'], plazaCenter:'sign' },
  alien: { quarters:['forest','forest','park','giant','forest','village'], trees:['crystal','flower','crystal'], house:'flower', fence:'fence-metal',
    giants:['spires','crystal'], litter:['seed','crystal'], verge:['crystal','flower'] },
};
themes.viking = { ...earthy, quarters:['village','forest','pasture','village'], trees:['fir'], house:'longhouse', animals:['sheep'],
  giants:[], litter:['barrel','stone'], verge:['fir','fence'] };
const fallbackTheme: Theme = { quarters:['forest','village','park'], trees:['fir'], house:'cabin', fence:'fence', giants:[], litter:['stone'], verge:['lamppost'] };

export const spawn = [0, startZ * mapScale] as const;
/** A moving actor: either an ellipse (rx, rz) or, when `path` is set, a walk back and forth along a polyline. */
export type Patrol = { x: number; z: number; rx: number; rz: number; speed: number; phase: number; stride?: boolean; hover?: number;
  path?: number[]; pause?: number };
type ObjectPlan = { x: number; z: number; tier: number; radius: number; points: number; yaw: number; name: string; pieces: Piece[]; patrol?: Patrol; landmark?: boolean;
  /** Connected structures: segments of one chain collapse together. */ chain?: number; link?: number; fall?: number };
/** A long structure made of joined segments; `step` is the spacing in footprints, `post` an optional support between segments. */
type ChainSpec = { span: string; size: number; step: number; count: number; post?: string; postSize?: number; fall?: number };
const cable: ChainSpec = { span:'cable-span', size:4.2, step:1.9, count:8, post:'pylon', postSize:1.38 };
const chainKinds: Partial<Record<Landscape['id'], ChainSpec[]>> = (() => {
  const colonnade = { span:'colonnade', size:3, step:1.9, count:6 };
  const pipeline = { span:'pipeline', size:3, step:1.9, count:7 };
  const monorail = { span:'monorail', size:3.6, step:1.9, count:7 };
  const bridge = { span:'rope-bridge', size:3, step:1.9, count:6 };
  const wall = { span:'wall', size:2.6, step:1.92, count:8 };
  const hedge = { span:'hedge', size:2.2, step:1.88, count:8 };
  const domino = { span:'domino', size:1, step:2.6, count:22, fall:1.45 };
  return {
    alps:[cable, { ...cable, count:6 }, wall], sahara:[colonnade, colonnade, wall], amazon:[bridge, bridge, bridge], arctic:[pipeline, pipeline, pipeline],
    volcano:[pipeline, wall, pipeline], cargo:[pipeline, pipeline, monorail], pirate:[bridge, bridge, bridge], venice:[colonnade, bridge, colonnade],
    egypt:[colonnade, colonnade, wall], rome:[{ span:'aqueduct', size:4.4, step:1.95, count:6 }, colonnade, colonnade], castle:[wall, wall, wall, wall],
    bazaar:[colonnade, colonnade, bridge], ants:[bridge, bridge, domino], garden:[hedge, hedge, domino], toys:[domino, domino, domino, monorail],
    viking:[{ span:'palisade', size:2.6, step:1.92, count:8 }, { span:'palisade', size:2.6, step:1.92, count:6 }, bridge], reef:[colonnade, colonnade, colonnade],
    mars:[pipeline, monorail, pipeline], ring:[monorail, pipeline, monorail], neon:[monorail, monorail, monorail], alien:[monorail, pipeline, monorail],
  };
})();
type WorldPlan = { scenery: Piece[]; objects: ObjectPlan[]; greenPlots: Piece[]; isLand(x: number, z: number): boolean };
const modelSizes: readonly [number, string][] = [
  [.29, 'seed drop clip screw nut shell starfish pencil fruit stone jar urn battery crop'],
  [.49, 'barrel sack chest crate rope bollard lily shield urchin cup paper cloth panel cutlery signal beacon sign brick toy ice'],
  [.72, 'planter ant beetle fish walker woman roman roman-woman robot coral solar wrench toolbox'],
  [1.05, 'leaf palm fir crystal kelp column obelisk statue buoy supply keyboard basket'],
  [.25, 'lamppost'], [.45, 'sheep bush'], [.7, 'bench haystack cow'], [.9, 'fence fence-stone fence-metal well'],
  [1.1, 'hedge'], [.3, 'sugar berry aphid cheese'], [.4, 'marmot'], [.6, 'goat'], [2.8, 'heustadel'], [3.4, 'summit-cross'], [4.2, 'cable-car'], [.5, 'penguin carpet twig'], [2.6, 'palisade'], [.7, 'seal spice-sacks reed lantern-post'], [.95, 'polar-bear sled camel-rider statue cypress snow-fir'],
  [1.4, 'chariot felucca tent mushroom-big'], [2.4, 'igloo'], [3.6, 'sphinx aqueduct'], [1.35, 'oak wall'], [1.7, 'balloon'], [3.1, 'windmill barn chapel lighthouse'], [4.8, 'ferris-wheel giant-tree'],
  [1.55, 'handcart cart carriage rover train drone longboat sail arch stall flower root vise tug'],
  [2.7, 'awning cabin stilt longhouse palazzo tower shuttle module dome airlock temple dune ridge'],
  [4.3, 'cargo breaker galleon wreck crane arena peak iceberg banyan keep caravan station spires'],
  [5.8, 'pyramid nest volcano neon'],
];
const footprintByModel = new Map(modelSizes.flatMap(([radius, names]) => names.split(' ').map(name => [name, radius] as const)));
const points = [6, 14, 28, 52, 90, 220];
/** Footprint for world-specific models that have no shared size class. */
const tierFootprint = [.34, .6, 1.05, 2.2, 3.4, 5.4];
const accentWhite = 0xf3ebd7;
const riverBlue = 0x3b8398;
const fishColors = [0xf48955, 0x61bac2, 0xe2cda1];
const toyColors = [0xe76343, 0x51a5bb, 0xe2a242, 0x7b63a0];
const trafficByWorld: Record<Exclude<Landscape['id'], 'harbor'>, readonly string[]> = {
  alps:['walker','woman'], sahara:['walker','woman','carriage'], amazon:['walker','longboat','woman'],
  arctic:['walker','rover','breaker','penguin'], volcano:['walker','woman'],
  sail:['sail','galleon'], cargo:['cargo','walker','woman'], pirate:['longboat','galleon'],
  reef:['fish','buoy'], venice:['walker','longboat','woman'], icebreaker:['cargo','breaker'],
  egypt:['woman','felucca','handcart','camel-rider','walker'], rome:['roman','chariot','handcart','roman-woman','carriage'],
  greece:['woman','handcart','walker','carriage'], castle:['walker','carriage','woman','handcart'],
  viking:['walker','longboat','handcart','woman'], bazaar:['walker','camel-rider','handcart','woman','carriage'],
  ants:['ant','beetle','aphid'], garden:['beetle','ant'], picnic:['ant','beetle'], bench:['beetle'],
  toys:['toy','train'], desk:['ant','beetle'],
  moon:['robot','rover','shuttle','drone'], mars:['robot','drone','shuttle','robot'],
  ring:['robot','drone','shuttle'], neon:['walker','drone','robot','shuttle'],
  alien:['robot','drone','shuttle'], orbit:['robot','drone','shuttle'],
};

export const landActors = new Set(['walker','woman','roman','roman-woman','handcart','carriage','cart','rover','train','sheep','cow','penguin','seal','polar-bear','camel-rider','chariot','goat']);
const animals = new Set(['goat','sheep','cow','penguin','seal','polar-bear','aphid']);
export const waterActors = new Set(['sail','galleon','longboat','cargo','breaker','fish','wreck','buoy','coral','shell','lily','iceberg','tug','felucca']);

const extras: Record<Exclude<Landscape['id'], 'harbor'>, readonly string[][]> = {
  alps:[['stone','seed','sack'],['fir','barrel','planter'],['fir','cabin']],
  sahara:[['jar','stone','sack'],['palm','jar','barrel'],['dune','cabin']],
  amazon:[['seed','stone','drop'],['leaf','fruit','palm'],['palm','banyan','stilt']],
  arctic:[['ice','stone','crate'],['ice','supply','barrel'],['cabin','beacon','supply']],
  volcano:[['stone','crystal','seed'],['crystal','stone','fir'],['ridge','peak','cabin']],
  sail:[['buoy','rope','crate'],['barrel','buoy','crate'],['sail','galleon']],
  cargo:[['crate','rope','bollard','buoy'],['barrel','supply','buoy'],['cargo','crane']],
  pirate:[['barrel','rope','shell','crate'],['chest','barrel','crate'],['sail','longboat','galleon']],
  reef:[['shell','coral'],['coral','shell'],['coral','wreck']],
  venice:[['jar','rope','bollard'],['urn','barrel','planter'],['longboat','arch']],
  icebreaker:[['ice','buoy','rope'],['ice','barrel','crate'],['iceberg','breaker']],
  egypt:[['jar','sack','stone'],['palm','urn','barrel'],['obelisk','column','stall']],
  rome:[['urn','sack','jar','rope'],['stall','column','barrel','planter'],['handcart','arch','awning']],
  greece:[['stone','urn','jar'],['column','planter','barrel'],['arch','statue','stall']],
  castle:[['barrel','sack','rope'],['chest','planter','barrel'],['handcart','awning','cabin']],
  viking:[['barrel','rope','stone'],['shield','sack','chest'],['longhouse','longboat','handcart']],
  bazaar:[['jar','sack','rope'],['cloth','urn','planter'],['stall','awning','handcart']],
  ants:[['seed','stone','drop'],['leaf','ant','fruit'],['ant','beetle','root']],
  garden:[['drop','seed','stone'],['leaf','fruit','flower'],['flower','ant','beetle']],
  picnic:[['seed','fruit','cup'],['leaf','fruit','cup'],['basket','flower','beetle']],
  bench:[['nut','screw','clip'],['toolbox','panel','wrench'],['vise','toolbox','wrench']],
  toys:[['brick','toy','pencil'],['brick','toy','panel'],['toy','train','basket']],
  desk:[['clip','screw','pencil'],['paper','pencil','cup'],['keyboard','panel','basket']],
  moon:[['stone','battery','signal'],['beacon','supply','solar'],['rover','drone','module']],
  mars:[['stone','battery','signal'],['beacon','supply','solar'],['solar','drone','module']],
  ring:[['battery','signal','beacon'],['supply','solar','panel'],['drone','module','shuttle']],
  neon:[['signal','beacon','crate'],['sign','panel','supply'],['drone','sign','tower']],
  alien:[['seed','crystal','drop'],['crystal','flower','leaf'],['crystal','flower','drone']],
  orbit:[['screw','battery','panel'],['panel','supply','solar'],['solar','drone','shuttle']],
};

const wetExtras: Partial<Record<Landscape['id'], readonly [readonly string[], readonly string[]]>> = {
  sahara:[['lily'],['lily']],
  amazon:[['lily','leaf','crate'],['longboat']],
  arctic:[['ice','buoy'],['iceberg','breaker']],
  sail:[['buoy','rope','crate','barrel'],['sail','galleon','wreck']],
  cargo:[['buoy','rope','crate'],['tug','cargo']],
  pirate:[['barrel','rope','chest','crate'],['longboat','sail','galleon','wreck']],
  reef:[['shell','starfish','urchin'],['coral','wreck','kelp']],
  venice:[['buoy','rope','crate'],['longboat']],
  icebreaker:[['ice','buoy'],['iceberg','breaker','cargo']],
  egypt:[['lily','crate'],['longboat']],
  viking:[['barrel','rope','crate'],['longboat']],
};
function covers(p: Piece, x: number, z: number, margin: number) {
  const dx = x - p.x, dz = z - p.z;
  const cos = Math.cos(p.yaw), sin = Math.sin(p.yaw);
  const localX = dx * cos - dz * sin, localZ = dx * sin + dz * cos;
  const halfW = p.w / 2 + margin, halfD = p.d / 2 + margin;
  if (halfW <= 0 || halfD <= 0) return false;
  if (p.shape === 'pole') return (localX / halfW) ** 2 + (localZ / halfD) ** 2 < .8;
  return Math.abs(localX) <= halfW && Math.abs(localZ) <= halfD;
}

function strip(color: number, from: Point, to: Point, width: number, y: number) {
  const dx = to[0] - from[0], dz = to[1] - from[1];
  return piece(color, (from[0] + to[0]) / 2, y, (from[1] + to[1]) / 2, width, .016,
    Math.hypot(dx, dz) + width * .35, 'box', Math.atan2(dx, dz));
}

function sample(trail: readonly Point[], fraction: number) {
  const segments = trail.slice(1).map((end, i) => ({ start: trail[i], end, length: Math.hypot(end[0] - trail[i][0], end[1] - trail[i][1]) }));
  const length = segments.reduce((sum, segment) => sum + segment.length, 0);
  let remaining = fraction * length;
  for (const { start, end, length: segmentLength } of segments) {
    if (remaining <= segmentLength) {
      const t = remaining / segmentLength;
      const dx = (end[0] - start[0]) / segmentLength;
      const dz = (end[1] - start[1]) / segmentLength;
      return { x:start[0] + (end[0] - start[0]) * t, z:start[1] + (end[1] - start[1]) * t, dx, dz };
    }
    remaining -= segmentLength;
  }
  throw new Error('Landscape trail fraction is out of range');
}

export function planWorld(world: Landscape): WorldPlan {
  const {id} = world;
  if (id === 'harbor' || world.layout === 'grid') throw new Error('The harbor has its own generator');
  const layout = layouts[world.layout];
  let state = [...world.id].reduce((hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0, 2166136261);
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const theme = themes[id] ?? fallbackTheme;
  const pick = <T,>(list: readonly T[], i: number) => list[((i % list.length) + list.length) % list.length];
  const scenery: Piece[] = [];
  const greenPlots: Piece[] = [];
  const land: Piece[] = [];
  const water: Piece[] = [];
  const walls: Piece[] = [];
  const waterMap = world.group === 'Wasser' || ['arctic','viking'].includes(world.id);
  const addSurface = (p: Piece, surface: Piece[]) => { scenery.push(p); surface.push(p); };
  const onLand = (x: number, z: number, margin = 0) =>
    (!waterMap || land.some(p => covers(p,x,z,-margin))) && !water.some(p => covers(p,x,z,margin));
  if (layout.groundShape === 'tiles') {
    for (let x = -96; x <= 96; x += 12) for (let z = -96; z <= 96; z += 12) {
      scenery.push(piece((x + z) % 24 === 0 ? world.detail : world.ground, x, .019, z, 12, .016, 12));
    }
  } else if (layout.groundShape === 'planks') {
    for (let z = -104; z <= 104; z += 8) scenery.push(piece(z % 16 ? world.detail : world.ground, 0, .014, z, 212, .018, 7.87));
  } else if (layout.groundShape === 'ring') {
    const diameter = world.layout === 'ring' ? 151 : world.layout === 'oasis' ? 31 : 63;
    const feature = piece(world.layout === 'oasis' ? 0x498b96 : world.detail, world.layout === 'oasis' ? 5 : 0,
      .014, -12, diameter, .055, diameter, world.layout === 'oasis' ? 'pole' : 'ring');
    if (world.layout === 'oasis') addSurface(feature,water);
    else scenery.push(feature);
  }
  const isRiver = world.layout === 'river';
  const trails = world.layout === 'tracks'
    ? [[[-32,19],[0,21],[32,19]], ...layout.trails] as readonly (readonly Point[])[]
    : world.id === 'egypt'
    ? [[[-94,34],[-41,19],[-16,8],[21,3],[87,9]], ...layout.trails.slice(1)] as readonly (readonly Point[])[]
    : layout.trails;
  if (world.id === 'cargo') {
    for (const [x,z,w,d] of [[-43,31,39,28],[39,52,37,25],[35,-17,43,29]]) {
      addSurface(piece(world.detail,x,.04,z,w,.064,d),land);
    }
    addSurface(strip(0x918985,[-25,34],[23,47],5.2,.09),land);
    addSurface(strip(0x918985,[36,39],[35,-2],5.2,.09),land);
  }
  if (world.layout === 'fjord') {
    for (const side of [-1,1]) addSurface(piece(world.detail,0,.026,side * 94,195,.032,19),land);
  }
  for (const [route, trail] of trails.entries()) {
    for (let i = 1; i < trail.length; i++) {
      if (['fleet','reef','channel'].includes(world.layout)) {
        scenery.push({ ...strip(world.layout === 'reef' ? 0x718177 : 0x387590,
          trail[i - 1], trail[i], layout.width, .05), surface:world.layout === 'reef' ? 'soil' : 'water' });
      } else {
        addSurface(strip(world.detail, trail[i - 1], trail[i], layout.width, .05),land);
      }
    }
    if (isRiver && route === 0) {
      for (let i = 1; i < trail.length; i++) addSurface({ ...strip(riverBlue, trail[i - 1], trail[i], layout.width * .6, .075), surface:'water' },water);
    }
    for (let i = 1; i < 14; i++) {
      const {x, z, dx, dz} = sample(trail, i / 14);
      if (layout.groundShape === 'islands') {
        const size = 7 + random() * 13;
        const island = piece(world.detail, x + dx * 2, .062, z + dz * 2, size, .05, size * .77, 'pole', random());
        if (world.layout === 'reef') scenery.push({ ...island, surface:'soil' });
        else addSurface(island,land);
      }
      const track = world.layout === 'tracks';
      if (['quays', 'canals', 'forum', 'neon'].includes(world.layout)) {
        const edge = layout.width / 2 - .25;
        for (const side of [-1, 1]) {
          scenery.push(piece(world.layout === 'neon' ? world.accent : 0xc0ac89,
            x + dz * edge * side, .066, z - dx * edge * side, .17, .02, 3.2, 'box', Math.atan2(dx,dz)));
        }
      }
      if (track || world.group === 'Science-Fiction' || world.layout === 'fleet' || world.layout === 'forum' || (isRiver && route === 0)) {
        scenery.push(piece(world.accent, x, .071, z, track ? 5.8 : 1.75, .022, .27, 'box', Math.atan2(dx,dz)));
        if (track) for (const side of [-1, 1]) {
          scenery.push(piece(accentWhite, x + dz * side * 1.72, .085, z - dx * side * 1.72, .14, .024, 13.5, 'box', Math.atan2(dx,dz)));
        }
      }
    }
  }
  if (world.layout === 'courtyard') {
    scenery.push(piece(0xc7bba0, 0, .035, -21, 54, .03, 49));
    for (const x of [-26,26]) walls.push(piece(world.detail, x, 1.45, -21, 2.8, 2.9, 48));
    for (const x of [-16,16]) walls.push(piece(world.detail, x, 1.45, -45, 22, 2.9, 2.8));
    for (const x of [-16,16]) walls.push(piece(world.detail, x, 1.45, 3, 22, 2.9, 2.8));
  }

  const objects: ObjectPlan[] = [];
  // The layout reasons with shared model names; each world draws its own version of them.
  const look = (name: string, tier: number) => {
    if (world.models[tier - 1] === name) return world.looks[tier - 1];
    const index = world.models.indexOf(name);
    return skins[name] ?? (index >= 0 ? world.looks[index] : name);
  };
  const skins: Record<string, string> = ({
    pirate:{longboat:'dinghy'}, cargo:{tug:'coaster'}, toys:{brick:'block'},
  } as Partial<Record<Landscape['id'], Record<string, string>>>)[id] ?? {};
  const occupied = new Grid<ObjectPlan>(5);
  const alternatives = (tier: number, x: number, z: number) => {
    const wet = !onLand(x,z);
    const primary = world.models[tier - 1];
    const options = [primary, ...(extras[id][tier - 1] ?? [])];
    if (wet) {
      const alternatives = wetExtras[world.id];
      if (!alternatives) throw new Error(`Missing water palette for ${world.name}`);
      const palette = alternatives[tier <= 2 ? 0 : 1];
      return palette.includes(primary) ? [primary, ...palette] : palette;
    }
    const dry = options.filter(name => !waterActors.has(name));
    if (dry.length) return dry;
    const local = world.models.slice(0,tier).reverse().find(name => !waterActors.has(name))
      ?? world.models.find(name => !waterActors.has(name));
    if (!local) throw new Error(`Missing land palette for ${world.name}`);
    return [local];
  };
  let chainTag: { chain?: number; link?: number; fall?: number } = {};
  const add = (x: number, z: number, tier: number, yaw = 0, name?: string, patrol?: Patrol, landmark = false, sway = false, scale = 0) => {
    if (Math.abs(x) > 99 || Math.abs(z) > 99) return false;
    if (!name) {
      const options = alternatives(tier,x,z);
      name = options[(Math.round(Math.abs(x * 13 + z * 17))) % options.length];
    }
    const size = footprintByModel.get(name) ?? tierFootprint[tier - 1];
    const radius = landmark ? 12.35 : scale || size;
    if (name !== 'tower' && walls.some(wall => covers(wall,x,z,radius / mapScale))) return false;
    x *= mapScale;
    z *= mapScale;
    for (const other of occupied.near(x,z,radius + 12.35 + .35)) {
      if (chainTag.chain !== undefined && other.chain === chainTag.chain) continue;
      if ((x - other.x) ** 2 + (z - other.z) ** 2 < (radius + other.radius + .35) ** 2) return false;
    }
    if (patrol) patrol = { ...patrol, x:patrol.x * mapScale, z:patrol.z * mapScale,
      rx:patrol.rx * mapScale, rz:patrol.rz * mapScale, path:patrol.path?.map(v => v * mapScale) };
    const variations = name === 'fish' ? fishColors : world.id === 'toys' ? toyColors : undefined;
    const accent = variations ? variations[Math.abs(Math.round(x * 4 + z)) % variations.length] : world.accent;
    let pieces = model(look(name, tier), accent, world.tint);
    if (sway) {
      const phase = (x * .37 + z * .61) % (Math.PI * 2);
      pieces = pieces.map(p => p.shape === 'blob' ? p : { ...p, motion:{ kind:'sway', phase } });
    }
    const object = { x, z, tier, radius, yaw, name, points:points[tier - 1], patrol, landmark, pieces, ...chainTag };
    objects.push(object);
    occupied.add(object);
    return true;
  };
  const landmark = world.models[5];
  const landmarkSites: Point[] = [[-8,-17],[16,-24],[-17,-27],[0,-35],[-44,23],
    ...trails.flatMap(trail => [.38,.48,.58,.68].map(t => {
      const {x,z} = sample(trail,t);
      return [x,z] as Point;
    }))];
  for (const [x,z] of landmarkSites) {
    const needsWater = waterActors.has(landmark);
    if (onLand(x,z) === needsWater || !add(x,z,6,.24,landmark,undefined,true)) continue;
    if (waterMap && !needsWater) {
      addSurface(piece(world.detail,x,.055,z,23,.04,23, world.id === 'arctic' ? 'pole' : 'box'),land);
    }
    break;
  }
  for (const wall of walls) {
    const longX = wall.w > wall.d;
    const span = Math.max(wall.w,wall.d);
    const crenels = [];
    for (let offset = -span / 2 + 2; offset < span / 2; offset += 4) {
      crenels.push(piece(world.detail,longX ? offset : 0,3.2,longX ? 0 : offset,
        longX ? 1.6 : 2.2,.65,longX ? 2.2 : 1.6));
    }
    objects.push({x:wall.x * mapScale,z:wall.z * mapScale,tier:6,yaw:0,name:'wall',
      radius:Math.hypot(wall.w,wall.d) * mapScale / 2,points:160,
      pieces:[{...wall,x:0,z:0},...crenels]});
  }
  if (['valley','canyon','fjord'].includes(world.layout)) {
    for (const side of [-1,1]) for (let x = -76; x <= 76; x += 38) {
      const z = side * 92;
      const mass = {x:x * mapScale,z:z * mapScale,tier:6,radius:x === 0 ? 15.8 : 8.2,points:x === 0 ? 340 : 115,
        yaw:side * .7,name:'massif',pieces:model('massif',world.layout === 'valley' ? 0xf4fbff : world.accent,world.layout === 'valley' ? 0x8d929b : world.detail)};
      objects.push(mass);
      occupied.add(mass);
    }
  }
  for (const [kind,x,z,yaw] of districts[id]) {
    const isGarden = kind === 'green';
    const platform = piece(isGarden ? (world.id === 'reef' ? 0x40856f : 0x688a52) :
      kind === 'market' ? world.detail : 0x7c8079,x,.082,z,20,.04,18,'box',yaw);
    if (isGarden) platform.surface = 'soil';
    if (waterMap && world.id !== 'reef') addSurface(platform,land);
    else scenery.push(platform);
    if (isGarden) greenPlots.push(platform);
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    if (isGarden && (world.group === 'Science-Fiction' || ['arctic','icebreaker'].includes(world.id))) {
      for (const side of [-1,1]) {
        scenery.push(piece(0x6da9a7,x + cos * side * 9.5,.37,z - sin * side * 9.5,.22,.56,18,'box',yaw));
        scenery.push(piece(0x6da9a7,x + sin * side * 8.6,.37,z + cos * side * 8.6,20,.56,.22,'box',yaw));
      }
    }
    for (let row = -2; row <= 2; row++) {
      for (let col = -3; col <= 3; col++) {
        const dx = col * 2.4, dz = row * 3;
        const px = x + dx * cos + dz * sin, pz = z - dx * sin + dz * cos;
        if (isGarden) add(px,pz,1,yaw,world.id === 'reef' ? 'kelp' : 'crop');
        // Storage yards: goods stacked in straight aisles, one kind per aisle.
        else if (Math.abs(col) < 3) add(px,pz,row % 2 === 0 ? 2 : 1,yaw,row % 2 === 0 ? undefined : pick(theme.cargo ?? theme.litter,row + 2));
      }
    }
  }
  if (world.layout === 'courtyard') {
    for (const x of [-26,26]) for (const z of [-45,3]) add(x,z,5,0,'tower');
    for (const x of [-12,13]) for (const z of [-34,-8]) add(x,z,3,0,'awning');
    for (const x of [-10,10]) for (let z = 10; z < 38; z += 5) add(x,z,2,0,'barrel');
  }
  if (world.layout === 'forum' || world.layout === 'terraces') {
    for (const side of [-1,1]) {
      for (let x = -61; x <= 61; x += 8) add(x, side * 8, 2, 0, 'column');
      for (let x = -58; x <= 58; x += 16) add(x, side * 17, 3, side > 0 ? Math.PI : 0, 'stall');
    }
  }
  if (world.layout === 'quays' || world.layout === 'canals') {
    for (const trail of trails) for (let i = 1; i < 22; i++) {
      const {x,z,dx,dz} = sample(trail,i / 22);
      const distance = layout.width / 2 - 1.4;
      for (const side of [-1,1]) {
        const px = x + dz * distance * side, pz = z - dx * distance * side;
        if (onLand(px,pz)) add(px,pz,i % 4 === 0 ? 2 : 1,Math.atan2(-dz,dx),i % 4 === 0 ? (world.id === 'venice' ? 'barrel' : 'supply') : 'bollard');
      }
    }
  }
  for (let i = 1; i <= 8; i++) add(-i * 1.55, startZ + i * .815, 1, i * .38);
  const actors = trafficByWorld[id];
  const routeSamples = trails.flatMap(trail => Array.from({length:160}, (_, i) => ({ trail, f:i / 159 * .999, ...sample(trail, i / 159 * .999) })));
  /** Moving actors follow a road for a stretch, or amble between a few nearby spots; never in circles. */
  const addPatrol = (x: number, z: number, i: number, options: { name?: string; path?: number[]; wander?: number } = {}) => {
    const wet = !onLand(x,z);
    const eligible = options.name ? [options.name] : actors.filter(name => wet ? !landActors.has(name) : !waterActors.has(name));
    if (!eligible.length) return false;
    const name = eligible[i % eligible.length];
    const animal = animals.has(name);
    const stride = animal || ['walker','woman','roman','roman-woman','robot','ant','beetle','toy','camel-rider'].includes(name);
    const vehicle = ['handcart','carriage','cart','rover','train','chariot','sled'].includes(name);
    const flying = name === 'shuttle' || name === 'drone';
    const clearance = stride ? 1.05 : 2.03;
    const fitsSurface = (path: number[]) => {
      if (!landActors.has(name) && !waterActors.has(name)) return true;
      for (let k = 2; k < path.length; k += 2) for (let f = 0; f <= 1; f += .1) {
        const px = path[k - 2] + (path[k] - path[k - 2]) * f, pz = path[k - 1] + (path[k + 1] - path[k - 1]) * f;
        if (landActors.has(name) ? !onLand(px,pz,clearance) || walls.some(wall => covers(wall,px,pz,clearance)) : onLand(px,pz,-clearance)) return false;
      }
      return true;
    };
    const candidates: number[][] = [];
    if (options.path) candidates.push(options.path);
    if (options.wander || !options.path) {
      const radius = options.wander ?? (stride ? 4 : 7);
      const spots = [x, z];
      for (let k = 0; k < 3; k++) {
        const angle = random() * Math.PI * 2;
        spots.push(x + Math.cos(angle) * radius * (.5 + random() * .5), z + Math.sin(angle) * radius * (.5 + random() * .5));
      }
      if (!options.wander) {
        // Prefer the nearest road: walk along it with a lane offset.
        let best = routeSamples[0], distance = Infinity;
        for (const s of routeSamples) {
          const d = Math.hypot(s.x - x, s.z - z);
          if (d < distance) { distance = d; best = s; }
        }
        if (distance < layout.width / 2 + 8) {
          const length = (stride ? 16 : 30) / Math.max(1, Math.hypot(...best.trail.slice(1).map((p, k) => Math.hypot(p[0] - best.trail[k][0], p[1] - best.trail[k][1]))));
          const lane = (i % 2 ? 1 : -1) * (stride ? layout.width / 2 - .8 : Math.min(1.6, layout.width / 4));
          const road: number[] = [];
          for (let k = 0; k <= 6; k++) {
            const f = Math.min(.999, Math.max(0, best.f - length / 2 + length * k / 6));
            const p = sample(best.trail, f);
            road.push(p.x + p.dz * lane, p.z - p.dx * lane);
          }
          candidates.push(road);
        }
      }
      candidates.push(spots, spots.slice(0, 4));
    }
    const path = candidates.find(fitsSurface);
    if (!path) return false;
    const route: Patrol = { x:path[0], z:path[1], rx:0, rz:0, path, phase:(i % 5) * 1.3, stride,
      speed:animal ? .55 : stride ? 1.35 : vehicle ? 2.4 : flying ? 3.2 : 2.1, pause:animal ? 3.2 : stride ? 1.6 : .8,
      hover:name === 'shuttle' ? 1.1 : name === 'drone' ? .65 : 0 };
    const angle = Math.atan2(-(path[3] - path[1]), path[2] - path[0]);
    return add(path[0], path[1], stride ? 2 : 3, angle, name, route);
  };
  for (const [i, [x,z]] of ([[4,4],[12,8],[17,17],[4,23],[-5,27],[-16,5],[18,-3],[-19,14]] as Point[]).entries()) addPatrol(x,z,i);
  for (const [i,[x,z]] of ([[1,19],[10,23],[-9,9],[15,0],[-16,26],[22,10]] as Point[]).entries()) addPatrol(x,z,i);
  const startModel = world.id === 'neon' ? 'awning' : world.id === 'reef' ? 'coral' : world.models[3];
  for (const [x,z,yaw] of [[-10,23,.4],[11,4,-.2],[16,17,.72]]) {
    if (waterActors.has(startModel) === onLand(x,z)) continue;
    if (add(x,z,4,yaw,startModel)) break;
  }
  // ---------- Quarters: every free block of the map gets an orderly, themed purpose ----------
  const trailPoints = trails.flatMap(trail => Array.from({length:80}, (_, i) => sample(trail, i / 79 * .999)));
  const nearTrail = (x: number, z: number, margin: number) => trailPoints.some(p => Math.hypot(p.x - x, p.z - z) < layout.width / 2 + margin);
  const local = (x: number, z: number, yaw: number, dx: number, dz: number): Point =>
    [x + dx * Math.cos(yaw) + dz * Math.sin(yaw), z - dx * Math.sin(yaw) + dz * Math.cos(yaw)];
  const sciFi = world.group === 'Science-Fiction';
  const tiny = world.group === 'Miniatur';
  const lawn = theme.lawn ?? (sciFi ? 0x2c6f68 : tiny ? 0x5fb34f : 0x5cae4a);
  // A row of collectible fence pieces from one corner to the next.
  const fenceLine = (x0: number, z0: number, x1: number, z1: number, name = theme.fence, gap = -1) => {
    const length = Math.hypot(x1 - x0, z1 - z0), count = Math.max(1, Math.round(length / 1.9));
    const yaw = Math.atan2(-(z1 - z0), x1 - x0);
    for (let i = 0; i < count; i++) {
      if (i === gap) continue;
      const f = (i + .5) / count;
      add(x0 + (x1 - x0) * f, z0 + (z1 - z0) * f, name === 'wall' ? 3 : name === 'hedge' ? 2 : 1, yaw, name);
    }
  };
  const fenceBox = (x: number, z: number, w: number, d: number, yaw: number, name = theme.fence) => {
    const c = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([dx, dz]) => local(x, z, yaw, dx, dz));
    for (let i = 0; i < 4; i++) fenceLine(c[i][0], c[i][1], c[(i + 1) % 4][0], c[(i + 1) % 4][1], name, i === 0 ? Math.round(w / 3.8) : -1);
  };
  // Fence every district so a garden plot or a yard reads as one place.
  if (world.id !== 'reef') for (const [kind,x,z,yaw] of districts[id]) {
    const pad = waterMap && !onLand(x,z);
    if (!pad) fenceBox(x,z,19,17,yaw,kind === 'green' ? theme.fence : sciFi || theme.cargo ? 'fence-metal' : theme.fence);
  }
  // Long connected structures (cable cars, aqueducts, walls, bridges, dominoes) that fall apart together.
  const isFree = (x: number, z: number, radius: number) => {
    if (Math.abs(x) > 92 || Math.abs(z) > 92 || Math.hypot(x, z - startZ) < 16) return false;
    for (const other of occupied.near(x * mapScale, z * mapScale, radius + 12.7))
      if ((x * mapScale - other.x) ** 2 + (z * mapScale - other.z) ** 2 < (radius + other.radius + .35) ** 2) return false;
    return true;
  };
  for (const [number, spec] of (chainKinds[id] ?? []).entries()) {
    const spacing = spec.size * spec.step / mapScale;
    for (let attempt = 0; attempt < 500; attempt++) {
      const yaw = random() * Math.PI, x0 = (random() * 2 - 1) * 80, z0 = (random() * 2 - 1) * 80;
      const dx = Math.cos(yaw), dz = -Math.sin(yaw);
      const at = (i: number): Point => [x0 + dx * spacing * (i - spec.count / 2), z0 + dz * spacing * (i - spec.count / 2)];
      const spans = Array.from({ length: spec.count }, (_, i) => at(i + .5));
      const posts = spec.post ? Array.from({ length: spec.count + 1 }, (_, i) => at(i)) : [];
      if (!spans.every(([x, z]) => isFree(x, z, spec.size * .7)) || !posts.every(([x, z]) => isFree(x, z, spec.postSize!))) continue;
      if (waterMap && id !== 'reef' && !spans.some(([x, z]) => onLand(x, z))) continue;
      let link = 0;
      for (let i = 0; i <= spec.count; i++) {
        if (spec.post) { chainTag = { chain:number, link:link++, fall:spec.fall }; add(...posts[i], 4, yaw, spec.post, undefined, false, false, spec.postSize); }
        if (i < spec.count) { chainTag = { chain:number, link:link++, fall:spec.fall }; add(...spans[i], 5, yaw, spec.span, undefined, false, false, spec.size); }
      }
      chainTag = {};
      break;
    }
  }
  const quarterSites: Point[] = [];
  for (let gx = -84; gx <= 84; gx += 24) for (let gz = -84; gz <= 84; gz += 24) {
    const x = gx + (random() - .5) * 4, z = gz + (random() - .5) * 4;
    if (Math.hypot(x, z - startZ) < 20) continue;
    if (nearTrail(x, z, 9)) continue;
    if (districts[id].some(([, dx, dz]) => Math.hypot(dx - x, dz - z) < 21)) continue;
    if (walls.some(wall => covers(wall, x, z, 11))) continue;
    if ([...occupied.near(x * mapScale, z * mapScale, 18)].some(o => o.tier >= 5 &&
      Math.hypot(o.x - x * mapScale, o.z - z * mapScale) < 9 * mapScale + o.radius)) continue;
    if (waterMap && id !== 'reef' && [...occupied.near(x * mapScale, z * mapScale, 16)].some(o =>
      Math.hypot(o.x - x * mapScale, o.z - z * mapScale) < 13 * mapScale + o.radius)) continue;
    quarterSites.push([x, z]);
  }
  // Shuffle deterministically so the kinds spread over the map.
  for (let i = quarterSites.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [quarterSites[i], quarterSites[j]] = [quarterSites[j], quarterSites[i]];
  }
  const sites = waterMap && id !== 'reef' ? quarterSites.slice(0, 7) : quarterSites;
  let giants = 0;
  for (const [index, [x, z]] of sites.entries()) {
    // Every third quarter is a big set piece; the rest follow the world's mix.
    const kind: QuarterKind = index % 3 === 1 && theme.giants.length ? 'giant' : pick(theme.quarters, index - Math.floor(index / 3));
    const yaw = pick([0, Math.PI / 2, 0, -Math.PI / 2], index) + (random() - .5) * .16;
    if (waterMap && id !== 'reef') addSurface(piece(world.detail, x, .058, z, 26, .04, 26, 'pole', yaw), land);
    if (kind === 'forest') {
      // A dense wood: trees on a loose grid, undergrowth in between, a clearing with a surprise.
      scenery.push({ ...piece(shade(lawn, .82), x, .062, z, 21, .02, 21, 'pole', yaw), surface:'soil' });
      const spots: Point[] = [];
      for (let gx = -9.25; gx <= 9.25; gx += 3.7) for (let gz = -9.25; gz <= 9.25; gz += 3.7) {
        if (Math.hypot(gx, gz) > 10.6 || Math.hypot(gx, gz) < 2.5) continue;
        const [tx, tz] = local(x, z, yaw, gx + (random() - .5) * .8, gz + (random() - .5) * .8);
        const name = pick(theme.trees, Math.round(gx * 3 + gz * 7));
        add(tx, tz, 3, random() * 6.28, name, undefined, false, true, Math.min(1.4, footprintByModel.get(name) ?? 1.05) * (.95 + random() * .3));
        spots.push(local(x, z, yaw, gx + 1.85, gz + 1.85));
      }
      for (const [ux, uz] of spots) add(ux, uz, 1, random() * 6.28, pick(theme.litter, Math.round(ux + uz)));
      add(x, z, 2, yaw, pick(theme.animals ?? theme.litter, index));
    } else if (kind === 'village') {
      // A lane with houses on both sides, front gardens behind fences and lamps along the lane.
      const [lx0, lz0] = local(x, z, yaw, -11, 0), [lx1, lz1] = local(x, z, yaw, 11, 0);
      scenery.push(strip(world.detail, [lx0, lz0], [lx1, lz1], 3.2, .066));
      for (const side of [-1, 1]) for (const along of [-7, 0, 7]) {
        const [hx, hz] = local(x, z, yaw, along, side * 6.2);
        add(hx, hz, 4, yaw + (side < 0 ? 0 : Math.PI) + Math.PI / 2, theme.house);
        const [f0x, f0z] = local(x, z, yaw, along - 2.6, side * 2.6), [f1x, f1z] = local(x, z, yaw, along + 2.6, side * 2.6);
        fenceLine(f0x, f0z, f1x, f1z, theme.fence, 1);
        const [gx, gz] = local(x, z, yaw, along + 1.6, side * 3.6);
        add(gx, gz, 1, yaw, pick(theme.litter, along + side));
        const [lx, lz] = local(x, z, yaw, along + 3.5, side * 2.1);
        add(lx, lz, 1, yaw, sciFi || tiny ? pick(theme.verge, 0) : 'lamppost');
      }
      addPatrol(lx0 + (lx1 - lx0) * .15, lz0 + (lz1 - lz0) * .15, index, { path:[lx0, lz0, lx1, lz1] });
      addPatrol(lx0 + (lx1 - lx0) * .8, lz0 + (lz1 - lz0) * .8, index + 1, { path:[lx1, lz1, lx0, lz0] });
    } else if (kind === 'farm') {
      // Fields in strips with crop rows, a fence round them and a barn at the gate.
      const tints = sciFi ? [0x3c4a5e, 0x485870] : [0x8a6a3c, 0xc4a04a, 0x6f8f3f, 0xa07a46];
      const crops = theme.crops ?? (tiny ? ['seed', 'drop'] : ['crop', 'crop', 'fruit']);
      for (let row = 0; row < 4; row++) {
        const [px, pz] = local(x, z, yaw, -2, (row - 1.5) * 3.8);
        scenery.push(piece(tints[row % tints.length], px, .07, pz, 15, .03, 3.3, 'box', yaw));
        for (let col = -3; col <= 3; col++) {
          const [cx, cz] = local(px, pz, yaw, col * 2.1, 0);
          add(cx, cz, crops[0] === 'solar' ? 2 : 1, yaw, pick(crops, row));
        }
      }
      fenceBox(x - 2, z, 17, 16.5, yaw);
      const [bx, bz] = local(x, z, yaw, 9, -4);
      add(bx, bz, 5, yaw - Math.PI / 2, theme.barn ?? theme.house, undefined, false, false, theme.barn ? 0 : 0);
      const [hx, hz] = local(x, z, yaw, 9, 4);
      if (!sciFi && !tiny) add(hx, hz, 2, yaw, 'haystack');
    } else if (kind === 'pasture') {
      // Fenced meadow with grazing animals that amble between favourite spots.
      scenery.push({ ...piece(lawn, x, .064, z, 18, .02, 18, 'box', yaw), surface:'soil' });
      fenceBox(x, z, 18, 18, yaw);
      for (let i = 0; i < 6; i++) {
        const [ax, az] = local(x, z, yaw, -5 + (i % 3) * 5, i < 3 ? -3.5 : 3.5);
        addPatrol(ax, az, index + i, { name:pick(theme.animals ?? ['sheep'], i), wander:3.2 });
      }
      add(x, z, 2, yaw, theme.trough ?? 'well');
      const [tx, tz] = local(x, z, yaw, 6.5, 6.5);
      add(tx, tz, 3, 0, pick(theme.trees, index), undefined, false, true);
    } else if (kind === 'lake') {
      // A mountain lake: shore of pebbles and firs, a jetty with a rowing boat, benches for the view.
      scenery.push({ ...piece(shade(lawn, .9), x, .06, z, 22, .02, 22, 'pole', yaw), surface:'soil' });
      scenery.push({ ...piece(0x3d8fc0, x, .08, z, 15, .03, 11, 'pole', yaw), surface:'water' });
      scenery.push({ ...piece(0x7fc4e4, x, .095, z, 10, .02, 6.5, 'pole', yaw), surface:'water' });
      for (let i = 0; i < 18; i++) {
        const angle = i / 18 * Math.PI * 2;
        const [sx, sz] = local(x, z, yaw, Math.cos(angle) * 8.6, Math.sin(angle) * 6.6);
        add(sx, sz, 1, angle, i % 3 ? 'stone' : 'reed');
        if (i % 2 === 0) {
          const [tx, tz] = local(x, z, yaw, Math.cos(angle) * 10.3, Math.sin(angle) * 8.6);
          add(tx, tz, 3, random() * 6.28, pick(theme.trees, i), undefined, false, true);
        }
      }
      for (let k = 0; k < 4; k++) {
        const [jx, jz] = local(x, z, yaw, 4 + k * 1.1, 0);
        scenery.push(piece(0x9a6a3a, jx, .2, jz, 1.1, .08, 1.4, 'box', yaw));
      }
      add(...local(x, z, yaw, 2.2, 1.6), 2, yaw, 'barrel');
      for (const side of [-1, 1]) add(...local(x, z, yaw, side * 5.5, 7.4), 2, yaw + Math.PI, 'bench');
    } else if (kind === 'park') {
      // Lawn, pond, benches, flowers and a ring of trees with people strolling.
      scenery.push({ ...piece(lawn, x, .066, z, 22, .03, 22, 'pole'), surface:'soil' });
      scenery.push({ ...piece(sciFi ? 0x4fd6e0 : 0x3d9fc4, x, .085, z, 7, .03, 5.4, 'pole', yaw), surface:'water' });
      for (let i = 0; i < 4; i++) {
        const angle = i * Math.PI / 2 + yaw;
        add(x + Math.cos(angle) * 2.2, z + Math.sin(angle) * 1.6, 1, angle, sciFi ? 'beacon' : 'lily');
        add(x + Math.cos(angle + .4) * 5.2, z + Math.sin(angle + .4) * 5.2, 2, -angle, 'bench');
        add(x + Math.cos(angle - .35) * 5.4, z + Math.sin(angle - .35) * 5.4, 1, 0, 'lamppost');
      }
      for (let i = 0; i < 10; i++) {
        const angle = i * Math.PI * 2 / 10 + yaw;
        add(x + Math.cos(angle) * 8.6, z + Math.sin(angle) * 8.6, 3, angle, pick(theme.trees, i), undefined, false, true);
        add(x + Math.cos(angle + .3) * 7, z + Math.sin(angle + .3) * 7, 1, angle, tiny ? 'seed' : 'bush');
      }
      const ring: number[] = [];
      for (let i = 0; i <= 12; i++) {
        const angle = i * Math.PI * 2 / 12;
        ring.push(x + Math.cos(angle) * 6.6, z + Math.sin(angle) * 6.6);
      }
      addPatrol(ring[0], ring[1], index, { path:ring.slice(0, 14) });
      addPatrol(ring[12], ring[13], index + 1, { path:ring.slice(12) });
    } else if (kind === 'castle') {
      // Curtain walls with a gate, corner towers and a keep in the bailey.
      fenceBox(x, z, 18, 18, yaw, 'wall');
      scenery.push(piece(0xa7a49b, x, .068, z, 18, .03, 18, 'box', yaw));
      for (const [dx, dz] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) {
        const [tx, tz] = local(x, z, yaw, dx, dz);
        add(tx, tz, 5, yaw, 'tower');
      }
      const [kx, kz] = local(x, z, yaw, 0, 2);
      add(kx, kz, 6, yaw, 'keep', undefined, false, false, 4.2);
      for (const dx of [-5, -3, 3, 5]) {
        const [sx, sz] = local(x, z, yaw, dx, -5);
        add(sx, sz, 1, yaw, 'barrel');
      }
      addPatrol(...local(x, z, yaw, -4, -6), index, { wander:3 });
    } else if (kind === 'plaza') {
      // A paved square: fountain in the middle, stalls in two rows, lanterns and shoppers.
      scenery.push(piece(shade(world.detail, 1.15), x, .066, z, 20, .03, 20, 'box', yaw));
      add(x, z, 3, yaw, theme.plazaCenter ?? 'well');
      for (const side of [-1, 1]) for (const along of [-6, -2, 2, 6]) {
        const [sx, sz] = local(x, z, yaw, along, side * 6.5);
        add(sx, sz, 3, yaw + (side < 0 ? 0 : Math.PI), theme.stall ?? 'stall');
        const [cx, cz] = local(x, z, yaw, along, side * 4.4);
        add(cx, cz, 1, yaw, pick(theme.litter, along));
      }
      for (const [dx, dz] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) add(...local(x, z, yaw, dx, dz), 1, 0, 'lamppost');
      addPatrol(...local(x, z, yaw, -7, 0), index, { path:[...local(x, z, yaw, -8, 0), ...local(x, z, yaw, 8, 0)] });
      addPatrol(...local(x, z, yaw, 0, -2), index + 1, { wander:4 });
    } else if (kind === 'yard') {
      // Goods stacked in tidy rows behind a fence, ready for loading.
      scenery.push(piece(0x8d8f8c, x, .066, z, 19, .03, 19, 'box', yaw));
      const cargo = theme.cargo ?? theme.litter;
      for (let row = -2; row <= 2; row++) for (let col = -3; col <= 3; col++) {
        if (row === 0) continue;
        const [cx, cz] = local(x, z, yaw, col * 2.2, row * 3);
        add(cx, cz, row % 2 ? 1 : 2, yaw, pick(cargo, row + 2));
      }
      fenceBox(x, z, 19, 19, yaw, 'fence-metal');
      addPatrol(...local(x, z, yaw, -7, 0), index, { path:[...local(x, z, yaw, -7.5, 0), ...local(x, z, yaw, 7.5, 0)] });
    } else {
      // A big set piece that can only be swallowed late, framed by decoration.
      const pool = theme.giants.length ? theme.giants : [theme.house];
      const giant = pick(pool, Math.floor(random() * pool.length) + giants++ * 0);
      add(x, z, 6, yaw, giant, undefined, false, false, (giant === 'balloon' ? 3.2 : 5) * (.85 + random() * .4));
      // Smaller relatives nearby give the quarter a range of sizes to grow through.
      for (let k = 0; k < 2; k++) {
        const angle = yaw + k * Math.PI + .6, small = pick(pool, index + k + 1);
        add(x + Math.cos(angle) * 8.5, z + Math.sin(angle) * 8.5, k ? 4 : 5, angle, small, undefined, false, false, (small === 'balloon' ? 1.6 : 2.2) + k * .9 * random());
      }
      for (let i = 0; i < 12; i++) {
        const angle = i * Math.PI / 6;
        add(x + Math.cos(angle) * 9, z + Math.sin(angle) * 9, i % 3 ? 1 : 2, angle, i % 3 ? pick(theme.litter, i) : pick(theme.verge, i));
      }
    }
  }
  // Repeated spacing and a shared orientation make each supply group readable as a set.
  const placeSupplies = (x: number, z: number, dx: number, dz: number, tier: number) => {
    const onDryGround = onLand(x,z);
    const items = alternatives(tier,x,z);
    const label = items[Math.abs(Math.round(x + z)) % items.length];
    const yaw = Math.atan2(dx,dz);
    let count = 0;
    for (const [along, across] of [[0,0],[-1.35,0],[1.35,0],[-.68,1.24],[.68,1.24]]) {
      const px = x + dx * along + dz * across, pz = z + dz * along - dx * across;
      if (onLand(px,pz) === onDryGround && add(px,pz,tier,yaw,label)) count++;
    }
    if (count > 2) {
      scenery.push({ ...piece(onDryGround ? world.detail : world.ground,x,.021,z,3.1,.012,3.9,
        onDryGround && world.group !== 'Miniatur' ? 'box' : 'pole',yaw), surface:onDryGround ? undefined : 'soil' });
    }
  };
  for (const [index,[x,z]] of ([[3.4,8.2],[8.5,15.8],[-7,7],[-6,19],[2.3,24],[-10,14],[12,5],[-11,3]] as Point[]).entries()) {
    placeSupplies(x,z,index % 2 ? 1 : 0,index % 2 ? 0 : 1,index % 3 === 0 ? 2 : 1);
  }
  // Roadsides are lined in a steady rhythm, like a street: trees, lamps or fences in rows.
  for (const [route, trail] of trails.entries()) {
    for (let i = 0; i < 34; i++) {
      const {x,z,dx,dz} = sample(trail, (i + .5) / 34);
      const yaw = Math.atan2(-dz, dx);
      for (const side of [-1, 1]) {
        const offset = side * (layout.width / 2 + 1.6);
        const name = pick(theme.verge, i + (side > 0 ? 0 : 1) + route);
        const tier = name === 'fence' || name === 'fence-metal' || name === 'fence-stone' || name === 'lamppost' ? 1 : 2;
        add(x + dz * offset, z - dx * offset, tier, yaw, name, undefined, false, theme.trees.includes(name) || name === 'oak');
      }
      if (i % 5 === 2 && ['forum','alleys','neon','quays','canals','ring'].includes(world.layout)) {
        const setback = waterMap ? layout.width / 2 - 4 : layout.width / 2 + 8;
        for (const rowSide of [-1,1]) {
          const px = x + rowSide * dz * setback, pz = z - rowSide * dx * setback;
          if (onLand(px,pz,4)) {
            const building = world.layout === 'neon' ? 'neon' : world.layout === 'ring' ? 'module' :
              world.layout === 'canals' ? 'palazzo' : 'awning';
            add(px,pz,4,Math.atan2(-dx,-dz) + (rowSide > 0 ? Math.PI : 0),building);
          }
        }
      }
      if (i % 3 === 1) addPatrol(x, z, i + route * 7);
      if (i % 4 === 0) {
        const verge = layout.width * .5 + 5;
        const side = i % 8 === 0 ? 1 : -1;
        placeSupplies(x + dz * verge * side, z - dx * verge * side, dx, dz, i % 8 === 0 ? 2 : 1);
      }
    }
  }
  // Enforce a supply of each tier even if the trails cross or run close to the boundary.
  // Houses and big pieces come from the quarters; only small things are topped up.
  const minimum = [1340, 440, 108, 0, 0, 5];
  if (id === 'alps') for (const rock of objects.filter(object => object.name === 'massif' || object.name === 'peak')) {
    // Marmot families live in little groups at the foot of the mountains.
    const angle = Math.atan2(-rock.z, -rock.x);
    for (let k = 0; k < 5; k++) {
      const a = angle + (k - 2) * .14, reach = rock.radius / mapScale + 1.2 + (k % 2) * 1.1;
      add(rock.x / mapScale + Math.cos(a) * reach, rock.z / mapScale + Math.sin(a) * reach, 1, a, 'marmot');
    }
  }
  const anchors = objects.filter(object => !object.patrol && object.tier >= 2);
  for (let tier = 6; tier >= 1; tier--) {
    let count = objects.filter(object => object.tier === tier).length;
    const gap = [1.05, 1.7, 2.6, 3.4, 4.4, 6][tier - 1];
    for (let attempt = 0; count < minimum[tier - 1] && attempt < 9000; attempt++) {
      // Leftovers are laid out as tidy little rows beside something they belong to
      // (crates along a house wall, pebbles along a tree line), never poured out at random.
      const late = attempt > 6000 || !anchors.length;
      const anchor = anchors[Math.floor(random() * anchors.length)];
      const yaw = late ? Math.round(random() * 4) * Math.PI / 2 : anchor.yaw;
      const side = random() < .5 ? -1 : 1;
      const reach = late ? 0 : anchor.radius / mapScale + gap * .8 + Math.floor(random() * 2) * gap;
      const cx = late ? (random() * 2 - 1) * 92 : anchor.x / mapScale, cz = late ? (random() * 2 - 1) * 92 : anchor.z / mapScale;
      const name = tier === 1 ? pick(theme.litter, attempt) : undefined;
      const length = 3 + Math.floor(random() * 3);
      for (let k = 0; k < length && count < minimum[tier - 1]; k++) {
        const [x, z] = local(cx, cz, yaw, (k - (length - 1) / 2) * gap, side * reach);
        if (Math.hypot(x, z - startZ) > 11 && add(x, z, tier, yaw, name)) count++;
      }
    }
    if (count < minimum[tier - 1]) throw new Error(`Insufficient space in ${world.name} for tier ${tier}`);
  }
  return {
    scenery: scenery.map(p => ({ ...p, x:p.x * mapScale, z:p.z * mapScale, w:p.w * mapScale, d:p.d * mapScale })),
    objects,
    greenPlots,
    isLand: (x,z) => onLand(x / mapScale,z / mapScale),
  };
}




