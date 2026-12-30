# Sources

Everything outside this project that Gyre leans on, and what each one was used for.

## Papers, data and measurements

- J. W. Koger and V. C. Hemperly, Oak Ridge Y-12 Plant, [Variables That Affect Mechanical Properties of Uranium-0.75 Titanium Alloys](https://www.osti.gov/servlets/purl/7338020), 1976. Density and strength of uranium.
- E. Rabinowicz, N. P. Suh and F. J. Carignan, MIT, [A Study of High Speed Friction](https://apps.dtic.mil/sti/pdfs/ADA061913.pdf), 1978. How friction drops at high sliding speed.
- H. Chai and B. R. Lawn, edge chipping of brittle materials. The likely paper is [A universal relation for edge chipping from sharp contacts in brittle materials](https://www.nist.gov/node/647566), Acta Materialia 55.
- T. Schwager and T. Pöschel, [Coefficient of restitution and linear dashpot model revisited](https://arxiv.org/abs/cond-mat/0701278), 2007. Damping in a contact.
- DuPont, [Delrin low wear, low friction brochure](https://www.emcoplastics.com/assets/pdf/delrin/Delrin%20Low%20Wear%20Low%20Friction%20Brochure%20Dupont.pdf). Tip wear and friction.
- International Zinc Association, [zinc die casting mechanical properties](https://diecasting.zinc.org/properties/en/alloy_properties/eng_prop_mechanical-properties/).
- Albany Research Center, [Fatigue Properties of Die Cast Zinc Alloys for Automotive Lock Applications](https://www.osti.gov/biblio/903226), 2004. Background on zinc fatigue.

## Hobbyist measurements

- Kamen A, [article on string and winder launchers](https://note.com/kamen_a/n/n1eb17c73db87), 2026. Launch speeds.
- Beyblade Wiki, [Xtreme Stadium](https://beyblade.fandom.com/wiki/Xtreme_Stadium). Dimensions behind the Tournament arena.
- World Beyblade Organization forum: [ridge heights of several stadiums](https://worldbeyblade.org/Thread-The-Tornado-Ridge-height-in-select-stadiums), [stamina and solo spin times](https://worldbeyblade.org/Thread-Track-Testing-Stamina-Solo-Spin-Time) and [more solo spin times](https://worldbeyblade.org/Thread-MFB-Solo-Spin-Time-Thread?page=9).

The Classic and Compact arena sizes also came from fan wikis, but the exact pages weren't recorded.

## Published models the engine uses

- Hertz: elastic contact
- Contensou and Zhuravlev: sliding and spinning friction acting together
- Johnson and Cook: metal strength against impact rate and heat
- Blok and Jaeger: flash temperature where metal rubs
- Archard: wear and metal transfer
- von Kármán, and Daily and Nece: air drag on a spinning disc, in the open and near a wall
- Paris: fatigue crack growth
- Timoshenko: blade vibration

## Repositories

Thank you to the people behind these.

| Repository | By | License | Used for |
| --- | --- | --- | --- |
| [mrdoob/three.js](https://github.com/mrdoob/three.js) 0.180 | mrdoob and the three.js authors | MIT | All 3D drawing, loaded as published |
| [gkjohnson/three-gpu-pathtracer](https://github.com/gkjohnson/three-gpu-pathtracer) 0.0.23 | Garrett Johnson | MIT | Path-traced photos, loaded as published |
| [gkjohnson/three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) 0.7.8 | Garrett Johnson | MIT | Needed by the path tracer, loaded as published |
| [owenisas/bx-bench](https://github.com/owenisas/bx-bench) | owenisas | MIT (code) | Published figures from real battles, as a rough check. None of its code or assets are used. Its comparisons draw on footage by THIAGO BEYGEEK |
| [Blender](https://www.blender.org) 5.3 | Blender Foundation | GPL (the tool; what it makes is ours) | Sculpting Gyromancer's avatars, by script (`tools/blender`) |
| [Studio Small 09](https://polyhaven.com/a/studio_small_09) | Poly Haven | CC0 | The photographed studio that metal reflects in Gyromancer (`rogue/hdr/studio.hdr`) |
| [jpt/barlow](https://github.com/jpt/barlow) | Jeremy Tribby | SIL OFL 1.1 | Interface font, through Google Fonts |
| [googlefonts/AntonFont](https://github.com/googlefonts/AntonFont) | Vernon Adams | SIL OFL 1.1 | Lettering in the video |
| [JetBrains/JetBrainsMono](https://github.com/JetBrains/JetBrainsMono) | JetBrains | SIL OFL 1.1 | Small text in the video |

Tests and the video were made with [Node.js](https://github.com/nodejs/node), [Playwright](https://github.com/microsoft/playwright), [FFmpeg](https://github.com/FFmpeg/FFmpeg), [OpenCV](https://github.com/opencv/opencv), [cairocffi](https://github.com/Kozea/cairocffi) and [fontTools](https://github.com/fonttools/fonttools). The license text is [PolyForm Noncommercial](https://github.com/polyformproject/polyform-licenses).

## What the avatars were modelled on

Anatomy and design reading behind Gyromancer's sculpts. Some were read only as search summaries.

- Minotaur: [cattle anatomy terms](https://agriculture.auburn.edu/wp-content/uploads/2023/10/Livestock-Judging-Cattle-Terminology.pdf), [drawing bovines](https://design.tutsplus.com/tutorials/how-to-draw-animals-cows-and-other-bovines--cms-21683)
- Falcon: [flight feathers](https://en.wikipedia.org/wiki/Flight_feather), [Rito](https://zeldawiki.wiki/wiki/Rito)
- Knight: [Milanese plate, Cleveland Museum of Art](https://www.clevelandart.org/art/96358), [Fitzwilliam Museum armour](https://data.fitzmuseum.cam.ac.uk/id/object/18164)
- Cobra: [how cobras spread the hood](https://phys.org/news/2010-04-cobras-hood-flares.html)
- Scorpion: [Invertebrate Anatomy OnLine](https://lanwebs.lander.edu/faculty/rsfox/invertebrates/vaejovis.html)
- Moth: [atlas moth](https://blog.calacademy.org/explore-science/atlas-moth), [Mothra's design](https://www.syfy.com/syfy-wire/how-godzilla-king-of-the-monsters-mothra-design)
- Dragon: [the nine resemblances](https://en.wikipedia.org/wiki/Chinese_dragon)
- Hellbender: [Missouri field guide](https://mdc.mo.gov/discover-nature/field-guide/eastern-hellbender), [Japanese giant salamander](https://en.wikipedia.org/wiki/Japanese_giant_salamander)
- Fire salamander: [AmphibiaWeb](https://amphibiaweb.org/species/4284)
- Mantis: [orchid mantis](https://en.wikipedia.org/wiki/Hymenopus_coronatus), [Lurantis](https://bogleech.com/pokemon/p753fomantis)
- Rhino beetle: [beetle horns](https://pmc.ncbi.nlm.nih.gov/articles/PMC4209975), [Heracross](https://en.wikipedia.org/wiki/Heracross)

## Video

- Music: "Fucking It Up" by Sex Mex. The song belongs to its owners and is not covered by this repository's license.

Every sound in Gyre itself is computed, with no recordings.

## Gyromancer: part ratings (rogue/xparts.js)

The attack, defence, stamina, dash and lock numbers on bits, and the three numbers on ratchets and assist blades, follow the published ratings for the real parts, checked across fan databases in December 2026: byybladebuilder.com/parts, beybladebrew.com/parts.html, beybase.com (measured weights), xciclopedia.com and beycommunity.com. How each bit moves also draws on the bit guides at note.com/kamen_a and monkeemods.com. Shapes, models, blade names, blade tricks and what a part does inside a freeze are this game's own. Not affiliated with or endorsed by the makers of the toys.

## Gyromancer: paintings (rogue/people, rogue/arenas, rogue/spots, rogue/ground, rogue/back, rogue/made, rogue/pics)

The nine people of the Circuit, the 31 arena paintings, the ground, backdrop and building material of each arena (rogue/ground, rogue/back, rogue/made) the 12 shops and meeting places (rogue/spots), and the pictures on moves, abilities, techniques, charms, gimmicks, launchers, rings and map stops with the launching hand (rogue/pics) were generated for this game with Higgsfield, from descriptions written for it. The blinking, talking, breathing and swaying is done by rogue/cast.js.
