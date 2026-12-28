"""Lord Vorhelm, the iron breath: a black warlord kept alive by his armour. Samurai lines (a flared, lapped neck guard, a war mask, corded shoulder boards) worn
over a padded suit, a breathing mask fed by two hoses, one long heavy cloak from the collar, a blade of light in the right hand, the left held open."""
from kit import *
from hands import *
from armour import *

def build():
    F = Fighter('warlord', dict(u=2.6, f=2.7, sh=[-.1, 2.15, 1.05], rest=[1.6, 3.8, -2.4], head=[.35, 2.25], r0=.64, r1=.52, r2=.58, tor=dict(w=2.0, d=1.5, h=3.0), sword=[1.6 + .35, -3.8, -2.4],
        hang=[dict(name='cape0', on='chest', at=[-1.0, 0, 1.7], y=.04, z=.03, drag=-.7, rate=1.5), dict(name='cape1L', on='chest', at=[-.9, 1.35, 1.6], y=.05, z=.05, drag=-.8, rate=1.5, ph=.9), dict(name='skirt', on='chest', at=[.6, 0, -1.7], y=.05, drag=-.35, rate=1.7), dict(name='tassL', on='chest', at=[.1, .85, -1.7], y=.04, drag=-.35, rate=1.7, ph=.7)]))
    # the sword hand is turned on edge, thumb up, so that the hilt runs through the closed fingers
    roll = lambda P: F.hand(np.atleast_2d(np.asarray(P, float)) @ np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)); at = roll((.90 * 1.34, 0, -.24 * 1.34))[0] * A(1, -1, 1); F.rig['sword'] = [float(q) for q in at]
    F.swordf = lambda P: at + (F.hand(P) - F.ha) * A(1, -1, 1)
    H = lambda *P: F.headf(np.array(P) * A(1.16, 1.18, 1.1))
    b = [loft([(-.15, 0, 1.9), (-.15, 0, 1.1), (0, 0, .2), (.02, 0, -.9), (0, 0, -1.7), (0, 0, -2.6)], [(.6, .85), (1.0, 1.6), (1.02, 1.42), (.86, 1.08), (.86, 1.1), (.45, .55)], 24, up=(1, 0, 0), col='dark')]
    b += pair([loft([(-.2, .3, 2.0), (-.3, 1.2, 1.65), (-.12, 2.05, 1.1)], [.48, .56, .54], col='dark'), loft([(-.5, .9, 1.2), (-.55, 1.0, .1), (-.3, .6, -1.0)], [(.45, .65), (.4, .5), (.25, .3)], col='dark')]) + [loft([(-.15, 0, 1.6), (.05, 0, 2.2), (.25, 0, 2.6)], [(.6, .66), (.5, .56), (.45, .5)], 18, up=(1, 0, 0), col='dark', on='neck')]
    arm = pair([loft([F.sh + A(0, -.3, .1), F.sh, F.up((0, 0, .8))[0], F.up((0, 0, 1.8))[0], F.el, F.fo((0, 0, .6))[0], F.fo((0, 0, 1.6))[0], F.ha], [.58, .62, .54, .44, .43, .5, .4, .32], 16, 40, on='armL', col='dark')])
    pad = lambda P: -.035 * np.exp(-((((P[:, 2] * 1.5) % 1) - .5) / .13) ** 2) * (np.abs(P[:, 1]) < 1.7) * (P[:, 2] < .3)                    # quilting round the middle
    F.flesh(b + arm, vox=.08, smooth=5, tris=10000, marks=[pad])
    gk = 1.34; grip, knuck = fist(F, gk, col='dark', wrist=(.30, .30), fr=roll); left, tips = open_hand(F, 1.36, 4, w=.42, L=1.05, r=.122, wrist=(.28, .29), spread=9, pitch=(12, -20, -44), claw=dict(L=.30, r=.96, hook=34, col='dark'), col='dark')
    F.flesh(left + [g.flip() for g in grip], vox=.05, smooth=2, tris=8500, marks=[lambda P, m=m: m(P) * (P[:, 1] < 0) for m in knuck])
    F.add(tips)
    # breastplate: broad, flat-fronted, with a ridge and a shoulder yoke
    def breast(u, v): a = math.radians((u - .5) * 215); z = 1.6 - v * 2.35; w = np.interp(v, [0, .2, .5, 1], [1.12, 1.62, 1.68, 1.28]); d = np.interp(v, [0, .25, .5, 1], [.72, 1.16, 1.30, 1.08]); c = abs(math.cos(a)) ** .75 * np.sign(math.cos(a)); return A(c * d, math.sin(a) * w, z - .30 * max(0, math.cos(a)) ** 6 * (1 - v))
    F.add(shell(breast, 40, 14, .14, .05, 'dark', 'main'), thin=.5)
    F.add(pair(shell(lambda u, v: A(1.22 - .42 * u * u + .06 * math.sin(v * math.pi), .16 + u * 1.12, .98 - v * (.95 - .3 * u) + .12 * u), 12, 8, .13, .04, 'dark', 'main')), thin=.7)
    # the box that breathes for him, and its hoses up to the mask
    F.add(loft([(1.28, 0, -.95), (1.36, 0, -.62), (1.36, 0, -.28), (1.28, 0, -.02)], [(.20, .64), (.24, .74), (.24, .74), (.20, .64)], 20, 12, up=(1, 0, 0), sec='box', cap=.25, col='dark'))
    for y, z, w, c in ((-.40, -.30, .14, 'glow'), (0, -.30, .14, 'steel'), (.40, -.30, .14, 'glow'), (-.24, -.68, .30, 'steel'), (.36, -.68, .14, 'acc')): F.add(loft([(1.52, y, z - .09), (1.60, y, z), (1.52, y, z + .09)], [(.05, w), (.07, w * 1.08), (.05, w)], 12, 6, up=(1, 0, 0), sec='box', cap=.2, col=c))
    hose = lambda P: [loft(spline(P, 40), [.115 + .022 * math.cos(i * math.pi) for i in range(40)], 10, 80, col='dark', on='neck')]
    F.add(pair(hose([(1.2, .45, .35), (1.46, .78, .95), (1.30, .82, 1.65), (.98, .42, 2.0)])), thin=.5)
    # belt, hoops and boards
    F.add(shell(lambda u, v: A(math.cos(u * 2 * math.pi) * .98, math.sin(u * 2 * math.pi) * 1.2, -1.35 - .42 * v), 30, 4, .16, .05, 'dark', 'main', closed=True), loft([(1.02, 0, -1.76), (1.10, 0, -1.56), (1.02, 0, -1.36)], [(.1, .30), (.14, .36), (.1, .30)], 16, up=(1, 0, 0), sec='box', cap=.3, col='steel'), ball((1.22, 0, -1.56), (.08, .13, .13), col='glow', n=12), thin=.6)
    def board(R, y, n, on, w=1.0): return [q for i in range(n) for q in shell(lambda u, v, i=i: A(.98 - 1.1 * (u - .5) ** 2 + .10 * i + .13 * v, (u - .5) * w * (1.1 + .07 * i), -i * .42 - v * .54), 12, 4, .10, .04, 'acc', 'main', on)]
    F.add(pair([g.move((.08, y, -1.66), rot(0, 0, 66)) for y in (.05,) for g in board(0, y, 4, 'tassL')]), cloth((1.0, 0, -1.6), (1.4, 0, -3.75), .95, 1.0, 'skirt', 'dark', 1.5, .06, .5, seed=5), thin=.5)
    # shoulders: five lapped plates that follow the arm, corded at each edge
    sh = []; R = rot(-50, 0, 0)
    sh += lame(F.sh + A(-.05, 0, .02), R, (1.16, 1.08, 1.02), 0, 80, 'halfL', 359, 0, 'main', 'acc', flare=.10, thick=.12, bead=.045)
    for i in range(4): sh += tube(F.up, .42 + .30 * i, .90 + .30 * i, lambda v, i=i: (.86 - .065 * i) + .07 * v, 'upL', 'main', 'acc' if i == 3 else 'dark', .1, .045)
    sh += tube(F.fo, .5, 2.3, lambda v: .60 + .10 * v ** 2 - .16 * math.sin(v * math.pi) * 0, 'foL', 'main', 'dark', .12, .055, n=34) + tube(F.fo, 2.0, 2.45, lambda v: .66 - .06 * v, 'foL', 'main', 'acc', .1, .045, n=34)
    for a in (-35, 0, 35): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); sh.append(loft(F.fo([(.62 * c, .62 * s, .65), (.76 * c, .76 * s, 1.2), (.74 * c, .74 * s, 1.9)]), [(.05, .08), (.09, .12), (.04, .07)], 10, up=F.fo([(c, s, 0)])[0] - F.el, col='dark', on='foL'))
    el = np.array([F.up([p])[0] - F.sh for p in ((1, 0, 0), (0, 1, 0), (0, 0, 1))]).T; sh += lame(F.el, el @ rot(0, 90, 0), (.62, .62, .64), 0, 74, 'foL', 359, 0, 'main', 'dark')
    F.add(pair(sh), thin=.45)
    # helmet: a high smooth skull, a brow that comes down in a frown, and a neck guard that sweeps out over the shoulders in one line
    def skull(u, v):
        a = (u - .5) * 2 * math.pi * .815; k = np.interp(v, [0, .18, .38, .58, .74, 1], [.03, .58, .88, .99, 1.12, 1.80]); z = np.interp(v, [0, .18, .38, .58, .74, 1], [1.42, 1.32, 1.0, .52, .14, -.42]); f = max(0, -math.cos(a)); return H((-.08 - math.cos(a) * -1 * -1.0 * k * 1.0 + .06 * f, math.sin(a) * k * .97, z - .12 * max(0, math.cos(a)) * (v > .7)))[0]
    F.add(shell(skull, 48, 18, .13, .05, 'dark', 'main', 'head'), thin=.6)
    F.add(loft(H((.72, 0, 1.12), (.20, 0, 1.47), (-.45, 0, 1.38), (-.98, 0, .75), (-1.15, 0, .0)), [(.06, .10), (.10, .15), (.10, .16), (.09, .15), (.05, .10)], 12, up=(0, 0, 1), sec='keel', col='dark', on='head'))
    def visor(u, v): a = math.radians((u - .5) * 176); s = abs(u - .5) * 2; return H((math.cos(a) * (.98 + .16 * v) - .06, math.sin(a) * (.96 + .05 * v), .82 - .36 * v - .22 * (1 - s) ** 2 * v + .10 * s * v))[0]
    F.add(shell(visor, 30, 5, .14, .045, 'dark', 'main', 'head'), thin=.7)
    # the mask: cheekbones, dark eyes that burn, a grille that juts like a muzzle
    m = [loft(H((.35, 0, .55), (.38, 0, .1), (.40, 0, -.35), (.34, 0, -.75)), [(.55, .80), (.60, .80), (.52, .62), (.36, .40)], 22, up=(1, 0, 0), on='head', col='dark'), loft(H((.86, 0, .30), (1.02, 0, -.06)), [(.10, .09), (.10, .13)], 10, up=(1, 0, 0), on='head', col='dark'), loft(H((.88, 0, .02), (1.10, 0, -.36), (.94, 0, -.72)), [(.14, .18), (.20, .40), (.14, .30)], 16, up=(1, 0, 0), sec='box', on='head', col='dark')] + pair([loft(H((.88, .16, .02), (.80, .52, .0), (.46, .78, .12)), [(.14, .12), (.17, .15), (.12, .13)], 12, on='head', col='dark')])
    F.flesh([g.set('main') for g in m], vox=.05, smooth=3, tris=4000, soft=.2)
    F.add(pair([ball(H((.86, .36, .24))[0], (.13, .27, .15), rot(-12, 10, 24), 'glow', 'head', 16)]))
    for i in range(5): z = -.16 - i * .115; w = .16 + .055 * i; F.add(loft(H((1.06 + .10 * math.sin(i / 4 * math.pi) + .02, -w, z), (1.16 + .10 * math.sin(i / 4 * math.pi), 0, z + .02), (1.06 + .10 * math.sin(i / 4 * math.pi) + .02, w, z)), [.028, .038, .028], 8, 12, col='steel', on='head'))
    F.add(pair([ball(H((.98, .40, -.62))[0], (.15, .13, .13), col='steel', on='head', n=12)]))
    # collar and cloak: one heavy cloth, gathered at the neck, in three falls
    F.add(shell(lambda u, v: A(math.cos(u * 2 * math.pi) * (1.18 - .42 * v) - .06 + .1 * v, math.sin(u * 2 * math.pi) * (1.55 - .72 * v), 1.42 + v * .62), 32, 6, .14, .06, 'dark', 'main', 'chest', closed=True), thin=.6)
    F.add(cloth((-1.06, 0, 1.75), (-2.5, 0, -4.1), 1.7, 2.6, 'cape0', 'main', 2.5, .13, .35, seed=2, n=40), pair(cloth((-.82, 1.32, 1.65), (-2.0, 2.25, -3.7), 1.35, 1.9, 'cape1L', 'main', 1.7, .13, .35, seed=3)), thin=.6)
    F.add(pair([lathe([(0, -.02), (.26, 0), (.30, .08), (.18, .15), (0, .16)], (.86, .92, 1.62), (1, .25, .35), 18, col='acc')]))
    # the blade
    k = F.swordf; up = k([(1, 0, 0)])[0] - k([(0, 0, 0)])[0]; F.add(loft(k([(0, 0, -.95), (0, 0, -.6), (0, 0, .5), (0, 0, .85)]), [.19, .17, .17, .25], 14, up=up, cap=.2, col='steel', on='sword'), *[loft(k([(0, 0, z - .06), (0, 0, z + .06)]), [.24, .24], 14, up=up, cap=.2, col='dark', on='sword') for z in (-.7, -.45, .62)], loft(k([(0, 0, .8), (0, 0, 1.1), (0, 0, 4.9), (0, 0, 5.7)]), [(.14, .10), (.19, .10), (.17, .09), (.02, .02)], 14, up=up, sec='keel', cap=.2, col='glow', on='sword'))
    return F
