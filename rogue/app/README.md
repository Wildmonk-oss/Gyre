# The screens and the fight

`game.js` starts everything and runs the loop. The files here are what it runs. They only decide what is shown and what a press does: the rules of a run are in `../run.js`, of a fight in `../fight.js`, and how tops move in `../../physics.js` and `../gimmicks.js`.

| To change                                                     | Open                                                                      |
| ------------------------------------------------------------- | ------------------------------------------------------------------------- |
| **Screens**                                                   |                                                                           |
| title, How to play                                            | `title.js`, the story in `story.js`                                       |
| the practice match: its steps and what the rival does in them | `lesson.js`                                                               |
| the start of a run: spirits, capsule machine, opening picks   | `opening.js`, with the magic circle in `../pact.js`                       |
| the map                                                       | `climb.js` (drawn by `../worldmap.js`)                                    |
| the workshop                                                  | `workshop.js`, and the drawing of the top in `drawing.js`                 |
| shops, trainer, altar, encounters                             | `people.js` hands them what they need; they are written in `../stalls.js` |
| rewards, the end of a round, a match, an act and a run        | `result.js`                                                               |
| the Collection                                                | `collection.js` (its pages are in `../book.js`)                           |
| the panel every screen sits on, and how it folds on a phone   | `panel.js`                                                                |
| settings                                                      | `options.js`                                                              |
| **A match**                                                   |                                                                           |
| choosing how to launch                                        | `prep.js`, and the ring turning behind it in `tour.js`                    |
| the tunnel, the battle's clock and camera                     | `battle.js`                                                               |
| light, sound and words when tops hit                          | `events.js`                                                               |
| stopping time and the fight in it                             | `stasis.js`, with what a blow looks like in `blows.js`                    |
| what is on screen: spin and abilities, score and prompts      | `spinhud.js`, `fighthud.js`                                               |
| the camera and drawing of a fight                             | `fightview.js`, and the replay in `replay.js`                             |
| **Playing**                                                   |                                                                           |
| keys, controllers                                             | `input.js`, `pads.js`                                                     |
| two on one screen, picking a map                              | `versus.js`, `maps.js`                                                    |
| a friend online: meeting, the match                           | `online.js`, `netfight.js`                                                |

`arrange.js` is a tool for placing the crowd on the title screen: add `#arrange` to the address.

## Four things to know

- **`game` in `core.js` is what is going on right now**: the run, the rival, the battle, which screen. Anything that more than one file changes lives there, with a word on what it means. Everything else stays in the file it belongs to.
- **A button is `data-a="name:arg"`**, and pressing it calls `acts.name(arg)`. Any file can add to `acts`.
- **`core.js` and `panel.js` must not import the other files here.** The others use both while they load, and all import each other, so those two have to be ready first. If the page says `Cannot access … before initialization`, that is what happened.
- **`__gb` in the browser's console** is a handle on the running game. The tests use it too.

## Your branch is from before this was split up

Up to December 2026 all of this was one file, `rogue/game.js`, with long lines, so a branch from then does not merge as it is. Lay both ends of it out like the rest first, and only what really clashes is left. With your branch as `mine`:

```
tidy() { npx prettier@3.10.2 --single-quote --print-width 140 --embedded-language-formatting off --write "rogue/*.js"; }
git checkout --detach $(git merge-base mine 607acf6) && tidy && git commit -am "start"
git checkout mine -- . && tidy && git add -A && git commit -m "my changes" && git tag my-changes
git checkout -b mine-again develop && git cherry-pick my-changes
```

It stops at `rogue/game.js`: keep develop's, find the places you changed in the files here, and change them again.
