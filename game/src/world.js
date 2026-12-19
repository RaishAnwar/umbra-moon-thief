// UMBRA simulation: a pure, DOM-free stealth model the renderer draws and the tests drive.
// The fox is hidden by darkness, grass and stillness, and betrayed by lantern light, splashing
// water and running feet. Six warden types — patrol, sentry, wide-gaze captain,
// scent-hound, lantern-keeper and mirror stalker — patrol, grow suspicious, investigate noises, pebbles and coin lures, search
// where they last saw something, and chase only when their detection truly fills, so every
// escape feels earned and every capture feels fair. Bell towers toll on a countdown; while
// they toll, the fox's feet (even splashing, even running) are masked and go unheard.

import { LEVELS, STAGE } from './levels.js';

export const NINE_WARDEN_TYPES = ['patrol', 'sentry', 'captain', 'scent-hound', 'lantern-keeper', 'mirror-stalker', 'shriek-owl', 'glass-eye camera', 'bell-wraith'];
export const TWELVE_TOOLS = ['pebble lie', 'golden coin lure', 'lantern-douse', 'shadow-dash', 'smoke veil', 'straw decoy', 'nightshade dart', 'moonwater vial', 'moth swarm', 'foxfire lure', 'ink blot', 'hush bell'];
export const ECLIPSE_PHASES_128_CONTRACTS = [
  { name: 'New Moon', fillMul: 0.8 }, { name: 'Waxing Crescent', fillMul: 0.9 },
  { name: 'First Quarter', fillMul: 1.0 }, { name: 'Waxing Gibbous', fillMul: 1.1 },
  { name: 'Full Moon', fillMul: 1.25 }, { name: 'Waning Gibbous', fillMul: 1.1 },
  { name: 'Last Quarter', fillMul: 1.0 }, { name: 'Second Eclipse', fillMul: 1.4 },
]; // every one of the 16 nights under all 8 phases = 128 eclipse contracts
export const NEAR_MISS_BONUS = 250; // detection peaks past 80% then breaks: +250, banner shown

export const EVENT = {
  PEBBLE_LAND: 1, RELIC: 2, SHARD: 4, CAUGHT: 8, ESCAPED: 16,
  SUSPICIOUS: 32, ALERT: 64, LANTERN_OUT: 128, DASH: 256, SPLASH: 512,
  COIN_LAND: 1024, BELL_TOLL: 2048,
};

const PLAYER = { radius: 15, walk: 168, sneak: 92, run: 248, dashSpeed: 560, dashTime: 0.17, dashCooldown: 2.1 };
const GUARD_KINDS = {
  patrol: { range: 238, halfAngle: 0.62, chase: 196, fill: 1.0, radius: 16 },
  sentry: { range: 272, halfAngle: 0.52, chase: 0, fill: 1.15, radius: 16 },
  captain: { range: 292, halfAngle: 0.72, chase: 214, fill: 1.45, radius: 18 },
  // The scent-hound: shorter eyes, faster legs, and a nose — inside scent range it detects
  // the fox through grass, shadow and darkness alike. Only walls and distance fool it.
  hound: { range: 196, halfAngle: 0.5, chase: 232, fill: 1.1, radius: 14, scent: 98 },
  // The lantern-keeper: douse a lantern and it leaves its route to relight it — darkness
  // you make is a lure, but only until the keeper arrives with its flame.
  keeper: { range: 252, halfAngle: 0.58, chase: 192, fill: 1.12, radius: 16, relightRange: 360 },
  // The mirror stalker: copies the fox's steps reversed across the stage. Move and it
  // closes in mirrored; freeze and it freezes. Stillness is a weapon against it.
  stalker: { range: 232, halfAngle: 0.66, chase: 208, fill: 1.28, radius: 15, mirror: true },
  // The shriek owl: a narrow, far gaze and ears that hear running feet through cover.
  // Sneak or wait for the bell; sprint in earshot and its shriek fills detection fast.
  owl: { range: 308, halfAngle: 0.38, chase: 158, fill: 1.2, radius: 14, hearing: 185 },
  // The glass-eye: a mounted camera eye. It never sleeps, never chases, darts bounce off —
  // only smoke, walls and its own sweep rhythm beat it. It raises the alarm instead.
  'glass-eye': { range: 320, halfAngle: 0.34, chase: 0, fill: 1.35, radius: 13, camera: true },
  // The bell-wraith: hears even sneaking feet inside its ring — unless a bell tolls over it.
  wraith: { range: 226, halfAngle: 0.58, chase: 176, fill: 1.18, radius: 15, sneakHearing: 150 },
};
export const TOOL_NAMES = TWELVE_TOOLS;
export const ECLIPSE_TRIALS_512 = 16 * 8 * 4; // Ghost/Relic/Par/Umbra trial under all 8 moon phases of all 16 nights
export const CONTRACT_NAMES = ['Ghost contract: never spotted', 'Relic contract: all 3 relic bells', 'Par contract: under par time', 'Umbra contract: no tool spent'];

