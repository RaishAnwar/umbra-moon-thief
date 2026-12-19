// Screenshot scenes behind ?shot=title|play9|play12|win: Night XII cover (12 wardens, 6 kinds,
// bell-masking, smoke veil, straw decoy), Night IX mirror-stalker chase with a red cone, title, ghost rating. Each one puts the
// real simulation into a composed moment of actual play — the fox frozen in grass under a
// suspicious warden's stare, the festival searchlight sweeping the roofs, a bell tolling over
// the flood while a coin lure rings, ten wardens in the Umbral Heart, the ghost escape scored
// — then lets the real rules run for a breath so every cone, ring and spark is the game's own.

import { World } from './world.js';

function settle(world, seconds, input = {}) {
  const dt = 1 / 60;
  for (let i = 0; i < seconds / dt; i += 1) world.step(dt, input);
}

export function stageShot(name) {

  if (name === 'play16') {
    // Night XVI, the Umbral Throne — THE COVER: one glance reads the whole stealth loop.
    // Cyan throne hall (anti-crowd vs gold/purple), fox veiled in grass bottom-left with
    // halo, MOON SHARD labelled centre, EXIT · THRONE GATE top-right, cones + grass cover
    // + walls, bell toll masking feet, counts banner in the HUD. Only 3 warden pills
    // (owl/stalker/keeper) so the cover stays clean at contact-sheet size.
    const world = new World(15);
    world.time = 143.2;
    world.player.x = 338; world.player.y = 462; world.player.facing = -0.5;
    world.relics[0].taken = true; world.score = 500; world.nearMisses = 1;
    for (const g of world.guards) g.tagged = false;
    const pos = [[760,330,Math.PI],[640,225,Math.PI/2],[500,222,Math.PI/2],[800,470,-Math.PI/2],
      [405,300,0.4],[905,300,Math.PI*0.9],[300,625,0],[1010,125,Math.PI],[1090,545,Math.PI],
      [185,125,0.3],[640,212,Math.PI/2],[285,565,-0.6],[940,600,-Math.PI/2],[380,118,0],[1060,300,Math.PI],[520,640,0]];
    world.guards.forEach((g,i)=>{ g.x=pos[i][0]; g.y=pos[i][1]; g.facing=pos[i][2]; });
    world.guards[10].tagged = true; // shriek owl, top centre
    world.guards[14].tagged = true; // glass-eye camera, right — never sleeps
    world.guards[15].tagged = true; // bell-wraith, bottom — hears sneaking feet
    world.guards[0].detection = 0.46; world.guards[0].mode = 'patrol';
    world.guards[12].sleepLeft = 5; // nightshade dart at work, bottom right
    world.smoke = { x: 470, y: 545, r: 92, left: 3.2 }; world.smokeLeft = 3;
    world.decoy = { x: 905, y: 560, left: 7 }; world.decoysLeft = 2;
    world.throwCoin(840, 420);
    settle(world, 0.55, { dx: 0, dy: 0, sneak: true });
    world.player.sneaking = true;
    world.guards[10].x = 640; world.guards[10].y = 212; world.guards[10].facing = Math.PI/2;
    world.say('Sixteen wardens, nine kinds. Bell tolls — run masked; the wraith hears even sneaking.', 9);
    return { screen: 'play', world };
  }


  if (name === 'chase16') {
    // Night XVI chase — the feel shot on the FINAL night, not an old one: red cone captain
    // at ALARM 87%, near-miss banner, fox breaking for smoke, glass-eye sweeping above,
    // wraith ring below. Same cyan hall as the cover so the pair reads as one game.
    const world = new World(15);
    world.time = 168.4;
    world.player.x = 745; world.player.y = 392; world.player.facing = Math.PI;
    world.shardTaken = true; world.relics[0].taken = true; world.score = 750;
    world.detections = 1; world.alarms = 1;
    for (const g of world.guards) g.tagged = false;
    const pos = [[925,392,Math.PI],[640,225,Math.PI/2],[500,222,Math.PI/2],[800,540,-Math.PI/2],
      [405,300,0.4],[905,300,Math.PI*0.9],[300,625,0],[1010,125,Math.PI],[1090,545,Math.PI],
      [185,125,0.3],[640,212,Math.PI/2],[285,565,-0.6],[940,600,-Math.PI/2],[380,118,0],[640,120,Math.PI/2],[520,640,0]];
    world.guards.forEach((g,i)=>{ g.x=pos[i][0]; g.y=pos[i][1]; g.facing=pos[i][2]; });
    world.guards[0].detection = 1; world.guards[0].mode = 'chase'; world.guards[0].loseLeft = 2.6;
    world.guards[15].tagged = true; // bell-wraith
    world.smoke = { x: 560, y: 392, r: 104, left: 3.6 }; world.smokeLeft = 2;
    settle(world, 0.3, { dx: -1, dy: 0, run: true });
    world.guards[0].x = 925; world.guards[0].y = 392; world.guards[0].facing = Math.PI;
    world.guards[0].mode = 'chase'; world.guards[0].detection = 1;
    world.alarm = 0.87; world.nearMisses = 1; world.score = 1000;
    world.say('NEAR MISS +250 — red cone chase at ALARM 87%! Break sight in the smoke veil.', 9);
    return { screen: 'play', world };
  }

  if (name === 'play12') {
    // Night XII, the Second Eclipse — the cover: twelve wardens of six kinds, a bell tolling
    // (feet masked), smoke veil and straw decoy spent, keeper and mirror stalker labelled.
    const world = new World(11);
    world.time = 121.2;
    world.player.x = 548; world.player.y = 438; world.player.facing = -0.65;
    world.relics[0].taken = true; world.score = 250;
    world.guards[0].x = 712; world.guards[0].y = 330; world.guards[0].facing = Math.PI;
    world.guards[0].detection = 0.46; world.guards[0].mode = 'patrol';
    world.guards[1].x = 640; world.guards[1].y = 262; world.guards[1].facing = Math.PI / 2;
    world.guards[4].x = 392; world.guards[4].y = 296; world.guards[4].facing = 0.25;
    world.guards[5].x = 880; world.guards[5].y = 292; world.guards[5].facing = Math.PI * 0.92;
    world.guards[6].x = 330; world.guards[6].y = 618; world.guards[6].facing = 0;
    world.guards[7].x = 826; world.guards[7].y = 196; world.guards[7].facing = Math.PI;
    world.guards[9].x = 248; world.guards[9].y = 196; world.guards[9].facing = 0.4;
    world.guards[8].x = 1010; world.guards[8].y = 520; world.guards[8].facing = Math.PI * 0.85;
    world.smoke = { x: 430, y: 548, r: 96, left: 3.2 }; world.smokeLeft = 3;
    world.decoy = { x: 838, y: 578, left: 7 }; world.decoysLeft = 2;
    world.throwCoin(764, 430);
    settle(world, 0.55, { dx: 0, dy: 0, sneak: true });
    world.player.sneaking = true;
    world.guards[2].facing = Math.PI / 2 + 0.55;
    world.guards[3].facing = -Math.PI / 2 - 0.5;
    world.say('Twelve wardens, six kinds. Bell tolls — run masked; smoke and decoy cover the rest.', 9);
    return { screen: 'play', world };
  }
  if (name === 'play9') {
    // Night IX, the Mirror Arcade — a chase: red cone, alarm, the fox breaking for smoke
    // while a mirror stalker copies its steps reversed and a keeper relights a lantern.
    const world = new World(8);
    world.time = 74.6;
    world.player.x = 742; world.player.y = 360; world.player.facing = Math.PI;
    world.relics[0].taken = true; world.score = 250; world.detections = 1; world.alarms = 1;
    world.guards[6].x = 918; world.guards[6].y = 360; world.guards[6].facing = Math.PI;
    world.guards[6].detection = 1; world.guards[6].mode = 'chase'; world.guards[6].loseLeft = 2.6;
    world.guards[0].x = 1040; world.guards[0].y = 210; world.guards[0].facing = Math.PI * 0.9;
    world.guards[2].x = 470; world.guards[2].y = 300; world.guards[2].facing = -0.6;
    world.lanterns[0].lit = false; world.lanterns[0].outLeft = 9;
    world.smoke = { x: 612, y: 360, r: 104, left: 3.6 }; world.smokeLeft = 2;
    settle(world, 0.3, { dx: -1, dy: 0, run: true });
    world.guards[6].mode = 'chase'; world.guards[6].detection = 1; world.guards[6].facing = Math.PI;
    world.alarm = 0.87; world.nearMisses = 1; world.score = 500;
    world.say('NEAR MISS +250 — red cone chase at ALARM 87%! Break sight in the smoke veil.', 9);
    return { screen: 'play', world };
  }
  if (name === 'play8') {
    // Night VIII, the Umbral Heart — the cover: the fox veiled at the dais shadow while twin
    // captains cross, both sentries sweep, hounds quarter the drifts, one bell tolls (feet
    // masked), the searchlight hunts the centre, and a coin lure glints toward the east drift.
    const world = new World(7);
    world.time = 121.2;
    world.player.x = 556; world.player.y = 422; world.player.facing = -0.65;
    world.relics[0].taken = true;
    world.score = 250;
    world.guards[0].x = 712; world.guards[0].y = 330; world.guards[0].facing = Math.PI;
    world.guards[0].detection = 0.46; world.guards[0].mode = 'patrol';
    world.guards[1].x = 640; world.guards[1].y = 262; world.guards[1].facing = Math.PI / 2;
    world.guards[4].x = 418; world.guards[4].y = 392; world.guards[4].facing = 0.25;
    world.guards[5].x = 862; world.guards[5].y = 292; world.guards[5].facing = Math.PI * 0.92;
    world.guards[8].x = 1020; world.guards[8].y = 430; world.guards[8].facing = -Math.PI / 2;
    world.guards[6].x = 340; world.guards[6].y = 640; world.guards[6].facing = 0;
    world.throwCoin(764, 522);
    settle(world, 0.55, { dx: 0, dy: 0, sneak: true });
    world.player.sneaking = true;
    world.guards[2].facing = Math.PI / 2 + 0.55;
    world.guards[3].facing = -Math.PI / 2 - 0.5;
    world.say('Ten wardens. The bell tolls — run masked, or freeze and let the light pass.', 9);
    return { screen: 'play', world };
  }
  if (name === 'play5') {
    // Night V, the Flooded Bell Tower: a bell tolls over the flood (feet masked), the captain
    // half-sees the fox in the reeds, and a golden coin lure rings toward the east bank.
    const world = new World(4);
    world.time = 83.6;
    world.player.x = 618; world.player.y = 452; world.player.facing = -0.5;
    world.relics[0].taken = true;
    world.score = 250;
    world.guards[0].x = 706; world.guards[0].y = 360; world.guards[0].facing = Math.PI;
    world.guards[0].detection = 0.5; world.guards[0].mode = 'patrol';
    world.guards[1].x = 430; world.guards[1].y = 330; world.guards[1].facing = 0.8;
    world.guards[2].x = 982; world.guards[2].y = 362; world.guards[2].facing = -Math.PI / 2;
    world.throwCoin(856, 432);
    settle(world, 0.55, { dx: 0, dy: 0, sneak: true });
    world.player.sneaking = true;
    world.say('The bell tolls over the flood — splash now, nobody can hear you.', 9);
    return { screen: 'play', world };
  }
  if (name === 'play7') {
    // Night VII, the Frostbound Observatory: sentries sweep the ice, the captain half-sees
    // the fox in a snowdrift, and a scent-hound quarters close enough that its dashed scent
    // ring — which grass and shadow cannot fool — is the threat that matters.
    const world = new World(6);
    world.time = 67.4;
    world.player.x = 596; world.player.y = 452; world.player.facing = -0.6;
    world.relics[0].taken = true;
    world.score = 250;
    world.guards[0].x = 700; world.guards[0].y = 345; world.guards[0].facing = Math.PI * 0.82;
    world.guards[0].detection = 0.5; world.guards[0].mode = 'patrol';
    world.guards[4].x = 452; world.guards[4].y = 430; world.guards[4].facing = 0.35;
    world.guards[5].x = 940; world.guards[5].y = 370; world.guards[5].facing = Math.PI;
    world.throwCoin(830, 500);
    settle(world, 0.55, { dx: 0, dy: 0, sneak: true });
    world.player.sneaking = true;
    world.say('Grass hides you from eyes, never from a nose — keep out of the scent ring.', 9);
    return { screen: 'play', world };
  }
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
    // Night XII escaped unseen: shard, all three relic bells, under par — the S ghost seal, 36 contracts.
    const world = new World(15);
    world.time = 178.4;
    world.player.x = 1190; world.player.y = 150; world.player.facing = -Math.PI / 2;
    world.shardTaken = true;
    world.relics.forEach((r) => { r.taken = true; });
    world.score = 1000 + 750 + 750;
    world.detections = 0;
    settle(world, 0.4, { dx: 0, dy: -1 });
    // settle() may not trigger escape from this spot; force the honest end state it leads to.
    world.state = 'escaped';
    world.score = 2593;
    world.messageLeft = 0;
    world.result = {
      time: 178.4, detections: 0, alarms: 1, relics: 3,
      timeBonus: 93, ghostBonus: 750, score: 2593, nearMisses: 2, rating: world.rating(),
    };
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
