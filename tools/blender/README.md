# Sculpting the fighters

The fighters are modelled by script in [Blender](https://www.blender.org) (5.3), so every one can be rebuilt and changed. One file per fighter in `fighters/`, shared tools in `kit.py`, plate armour in `fighters/armour.py`, the fittings that hold it on (pins, sleeves, bands, ropes) in `fighters/parts.py`, and every hand (open, fist, talon) in `fighters/hands.py`.

    blender -b --factory-startup --python tools/blender/build.py -- serpent

writes `rogue/models/serpent.glb`. It takes about five seconds.

## How a fighter is made

- Model it standing at rest: x forward, y to its left, z up, the chest's origin at 0. Draw the left side; `pair()` mirrors it.
- **Soft parts** go through `F.flesh([...])`: overlapping masses (`loft`, `ball`, `shell`) that Blender's voxel remesher fuses into one skin, so limbs grow out of the body. `marks` press grooves and folds into it; `paint` lays markings over it.
- **Hard parts** (horn, claw, plate, feather) go through `F.add(...)` and stay crisp. They should overlap or sink into the skin, never hover next to it. `thin=.5` halves their triangles.
- Colours are `main dark acc steel glow`: which of the fighter's five colours goes there. `steel` on a `horn()` is ridged horn (a thin one comes out as a smooth claw), on anything else metal.
- A dark piece is leather unless you say otherwise: `.tress()` makes a `loft` a lock of hair, `forged([...])` makes plates blackened steel.
- `on=` says what moves a piece. Soft regions, blended over the joints: `body neck head armL foreL tail wingL`. Or any single joint: `chest neck head halfL upL foL handL chain0.. wingL tipL` and whatever `hang` names.
- `on=` also takes several joints at once: `chest:.45+halfL:.55`.
- `crisp(bar(...))` is a piece with true flat faces and worn edges, the way to anything angular. `gauntlet()` in `hands.py` is a whole hand of them.
- **Never part things with paint.** One soft body in one colour underneath, and every other part a solid piece of its own over it, with a gap, a lap or a pin where two meet. `bull.py`, `scorpion.py` and `hellbender.py` are the models to copy. Parts on a `chain` (the scorpion's tail) stay stiff if each is bound to a single joint, `chain7`, with a ball between them.
- With very many small pieces use `crisp(g, w, seg=1)`: half the triangles. Keep a fighter under about 80,000.
- **Armour comes off in pieces.** Whatever is made inside `with F.part('head'):` (or `shoulders`, `arms`, `legs`) is a piece that can be taken off; `F.part('bare:arms')` is what shows only when that piece is off, such as a bare fist or a wrap. All the rest, the body and its clothes, is always there, so it has to look finished by itself. In the game: `avatar.armour(['head', 'arms'])` puts on just those, `avatar.armour([])` is plain clothes, `avatar.armour()` is everything. `ARMOUR` in rogue/avatar.js lists the pieces, and it costs nothing to change mid-fight.
- **Everything worn is held by something.** A strap ends at a ring or a buckle, a plate hangs from a rivet, a tasset tucks behind the belt. Plates that slide over one another at a joint are cut from balls about that joint, each a size smaller, and what turns at the wrist is round, so no pose drives one through the next.

## The rig

| key | meaning |
| --- | --- |
| `u f` | upper arm and forearm length. Together about 5 to 5.4, so punches reach |
| `sh rest` | left shoulder, and where the left hand is at rest (held clear of the trunk, or the arm fuses to it) |
| `head` | x and z the head turns about. `F.headf` maps points from there |
| `r0 r1 r2` | arm thickness at shoulder, elbow, wrist. `tor` w d h: chest half-width, half-depth, height. Run gear is sized from these |
| `chain` | a spine of joints: `kind` coil, tail, brand, sting or lung (paths in `SPINE`, rogue/avatar.js), `at dir up len n`. Model it straight along `dir`; `F.tail` maps (back, side, along) |
| `wing` | `hinge` and `tip` joints, `rate` and `amp` of the beat, `open` how far they swing out in a special |
| `spine` `legs` | a body that bends and walks (`rogue/legs.js`). `spine`: what the hips turn about and what the waist bends about, as heights or as points `[x, y, z]` (a body on all fours has its hips behind it). `legs`: the left `hip knee ankle ball` (for a hoof or a paw the ankle is the hock), or a list of pairs from the front one back; `heel=0` for legs that end in a point. Then `body` bends at the waist by itself, `legL` (`leg1L`, `leg2L`.. for the pairs behind) bends at its joints, and a hard piece on either goes whole with the joint its middle is nearest. `spine` without `legs` is for a coil or a tail. `bull.py` is the one to copy |
| `stance` | how it stands at ease: `[lean, twist, chest x, chest z, [right hand], [left hand], head pitch]`. Goes before what `REST` in rogue/avatar.js says; with `legs`, `feet` is then worked out |
| `paws` | the hands are walked on, like feet, at ease and on the move. `stance` says where they touch the ground |
| `neck` `sway` | a long neck: points from its root up, not counting the head's own. The region `neck` then bends along all of them. `sway`: how much it moves by itself (1) |
| `hang` | parts that move by themselves: `name`, `on` a joint, `at` its pivot, `x y z` swing in radians, `drag` trailing when moving, `rate ph`. `jaw` instead: opens that far when attacking (`ax`: about this axis, not y). `grip` with `ax`: fingers or a thumb that shut by that many radians for a blow, hang loose at ease and fly open when hurt. A name ending in L is mirrored |
| `gear` | `head: {t, b, c, r}` temple, brow, crown height, width (in head space) `sh` shoulder radius and `arm: [from, to, radius]` the bare stretch of the upper arm, for the parts a run bolts on |
| `arms2` `sword` `big` | a second pair of arms (same keys as the first, plus `lag` and `off`; regions `arm2L`, joints `hand2L`; frames in `F.two`), a weapon joint in the right hand, and a camera that stands further back |
| `hr` `face` | how big a clenched hand is, and balls `[x y z r]` in head space it keeps out of |
| `armless` `lift` | a fighter with no arms (`serpent.py`): the tail joints that carry what a run would bolt to them, `[upper, fore, radius, radius]` right then left. `sh` is then a spot on the hood for the smaller shoulder parts; it wears no pauldrons. `lift`: how much higher it floats, so its coil clears the top |
| `stoop` `panel` | the furthest it may lean over in any pose (one whose head already hangs low), and how far back the camera stands in its launch panel |
| `tall` | long legs: how much higher than usual every shared pose stands, so the feet stay above the floor |
| `feet` `aside` `wide` | everybody has these. The height of its soles above the root at rest (the lowest point of the model): a fighter with this stands on the floor and its top floats at its hand, `aside` out from the middle (5.6). `wide`: how much further back the title camera stands |
| `start` `whirl` | the armour it wears unless told otherwise (left out: all of it; `[]`: plain clothes), and how tall the whirl under it stands, so that it does not hide a fighter's legs |
| `motes` `pearl` | drifting `fire` or `water`; the dragon's pearl |

`F.up F.fo F.hand` map points from a limb's own space (upper arm and forearm run along +z, elbow points +x; the hand runs along +x, palm down) into the body's. `F.sh F.el F.ha F.hd` are the joints.

The `.glb` files in `rogue/models` are gzipped. To open one in another program, unpack it first: `gzip -dc rogue/models/bull.glb > /tmp/bull.glb`.