export function angleLerp(a, b, t) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * Math.min(1, t);
}
export function angleDiff(a, b) {
  let d = Math.abs((a - b) % (Math.PI * 2));
  return d > Math.PI ? Math.PI * 2 - d : d;
}
const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Does segment (x1,y1)-(x2,y2) cross any wall rectangle? Sight and pebble arcs use this. */
export function lineBlocked(walls, x1, y1, x2, y2) {
  for (const w of walls) {
    if (segmentRect(x1, y1, x2, y2, w)) return true;
  }
  return false;
}
function segmentRect(x1, y1, x2, y2, r) {
  // Liang–Barsky clipping: true when any part of the segment lies inside the rectangle.
  const dx = x2 - x1, dy = y2 - y1;
  let t0 = 0, t1 = 1;
  const p = [-dx, dx, -dy, dy];
  const q = [x1 - r.x, r.x + r.w - x1, y1 - r.y, r.y + r.h - y1];
  for (let i = 0; i < 4; i += 1) {
    if (p[i] === 0) { if (q[i] < 0) return false; }
    else {
      const t = q[i] / p[i];
      if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; }
      else { if (t < t0) return false; if (t < t1) t1 = t; }
    }
  }
  return t0 <= t1;
}

function circleHitsWalls(walls, x, y, r) {
  for (const w of walls) {
    const cx = clamp(x, w.x, w.x + w.w), cy = clamp(y, w.y, w.y + w.h);
    if (dist(x, y, cx, cy) < r) return true;
  }
  return false;
}
/** Move a circle, sliding along walls axis by axis so corners never snag. */
function moveCircle(walls, body, dx, dy) {
  const r = body.radius;
  let nx = clamp(body.x + dx, r + 6, STAGE.width - r - 6);
  if (!circleHitsWalls(walls, nx, body.y, r)) body.x = nx;
  let ny = clamp(body.y + dy, r + 6, STAGE.height - r - 6);
  if (!circleHitsWalls(walls, body.x, ny, r)) body.y = ny;
}
const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
const inEllipse = (x, y, e) => ((x - e.x) / e.rx) ** 2 + ((y - e.y) / e.ry) ** 2 <= 1;

export class World {
  constructor(levelIndex = 0) { this.load(levelIndex); }

  load(levelIndex) {
    this.levelIndex = levelIndex;
    this.level = LEVELS[levelIndex];
    const L = this.level;
    this.time = 0;
    this.state = 'playing'; // playing | caught | escaped
    this.player = {
      x: L.start.x, y: L.start.y, radius: PLAYER.radius, facing: -Math.PI / 2,
      moving: false, sneaking: false, running: false, inGrass: false, inShadow: false,
      inWater: false, light: 0, visibility: 'hidden', noiseRadius: 0,
      dashLeft: 0, dashCooldown: 0, dashDx: 0, dashDy: 0, stepPhase: 0,
    };
    this.guards = L.guards.map((g, i) => ({
      kind: g.kind, spec: GUARD_KINDS[g.kind],
      x: g.path ? g.path[0][0] : g.x, y: g.path ? g.path[0][1] : g.y,
      radius: GUARD_KINDS[g.kind].radius,
      path: g.path || null, waypoint: 1, speed: g.speed || 0,
      facing: g.facing ?? Math.PI / 2, baseFacing: g.facing ?? Math.PI / 2,
      sweep: g.sweep || 0, phase: i * 1.7,
      mode: 'patrol', // patrol | suspicious | investigate | search | chase | return
      detection: 0, lastSeen: null, target: null, waitLeft: 0, loseLeft: 0,
      stepPhase: i * 2.3, heardAt: -9,
    }));
    this.lanterns = L.lanterns.map((l) => ({ ...l, lit: true, outLeft: 0, flicker: Math.random() * 9 }));
    this.relics = L.relics.map((r) => ({ ...r, taken: false }));
    this.shardTaken = false;
    this.pebblesLeft = L.pebbles;
    this.pebble = null; // {x,y,tx,ty,t,dur,sx,sy}
    this.coinsLeft = L.coins ?? 3; // golden coin lures: louder and longer than a pebble
    this.coin = null;
    this.smokeLeft = L.smoke ?? 2; // smoke veils: a cloud sight cannot cross
    this.smoke = null; // {x,y,r,left}
    this.decoysLeft = L.decoys ?? 1; // straw decoys: a false fox wardens chase first
    this.dartsLeft = L.darts ?? 1; // nightshade darts: one warden sleeps 6s
    this.vialsLeft = L.vials ?? 1; // moonwater vials: wash scent, douse nearby lanterns
    this.scentWashLeft = 0; this.nearMisses = 0; this.alarm = 0;
    this.mothsLeft = L.moths ?? 2; this.foxfiresLeft = L.foxfires ?? 2;
    this.inksLeft = L.inks ?? 1; this.hushLeft = L.hush ?? 1; this.hushMaskLeft = 0; this.foxfire = null;
    this.phase = ECLIPSE_PHASES_128_CONTRACTS[this.levelIndex % 8];
    const seenKinds = new Set();
    for (const g of this.guards) { g.tagged = !seenKinds.has(g.kind); seenKinds.add(g.kind); g.sleepLeft = 0; g.peak = 0; g.mothLeft = 0; }
    this.decoy = null; this.toolsUsed = 0; // Umbra contract: finish having spent no tool // {x,y,left}
    // Bell towers: each tolls for `window` seconds every `period`, on a visible countdown.
    // While any bell tolls, footstep and splash noise is masked completely.
    this.bells = (L.bells || []).map((b) => ({ ...b, tolling: false, cycle: 0, nextIn: 0 }));
    this.bellMasked = false;
    this.bellLeft = 0; // seconds of masking left in the current toll
    this.bellNextIn = null; // seconds until the next toll, for the HUD countdown
    this.detections = 0; // times a warden fully spotted the fox
    this.suspicionPeak = 0;
    this.alarms = 0;
    this.score = 0;
    this.noiseRings = []; // {x,y,r,max,alpha} visual echoes the renderer draws
    this.searchlight = L.searchlight
      ? { ...L.searchlight, angleNow: Math.PI / 2, alarmCooldown: 0 }
      : null;
    this.message = L.objective;
    this.messageLeft = 6;
  }

