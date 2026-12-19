// UMBRA — The Moon-Thief. A complete stealth game in sixteen nights — 176 wardens of 9 types,
// 136 lanterns, 11 searchlights, 16 bell towers, 12 tools, 512 eclipse trials, one fox: read lantern light and shadow, freeze
// in tall grass under a warden's stare, lie with pebbles, seduce with golden coin lures, run
// masked under a tolling bell, route around scent-hounds, blow out lanterns, shadow-dash
// through lit gaps, steal each Moon Shard and leave unseen for the Ghost rating.
// Keyboard and mouse, offline, no assets — art and sound are generated in code.

import { World, EVENT } from './world.js';
import { Renderer } from './render.js';
import { NightAudio } from './audio.js';
import { LEVELS, STAGE } from './levels.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const renderer = new Renderer();
const audio = new NightAudio();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

// Progress survives between visits: unlocked nights, best score and rating per night.
const progress = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem('umbra-progress') || '{}');
    return { unlocked: saved.unlocked || 0, best: saved.best || {}, muted: !!saved.muted };
  } catch { return { unlocked: 0, best: {}, muted: false }; }
})();
function saveProgress() {
  try { localStorage.setItem('umbra-progress', JSON.stringify(progress)); } catch { /* private mode */ }
}
if (progress.muted) audio.muted = true;

let screen = 'title'; // title | help | intro | play | paused | caught | escaped
let menuIndex = 0;
let world = new World(0);
let titleTime = 0;
let introLeft = 0;
let shake = 0;

if (shot) {
  if (shot === 'title') { screen = 'title'; titleTime = 14.2; progress.unlocked = LEVELS.length - 1; }
  else {
    const staged = stageShot(shot);
    world = staged.world;
    screen = staged.screen;
  }
}

const keys = new Set();
const mouse = { x: STAGE.width / 2, y: STAGE.height / 2, down: false };
let dashQueued = false;
let stepSoundLeft = 0;

function announce(text) { if (statusEl) statusEl.textContent = text; }

function startNight(index) {
  world = new World(index);
  screen = 'intro';
  introLeft = 3.2;
  announce(`${LEVELS[index].name}. ${LEVELS[index].objective}`);
}

function toTitle() { screen = 'title'; menuIndex = 0; }

function handleEvents(events) {
  if (events & EVENT.PEBBLE_LAND) audio.pebble();
  if (events & EVENT.COIN_LAND) { audio.coin(); renderer.burst(world.player.x, world.player.y - 8, '#ffd166', 8); }
  if (events & EVENT.BELL_TOLL) audio.bell();
  if (events & EVENT.RELIC) { audio.relic(); renderer.burst(world.player.x, world.player.y, '#ffd166', 18); }
  if (events & EVENT.SHARD) { audio.shard(); renderer.burst(world.level.shard.x, world.level.shard.y, '#bfe6ff', 34); }
  if (events & EVENT.SUSPICIOUS) audio.suspicious();
  if (events & EVENT.ALERT) { audio.alert(); shake = Math.max(shake, 5); }
  if (events & EVENT.DASH) audio.dash();
  if (events & EVENT.SPLASH) audio.splash();
  if (events & EVENT.CAUGHT) { audio.caught(); shake = 11; screen = 'caught'; announce('Spotted. Press R to try the night again.'); }
  if (events & EVENT.ESCAPED) {
    audio.escaped();
    renderer.burst(world.player.x, world.player.y, '#6ee7b7', 42);
    screen = 'escaped';
    const idx = world.levelIndex;
    progress.unlocked = Math.max(progress.unlocked, Math.min(LEVELS.length - 1, idx + 1));
    const prev = progress.best[idx];
    if (!prev || world.result.score > prev.score) {
      progress.best[idx] = { score: world.result.score, rating: world.result.rating };
    }
    saveProgress();
    announce(`Escaped. Rating ${world.result.rating}, ${world.result.score} points.`);
  }
}

function currentInput() {
  const dx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
  const dy = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
  const input = {
    dx, dy,
    sneak: keys.has('shift'),
    run: keys.has('control') || keys.has('alt'),
    dash: dashQueued,
  };
  dashQueued = false;
  return input;
}

