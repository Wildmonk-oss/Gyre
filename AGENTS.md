# Instructions for every agent working on this repo

## Modelling the tops (beyblades): start from the layout guide

**Before you model, restyle or review a top, open and look at [`docs/reference/beyblade-layout.png`](docs/reference/beyblade-layout.png).** The owner chose it as the baseline for how the beyblades are laid out. Do not work from memory or from this description alone.

It is an exploded view of one top, with its parts seen from above along the bottom. From top to bottom:

| In the guide | What it shows | In this repo |
|---|---|---|
| **Layer** | The widest part. A round emblem in the middle, rings around it, and broad plates wrapped round the edge with a creature worked into them. | the plastic cover in `cover.js`, the plates in `plates.js` |
| **Disk + frame** | A separate ring under the layer with an open centre, thick stepped sides and its own swept edge shapes. | the metal blade body in `body.js` |
| **Driver** | Narrow and much smaller than the rest. A round cap, a collar with tabs, then steps down to a small tip. | the base under the blade in `body.js`, core and tip sizes in `parts.js` |

Keep to these unless the owner asks for something else:

- Three parts that read as separate, stacked pieces: layer, disk, driver.
- The layer and disk are wide and fairly flat. The driver is narrow and tapers to the tip.
- A clear centre emblem, then rings, then the blades, seen from above.
- Edge blades sweep the same way round and are evenly spaced.
- Clean, hard-edged shapes with visible thickness, and a few flat accent colours.

It guides layout and proportion. It is not a design to copy: keep each top's own blade shape, colours and emblem, and leave out the names and logos in the picture.

The looks files must not change the physics: the simulator collides the outline from `parts.js`, and nothing drawn may stick out past it.

## How we work

- **Show it rough first.** Before finishing a model, a painting or a screen, put a rough version in front of the owner and wait for a yes. Something he already approved is changed, not rebuilt.
- **Push small.** `develop` is what the live link plays. Finish one thing, run the tests, push it. Do not let days of work pile up beside it.
- **Look before you push.** Fetch `develop` and build on what is there. Other people push to it. Never push over their work, and leave branches that are not yours alone.
- **Balance comes last.** Bugs and code first.

## Before you push

```
npm install && npx playwright install chromium      once
npm run stamp                                       after your last change: tells browsers there is a new game
npm test                                            about three minutes
npm run test:all                                    about twenty: whole matches, two players, online, random presses
```

`npm test` must pass for every push to `develop`, and `npm run test:all` when you touched fights, launches, online play or the way screens change. Fixed a bug the tests did not see? Add the case that would have caught it. [tests/](tests) says at the top of each file what it is for.

## Finding your way

[README.md](README.md#files) says what each file is for, and [rogue/app/README.md](rogue/app/README.md) maps the screens and the fight. `npm run format` lays code out the way the rest is, and `npm run lint` finds names that do not exist.