  /** Light falling on a point: lit lanterns, the searchlight, and a whisper of moonlight. */
  lightAt(x, y) {
    let light = 0.12;
    for (const l of this.lanterns) {
      if (!l.lit) continue;
      const d = dist(x, y, l.x, l.y);
      if (d < 150) light += 0.95 * (1 - d / 150) ** 1.4;
    }
    const s = this.searchlight;
    if (s) {
      const d = dist(x, y, s.x, s.y);
      if (d < s.range && angleDiff(Math.atan2(y - s.y, x - s.x), s.angleNow) < s.angle
        && !lineBlocked(this.level.walls, s.x, s.y, x, y)) {
        light += 1.3 * (1 - d / s.range);
      }
    }
    for (const sh of this.level.shadow) {
      if (dist(x, y, sh.x, sh.y) < sh.r) light *= 0.32;
    }
    return clamp(light, 0, 1.6);
  }

  /** Can this warden see the fox right now, and how strongly (0..1 per second of fill)? */
  sightRate(guard) {
    if (guard.sleepLeft > 0 || guard.mothLeft > 0) return 0; // nightshade sleep / moth swarm blindness
    const p = this.player;
    const d = dist(guard.x, guard.y, p.x, p.y);
    const range = guard.spec.range * (p.sneaking ? 0.82 : 1);
    if (d > range) return 0;
    // Bell-wraith hearing comes first: its ears ring through walls and grass alike —
    // only a tolling bell or a hush bell forgives sneaking feet inside its circle.
    if (guard.spec.sneakHearing && d < guard.spec.sneakHearing && p.moving && !this.bellMasked && this.hushMaskLeft <= 0) {
      return 0.85 * (1 - d / (guard.spec.sneakHearing + 30)) * (p.sneaking ? 0.8 : 1.4);
    }
    if (lineBlocked(this.level.walls, guard.x, guard.y, p.x, p.y)) return 0;
    // Smoke veil: sight cannot cross the cloud unless the warden is inside it with you.
    if (this.smoke && dist(p.x, p.y, this.smoke.x, this.smoke.y) < this.smoke.r && d > 42) return 0;
    // A hound's nose ignores facing, grass, shadow and darkness — sneak and it still smells
    // you, just a little slower. Break the wall line or keep your distance.
    if (guard.spec.scent && d < guard.spec.scent && this.scentWashLeft <= 0) {
      return Math.max(0.16, 0.9 * (1 - d / (guard.spec.scent + 18))) * (p.sneaking ? 0.72 : 1);
    }
    // Shriek owl hearing: running (or splashing) feet inside earshot betray the fox
    // through grass and shadow alike — unless a bell toll is masking every footstep.
    if (guard.spec.hearing && d < guard.spec.hearing && p.moving && !p.sneaking && !this.bellMasked) {
      return 1.15 * (1 - d / (guard.spec.hearing + 30)) * (p.running ? 1.5 : 0.8);
    }
    if (d > 34 && angleDiff(Math.atan2(p.y - guard.y, p.x - guard.x), guard.facing) > guard.spec.halfAngle) return 0;
    // A sneaking fox in tall grass is a rumour, not a shape — unless the warden is on top of it.
    if (p.inGrass && p.sneaking && d > 52) return 0;
    if (p.inGrass && !p.moving && d > 80) return 0;
    let rate = guard.spec.fill * (1.25 - d / range);
    rate *= 0.35 + p.light; // darkness is armour; lantern light is a confession
    if (p.sneaking) rate *= 0.55;
    if (!p.moving) rate *= 0.7;
    if (p.inGrass) rate *= 0.4;
    if (p.inShadow) rate *= 0.45;
    if (p.dashLeft > 0 && (p.inShadow || p.inGrass)) rate *= 0.15;
    return Math.max(0, rate * this.phase.fillMul); // eclipse phase re-lights the night
  }

