"""The Hollow King: a suit of royal plate with nobody in it. Broad, high shoulders on a wasp waist, a mask with a void behind it, a crown of tall uneven points
that grows out of the helm, a torn mantle, and a second, thinner pair of arms that belongs to whatever moves the armour."""
from kit import *
from hands import *
from armour import *

def gold(f): return lambda *a, **k: [g.set('dark' if g.col == 'acc' else None) for g in f(*a, **k)]
tube, lame = gold(tube), gold(lame)

def build():
    F = Fighter('king', dict(u=2.6, f=2.7, sh=[-.1, 2.3, 1.15], rest=[1.6, 4.0, -2.3], head=[.35, 2.35], r0=.62, r1=.52, r2=.6, tor=dict(w=2.0, d=1.45, h=3.0),
        arms2=dict(u=2.4, f=2.5, sh=[-.15, 1.15, -.65], rest=[1.5, 2.9, -4.0], r0=.38, r1=.3, r2=.36, lag=9, off=[-.6, 1.5, -2.1]),
        hang=[dict(name='jaw', on='head', at=[.6, 0, 2.3], jaw=.4)] + [dict(name=f'cape{i}L', on='chest', at=[-1.0, .55 + i * .85, 1.7], y=.05, z=.04, drag=-.8, rate=1.7, ph=i * .8) for i in range(2)] + [dict(name='skirt', on='chest', at=[.5, 0, -1.7], y=.05, drag=-.35, rate=1.9)] + [dict(name='tassL', on='chest', at=[.1, .8, -1.7], y=.05, drag=-.35, rate=1.9, ph=.7)]))
    H = lambda *P: F.headf(np.array(P) * A(1.18, 1.22, 1.05)); T = F.two
    # what is underneath: dark, gaunt, sinewed; ribs that open on nothing
    b = [loft([(-.15, 0, 1.9), (-.15, 0, 1.1), (0, 0, .2), (-.02, 0, -.9), (-.05, 0, -1.8), (-.05, 0, -2.6)], [(.55, .8), (.95, 1.6), (.95, 1.35), (.6, .8), (.66, .85), (.3, .35)], 24, up=(1, 0, 0), col='main')]
    b += pair([loft([(-.2, .3, 2.0), (-.3, 1.2, 1.75), (-.12, 2.2, 1.2)], [.45, .52, .5], col='main'), loft([(-.5, .9, 1.3), (-.55, 1.0, .2), (-.3, .6, -1.0)], [(.4, .6), (.34, .45), (.2, .25)], col='main')])
    b += [loft([(-.15, 0, 1.6), (.0, 0, 2.2), (.25, 0, 2.7)], [(.55, .62), (.44, .5), (.42, .46)], 18, up=(1, 0, 0), col='main', on='neck'), ball(H((-.02, 0, .55))[0], (.72, .66, .85), None, 'main', 'head')]
    arm = [loft([F.sh + A(0, -.3, .1), F.sh, F.up((0, 0, .8))[0], F.up((0, 0, 1.8))[0], F.el, F.fo((0, 0, .6))[0], F.fo((0, 0, 1.6))[0], F.ha], [.55, .58, .5, .4, .4, .46, .36, .3], 16, 40, on='armL', col='main')]
    lean = [loft([T.sh + A(-.1, -.45, .1), T.sh, T.up((0, 0, .8))[0], T.up((0, 0, 1.7))[0], T.el, T.fo((0, 0, .5))[0], T.fo((0, 0, 1.5))[0], T.ha], [.36, .36, .34, .24, .25, .31, .2, .17], 14, 40, on='arm2L', col='main')]; s2, c2 = open_hand(T, 1.0, 4, w=.33, L=1.25, r=.092, wrist=(.17, .18), spread=10, claw=dict(L=.50, r=.9, col='glow'), on='arm2L'); lean += [g.set('main') for g in s2]
    F.flesh(b + pair(arm + lean), vox=.08, smooth=5, tris=11000); glove, knuck = fist(F, 1.34, wrist=(.27, .29)); F.flesh(pair(glove), vox=.05, smooth=2, tris=6500, marks=knuck)
    # breastplate: a keeled shell, split down the middle where the light shows
    def breast(u, v):
        a = math.radians((u - .5) * 205); z = 1.75 - v * 2.95; w = np.interp(v, [0, .2, .45, .75, 1], [1.05, 1.62, 1.66, 1.12, .88]); d = np.interp(v, [0, .25, .5, .8, 1], [.62, 1.12, 1.24, .92, .80]); return A(math.cos(a) * d + .16 * max(0, 1 - abs(a) * 2.2) * math.sin(v * math.pi), math.sin(a) * w, z - .35 * max(0, 1 - abs(a) * 1.3) * v ** 2 - (.32 * math.cos(a) ** 6 if v < .01 else .32 * math.cos(a) ** 6 * (1 - v)))
    F.add(shell(breast, 44, 18, .14, .06, 'dark', 'main'), thin=.45)
    F.add(loft([(1.30, 0, .95), (1.44, 0, .35), (1.36, 0, -.35)], [(.07, .10), (.12, .26), (.05, .04)], 12, up=(1, 0, 0), sec='lens', col='glow'), pair([loft([(1.16, .22, 1.05), (1.34, .44, .5), (1.14, .20, -.55)], [(.05, .07), (.10, .09), (.04, .05)], 8, up=(1, 0, 0), col='dark'), loft([(1.12, .62, .85), (.98, 1.05, .55), (.62, 1.45, .75)], [(.06, .05), (.07, .07), (.03, .03)], 8, up=(1, 0, 0), col='dark'), loft([(1.10, .55, .25), (.92, .98, -.05), (.52, 1.36, .10)], [(.06, .05), (.07, .07), (.03, .03)], 8, up=(1, 0, 0), col='dark')]), thin=.45)
    # fauld: hoops that lap downward, then tassets
    for i in range(3): r = .86 + i * .13; F.add(shell(lambda u, v: A(math.cos(u * 2 * math.pi) * (r + v * .14) * .86, math.sin(u * 2 * math.pi) * (r + v * .14), -1.12 - i * .30 - v * .42), 34, 4, .1, .045, 'dark', ['main', 'main', 'main'][i], 'body', closed=True), thin=.45)
    tas = lambda y, tilt: [g.move((.12, y, -1.72), rot(0, 0, tilt * 62)) for g in shell(lambda u, v: A(.92 + v * .30 - 1.2 * (u - .5) ** 2, (u - .5) * (1.05 + .25 * v) * (1 - max(0, v - .62) * 1.7), -v * 1.55), 14, 10, .11, .05, 'dark', 'main', 'tassL')]
    F.add(pair(tas(.05, 1)), cloth((.92, 0, -1.6), (1.35, 0, -3.7), .9, .8, 'skirt', 'acc', 1.5, .07, 1.0, seed=5), thin=.45)
    # shoulders: tall and swept, four lames each, following the arm down, the top one drawn up into a horn
    R = rot(-52, 0, 0)
    sh = []
    for i, (a0, a1, k, c) in enumerate([(88, 118, .84, 'main'), (64, 98, .92, 'main'), (0, 74, 1.02, 'main')]): sh += lame(F.sh + A(-.05, -.02 + .02 * i, .02), R, (1.22 * k, 1.16 * k, 1.12 * k), a0, a1, 'halfL', 300 if i < 2 else 359, 180 if i < 2 else 0, c, 'dark', flare=.10, thick=.12)
    sh += lame(F.sh + A(-.05, -.35, .22), rot(-20, 0, 0), (1.12, .98, 1.12), 12, 66, 'chest', 210, 180, 'main', 'dark', flare=.16, thick=.12)
    sh += [horn([F.sh + A(-.1 + x, .42 + d, .72), F.sh + A(-.2 + x * 1.5, .95 + d * 1.5, 1.35), F.sh + A(-.45 + x * 2.0, 1.05 + d * 2, L)], r, on='halfL') for x, d, L, r in ((0, 0, 2.35, .30), (.52, -.05, 1.75, .22), (-.55, -.05, 1.85, .22))]
    # arm plates
    sh += tube(F.up, .95, 1.85, lambda v: .62 - .06 * v, 'upL', 'main') + tube(F.fo, .55, 2.35, lambda v: .52 + .10 * v ** 2.2, 'foL', 'dark', 'dark', .11, .05, tilt=.1, n=34) + tube(F.fo, 2.05, 2.42, lambda v: .52 - .03 * v, 'foL', 'main', 'main', .12, .05, n=30) + tube(F.fo, .28, .8, lambda v: .60 - .04 * v, 'foL', 'main')
    el = lambda P: F.el + (F.up(P) - F.sh); sh += lame(F.el, np.array([el([(1, 0, 0)])[0] - F.el, el([(0, 1, 0)])[0] - F.el, el([(0, 0, 1)])[0] - F.el]).T @ rot(0, 90, 0), (.62, .62, .66), 0, 72, 'foL', 359, 0, 'dark', 'main'); sh += [horn([F.fo((.55, 0, z))[0], F.fo((1.0, 0, z - .1))[0], F.fo((1.38, 0, z - .55))[0]], .2, on='foL') for z in (1.0, 1.55)]
    sh += [ball(F.hand([(1.36, (i - 1.5) * .368, .44)])[0], (.17, .15, .12), col='dark', on='handL', n=10) for i in range(4)]
    F.add(pair(sh + c2 + tube(T.fo, 1.35, 2.2, lambda v: .30 + .1 * v, 'fo2L', 'dark', 'steel', .07, .04)), thin=.45)
    # gorget, mask and helm
    F.add(shell(lambda u, v: A(math.cos(u * 2 * math.pi) * (.92 - .30 * v) + .04 + .14 * v, math.sin(u * 2 * math.pi) * (1.12 - .42 * v), 1.62 + v * .85), 30, 6, .11, .05, 'dark', 'main', 'neck', closed=True), thin=.45)
    def helm(u, v): a = math.radians(38 + u * 284); z = 1.42 - v * 1.75; w = np.interp(v, [0, .3, .7, 1], [.62, .84, .86, 1.0]); d = np.interp(v, [0, .3, .7, 1], [.62, .92, .92, 1.04]); return H((math.cos(a) * d - .05, math.sin(a) * w, z))[0]
    def mask(u, v): a = (u - .5) * 2; z = 1.12 - v * 1.85; w = np.interp(v, [0, .3, .62, 1], [.76, .84, .66, .14]); return H((.92 - .42 * a * a + .12 * math.exp(-(a * 5) ** 2) * math.sin(v * math.pi) - .10 * v, a * w, z))[0]
    F.add([g.set(on='head') for g in shell(helm, 34, 12, .12, .05, 'dark', 'main', 'head')], shell(mask, 26, 22, .13, .045, 'dark', 'main', 'head'), thin=.45)
    F.add(pair([loft(H((.98, .13, .30), (.90, .36, .42), (.70, .58, .60)), [(.05, .03), (.07, .13), (.04, .03)], 10, up=(1, 0, 0), sec='lens', col='glow', on='head'), loft(H((1.03, .08, .40), (.98, .36, .58), (.76, .66, .86)), [(.08, .05), (.10, .08), (.05, .04)], 10, up=(1, 0, 0), col='dark', on='head'), loft(H((.88, .30, .16), (.82, .32, -.16), (.80, .24, -.46)), [(.04, .05), (.05, .045), (.02, .015)], 8, up=(1, 0, 0), col='main', on='head')]), thin=.45)
    # crown: a band out of which points of uneven height grow, leaning a little outward, each a blade with a ridge
    F.add(shell(lambda u, v: H((math.cos(u * 2 * math.pi) * (.86 + .1 * v) - .02, math.sin(u * 2 * math.pi) * (.80 + .1 * v), 0.78 + .42 * v))[0], 36, 4, .16, .06, 'dark', 'dark', 'head', closed=True), thin=.45)
    for i in range(9): a = i / 9 * 2 * math.pi; L = [2.3, 1.05, 1.7, 1.0, 1.45, 1.45, 1.0, 1.7, 1.05][i]; c, s = math.cos(a), math.sin(a); F.add(loft(H((c * .92, s * .86, 1.0), (c * 1.04, s * 1.0, 1.1 + L * .4), (c * 1.12, s * 1.08, 1.1 + L * .7), (c * 1.16, s * 1.12, 1.1 + L * .9)), [(.11, .30), (.10, .22), (.07, .12), (.015, .015)], 12, up=(c, s, 0), sec='lens', cap=0, col='dark', on='head'), thin=.45)
    F.add([ball(H((1.0, 0, 1.0))[0], (.14, .16, .20), col='glow', on='head', n=12)], thin=.45)
    # mantle
    F.add(pair(cloth((-1.02, .55, 1.75), (-2.2, .75, -3.3), 1.25, 1.7, 'cape0L', 'acc', 1.6, .13, 1.1, seed=2) + cloth((-.86, 1.42, 1.6), (-1.95, 2.05, -2.8), 1.15, 1.6, 'cape1L', 'acc', 1.6, .13, 1.2, seed=3)), thin=.45)
    return F
