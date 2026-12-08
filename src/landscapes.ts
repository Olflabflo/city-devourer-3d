const entries = [
  ["harbor", "Hafenviertel", "Erde", "Parks, Straßen und Hochhäuser", 0x333b40, 0xb0a393, 0x8599a7, 0xd9bd65, "grid", "crate bench rover cabin tower tower", "Kleinteile|Bänke, Menschen und kleine Bäume|Autos und große Bäume|Lastwagen und kleine Häuser|Mehrstöckige Häuser|Hochhäuser"],
  ["alps", "Alpental", "Erde", "Hütten zwischen schneebedeckten Gipfeln", 0x395339, 0x697252, 0x91a7b3, 0xd5e4e9, "valley", "stone fir fir cabin ridge peak", "Kiesel|Junge Tannen|Alte Tannen|Almhütten|Felsrücken|Schneegipfel"],
  ["sahara", "Sahara", "Erde", "Dünen rund um eine Oase", 0x9a592b, 0xcc9052, 0xa48271, 0x50ad96, "oasis", "jar palm dune cabin dune dune", "Krüge|Palmen|Sandhügel|Lehmhäuser|Dünen|Dünenkämme"],
  ["amazon", "Amazonas", "Erde", "Ein Fluss schlängelt sich zwischen Pfahlbauten", 0x284936, 0x52704a, 0x527d71, 0xe3ad54, "river", "seed leaf palm stilt banyan banyan", "Samen|Blätter|Palmen|Pfahlbauten|Baumgruppen|Baumriesen"],
  ["arctic", "Arktis", "Erde", "Eisrinnen führen zur Polarstation", 0x346778, 0x8dc2d1, 0x809cae, 0xef813e, "floes", "ice ice iceberg cabin iceberg station", "Eissplitter|Eisblöcke|Kleine Schollen|Polaruhütten|Eisberge|Polarstation"],
  ["volcano", "Vulkaninsel", "Erde", "Basaltfelder und ein leuchtender Krater", 0x363138, 0x59474b, 0x75616c, 0xf16e39, "crater", "stone crystal ridge ridge peak volcano", "Lavasteine|Kristalle|Basaltsäulen|Felsrücken|Nebenkegel|Vulkankegel"],
  ["sail", "Segelflotte", "Wasser", "Boote und Großsegler auf offenem Wasser", 0x315f85, 0x508daf, 0xc2dfed, 0xffd780, "fleet", "buoy crate sail sail sail galleon", "Bojen|Treibgut|Jollen|Segelboote|Großsegler|Flaggschiff"],
  ["cargo", "Containerhafen", "Wasser", "Kaikanten, Ladekräne und Frachter", 0x274853, 0x786f61, 0x718894, 0xe89a40, "quays", "crate buoy cargo crane cargo cargo", "Frachtkisten|Bojen|Container|Ladekräne|Kleine Frachter|Containerfrachter"],
  ["pirate", "Piratenbucht", "Wasser", "Schatzkisten und schwarze Segel in einer Bucht", 0x24615c, 0xa58153, 0x708b84, 0xa74735, "bay", "barrel chest palm sail galleon galleon", "Fässer|Schatztruhen|Palmen|Beiboote|Freibeuter|Piratenschiff"],
  ["reef", "Korallenriff", "Wasser", "Riffbögen um ein untergegangenes Schiff", 0x1f5261, 0x417875, 0x658d91, 0xed826c, "reef", "shell coral coral coral arch wreck", "Muscheln|Korallenstöcke|Korallenfächer|Korallenkolonien|Riffbögen|Schiffswrack"],
  ["venice", "Kanäle von Venedig", "Wasser", "Gondeln zwischen Brücken und Palazzi", 0x28666a, 0xa67955, 0x8c9ca7, 0xc96848, "canals", "buoy jar longboat arch palazzo palazzo", "Bojen|Vasen|Gondeln|Brücken|Häuser|Palazzi"],
  ["icebreaker", "Eisbrecher-Passage", "Wasser", "Eine enge Fahrrinne zwischen Packeis", 0x305c7c, 0xb4d7e2, 0xb1d4e7, 0xe76a44, "channel", "ice barrel buoy iceberg cargo breaker", "Eissplitter|Tonnen|Seezeichen|Packeis|Versorger|Eisbrecher"],
  ["egypt", "Ägypten am Nil", "Geschichte", "Uferwege, Obelisken und Pyramiden", 0x9b693c, 0xc79a60, 0x9a8269, 0x389481, "river", "jar palm obelisk temple obelisk pyramid", "Krüge|Palmen|Kleine Obelisken|Tempel|Große Obelisken|Pyramide"],
  ["rome", "Römisches Forum", "Geschichte", "Eine gepflasterte Achse führt zur Arena", 0x77554a, 0xbe9b70, 0x9f8b7e, 0xb44e34, "forum", "jar column arch temple arch arena", "Amphoren|Säulen|Kleine Bögen|Tempel|Triumphbögen|Arena"],
  ["greece", "Griechische Akropolis", "Geschichte", "Gestaffelte Terrassen mit Säulen und Tempel", 0x958d73, 0xe8dfc4, 0xc5e4eb, 0x47789a, "terraces", "stone jar column statue temple temple", "Steine|Vasen|Säulen|Statuen|Schreine|Tempel"],
  ["castle", "Mittelalterliche Burg", "Geschichte", "Eine Zufahrt führt in den befestigten Wehrhof", 0x465847, 0x8b8370, 0x819084, 0xa34b39, "courtyard", "barrel chest cabin tower tower keep", "Fässer|Truhen|Hütten|Wehrtürme|Torhäuser|Bergfried"],
  ["viking", "Wikingerfjord", "Geschichte", "Langhäuser und Schiffe an steilen Fjordwänden", 0x315e73, 0x668b75, 0xbad3d3, 0xa84b45, "fjord", "barrel shield longboat longhouse longboat longhouse", "Fässer|Schilde|Boote|Langhäuser|Langschiffe|Halle"],
  ["bazaar", "Seidenstraßen-Basar", "Geschichte", "Verwinkelte Gassen zwischen Tuchständen", 0x815b40, 0xbc965d, 0xa0856f, 0xcb5571, "alleys", "jar cloth stall stall arch caravan", "Krüge|Stoffballen|Tische|Marktstände|Markttore|Karawanserei"],
  ["ants", "Ameisenbau", "Miniatur", "Verzweigte Futterpfade rund um einen Nesthügel", 0x594035, 0x8d6545, 0x8a6a55, 0xd8a453, "branches", "seed ant ant leaf root nest", "Samenkörner|Arbeiterinnen|Soldatenameisen|Blätter|Wurzeln|Nesthügel"],
  ["garden", "Regentropfen-Garten", "Miniatur", "Blattinseln mit Käfern und übergroßen Blüten", 0x34513e, 0x60904d, 0x6a9282, 0xe57786, "leaves", "drop seed beetle leaf flower flower", "Tropfen|Samen|Käfer|Blätter|Blüten|Riesenblüte"],
  ["picnic", "Picknickdecke", "Miniatur", "Karos, Krümel und ein geflochtener Korb", 0xc8756d, 0xffdcc2, 0xf0c9a1, 0xd7964b, "checks", "seed fruit cutlery cup fruit basket", "Krümel|Beeren|Besteck|Becher|Obststücke|Picknickkorb"],
  ["bench", "Werkbank", "Miniatur", "Holzmaserung und Zonen für Werkzeug", 0x795d4a, 0xb08861, 0xbca28b, 0x9eaebd, "workbench", "screw nut wrench wrench toolbox vise", "Schrauben|Muttern|Schlüssel|Werkzeuge|Werkzeugkisten|Schraubstock"],
  ["toys", "Spielzeugzimmer", "Miniatur", "Zuggleise und Gassen aus bunten Bausteinen", 0x355675, 0x9b754b, 0x7d8e9d, 0xe76343, "tracks", "brick toy train brick tower brick", "Klötzchen|Spielfiguren|Waggons|Bausteine|Türme|Bausteinburg"],
  ["desk", "Schreibtisch", "Miniatur", "Papierflächen, Kabel und eine Tastatur", 0x725b50, 0xd8d4bc, 0xc6c4b5, 0x7796d0, "paper", "clip screw pencil cup paper keyboard", "Klammern|Radiergummis|Stifte|Becher|Notizblöcke|Tastatur"],
  ["moon", "Mondbasis", "Science-Fiction", "Landespuren zwischen Kratern und Habitaten", 0x454952, 0x737d89, 0x6e7484, 0xe7af64, "craters", "stone beacon rover solar dome station", "Mondgestein|Leuchtbaken|Rover|Solarfelder|Habitate|Mondbasis"],
  ["mars", "Marskolonie", "Science-Fiction", "Ein roter Canyon führt zur Koloniekuppel", 0x803d31, 0xab6247, 0x926451, 0x64c3d3, "canyon", "stone beacon solar module station dome", "Gestein|Baken|Paneele|Labore|Funkstationen|Koloniekuppel"],
  ["ring", "Ringraumstation", "Science-Fiction", "Ringsegmente und Speichen am Stationskern", 0x29354d, 0x505d6b, 0x354054, 0x5ed3ca, "ring", "beacon solar drone module module station", "Baken|Paneele|Drohnen|Andockmodule|Ringsektionen|Stationskern"],
  ["neon", "Neon-Megacity", "Science-Fiction", "Leuchtschneisen mit Reklamen und Hochhäusern", 0x252330, 0x46404f, 0x3e4159, 0x56cfe0, "neon", "beacon sign drone sign tower neon", "Leuchtmodule|Schilder|Drohnen|Reklamen|Türme|Neon-Hochhaus"],
  ["alien", "Alien-Kristallwald", "Science-Fiction", "Lichtungen zwischen facettierten Kristallen", 0x493758, 0x775d83, 0x685679, 0x68c6ae, "groves", "seed crystal crystal flower crystal spires", "Sporen|Splitter|Kristalle|Sporenblüten|Kristallgruppen|Kristalltürme"],
  ["orbit", "Orbitaler Schrottplatz", "Science-Fiction", "Trümmerbahnen um eine Andockschleuse", 0x363f52, 0x5a6572, 0x6b7995, 0xf2b764, "debris", "screw panel solar drone shuttle airlock", "Schrottstücke|Platten|Satelliten|Drohnen|Shuttle-Rümpfe|Schleuse"],
] as const;