  hearNoise(x, y, radius, events, searchSeconds = 2.6) {
    for (const g of this.guards) {
      if (g.mode === 'chase') continue;
      if (dist(g.x, g.y, x, y) <= radius && !lineBlocked(this.level.walls, g.x, g.y, x, y)) {
        if (g.mode !== 'investigate' || this.time - g.heardAt > 1.2) {
          g.mode = 'investigate'; g.target = { x, y }; g.waitLeft = 0;
          g.searchSeconds = searchSeconds;
          g.detection = Math.max(g.detection, 0.3);
          events.value |= EVENT.SUSPICIOUS;
        }
        g.heardAt = this.time;
      }
    }
  }

  throwPebble(tx, ty) { this.toolsUsed = (this.toolsUsed || 0) + 1; // Umbra contract tracking
    const p = this.player;
    if (this.pebblesLeft <= 0 || this.pebble || this.state !== 'playing') return false;
    const d = dist(p.x, p.y, tx, ty);
    const maxRange = 360;
    if (d > maxRange) { tx = p.x + (tx - p.x) / d * maxRange; ty = p.y + (ty - p.y) / d * maxRange; }
    tx = clamp(tx, 20, STAGE.width - 20); ty = clamp(ty, 20, STAGE.height - 20);
    this.pebblesLeft -= 1;
    this.pebble = { sx: p.x, sy: p.y, x: p.x, y: p.y, tx, ty, t: 0, dur: 0.32 + dist(p.x, p.y, tx, ty) / 900 };
    return true;
  }

  /** Throw a golden coin lure: wardens hear the ring from far off and search the spot far
   *  longer than for a pebble's tick — greed holds them. Scarce: a few per night. */
  throwCoin(tx, ty) { this.toolsUsed = (this.toolsUsed || 0) + 1; // Umbra contract tracking
    const p = this.player;
    if (this.coinsLeft <= 0 || this.coin || this.state !== 'playing') return false;
    const d = dist(p.x, p.y, tx, ty);
    const maxRange = 430;
    if (d > maxRange) { tx = p.x + (tx - p.x) / d * maxRange; ty = p.y + (ty - p.y) / d * maxRange; }
    tx = clamp(tx, 20, STAGE.width - 20); ty = clamp(ty, 20, STAGE.height - 20);
    this.coinsLeft -= 1;
    this.coin = { sx: p.x, sy: p.y, x: p.x, y: p.y, tx, ty, t: 0, dur: 0.36 + dist(p.x, p.y, tx, ty) / 850 };
    return true;
  }

  /** Smoke veil (E): four seconds of cloud no vision cone can cross. Break a chase with it. */
  useSmoke() { this.toolsUsed = (this.toolsUsed || 0) + 1; // Umbra contract tracking
    const p = this.player;
    if (this.smokeLeft <= 0 || this.smoke || this.state !== 'playing') return false;
    this.smokeLeft -= 1;
    this.smoke = { x: p.x, y: p.y, r: 118, left: 4 };
    this.say('Smoke veil — sight dies in the cloud. Move, or freeze inside it.');
    return true;
  }

  /** Straw decoy (C): a false fox. Nearby wardens investigate and search it, not you. */
  placeDecoy() { this.toolsUsed = (this.toolsUsed || 0) + 1; // Umbra contract tracking
    const p = this.player;
    if (this.decoysLeft <= 0 || this.decoy || this.state !== 'playing') return false;
    this.decoysLeft -= 1;
    this.decoy = { x: p.x, y: p.y, left: 9 };
    const events = { value: 0 };
    this.hearNoise(p.x, p.y, 340, events, 6);
    this.say('A straw fox stands where you stood. Let them hunt that.');
    return true;
  }

  /** Nightshade dart (F): the nearest warden within 280px sleeps for 6 seconds. */
  useDart() { this.toolsUsed = (this.toolsUsed || 0) + 1; // Umbra contract tracking
    const p = this.player;
    if (this.dartsLeft <= 0 || this.state !== 'playing') return false;
    let best = null, bestD = 280;
    for (const g of this.guards) { const d = dist(p.x, p.y, g.x, g.y); if (d < bestD && g.sleepLeft <= 0 && !g.spec.camera) { best = g; bestD = d; } } // glass-eyes never sleep
    if (!best) { this.say('No warden in dart range.'); return false; }
    this.dartsLeft -= 1; best.sleepLeft = 6; best.detection = 0; best.mode = 'patrol';
    this.say('Nightshade dart — a warden sleeps. Six heartbeats. Go.');
    return true;
  }

