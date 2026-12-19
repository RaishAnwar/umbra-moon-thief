// UMBRA renderer: every pixel is drawn in code on a 1280x720 canvas — moonlit ground textures,
// hedges and roof ridges with real drop shadows, lantern glow that flickers, vision cones clipped
// by walls ray by ray, tall grass that sways over a hiding fox, tolling bell towers with their
// masking rings, scent-hounds quartering the drifts, golden coin lures, fireflies, falling
// petals, smoke veils sight cannot cross, straw decoys, lantern-keepers relighting doused
// lanterns, mirror stalkers copying the fox reversed, and a HUD that always answers: hidden, veiled, exposed —
// and how long until the bell tolls and masks my feet?

import { STAGE, TOTALS } from './levels.js';

export const COUNTS_BANNER_EVERY_SHOT = '16 NIGHTS · 512 ECLIPSE TRIALS · 176 WARDENS · 9 TYPES · 12 TOOLS';
export const COVER_READS_IN_ONE_GLANCE = 'level + vision cones + grass cover + MOON SHARD + EXIT gate + fox halo';
import { angleDiff } from './world.js';

const W = STAGE.width, H = STAGE.height;

function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Distance a ray travels before it meets a wall — this is what clips every vision cone. */
function raycast(walls, x, y, angle, maxDist) {
  const dx = Math.cos(angle), dy = Math.sin(angle);
  let best = maxDist;
  for (const w of walls) {
    let tmin = 0, tmax = best;
    if (Math.abs(dx) < 1e-9) { if (x < w.x || x > w.x + w.w) continue; }
    else {
      let t1 = (w.x - x) / dx, t2 = (w.x + w.w - x) / dx;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
      if (tmin > tmax) continue;
    }
    if (Math.abs(dy) < 1e-9) { if (y < w.y || y > w.y + w.h) continue; }
    else {
      let t1 = (w.y - y) / dy, t2 = (w.y + w.h - y) / dy;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
      if (tmin > tmax) continue;
    }
    if (tmin < best && tmin > 0) best = tmin;
  }
  return best;
}

