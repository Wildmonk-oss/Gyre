"""Horn Breaker: kabutomushi, the Japanese rhinoceros beetle, stood up as an armoured heavyweight.
From life: a long horn sweeps up from the head and forks twice, like a pitchfork; a short one, forked once, points forward from the pronotum over the
head. The pronotum is a single smooth dome that hoods the small head, and the legs come out from under its edge. Behind it two wing cases meet in a straight
seam. Shins widen toward the foot, carry teeth on the outer edge, and end in hooked claws.
He is built like a crab: dark soft skin all the way through, and over it one smooth shell to every bone, none of them crossing a joint. The big shell is in two
storeys, the wing cases on the ribs and the tail plates on the hips, sliding one under the other when he bends."""
from kit import *
from hands import *
from bull import Skin
import chunky as C

LEAN = .24                                                                  # how far he leans at ease. The legs are drawn upright, as they stand on the floor, and tipped back by that much into the chest's space
tip = lambda P: np.atleast_2d(np.asarray(P, float)) @ rot(0, -math.degrees(LEAN), 0).T
UPR = [A(-.40, 1.30, -1.95), A(.66, 2.02, -3.22), A(-.02, 2.25, -4.80), A(.70, 2.36, -5.27)]     # hip, knee, ankle, ball of the foot
LEG = [tip(p)[0] for p in UPR]
K = 1.36                                                                    # how much bigger than drawn the head is

HK = .76                                                                    # the hand against how it was first drawn: the owner found it too big
def paw(F):
    """A digger's hand: a slab of a palm and three short thick fingers that are mostly claw, with a thumb like them. The fingers shut together, the thumb against them.
    Leather, and nothing on it: the knuckles, the cords to them and the creases over the joints are cut into the skin (the lines it returns), and each claw grows out of a swollen quick."""
    k = HK; h = lambda *P: F.hand(np.array(P, float) * k); up = h((0, 0, 1))[0] - h((0, 0, 0))[0]; lines = [([(-.30, -.50, .22), (-.30, 0, .50), (-.30, .50, .22)], .05, .04), ([(-.02, -.56, .22), (-.02, 0, .52), (-.02, .56, .22)], .045, .03)]
    o = [loft(h((-.55 / k, 0, 0), (-.05, 0, 0), (.45, .02, .04), (.95, .02, .02)), [(.40, .43), (.35, .42), (.35, .56), (.27, .59)], 20, 20, on='handL', up=up, col='dark'), loft(h((.0, -.20, -.10), (.28, -.66, -.22)), [.40 * k, .34 * k], 14, on='handL', col='dark')]; c = []
    for y, l, w in ((-.63, .94, -.14), (.02, 1.06, 0), (.66, .90, .16)):
        o += [ball(h((.98, y, .14))[0], .35 * k, None, 'dark', 'handL', 14), loft(h((.95, y, .08), (1.24, y + w * .45, .05), (1.46, y + w * .8, -.04), (1.66, y + w, -.18)), [.37 * k, .32 * k, .35 * k, .39 * k], 14, on='fingL', col='dark')]
        c.append(talon(h((1.46, y + w * .8, -.05), (1.86, y + w * 1.4, -.16), (2.32 * l, y + w * 1.8, -.58), (2.50 * l, y + w * 2.0, -1.22 * l)), .35 * k, 'steel', 'fingL', up=up, n=14, m=18, slim=.9, sharp=2.4))
        lines += [([(1.27, y - .34, .22), (1.27, y, .40), (1.27, y + .34, .22)], .04, .035), ([(.05, y * .42, .50), (.50, y * .8, .52), (.86, y, .48)], .07, -.035)]      # the crease over the joint, and the cord to the knuckle
    o.append(loft(h((.22, -.62, -.22), (.42, -.98, -.36), (.60, -1.14, -.52), (.72, -1.24, -.64)), [.33 * k, .29 * k, .31 * k, .35 * k], 14, on='thumL', col='dark'))
    c.append(talon(h((.56, -1.11, -.50), (.86, -1.34, -.74), (1.20, -1.30, -1.18), (1.32, -1.02, -1.66)), .31 * k, 'steel', 'thumL', up=up, n=14, m=18, slim=.9, sharp=2.4))
    return o, c, [(np.array(P, float) * k, w, d) for P, w, d in lines]