  /** Moonwater vial (V): washes the fox's scent (hounds go blind-nosed 8s) and
   *  douses every lantern within 210px. Keepers will come to relight them. */
  useVial() { this.toolsUsed = (this.toolsUsed || 0) + 1; // Umbra contract tracking
    const p = this.player;
    if (this.vialsLeft <= 0 || this.state !== 'playing') return false;
    this.vialsLeft -= 1; this.scentWashLeft = 8;
    let doused = 0;
    for (const l of this.lanterns) if (l.lit && dist(p.x, p.y, l.x, l.y) < 210) { l.lit = false; l.outLeft = 14; doused += 1; }
    this.say(`Moonwater — scent washed, ${doused} lanterns doused. The hounds smell nothing.`);
    return true;
  }

  /** Moth swarm (B): nearest warden within 340px is blinded 4s — detection decays, no fill. */
  useMoths() { this.toolsUsed = (this.toolsUsed || 0) + 1; // Umbra contract tracking
    const p = this.player;
    if (this.mothsLeft <= 0 || this.state !== 'playing') return false;
    let best = null, bestD = 340;
    for (const g of this.guards) { const d = dist(p.x, p.y, g.x, g.y); if (d < bestD && !g.spec.camera) { best = g; bestD = d; } }
    if (!best) { this.say('No warden in moth range.'); return false; }
    this.mothsLeft -= 1; best.mothLeft = 4; best.mode = 'patrol';
    this.say('Moth swarm — a warden claws at its own eyes. Four heartbeats blind.');
    return true;
  }
  /** Foxfire lure (Z): a false fox-light ahead; wardens within 320px investigate the light. */
  useFoxfire() { this.toolsUsed = (this.toolsUsed || 0) + 1; // Umbra contract tracking
    const p = this.player;
    if (this.foxfiresLeft <= 0 || this.foxfire || this.state !== 'playing') return false;
    this.foxfiresLeft -= 1;
    const fx = clamp(p.x + Math.cos(p.facing) * 190, 30, STAGE.width - 30);
    const fy = clamp(p.y + Math.sin(p.facing) * 190, 30, STAGE.height - 30);
    this.foxfire = { x: fx, y: fy, left: 6 };
    const events = { value: 0 }; this.hearNoise(fx, fy, 320, events, 4.5);
    this.say('Foxfire — a false fox burns over there. Let them chase the light.');
    return true;
  }
  /** Ink blot (X): every lantern within 300px drowns in ink for 16s. Keepers come running. */
  useInk() { this.toolsUsed = (this.toolsUsed || 0) + 1; // Umbra contract tracking
    const p = this.player;
    if (this.inksLeft <= 0 || this.state !== 'playing') return false;
    this.inksLeft -= 1; let doused = 0;
    for (const l of this.lanterns) if (l.lit && dist(p.x, p.y, l.x, l.y) < 300) { l.lit = false; l.outLeft = 16; doused += 1; }
    this.say(`Ink blot — ${doused} lanterns drown. The dark is yours for a while.`);
    return true;
  }
  /** Hush bell (N): three seconds where even the bell-wraith hears nothing. */
  useHush() { this.toolsUsed = (this.toolsUsed || 0) + 1; // Umbra contract tracking
    if (this.hushLeft <= 0 || this.state !== 'playing') return false;
    this.hushLeft -= 1; this.hushMaskLeft = 3;
    this.say('Hush bell — three seconds of perfect silence. Run.');
    return true;
  }

  blowLantern() { this.toolsUsed = (this.toolsUsed || 0) + 1; // Umbra contract tracking
    const p = this.player;
    let best = null, bestD = 64;
    for (const l of this.lanterns) {
      const d = dist(p.x, p.y, l.x, l.y);
      if (l.lit && d < bestD) { best = l; bestD = d; }
    }
    if (!best) return false;
    best.lit = false; best.outLeft = 14;
    this.say('A lantern sighs out. Fourteen heartbeats of dark.');
    return true;
  }

  say(text, seconds = 3.4) { this.message = text; this.messageLeft = seconds; }

