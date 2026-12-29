# Gyrebound

**A roguelike spinning-top battler with a ten second fighting game inside it.**

**Play:** https://wildmonk-oss.github.io/Gyre/

[![Gyrebound title screen: two avatars rising out of their tops](docs/screens/title.jpg)](https://wildmonk-oss.github.io/Gyre/)

Pick a top, rip the cord and watch it fight in real physics. Hit something hard enough and what lives inside gets up to fight, and that part is you.

![Two avatars mid-clash above their tops](docs/screens/clash.jpg)

| Pick your top | Choose your way up |
| :---: | :---: |
| ![Top select screen with stats, avatar and gimmick](docs/screens/pick.jpg) | ![Branching act map](docs/screens/map.jpg) |

![A battle in the stadium](docs/screens/battle.jpg)

A fork of [Gyre](https://github.com/huntergcook/Gyre) by HunterGCook, whose physics engine, renderer and sound do the heavy lifting. The original README is in [GYRE.md](GYRE.md), and the original game is at [sandbox.html](https://wildmonk-oss.github.io/Gyre/sandbox.html).

## Run it locally

No build step. Serve the folder and open it:

```
python3 -m http.server 8000
```

Open http://localhost:8000. Three.js comes from jsDelivr.

## How it plays

1. Pick one of eleven tops, including a dragon, a river frog, a fire salamander, a flower mantis and a rhino beetle. Each has its own avatar and moving gimmick. Drag the fighter (or use the arrow keys) to turn it all the way round.
2. Climb a branching map: battles, tough rivals, shops, odd encounters, a workbench, a boss drawn at random from five. Three acts, three lives.
3. Launch with a minigame: timing, mash or rhythm, depending on your launcher (common, rare or prize).
4. While the tops spin, fire your two abilities: spring jump, rim tilt, slime drop, anchor, anti-gravity, magnet pulse, nitro winder. Each tip boosts one.
5. A big impact freezes the battle and the avatars fight for ten seconds. That part is you.
   Every avatar has its own string, heavy, animations and signature: Cinderhorn stokes a fire by walking you down, Orchid chains on the beat, Kabuto digs in and charges, Longwei throws a pearl that comes back.
   Quick time events stop the clock: power up your special, brace against theirs, win a blade lock, punish a stunned rival.
   From the second clash of a battle on, the ring changes the rules. Tough rivals have a fighting style, and every boss has a trick of its own.
6. The result goes back into the physics as lost spin, knockback and lock clicks.
7. Win parts (41 metals, 37 blades, 8 tips, 6 cores, 8 gimmicks, 14 charms, 10 techniques), fighting moves, launchers and abilities on the way.

Every stadium has a toothed rail that flings fast tops into each other, and art drawn from the rival you are facing.

| While the tops spin | |
| --- | --- |
| Space | Freeze time and start the fight |
| J K | Your two abilities |

| While time is stopped | |
| --- | --- |
| W A S D or arrows | Move |
| J | Attack. Tap three times for a string |
| K | Heavy. Hold to charge |
| L | Guard. Tap just before a hit to parry |
| Space | Dash, free, goes straight through |
| I | Power: your special when the bar is full, otherwise your skill |

A hit you land costs nothing. A miss costs a little spin, and spin is your health. First to 3 points, 5 against a boss.

On a touch screen, tap the on-screen buttons.

## Files

| File | Job |
| --- | --- |
| `rogue/data.js` | every avatar, part, charm, boss and event. Start here to add your own |
| `docs/reference/beyblade-layout.png` | the layout guide every top is modelled from ([rules](AGENTS.md)) |
| `body.js` | what tops look like: blade bodies and bases. Looks only. `LOOKS` in `rogue/data.js` says which blade gets which. |
| `wings.js` | the 3 to 5 jagged blades round the edge of a top, with their inlays, ribs and fins. Looks only. `WING` in `rogue/data.js` says which blade gets which |
| `cover.js` | the gem-cut plastic cover on top of a blade: one design per character (`COVERS` in `rogue/data.js`), fitted to any blade's outline |
| `rogue/run.js` | map, rewards, shop, difficulty, turning a build into a top |
| `rogue/gimmicks.js` | gimmicks inside the physics, what triggers a clash, what a clash does to the tops |
| `rogue/bake.js`, `rogue/worker.js` | the battle simulator, with launches and a pause for clashes |
| `rogue/moves.js`, `rogue/abilities.js`, `rogue/launch.js` | fighting moves, spin abilities, launchers. `rogue/launchui.js` is the minigames |
| `rogue/stadiums.js`, `rogue/art.js` | rail stadiums and their art |
| `rogue/fight.js` | fighting rules, frame data and the rival's brain |
| `rogue/kits.js`, `rogue/signature.js` | what makes each avatar play differently: strings, heavies, signature rules, rival styles, boss tricks, clash rules |
| `rogue/qte.js` | quick time events |
| `rogue/anim.js`, `rogue/fx.js` | each avatar's attack animations, and its element: fire, water, petals, lightning |
| `rogue/avatar.js`, `rogue/view.js` | avatars, poses, fight stage and effects |
| `rogue/models/`, `tools/blender/` | the sculpted avatars, and the Blender scripts that make them ([how to](tools/blender/README.md)) |
| `rogue/gear.js` | what each part puts on the avatar, and the armour that grows through a run |
| `rogue/game.js`, `rogue/game.css`, `rogue/icons.js`, `rogue/sfx.js` | screens, input, pictures, sound |

Small hooks were added to `baker.js`, `parts.js` and `physics.js`. The Gyre checks still pass.

## Tools

```
npm run check                 # Gyre's 16 physics checks
node tools/rogue.mjs 2 0      # battles per starter, act 0 to 2
node tools/clash.mjs          # avatar balance over thousands of fights
node tools/kits.mjs           # every kit, style, rule and quick time event, all combinations
node tools/run.mjs 3 .75 1    # bots play whole runs
```

## What is not realistic

Gyre is a simulator; this is a game on top of it. Tops are helped upright while they still have spin, drawn together if they keep missing, cannot drop out before the first clash, and slow faster in overtime. All of that lives in `rogue/gimmicks.js`.

## License

[PolyForm Noncommercial 1.0.0](LICENSE.md), the same as Gyre. Share it and change it for anything that is not commercial, and keep the notice at the top of the license.

Not affiliated with any toy maker. Avatars, tops and names are original.
