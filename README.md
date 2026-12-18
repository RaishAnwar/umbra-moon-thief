# UMBRA: 12 Nights, 96 Wardens, 6 Warden Types, 6 Tools, One Fox

[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/RaishAnwar/umbra-moon-thief/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/RaishAnwar/umbra-moon-thief/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

Entered on [make.fun](https://make.fun/bounty/best-stealth-game-20261216-1200).

A complete stealth game in **12 nights against 96 wardens of 6 types, 99 lanterns, 8
searchlights, 10 bell towers, 6 tools and 36 contracts**, built for the make.fun "best stealth game" bounty. Every
night adds a new way to be caught: patrolling wardens, a rooftop searchlight, splashing
floodwater, twin captains under an eclipse, bell-masking windows, hissing slag, scent-hounds
that ignore grass and shadow, and a finale where every lesson is examined at once.
You are a fox with a teal scarf. The wardens keep each Moon Shard under lantern light.
Take it, and be gone before the light learns your name.

![Night XII — The Second Eclipse](screenshots/1-second-eclipse.jpg)

## The twelve nights

1. **Bamboo Hollow** — hedges, a koi pond, tall grass and three patrolling wardens.
2. **Festival Rooftops** — paper-lantern light everywhere, a sentry on the pagoda roof and a
   rotating searchlight that raises the alarm.
3. **The Sunken Temple** — flooded halls that splash underfoot, twin sentries, and a captain
   with a wider gaze guarding the altar shard.
4. **The Eclipse Vault** — eight wardens on one screen: twin captains crossing in opposite
   rings, two sentries sweeping the shard dais, a searchlight hunting the centre, crimson
   lanterns everywhere. The midpoint ordeal.
5. **The Flooded Bell Tower** — bell-masking arrives: two drowned bell towers toll on a
   visible countdown, and while they toll even running and splashing go unheard.
6. **Ember Forge Yards** — slag channels hiss underfoot, a searchlight hunts the yard centre,
   ash drifts hide the fox, one bell tolls over the forge.
7. **Frostbound Observatory** — three sentries sweep the ice in turn, and scent-hounds patrol
   the snowdrifts: grass and shadow hide you from eyes, never from a nose.
8. **The Umbral Heart** — ten wardens, twin captains, two sentries, two hounds, two bells
   tolling in turn, a searchlight on the dais.
9. **The Mirror Arcade** — mirror stalkers copy your steps reversed: move and they close
   in, freeze and they freeze. Stillness is a weapon.
10. **The Lantern-Keepers' Yard** — blow out a lantern and a keeper leaves its route to
    relight it. Darkness you make is a lure — until the keeper arrives.
11. **The Drowned Choir** — two bells, two stalkers, a searchlight over the flood.
12. **The Second Eclipse** — twelve wardens of all six kinds, two bells, a searchlight.
    Every lesson, examined together. The last Moon Shard.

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
- **Pebbles lie, coins seduce.** Click throws a pebble: a small tick, a short search. **G**
  throws a golden coin lure: wardens hear it ring from far off and search the spot twice as
  long. Greed holds them — but coins are scarce.
- **Bells forgive.** Bell towers toll on a visible countdown; while one tolls, every
  footstep and splash is masked. The bold run through the flood is a decision, never a gamble.
- **Hounds smell you.** Scent-hounds ignore grass, shadow and darkness inside their dashed
  scent ring. Only walls and distance fool a nose.
- **Lanterns sigh out — keepers relight them.** Press Q beside one for fourteen seconds
  of dark, unless a lantern-keeper reaches it first. Douse one to pull a keeper off route.
- **Mirror stalkers copy you reversed.** They walk to your mirrored point only while you
  move. Freeze, and the reflection freezes.
- **Smoke veil (E).** A cloud no vision cone can cross — break a chase inside it.
- **Straw decoy (C).** A false fox nearby wardens investigate and search instead of you.
- **36 contracts.** Ghost (never spotted), Relic (all 3 bells) and Par (under par time)
  on every one of the 12 nights.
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
| G / right-click | throw a golden coin lure |
| Q | blow out a nearby lantern |
| E | smoke veil |
| C | straw decoy |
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

- `game/src/world.js` — the pure simulation: 6 warden types and their AI states, detection
  and scent models, noise, pebbles, coin lures, bell-masking, lanterns, searchlights, scoring
  and ratings. DOM-free and unit-testable.
- `game/src/levels.js` — the twelve hand-built nights: cover, grass, shadow, water, bells,
  patrols — plus `TOTALS`, the counts computed from the data itself so they never drift.
- `game/src/render.js` — every pixel: moonlit textures, wall-clipped vision cones, lantern
  glow, swaying grass, fireflies, petals, HUD and screens.
- `game/src/audio.js` — synthesised night audio with tension-aware music.
- `game/src/main.js` — screens, input, fixed-timestep loop, saved progress.
- `game/src/shots.js` — the composed screenshot scenes (`?shot=title|play9|play12|win`).
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes
  the dossier with the vendored make.fun library.

MIT licensed. An original game: its own idea, art, sounds and names.