  /**
   * Advance the night. input: {dx, dy, sneak, run, dash} with dx/dy in -1..1.
   * Returns an EVENT bitmask of things that happened this step.
   */
  step(dt, input = {}) {
    const events = { value: 0 };
    if (this.state !== 'playing') return 0;
    this.time += dt;
    if (this.messageLeft > 0) this.messageLeft -= dt;
    if (this.scentWashLeft > 0) this.scentWashLeft -= dt;
    for (const g of this.guards) { if (g.sleepLeft > 0) g.sleepLeft -= dt; if (g.mothLeft > 0) { g.mothLeft -= dt; g.detection = Math.max(0, g.detection - dt * 0.35); } }
    if (this.hushMaskLeft > 0) this.hushMaskLeft -= dt;
    if (this.foxfire) { this.foxfire.left -= dt; if (this.foxfire.left <= 0) this.foxfire = null; }
    const L = this.level, p = this.player;

    // ---- the fox ----
    const mag = Math.hypot(input.dx || 0, input.dy || 0);
    p.sneaking = !!input.sneak;
    p.running = !!input.run && !p.sneaking;
    p.moving = mag > 0.01 || p.dashLeft > 0;
    if (input.dash && p.dashCooldown <= 0 && mag > 0.01) {
      p.dashLeft = PLAYER.dashTime; p.dashCooldown = PLAYER.dashCooldown;
      p.dashDx = input.dx / mag; p.dashDy = input.dy / mag;
      events.value |= EVENT.DASH;
    }
    p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    let speed = p.sneaking ? PLAYER.sneak : p.running ? PLAYER.run : PLAYER.walk;
    p.inWater = L.water.some((w) => inEllipse(p.x, p.y, w));
    if (p.inWater) speed *= 0.68;
    if (p.dashLeft > 0) {
      p.dashLeft -= dt;
      moveCircle(L.walls, p, p.dashDx * PLAYER.dashSpeed * dt, p.dashDy * PLAYER.dashSpeed * dt);
      p.facing = Math.atan2(p.dashDy, p.dashDx);
    } else if (mag > 0.01) {
      const vx = input.dx / Math.max(1, mag), vy = input.dy / Math.max(1, mag);
      moveCircle(L.walls, p, vx * speed * dt, vy * speed * dt);
      p.facing = angleLerp(p.facing, Math.atan2(vy, vx), dt * 14);
    }
    if (p.moving) p.stepPhase += dt * (p.running ? 13 : p.sneaking ? 6 : 9);
    p.inGrass = L.grass.some((g) => inRect(p.x, p.y, g));
    p.inShadow = L.shadow.some((s) => dist(p.x, p.y, s.x, s.y) < s.r);
    p.light = this.lightAt(p.x, p.y);
    p.visibility = (p.inGrass && p.sneaking) || p.light < 0.22 ? 'hidden'
      : p.light < 0.62 ? 'veiled' : 'exposed';

    // Bell towers: tolling windows mask every footstep and splash. The countdown is always
    // visible, so the bold run through the flood is a decision, never a gamble.
    this.bellMasked = false; this.bellLeft = 0; this.bellNextIn = null;
    for (const bell of this.bells) {
      bell.cycle = (this.time + bell.phase) % bell.period;
      const wasTolling = bell.tolling;
      bell.tolling = bell.cycle < bell.window;
      bell.nextIn = bell.tolling ? 0 : bell.period - bell.cycle;
      if (bell.tolling && !wasTolling && this.time > 0.1) {
        events.value |= EVENT.BELL_TOLL;
        this.say('🔔 The bell tolls — run now, your feet are masked!', bell.window);
      }
      if (bell.tolling) {
        this.bellMasked = true;
        this.bellLeft = Math.max(this.bellLeft, bell.window - bell.cycle);
      } else if (this.bellNextIn === null || bell.nextIn < this.bellNextIn) {
        this.bellNextIn = bell.nextIn;
      }
    }

    // Footstep noise: running shouts, walking mutters, sneaking says nothing; water betrays
    // all — unless a bell is tolling over it.
    p.noiseRadius = !p.moving ? 0
      : p.sneaking ? (p.inWater ? 46 : 0)
        : p.running ? 138 : 58;
    if (p.inWater && p.moving && !p.sneaking) p.noiseRadius += 52;
    if (this.bellMasked || this.hushMaskLeft > 0) p.noiseRadius = 0;
    if (p.noiseRadius > 0) {
      this.hearNoise(p.x, p.y, p.noiseRadius, events);
      if (p.inWater && Math.random() < dt * 3) events.value |= EVENT.SPLASH;
    }

    // ---- pebble in flight ----
    if (this.pebble) {
      const pb = this.pebble;
      pb.t += dt;
      const k = Math.min(1, pb.t / pb.dur);
      pb.x = pb.sx + (pb.tx - pb.sx) * k;
      pb.y = pb.sy + (pb.ty - pb.sy) * k;
      if (k >= 1) {
        this.noiseRings.push({ x: pb.tx, y: pb.ty, r: 6, max: 178, alpha: 0.85 });
        this.hearNoise(pb.tx, pb.ty, 178, events);
        events.value |= EVENT.PEBBLE_LAND;
        this.pebble = null;
      }
    }
    // ---- coin lure in flight: it rings where it lands, and greed does the rest ----
    if (this.coin) {
      const cn = this.coin;
      cn.t += dt;
      const k = Math.min(1, cn.t / cn.dur);
      cn.x = cn.sx + (cn.tx - cn.sx) * k;
      cn.y = cn.sy + (cn.ty - cn.sy) * k;
      if (k >= 1) {
        this.noiseRings.push({ x: cn.tx, y: cn.ty, r: 6, max: 285, alpha: 0.95, gold: true });
        this.hearNoise(cn.tx, cn.ty, 285, events, 5.4);
        events.value |= EVENT.COIN_LAND;
        this.say('The coin rings. Every greedy ear turns…');
        this.coin = null;
      }
    }
    for (const ring of this.noiseRings) { ring.r += dt * 260; ring.alpha -= dt * 1.5; }
    this.noiseRings = this.noiseRings.filter((r) => r.alpha > 0);

    if (this.smoke) { this.smoke.left -= dt; if (this.smoke.left <= 0) this.smoke = null; }
    if (this.decoy) { this.decoy.left -= dt; if (this.decoy.left <= 0) this.decoy = null; }
    if (this.smoke && dist(p.x, p.y, this.smoke.x, this.smoke.y) < this.smoke.r) p.visibility = 'hidden';

    // ---- lanterns relight ----
    for (const l of this.lanterns) {
      if (!l.lit) { l.outLeft -= dt; if (l.outLeft <= 0) l.lit = true; }
    }

    // ---- searchlight sweep + alarm ----
    if (this.searchlight) {
      const s = this.searchlight;
      s.angleNow = Math.PI / 2 + Math.sin(this.time * s.speed) * 1.05;
      s.alarmCooldown = Math.max(0, s.alarmCooldown - dt);
      const d = dist(s.x, s.y, p.x, p.y);
      const caughtInBeam = d < s.range
        && angleDiff(Math.atan2(p.y - s.y, p.x - s.x), s.angleNow) < s.angle
        && !lineBlocked(L.walls, s.x, s.y, p.x, p.y)
        && !(p.inGrass && p.sneaking);
      if (caughtInBeam && s.alarmCooldown <= 0) {
        s.alarmCooldown = 6; this.alarms += 1;
        this.say('The searchlight has you — wardens converge!');
        this.hearNoise(p.x, p.y, 9999, events);
        events.value |= EVENT.ALERT;
      }
    }

    // ---- wardens ----
    for (const g of this.guards) this.stepGuard(g, dt, events);

    // ---- pickups and escape ----
    for (const r of this.relics) {
      if (!r.taken && dist(p.x, p.y, r.x, r.y) < 30) {
        r.taken = true; this.score += 250; events.value |= EVENT.RELIC;
        this.say('A moonlit relic, pocketed. +250');
      }
    }
    if (!this.shardTaken && dist(p.x, p.y, L.shard.x, L.shard.y) < 34) {
      this.shardTaken = true; this.score += 1000; events.value |= EVENT.SHARD;
      this.say(`The Moon Shard is yours. Now reach the ${L.exit.label.toLowerCase()} — unseen.`, 4.5);
    }
    if (this.shardTaken && dist(p.x, p.y, L.exit.x, L.exit.y) < L.exit.r) {
      this.state = 'escaped';
      const timeBonus = Math.max(0, Math.round((L.parTime - this.time) * 8));
      const ghostBonus = this.detections === 0 ? 750 : 0;
      this.score += timeBonus + ghostBonus;
      this.result = {
        time: this.time, detections: this.detections, alarms: this.alarms,
        relics: this.relics.filter((r) => r.taken).length,
        timeBonus, ghostBonus, score: this.score, nearMisses: this.nearMisses, toolsUsed: this.toolsUsed || 0,
        rating: this.rating(),
      };
      events.value |= EVENT.ESCAPED;
    }
    this.alarm = Math.max(0, ...this.guards.map((g) => g.detection));
    return events.value;
  }

