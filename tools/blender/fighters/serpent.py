"""Backwash: a naga, a king cobra from the waist down and from the neck up.
From life: the hood is the neck's own ribs swung outward, so it starts behind the jaw and runs down into the shoulders with no edge; the head is a flat
wedge, broad at the venom glands behind the eyes; the belly is one row of wide plates from the throat to the tail. The trunk has no hips: it just goes on."""
from kit import *
from hands import *

def build():
    F = Fighter('serpent', dict(u=2.6, f=2.7, sh=[-.1, 1.62, .95], rest=[1.5, 3.3, -2.5], head=[.55, 2.75], r0=.55, r1=.44, r2=.5, tor=dict(w=1.55, d=1.15, h=2.8),
        chain=dict(kind='coil', at=[-.1, 0, -1.7], dir=[0, 0, -1], up=[-1, 0, 0], len=27, n=36),
        hang=[dict(name='jaw', on='head', at=[.35, 0, 2.62], jaw=.62)],
        gear=dict(head=dict(t=[-.4, .72, .25], b=[.35, .6], c=1.05, r=.8), sh=.95)))
    H = F.headf; hd = lambda *P: H(P)
    # trunk: ribcage narrowing to a snake's waist
    body = [loft([(-.1, 0, 1.75), (-.12, 0, .95), (.02, 0, .1), (.02, 0, -.9), (-.08, 0, -1.7), (-.1, 0, -2.4)], [(.55, .7), (.92, 1.32), (.98, 1.3), (.78, .92), (.86, .92), (.95, .98)], 24, up=(1, 0, 0))]
    body += pair([ball((.52, .55, .62), (.42, .62, .42), rot(0, 20, 12)), loft([(-.15, .35, 1.9), (-.25, .95, 1.4), (-.12, 1.55, 1.1)], [.42, .48, .42]),              # chest, and the slope from neck to shoulder
                  loft([(-.55, .75, 1.0), (-.6, .85, .1), (-.35, .55, -1.0)], [(.36, .5), (.34, .42), (.2, .25)]), loft([(.55, .62, -.1), (.62, .5, -.8), (.55, .3, -1.6)], [.26, .24, .18])])
    neck = [loft([(-.2, 0, 1.3), (-.35, 0, 2.1), (-.1, 0, 2.75), (.3, 0, 2.95)], [(.62, .72), (.5, .6), (.44, .52), (.4, .5)], 20, up=(1, 0, 0), on='neck')]
    # hood: two broad wings of the neck, thick at the spine, thin at the rim, cupped forward
    def rim(q): return 2.05 * math.sin(math.pi * min(1, .10 + q * .82)) ** .62 + .10
    def sail(u, v): y = (u * 2 - 1); w = rim(v); return A(-.46 + .30 * abs(y) ** 1.8 * w * .55 + .10 * v, y * w, 1.05 + v * 2.75 - .28 * y * y * (v - .3))
    neck += shell(sail, 44, 26, .27, col='main', on='neck')
    # skull: a flat wedge, wide behind the eyes, with brow ridges over them
    skull = [loft(hd((-.55, 0, .15), (-.1, 0, .22), (.55, 0, .2), (1.15, 0, .08), (1.52, 0, -.02)), [(.34, .5), (.42, .82), (.38, .72), (.27, .46), (.18, .33)], 22, on='head')]
    skull += pair([loft(hd((-.35, .5, .06), (.05, .64, .05), (.5, .55, .02)), [.26, .34, .24], on='head'), loft(hd((.22, .5, .42), (.66, .50, .44), (1.08, .32, .25)), [(.10, .16), (.13, .17), (.07, .1)], on='head'), ball(hd((1.36, .16, .1))[0], (.17, .12, .10), on='head')])
    big = lambda gs: [g.grow(1.28, F.hd + A(-.1, 0, 0)) for g in gs]; big(skull)
    arm = pair([loft([F.sh + A(-.05, -.25, .1), F.sh, F.up((0, 0, .7))[0], F.up((0, 0, 1.6))[0], F.el, ], [.55, .56, .47, .38, .36], on='armL'), loft(F.up([(-.16, 0, .45), (-.2, 0, 1.1), (-.1, 0, 1.9)]), [.3, .36, .22], on='armL'), loft(F.up([(.16, 0, .7), (.2, 0, 1.3), (.12, 0, 2.2)]), [.25, .3, .2], on='armL'),
                loft([F.el, F.fo((0, 0, .55))[0], F.fo((0, 0, 1.5))[0], F.ha], [.37, .42, .33, .24], on='armL'), loft(F.fo([(-.1, .12, .15), (-.12, .16, .9), (0, .05, 1.8)]), [.26, .32, .18], on='armL')])
    # hands: long and narrow, four fingers and a thumb, knuckles in an arc
    palm, claws = open_hand(F, 1.10, 4, w=.42, L=1.10, r=.115, wrist=(.21, .22), spread=10, claw=dict(L=.62, r=.84))
    # tail: thick to the first turn, long taper to a whip
    tl = [loft(F.tail([(0, 0, -.7), (0, 0, .6), (0, 0, 5), (0, 0, 12), (0, 0, 19), (0, 0, 24), (0, 0, 27)]), [(.9, .95), (.95, .98), (.95, 1.0), (.78, .82), (.5, .53), (.27, .28), (.05, .05)], 22, 60, up=(-1, 0, 0), on='tail')]
    def paint(P, N):
        z, x, y = P[:, 2], P[:, 0], P[:, 1]; front = np.where(z < -1.7, x + .1, x); hw = np.interp(z, [-28, -20, -8, -1.7, .4, 1.6, 2.4], [.02, .3, .58, .62, .72, .5, .42]); up = (z < 2.62) & (z > -28.6)
        belly = step(-.10, .06, hw - np.abs(y)) * step(-.02, .25, N[:, 0]) * up; arm = np.abs(y) > 1.75; belly = np.where(arm & (z < 1.5), 0, belly)
        dia = np.sin(z * 1.55 + .5) - .10 - .62 * np.arctan2(np.abs(y), -P[:, 0]); low = step(-3.0, -3.8, z); saddle = step(-.07, .07, dia) * low; trim = step(-.30, -.20, dia) * low                                        # bands over the back
        sp = lambda c, r: step(r + .05, r - .05, np.hypot(np.abs(y) - c[0], z - c[1])); bk = (x < -.05) & (N[:, 0] < -.2) & (z > 1.5); eye = sp((1.0, 2.75), .42) * bk; pup = sp((1.0, 2.75), .22) * bk       # the spectacle on the back of the hood
        inner = (N[:, 0] > .2) & (z > 1.5) & (z < 3.9) & (x < .32) & (np.abs(y) > .42); rim = step(.5, .62, np.abs(y) / (2.05 * np.sin(np.pi * np.clip(.10 + (z - 1.05) / 2.6 * .82, .02, .98)) ** .62 + .10)) * inner; web = inner * step(.42, .5, np.abs(y)) - rim
        return [('acc', belly), ('acc', trim * (1 - belly)), ('dark', saddle * (1 - belly)), ('dark', web * (z < 3.75)), ('main', rim), ('acc', eye), ('dark', pup), ('dark', ((np.abs(y) > 2.2) & (z < -.6)) * step(.6, .8, np.sin((P @ F.dF) * 5.2)) * .0)]
    def scutes(P):                                                                      # the belly plates overlap like shingles, each lip pressed over the next
        z, y = P[:, 2], P[:, 1]; hw = np.interp(z, [-28, -20, -8, -1.7, .4, 1.6], [.02, .3, .58, .62, .72, .5]); fr = (np.abs(y) < hw + .02) & (P[:, 0] > np.where(z < -1.7, .1, .2)) & (z < 1.7); s = (z * 2.4 + 100 + .10 * np.cos(y * 3)) % 1; return fr * .05 * (s - .55)
    F.flesh(body + neck + skull + arm + pair(palm) + tl, vox=.065, smooth=5, tris=27000, paint=paint, marks=[scutes, both(crease([(-.05 + .55, .75, 2.95), (1.0, .62, 2.74), (1.75, .42, 2.62), (2.1, .1, 2.6)], .05, .05))])
    # lower jaw swings: dark mouth, its own row of plates beneath
    F.flesh(big([loft(hd((-.1, 0, -.12), (.45, 0, -.2), (1.0, 0, -.2), (1.36, 0, -.14)), [(.15, .55), (.15, .58), (.12, .38), (.08, .22)], 20, on='jaw')]), vox=.05, smooth=4, tris=1200, paint=lambda P, N: [('dark', step(.2, .5, N[:, 2])), ('acc', step(-.3, -.6, N[:, 2]))])
    eyes = [ball(hd((.66, .53, .28))[0], (.27, .14, .20), rot(0, 14, -18), 'glow', 'head', 14), ball(hd((.70, .635, .285))[0], (.05, .04, .15), rot(0, 14, -18), 'dark', 'head', 10)]
    fang = [horn(hd((1.12, .24, -.02), (1.2, .25, -.32), (1.08, .24, -.68)), .085, 8, on='head')]
    F.add(pair(claws + big(eyes + fang)))
    # a worked collar at the throat and bands on the arms: the only things it wears
    def cuff(z0, z1, r, fr): return pair(shell(lambda a, v: fr([(math.cos(a * 2 * math.pi) * r(v), math.sin(a * 2 * math.pi) * r(v), z0 + (z1 - z0) * v)])[0], 26, 4, .07, .045, 'acc', 'dark', 'armL', closed=True))
    F.add(cuff(1.75, 2.3, lambda v: .37 - .05 * v, F.fo), cuff(1.15, 1.42, lambda v: .50, F.up))
    return F
