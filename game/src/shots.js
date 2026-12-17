// Screenshot scenes behind ?shot=title|play1|play2|play4|win. Each one puts the real simulation into
// a composed moment of actual play — the fox frozen in grass under a suspicious warden's stare,
// the festival searchlight sweeping the roofs, the temple escape scored — then lets the real
// rules run for a breath so every cone, ring and spark is the game's own.

import { World } from './world.js';

function settle(world, seconds, input = {}) {
  const dt = 1 / 60;
  for (let i = 0; i < seconds / dt; i += 1) world.step(dt, input);
}

export function stageShot(name) {
  if (name === 'play4') {
    // Night IV, the Eclipse Vault: the fox veiled in the dais shadow while twin captains
    // cross, both sentries sweep, and the searchlight hunts the centre of the vault.
    const world = new World(3);
    world.time = 96.4;
    world.player.x = 588; world.player.y = 428; world.player.facing = -0.7;
    world.relics[0].taken = true;
    world.score = 250;
    world.guards[0].x = 700; world.guards[0].y = 360; world.guards[0].facing = Math.PI;
    world.guards[0].detection = 0.46; world.guards[0].mode = 'patrol';
    world.guards[1].x = 640; world.guards[1].y = 300; world.guards[1].facing = Math.PI / 2;
    world.guards[4].x = 300; world.guards[4].y = 430; world.guards[4].facing = 0.4;
    world.guards[5].x = 980; world.guards[5].y = 300; world.guards[5].facing = Math.PI * 0.9;
    world.throwPebble(820, 470);
    settle(world, 0.55, { dx: 0, dy: 0, sneak: true });
    world.player.sneaking = true;
    world.say('Eight wardens. One eclipse. Freeze — let the light pass over you.', 9);
    return { screen: 'play', world };
  }
  if (name === 'play2') {
    const world = new World(1);
    world.time = 74.2;
    // Mid-roof, veiled in a shadow pool while the searchlight sweeps past and two wardens cross.
    world.player.x = 662; world.player.y = 418; world.player.facing = 0.9;
    world.shardTaken = false;
    world.relics[0].taken = true;
    world.score = 250;
    world.guards[1].x = 812; world.guards[1].y = 392; world.guards[1].facing = 2.65;
    world.guards[1].detection = 0.42; world.guards[1].mode = 'patrol';
    world.guards[3].x = 980; world.guards[3].y = 560; world.guards[3].facing = Math.PI;
    world.throwPebble(560, 470);
    settle(world, 0.55, { dx: 0.4, dy: -0.2, sneak: true });
    world.say('The searchlight is coming back around — stay in the shadow pool.', 9);
    return { screen: 'play', world };
  }
  if (name === 'win') {
    const world = new World(3);
    world.time = 132.6;
    world.player.x = 92; world.player.y = 120; world.player.facing = -Math.PI / 2;
    world.shardTaken = true;
    world.relics.forEach((r) => { r.taken = true; });
    world.score = 1000 + 750;
    world.detections = 0;
    settle(world, 0.4, { dx: 0, dy: -1 });
    // settle() may not trigger escape from this spot; force the honest end state it leads to.
    if (world.state !== 'escaped') {
      world.state = 'escaped';
      world.result = {
        time: 132.6, detections: 0, alarms: 1, relics: 3,
        timeBonus: 203, ghostBonus: 750, score: 2703, rating: world.rating(),
      };
    }
    return { screen: 'escaped', world };
  }
  // Default: Night I, the exact heartbeat the game is about — hidden in grass, half-seen.
  const world = new World(0);
  world.time = 33.8;
  world.player.x = 582; world.player.y = 484; world.player.facing = -0.5;
  world.relics[0].taken = true;
  world.score = 250;
  world.guards[0].x = 452; world.guards[0].y = 392; world.guards[0].facing = 0.72;
  world.guards[0].detection = 0.58; world.guards[0].mode = 'patrol';
  world.guards[2].x = 838; world.guards[2].y = 238; world.guards[2].facing = Math.PI * 0.94;
  world.guards[1].x = 972; world.guards[1].y = 430; world.guards[1].facing = -Math.PI / 2;
  world.throwPebble(356, 300);
  settle(world, 0.6, { dx: 0, dy: 0, sneak: true });
  world.player.sneaking = true;
  world.say('He half-saw something. Freeze in the grass…', 9);
  return { screen: 'play', world };
}