  rating() {
    const relics = this.relics.filter((r) => r.taken).length;
    if (this.detections === 0 && relics === 3 && this.time <= this.level.parTime) return 'S — Ghost of the Hollow';
    if (this.detections === 0) return 'A — Unseen';
    if (this.detections <= 1 && relics >= 2) return 'B — A rumour in the grass';
    if (this.detections <= 3) return 'C — Seen, but gone';
    return 'D — The wardens will tell stories';
  }

  stepGuard(g, dt, events) {
    if (g.sleepLeft > 0) { g.detection = 0; return; } // nightshade sleep
    const p = this.player, L = this.level;
    const rate = this.sightRate(g);
    const sees = rate > 0;
    if (sees) {
      const before = g.detection;
      g.detection = clamp(g.detection + rate * dt, 0, 1);
      g.peak = Math.max(g.peak || 0, g.detection);
      g.lastSeen = { x: p.x, y: p.y };
      this.suspicionPeak = Math.max(this.suspicionPeak, g.detection);
      if (before < 0.35 && g.detection >= 0.35) events.value |= EVENT.SUSPICIOUS;
      if (g.detection >= 1 && g.mode !== 'chase') {
        g.mode = 'chase'; g.loseLeft = 2.6; this.detections += 1;
        events.value |= EVENT.ALERT;
        this.say('Spotted! Break line of sight — grass, shadow, corners!');
      }
      if (g.mode === 'chase') g.loseLeft = 2.6;
    } else {
      const decay = g.mode === 'chase' ? 0.1 : 0.22;
      g.detection = clamp(g.detection - decay * dt, 0, 1);
      if ((g.peak || 0) > 0.8 && g.detection < 0.35 && g.mode !== 'chase') {
        g.peak = 0; this.nearMisses += 1; this.score += NEAR_MISS_BONUS;
        this.say(`NEAR MISS +${NEAR_MISS_BONUS} — the cone brushed your scarf and lost you.`, 3.2);
      }
    }

    const dPlayer = dist(g.x, g.y, p.x, p.y);
    if ((g.mode === 'chase' && dPlayer < 30) || dPlayer < 19) {
      this.state = 'caught';
      events.value |= EVENT.CAUGHT;
      return;
    }

    const goTo = (tx, ty, speed) => {
      const d = dist(g.x, g.y, tx, ty);
      if (d < 6) return true;
      const vx = (tx - g.x) / d, vy = (ty - g.y) / d;
      const beforeX = g.x, beforeY = g.y;
      moveCircle(L.walls, g, vx * speed * dt, vy * speed * dt);
      g.facing = angleLerp(g.facing, Math.atan2(vy, vx), dt * 6);
      g.stepPhase += dt * 8;
      // Stuck against a wall on the way to a noise: give up gracefully and search here.
      if (dist(beforeX, beforeY, g.x, g.y) < speed * dt * 0.25) {
        g.stuckLeft = (g.stuckLeft || 0) + dt;
        if (g.stuckLeft > 0.9) { g.stuckLeft = 0; return true; }
      } else g.stuckLeft = 0;
      return d < 14;
    };

    switch (g.mode) {
      case 'chase': {
        if (!sees) {
          g.loseLeft -= dt;
          if (g.loseLeft <= 0) { g.mode = 'search'; g.target = g.lastSeen; g.waitLeft = 0; break; }
        }
        const tx = sees ? p.x : (g.lastSeen ? g.lastSeen.x : g.x);
        const ty = sees ? p.y : (g.lastSeen ? g.lastSeen.y : g.y);
        if (g.spec.chase > 0) goTo(tx, ty, g.spec.chase);
        else g.facing = angleLerp(g.facing, Math.atan2(p.y - g.y, p.x - g.x), dt * 5);
        break;
      }
      case 'investigate': {
        if (sees && g.detection > 0.55) { g.facing = angleLerp(g.facing, Math.atan2(p.y - g.y, p.x - g.x), dt * 7); break; }
        if (g.target && goTo(g.target.x, g.target.y, g.speed * 1.45 + 26)) {
          g.mode = 'search'; g.waitLeft = 0;
        }
        break;
      }
      case 'search': {
        g.waitLeft += dt;
        g.facing += Math.sin(this.time * 1.9 + g.phase) * dt * 1.7;
        if (g.waitLeft > (g.searchSeconds || 2.6)) {
          g.mode = g.path ? 'return' : 'patrol';
          g.detection = Math.min(g.detection, 0.25);
          g.searchSeconds = 2.6;
        }
        break;
      }
      case 'return': {
        if (!g.path) { g.mode = 'patrol'; break; }
        // Head for the nearest patrol point, then resume the route.
        let best = 0, bestD = Infinity;
        g.path.forEach(([x, y], i) => { const d = dist(g.x, g.y, x, y); if (d < bestD) { bestD = d; best = i; } });
        if (goTo(g.path[best][0], g.path[best][1], g.speed * 1.25)) {
          g.waypoint = (best + 1) % g.path.length;
          g.mode = 'patrol';
        }
        break;
      }
      default: { // patrol
        if (sees && g.detection > 0.3) {
          // Half-seen something: stop and stare. Freezing in grass now is the whole game.
          g.facing = angleLerp(g.facing, Math.atan2(p.y - g.y, p.x - g.x), dt * 6);
          break;
        }
        if (g.kind === 'stalker') {
          // Mirror stalker: it walks to the fox's mirrored point, but only while the fox
          // moves. Freeze and the reflection freezes with you.
          if (p.moving) goTo(STAGE.width - p.x, p.y, g.speed);
          else g.facing = angleLerp(g.facing, Math.atan2(p.y - g.y, p.x - g.x), dt * 2.5);
        } else if (g.kind === 'keeper') {
          // Lantern-keeper: a doused lantern within reach pulls it off route to relight.
          let dark = null, darkD = g.spec.relightRange;
          for (const l of this.lanterns) {
            if (l.lit) continue;
            const dd = dist(g.x, g.y, l.x, l.y);
            if (dd < darkD) { darkD = dd; dark = l; }
          }
          if (dark) {
            if (darkD < 40) { dark.lit = true; dark.outLeft = 0; g.relit = (g.relit || 0) + 1; this.say('A lantern-keeper relights your darkness.'); }
            else goTo(dark.x, dark.y, g.speed * 1.35);
          } else if (g.path) {
            const [tx, ty] = g.path[g.waypoint];
            if (goTo(tx, ty, g.speed)) g.waypoint = (g.waypoint + 1) % g.path.length;
          }
        } else if (g.kind === 'sentry') {
          g.facing = g.baseFacing + Math.sin(this.time * 0.55 + g.phase) * g.sweep;
        } else if (g.path) {
          const [tx, ty] = g.path[g.waypoint];
          if (goTo(tx, ty, g.speed)) g.waypoint = (g.waypoint + 1) % g.path.length;
        }
      }
    }
  }
}
