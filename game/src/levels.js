// The eight hand-built nights of UMBRA: 8 nights, 57 wardens of 4 types (patrol, sentry,
// captain, scent-hound), 61 lanterns, 24 relic bells, 6 searchlights, 6 bell towers whose
// tolling masks the fox's feet, 8 Moon Shards — one fox. Every night adds a new way to be
// seen, heard, or smelled: patrolling wardens, a rooftop searchlight, splashing floodwater,
// twin captains under an eclipse, bell-masking windows, hissing slag, scent-hounds that
// ignore grass and shadow, and the Umbral Heart where every lesson is examined at once. Every level is one moonlit screen the player can read at
// a glance — cover, grass, shadow, lantern light, patrol routes, the shard and the exit — so the
// stealth is about timing and light, never about getting lost. Coordinates are world pixels on a
// 1280x720 stage. Walls block movement and sight; grass hides a sneaking fox; shadow pools blunt
// detection; water slows the fox and splashes; lanterns can be blown out for a few breaths.

export const STAGE = { width: 1280, height: 720 };

export const LEVELS = [
  {
    id: 'bamboo-hollow',
    name: 'Night I — Bamboo Hollow',
    subtitle: 'The wardens light the grove. The grove keeps its own dark.',
    objective: 'Steal the Moon Shard from the shrine, then slip out through the torii gate.',
    theme: 'bamboo',
    palette: {
      sky: ['#0a1a24', '#12303a'], ground: '#183b31', groundAlt: '#1b4136', path: '#2a4a3a',
      wall: '#0e2a22', wallTop: '#2e6b4f', accent: '#7fe0b2', water: '#1b4a5e', glow: '#ffd98a',
    },
    start: { x: 96, y: 618 },
    shard: { x: 1148, y: 112 },
    exit: { x: 1176, y: 612, r: 44, label: 'TORII GATE' },
    walls: [
      { x: 292, y: 108, w: 196, h: 38 }, { x: 292, y: 108, w: 38, h: 212 },
      { x: 548, y: 298, w: 238, h: 38 }, { x: 856, y: 132, w: 38, h: 228 },
      { x: 168, y: 462, w: 268, h: 38 }, { x: 690, y: 516, w: 252, h: 38 },
      { x: 1012, y: 424, w: 172, h: 38 }, { x: 548, y: 96, w: 38, h: 128 },
      { x: 1046, y: 60, w: 196, h: 30 },
    ],
    grass: [
      { x: 120, y: 150, w: 150, h: 96 }, { x: 470, y: 420, w: 170, h: 104 },
      { x: 930, y: 250, w: 150, h: 110 }, { x: 240, y: 560, w: 180, h: 92 },
      { x: 1010, y: 520, w: 130, h: 84 }, { x: 620, y: 140, w: 140, h: 84 },
    ],
    shadow: [
      { x: 352, y: 360, r: 92 }, { x: 820, y: 452, r: 104 }, { x: 150, y: 330, r: 80 },
      { x: 1080, y: 330, r: 88 },
    ],
    water: [{ x: 664, y: 196, rx: 128, ry: 58 }],
    lanterns: [
      { x: 520, y: 250 }, { x: 928, y: 408 }, { x: 330, y: 540 },
      { x: 1096, y: 196 }, { x: 700, y: 620 },
    ],
    relics: [{ x: 128, y: 96 }, { x: 664, y: 196 }, { x: 1210, y: 470 }],
    pebbles: 6,
    guards: [
      { kind: 'patrol', path: [[430, 210], [430, 420], [640, 420]], speed: 62 },
      { kind: 'patrol', path: [[980, 300], [980, 520], [800, 620]], speed: 58 },
      { kind: 'patrol', path: [[1060, 250], [760, 250], [760, 110]], speed: 66 },
    ],
    searchlight: null,
    parTime: 95,
  },
  {
    id: 'festival-rooftops',
    name: 'Night II — Festival Rooftops',
    subtitle: 'A thousand paper lanterns, and every one of them is watching.',
    objective: 'Cross the festival roofs, take the shard from the pagoda, vanish east.',
    theme: 'rooftop',
    palette: {
      sky: ['#141033', '#2a1a52'], ground: '#2c2452', groundAlt: '#302859', path: '#3d3170',
      wall: '#1c1740', wallTop: '#57449e', accent: '#ff9ecb', water: '#241a4d', glow: '#ffb36b',
    },
    start: { x: 88, y: 360 },
    shard: { x: 1024, y: 150 },
    exit: { x: 1188, y: 596, r: 44, label: 'ROOF GATE' },
    walls: [
      { x: 210, y: 120, w: 230, h: 40 }, { x: 210, y: 120, w: 40, h: 210 },
      { x: 520, y: 250, w: 40, h: 240 }, { x: 520, y: 450, w: 260, h: 40 },
      { x: 850, y: 300, w: 240, h: 40 }, { x: 850, y: 300, w: 40, h: 220 },
      { x: 300, y: 560, w: 220, h: 40 }, { x: 960, y: 70, w: 250, h: 34 },
      { x: 640, y: 90, w: 190, h: 38 }, { x: 1060, y: 470, w: 150, h: 38 },
    ],
    grass: [
      { x: 120, y: 540, w: 150, h: 100 }, { x: 600, y: 540, w: 160, h: 96 },
      { x: 920, y: 380, w: 140, h: 92 }, { x: 330, y: 300, w: 150, h: 96 },
    ],
    shadow: [
      { x: 430, y: 560, r: 96 }, { x: 760, y: 180, r: 100 }, { x: 140, y: 170, r: 84 },
      { x: 1120, y: 360, r: 90 }, { x: 620, y: 380, r: 76 },
    ],
    water: [],
    lanterns: [
      { x: 330, y: 220 }, { x: 700, y: 330 }, { x: 1010, y: 250 },
      { x: 470, y: 620 }, { x: 900, y: 580 }, { x: 150, y: 450 }, { x: 1140, y: 120 },
    ],
    relics: [{ x: 120, y: 90 }, { x: 650, y: 620 }, { x: 1206, y: 300 }],
    pebbles: 7,
    guards: [
      { kind: 'patrol', path: [[350, 250], [350, 470], [150, 470]], speed: 66 },
      { kind: 'patrol', path: [[700, 180], [700, 420], [940, 420]], speed: 70 },
      { kind: 'sentry', x: 1024, y: 250, facing: Math.PI / 2, sweep: 1.15, speed: 0 },
      { kind: 'patrol', path: [[1120, 520], [900, 640], [640, 640]], speed: 72 },
      { kind: 'patrol', path: [[560, 150], [300, 190], [300, 330]], speed: 64 },
    ],
    searchlight: { x: 640, y: 238, range: 330, angle: 0.34, speed: 0.32 },
    parTime: 115,
  },
  {
    id: 'sunken-temple',
    name: 'Night III — The Sunken Temple',
    subtitle: 'The captain keeps the last shard under his own lantern.',
    objective: 'Wade the drowned halls, take the shard from the altar, leave by the north gate.',
    theme: 'temple',
    palette: {
      sky: ['#081426', '#10283f'], ground: '#17344c', groundAlt: '#1a3a56', path: '#274e6e',
      wall: '#0d2236', wallTop: '#3d6d94', accent: '#ffd166', water: '#14506e', glow: '#ffcf7d',
    },
    start: { x: 640, y: 656 },
    shard: { x: 640, y: 330 },
    exit: { x: 640, y: 66, r: 46, label: 'NORTH GATE' },
    walls: [
      { x: 180, y: 150, w: 300, h: 40 }, { x: 800, y: 150, w: 300, h: 40 },
      { x: 180, y: 150, w: 40, h: 230 }, { x: 1060, y: 150, w: 40, h: 230 },
      { x: 420, y: 300, w: 40, h: 220 }, { x: 820, y: 300, w: 40, h: 220 },
      { x: 180, y: 520, w: 300, h: 40 }, { x: 800, y: 520, w: 300, h: 40 },
      { x: 560, y: 250, w: 160, h: 34 }, { x: 560, y: 430, w: 160, h: 34 },
    ],
    grass: [
      { x: 250, y: 420, w: 140, h: 92 }, { x: 900, y: 420, w: 140, h: 92 },
      { x: 250, y: 220, w: 130, h: 84 }, { x: 910, y: 220, w: 130, h: 84 },
    ],
    shadow: [
      { x: 330, y: 330, r: 96 }, { x: 950, y: 330, r: 96 }, { x: 640, y: 560, r: 92 },
      { x: 150, y: 640, r: 84 }, { x: 1130, y: 640, r: 84 },
    ],
    water: [
      { x: 640, y: 330, rx: 210, ry: 120 }, { x: 320, y: 620, rx: 170, ry: 52 },
      { x: 960, y: 620, rx: 170, ry: 52 },
    ],
    lanterns: [
      { x: 640, y: 210 }, { x: 330, y: 250 }, { x: 950, y: 250 },
      { x: 480, y: 600 }, { x: 800, y: 600 }, { x: 640, y: 470 },
    ],
    relics: [{ x: 110, y: 110 }, { x: 1170, y: 110 }, { x: 640, y: 330 }],
    pebbles: 8,
    guards: [
      { kind: 'captain', path: [[520, 330], [760, 330]], speed: 58 },
      { kind: 'patrol', path: [[300, 260], [300, 470], [520, 470]], speed: 72 },
      { kind: 'patrol', path: [[980, 260], [980, 470], [760, 470]], speed: 72 },
      { kind: 'patrol', path: [[240, 100], [1040, 100]], speed: 78 },
      { kind: 'sentry', x: 470, y: 140, facing: Math.PI / 2, sweep: 1.0, speed: 0 },
      { kind: 'sentry', x: 810, y: 140, facing: Math.PI / 2, sweep: 1.0, speed: 0 },
      { kind: 'patrol', path: [[420, 620], [860, 620]], speed: 76 },
    ],
    searchlight: { x: 640, y: 150, range: 360, angle: 0.3, speed: 0.42 },
    parTime: 130,
  },
  {
    // Night IV — the midpoint ordeal the first three nights were rehearsals for: twin captains with
    // wide gazes cross the vault in opposite rings, two sentries sweep the shard dais, a
    // searchlight hunts the centre, and the eclipse turns every lantern crimson. Eight
    // wardens on one screen; the only safe ground is grass, shadow and timing.
    id: 'eclipse-vault',
    name: 'Night IV — The Eclipse Vault',
    subtitle: 'The moon goes dark. Every warden in the valley comes to watch it die.',
    objective: 'Cross the eclipse vault, take the shard from the dais, leave by the west gate — the deep nights begin.',
    theme: 'temple',
    palette: {
      sky: ['#160a1e', '#2b1030'], ground: '#2a1638', groundAlt: '#2f1a40', path: '#402452',
      wall: '#1a0e28', wallTop: '#7a3b5e', accent: '#ff7a59', water: '#3b1d5e', glow: '#ffb37a',
    },
    start: { x: 1180, y: 648 },
    shard: { x: 640, y: 360 },
    exit: { x: 92, y: 92, r: 46, label: 'WEST GATE' },
    walls: [
      { x: 470, y: 250, w: 240, h: 36 }, { x: 570, y: 434, w: 240, h: 36 },
      { x: 470, y: 250, w: 36, h: 140 }, { x: 774, y: 330, w: 36, h: 140 },
      { x: 150, y: 300, w: 220, h: 38 }, { x: 910, y: 382, w: 220, h: 38 },
      { x: 250, y: 560, w: 260, h: 38 }, { x: 770, y: 122, w: 260, h: 38 },
      { x: 90, y: 150, w: 38, h: 180 }, { x: 1152, y: 390, w: 38, h: 180 },
    ],
    grass: [
      { x: 180, y: 430, w: 160, h: 104 }, { x: 940, y: 180, w: 160, h: 100 },
      { x: 520, y: 560, w: 170, h: 100 }, { x: 330, y: 130, w: 150, h: 96 },
      { x: 1020, y: 540, w: 150, h: 96 },
    ],
    shadow: [
      { x: 640, y: 360, r: 86 }, { x: 300, y: 640, r: 96 }, { x: 980, y: 90, r: 92 },
      { x: 150, y: 240, r: 84 }, { x: 1130, y: 480, r: 88 }, { x: 640, y: 120, r: 80 },
    ],
    water: [
      { x: 640, y: 360, rx: 150, ry: 92 }, { x: 260, y: 470, rx: 130, ry: 48 },
      { x: 1020, y: 250, rx: 130, ry: 48 },
    ],
    lanterns: [
      { x: 640, y: 200 }, { x: 640, y: 520 }, { x: 400, y: 360 }, { x: 880, y: 360 },
      { x: 210, y: 200 }, { x: 1070, y: 520 }, { x: 430, y: 620 }, { x: 850, y: 100 },
    ],
    relics: [{ x: 92, y: 648 }, { x: 1188, y: 92 }, { x: 640, y: 360 }],
    pebbles: 9,
    guards: [
      { kind: 'captain', path: [[520, 360], [760, 360]], speed: 62 },
      { kind: 'captain', path: [[640, 240], [640, 480]], speed: 58 },
      { kind: 'sentry', x: 520, y: 170, facing: Math.PI / 2, sweep: 1.2, speed: 0 },
      { kind: 'sentry', x: 760, y: 550, facing: -Math.PI / 2, sweep: 1.2, speed: 0 },
      { kind: 'patrol', path: [[260, 220], [260, 500], [470, 500]], speed: 76 },
      { kind: 'patrol', path: [[1020, 500], [1020, 220], [810, 220]], speed: 76 },
      { kind: 'patrol', path: [[180, 640], [640, 640]], speed: 82 },
      { kind: 'patrol', path: [[1100, 80], [640, 80]], speed: 82 },
    ],
    searchlight: { x: 640, y: 360, range: 380, angle: 0.3, speed: 0.5 },
    parTime: 150,
  },

  {
    // Night V — bell-masking arrives: two flooded bell towers toll on a visible countdown,
    // and while they toll the fox can run and splash unheard. Water everywhere else betrays.
    id: 'flooded-bell-tower',
    name: 'Night V — The Flooded Bell Tower',
    subtitle: 'When the drowned bells toll, even splashing feet go unheard. Run then.',
    objective: 'Time the bell tolls, wade the flood, take the shard, leave by the east gate.',
    theme: 'flood',
    palette: {
      sky: ['#061e26', '#0d3542'], ground: '#143c3e', groundAlt: '#174244', path: '#20565a',
      wall: '#0a262b', wallTop: '#2f7d84', accent: '#6fe3d4', water: '#166b84', glow: '#ffd98a',
    },
    start: { x: 90, y: 640 },
    shard: { x: 1150, y: 110 },
    exit: { x: 1180, y: 608, r: 44, label: 'EAST GATE' },
    walls: [
      { x: 260, y: 120, w: 240, h: 38 }, { x: 260, y: 120, w: 38, h: 200 },
      { x: 560, y: 260, w: 260, h: 38 }, { x: 880, y: 140, w: 38, h: 220 },
      { x: 180, y: 430, w: 260, h: 38 }, { x: 640, y: 500, w: 260, h: 38 },
      { x: 980, y: 430, w: 200, h: 38 }, { x: 520, y: 80, w: 38, h: 150 },
    ],
    grass: [
      { x: 120, y: 180, w: 150, h: 100 }, { x: 480, y: 380, w: 170, h: 100 },
      { x: 950, y: 250, w: 150, h: 100 }, { x: 300, y: 560, w: 170, h: 90 },
      { x: 1020, y: 540, w: 140, h: 90 },
    ],
    shadow: [
      { x: 400, y: 330, r: 95 }, { x: 820, y: 430, r: 100 }, { x: 150, y: 520, r: 85 },
      { x: 1080, y: 180, r: 90 }, { x: 640, y: 150, r: 80 },
    ],
    water: [
      { x: 640, y: 360, rx: 240, ry: 110 }, { x: 300, y: 630, rx: 150, ry: 46 },
      { x: 980, y: 90, rx: 140, ry: 44 },
    ],
    lanterns: [
      { x: 420, y: 220 }, { x: 760, y: 180 }, { x: 1020, y: 300 }, { x: 340, y: 500 },
      { x: 700, y: 600 }, { x: 1100, y: 500 }, { x: 180, y: 320 }, { x: 880, y: 640 },
    ],
    relics: [{ x: 100, y: 90 }, { x: 640, y: 360 }, { x: 1210, y: 360 }],
    bells: [
      { x: 340, y: 180, period: 14, window: 3.2, phase: 2 },
      { x: 940, y: 540, period: 14, window: 3.2, phase: 9 },
    ],
    pebbles: 9,
    coins: 3,
    guards: [
      { kind: 'captain', path: [[560, 360], [820, 360]], speed: 60 },
      { kind: 'patrol', path: [[430, 210], [430, 400], [650, 400]], speed: 68 },
      { kind: 'patrol', path: [[950, 280], [950, 540], [760, 640]], speed: 70 },
      { kind: 'patrol', path: [[220, 90], [220, 360]], speed: 66 },
      { kind: 'patrol', path: [[620, 170], [840, 170], [840, 430]], speed: 72 },
      { kind: 'sentry', x: 1150, y: 240, facing: -Math.PI / 2, sweep: 1.1, speed: 0 },
      { kind: 'sentry', x: 640, y: 620, facing: -Math.PI / 2, sweep: 1.0, speed: 0 },
    ],
    searchlight: null,
    parTime: 140,
  },
  {
    // Night VI — the ember forge: slag channels hiss like water, a searchlight hunts the
    // yard centre, one bell tolls over the ash drifts, and a captain guards the shard.
    id: 'ember-forge-yards',
    name: 'Night VI — Ember Forge Yards',
    subtitle: 'Slag hisses underfoot. The searchlight never blinks. The bell still helps.',
    objective: 'Cross the forge yards under the searchlight, take the shard, vanish east.',
    theme: 'ember',
    palette: {
      sky: ['#1a0b06', '#331208'], ground: '#3a1c10', groundAlt: '#40200f', path: '#552a16',
      wall: '#241008', wallTop: '#a85a28', accent: '#ffb347', water: '#7a2d12', glow: '#ffc46b',
    },
    start: { x: 90, y: 360 },
    shard: { x: 640, y: 120 },
    exit: { x: 1190, y: 360, r: 44, label: 'FORGE GATE' },
    walls: [
      { x: 240, y: 110, w: 220, h: 38 }, { x: 240, y: 110, w: 38, h: 190 },
      { x: 520, y: 240, w: 240, h: 38 }, { x: 820, y: 110, w: 38, h: 210 },
      { x: 240, y: 470, w: 240, h: 38 }, { x: 520, y: 470, w: 38, h: 160 },
      { x: 820, y: 430, w: 240, h: 38 }, { x: 1020, y: 240, w: 38, h: 190 },
      { x: 560, y: 60, w: 160, h: 30 },
    ],
    grass: [
      { x: 130, y: 520, w: 150, h: 100 }, { x: 430, y: 330, w: 160, h: 100 },
      { x: 900, y: 300, w: 150, h: 95 }, { x: 330, y: 180, w: 140, h: 90 },
      { x: 1020, y: 540, w: 150, h: 95 },
    ],
    shadow: [
      { x: 380, y: 600, r: 95 }, { x: 760, y: 360, r: 95 }, { x: 150, y: 150, r: 85 },
      { x: 1120, y: 150, r: 90 }, { x: 640, y: 560, r: 90 },
    ],
    water: [
      { x: 640, y: 360, rx: 190, ry: 85 }, { x: 320, y: 640, rx: 150, ry: 45 },
      { x: 960, y: 90, rx: 150, ry: 45 },
    ],
    lanterns: [
      { x: 360, y: 220 }, { x: 700, y: 200 }, { x: 980, y: 180 }, { x: 300, y: 400 },
      { x: 640, y: 470 }, { x: 940, y: 520 }, { x: 150, y: 560 }, { x: 1140, y: 560 },
      { x: 500, y: 120 },
    ],
    relics: [{ x: 100, y: 90 }, { x: 640, y: 360 }, { x: 1190, y: 640 }],
    bells: [{ x: 640, y: 640, period: 13, window: 3, phase: 4 }],
    pebbles: 9,
    coins: 3,
    guards: [
      { kind: 'captain', path: [[520, 170], [760, 170]], speed: 62 },
      { kind: 'sentry', x: 640, y: 300, facing: Math.PI / 2, sweep: 1.2, speed: 0 },
      { kind: 'sentry', x: 1120, y: 360, facing: Math.PI, sweep: 1.0, speed: 0 },
      { kind: 'patrol', path: [[360, 200], [360, 420], [160, 420]], speed: 70 },
      { kind: 'patrol', path: [[920, 200], [920, 380], [760, 380]], speed: 72 },
      { kind: 'patrol', path: [[180, 600], [500, 600], [500, 400]], speed: 74 },
      { kind: 'patrol', path: [[900, 90], [1150, 90], [1150, 200]], speed: 76 },
      { kind: 'patrol', path: [[700, 560], [1000, 560], [1000, 640]], speed: 74 },
    ],
    searchlight: { x: 640, y: 360, range: 360, angle: 0.31, speed: 0.46 },
    parTime: 150,
  },
  {
    // Night VII — the frostbound observatory: three sentries sweep in turn, and scent-hounds
    // patrol the drifts. Grass and shadow hide the fox from eyes, never from a nose.
    id: 'frostbound-observatory',
    name: 'Night VII — Frostbound Observatory',
    subtitle: 'Sentries sweep the ice. Hounds smell what grass cannot hide.',
    objective: 'Slip the sentry sweeps and the hounds, take the shard, leave by the west gate.',
    theme: 'frost',
    palette: {
      sky: ['#0a1626', '#16324f'], ground: '#274b63', groundAlt: '#2b526c', path: '#38647f',
      wall: '#142c42', wallTop: '#9fd4e8', accent: '#bfefff', water: '#2e7fa8', glow: '#ffe9b0',
    },
    start: { x: 640, y: 660 },
    shard: { x: 640, y: 110 },
    exit: { x: 100, y: 100, r: 46, label: 'WEST GATE' },
    walls: [
      { x: 200, y: 160, w: 280, h: 38 }, { x: 800, y: 160, w: 280, h: 38 },
      { x: 200, y: 160, w: 38, h: 220 }, { x: 1042, y: 160, w: 38, h: 220 },
      { x: 440, y: 320, w: 38, h: 210 }, { x: 802, y: 320, w: 38, h: 210 },
      { x: 200, y: 520, w: 280, h: 38 }, { x: 800, y: 520, w: 280, h: 38 },
      { x: 560, y: 220, w: 160, h: 34 }, { x: 560, y: 470, w: 160, h: 34 },
    ],
    grass: [
      { x: 260, y: 420, w: 150, h: 95 }, { x: 880, y: 420, w: 150, h: 95 },
      { x: 260, y: 230, w: 140, h: 85 }, { x: 890, y: 230, w: 140, h: 85 },
      { x: 540, y: 580, w: 180, h: 90 },
    ],
    shadow: [
      { x: 340, y: 330, r: 95 }, { x: 940, y: 330, r: 95 }, { x: 640, y: 390, r: 90 },
      { x: 140, y: 640, r: 85 }, { x: 1140, y: 640, r: 85 },
    ],
    water: [
      { x: 640, y: 345, rx: 170, ry: 95 }, { x: 320, y: 620, rx: 150, ry: 45 },
      { x: 960, y: 620, rx: 150, ry: 45 },
    ],
    lanterns: [
      { x: 540, y: 180 }, { x: 330, y: 260 }, { x: 950, y: 260 }, { x: 480, y: 600 },
      { x: 800, y: 600 }, { x: 640, y: 520 }, { x: 150, y: 330 }, { x: 1130, y: 330 },
    ],
    relics: [{ x: 110, y: 640 }, { x: 1170, y: 640 }, { x: 640, y: 345 }],
    bells: [{ x: 640, y: 180, period: 12, window: 2.8, phase: 1 }],
    pebbles: 10,
    coins: 4,
    guards: [
      { kind: 'captain', path: [[520, 345], [760, 345]], speed: 60 },
      { kind: 'sentry', x: 470, y: 130, facing: Math.PI / 2, sweep: 1.15, speed: 0 },
      { kind: 'sentry', x: 810, y: 130, facing: Math.PI / 2, sweep: 1.15, speed: 0 },
      { kind: 'sentry', x: 640, y: 430, facing: -Math.PI / 2, sweep: 1.2, speed: 0 },
      { kind: 'hound', path: [[340, 270], [340, 470]], speed: 88 },
      { kind: 'hound', path: [[940, 470], [940, 270]], speed: 88 },
      { kind: 'patrol', path: [[240, 90], [1040, 90]], speed: 78 },
      { kind: 'patrol', path: [[420, 620], [860, 620]], speed: 76 },
      { kind: 'patrol', path: [[160, 300], [160, 470], [380, 470]], speed: 72 },
    ],
    searchlight: { x: 640, y: 560, range: 340, angle: 0.3, speed: 0.4 },
    parTime: 160,
  },
  {
    // Night VIII — the Umbral Heart: every lesson at once. Twin captains cross the dais,
    // sentries sweep north and south, hounds quarter the drifts, two bells toll in turn,
    // a searchlight hunts the centre, and ten wardens guard the last Moon Shard.
    id: 'umbral-heart',
    name: 'Night VIII — The Umbral Heart',
    subtitle: 'Ten wardens. Two bells. Two hounds. One last shard, at the heart of the dark.',
    objective: 'Take the last Moon Shard from the Umbral Heart and leave by the north-east gate.',
    theme: 'umbra',
    palette: {
      sky: ['#07030f', '#1c0b2e'], ground: '#211136', groundAlt: '#25153d', path: '#33204f',
      wall: '#120826', wallTop: '#8a5cff', accent: '#ffd166', water: '#3a1c6e', glow: '#ffcf7d',
    },
    start: { x: 90, y: 640 },
    shard: { x: 640, y: 330 },
    exit: { x: 1186, y: 112, r: 46, label: 'HEART GATE' },
    walls: [
      { x: 470, y: 210, w: 340, h: 36 }, { x: 470, y: 450, w: 340, h: 36 },
      { x: 470, y: 210, w: 36, h: 150 }, { x: 774, y: 336, w: 36, h: 150 },
      { x: 150, y: 260, w: 220, h: 38 }, { x: 910, y: 260, w: 220, h: 38 },
      { x: 250, y: 540, w: 260, h: 38 }, { x: 770, y: 120, w: 260, h: 38 },
      { x: 90, y: 140, w: 38, h: 180 }, { x: 1152, y: 400, w: 38, h: 180 },
    ],
    grass: [
      { x: 180, y: 430, w: 160, h: 100 }, { x: 940, y: 430, w: 160, h: 100 },
      { x: 520, y: 570, w: 180, h: 95 }, { x: 320, y: 120, w: 150, h: 90 },
      { x: 1010, y: 150, w: 150, h: 90 },
    ],
    shadow: [
      { x: 640, y: 330, r: 95 }, { x: 300, y: 640, r: 95 }, { x: 980, y: 640, r: 90 },
      { x: 160, y: 200, r: 85 }, { x: 1120, y: 300, r: 90 }, { x: 640, y: 110, r: 85 },
    ],
    water: [
      { x: 640, y: 330, rx: 160, ry: 95 }, { x: 260, y: 470, rx: 130, ry: 48 },
      { x: 1020, y: 470, rx: 130, ry: 48 },
    ],
    lanterns: [
      { x: 640, y: 180 }, { x: 640, y: 520 }, { x: 400, y: 270 }, { x: 880, y: 270 },
      { x: 210, y: 200 }, { x: 1070, y: 520 }, { x: 430, y: 620 }, { x: 850, y: 90 },
      { x: 200, y: 560 }, { x: 1080, y: 180 },
    ],
    relics: [{ x: 90, y: 90 }, { x: 1190, y: 650 }, { x: 640, y: 330 }],
    bells: [
      { x: 400, y: 360, period: 11, window: 2.8, phase: 0 },
      { x: 880, y: 360, period: 11, window: 2.8, phase: 5.5 },
    ],
    pebbles: 10,
    coins: 4,
    guards: [
      { kind: 'captain', path: [[520, 330], [760, 330]], speed: 64 },
      { kind: 'captain', path: [[640, 264], [640, 396]], speed: 60 },
      { kind: 'sentry', x: 520, y: 150, facing: Math.PI / 2, sweep: 1.25, speed: 0 },
      { kind: 'sentry', x: 760, y: 510, facing: -Math.PI / 2, sweep: 1.25, speed: 0 },
      { kind: 'hound', path: [[420, 180], [420, 500]], speed: 92 },
      { kind: 'hound', path: [[860, 500], [860, 180]], speed: 92 },
      { kind: 'patrol', path: [[180, 640], [620, 640]], speed: 82 },
      { kind: 'patrol', path: [[1100, 80], [660, 80]], speed: 82 },
      { kind: 'patrol', path: [[1020, 560], [1020, 340], [860, 340]], speed: 78 },
      { kind: 'patrol', path: [[180, 90], [480, 90]], speed: 78 },
    ],
    searchlight: { x: 640, y: 330, range: 390, angle: 0.3, speed: 0.55 },
    parTime: 170,
  },
];

/** Truthful totals, computed from the level data itself — every count the game, title
 *  screen and README quote comes from here, so the numbers can never drift from the game. */
export const TOTALS = {
  nights: LEVELS.length,
  wardens: LEVELS.reduce((n, l) => n + l.guards.length, 0),
  wardenTypes: new Set(LEVELS.flatMap((l) => l.guards.map((g) => g.kind))).size,
  lanterns: LEVELS.reduce((n, l) => n + l.lanterns.length, 0),
  relics: LEVELS.reduce((n, l) => n + l.relics.length, 0),
  searchlights: LEVELS.filter((l) => l.searchlight).length,
  bellTowers: LEVELS.reduce((n, l) => n + (l.bells ? l.bells.length : 0), 0),
  shards: LEVELS.length,
};