function update(dt) {
  titleTime += dt;
  shake = Math.max(0, shake - dt * 26);
  if (shot) return; // screenshot scenes hold their composed moment
  if (screen === 'intro') {
    introLeft -= dt;
    if (introLeft <= 0) screen = 'play';
    return;
  }
  if (screen !== 'play') return;
  const events = world.step(dt, currentInput());
  handleEvents(events);
  const tension = Math.max(0, ...world.guards.map((g) => g.detection));
  audio.update(tension);
  if (world.player.moving) {
    stepSoundLeft -= dt;
    if (stepSoundLeft <= 0) {
      audio.step(world.player.sneaking);
      stepSoundLeft = world.player.running ? 0.26 : world.player.sneaking ? 0.55 : 0.38;
    }
  }
}

function draw(dt) {
  // Letterbox the 1280x720 stage into whatever window the night is played in.
  const scale = Math.min(canvas.width / STAGE.width, canvas.height / STAGE.height);
  ctx.fillStyle = '#05080f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate((canvas.width - STAGE.width * scale) / 2, (canvas.height - STAGE.height * scale) / 2);
  ctx.scale(scale, scale);
  if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  ctx.beginPath(); ctx.rect(0, 0, STAGE.width, STAGE.height); ctx.clip();

  if (screen === 'title' || screen === 'help') {
    renderer.drawTitle(ctx, titleTime, progress, menuIndex);
    if (screen === 'help') renderer.drawHelp(ctx);
  } else {
    renderer.drawGame(ctx, world, dt);
    if (screen === 'intro') renderer.drawIntro(ctx, world.level, titleTime);
    if (screen === 'caught') renderer.drawCaught(ctx, world, titleTime);
    if (screen === 'escaped') renderer.drawEscaped(ctx, world, world.levelIndex === LEVELS.length - 1, titleTime);
    if (screen === 'paused') {
      ctx.fillStyle = 'rgba(3,6,12,0.62)'; ctx.fillRect(0, 0, STAGE.width, STAGE.height);
      ctx.textAlign = 'center';
      ctx.font = 'bold 52px Georgia, serif'; ctx.fillStyle = '#f3e9d2';
      ctx.fillText('The night holds its breath', STAGE.width / 2, 330);
      ctx.font = '600 16px system-ui, sans-serif'; ctx.fillStyle = '#a7f3d0';
      ctx.fillText('P or ESC — resume      ·      R — restart night      ·      H — how to stay unseen', STAGE.width / 2, 380);
    }
  }
  ctx.restore();
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

let last = performance.now();
let accumulator = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  accumulator += dt;
  const step = 1 / 120;
  while (accumulator >= step) { update(step); accumulator -= step; }
  draw(dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---------- input ----------
function canvasToStage(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / STAGE.width, rect.height / STAGE.height);
  return {
    x: (event.clientX - rect.left - (rect.width - STAGE.width * scale) / 2) / scale,
    y: (event.clientY - rect.top - (rect.height - STAGE.height * scale) / 2) / scale,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const pos = canvasToStage(event);
  mouse.x = pos.x; mouse.y = pos.y;
});
canvas.addEventListener('mousedown', (event) => {
  audio.ensure();
  const pos = canvasToStage(event);
  mouse.x = pos.x; mouse.y = pos.y;
  if (screen === 'intro') { screen = 'play'; return; }
  if (screen === 'play') {
    if (event.button === 2) { // right-click: the golden coin lure
      if (world.throwCoin(pos.x, pos.y)) announce('Coin lure thrown.');
      else if (world.coinsLeft <= 0) world.say('No coin lures left — greed has done all it can.');
    } else if (world.throwPebble(pos.x, pos.y)) announce('Pebble thrown.');
    else if (world.pebblesLeft <= 0) { world.say('No pebbles left — your feet must do the lying now.'); }
  }
});

canvas.addEventListener('contextmenu', (event) => event.preventDefault());

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  audio.ensure();
  if (event.repeat) { keys.add(key === ' ' ? 'space' : key); return; }
  keys.add(key === ' ' ? 'space' : key);
  if (key === 'shift') keys.add('shift');
  if (key === 'control') keys.add('control');

  if (key === 'm') {
    progress.muted = audio.toggleMute();
    saveProgress();
    return;
  }
  if (screen === 'title') {
    if (key === 'arrowdown' || key === 's') menuIndex = (menuIndex + 1) % 3;
    else if (key === 'arrowup' || key === 'w') menuIndex = (menuIndex + 2) % 3;
    else if (key === 'h') screen = 'help';
    else if (['1', '2', '3', '4', '5', '6', '7', '8'].includes(key)) {
      const idx = Number(key) - 1;
      if (idx <= progress.unlocked) startNight(idx);
    } else if (key === 'enter' || key === ' ') {
      if (menuIndex === 0) startNight(Math.min(LEVELS.length - 1, progress.unlocked));
      else if (menuIndex === 1) screen = 'help';
      else { progress.muted = audio.toggleMute(); saveProgress(); }
    }
    return;
  }
  if (screen === 'help') {
    if (key === 'h' || key === 'escape' || key === 'enter') screen = world.state === 'playing' && world.time > 0 ? 'paused' : 'title';
    return;
  }
  if (screen === 'intro') { screen = 'play'; return; }
  if (screen === 'caught') {
    if (key === 'r' || key === 'enter') startNight(world.levelIndex);
    else if (key === 'escape') toTitle();
    return;
  }
  if (screen === 'escaped') {
    if (key === 'enter' || key === ' ') {
      if (world.levelIndex < LEVELS.length - 1) startNight(world.levelIndex + 1);
      else toTitle();
    } else if (key === 'e') { if (world.useSmoke()) announce('Smoke veil used.'); else world.say('No smoke veils left.'); }
  else if (key === 'c') { if (world.placeDecoy()) announce('Straw decoy placed.'); else world.say('No straw decoys left.'); }
  else if (key === 'f') { if (world.useDart()) announce('Nightshade dart used.'); }
  else if (key === 'v') { if (world.useVial()) announce('Moonwater vial used.'); else world.say('No moonwater vials left.'); }
  else if (key === 'r') startNight(world.levelIndex);
    else if (key === 'escape') toTitle();
    return;
  }
  if (screen === 'paused') {
    if (key === 'p' || key === 'escape') screen = 'play';
    else if (key === 'r') startNight(world.levelIndex);
    else if (key === 'h') screen = 'help';
    return;
  }
  // play
  if (key === ' ') dashQueued = true;
  else if (key === 'f') world.throwPebble(mouse.x, mouse.y);
  else if (key === 'g') {
    if (world.throwCoin(mouse.x, mouse.y)) announce('Coin lure thrown.');
    else if (world.coinsLeft <= 0) world.say('No coin lures left — greed has done all it can.');
  }
  else if (key === 'b') { if (world.useMoths()) announce('Moth swarm used.'); }
  else if (key === 'z') { if (world.useFoxfire()) announce('Foxfire lure used.'); }
  else if (key === 'x') { if (world.useInk()) announce('Ink blot used.'); }
  else if (key === 'n') { if (world.useHush()) announce('Hush bell used.'); }
  else if (key === 'e') { if (world.useSmoke()) announce('Smoke veil used.'); else world.say('No smoke veils left.'); }
  else if (key === 'c') { if (world.placeDecoy()) announce('Straw decoy placed.'); else world.say('No straw decoys left.'); }
  else if (key === 'v') { if (world.useVial()) announce('Moonwater vial used.'); else world.say('No moonwater vials left.'); }
  else if (key === 'q') {
    if (world.blowLantern()) { audio.lanternOut(); renderer.burst(world.player.x, world.player.y - 10, '#cbd5e1', 10); }
    else world.say('No lit lantern within breath\'s reach.');
  } else if (key === 'r') startNight(world.levelIndex);
  else if (key === 'p' || key === 'escape') screen = 'paused';
  else if (key === 'h') screen = 'help';
});
window.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  keys.delete(key === ' ' ? 'space' : key);
  if (key === 'shift') keys.delete('shift');
  if (key === 'control') keys.delete('control');
});

// A small handle for automated play-tests: the same state a player sees, nothing hidden.
window.__umbra = { get world() { return world; }, get screen() { return screen; }, startNight };
announce('UMBRA, the Moon-Thief. Press Enter to begin Night I, or H for how to stay unseen.');
