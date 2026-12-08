const entries = [
  ["harbor", "Hafenviertel", "Erde", "Parks, Straßen und Hochhäuser", 0x242e42, 0xaba39a, 0x2475ba, 0xc2ff27, "grid", "crate bench rover cabin tower tower", "Kleinteile|Bänke, Menschen und kleine Bäume|Autos und große Bäume|Lastwagen und kleine Häuser|Mehrstöckige Häuser|Hochhäuser"],
  ["alps", "Alpental", "Erde", "Hütten zwischen schneebedeckten Gipfeln", 0x176036, 0x4f9c40, 0x168ccc, 0xf4fbff, "valley", "stone sapling fir chalet ridge peak", "Kiesel|Junge Tannen|Alte Tannen|Almhütten|Felsrücken|Schneegipfel"],
  ["sahara", "Sahara", "Erde", "Dünen rund um eine Oase", 0xb15319, 0xe69432, 0xc95419, 0x10c9a3, "oasis", "jar palm mound adobe dune duneridge", "Krüge|Palmen|Sandhügel|Lehmhäuser|Dünen|Dünenkämme"],
  ["amazon", "Amazonas", "Erde", "Ein Fluss schlängelt sich zwischen Pfahlbauten", 0x10462e, 0x368538, 0x097f71, 0xffab19, "river", "seed leaf palm-amazon stilt grove banyan", "Samen|Blätter|Palmen|Pfahlbauten|Baumgruppen|Baumriesen"],
  ["arctic", "Arktis", "Erde", "Eisrinnen führen zur Polarstation", 0x07597f, 0x45b9e2, 0x218ed2, 0xff6420, "floes", "shard iceblock floe polarhut iceberg station", "Eissplitter|Eisblöcke|Kleine Schollen|Polaruhütten|Eisberge|Polarstation"],
  ["volcano", "Vulkaninsel", "Erde", "Basaltfelder und ein leuchtender Krater", 0x211928, 0x433443, 0x812b48, 0xff5918, "crater", "lavastone crystal-volcano basalt ridge-volcano side-cone volcano", "Lavasteine|Kristalle|Basaltsäulen|Felsrücken|Nebenkegel|Vulkankegel"],
  ["cargo", "Containerhafen", "Wasser", "Kaikanten, Ladekräne und Frachter", 0x14435f, 0x58677b, 0x147baf, 0xff7518, "quays", "crate buoy container crane coaster cargo", "Frachtkisten|Bojen|Container|Ladekräne|Kleine Frachter|Containerfrachter"],
  ["pirate", "Piratenbucht", "Wasser", "Schatzkisten und schwarze Segel in einer Bucht", 0x066967, 0xb07434, 0x1389a6, 0xeb3047, "bay", "barrel chest palm-pirate dinghy sloop galleon", "Fässer|Schatztruhen|Palmen|Beiboote|Freibeuter|Piratenschiff"],
  ["reef", "Korallenriff", "Wasser", "Riffbögen um ein untergegangenes Schiff", 0x073950, 0x116c7a, 0x087688, 0xff4e84, "reef", "shell coral fan colony reef-arch wreck", "Muscheln|Korallenstöcke|Korallenfächer|Korallenkolonien|Riffbögen|Schiffswrack"],
  ["venice", "Kanäle von Venedig", "Wasser", "Gondeln zwischen Brücken und Palazzi", 0x07595e, 0xa55a30, 0x316cc1, 0xff6938, "canals", "mooring vase gondola bridge house palazzo", "Bojen|Vasen|Gondeln|Brücken|Häuser|Palazzi"],
  ["egypt", "Ägypten am Nil", "Geschichte", "Uferwege, Obelisken und Pyramiden", 0xa16a23, 0xd6a23e, 0xe08027, 0x03a98e, "river", "jar-egypt palm-egypt obelisk-small temple obelisk pyramid", "Krüge|Palmen|Kleine Obelisken|Tempel|Große Obelisken|Pyramide"],
  ["rome", "Römisches Forum", "Geschichte", "Eine gepflasterte Achse führt zur Arena", 0x7e3528, 0xc78c4f, 0x934526, 0xf34c28, "forum", "amphora column small-arch temple-rome triumph arena", "Amphoren|Säulen|Kleine Bögen|Tempel|Triumphbögen|Arena"],
  ["castle", "Mittelalterliche Burg", "Geschichte", "Eine Zufahrt führt in den befestigten Wehrhof", 0x234a34, 0x696857, 0x46674b, 0xe84e2d, "courtyard", "barrel chest-castle hut tower-castle gatehouse keep", "Fässer|Truhen|Hütten|Wehrtürme|Torhäuser|Bergfried"],
  ["bazaar", "Seidenstraßen-Basar", "Geschichte", "Verwinkelte Gassen zwischen Tuchständen", 0x8f5326, 0xd18c3b, 0xa9443a, 0xff3c85, "alleys", "jar-bazaar cloth table stall market-gate caravan", "Krüge|Stoffballen|Tische|Marktstände|Markttore|Karawanserei"],
  ["ants", "Ameisenbau", "Miniatur", "Verzweigte Futterpfade rund um einen Nesthügel", 0x432219, 0x865039, 0x823523, 0xfbb018, "branches", "seed-ants ant soldier leaf-ants root nest", "Samenkörner|Arbeiterinnen|Soldatenameisen|Blätter|Wurzeln|Nesthügel"],
  ["garden", "Regentropfen-Garten", "Miniatur", "Blattinseln mit Käfern und übergroßen Blüten", 0x123e2b, 0x368c32, 0x12885e, 0xff428f, "leaves", "drop acorn beetle leaf-garden flower bloom", "Tropfen|Samen|Käfer|Blätter|Blüten|Riesenblüte"],
  ["toys", "Spielzeugzimmer", "Miniatur", "Zuggleise und Gassen aus bunten Bausteinen", 0x26488b, 0xbd7b24, 0x176aba, 0xff4149, "tracks", "block toy toy-train brick toy-tower brick-castle", "Klötzchen|Spielfiguren|Waggons|Bausteine|Türme|Bausteinburg"],
  ["mars", "Marskolonie", "Science-Fiction", "Ein roter Canyon führt zur Koloniekuppel", 0x762c21, 0xb74a30, 0xa13023, 0x28e0ff, "canyon", "stone-mars beacon solar rover lab mars-dome", "Gestein|Baken|Paneele|Rover|Labore|Koloniekuppel"],
  ["ring", "Ringraumstation", "Science-Fiction", "Ringsegmente und Speichen am Stationskern", 0x121c39, 0x344c78, 0x111f48, 0x2af7dd, "ring", "beacon-space solar-space drone dock ring-section station-core", "Baken|Paneele|Drohnen|Andockmodule|Ringsektionen|Stationskern"],
  ["neon", "Neon-Megacity", "Science-Fiction", "Leuchtschneisen mit Reklamen und Hochhäusern", 0x19122c, 0x362555, 0x342260, 0x41efff, "neon", "lamp sign drone-neon billboard neon-tower skyscraper", "Leuchtmodule|Schilder|Drohnen|Reklamen|Türme|Neon-Hochhaus"],
  ["alien", "Alien-Kristallwald", "Science-Fiction", "Lichtungen zwischen facettierten Kristallen", 0x2a134b, 0x582f83, 0x5a2487, 0x32f8ba, "groves", "spore shard-alien crystal-alien spore-flower crystal-group spires", "Sporen|Splitter|Kristalle|Sporenblüten|Kristallgruppen|Kristalltürme"],
] as const;

export const landscapes = entries.map(([id, name, group, description, ground, detail, sky, accent, layout, pieces, goals]) => ({
  id, name, group, description, ground, detail, sky, accent, layout,
  models: pieces.split(' '),
  goals: goals.split('|'),
}));
export type Landscape = (typeof landscapes)[number];
export const harbor = landscapes[0];

export function landscapeById(id: string): Landscape {
  return landscapes.find(world => world.id === id) ?? harbor;
}