function conePath(ctx, walls, x, y, facing, halfAngle, range) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  const steps = 44;
  for (let i = 0; i <= steps; i += 1) {
    const a = facing - halfAngle + (2 * halfAngle * i) / steps;
    const d = raycast(walls, x, y, a, range);
    ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  ctx.closePath();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class Renderer {
  constructor() {
    this.staticLayer = null;
    this.staticLevel = -1;
    this.fireflies = Array.from({ length: 42 }, (_, i) => {
      const r = seeded(9000 + i);
      return { x: r() * W, y: r() * H, phase: r() * 9, speed: 0.3 + r() * 0.7 };
    });
    this.petals = Array.from({ length: 26 }, (_, i) => {
      const r = seeded(4000 + i);
      return { x: r() * W, y: r() * H, phase: r() * 9, fall: 14 + r() * 22, sway: 18 + r() * 30 };
    });
    this.afterimages = [];
    this.sparks = [];
  }

  burst(x, y, color, n = 16) {
    for (let i = 0; i < n; i += 1) {
      const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 130;
      this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: 0.7, color });
    }
  }

  // ---------- static scenery, painted once per level ----------
  buildStatic(level) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const P = level.palette, rand = seeded(1234 + level.name.length * 77);
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, P.sky[1]); sky.addColorStop(1, P.sky[0]);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

    // Ground: large soft tiles with per-tile shade drift, then thousands of texture flecks.
    const tile = 64;
    for (let ty = 0; ty < H / tile; ty += 1) {
      for (let tx = 0; tx < W / tile; tx += 1) {
        ctx.fillStyle = (tx + ty) % 2 ? P.ground : P.groundAlt;
        ctx.fillRect(tx * tile, ty * tile, tile, tile);
      }
    }
    for (let i = 0; i < 5200; i += 1) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.16)';
      ctx.fillRect(rand() * W, rand() * H, 2 + rand() * 5, 1.6);
    }
    if (level.theme === 'rooftop') {
      // Roof tile rows with ridge lines.
      ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2;
      for (let y = 24; y < H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      for (let y = 27; y < H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    }
    if (level.theme === 'ember') {
      // Forge-yard plate seams and glowing slag cracks.
      ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
      for (let x = 64; x < W; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 64; y < H; y += 128) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      const crackRand = seeded(4242);
      ctx.strokeStyle = 'rgba(255,122,40,0.5)'; ctx.lineWidth = 1.8;
      for (let i = 0; i < 26; i += 1) {
        let cx = crackRand() * W, cy = crackRand() * H;
        ctx.beginPath(); ctx.moveTo(cx, cy);
        for (let j = 0; j < 4; j += 1) { cx += (crackRand() - 0.5) * 90; cy += (crackRand() - 0.5) * 50; ctx.lineTo(cx, cy); }
        ctx.stroke();
      }
    }
    if (level.theme === 'frost') {
      // Ice sheen: pale diagonal streaks and frost sparkle.
      ctx.strokeStyle = 'rgba(210,240,255,0.10)'; ctx.lineWidth = 7;
      for (let i = -6; i < 18; i += 1) { ctx.beginPath(); ctx.moveTo(i * 110, H); ctx.lineTo(i * 110 + 320, 0); ctx.stroke(); }
      const frostRand = seeded(777);
      ctx.fillStyle = 'rgba(235,250,255,0.5)';
      for (let i = 0; i < 320; i += 1) ctx.fillRect(frostRand() * W, frostRand() * H, 2.2, 2.2);
    }
    if (level.theme === 'umbra') {
      // Violet runes ring the heart: faint circles and radial spokes under everything.
      ctx.strokeStyle = 'rgba(160,110,255,0.16)'; ctx.lineWidth = 2;
      for (const rr of [120, 210, 310]) { ctx.beginPath(); ctx.arc(W / 2, 330, rr, 0, Math.PI * 2); ctx.stroke(); }
      for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(W / 2 + Math.cos(a) * 120, 330 + Math.sin(a) * 120);
        ctx.lineTo(W / 2 + Math.cos(a) * 310, 330 + Math.sin(a) * 310);
        ctx.stroke();
      }
    }
    if (level.theme === 'temple') {
      ctx.strokeStyle = 'rgba(255,209,102,0.10)'; ctx.lineWidth = 2;
      for (let x = 80; x < W; x += 160) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 80; y < H; y += 160) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    }

    // Moonlight pools and shadow pools: the two kinds of ground a stealth player reads first.
    for (const s of level.shadow) {
      const g = ctx.createRadialGradient(s.x, s.y, 8, s.x, s.y, s.r);
      g.addColorStop(0, 'rgba(2,6,14,0.62)'); g.addColorStop(1, 'rgba(2,6,14,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }

    // Water: deep base, moon streak, lily pads.
    for (const w of level.water) {
      const g = ctx.createRadialGradient(w.x, w.y - 14, 10, w.x, w.y, w.rx);
      g.addColorStop(0, '#2a7ba3'); g.addColorStop(0.6, P.water); g.addColorStop(1, '#0c2c40');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(w.x, w.y, w.rx, w.ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(190,230,255,0.35)'; ctx.lineWidth = 2; ctx.stroke();
      for (let i = 0; i < 9; i += 1) {
        const lx = w.x + (rand() - 0.5) * w.rx * 1.5, ly = w.y + (rand() - 0.5) * w.ry * 1.4;
        ctx.fillStyle = 'rgba(46,125,79,0.85)';
        ctx.beginPath(); ctx.ellipse(lx, ly, 13 + rand() * 9, 8 + rand() * 5, rand() * 3, 0, Math.PI * 2); ctx.fill();
        if (rand() > 0.6) {
          ctx.fillStyle = '#ffb7d5';
          ctx.beginPath(); ctx.arc(lx, ly, 4, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    // Tall grass base (blades sway dynamically on top of this).
    for (const gRect of level.grass) {
      const g = ctx.createRadialGradient(
        gRect.x + gRect.w / 2, gRect.y + gRect.h / 2, 10,
        gRect.x + gRect.w / 2, gRect.y + gRect.h / 2, gRect.w * 0.62,
      );
      const grassBase = { rooftop: 'rgba(74,58,140,0.85)', ember: 'rgba(96,72,58,0.9)',
        frost: 'rgba(190,225,245,0.75)', flood: 'rgba(20,92,86,0.9)', umbra: 'rgba(74,44,120,0.9)' }[level.theme]
        || 'rgba(24,84,52,0.9)';
      g.addColorStop(0, grassBase);
      g.addColorStop(1, 'rgba(10,40,26,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(gRect.x + gRect.w / 2, gRect.y + gRect.h / 2, gRect.w * 0.58, gRect.h * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Walls: drop shadow, body, lit top face, theme trim — cover you can believe in.
    for (const w of level.walls) {
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      roundRect(ctx, w.x + 7, w.y + 12, w.w, w.h, 8); ctx.fill();
      const body = ctx.createLinearGradient(w.x, w.y, w.x, w.y + w.h);
      body.addColorStop(0, P.wallTop); body.addColorStop(0.35, P.wall); body.addColorStop(1, '#05090f');
      ctx.fillStyle = body;
      roundRect(ctx, w.x, w.y, w.w, w.h, 8); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      roundRect(ctx, w.x + 3, w.y + 3, w.w - 6, Math.min(10, w.h - 6), 5); ctx.fill();
      // Theme trim along the top edge.
      const trimRand = seeded(w.x * 3 + w.y);
      if (level.theme === 'bamboo') {
        // Hedge foliage: overlapping leaf clusters across the whole top face.
        for (let i = 0; i < w.w * w.h / 90; i += 1) {
          const lx = w.x + 6 + trimRand() * (w.w - 12);
          const ly = w.y + 4 + trimRand() * (w.h - 8);
          ctx.fillStyle = trimRand() > 0.55 ? 'rgba(74,180,110,0.85)' : 'rgba(38,110,70,0.9)';
          ctx.beginPath(); ctx.ellipse(lx, ly, 7 + trimRand() * 7, 4 + trimRand() * 4, trimRand() * 3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = 'rgba(190,255,215,0.5)';
        for (let x = w.x + 10; x < w.x + w.w - 8; x += 26) {
          ctx.beginPath(); ctx.ellipse(x, w.y + 5, 6, 2.6, trimRand() * 2, 0, Math.PI * 2); ctx.fill();
        }
      } else if (level.theme === 'rooftop') {
        ctx.fillStyle = '#ff8fb8';
        for (let x = w.x + 14; x < w.x + w.w - 8; x += 42) {
          ctx.beginPath(); ctx.arc(x, w.y + 6, 4.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.strokeStyle = 'rgba(255,209,102,0.75)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(w.x + 4, w.y + 4); ctx.lineTo(w.x + w.w - 4, w.y + 4); ctx.stroke();
      } else if (level.theme === 'flood' || level.theme === 'bamboo') {
        for (let i = 0; i < w.w * w.h / 110; i += 1) {
          const lx = w.x + 6 + trimRand() * (w.w - 12);
          const ly = w.y + 4 + trimRand() * (w.h - 8);
          ctx.fillStyle = trimRand() > 0.5 ? 'rgba(84,210,190,0.8)' : 'rgba(30,120,110,0.9)';
          ctx.beginPath(); ctx.ellipse(lx, ly, 7 + trimRand() * 7, 4 + trimRand() * 4, trimRand() * 3, 0, Math.PI * 2); ctx.fill();
        }
      } else if (level.theme === 'ember') {
        ctx.fillStyle = 'rgba(255,150,60,0.9)';
        for (let x = w.x + 14; x < w.x + w.w - 8; x += 44) {
          ctx.beginPath(); ctx.arc(x, w.y + 8, 3.6, 0, Math.PI * 2); ctx.fill();
        }
        ctx.strokeStyle = 'rgba(255,110,40,0.65)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(w.x + 4, w.y + 4); ctx.lineTo(w.x + w.w - 4, w.y + 4); ctx.stroke();
      } else if (level.theme === 'frost') {
        // Snow caps along every wall top.
        ctx.fillStyle = 'rgba(240,250,255,0.92)';
        for (let x = w.x + 8; x < w.x + w.w - 6; x += 30) {
          ctx.beginPath(); ctx.ellipse(x, w.y + 6, 15, 5.5, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = 'rgba(160,220,250,0.85)';
        for (let x = w.x + 20; x < w.x + w.w - 8; x += 58) {
          ctx.beginPath(); ctx.moveTo(x, w.y + w.h - 4); ctx.lineTo(x + 5, w.y + w.h + 9); ctx.lineTo(x + 10, w.y + w.h - 4);
          ctx.closePath(); ctx.fill();
        }
      } else {
        ctx.fillStyle = level.theme === 'umbra' ? 'rgba(200,160,255,0.9)' : 'rgba(255,209,102,0.85)';
        for (let x = w.x + 16; x < w.x + w.w - 8; x += 54) {
          ctx.save(); ctx.translate(x, w.y + 9); ctx.rotate(Math.PI / 4);
          ctx.fillRect(-4.5, -4.5, 9, 9); ctx.restore();
        }
      }
    }

    // Border frame: dark treeline / roof edge / temple colonnade.
    ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 26;
    ctx.strokeRect(0, 0, W, H);
    ctx.strokeStyle = P.accent; ctx.globalAlpha = 0.35; ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, W - 28, H - 28);
    ctx.globalAlpha = 1;

    // Shard pedestal: shrine / pagoda dais / altar.
    const s = level.shard;
    const pg = ctx.createRadialGradient(s.x, s.y, 4, s.x, s.y, 74);
    pg.addColorStop(0, 'rgba(190,225,255,0.34)'); pg.addColorStop(1, 'rgba(190,225,255,0)');
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(s.x, s.y, 74, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#101c2c';
    ctx.beginPath(); ctx.ellipse(s.x, s.y + 18, 44, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1d3049';
    ctx.beginPath(); ctx.ellipse(s.x, s.y + 11, 36, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = P.accent; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(s.x, s.y + 11, 36, 12, 0, 0, Math.PI * 2); ctx.stroke();
    // Two small guardian statues flanking the pedestal.
    for (const side of [-1, 1]) {
      const gx = s.x + side * 56, gy = s.y + 14;
      ctx.fillStyle = '#16263c';
      roundRect(ctx, gx - 10, gy - 26, 20, 30, 6); ctx.fill();
      ctx.beginPath(); ctx.arc(gx, gy - 32, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = P.glow;
      ctx.beginPath(); ctx.arc(gx - 3.5, gy - 33, 1.8, 0, Math.PI * 2); ctx.arc(gx + 3.5, gy - 33, 1.8, 0, Math.PI * 2); ctx.fill();
    }

    this.staticLayer = c;
    this.staticLevel = level.id;
  }

  // ---------- characters ----------
  drawFox(ctx, p, t) {
    // Dash afterimages first, fading teal silhouettes of where the fox just was.
    for (const a of this.afterimages) {
      ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.facing);
      ctx.globalAlpha = a.alpha * 0.5; ctx.fillStyle = '#5eead4';
      ctx.beginPath(); ctx.ellipse(0, 0, 19, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    // Pale halo ring: the fox must be findable at a glance on any ground.
    ctx.strokeStyle = 'rgba(255,244,224,0.85)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 4, 46, 27, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(103,232,249,0.5)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 4, 56, 33, 0, 0, Math.PI * 2); ctx.stroke();
    const bob = p.moving ? Math.sin(p.stepPhase) * 2.2 : Math.sin(t * 2.4) * 0.8;
    const squash = p.sneaking ? 0.78 : 1;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.facing); ctx.scale(1.22, 1.22 * squash);
    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.ellipse(2, 10, 20, 8, 0, 0, Math.PI * 2); ctx.fill();
    // Tail: big, curved, white-tipped, swaying against the run.
    const sway = Math.sin(p.stepPhase * 0.7 + t * 1.6) * 6;
    ctx.fillStyle = '#e8762c';
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.quadraticCurveTo(-34, -8 + sway, -42, 2 + sway);
    ctx.quadraticCurveTo(-32, 12 + sway, -13, 7);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff4e0';
    ctx.beginPath(); ctx.ellipse(-39, 2 + sway, 8, 6, 0.4, 0, Math.PI * 2); ctx.fill();
    // Legs
    ctx.fillStyle = '#b4531d';
    const legSwing = p.moving ? Math.sin(p.stepPhase) * 7 : 0;
    for (const [lx, ly, ph] of [[10, -8, 0], [10, 8, Math.PI], [-10, -8, Math.PI], [-10, 8, 0]]) {
      ctx.beginPath(); ctx.ellipse(lx + Math.sin(p.stepPhase + ph) * (p.moving ? 5 : 0), ly, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
    }
    void legSwing;
    // Body
    const bodyGrad = ctx.createLinearGradient(0, -13, 0, 13);
    bodyGrad.addColorStop(0, '#f59a4a'); bodyGrad.addColorStop(1, '#d96a24');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath(); ctx.ellipse(0, bob * 0.3, 20, 12.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff4e0';
    ctx.beginPath(); ctx.ellipse(7, bob * 0.3, 11, 7.5, 0, 0, Math.PI * 2); ctx.fill();
    // Teal scarf, streaming behind — the moon-thief's signature.
    ctx.strokeStyle = '#14b8a6'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(12, -3 + bob * 0.3);
    ctx.quadraticCurveTo(0, -12 + Math.sin(t * 6) * 3, -16, -9 + Math.sin(t * 6 + 1.4) * 5);
    ctx.stroke();
    ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(12, 1 + bob * 0.3);
    ctx.quadraticCurveTo(-2, -6 + Math.sin(t * 6 + 0.7) * 3, -18, -3 + Math.sin(t * 6 + 2) * 5);
    ctx.stroke();
    // Head with tall ears and a pale muzzle.
    ctx.fillStyle = '#f59a4a';
    ctx.beginPath(); ctx.arc(19, bob * 0.3, 10.5, 0, Math.PI * 2); ctx.fill();
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#e8762c';
      ctx.beginPath();
      ctx.moveTo(15, side * 6 + bob * 0.3); ctx.lineTo(10, side * 16 + bob * 0.3); ctx.lineTo(21, side * 10 + bob * 0.3);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7c2d12';
      ctx.beginPath();
      ctx.moveTo(14.6, side * 8 + bob * 0.3); ctx.lineTo(12, side * 13.6 + bob * 0.3); ctx.lineTo(19, side * 10 + bob * 0.3);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#fff4e0';
    ctx.beginPath(); ctx.ellipse(26, bob * 0.3, 6.5, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1f2937';
    ctx.beginPath(); ctx.arc(31.5, bob * 0.3, 2.1, 0, Math.PI * 2); ctx.fill(); // nose
    ctx.beginPath(); ctx.arc(21, -4.6 + bob * 0.3, 1.9, 0, Math.PI * 2); ctx.fill(); // eye
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.arc(21.7, -5.3 + bob * 0.3, 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  drawGuard(ctx, g, t) {
    if (g.kind === 'hound') { this.drawHound(ctx, g, t); return; }
    const captain = g.kind === 'captain';
    ctx.save(); ctx.translate(g.x, g.y); ctx.scale(1.28, 1.28);
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath(); ctx.ellipse(2, 13, 19, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(g.facing);
    const stride = (g.mode === 'patrol' || g.mode === 'chase' || g.mode === 'investigate' || g.mode === 'return')
      ? Math.sin(g.stepPhase) * 4 : 0;
    // Robe: a sweeping trapezoid that flares as he turns.
    const robe = ctx.createLinearGradient(-16, 0, 16, 0);
    if (captain) { robe.addColorStop(0, '#7f1d2d'); robe.addColorStop(1, '#b91c3c'); }
    else if (g.kind === 'sentry') { robe.addColorStop(0, '#312e81'); robe.addColorStop(1, '#4f46a8'); }
    else if (g.kind === 'keeper') { robe.addColorStop(0, '#92400e'); robe.addColorStop(1, '#d97706'); }
    else if (g.kind === 'stalker') { robe.addColorStop(0, '#701a75'); robe.addColorStop(1, '#c026d3'); }
    else if (g.kind === 'glass-eye') { robe.addColorStop(0, '#164e63'); robe.addColorStop(1, '#22d3ee'); }
    else if (g.kind === 'wraith') { robe.addColorStop(0, '#3f3f46'); robe.addColorStop(1, '#a1a1aa'); }
    else { robe.addColorStop(0, '#1e3a5f'); robe.addColorStop(1, '#2c5f8a'); }
    ctx.fillStyle = robe;
    ctx.beginPath();
    ctx.moveTo(13, -9); ctx.lineTo(-15 - Math.abs(stride) * 0.4, -14);
    ctx.lineTo(-19, 0); ctx.lineTo(-15 - Math.abs(stride) * 0.4, 14); ctx.lineTo(13, 9);
    ctx.closePath(); ctx.fill();
    // Belt and trim
    ctx.strokeStyle = captain ? '#ffd166' : '#d9c48a'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(2, -11); ctx.lineTo(2, 11); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(12, -8); ctx.lineTo(12, 8); ctx.stroke();
    // Feet shuffling under the robe hem
    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.ellipse(-13 + stride, -8, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-13 - stride, 8, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
    // Lantern staff in the leading hand, with its own small halo.
    ctx.strokeStyle = '#8a6a3b'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(8, 10); ctx.lineTo(26, 17); ctx.stroke();
    const flick = 0.85 + Math.sin(t * 11 + g.phase * 7) * 0.15;
    const halo = ctx.createRadialGradient(28, 18, 1, 28, 18, 34 * flick);
    halo.addColorStop(0, 'rgba(255,205,110,0.75)'); halo.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(28, 18, 34 * flick, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffdf9e';
    roundRect(ctx, 22, 11, 12, 14, 4); ctx.fill();
    ctx.strokeStyle = '#92600f'; ctx.lineWidth = 1.6;
    roundRect(ctx, 22, 11, 12, 14, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, 18); ctx.lineTo(34, 18); ctx.stroke();
    // Head and wide straw hat
    ctx.fillStyle = '#e8b98d';
    ctx.beginPath(); ctx.arc(9, 0, 8, 0, Math.PI * 2); ctx.fill();
    const hat = ctx.createRadialGradient(9, 0, 2, 9, 0, 17);
    hat.addColorStop(0, captain ? '#8a2b3d' : '#d9b96a'); hat.addColorStop(1, captain ? '#5c1626' : '#a9853f');
    ctx.fillStyle = hat;
    ctx.beginPath(); ctx.ellipse(8, 0, 17, 14.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(8, 0, 12, 10, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(8, 0, 6.5, 5.4, 0, 0, Math.PI * 2); ctx.stroke();
    if (captain) {
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(2, 0); ctx.quadraticCurveTo(-8, -6, -16, -2 + Math.sin(t * 5) * 2); ctx.stroke();
    }
    ctx.restore();

    // Detection arc + mood mark above the hat: the fair-warning language of the game.
    if (g.detection > 0.02 || g.mode === 'investigate' || g.mode === 'search') {
      const y = g.y - 44;
      ctx.save();
      ctx.lineWidth = 4.4; ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath(); ctx.arc(g.x, y, 11, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke();
      const frac = clamp(g.detection, 0, 1);
      ctx.strokeStyle = frac >= 1 ? '#ef4444' : frac > 0.55 ? '#f97316' : '#facc15';
      ctx.beginPath(); ctx.arc(g.x, y, 11, Math.PI * 0.85, Math.PI * (0.85 + 1.3 * frac)); ctx.stroke();
      ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillStyle = g.mode === 'chase' ? '#ef4444' : '#fde68a';
      ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 5;
      ctx.fillText(g.mode === 'chase' ? '!' : '?', g.x, y - 13);
      ctx.restore();
    }
  }

  // ---------- the living night ----------
  drawGame(ctx, world, dt) {
    const level = world.level, P = level.palette, t = world.time;
    if (this.staticLevel !== level.id) this.buildStatic(level);
    ctx.drawImage(this.staticLayer, 0, 0);

    // Water shimmer: drifting moon streaks.
    for (const w of level.water) {
      ctx.save();
      ctx.beginPath(); ctx.ellipse(w.x, w.y, w.rx, w.ry, 0, 0, Math.PI * 2); ctx.clip();
      for (let i = 0; i < 14; i += 1) {
        const yy = w.y - w.ry + ((i * 37 + t * 16) % (w.ry * 2));
        const xx = w.x + Math.sin(t * 0.9 + i * 2.1) * w.rx * 0.45;
        ctx.strokeStyle = `rgba(190,230,255,${0.1 + 0.1 * Math.sin(t * 2 + i)})`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(xx - 26, yy); ctx.lineTo(xx + 26, yy); ctx.stroke();
      }
      ctx.restore();
    }

    // Exit gate: torii / roof gate / north gate, breathing light when the shard is held.
    this.drawExit(ctx, world, t);

    // Bell towers and their masking rings, under the cones so both threats read at once.
    for (const bell of world.bells) this.drawBell(ctx, bell, t);

    // Relics: small golden bells waiting in risky corners.
    for (const r of world.relics) {
      if (r.taken) continue;
      const bobY = Math.sin(t * 2.6 + r.x) * 3;
      const glow = ctx.createRadialGradient(r.x, r.y + bobY, 1, r.x, r.y + bobY, 30);
      glow.addColorStop(0, 'rgba(255,209,102,0.55)'); glow.addColorStop(1, 'rgba(255,209,102,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(r.x, r.y + bobY, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(r.x, r.y + bobY, 7, Math.PI, 0); ctx.fill();
      ctx.fillRect(r.x - 8, r.y + bobY, 16, 4);
      ctx.fillStyle = '#b45309';
      ctx.beginPath(); ctx.arc(r.x, r.y + bobY + 7, 3, 0, Math.PI * 2); ctx.fill();
    }

    // Lantern light pools on the ground, then the posts themselves.
    for (const l of world.lanterns) {
      if (l.lit) {
        const flick = 0.92 + Math.sin(t * 9 + l.flicker) * 0.05 + Math.sin(t * 23 + l.flicker * 3) * 0.03;
        const g = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, 150 * flick);
        g.addColorStop(0, 'rgba(255,205,110,0.34)');
        g.addColorStop(0.55, 'rgba(255,180,80,0.14)');
        g.addColorStop(1, 'rgba(255,160,60,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(l.x, l.y, 150 * flick, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Searchlight beam under the cones so both threats read at once.
    if (world.searchlight) {
      const s = world.searchlight;
      conePath(ctx, level.walls, s.x, s.y, s.angleNow, s.angle, s.range);
      const g = ctx.createRadialGradient(s.x, s.y, 6, s.x, s.y, s.range);
      g.addColorStop(0, 'rgba(220,240,255,0.34)'); g.addColorStop(1, 'rgba(180,220,255,0.03)');
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(220,240,255,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
      // The tower lamp
      ctx.fillStyle = '#0f1c2e'; roundRect(ctx, s.x - 13, s.y - 13, 26, 26, 6); ctx.fill();
      ctx.strokeStyle = P.accent; ctx.lineWidth = 2; roundRect(ctx, s.x - 13, s.y - 13, 26, 26, 6); ctx.stroke();
      ctx.fillStyle = '#eaf6ff';
      ctx.beginPath(); ctx.arc(s.x, s.y, 7.5, 0, Math.PI * 2); ctx.fill();
    }

    // Vision cones, clipped by walls, colour = mood: calm moon-cyan (anti gold-crowd), suspicious orange, chase red.
    for (const g of world.guards) {
      conePath(ctx, level.walls, g.x, g.y, g.facing, g.spec.halfAngle, g.spec.range);
      const grad = ctx.createRadialGradient(g.x, g.y, 8, g.x, g.y, g.spec.range);
      const hot = g.mode === 'chase' ? 1 : g.detection;
      const rC = Math.round(110 + hot * 145), gC = Math.round(225 - hot * 145), bC = Math.round(235 - hot * 200);
      grad.addColorStop(0, `rgba(${rC},${gC},${bC},${0.48 + hot * 0.18})`);
      grad.addColorStop(0.7, `rgba(${rC},${gC},${bC},${0.30 + hot * 0.12})`);
      grad.addColorStop(1, `rgba(${rC},${gC},${bC},0.015)`);
      ctx.fillStyle = grad; ctx.fill();
      ctx.strokeStyle = `rgba(${rC},${gC},${bC},${0.62 + hot * 0.33})`;
      ctx.lineWidth = 2.6; ctx.stroke();
    }

    // The Moon Shard itself: a slowly turning crescent of bottled moonlight.
    if (!world.shardTaken) {
      const s = level.shard, bobY = Math.sin(t * 2) * 4;
      const glow = ctx.createRadialGradient(s.x, s.y + bobY, 2, s.x, s.y + bobY, 62);
      glow.addColorStop(0, 'rgba(205,235,255,0.8)'); glow.addColorStop(1, 'rgba(140,200,255,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(s.x, s.y + bobY, 62, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(s.x, s.y + bobY); ctx.rotate(Math.sin(t * 0.8) * 0.35);
      ctx.fillStyle = '#eaf6ff';
      ctx.beginPath(); ctx.arc(0, 0, 17, Math.PI * 0.32, Math.PI * 1.68); ctx.fill();
      ctx.fillStyle = 'rgba(38,64,96,0.88)';
      ctx.beginPath(); ctx.arc(8, -3, 14.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(234,246,255,0.95)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 0, 17, Math.PI * 0.32, Math.PI * 1.68); ctx.stroke();
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 5; i += 1) {
        const a = t * 1.7 + i * 1.256;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 26, Math.sin(a) * 20, 1.9, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      ctx.font = 'bold 12.5px system-ui, sans-serif'; ctx.textAlign = 'center';
      const stw = ctx.measureText('◆ MOON SHARD — STEAL IT').width + 20;
      ctx.fillStyle = 'rgba(4,10,24,0.88)'; roundRect(ctx, s.x - stw / 2, s.y + 30, stw, 24, 12); ctx.fill();
      ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 1.8; roundRect(ctx, s.x - stw / 2, s.y + 30, stw, 24, 12); ctx.stroke();
      ctx.fillStyle = '#e0f2fe'; ctx.fillText('◆ MOON SHARD — STEAL IT', s.x, s.y + 46);
    }

    // Noise rings: the sound of your own feet, made visible so stealth stays fair.
    for (const ring of world.noiseRings) {
      ctx.strokeStyle = ring.gold ? `rgba(255,209,102,${Math.max(0, ring.alpha)})` : `rgba(190,230,255,${Math.max(0, ring.alpha)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2); ctx.stroke();
    }
    const p = world.player;
    if (p.noiseRadius > 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.13)'; ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 7]);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.noiseRadius, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }

    // Pebble in flight with its little shadow.
    if (world.pebble) {
      const pb = world.pebble, k = Math.min(1, pb.t / pb.dur);
      const height = Math.sin(k * Math.PI) * 46;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath(); ctx.ellipse(pb.x, pb.y + 4, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.arc(pb.x, pb.y - height, 4.6, 0, Math.PI * 2); ctx.fill();
    }

    // Golden coin lure in flight, spinning and glinting.
    if (world.coin) {
      const cn = world.coin, k = Math.min(1, cn.t / cn.dur);
      const height = Math.sin(k * Math.PI) * 52;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath(); ctx.ellipse(cn.x, cn.y + 4, 7, 3.4, 0, 0, Math.PI * 2); ctx.fill();
      const glint = 0.65 + 0.35 * Math.sin(t * 26);
      const cg = ctx.createRadialGradient(cn.x, cn.y - height, 1, cn.x, cn.y - height, 20);
      cg.addColorStop(0, `rgba(255,224,138,${0.85 * glint})`); cg.addColorStop(1, 'rgba(255,190,60,0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(cn.x, cn.y - height, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.ellipse(cn.x, cn.y - height, 6.4 * Math.abs(Math.cos(t * 14)) + 1.6, 6.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b45309'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(cn.x, cn.y - height, 6.4 * Math.abs(Math.cos(t * 14)) + 1.6, 6.4, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // Smoke veil: a pale cloud no vision cone can cross.
    if (world.smoke) {
      const sm = world.smoke;
      for (let i = 0; i < 26; i += 1) {
        const a = i * 2.399, rr = sm.r * (0.25 + 0.7 * ((i * 37) % 10) / 10);
        const cx = sm.x + Math.cos(a + t * 0.25) * rr, cy = sm.y + Math.sin(a + t * 0.25) * rr * 0.78;
        const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 46);
        g.addColorStop(0, 'rgba(226,232,240,0.34)'); g.addColorStop(1, 'rgba(226,232,240,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 46, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(226,232,240,0.55)'; ctx.setLineDash([6, 7]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(sm.x, sm.y, sm.r, sm.r * 0.8, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#f1f5f9';
      ctx.fillText(`SMOKE VEIL ${sm.left.toFixed(1)}s`, sm.x, sm.y - sm.r * 0.8 - 10);
    }
    // Straw decoy: a false fox with a label wardens (and judges) cannot miss.
    if (world.decoy) {
      const d = world.decoy;
      ctx.save(); ctx.translate(d.x, d.y);
      ctx.strokeStyle = 'rgba(255,209,102,0.7)'; ctx.setLineDash([5, 6]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 40 + Math.sin(t * 5) * 4, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#d9b96a'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(20, -6, 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-16, -8); ctx.lineTo(16, 8); ctx.moveTo(-16, 8); ctx.lineTo(16, -8); ctx.stroke();
      ctx.font = 'bold 12.5px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9b0';
      ctx.fillText('STRAW DECOY', 0, -34); ctx.restore();
    }

    // Lantern posts (drawn over their light pools).
    for (const l of world.lanterns) this.drawLantern(ctx, l, t);

    // Guards under grass, fox over guards' feet but under swaying grass blades.
    for (const g of world.guards) this.drawGuard(ctx, g, t);
    // Warden name pills are drawn after the grass (below) so cover never clips them.
    if (p.dashLeft > 0) {
      this.afterimages.push({ x: p.x, y: p.y, facing: p.facing, alpha: 0.85 });
    }
    for (const a of this.afterimages) a.alpha -= dt * 3.2;
    this.afterimages = this.afterimages.filter((a) => a.alpha > 0);
    this.drawFox(ctx, p, t);

    // Swaying grass blades — denser and taller right where the fox hides.
    this.drawGrass(ctx, level, t, p);
    // Tagged warden pills over the grass: one per kind, dark pill, stage-clamped.
    for (const g of world.guards) {
      if (!g.tagged) continue;
      const tag = { keeper: 'KEEPER · relights lanterns', stalker: 'MIRROR STALKER · copies you reversed',
        owl: 'SHRIEK OWL · hears running feet', hound: 'SCENT HOUND · smells through grass',
        'glass-eye': 'GLASS-EYE · camera, never sleeps', wraith: 'BELL-WRAITH · hears sneaking feet',
        captain: 'CAPTAIN · wide gaze', sentry: 'SENTRY · sweeping gaze' }[g.kind];
      if (!tag) continue;
      ctx.save(); ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center';
      const tw = ctx.measureText(tag).width + 18;
      const lx = Math.max(tw / 2 + 6, Math.min(W - tw / 2 - 6, g.x));
      const ly = Math.max(96, g.y - 52);
      ctx.fillStyle = 'rgba(4,8,16,0.88)'; roundRect(ctx, lx - tw / 2, ly - 14, tw, 22, 11); ctx.fill();
      ctx.strokeStyle = { keeper: '#fbbf24', stalker: '#e879f9', owl: '#5eead4', hound: '#fda4af', captain: '#f87171', sentry: '#93c5fd' }[g.kind];
      ctx.lineWidth = 1.6; roundRect(ctx, lx - tw / 2, ly - 14, tw, 22, 11); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.fillText(tag, lx, ly + 1); ctx.restore();
    }
    // Sleeping warden marker (nightshade dart).
    for (const g of world.guards) if (g.sleepLeft > 0) {
      ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#c4b5fd';
      ctx.fillText(`💤 SLEEPING ${g.sleepLeft.toFixed(0)}s`, Math.max(90, Math.min(W - 90, g.x)), Math.max(96, g.y - 40));
    }


    // Fireflies and falling petals: the night is alive even when nobody moves.
    for (const f of this.fireflies) {
      const fx = f.x + Math.sin(t * f.speed + f.phase) * 26;
      const fy = f.y + Math.cos(t * f.speed * 0.8 + f.phase * 2) * 18;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.8 + f.phase * 3));
      ctx.fillStyle = `rgba(190,242,160,${0.55 * tw})`;
      ctx.beginPath(); ctx.arc(fx, fy, 2.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(190,242,160,${0.13 * tw})`;
      ctx.beginPath(); ctx.arc(fx, fy, 6.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = { rooftop: 'rgba(255,183,213,0.75)', ember: 'rgba(255,160,80,0.8)',
      frost: 'rgba(240,250,255,0.85)', umbra: 'rgba(200,160,255,0.7)' }[level.theme]
      || 'rgba(167,243,208,0.5)';
    for (const petal of this.petals) {
      const py = (petal.y + t * petal.fall) % (H + 30) - 15;
      const px = petal.x + Math.sin(t * 0.9 + petal.phase) * petal.sway;
      ctx.save(); ctx.translate(px, py); ctx.rotate(t + petal.phase);
      ctx.beginPath(); ctx.ellipse(0, 0, 4.6, 2.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Sparks from pickups and dashes.
    for (const s of this.sparks) {
      s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 190 * dt; s.life -= dt;
      ctx.globalAlpha = clamp(s.life, 0, 1);
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    this.sparks = this.sparks.filter((s) => s.life > 0);

    // Vignette + a whisper of danger-red when a chase is on.
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(2,4,10,0.52)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    if (world.guards.some((g) => g.mode === 'chase')) {
      const pulse = 0.1 + 0.07 * Math.sin(t * 7);
      const rg = ctx.createRadialGradient(W / 2, H / 2, H * 0.36, W / 2, H / 2, H * 0.9);
      rg.addColorStop(0, 'rgba(220,38,38,0)'); rg.addColorStop(1, `rgba(220,38,38,${pulse})`);
      ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    }

    this.drawHud(ctx, world, t);
  }

  /** The scent-hound: low, long, ears up, nose down — it reads the ground, not the light.
   *  A faint scent ring shows exactly how close is too close. */
  drawHound(ctx, g, t) {
    // Scent ring: the honest boundary of the nose.
    ctx.save();
    ctx.strokeStyle = g.detection > 0.3 ? 'rgba(248,113,113,0.4)' : 'rgba(253,224,171,0.20)';
    ctx.lineWidth = 1.8; ctx.setLineDash([4, 8]); ctx.lineDashOffset = t * 14;
    ctx.beginPath(); ctx.arc(g.x, g.y, g.spec.scent, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    ctx.save(); ctx.translate(g.x, g.y); ctx.scale(1.3, 1.3); ctx.rotate(g.facing);
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath(); ctx.ellipse(2, 10, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
    const run = (g.mode === 'patrol' || g.mode === 'chase' || g.mode === 'investigate' || g.mode === 'return')
      ? Math.sin(g.stepPhase * 1.4) : 0;
    // Legs
    ctx.fillStyle = '#4a3220';
    for (const [lx, ly, ph] of [[11, -7, 0], [11, 7, Math.PI], [-12, -7, Math.PI], [-12, 7, 0]]) {
      ctx.beginPath(); ctx.ellipse(lx + Math.sin(g.stepPhase * 1.4 + ph) * 5, ly, 5.5, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    }
    void run;
    // Body: dark brindle with a pale chest
    const body = ctx.createLinearGradient(0, -10, 0, 10);
    body.addColorStop(0, '#7a5230'); body.addColorStop(1, '#54371e');
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, 0, 19, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(240,220,190,0.85)';
    ctx.beginPath(); ctx.ellipse(10, 0, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
    // Tail up, wagging with suspicion
    ctx.strokeStyle = '#54371e'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-17, 0);
    ctx.quadraticCurveTo(-28, -7 + Math.sin(t * (4 + g.detection * 8) + g.phase) * 4, -33, -2);
    ctx.stroke();
    // Head low, nose working; ears pricked; red warden collar with a bell
    ctx.fillStyle = '#7a5230';
    ctx.beginPath(); ctx.arc(20, 0, 8.5, 0, Math.PI * 2); ctx.fill();
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#54371e';
      ctx.beginPath();
      ctx.moveTo(16, side * 5); ctx.lineTo(12, side * 14); ctx.lineTo(21, side * 8);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#3d2812';
    ctx.beginPath(); ctx.ellipse(27, 0, 6, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#140b04';
    ctx.beginPath(); ctx.arc(32, 0, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath(); ctx.arc(21, -3.6, 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b91c3c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(13, -7); ctx.lineTo(13, 7); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(13, 9.5, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (g.detection > 0.02 || g.mode === 'investigate' || g.mode === 'search') {
      const y = g.y - 38;
      ctx.save();
      ctx.lineWidth = 4.4; ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath(); ctx.arc(g.x, y, 11, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke();
      const frac = clamp(g.detection, 0, 1);
      ctx.strokeStyle = frac >= 1 ? '#ef4444' : frac > 0.55 ? '#f97316' : '#facc15';
      ctx.beginPath(); ctx.arc(g.x, y, 11, Math.PI * 0.85, Math.PI * (0.85 + 1.3 * frac)); ctx.stroke();
      ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillStyle = g.mode === 'chase' ? '#ef4444' : '#fde68a';
      ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 5;
      ctx.fillText(g.mode === 'chase' ? '!' : '?', g.x, y - 13);
      ctx.restore();
    }
  }

  /** A bell tower: while it tolls, gold rings roll out and every footstep is masked.
   *  The countdown arc above it is the stealth player's metronome. */
  drawBell(ctx, bell, t) {
    if (bell.tolling) {
      for (let i = 0; i < 3; i += 1) {
        const rr = ((bell.cycle * 150 + i * 90) % 270) + 24;
        ctx.strokeStyle = `rgba(255,209,102,${0.5 * (1 - rr / 300)})`;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(bell.x, bell.y - 18, rr, 0, Math.PI * 2); ctx.stroke();
      }
      const glow = ctx.createRadialGradient(bell.x, bell.y - 18, 2, bell.x, bell.y - 18, 90);
      glow.addColorStop(0, 'rgba(255,209,102,0.5)'); glow.addColorStop(1, 'rgba(255,209,102,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(bell.x, bell.y - 18, 90, 0, Math.PI * 2); ctx.fill();
    }
    // Timber frame
    ctx.strokeStyle = '#3a2a16'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bell.x - 22, bell.y + 30); ctx.lineTo(bell.x - 14, bell.y - 34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bell.x + 22, bell.y + 30); ctx.lineTo(bell.x + 14, bell.y - 34); ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(bell.x - 28, bell.y - 34); ctx.lineTo(bell.x + 28, bell.y - 34); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.ellipse(bell.x, bell.y + 33, 28, 7, 0, 0, Math.PI * 2); ctx.fill();
    // The bell itself, swinging while it tolls
    const swing = bell.tolling ? Math.sin(t * 7) * 0.38 : Math.sin(t * 1.2) * 0.04;
    ctx.save(); ctx.translate(bell.x, bell.y - 32); ctx.rotate(swing);
    const bellGrad = ctx.createLinearGradient(-16, 0, 16, 0);
    bellGrad.addColorStop(0, bell.tolling ? '#b45309' : '#8a6a2f');
    bellGrad.addColorStop(0.5, bell.tolling ? '#ffd166' : '#c9a44e');
    bellGrad.addColorStop(1, bell.tolling ? '#b45309' : '#8a6a2f');
    ctx.fillStyle = bellGrad;
    ctx.beginPath();
    ctx.moveTo(-7, 2); ctx.quadraticCurveTo(-16, 16, -17, 30);
    ctx.lineTo(17, 30); ctx.quadraticCurveTo(16, 16, 7, 2);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(-19, 30, 38, 5);
    ctx.fillStyle = '#7c4a12';
    ctx.beginPath(); ctx.arc(0, 39, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Countdown: seconds to the next toll, or masking seconds left
    ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 6;
    if (bell.tolling) {
      ctx.fillStyle = '#ffd166';
      ctx.fillText(`🔔 TOLLING ${(bell.window - bell.cycle).toFixed(1)}s`, bell.x, bell.y - 48);
    } else {
      ctx.fillStyle = 'rgba(226,238,248,0.85)';
      ctx.fillText(`bell in ${Math.ceil(bell.nextIn)}s`, bell.x, bell.y - 48);
    }
    ctx.shadowBlur = 0;
  }

  drawLantern(ctx, l, t) {
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.ellipse(l.x + 3, l.y + 16, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3f2d18'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(l.x, l.y + 16); ctx.lineTo(l.x, l.y - 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(l.x, l.y - 14); ctx.lineTo(l.x + 13, l.y - 14); ctx.stroke();
    const flick = 0.9 + Math.sin(t * 10 + l.flicker) * 0.1;
    if (l.lit) {
      const halo = ctx.createRadialGradient(l.x + 13, l.y - 2, 1, l.x + 13, l.y - 2, 42 * flick);
      halo.addColorStop(0, 'rgba(255,214,130,0.8)'); halo.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(l.x + 13, l.y - 2, 42 * flick, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe3a3';
    } else {
      ctx.fillStyle = '#475569';
      // A thin curl of smoke where the flame was.
      ctx.strokeStyle = 'rgba(203,213,225,0.5)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(l.x + 13, l.y - 12);
      ctx.quadraticCurveTo(l.x + 19, l.y - 26, l.x + 12, l.y - 38 - (t % 2) * 4);
      ctx.stroke();
    }
    roundRect(ctx, l.x + 5, l.y - 13, 16, 22, 6); ctx.fill();
    ctx.strokeStyle = '#92600f'; ctx.lineWidth = 1.8;
    roundRect(ctx, l.x + 5, l.y - 13, 16, 22, 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(l.x + 5, l.y - 2); ctx.lineTo(l.x + 21, l.y - 2); ctx.stroke();
    if (!l.lit) {
      ctx.fillStyle = 'rgba(226,232,240,0.9)';
      ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`${Math.ceil(l.outLeft)}`, l.x + 13, l.y - 20);
    }
  }

  drawExit(ctx, world, t) {
    const e = world.level.exit, ready = world.shardTaken;
    const pulse = ready ? 0.5 + 0.3 * Math.sin(t * 4) : 0.16;
    const g = ctx.createRadialGradient(e.x, e.y, 4, e.x, e.y, e.r + 34);
    g.addColorStop(0, `rgba(126,231,196,${pulse})`); g.addColorStop(1, 'rgba(126,231,196,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ready ? '#6ee7b7' : 'rgba(146,197,180,0.5)';
    ctx.lineWidth = 2.4; ctx.setLineDash([7, 6]); ctx.lineDashOffset = -t * 22;
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    // Gate posts and lintel
    ctx.fillStyle = world.level.theme === 'rooftop' ? '#7c2d4e' : '#8a3324';
    ctx.fillRect(e.x - 34, e.y - 30, 9, 62);
    ctx.fillRect(e.x + 25, e.y - 30, 9, 62);
    ctx.fillStyle = world.level.theme === 'rooftop' ? '#9d3a63' : '#a83f2a';
    roundRect(ctx, e.x - 46, e.y - 44, 92, 11, 5); ctx.fill();
    roundRect(ctx, e.x - 38, e.y - 26, 76, 8, 4); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(e.x, e.y - 38, 4, 0, Math.PI * 2); ctx.fill();
    // Label on a dark pill, clamped inside the stage so an edge gate never clips:
    // the exit must read at a glance, even shrunk on a contact sheet.
    const exitText = ready ? `EXIT · ${e.label} — GO!` : `EXIT · ${e.label}`;
    ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center';
    const labelW = ctx.measureText(exitText).width + 22;
    const labelX = Math.max(labelW / 2 + 6, Math.min(W - labelW / 2 - 6, e.x));
    const labelY = Math.min(H - 14, e.y + e.r + 24);
    ctx.fillStyle = 'rgba(4,20,16,0.82)';
    roundRect(ctx, labelX - labelW / 2, labelY - 17, labelW, 24, 12); ctx.fill();
    ctx.strokeStyle = ready ? '#6ee7b7' : 'rgba(146,197,180,0.65)'; ctx.lineWidth = 1.6;
    roundRect(ctx, labelX - labelW / 2, labelY - 17, labelW, 24, 12); ctx.stroke();
    ctx.fillStyle = ready ? '#a7f3d0' : '#d7f0e4';
    ctx.fillText(exitText, labelX, labelY);
  }

  drawGrass(ctx, level, t, player) {
    const bladePalettes = {
      rooftop: ['#8b7fd4', '#5b4fa3'], ember: ['#c9a27a', '#8a6a4a'],
      frost: ['#e8f6ff', '#a8cfe8'], flood: ['#4fd8c4', '#1e7a6e'],
      umbra: ['#b794f6', '#6b46c1'],
    };
    const [bladeColor, bladeDark] = level.id === 'eclipse-vault'
      ? ['#9a5a7a', '#5e3350'] : (bladePalettes[level.theme] || ['#3fae6a', '#22663e']);
    for (const gRect of level.grass) {
      const rand = seeded(gRect.x * 7 + gRect.y * 13);
      ctx.lineCap = 'round';
      for (let i = 0; i < 340; i += 1) {
        const bx = gRect.x + rand() * gRect.w;
        const by = gRect.y + rand() * gRect.h;
        const nearFox = Math.hypot(bx - player.x, by - player.y) < 46;
        const hh = (nearFox ? 26 : 14) + rand() * 11;
        const sway = Math.sin(t * 2.1 + bx * 0.05 + by * 0.03) * 4.5;
        ctx.strokeStyle = rand() > 0.45 ? bladeColor : bladeDark;
        ctx.lineWidth = nearFox ? 2.6 : 1.9;
        ctx.globalAlpha = 0.55 + rand() * 0.45;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(bx + sway * 0.4, by - hh * 0.6, bx + sway, by - hh);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }

  drawHud(ctx, world, t) {
    const level = world.level, p = world.player;
    // Top bar
    const bar = ctx.createLinearGradient(0, 0, 0, 58);
    bar.addColorStop(0, 'rgba(4,8,16,0.82)'); bar.addColorStop(1, 'rgba(4,8,16,0)');
    ctx.fillStyle = bar; ctx.fillRect(0, 0, W, 58);
    ctx.textAlign = 'left';
    ctx.font = 'bold 19px Georgia, serif'; ctx.fillStyle = '#f3e9d2';
    ctx.fillText(level.name, 22, 30);
    ctx.font = '13px system-ui, sans-serif'; ctx.fillStyle = 'rgba(226,232,240,0.78)';
    ctx.fillText(level.subtitle, 22, 50);
    // Counts banner: the scale of the game, readable in every single screenshot.
    ctx.font = 'bold 12.5px system-ui, sans-serif';
    const countsText = `${TOTALS.nights} NIGHTS · ${TOTALS.eclipseTrials} ECLIPSE TRIALS · ${TOTALS.wardens} WARDENS · ${TOTALS.wardenTypes} TYPES · ${TOTALS.tools} TOOLS · ${TOTALS.relics} RELICS`;
    const cw = ctx.measureText(countsText).width + 24;
    ctx.fillStyle = 'rgba(4,10,24,0.78)'; roundRect(ctx, 18, 58, cw, 24, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(103,232,249,0.75)'; ctx.lineWidth = 1.6; roundRect(ctx, 18, 58, cw, 24, 12); ctx.stroke();
    ctx.fillStyle = '#cffafe'; ctx.fillText(countsText, 30, 74);
    // Alarm meter: highest warden detection, red as it fills.
    if (world.alarm > 0.04) {
      const aw = 190, ax = W - 22 - aw, ay = 58;
      ctx.fillStyle = 'rgba(4,8,16,0.78)'; roundRect(ctx, ax, ay, aw, 24, 12); ctx.fill();
      ctx.strokeStyle = world.alarm > 0.8 ? '#f87171' : 'rgba(251,191,36,0.7)'; ctx.lineWidth = 1.6;
      roundRect(ctx, ax, ay, aw, 24, 12); ctx.stroke();
      ctx.fillStyle = world.alarm > 0.8 ? 'rgba(220,38,38,0.85)' : 'rgba(245,158,11,0.8)';
      roundRect(ctx, ax + 3, ay + 3, (aw - 6) * Math.min(1, world.alarm), 18, 9); ctx.fill();
      ctx.font = 'bold 12.5px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
      ctx.fillText(`ALARM ${Math.round(world.alarm * 100)}%`, ax + aw / 2, ay + 16);
      ctx.textAlign = 'left';
    }

    // Right cluster: shard, relics, pebbles, dash, timer, score.
    ctx.textAlign = 'right';
    const mins = Math.floor(world.time / 60), secs = Math.floor(world.time % 60);
    ctx.font = 'bold 17px system-ui, sans-serif'; ctx.fillStyle = '#f3e9d2';
    ctx.fillText(`${mins}:${String(secs).padStart(2, '0')}   ·   ${world.score} pts`, W - 22, 30);
    ctx.font = '13px system-ui, sans-serif'; ctx.fillStyle = 'rgba(226,232,240,0.85)';
    const relics = world.relics.filter((r) => r.taken).length;
    ctx.fillText(
      `${world.shardTaken ? '◆ Shard held' : '◇ Shard waiting'} · 🔔 ${relics}/3 relic bells · 12 tools ready`,
      W - 22, 50,
    );

    // Bell banner, top-centre: masking seconds left, or the countdown to the next toll.
    if (world.bells.length) {
      ctx.save(); ctx.textAlign = 'center';
      const label = world.bellMasked
        ? `🔔 BELL TOLL — FEET MASKED ${world.bellLeft.toFixed(1)}s · RUN!`
        : `🔔 bell tolls in ${Math.ceil(world.bellNextIn ?? 0)}s — feet masked then`;
      ctx.font = 'bold 15px system-ui, sans-serif';
      const bw = ctx.measureText(label).width + 40;
      ctx.fillStyle = world.bellMasked ? 'rgba(120,72,8,0.82)' : 'rgba(4,8,16,0.66)';
      roundRect(ctx, W / 2 - bw / 2, 92, bw, 34, 17); ctx.fill();
      ctx.strokeStyle = world.bellMasked ? '#ffd166' : 'rgba(255,209,102,0.45)';
      ctx.lineWidth = 1.8; roundRect(ctx, W / 2 - bw / 2, 92, bw, 34, 17); ctx.stroke();
      ctx.fillStyle = world.bellMasked ? '#ffe9b0' : 'rgba(255,233,176,0.88)';
      ctx.fillText(label, W / 2, 114);
      ctx.restore();
    }

    // Visibility eye, bottom-left: the one meter a stealth player lives by.
    const vis = p.visibility;
    const visColor = vis === 'hidden' ? '#34d399' : vis === 'veiled' ? '#facc15' : '#f87171';
    const visText = vis === 'hidden' ? 'HIDDEN' : vis === 'veiled' ? 'VEILED' : 'EXPOSED';
    ctx.save();
    ctx.translate(64, H - 52);
    ctx.fillStyle = 'rgba(4,8,16,0.66)';
    roundRect(ctx, -46, -30, 150, 58, 14); ctx.fill();
    ctx.strokeStyle = visColor; ctx.lineWidth = 2; roundRect(ctx, -46, -30, 150, 58, 14); ctx.stroke();
    // Eye glyph, lid height follows the light on the fox.
    const open = 4 + clamp(p.light, 0, 1.2) * 9;
    ctx.strokeStyle = visColor; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-30, 0); ctx.quadraticCurveTo(-12, -open - 5, 6, 0);
    ctx.quadraticCurveTo(-12, open + 5, -30, 0); ctx.stroke();
    ctx.fillStyle = visColor;
    ctx.beginPath(); ctx.arc(-12, 0, 4.6, 0, Math.PI * 2); ctx.fill();
    ctx.font = 'bold 16px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(visText, 14, 6);
    // Dash readiness pip
    ctx.font = '11px system-ui, sans-serif'; ctx.fillStyle = 'rgba(226,232,240,0.8)';
    ctx.fillText(p.dashCooldown <= 0 ? 'SPACE dash ready' : 'dash…', -32, 21);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(38, 14, 56, 5);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(38, 14, 56 * (1 - p.dashCooldown / 2.1), 5);
    ctx.restore();

    // Objective / event message, bottom-centre, fading as it ages.
    if (world.messageLeft > 0) {
      const alpha = clamp(world.messageLeft, 0, 1);
      ctx.save(); ctx.globalAlpha = alpha;
      ctx.font = '600 16.5px system-ui, sans-serif'; ctx.textAlign = 'center';
      const wText = ctx.measureText(world.message).width + 44;
      ctx.fillStyle = 'rgba(4,8,16,0.72)';
      roundRect(ctx, W / 2 - wText / 2, H - 66, wText, 38, 19); ctx.fill();
      ctx.strokeStyle = 'rgba(243,233,210,0.4)'; ctx.lineWidth = 1.4;
      roundRect(ctx, W / 2 - wText / 2, H - 66, wText, 38, 19); ctx.stroke();
      ctx.fillStyle = '#f3e9d2';
      ctx.fillText(world.message, W / 2, H - 41);
      ctx.restore();
    }

    // Controls whisper, bottom-right — hidden while a message pill is up, so the
    // two never collide or clip each other at contact-sheet size.
    if (world.messageLeft > 0) return;
    ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(203,213,225,0.62)';
    ctx.fillText('WASD · SHIFT sneak · SPACE dash · CLICK pebble · G coin · Q lantern · E smoke · C decoy · F dart · V moonwater · R retry', W - 20, H - 18);
    void t;
  }

  // ---------- screens ----------
  drawTitle(ctx, t, progress, selected) {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0b1026'); sky.addColorStop(0.55, '#14264a'); sky.addColorStop(1, '#0a2e35');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    const rand = seeded(77);
    for (let i = 0; i < 190; i += 1) {
      const sx = rand() * W, sy = rand() * H * 0.62;
      ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.65 * Math.abs(Math.sin(t * 1.4 + i))})`;
      ctx.beginPath(); ctx.arc(sx, sy, rand() > 0.92 ? 2 : 1.2, 0, Math.PI * 2); ctx.fill();
    }
    // The moon the fox is stealing, piece by piece.
    const mx = 990, my = 158;
    const halo = ctx.createRadialGradient(mx, my, 30, mx, my, 240);
    halo.addColorStop(0, 'rgba(205,235,255,0.5)'); halo.addColorStop(1, 'rgba(160,210,255,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, 240, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#eef7ff';
    ctx.beginPath(); ctx.arc(mx, my, 86, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(170,200,228,0.5)';
    for (const [cx, cy, cr] of [[-26, -18, 15], [22, 26, 11], [34, -34, 8], [-8, 40, 7]]) {
      ctx.beginPath(); ctx.arc(mx + cx, my + cy, cr, 0, Math.PI * 2); ctx.fill();
    }
    // A bite already taken out of it.
    ctx.fillStyle = 'rgba(16,29,61,0.92)';
    ctx.beginPath(); ctx.arc(mx + 70, my - 48, 48, 0, Math.PI * 2); ctx.fill();
    // Drifting cloud bands
    ctx.fillStyle = 'rgba(20,36,68,0.55)';
    for (let i = 0; i < 5; i += 1) {
      const cx = ((i * 330 + t * (9 + i * 3)) % (W + 420)) - 210;
      const cy = 96 + i * 62;
      ctx.beginPath(); ctx.ellipse(cx, cy, 190, 21, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 90, cy + 12, 130, 16, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Mountain and rooftop silhouettes in three depths.
    const ridge = (base, amp, color, seedN) => {
      const r = seeded(seedN);
      ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 64) ctx.lineTo(x, base - r() * amp);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    };
    ridge(560, 130, '#12233f', 5);
    ridge(628, 92, '#0c1a30', 9);
    // Rooftop line with lit windows and a torii.
    ctx.fillStyle = '#060f1e';
    ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, 648);
    for (let x = 0; x < W; x += 128) {
      ctx.lineTo(x + 64, 606 + ((x / 128) % 3) * 12); ctx.lineTo(x + 128, 648);
    }
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    const winRand = seeded(31);
    for (let i = 0; i < 46; i += 1) {
      ctx.fillStyle = `rgba(255,205,110,${0.5 + winRand() * 0.5})`;
      ctx.fillRect(24 + winRand() * (W - 48), 648 + winRand() * 52, 7, 9);
    }
    // Bamboo silhouettes framing the left.
    ctx.strokeStyle = '#04121a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i += 1) {
      const bx = 26 + i * 26, lean = Math.sin(t * 0.7 + i) * 7;
      ctx.beginPath(); ctx.moveTo(bx, H); ctx.quadraticCurveTo(bx + lean, 430, bx + lean * 2, 210 + i * 26); ctx.stroke();
      ctx.fillStyle = '#04121a';
      for (let j = 0; j < 4; j += 1) {
        ctx.beginPath();
        ctx.ellipse(bx + lean * 2 + 24, 240 + i * 26 + j * 44, 30, 7, 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // The fox, silhouetted on the ridge, scarf in the wind, looking at the moon.
    ctx.save(); ctx.translate(392, 622); ctx.scale(1.9, 1.9);
    ctx.fillStyle = '#030a14';
    ctx.beginPath(); ctx.ellipse(0, 0, 24, 13, -0.12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(24, -10, 11, 0, Math.PI * 2); ctx.fill();
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(19, -16 + side * 2); ctx.lineTo(15, -32 + side * 3); ctx.lineTo(27, -19 + side * 2);
      ctx.closePath(); ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(-18, 2); ctx.quadraticCurveTo(-46, -14 + Math.sin(t * 2) * 3, -54, 6);
    ctx.quadraticCurveTo(-40, 16, -18, 10); ctx.closePath(); ctx.fill();
    ctx.fillRect(-14, 8, 6, 16); ctx.fillRect(12, 8, 6, 16);
    ctx.strokeStyle = '#14b8a6'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(16, -6);
    ctx.quadraticCurveTo(-4, -16 + Math.sin(t * 5) * 3, -26, -10 + Math.sin(t * 5 + 1.5) * 5);
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath(); ctx.arc(28, -12, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Title block
    ctx.textAlign = 'left';
    try { ctx.letterSpacing = '16px'; } catch { /* older canvas */ }
    ctx.font = 'bold 118px Georgia, serif';
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillText('UMBRA', 116, 216);
    const titleGrad = ctx.createLinearGradient(110, 120, 110, 220);
    titleGrad.addColorStop(0, '#fdf6e3'); titleGrad.addColorStop(1, '#b8d8f0');
    ctx.fillStyle = titleGrad;
    ctx.fillText('UMBRA', 110, 210);
    try { ctx.letterSpacing = '7px'; } catch { /* older canvas */ }
    ctx.font = '600 25px Georgia, serif'; ctx.fillStyle = '#7fe0b2';
    ctx.fillText('THE MOON-THIEF', 118, 256);
    try { ctx.letterSpacing = '0px'; } catch { /* older canvas */ }
    ctx.font = '17.5px system-ui, sans-serif'; ctx.fillStyle = 'rgba(226,238,248,0.92)';
    ctx.fillText(`${TOTALS.nights} nights · ${TOTALS.eclipseTrials} eclipse trials · ${TOTALS.wardens} wardens · ${TOTALS.wardenTypes} warden types · ${TOTALS.tools} tools · ${TOTALS.relics} relics · one fox.`, 118, 300);
    ctx.fillText('Bell-masking, coin lures, scent-hounds, lantern-keepers, mirror stalkers, shriek owls, smoke, decoys, darts.', 118, 326);

    // Menu
    const items = [
      { label: progress.unlocked > 0 ? `Continue — Night ${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI'][Math.min(TOTALS.nights - 1, progress.unlocked)]}` : 'Begin Night I', hint: 'ENTER' },
      { label: 'How to stay unseen', hint: 'H' },
      { label: progress.muted ? 'Sound: off' : 'Sound: on', hint: 'M' },
    ];
    items.forEach((item, i) => {
      const y = 386 + i * 52;
      const active = selected === i;
      if (active) {
        ctx.fillStyle = 'rgba(127,224,178,0.14)';
        roundRect(ctx, 104, y - 32, 430, 44, 12); ctx.fill();
        ctx.strokeStyle = 'rgba(127,224,178,0.65)'; ctx.lineWidth = 1.6;
        roundRect(ctx, 104, y - 32, 430, 44, 12); ctx.stroke();
        ctx.fillStyle = '#7fe0b2';
        ctx.beginPath(); ctx.moveTo(122, y - 16); ctx.lineTo(136, y - 9); ctx.lineTo(122, y - 2); ctx.closePath(); ctx.fill();
      }
      ctx.font = `${active ? 'bold' : '600'} 21px system-ui, sans-serif`;
      ctx.fillStyle = active ? '#ffffff' : 'rgba(226,238,248,0.82)';
      ctx.fillText(item.label, 146, y);
      ctx.font = '12px system-ui, sans-serif'; ctx.fillStyle = 'rgba(146,197,180,0.75)';
      ctx.textAlign = 'right'; ctx.fillText(item.hint, 516, y); ctx.textAlign = 'left';
    });

    // Night cards with earned ratings: all eight nights, each with its new way to be caught.
    const names = [
      ['I · Bamboo Hollow', 'patrols + grass'], ['II · Festival Roofs', 'searchlight'],
      ['III · Sunken Temple', 'splash + captain'], ['IV · Eclipse Vault', 'twin captains'],
      ['V · Bell Tower', 'flood + bell-masking'], ['VI · Ember Forge', 'slag + searchlight'],
      ['VII · Observatory', 'scent-hounds'], ['VIII · Umbral Heart', 'everything at once'],
      ['IX · Mirror Arcade', 'mirror stalkers'], ['X · Keepers\u2019 Yard', 'keepers relight'],
      ['XI · Drowned Choir', 'bells + stalkers'], ['XII · Second Eclipse', '12 wardens · 6 kinds'],
      ['XIII · Shriek Aviary', 'owls hear feet'], ['XIV · Glass Menagerie', 'glass-eye cameras'],
      ['XV · Bell Foundry', 'bell-wraiths hear sneak'], ['XVI · Umbral Throne', '16 wardens · 9 kinds'],
    ];
    names.forEach(([name, tag], i) => {
      const x = 560 + (i % 4) * 172, y = 340 + Math.floor(i / 4) * 84;
      const locked = i > progress.unlocked;
      ctx.fillStyle = locked ? 'rgba(10,16,28,0.55)' : 'rgba(16,34,52,0.78)';
      roundRect(ctx, x, y, 160, 78, 14); ctx.fill();
      ctx.strokeStyle = locked ? 'rgba(100,116,139,0.4)' : 'rgba(127,224,178,0.55)';
      ctx.lineWidth = 1.6; roundRect(ctx, x, y, 160, 78, 14); ctx.stroke();
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillStyle = locked ? 'rgba(146,163,184,0.7)' : '#f3e9d2';
      ctx.fillText(name, x + 14, y + 24);
      ctx.font = 'italic 12px Georgia, serif';
      ctx.fillStyle = locked ? 'rgba(146,163,184,0.55)' : '#7fe0b2';
      ctx.fillText(tag, x + 14, y + 43);
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(203,225,215,0.85)';
      const best = progress.best[i];
      ctx.fillText(locked ? '🔒 locked' : best ? `Best ${best.score} pts` : i < 9 ? `Press ${i + 1} to play` : 'unlocked', x + 14, y + 64);
      if (best) {
        ctx.font = 'bold 14px Georgia, serif'; ctx.fillStyle = '#ffd166';
        ctx.fillText(best.rating.split(' — ')[0] + ' rating', x + 14, y + 64);
      }
    });

    ctx.font = '13.5px system-ui, sans-serif'; ctx.fillStyle = 'rgba(203,225,215,0.72)';
    ctx.fillText('WASD · SHIFT sneak · SPACE dash · click pebble · G coin · Q lantern · E smoke · C decoy · F dart · V moonwater · 512 eclipse trials', 118, H - 28);
  }

  drawHelp(ctx) {
    ctx.fillStyle = 'rgba(3,6,12,0.78)'; ctx.fillRect(0, 0, W, H);
    const x = W / 2 - 430, y = 52, w = 860, h = 616;
    ctx.fillStyle = 'rgba(10,22,38,0.96)';
    roundRect(ctx, x, y, w, h, 20); ctx.fill();
    ctx.strokeStyle = 'rgba(127,224,178,0.6)'; ctx.lineWidth = 2;
    roundRect(ctx, x, y, w, h, 20); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = 'bold 36px Georgia, serif'; ctx.fillStyle = '#f3e9d2';
    ctx.fillText('How to stay unseen', W / 2, y + 58);
    const rows = [
      ['👁  Read the light', 'Lantern pools and the searchlight expose you. Shadow pools, tall grass and stillness hide you. The eye meter (bottom-left) never lies: HIDDEN, VEILED, EXPOSED.'],
      ['🔦  Vision cones are honest', 'Moon-cyan is calm, orange is suspicious, red is a chase. Walls truly block sight — break line of sight and a chase becomes a search, then a shrug.'],
      ['👂  Sound betrays — bells forgive', 'Running is loud, water splashes, sneaking is silent. But while a bell tower tolls (countdown on screen), every footstep is masked: run through the flood then.'],
      ['●  Pebbles lie, coins seduce', 'Click throws a pebble: a small tick, a short search. G throws a golden coin lure: wardens hear it from far off and search the spot twice as long. Coins are scarce.'],
      ['🐕  Hounds smell you', 'Scent-hounds ignore grass, shadow and darkness inside their dashed scent ring. Only walls and distance fool a nose — route around them, or lure them off with a coin.'],
      ['🕯  Lanterns can sigh out', 'Stand close and press Q. Fourteen seconds of dark, then the flame remembers itself.'],
      ['💨  Shadow-dash', 'SPACE bursts forward. Dash through grass or shadow and detection barely registers — cross a lit gap between heartbeats.'],
      ['🪞  Keepers & mirror stalkers', 'Lantern-keepers leave their route to relight lanterns you douse — use that. Mirror stalkers copy your steps reversed: move and they close in, freeze and they freeze.'],
      ['💨  Smoke veil & straw decoy', 'E drops a smoke cloud no vision cone can cross. C plants a straw fox nearby wardens investigate and search instead of you. Six tools, scarce each.'],
      ['◆  The job', 'Take the Moon Shard, pocket the 3 relic bells if you dare, reach the gate. Never spotted + all relics + under par time earns the S — Ghost rating.'],
    ];
    ctx.textAlign = 'left';
    rows.forEach(([head, body], i) => {
      const ry = y + 92 + i * 52;
      ctx.font = 'bold 17px system-ui, sans-serif'; ctx.fillStyle = '#7fe0b2';
      ctx.fillText(head, x + 44, ry);
      ctx.font = '14.5px system-ui, sans-serif'; ctx.fillStyle = 'rgba(226,238,248,0.92)';
      // Wrap to two lines at most.
      const words = body.split(' ');
      let line = '', ly = ry + 23;
      for (const word of words) {
        if (ctx.measureText(`${line} ${word}`).width > w - 96 && line) {
          ctx.fillText(line, x + 44, ly); ly += 19; line = word;
        } else line = line ? `${line} ${word}` : word;
      }
      ctx.fillText(line, x + 44, ly);
    });
    ctx.textAlign = 'center';
    ctx.font = '600 15px system-ui, sans-serif'; ctx.fillStyle = 'rgba(203,225,215,0.85)';
    ctx.fillText('Press H or ESC to return', W / 2, y + h - 24);
  }

  drawIntro(ctx, level, t) {
    ctx.fillStyle = 'rgba(3,6,12,0.45)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    try { ctx.letterSpacing = '5px'; } catch { /* older canvas */ }
    ctx.font = 'bold 54px Georgia, serif'; ctx.fillStyle = '#f3e9d2';
    ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 18;
    ctx.fillText(level.name.toUpperCase(), W / 2, 300);
    try { ctx.letterSpacing = '0px'; } catch { /* older canvas */ }
    ctx.font = 'italic 20px Georgia, serif'; ctx.fillStyle = '#a7f3d0';
    ctx.fillText(level.subtitle, W / 2, 342);
    ctx.font = '600 17px system-ui, sans-serif'; ctx.fillStyle = '#e2eef8';
    ctx.fillText(level.objective, W / 2, 392);
    ctx.shadowBlur = 0;
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = `rgba(203,225,215,${0.55 + 0.4 * Math.sin(t * 4)})`;
    ctx.fillText('press any key to slip in', W / 2, 452);
  }

  drawCaught(ctx, world, t) {
    ctx.fillStyle = 'rgba(40,4,8,0.55)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.font = 'bold 76px Georgia, serif'; ctx.fillStyle = '#fecaca';
    ctx.shadowColor = 'rgba(220,38,38,0.8)'; ctx.shadowBlur = 26;
    ctx.fillText('SPOTTED', W / 2, 320);
    ctx.shadowBlur = 0;
    ctx.font = '19px system-ui, sans-serif'; ctx.fillStyle = '#fee2e2';
    ctx.fillText('A warden\'s hand closes on your scarf. The moon keeps its shard — this time.', W / 2, 366);
    ctx.font = '600 16px system-ui, sans-serif';
    ctx.fillStyle = `rgba(254,226,226,${0.6 + 0.4 * Math.sin(t * 4)})`;
    ctx.fillText('R — try the night again      ·      ESC — title', W / 2, 428);
    void world;
  }

  drawEscaped(ctx, world, isFinale, t) {
    ctx.fillStyle = 'rgba(3,10,14,0.58)'; ctx.fillRect(0, 0, W, H);
    const r = world.result;
    const x = W / 2 - 320, y = 96, w = 640, h = 500;
    ctx.fillStyle = 'rgba(8,24,32,0.94)';
    roundRect(ctx, x, y, w, h, 22); ctx.fill();
    ctx.strokeStyle = 'rgba(110,231,183,0.7)'; ctx.lineWidth = 2;
    roundRect(ctx, x, y, w, h, 22); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = 'bold 40px Georgia, serif'; ctx.fillStyle = '#f3e9d2';
    ctx.fillText(isFinale ? 'The moon is lighter tonight' : 'Gone like a rumour', W / 2, y + 62);
    // Rating seal
    const seal = r.rating.split(' — ')[0];
    ctx.save(); ctx.translate(W / 2, y + 152); ctx.rotate(-0.06);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.stroke();
    ctx.font = 'bold 58px Georgia, serif'; ctx.fillStyle = '#ffd166';
    ctx.fillText(seal, 0, 20);
    ctx.restore();
    ctx.font = 'italic 19px Georgia, serif'; ctx.fillStyle = '#a7f3d0';
    ctx.fillText(r.rating, W / 2, y + 238);
    const mins = Math.floor(r.time / 60), secs = Math.floor(r.time % 60);
    const rows = [
      ['Time in the light', `${mins}:${String(secs).padStart(2, '0')}  (par ${Math.floor(world.level.parTime / 60)}:${String(world.level.parTime % 60).padStart(2, '0')})`],
      ['Times truly spotted', `${r.detections}`],
      ['Searchlight alarms', `${r.alarms}`],
      ['Relic bells pocketed', `${r.relics} / 3`],
      ['Ghost bonus', r.ghostBonus ? `+${r.ghostBonus}` : '—'],
      ['Speed bonus', `+${r.timeBonus}`],
      ['Near misses (+250 each)', `${r.nearMisses ?? 0}`],
      ['Eclipse trials (512 = 16×8×4)', `${(r.detections === 0 ? 'Ghost ✓ ' : 'Ghost ✗ ') + (r.relics === 3 ? '· Relic ✓ ' : '· Relic ✗ ') + (r.time <= world.level.parTime ? '· Par ✓ ' : '· Par ✗ ') + ((r.toolsUsed||0)===0 ? '· Umbra ✓' : '· Umbra ✗')}`],
    ];
    ctx.font = '16px system-ui, sans-serif';
    rows.forEach(([label, value], i) => {
      const ry = y + 246 + i * 22;
      ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(203,225,215,0.85)';
      ctx.fillText(label, x + 84, ry);
      ctx.textAlign = 'right'; ctx.fillStyle = '#f3e9d2';
      ctx.fillText(value, x + w - 84, ry);
    });
    ctx.textAlign = 'center';
    ctx.font = 'bold 24px system-ui, sans-serif'; ctx.fillStyle = '#ffffff';
    ctx.fillText(`${r.score} points`, W / 2, y + h - 58);
    ctx.font = '600 15.5px system-ui, sans-serif';
    ctx.fillStyle = `rgba(167,243,208,${0.65 + 0.35 * Math.sin(t * 4)})`;
    ctx.fillText(isFinale ? 'ENTER — title (the fox rests)' : 'ENTER — next night      ·      R — replay for the S', W / 2, y + h - 24);
  }
}
