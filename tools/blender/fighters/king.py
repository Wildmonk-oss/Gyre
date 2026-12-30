"""The Hollow King: a suit of royal plate with nobody in it. He is far too tall and there is nothing to him: a cage of ribs shut with a gold seal round a light that is not his,
a bare spine for a waist, long legs lost in what is left of a robe. High horned shoulders, a crown of uneven points, one pair of arms that keeps its hands folded, and a
second, thinner pair that belongs to whatever moves the armour. Plate is `main`, gold `dark`, rags `acc`."""
from kit import *
from hands import *
from armour import *

def lathe_ring(p, d): return [lathe([(.20, -.05), (.31, -.04), (.33, 0), (.31, .04), (.20, .05)], p + d * z, d, 14, col='dark', on='legL') for z in (-.48, .50)]
def gold(f): return lambda *a, **k: [g.set('dark' if g.col == 'acc' else None) for g in f(*a, **k)]
tube, lame = gold(tube), gold(lame)

def build():
    F = Fighter('king', dict(feet=.62, tall=1.55, aside=6.6, wide=1.1, whirl=.5, panel=.86, u=2.6, f=2.7, sh=[-.1, 2.0, 1.15], rest=[1.6, 4.0, -2.3], head=[.30, 2.45], r0=.52, r1=.42, r2=.46, tor=dict(w=2.0, d=1.45, h=3.0),
        arms2=dict(u=2.4, f=2.5, sh=[-.15, 1.15, -.65], rest=[1.5, 2.9, -4.0], r0=.38, r1=.3, r2=.36, lag=9, off=[-.6, 1.5, -2.1]),
        hang=[dict(name='jaw', on='head', at=[.6, 0, 2.3], jaw=.4)] + [dict(name=f'cape{i}L', on='chest', at=[-.70 + i * .55, .42 + i * .5, -1.45], y=.05, z=.04, drag=-.8, rate=1.7, ph=i * .8) for i in range(2)] + [dict(name='skirt', on='chest', at=[.5, 0, -1.7], y=.05, drag=-.35, rate=1.9)] + [dict(name='legL', on='chest', at=[0, .42, -1.9], x=.02, y=.03, drag=.25, rate=1.6), dict(name='tassL', on='chest', at=[.1, .8, -1.7], y=.05, drag=-.35, rate=1.9, ph=.7)]))
    H = lambda *P: F.headf(np.array(P) * A(1.18, 1.22, 1.05)); T = F.two
    # what is underneath: dark, gaunt, sinewed; ribs that open on nothing
    b = [loft([(-.30, 0, 1.75), (-.42, 0, .9), (-.40, 0, 0), (-.22, 0, -.8), (-.12, 0, -1.4), (-.10, 0, -1.9)], [.20, .20, .19, .17, .20, .30], 14, up=(1, 0, 0), col='main'), loft([(-.08, 0, -1.35), (-.05, 0, -1.75), (0, 0, -2.2)], [(.30, .34), (.46, .72), (.36, .52)], 20, up=(1, 0, 0), col='main')]
    b += pair([loft([(-.15, .0, 1.62), (-.22, .9, 1.55), (-.12, 1.75, 1.25), F.sh], [(.34, .40), (.34, .36), (.36, .36), .40], col='main'), loft([(-.30, .2, 1.4), (-.45, .95, 1.15), (-.40, 1.5, 1.0)], [(.16, .34), (.16, .32), (.12, .2)], col='main')])
    b += [loft([(-.15, 0, 1.6), (.0, 0, 2.2), (.22, 0, 2.8)], [(.40, .46), (.32, .36), (.34, .38)], 18, up=(1, 0, 0), col='main', on='neck'), ball(H((-.02, 0, .55))[0], (.70, .64, .83), None, 'main', 'head')]
    arm = [loft([F.sh + A(0, -.3, .1), F.sh, F.up((0, 0, .8))[0], F.up((0, 0, 1.8))[0], F.el, F.fo((0, 0, .6))[0], F.fo((0, 0, 1.6))[0], F.ha], [.44, .46, .38, .29, .30, .36, .27, .23], 16, 40, on='armL', col='main')]
    lean = [loft([T.sh + A(-.1, -.45, .1), T.sh, T.up((0, 0, .8))[0], T.up((0, 0, 1.7))[0], T.el, T.fo((0, 0, .5))[0], T.fo((0, 0, 1.5))[0], T.ha], [.36, .36, .34, .24, .25, .31, .2, .17], 14, 40, on='arm2L', col='main')]; s2, c2 = open_hand(T, 1.0, 4, w=.33, L=1.25, r=.092, wrist=(.17, .18), spread=10, claw=dict(L=.50, r=.9, col='glow'), on='arm2L'); lean += [g.set('main') for g in s2]
    F.flesh(b + pair(arm + lean), vox=.065, smooth=4, tris=7000); F.add(pair(gauntlet(F, 1.06, plate='main', knuckle='dark', hinge='dark', cuff=(.42, .38), reach=-.45)))
    # the cage: a light, eight pairs of ribs shut round it, a breastbone, and the seal that keeps it closed
    F.add(ball((.10, 0, .52), (.74, .92, .98), None, 'glow', n=18), [ball((.10 + .42 * math.cos(a), .60 * math.sin(a), .52 + z), .36, None, 'glow', n=8) for a, z in ((.4, .45), (2.0, -.40), (3.9, .3), (5.2, -.3))])
    RW, RD = lambda z: np.interp(z, [-.75, -.2, .5, 1.1, 1.6], [.62, 1.02, 1.28, 1.18, .82]), lambda z: np.interp(z, [-.75, -.2, .5, 1.1, 1.6], [.55, .92, 1.04, .90, .62]); ribs = []
    for i in range(7):
        z = 1.40 - .33 * i; end = .10 if i < 4 else .55 + .28 * (i - 4); a_ = np.linspace(math.pi - .06, end, 15)
        P = [(-.05 + RD(z) * math.cos(a), RW(z) * math.sin(a), z + .24 * math.cos(a) * -1 * (1 if a > 1.2 else .55) - .14 * math.sin(a) + (.20 * (1 - a / 1.2) ** 2 if a < 1.2 else 0)) for a in a_]; ribs.append(loft(P, [(.07, .085)] + [(.075, .095)] * 12 + [(.07, .08), (.04, .04)], 7, 19, up=(0, 0, 1), col='main'))
    F.add(pair(ribs)); F.add([crisp(loft([(-.42 + .06 * abs(k - 4) ** .5, 0, 1.55 - .30 * k), (-.42 + .06 * abs(k - 4) ** .5 + .01, 0, 1.55 - .30 * k - .17)], [(.24, .26), (.20, .22)], 8, 4, cap=.2, col='main'), .02, 1) for k in range(4, 11)])
    F.add(forged([bar([((.98, 0, 1.42), .20, .08, .08), ((1.08, 0, 1.0), .26, .11, .08), ((1.10, 0, .45), .17, .11, .08), ((1.0, 0, -.20), .03, .05, .05)], (0, 1, 0), .5, col='dark')]), pair([loft([(1.02, .05, 1.35), (.96, .45, 1.50), (.70, .85, 1.66), (.30, 1.10, 1.78)], [(.05, .07), (.06, .08), (.06, .08), (.05, .06)], 8, 14, col='dark')]))
    F.add(lathe([(.02, .16), (.18, .15), (.24, .10), (.33, .12), (.39, .04), (.35, -.06), (.02, -.08)], (1.20, 0, .72), (1, 0, .05), 24, col='dark'), lathe([(.02, .20), (.10, .18), (.13, .12)], (1.20, 0, .72), (1, 0, .05), 12, col='glow'), [rivet(A(1.24, .29 * math.cos(a), .72 + .29 * math.sin(a)), (1, 0, 0), .04, 'main') for a in np.linspace(0, 2 * math.pi, 11)[:-1]])
    # belt, and plates off it that open like a coat
    F.add(shell(lambda u, v: A(math.cos(u * 2 * math.pi) * (.60 + .16 * v) - .04, math.sin(u * 2 * math.pi) * (.82 + .16 * v), -1.38 - .42 * v), 30, 4, .11, .045, 'dark', 'main', 'body', closed=True), crisp(bar([((.68, 0, -1.30), .12, .07, .06), ((.80, 0, -1.55), .32, .11, .06), ((.80, 0, -1.72), .30, .10, .06), ((.72, 0, -2.0), .04, .05, .05)], (0, 1, 0), .5, col='dark'), .02, 1), ball((.92, 0, -1.60), (.07, .11, .14), None, 'glow', n=10))
    def tas(b0, w, l, k, on='tassL'):
        def f(u, v): q = 2 * u - 1; b = b0 + q * w * (1 - .25 * v); e = l * (1 - .28 * abs(q) ** 1.6); r = .74 + k + .34 * math.sin(min(1, v * 1.1) * 1.6); return A(math.cos(b) * r - .02, math.sin(b) * (r + .22), -1.72 - e * v)
        return forged(shell(f, 11, 8, .09, .045, 'dark', 'main', on))
    F.add(pair(tas(1.35, .62, 1.75, .0) + tas(1.25, .55, 1.0, .10) + tas(2.35, .5, 1.35, -.02)), cloth((.74, 0, -1.75), (1.10, 0, -4.3), .62, .60, 'skirt', 'acc', 1.4, .06, .9, seed=5), thin=.4)
    # legs: long, straight, plated, gone to points
    hp, kn, an, to = A(.0, .42, -1.95), A(.28, .52, -4.0), A(.0, .56, -5.95), A(.62, .58, -6.42); ld, lk = unit(kn - hp), unit(an - kn)
    lg = [loft([hp, (hp + kn) / 2, kn, (kn + an) / 2, an], [.30, .27, .20, .22, .14], 12, 24, col='main', on='legL')]
    lg += [crisp(loft([hp + ld * .5, hp + ld * 1.1, kn - ld * .25], [(.36, .35), (.38, .36), (.28, .28)], 8, 8, up=(1, 0, 0), cap=.15, col='main', on='legL'), .03, 1), crisp(loft([kn + lk * .30, kn + lk * .75, an - lk * .12], [(.30, .28), (.35, .31), (.20, .19)], 8, 10, up=(1, 0, 0), cap=.15, col='main', on='legL'), .03, 1)]
    for a_, b_, r in ((hp + ld * .55, kn - ld * .30, .38), (kn + lk * .36, an - lk * .15, .35)): lg.append(loft([a_ + A(r * .85, 0, 0), (a_ + b_) / 2 + A(r + .03, 0, 0), b_ + A(r * .62, 0, 0)], [(.03, .05), (.05, .07), (.02, .025)], 8, 10, up=(1, 0, 0), sec='keel', col='dark', on='legL'))
    lg += [crisp(bar([(kn + A(.26, 0, .42), .10, .06, .05), (kn + A(.38, 0, .12), .26, .13, .05), (kn + A(.36, 0, -.10), .24, .12, .05), (kn + A(.24, 0, -.42), .05, .05, .05)], (0, 1, 0), .5, col='main', on='legL'), .03, 1), *lathe_ring(kn, ld)] + [crisp(loft([an + A(-.10, 0, -.02), an + A(.12, 0, -.22), to], [(.20, .19), (.20, .20), (.03, .04)], 8, 8, up=(0, 0, 1), cap=.2, col='main', on='legL'), .03, 1), horn([an + A(-.12, 0, -.05), an + A(-.34, 0, -.10), an + A(-.50, 0, .02)], .09, 6, 5, col='dark', on='legL')]
    F.add(pair(lg))
    # shoulders: tall and swept, four lames each, following the arm down, the top one drawn up into a horn
    R = rot(-52, 0, 0)
    sh = []
    for i, (a0, a1, k, c) in enumerate([(88, 118, .84, 'main'), (64, 98, .92, 'main'), (0, 74, 1.02, 'main')]): sh += lame(F.sh + A(-.05, -.02 + .02 * i, .02), R, (1.10 * k, 1.06 * k, 1.06 * k), a0, a1, 'halfL', 300 if i < 2 else 359, 180 if i < 2 else 0, c, 'dark', flare=.10, thick=.12)
    sh += lame(F.sh + A(-.05, -.35, .22), rot(-20, 0, 0), (1.12, .98, 1.12), 12, 66, 'chest', 210, 180, 'main', 'dark', flare=.16, thick=.12)
    sh += [horn([F.sh + A(-.1 + x, .42 + d, .72), F.sh + A(-.2 + x * 1.5, .95 + d * 1.5, 1.35), F.sh + A(-.45 + x * 2.0, 1.05 + d * 2, L)], r, on='halfL') for x, d, L, r in ((0, 0, 2.35, .30), (.52, -.05, 1.75, .22), (-.55, -.05, 1.85, .22))]
    # arm plates
    sh += tube(F.up, .95, 1.85, lambda v: .52 - .06 * v, 'upL', 'main') + tube(F.fo, .55, 2.35, lambda v: .42 + .08 * v ** 2.2, 'foL', 'main', 'dark', .10, .05, tilt=.1, n=30) + tube(F.fo, .28, .8, lambda v: .50 - .04 * v, 'foL', 'main', 'dark')
    el = lambda P: F.el + (F.up(P) - F.sh); sh += lame(F.el, np.array([el([(1, 0, 0)])[0] - F.el, el([(0, 1, 0)])[0] - F.el, el([(0, 0, 1)])[0] - F.el]).T @ rot(0, 90, 0), (.52, .52, .56), 0, 72, 'foL', 359, 0, 'main', 'dark'); sh += [horn([F.fo((.55, 0, z))[0], F.fo((1.0, 0, z - .1))[0], F.fo((1.38, 0, z - .55))[0]], .2, on='foL') for z in (1.0, 1.55)]
    F.add(pair(sh + c2 + tube(T.fo, 1.35, 2.2, lambda v: .30 + .1 * v, 'fo2L', 'dark', 'steel', .07, .04)), thin=.34)
    # gorget, mask and helm
    F.add(shell(lambda u, v: A(math.cos(u * 2 * math.pi) * (.76 - .22 * v) + .0 + .14 * v, math.sin(u * 2 * math.pi) * (.92 - .32 * v), 1.62 + v * .80), 30, 6, .11, .05, 'dark', 'main', 'neck', closed=True), thin=.34)
    def helm(u, v): a = math.radians(38 + u * 284); z = 1.42 - v * 1.75; w = np.interp(v, [0, .3, .7, 1], [.62, .84, .86, 1.0]); d = np.interp(v, [0, .3, .7, 1], [.62, .92, .92, 1.04]); return H((math.cos(a) * d - .05, math.sin(a) * w, z))[0]
    def mask(u, v): a = (u - .5) * 2; z = 1.12 - v * 1.85; w = np.interp(v, [0, .3, .62, 1], [.76, .84, .66, .14]); return H((.92 - .42 * a * a + .12 * math.exp(-(a * 5) ** 2) * math.sin(v * math.pi) - .10 * v, a * w, z))[0]
    F.add([g.set(on='head') for g in shell(helm, 34, 12, .12, .05, 'dark', 'main', 'head')], shell(mask, 26, 22, .13, .045, 'dark', 'main', 'head'), thin=.34)
    F.add(pair([loft(H((.98, .13, .30), (.90, .36, .42), (.70, .58, .60)), [(.05, .03), (.07, .13), (.04, .03)], 10, up=(1, 0, 0), sec='lens', col='glow', on='head'), loft(H((1.03, .08, .40), (.98, .36, .58), (.76, .66, .86)), [(.08, .05), (.10, .08), (.05, .04)], 10, up=(1, 0, 0), col='dark', on='head'), loft(H((.88, .30, .16), (.82, .32, -.16), (.80, .24, -.46)), [(.04, .05), (.05, .045), (.02, .015)], 8, up=(1, 0, 0), col='main', on='head')]), thin=.34)
    # crown: a band out of which points of uneven height grow, leaning a little outward, each a blade with a ridge
    F.add(shell(lambda u, v: H((math.cos(u * 2 * math.pi) * (.86 + .1 * v) - .02, math.sin(u * 2 * math.pi) * (.80 + .1 * v), 0.78 + .42 * v))[0], 36, 4, .16, .06, 'dark', 'dark', 'head', closed=True), thin=.34)
    for i in range(9): a = i / 9 * 2 * math.pi; L = [2.3, 1.05, 1.7, 1.0, 1.45, 1.45, 1.0, 1.7, 1.05][i]; c, s = math.cos(a), math.sin(a); F.add(loft(H((c * .92, s * .86, 1.0), (c * 1.04, s * 1.0, 1.1 + L * .4), (c * 1.12, s * 1.08, 1.1 + L * .7), (c * 1.16, s * 1.12, 1.1 + L * .9)), [(.11, .30), (.10, .22), (.07, .12), (.015, .015)], 12, up=(c, s, 0), sec='lens', cap=0, col='dark', on='head'), thin=.34)
    F.add([ball(H((1.0, 0, 1.0))[0], (.14, .16, .20), col='glow', on='head', n=12)], thin=.34)
    # mantle
    F.add(pair(cloth((-.70, .42, -1.45), (-1.5, .75, -6.2), 1.0, 1.7, 'cape0L', 'main', 1.6, .12, 1.5, seed=2) + cloth((-.15, .92, -1.45), (-.35, 1.85, -6.0), 1.0, 1.8, 'cape1L', 'main', 1.6, .12, 1.5, seed=3) + cloth((-.55, .40, -1.55), (-1.25, .65, -5.6), .9, 1.4, 'cape0L', 'acc', 1.3, .08, 1.3, seed=7)), thin=.4)
    return F
