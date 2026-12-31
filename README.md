# Gyromancer

**A roguelike spinning-top battler. Real physics decides where the tops go, until time stops and what lives inside them gets out and fights.**

**Play:** https://wildmonk-oss.github.io/Gyre/

[![The Gyromancer title screen, with one of the spirits beside the menu](docs/screens/title.jpg)](https://wildmonk-oss.github.io/Gyre/)

Build a team of three, rip the cord and watch your top fight in real metal and real physics. When the tops meet, time stops, the spirits come out, and that part is you. Play a run by yourself, two on one screen, or a friend online.

![Two spirits brawling over their frozen tops](docs/screens/clash.jpg)

| Who are they sending? | Then the tunnel |
| :---: | :---: |
| ![Launch screen: three fighters a side, the ring between them and the path your launch will take](docs/screens/launch.jpg) | ![A top racing up front with its fighter behind it](docs/screens/tunnel.jpg) |
| **The rail throws you** | **Everything, to leaf through** |
| ![A stadium whose toothed rail bends in at a corner](docs/screens/battle.jpg) | ![The collection, open on Galewing](docs/screens/collection.jpg) |

A fork of [Gyre](https://github.com/huntergcook/Gyre) by HunterGCook, whose physics engine, renderer and sound do the heavy lifting. The original README is in [GYRE.md](GYRE.md), and the original game is at [sandbox.html](https://wildmonk-oss.github.io/Gyre/sandbox.html).

## Play a friend online

1. Both of you open the link above and choose **Play a friend online**.
2. Send them your friend code, or press **Copy link** and send that.
3. They call, you accept, and you each pick three and a map. Pick different maps and one of the two is drawn. It is the same three on three match, and you each see yourself on the left.

The matches each of you has won are kept with your friend's code.

It runs from browser to browser, with no account and no game server. [PeerJS](https://peerjs.com)'s free public server introduces the two of you; after that you talk to each other directly, which means each side can see the other's internet address, so swap codes with people you trust. Some strict networks block direct connections.

## Run it locally

No build step. Serve the folder and open it:

```
python3 -m http.server 8000
```

Open http://localhost:8000. Three.js comes from jsDelivr.

To change it, you want the tests too. They need [Node](https://nodejs.org) and nothing else:

```
npm install
npx playwright install chromium
npm test
```

That checks the physics, plays sixty whole runs without a screen, opens every screen at three sizes and loads old and broken saves. `npm run test:all` also plays whole matches, by yourself, with two controllers and online between two browsers. How we work on it is in [AGENTS.md](AGENTS.md).

## How it plays

1. Five spirits answer and you bind three of them. Each brings a plain top of the kind that suits it: attack, defence, stamina or balance, and each kind has one small thing it does by itself: attack follows through, defence shrugs off big hits, stamina sidesteps a rush, balance steadies. The blade it was made for is somewhere on the way.
2. Pick a launcher (timing, mash or rhythm), keep two of the three abilities the capsule machine drops, and take one of three extras.
3. Climb the map: battles, tough rivals, mini bosses, shops, encounters, a workbench, and a boss drawn at random from five. Three acts, three lives, and every fight a little harder than the last.
4. A match is three on three and hidden: you find out who they sent in the tunnel. First to 3 points, 5 against a boss. Outlast them for 1, burst them for 2, over the edge for 2, out through the Xtreme zone for 3.
5. Launch flat, banked, sliding, sniping or flashing, and drag round the ring to choose where you let go: the floor shows the path your top would take alone. After that nothing steers it but physics and your two abilities. The toothed rail carries you round and throws you across the ring where it bends in.
6. When they clash, time stops and the spirits brawl. Every blow is stored in the rival's frozen top and pushes its arrow the way you hit, so get behind them and knock them toward an exit. No swing can be called off: miss or get blocked and you can be punished. Spin is your health and your ammo, and losing a slot of it stuns you.
7. Win blades, assist blades, ratchets, bits, gimmicks, charms, techniques, moves, abilities and launchers on the way. The Collection on the title screen shows them all.

| While they spin | |
| --- | --- |
| J K, or 1 2 | Fire ability |

| While time is stopped | |
| --- | --- |
| W A S D | Move |
| J | Light. Land it to go on with the string. Beats heavy |
| K | Heavy. Cracks guards. Hold to wind up. Miss and you are wide open |
| L | Guard. Tap just before a hit to parry |
| O | Grab, through a guard. Lean to choose where you throw them. Grab back to break one |
| Space | Dash, cannot be hit |
| U | Skill |
| I | Special, when the bar is full. Until then, your skill |

Controllers work as soon as you press a button on them:

| PlayStation | Xbox | In a fight | In menus |
| --- | --- | --- | --- |
| Left stick | Left stick | Move | Move |
| ✕ | A | Dash | Choose |
| □ | X | Light | Choose |
| △ | Y | Heavy, hold to wind up | Launch |
| ○ | B | Grab | Back |
| L2 | LT | Shield | Move where you let go |
| R2 | RT | Special, or your skill until it is full | Move where you let go |
| L1 | LB | First ability; shield while time is stopped | Change top, or page |
| R1 | RB | Second ability; skill while time is stopped | Change top, or page |
| Right stick | Right stick | | Scroll |
| Options or touchpad | Menu | Pause and settings | Settings |
| Create | View | Mute | Mute |

The buttons show on screen; Settings can hide them. If Steam or another tool makes your PlayStation controller show Xbox buttons, choose PS5 under Settings, Controls.

Two can play on one screen with two controllers, a controller and the keyboard, or one keyboard. On a touch screen, use the on-screen stick and buttons.

## Files

| File | Job |
| --- | --- |
| `rogue/data.js` | every avatar, part, charm, boss and event. Start here to add your own |
| `docs/reference/beyblade-layout.png` | the layout guide every top is modelled from ([rules](AGENTS.md)) |
| `body.js` | what tops look like: blade bodies and bases. Looks only. `LOOKS` in `rogue/data.js` says which blade gets which. |
| `plates.js` | the plates of a blade as you see them: wrapped round the edge, nose over the next one, with a creature worked into each (`MOTIF`) and marks for its line and where its weight is. Looks only. `SHAPES`, `WEIGHTS`, `LINES`, `BLADES` and `CARVED` in `rogue/data.js` say which blade is what |
| `cover.js` | the gem-cut plastic cover on top of a blade: one design per character (`COVERS` in `rogue/data.js`), fitted to any blade's outline |
| `rogue/run.js` | map, rewards, shop, difficulty, turning a build into a top |
| `rogue/gimmicks.js` | gimmicks inside the physics, abilities, the rail, and what a brawl does to the tops |
| `rogue/bake.js`, `rogue/worker.js` | the battle simulator, with launches |
| `rogue/instinct.js` | what each kind of top does by itself |
| `rogue/moves.js`, `rogue/abilities.js`, `rogue/launch.js` | fighting moves, spin abilities, launchers. `rogue/launchui.js` is the minigames |
| `rogue/stadiums.js`, `rogue/art.js` | rail stadiums and their art |
| `rogue/fight.js` | fighting rules, frame data and the rival's brain |
| `rogue/kits.js`, `rogue/signature.js` | what makes each avatar play differently: strings, heavies, signature rules, rival styles, boss tricks |
| `rogue/brawl.js`, `rogue/bullets.js`, `rogue/shells.js` | the stopped-time fight: force, bits, footwork; the orbs, and how they look |
| `rogue/book.js` | the Collection |
| `rogue/people.js`, `rogue/cast.js` | who you meet, what they say, and how their paintings move |
| `rogue/qte.js` | the timed Burst Strike |
| `rogue/net.js` | online play: friend codes, the connection, and turning everything round so each player is on the left. `rogue/vendor/` is an unchanged copy of PeerJS |
| `rogue/tunnel.js`, `rogue/drop.js` | the shot down the tunnel, and the flight out of it into the ring on the launch you chose |
| `rogue/dome.js`, `rogue/places.js`, `rogue/arenashow.js` | the glass dome, the painted places, and the arenas' moving parts |
| `rogue/anim.js`, `rogue/fx.js` | each avatar's attack animations, and its element: fire, water, petals, lightning |
| `rogue/avatar.js`, `rogue/view.js` | avatars, poses, fight stage and effects |
| `rogue/legs.js` | hips, knees and feet: how a fighter stands, steps and shifts its weight |
| `tools/fighters.html` | a stage to watch any fighter move on, at `/tools/fighters.html` on the local server |
| `rogue/models/`, `tools/blender/` | the sculpted avatars, and the Blender scripts that make them ([how to](tools/blender/README.md)) |
| `rogue/gear.js` | what each part puts on the avatar, and the armour that grows through a run |
| `rogue/game.js` | starts everything and runs the loop |
| `rogue/app/` | every screen, the launch, the fight on screen, input, controllers and online matches, one file each ([map](rogue/app/README.md)) |
| `rogue/game.css`, `rogue/icons.js`, `rogue/sfx.js` | looks, pictures, sound |

Small hooks were added to `baker.js`, `parts.js` and `physics.js`. The Gyre checks still pass.

## Tools

```
npm run check                 # Gyre's 16 physics checks
node tools/rogue.mjs 2 0      # battles per starter, act 0 to 2
```

## What is not realistic

Gyre is a simulator; this is a game on top of it. Tops are helped upright while they still have spin, cannot be knocked out in the opening moments, can climb back out of a pocket if they still have the speed, and slow faster in overtime. Nothing pulls them toward each other. All of that lives in `rogue/gimmicks.js`.

## License

[PolyForm Noncommercial 1.0.0](LICENSE.md), the same as Gyre. Share it and change it for anything that is not commercial, and keep the notice at the top of the license.

Not affiliated with any toy maker. Avatars, tops and names are original.