// Visual pass WP-08: world-specific models and colours on top of the shared layout vocabulary.
const looks: Partial<Record<string, readonly [ground: number, detail: number, sky: number, accent: number, models: string]>> = {
  harbor:[0x242e42, 0xaba39a, 0x2475ba, 0xc2ff27, 'crate bench rover cabin tower tower'],
  alps:[0x176036, 0x4f9c40, 0x168ccc, 0xf4fbff, 'stone sapling fir chalet ridge peak'],
  sahara:[0xb15319, 0xe69432, 0xc95419, 0x10c9a3, 'jar palm mound adobe dune duneridge'],
  amazon:[0x10462e, 0x368538, 0x097f71, 0xffab19, 'seed leaf palm-amazon stilt grove banyan'],
  arctic:[0x07597f, 0x45b9e2, 0x218ed2, 0xff6420, 'shard iceblock floe polarhut iceberg station'],
  volcano:[0x211928, 0x433443, 0x812b48, 0xff5918, 'lavastone crystal-volcano basalt ridge-volcano side-cone volcano'],
  cargo:[0x14435f, 0x58677b, 0x147baf, 0xff7518, 'crate buoy container crane coaster cargo'],
  pirate:[0x066967, 0xb07434, 0x1389a6, 0xeb3047, 'barrel chest palm-pirate dinghy sloop galleon'],
  reef:[0x073950, 0x116c7a, 0x087688, 0xff4e84, 'shell coral fan colony reef-arch wreck'],
  venice:[0x07595e, 0xa55a30, 0x316cc1, 0xff6938, 'mooring vase gondola bridge house palazzo'],
  egypt:[0xa16a23, 0xd6a23e, 0xe08027, 0x03a98e, 'jar-egypt palm-egypt obelisk-small temple obelisk pyramid'],
  rome:[0x7e3528, 0xc78c4f, 0x934526, 0xf34c28, 'amphora column small-arch temple-rome triumph arena'],
  castle:[0x234a34, 0x696857, 0x46674b, 0xe84e2d, 'barrel chest-castle hut tower-castle gatehouse keep'],
  bazaar:[0x8f5326, 0xd18c3b, 0xa9443a, 0xff3c85, 'jar-bazaar cloth table stall market-gate caravan'],
  ants:[0x432219, 0x865039, 0x823523, 0xfbb018, 'seed-ants ant soldier leaf-ants root nest'],
  garden:[0x123e2b, 0x368c32, 0x12885e, 0xff428f, 'drop acorn beetle leaf-garden flower bloom'],
  toys:[0x26488b, 0xbd7b24, 0x176aba, 0xff4149, 'block toy toy-train brick toy-tower brick-castle'],
  mars:[0x762c21, 0xb74a30, 0xa13023, 0x28e0ff, 'stone-mars beacon solar lab lab mars-dome'],
  ring:[0x121c39, 0x344c78, 0x111f48, 0x2af7dd, 'beacon-space solar-space drone dock ring-section station-core'],
  neon:[0x19122c, 0x362555, 0x342260, 0x41efff, 'lamp sign drone-neon billboard neon-tower skyscraper'],
  alien:[0x2a134b, 0x582f83, 0x5a2487, 0x32f8ba, 'spore shard-alien crystal-alien spore-flower crystal-group spires'],
};

