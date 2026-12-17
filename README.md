# UMBRA: 4 Nights, 23 Wardens, One Fox

[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/RaishAnwar/umbra-moon-thief/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/RaishAnwar/umbra-moon-thief/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

Entered on [make.fun](https://make.fun/bounty/best-stealth-game-20261216-1200).

A complete stealth game in **4 nights against 23 wardens, 26 lanterns and 3 searchlights**, built for the make.fun "best stealth game" bounty. Every night adds a new way to be seen: patrolling wardens, a rooftop searchlight, splashing floodwater, and an eclipse vault where twin captains cross under crimson lanterns.
You are a fox with a teal scarf. The wardens keep each Moon Shard under lantern light.
Take it, and be gone before the light learns your name.

![Night IV — The Eclipse Vault](screenshots/1-eclipse-vault.jpg)

## The four nights

1. **Bamboo Hollow** — hedges, a koi pond, tall grass and three patrolling wardens.
2. **Festival Rooftops** — paper-lantern light everywhere, a sentry on the pagoda roof and a
   rotating searchlight that raises the alarm.
3. **The Sunken Temple** — flooded halls that splash underfoot, twin sentries, and a captain
   with a wider gaze guarding the altar shard.
4. **The Eclipse Vault** — eight wardens on one screen: twin captains crossing in opposite
   rings, two sentries sweeping the shard dais, a searchlight hunting the centre, crimson
   lanterns everywhere. The finale the first three nights were rehearsals for.

## How stealth works here

- **Vision cones are honest.** Gold is calm, orange is suspicious, red is a chase. Cones are
  clipped by walls ray by ray, so cover truly covers. Break line of sight and a chase decays
  into a search, then a shrug.
- **Detection is shaped by light.** Lantern pools and the searchlight expose you; shadow pools,
  tall grass, sneaking and stillness hide you. The eye meter always tells the truth:
  HIDDEN, VEILED or EXPOSED.
- **Wardens think in states** — patrol, suspicious stare, investigate a noise, search the last
  seen spot, chase, return to route. A half-filled detection freezes them staring at the grass
  you are hiding in. That freeze is the whole game.
- **Sound betrays.** Running is loud, walking mutters, sneaking is silent, water splashes.
  The dashed ring around the fox is exactly how far your feet carry.
- **Pebbles lie for you.** Aim with the mouse and click; wardens investigate the tick of stone.
- **Lanterns sigh out.** Press Q beside one for fourteen seconds of dark.
- **Shadow-dash.** SPACE bursts forward; dashing through grass or shadow barely registers.
- **The job.** Steal the Moon Shard, pocket the three relic bells if you dare, reach the gate.
  Never spotted + all relics + under par time earns **S — Ghost of the Hollow**. Progress,
  best scores and ratings persist between visits.

## Controls

| Input | Action |
| --- | --- |
| WASD / arrows | move |
| SHIFT | sneak (slow, silent, harder to see) |
| CTRL | run (fast, loud) |
| SPACE | shadow-dash |
| Mouse + click / F | throw a pebble |
| Q | blow out a nearby lantern |
| R | restart the night |
| P / ESC | pause |
| H | how to stay unseen |
| M | mute |

## Running it

No build step, no dependencies, no network. Serve the folder statically and open the game:

```sh
node serve.ts        # then http://localhost:8080
```

or open `game/index.html` through any static file server. All art is drawn in code on canvas;
all sound (night pad, koto-like plucks, alert stings, the shard chime) is synthesised live
with WebAudio. There are no asset files.

## Layout

- `game/src/world.js` — the pure simulation: guard AI states, detection model, noise, pebbles,
  lanterns, searchlight, scoring and ratings. DOM-free and unit-testable.
- `game/src/levels.js` — the three hand-built nights: cover, grass, shadow, water, patrols.
- `game/src/render.js` — every pixel: moonlit textures, wall-clipped vision cones, lantern
  glow, swaying grass, fireflies, petals, HUD and screens.
- `game/src/audio.js` — synthesised night audio with tension-aware music.
- `game/src/main.js` — screens, input, fixed-timestep loop, saved progress.
- `game/src/shots.js` — the composed screenshot scenes (`?shot=title|play1|play2|win`).
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes
  the dossier with the vendored make.fun library.

MIT licensed. An original game: its own idea, art, sounds and names.
