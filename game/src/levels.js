// The four hand-built nights of UMBRA: 4 nights, 23 wardens, 26 lanterns, 12 relic bells,
// 3 searchlights, 4 Moon Shards — one fox. Every night adds a new way to be seen. Every level is one moonlit screen the player can read at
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
      { kind: 'patrol', path: [[560, 150], [300, 150], [300, 330]], speed: 64 },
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
    // Night IV — the finale the first three nights were rehearsals for: twin captains with
    // wide gazes cross the vault in opposite rings, two sentries sweep the shard dais, a
    // searchlight hunts the centre, and the eclipse turns every lantern crimson. Eight
    // wardens on one screen; the only safe ground is grass, shadow and timing.
    id: 'eclipse-vault',
    name: 'Night IV — The Eclipse Vault',
    subtitle: 'The moon goes dark. Every warden in the valley comes to watch it die.',
    objective: 'Cross the eclipse vault, take the last shard from the dais, leave by the west gate.',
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
];