function blend(a: number, b: number, t: number) {
  const c = (shift: number) => Math.round(((a >> shift) & 255) * (1 - t) + ((b >> shift) & 255) * t);
  return (c(16) << 16) | (c(8) << 8) | c(0);
}

const catalog = entries.map(([id, name, group, description, ground, detail, sky, accent, layout, pieces, goals]) => {
  const look = looks[id];
  return {
    id, name, group, description, layout,
    // Map surfaces stay close to the calm preview palette; the models get the brighter WP-08 colours.
    ground: blend(ground, look?.[0] ?? ground, .4), detail: blend(detail, look?.[1] ?? detail, .3),
    sky: blend(sky, look?.[2] ?? sky, .5), accent: look?.[3] ?? accent,
    tint: look?.[1] ?? detail,
    models: pieces.split(' '),
    /** Model names drawn for each tier; the layout keeps reasoning with `models`. */
    looks: (look?.[4] ?? pieces).split(' '),
    goals: goals.split('|'),
  };
});
export type Landscape = (typeof catalog)[number];
const unlisted = new Set<Landscape['id']>([
  'sail', 'icebreaker', 'greece', 'viking', 'picnic', 'bench', 'desk', 'moon', 'orbit',
]);
export const landscapes = catalog.filter(world => !unlisted.has(world.id));
export const harbor = landscapes[0];

export function landscapeById(id: string): Landscape {
  return catalog.find(world => world.id === id) ?? harbor;
}