def build():
    F = Fighter('beetle', dict(feet=.2, aside=7.4, wide=1.25, whirl=.62, panel=.92, hr=.80, u=2.35, f=2.45, sh=[.15, 2.75, .35], rest=[2.5, 4.7, -1.7], head=[1.85, 1.0], r0=.85, r1=.62, r2=.9, tor=dict(w=2.7, d=2.2, h=3),
        spine=[-1.75, -.55], legs=dict(zip(('hip', 'knee', 'ankle', 'ball'), [p.tolist() for p in LEG])), tall=.5, stance=[LEAN, .2, -.2, 6.0, [2.2, -4.3, 3.15], [3.2, 4.3, 3.3], -.10],
        hang=[dict(name='jaw', on='head', at=[2.0, 0, .30], jaw=.34), dict(name='caseL', on='chest', at=[-1.2, .3, 2.9], jaw=.40, ax=[.80, .60, 0]), dict(name='tailL', on='hips', at=[-1.6, .5, -.4], x=.03, y=.03, drag=.22, rate=1.8), dict(name='beads', on='chest', at=[1.2, 0, 1.5], y=.04, x=.05, drag=-.30, rate=2.2), dict(name='beads2', on='beads', at=[2.3, 0, .1], y=.06, x=.08, drag=-.40, rate=2.6, ph=-.9), dict(name='seal', on='beads2', at=[2.75, 0, -.62], y=.05, x=.10, drag=-.35, rate=3.0, ph=-1.7), dict(name='tassel', on='seal', at=[2.82, 0, -2.0], y=.10, x=.16, drag=-.55, rate=3.4, ph=-2.6),
            dict(name='antL', on='head', at=[2.9, .79, .54], x=.10, y=.14, rate=3.4), dict(name='fingL', on='handL', at=[0, 0, 0], grip=.85, ax=[0, 1, 0]), dict(name='thumL', on='handL', at=[0, 0, 0], grip=.6, ax=[0, 0, 1])],
        gear=dict(head=dict(t=[-.05, .85, .2], b=[.75, .4], c=.9, r=.85), sh=1.3)))
    hd = lambda *P: F.headf(P); big = lambda gs: [g.grow(K, F.hd) for g in gs]; H = lambda *P: (hd(*P) - F.hd) * K + F.hd; up, fo = F.up, F.fo; X = A(1, 0, 0); hat = lambda *P: F.hand(np.array(P, float)); hw = lambda v: hat(v)[0] - hat((0, 0, 0))[0]
    for h in F.rig['hang']:                                                  # the hinges of the hand, where the knuckles came out
        if h['name'][:4] in ('fing', 'thum'):
            s = 1 if h['name'][-1] == 'L' else -1; p = hat(A(*((.98, 0, .02) if h['name'][0] == 'f' else (.24, -.62, -.22))) * HK)[0]; a = hw((0, 1, 0) if h['name'][0] == 'f' else (.55, .10, .83)); h['at'] = [float(p[0]), float(s * p[1]), float(p[2])]; h['ax'] = [float(s * a[0]), float(a[1]), float(s * a[2])]
    # ---- the soft body: dark skin from neck to toe, with folds where it gives
    F.kind = 'skin'                                  # what these surfaces are made of
    body = [loft([(-.1, 0, 2.1), (-.05, 0, 1.0), (.10, 0, -.2), (.14, 0, -1.3), (.05, 0, -2.2), (-.05, 0, -2.85)], [(1.2, 1.9), (1.8, 2.45), (1.95, 2.3), (1.80, 2.1), (1.25, 1.6), (.5, .8)], 28, up=X, col='dark'), ball((-1.25, 0, -.9), (1.45, 1.9, 1.75), rot(0, 25, 0), 'dark', n=26)]
    neck = [loft([(.0, 0, 1.2), (1.0, 0, 1.15), (2.0, 0, 1.0)], [(1.2, 1.6), (1.0, 1.25), (.75, .9)], 20, col='dark', on='neck')]
    arm = pair([loft([F.sh + A(-.05, -.7, .05), F.sh, up((0, 0, .7))[0], up((0, 0, 1.6))[0], F.el, *fo([(0, 0, .7), (0, 0, 1.6), (0, 0, 2.1), (0, 0, 2.45)])], [.80, .78, .72, .62, .58, .60, .60, .52, .46], 18, 40, col='dark', on='armL')])
    a, b, c, d = UPR; leg = [loft([a + A(-.1, -.2, .2), a, (a + b) / 2, b, (b + c) / 2, c, (c + d) / 2 + A(0, 0, .12), d + A(0, 0, .10)], [.80, .80, .62, .50, .46, .42, (.24, .50), (.18, .55)], 18, 44, col='dark', on='legL').to(tip)]
    hoop = lambda fr, z, r=.62: both(crease([fr([(r * math.cos(a), r * math.sin(a), z)])[0] for a in np.linspace(0, 2 * math.pi, 13)], .06, .05))       # a fold right round a limb, where the skin gives at the joint
    S = Skin(F.flesh(body, vox=.08, smooth=5, keep='geo')); folds = [hoop(up, 1.98, .66), hoop(up, 2.20), hoop(fo, .14), hoop(fo, .34)] + [crease(spline([(math.cos(a) * -3.0, math.sin(a) * 2.6, z) for a in np.linspace(-1.3, 1.3, 9)], 20), .11, .09) for z in (-.2, -.7, -1.2, -1.7)]
    F.flesh(body + neck + arm, vox=.07, smooth=5, tris=13000, soft=.2, wblur=3, long=.34, marks=folds); fist_, claws, cut = paw(F); mk = lambda g: [(lambda L, w, d: crease([F.hand([p])[0] * A(1, g, 1) for p in L], w, d))(*q) for q in cut]
    for g in (1, -1): F.flesh([q if g > 0 else q.flip() for q in leg], vox=.06, smooth=4, tris=3600, long=.30); F.flesh([q if g > 0 else q.flip() for q in fist_], vox=.045, smooth=3, tris=4600, soft=.10, wblur=2, long=.30, marks=mk(g))
    F.kind = 'claw'                                  # what these surfaces are made of
    F.add(pair(claws))
    # ---- one shell to a bone. Every one is an egg with its ends tucked in, so they roll past one another; and every one is a worked plate: a gold lip at each end that is
    # part of it, a line cut inside the lip, and down its outer face a keel with a line cut either side
    F.kind = 'shell'                                  # what these surfaces are made of
    grid = lambda n, *x: np.unique(np.clip(np.round(np.r_[np.linspace(0, 1, n), x], 4), 0, 1)); du = lambda u: min(u % 1, 1 - u % 1)
    def worked(fn, on, lip=(.13, .87), lh=(.05, .05), keel=.14, lames=2, n=(20, 9), thick=.14):
        cut = [lip[0] + (lip[1] - lip[0]) * i / lames for i in range(1, lames)]
        def h(u, v, p):                                                      # between the lips it is lames, each lapping over the next toward the hand or foot; the keel runs over them all
            s = (v - lip[0]) / (lip[1] - lip[0]) * lames; mid = lip[0] < v < lip[1]
            return keel * max(0, 1 - du(u) / .035) * step(lip[0] - .02, lip[0] + .10, v) * step(lip[1] + .02, lip[1] - .10, v) + lh[0] * (v < lip[0]) + lh[1] * (v > lip[1]) + (.075 * (s % 1) if mid else 0)
        col = lambda u, v, p: 'acc' if v < lip[0] or v > lip[1] or du(u) < .012 and lip[0] < v < lip[1] else 'main'
        return C.carved_ow(fn, grid(n[0] + 1, .011, .035, .989, .965), grid(n[1], *[q + o for q in (*lip, *cut) for o in (-.009, .009)]), thick, h, col, 'main', 'dark', on, closed=True, roll=.3)
    xu, xf = up((1, 0, 0))[0] - F.sh, fo((1, 0, 0))[0] - F.el
    F.add(pair(worked(C.sleeve_ow(up, [(0, 0, .36), (.05, 0, .85), (.04, 0, 1.40), (.02, 0, 1.84)], [(.84, .86), (1.08, 1.04), (1.04, .98), (.80, .78)], xu, .14, .62), 'upL')
        + worked(C.sleeve_ow(fo, [(.02, 0, .36), (.02, 0, .85), (.04, 0, 1.50), (.05, 0, 2.20)], [(.80, .82), (1.08, 1.08), (1.22, 1.18), (1.12, 1.06)], xf, .12, .70), 'foL', (.10, .84), (.05, .09), .15, 3)))
    F.add(pair([horn(fo([(.92 + .14 * i, .0, z), (1.52 + .16 * i, .0, z + .02), (1.98 + .16 * i, .0, z - .50)]), .30, 12, 10, col='acc', on='foL') for i, z in enumerate((.92, 1.50))]))      # two teeth out of the keel of the forearm
    hip, kn, an, ba = UPR; th, sn = kn - hip, an - kn; stand_ = lambda gs: pair([g.to(tip) for g in gs]); Yv = A(0, 1, 0)
    F.add(stand_(worked(C.sleeve_ow(lambda P: np.atleast_2d(P), [hip + th * .16 + A(.04, .10, .04), hip + th * .52 + A(.0, .12, .04), hip + th * .90 + A(.03, .04, .02)], [(.72, .80), (.92, .94), (.70, .74)], X, .16, .66), 'thL', (.16, .84))
        + [ball(kn + A(.14, .03, 0), (.62, .66, .62), None, 'main', 'thL:.5+shL:.5', 20)]
        + worked(C.sleeve_ow(lambda P: np.atleast_2d(P), [kn + sn * .24 + A(.02, 0, 0), kn + sn * .55 + A(.02, 0, 0), kn + sn * .84 + A(.05, .02, 0), kn + sn * 1.0 + A(.08, .02, 0)], [(.62, .64), (.82, .78), (1.04, .98), (1.0, .94)], Yv, .12, .62), 'shL', (.12, .86), (.05, .08), .15, 3)))
    F.add(stand_([horn([kn + sn * t + A(.02, r * .8, 0), kn + sn * t + A(.02, r + .34, -.04), kn + sn * t + A(.02, r + .60, -.30)], .22, 8, 7, col='acc', on='shL') for t, r in ((.50, .80), (.74, .98))]))      # the teeth down the outer edge of the shin, out of its keel
    F.add(stand_([loft([an + A(-.10, .02, -.20), (an + ba) / 2 + A(.10, 0, -.02), ba + A(.16, 0, -.04)], [(.40, .66), (.44, .82), (.30, .74)], 20, 14, up=(0, 0, 1), on='ftL')] + [horn([(ba[0] + .16, ba[1] + y, ba[2] + .02), (ba[0] + .72, ba[1] + y * 1.25, ba[2] + .10), (ba[0] + 1.10, ba[1] + y * 1.4, ba[2] - .24)], .37, 12, 10, col='acc', on='toeL') for y in (-.48, .02, .52)]))
    # ---- pronotum: a hood over the head, out to the shoulders, with a horn of its own that forks once
    def rim(a): c, q = math.cos(a), math.sin(a); return A(.25 + (1.75 if c > 0 else 1.35) * abs(c) ** .9 * np.sign(c), 2.45 * np.sign(q) * abs(q) ** .85, 1.55 + .55 * max(0, c) ** 1.5 - .55 * abs(q) ** 3 + .7 * max(0, -c))
    def dome(u, v): a = u * 2 * math.pi; q = rim(a); k = 1 - v; e = (1 - k ** 2.4) ** .6; return A(.25 + (q[0] - .25) * k, q[1] * k, q[2] + (3.45 - q[2]) * e)
    th_ = [loft([(.35, 0, 3.0), (.75, 0, 3.7), (1.0, 0, 4.35)], [(.90, 1.05), (.54, .60), (.42, .50)], 16)] + pair([loft([(.95, .05, 4.25), (1.10, .50, 4.70), (1.0, .80, 5.35)], [.40, .33, .05], 10)])
    ha, hd_ = A(.35, 0, 3.0), unit((.40, 0, 1.35)); kk_ = lambda P: (P - A(.83, 0, 3.9)) @ unit((.36, 0, .93))
    def pro_h(u, v, p):                                                      # worked into the hood: its lip and the line inside it, a collar thrown up round the root of the horn, a seam down the back, and a brow swept back from the horn to each shoulder
        q = p - ha; d = np.linalg.norm(q - hd_ * (q @ hd_)); uu = min(u, 1 - u); ur = .09 + .22 * max(0, (.80 - v) / .66) ** 1.4
        return .07 * (v < .075) - .035 * math.exp(-((v - .125) / .014) ** 2) + .13 * math.exp(-((d - .80) / .08) ** 2) * (v > .5) - .045 * math.exp(-((u - .5) / .008) ** 2) * step(.14, .24, v) * step(.86, .76, v) + .06 * math.exp(-((uu - ur) / .022) ** 2) * step(.12, .22, v) * step(.84, .70, v)
    F.add(C.carved_ow(dome, grid(57, .492, .508, .48, .52), np.unique(np.minimum(grid(24, .065, .085, .11, .125, .14), .975)), .30, pro_h, lambda u, v, p: 'acc' if v < .075 else 'main', 'main', 'dark', closed=True, roll=.35))
    F.kind = 'horn'                                  # what these surfaces are made of
    F.flesh(th_, vox=.05, smooth=3, tris=4200, marks=[lambda P: .07 * np.exp(-((kk_(P) + .10) / .06) ** 2) - .06 * np.exp(-((kk_(P) - .05) / .04) ** 2)], paint=lambda P, N: [('acc', step(-.02, .02, kk_(P)))])
    # ---- the shell: wing cases on the ribs, cut down the middle, and under their hem the tail plates, which go with the hips
    F.kind = 'shell'                                  # what these surfaces are made of
    Tl = rot(0, 14, 0)
    def hill(b, e, r): return A(-.95, 0, .10) + Tl @ (A(-3.20 * math.cos(e) * math.cos(b), 3.68 * max(0, math.cos(e)) ** .92 * math.sin(b), 3.35 * math.sin(e) * (1 if e > 0 else 1.10)) * r)
    def case_(u, v): b = .012 + u * (1.94 - .16 * v); back = math.exp(-(b / 1.0) ** 2); return hill(b, math.radians(86 - (104 + 14 * back) * v), 1 + .035 * step(.86, 1, v))
    def tail_(u, v): b = .012 + u * (1.36 - .30 * v); back = math.exp(-(b / .8) ** 2); return hill(b, math.radians(12 - (70 + 12 * back) * v), .925 + .02 * step(.8, 1, v))
    def lid(f, on, fl, top=.08, boss=0., n=(27, 23)):                           # a wing case or tail plate, worked: a gold border round its outer edge and hem and a lip along the seam, both part of it; a line cut inside the border; flutes down it; the shoulder boss
        def h(u, v, p):
            e = step(top, top + .14, v) * step(.89, .76, v); d = min(abs(u - q) for q in fl); z = .07 * (u < .04) + .11 * (u > .93 or v > .925) + e * (.035 * min(1, d / .07) - .035 * math.exp(-(d / .012) ** 2))
            if u < .93 and v < .925: z -= .055 * math.exp(-((min(.93 - u, .925 - v) - .045) / .016) ** 2) * step(.02, .08, u)
            return z + boss * math.exp(-(((u - .70) / .11) ** 2 + ((v - .15) / .075) ** 2))
        return C.carved_ow(f, grid(n[0], .03, .05, .92, .94, .885, .87, .90, *[q + o for q in fl for o in (-.07, -.014, 0, .014, .07)]), grid(n[1], .915, .935, .88, .865, .895, top, top + .14), .32, h, lambda u, v, p: 'acc' if u < .04 or u > .93 or v > .925 else 'main', 'main', 'main', on, roll=.4)
    F.add(pair(lid(case_, 'caseL', (.30, .56, .80), .08, .10) + lid(tail_, 'tailL', (.36, .72), .26, 0, (21, 15))))
    # ---- underside: overlapping belly plates, each going with its own stretch of the trunk
    for i in range(3):
        z0 = -.95 - i * .64; w = 1.55 - .10 * i
        def ster(u, v): b = (u - .5) * 2 * w; z = z0 + .12 - .86 * v - .16 * math.cos(b); d = A(math.cos(b), math.sin(b), 0); return S.out((0, 0, z), d, 3.4, .5) + d * (.05 + .18 * v)
        F.add(C.carved_ow(ster, grid(15), grid(5, .68, .72), .20, lambda u, v, p: .05 * (v > .70), lambda u, v, p: 'acc' if v > .70 else 'dark', 'dark', 'dark', roll=.3))      # each plate ends in a gold lip of its own
    def breast(u, v): b = .03 + u * (1.35 - .35 * v); z = 1.0 - (1.95 - .75 * u ** 1.5) * v; d = A(math.cos(b), math.sin(b), 0); return S.out((0, 0, z), d, 3.4, .5) + d * (.08 + .20 * v ** 2 + .16 * math.sin(math.pi * u) * math.sin(math.pi * min(1, .2 + v)))
    edge = lambda u, v: min(1 - u, 1 - v, v)
    F.add(pair(C.carved_ow(breast, grid(15, .90, .92, .85, .03, .05), grid(11, .07, .09, .90, .92, .14, .85), .24, lambda u, v, p: .055 * (edge(u, v) < .085) + .05 * (u < .04) - .03 * math.exp(-((edge(u, v) - .14) / .014) ** 2), lambda u, v, p: 'acc' if edge(u, v) < .085 else 'main', 'main', 'dark', roll=.4)))
    # ---- head: a small flat wedge with a squared lip; the horn grows out of all of its top
    F.kind = dict(dark='shell', main='horn', acc='horn')                                  # what these surfaces are made of
    skull = [loft(hd((-.5, 0, .0), (.1, 0, .05), (.65, 0, -.02), (1.02, 0, -.10)), [(.45, .7), (.52, .80), (.34, .60), (.13, .40)], 20, col='dark', on='head')]
    skull += pair([loft(hd((-.25, .66, .38), (.35, .82, .42), (.80, .64, .27), (1.12, .34, .10)), [.21, .22, .19, .12], on='head'), loft(hd((-.40, .66, -.10), (.10, .82, -.32), (.58, .70, -.44), (.95, .44, -.42)), [(.26, .16), (.24, .16), (.18, .14), (.09, .08)], 12, on='head')]) + [loft(hd((.55, 0, .36), (.98, 0, .14), (1.26, 0, -.12)), [(.22, .50), (.18, .36), (.09, .16)], 14, on='head')]      # brow, cheek plate and nose
    hn = [loft(hd((-.1, 0, .15), (.70, 0, .42), (1.30, 0, 1.0), (1.55, 0, 1.75), (1.50, 0, 2.5), (1.32, 0, 3.15)), [(.66, .80), (.74, .80), (.64, .68), (.55, .58), (.50, .54), (.46, .64)], 20, up=(0, 0, 1), on='head')]
    hn += pair([loft(hd((1.34, .05, 2.90), (1.27, .56, 3.40), (1.15, 1.06, 3.82), (1.02, 1.16, 4.45), (.86, .90, 5.15)), [.46, .42, .38, .28, .03], 14, on='head'), loft(hd((1.17, .96, 3.68), (1.08, 1.50, 3.86), (.96, 1.98, 4.36)), [.34, .27, .03], 12, on='head'), loft(hd((1.12, 1.0, 4.02), (1.03, .72, 4.28), (.98, .58, 4.55)), [.27, .19, .03], 10, on='head')])
    cb, tb = H((1.44, 0, 2.75))[0], unit((-.267, 0, .964))
    def rings(P): k = (P - cb) @ tb; chip = H((1.03, 1.17, 4.62))[0]; return ((-.045 * sum(np.exp(-((k - q) / .04) ** 2) for q in np.arange(-.45, -2.5, -.29)) + .09 * np.exp(-((k + .12) / .07) ** 2) - .07 * np.exp(-((k - .05) / .045) ** 2)) * (np.abs(P[:, 1]) < 1.2) - .16 * np.exp(-(np.linalg.norm(P - chip, axis=1) / .17) ** 2)) * (P[:, 2] > 2.5)      # the horn grows in rings, close and deep at the root
    eye_ = H((.58, .66, .08))[0]; socket = both(lambda P: (lambda r: -.06 * np.exp(-((r - .50) / .07) ** 2) + .04 * np.exp(-((r - .68) / .08) ** 2) * (P[:, 2] > eye_[2]))(np.linalg.norm((P - eye_) * A(1, 1.5, 1.3), axis=1)))      # each eye sits in a socket cut round it, under a brow
    F.flesh(big(skull + hn), vox=.055, smooth=3, tris=11500, marks=[rings, socket], paint=lambda P, N: [('acc', step(-.02, .02, (P - cb) @ tb) * (P[:, 2] > 2.5))])      # the gold fork grows out of the blue shaft past a rolled lip, and there is a chip out of one tine
    F.kind = 'gem'                                  # what these surfaces are made of
    F.add(pair(big([ball(hd((.58, .66, .08))[0], (.40, .24, .28), rot(0, 18, -28), 'glow', 'head', 14)])))
    F.kind = 'shell'                                  # what these surfaces are made of
    F.add(pair([loft(H((.78, .58, -.34), (1.08, 1.02, -.62), (1.28, 1.46, -.66)), [.12, .10, .10], 8, 8, on='antL')] + [feather(H((1.26, 1.42, -.66), (1.40 + .12 * i, 1.66 - .10 * i, -.64), (1.54 + .24 * i, 1.90 - .20 * i, -.56)), .19, .10, (0, 0, 1), 'acc', 'antL', 8, 7) for i in (-1, 0, 1)]))
    F.flesh(big([loft(hd((.0, 0, -.50), (.45, 0, -.66), (.80, 0, -.68), (1.02, 0, -.62)), [(.20, .52), (.15, .48), (.12, .36), (.09, .22)], 18, 12, col='dark', on='jaw')]), vox=.05, smooth=2, tris=700)
    F.kind = 'tooth'                                  # what these surfaces are made of
    F.add(pair(big([talon(hd((1.06 - 1.1 * y * y, y, -.16), (1.10 - 1.1 * y * y, y, -.30), (1.05 - 1.1 * y * y, y, -.38)), .10, 'acc', 'head', n=8, m=6) for y in (.13, .37)] + [talon(hd((.98 - 1.1 * y * y, y, -.60), (1.05 - 1.1 * y * y, y, -.50), (1.03 - 1.1 * y * y, y, -.42)), .09, 'acc', 'jaw', n=8, m=6) for y in (.25,)] + [talon(hd((.82, .52, -.46), (1.14, .60, -.56), (1.32, .36, -.62)), .14, 'acc', 'jaw', n=8, m=9)])))
    # ---- prayer beads: round the back of the hood on the shell, and from the shoulders down they hang free, with the seal at the bottom
    F.kind = dict(steel='wood', acc='wood', dark='rope')                                  # what these surfaces are made of
    bd = spline([(-1.05, 0, 3.85), (-.75, 1.35, 3.55), (.05, 2.40, 2.65), (1.05, 2.70, 1.45), (1.95, 2.20, .40), (2.60, 1.15, -.35), (2.80, .42, -.62)], 60); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(bd, axis=0), axis=1))]; at = lambda q: np.array([np.interp(q, L, bd[:, i]) for i in range(3)]); n = 11
    def hung(p): k1, k2 = float(step(2.2, 1.0, p[2])), float(step(.9, -.3, p[2])); return f'chest:{max(.001, 1 - k1):.3f}+beads:{max(.001, k1 * (1 - k2)):.3f}+beads2:{max(.001, k1 * k2):.3f}'      # every bead goes with the string where it is: lying on the shell, then swinging, then swinging on that
    for i in range(n + 1):
        p = at(L[-1] * i / n); g = [ball(p, .29 + .08 * i / n, None, 'acc' if i == 7 else 'steel', hung(p), 16)]
        if i < n: q = at(L[-1] * (i + .5) / n); g.append(loft([p, q, at(L[-1] * (i + 1) / n)], [.07] * 3, 6, 3, col='dark', on=hung(q)))                          # the cord, seen between the beads
        F.add(g if i == 0 else pair(g))
    F.kind = 'metal'                                  # what these surfaces are made of
    F.add(lathe([(.02, .22), (.32, .18), (.56, .11), (.62, .21), (.78, .18), (.86, .02), (.78, -.14), (.05, -.16)], (3.02, 0, -1.22), (1, 0, -.22), 28, col='acc', on='seal'), crisp(lathe([(.30, .10), (.30, .30), (.16, .34), (.02, .34)], (3.02, 0, -1.22), (1, 0, -.22), 4, col='acc', on='seal'), .025, 1), lathe([(.40, .12), (.44, .25), (.50, .25), (.54, .12)], (3.02, 0, -1.22), (1, 0, -.22), 20, col='acc', on='seal'))
    F.kind = 'rope'                                  # what these surfaces are made of
    tp = A(2.82, 0, -2.06); F.add(lathe([(.02, .16), (.13, .12), (.17, .0), (.12, -.10), (.09, -.16), (.14, -.22), (.02, -.24)], tp, (0, 0, 1), 10, col='acc', on='seal'))                                       # the knot under the seal, and the tassel out of it
    F.add([loft([tp + A(.08 * math.cos(a), .08 * math.sin(a), -.20), tp + A(.16 * math.cos(a), .16 * math.sin(a), -.62), tp + A(.19 * math.cos(a + .3), .19 * math.sin(a + .3), -1.05 - .10 * math.cos(3 * a))], [.07, .075, .03], 5, 5, col='main', on='tassel') for a in np.arange(8) * math.pi / 4])
    return F
