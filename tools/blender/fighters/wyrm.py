"""Zephyrax, lord of the high sky: a storm with a spine. Where Longwei is a courtier, this one has never been indoors: no clothes, no hands to speak of, one endless ribbon of
jade scale with a pale gold belly, four small legs far apart along it, a mane of white cloud torn off whatever it last flew through, antlers like lightning, and a third eye."""
from kit import *
from hands import *

def build():
    F = Fighter('wyrm', dict(feet=.6, aside=7.4, wide=1.1, whirl=.5, big=1, u=2.35, f=2.4, sh=[-.05, 1.35, .75], rest=[1.6, 2.9, -2.3], head=[1.0, 3.35], r0=.62, r1=.48, r2=.54, tor=dict(w=1.6, d=1.3, h=2.8),
        chain=dict(kind='sky', at=[-.1, 0, -1.6], dir=[0, 0, -1], up=[-1, 0, 0], len=39, n=44),
        hang=[dict(name='jaw', on='head', at=[1.05, 0, 3.12], jaw=.5)] + [dict(name='whiskL', on='head', at=[2.8, .42, 3.4], x=.12, z=.16, drag=-.25, rate=2.0)]))
    k = 1.22; H = lambda *P: F.headf(np.array(P) * k)
    N = [(-.1, 0, .6), (-.60, 0, 1.6), (-.50, 0, 2.6), (.35, 0, 3.35), (1.0, 0, 3.45)]
    b = [loft([(-.05, 0, .9), (-.05, 0, .1), (0, 0, -.8), (-.1, 0, -1.6), (-.1, 0, -2.3)], [(.86, 1.02), (.92, 1.08), (.82, .90), (.80, .84), (.82, .84)], 24, up=(1, 0, 0)), loft(N, [(.86, 1.0), (.74, .78), (.64, .66), (.60, .62), (.6, .62)], 22, 34, up=(1, 0, 0), on='neck')]
    b += pair([loft([(-.40, .25, 1.4), (-.28, .85, 1.1), (-.05, 1.3, .8)], [.42, .48, .44]), ball((.45, .42, .35), (.36, .46, .48), rot(0, 15, 12)), loft([(-.45, .55, .8), (-.45, .6, 0), (-.3, .4, -1.0)], [(.3, .4), (.28, .34), (.18, .22)])])
    # skull: a long low wedge; cheek, brow and nostril are its three bumps
    sk = [loft(H((-.45, 0, .12), (.1, 0, .28), (.65, 0, .20), (1.25, 0, .06), (1.75, 0, .06), (2.0, 0, .0)), [(.44, .5), (.56, .66), (.44, .56), (.28, .38), (.27, .36), (.14, .24)], 22, 34, on='head')]
    sk += pair([loft(H((-.35, .42, -.1), (.1, .56, -.12), (.55, .46, -.08)), [.3, .36, .22], on='head'), loft(H((-.1, .46, .58), (.45, .52, .60), (.95, .30, .32)), [(.12, .16), (.15, .17), (.07, .09)], on='head'), ball(H((1.80, .20, .20))[0], (.24, .17, .17), on='head')])
    arm = [loft([F.sh + A(-.05, -.3, .1), F.sh, F.up((0, 0, .7))[0], F.up((0, 0, 1.7))[0], F.el], [.46, .48, .42, .32, .30], on='armL'), loft(F.up([(-.2, 0, .4), (-.24, 0, 1.1), (-.1, 0, 2.0)]), [.22, .28, .16], on='armL'), loft(F.up([(.2, 0, .6), (.24, 0, 1.3), (.12, 0, 2.2)]), [.18, .24, .15], on='armL'), loft([F.el, F.fo((0, 0, .6))[0], F.fo((0, 0, 1.6))[0], F.ha], [.31, .38, .29, .22], on='armL')]; hs, tips = open_hand(F, 1.12, 4, w=.44, L=1.05, r=.125, wrist=(.19, .20), spread=14, claw=dict(L=.58, r=.86), pad=True)
    TR = lambda z: float(np.interp(z, [-1, .6, 8, 18, 26, 33, 37, 39], [.82, .84, .90, .84, .66, .38, .20, .06])); tl = [loft(F.tail([(0, 0, z) for z in np.linspace(-.7, 39, 20)]), [(TR(z), TR(z) * 1.02) for z in np.linspace(-.7, 39, 20)], 20, 80, up=(-1, 0, 0), on='tail')]
    def paint(P, n):
        x, y, z = P.T; hw = np.interp(z, [-41, -34, -28, -10, -1.6, .2, 1.4, 2.3], [.03, .24, .42, .58, .54, .62, .46, .36]); front = step(-.1, .06, hw - np.abs(y)) * step(-.05, .22, n[:, 0]) * (z < 2.75) * (np.abs(y) < 1.4)
        return [('acc', front)]
    def plates(P): z, y = P[:, 2], P[:, 1]; hw = np.interp(z, [-41, -34, -28, -10, -1.6, .2, 1.4], [.03, .24, .42, .58, .54, .62, .46]); fr = (np.abs(y) < hw + .02) & (P[:, 0] > np.where(z < -1.6, .1, .2)) & (z < 1.5); s = (z * 2.1 + 100) % 1; return fr * .06 * (s - .55)
    F.flesh(b + sk + pair(arm + hs) + tl, vox=.072, smooth=4, tris=13000, marks=[plates], paint=paint)
    F.add(pair(tips))
    # jaw with its own teeth, and those of the upper lip
    F.flesh([loft(H((-.05, 0, -.30), (.5, 0, -.42), (1.2, 0, -.36), (1.78, 0, -.26)), [(.20, .46), (.18, .46), (.12, .32), (.10, .20)], 20, on='jaw')], vox=.05, smooth=3, tris=1300, paint=lambda P, n: [('acc', step(.0, -.3, n[:, 2])), ('dark', step(.35, .6, n[:, 2]))])
    T = [talon(H((x, y, -.16), (x + .03, y * 1.05, -.16 - L * .6), (x - .06, y * 1.02, -.16 - L)), r) for x, y, L, r in ((1.86, .17, .46, .085), (1.55, .31, .28, .06), (1.25, .35, .34, .065), (.95, .40, .24, .055))] + [talon(H((x, y, -.32), (x + .03, y * 1.1, -.32 + L * .6), (x - .03, y * 1.1, -.32 + L)), r, on='jaw') for x, y, L, r in ((1.68, .15, .38, .075), (1.38, .25, .24, .055), (1.08, .32, .26, .055))]
    F.add(pair(T), pair([ball(H((.52, .52, .40))[0], (.24, .13, .17), rot(0, 14, -16), 'glow', 'head', 16), ball(H((.57, .625, .41))[0], (.045, .035, .15), rot(0, 14, -16), 'dark', 'head', 10), ball(H((1.93, .27, .22))[0], (.09, .06, .07), col='dark', on='head', n=10)]))
    # antlers: one beam swept back, tines rising off its front edge
    an = [horn(H((-.1, .36, .62), (-.55, .62, 1.10), (-1.35, .95, 1.42), (-2.2, 1.05, 2.0), (-2.75, .85, 2.75)), .24, 12, 26, 'acc'), horn(H((-.38, .54, .98), (-.30, .80, 1.55), (-.58, .92, 2.15)), .15, 10, 12, 'acc'), horn(H((-1.10, .88, 1.36), (-1.10, 1.18, 1.95), (-1.42, 1.22, 2.60)), .14, 10, 12, 'acc'), horn(H((-1.85, 1.02, 1.70), (-2.35, 1.35, 1.95), (-2.95, 1.45, 1.95)), .11, 10, 10, 'acc')]
    # fins behind the jaw, in a fan, and long whiskers
    fan = [feather(H((-.25, .52, .20 - i * .16), (-.85, .98 - i * .03, .42 - i * .34), (-1.65 + i * .16, 1.12 - i * .06, .62 - i * .58)), .24, .09, (0, 1, 0), 'main' if i % 2 else 'acc', 'head') for i in range(4)]
    wh = [loft(H((1.80, .26, .06), (2.02, .55, -.02), (2.02, 1.0, -.12), (1.72, 1.45, -.22), (1.2, 1.8, -.2), (.55, 2.05, .05), (-.1, 2.15, .55)), [.085, .08, .075, .065, .055, .04, .012], 8, 40, col='acc', on='whiskL')]; beard = [loft(H((.9 + i * .28, .10 + .06 * (i % 2), -.46), (.62 + i * .26, .16, -.95), (.18 + i * .24, .12, -1.25 + .1 * i)), [(.10, .09), (.08, .07), (.012, .012)], 8, 14, col='acc', on='jaw') for i in range(3)]
    F.add(pair(an + fan + wh + beard), thin=.8)
    # the mane: white cloud, from the brow to the last yard of the tail, in ragged tongues that all lean the way the wind went
    rng = np.random.default_rng(8)
    def wisp(p, o, t, sd, L, w, on): a, b = rng.uniform(.75, 1.25), rng.uniform(-.25, .25); return loft([p - o * .15, p + o * L * .38 + t * L * .10 + sd * b * .3, p + o * L * .55 + t * L * .52 * a + sd * b * .7, p + o * L * .46 + t * L * .95 * a + sd * b, p + o * L * .74 + t * L * 1.32 * a + sd * b * 1.2], [(.10, w * .8), (.13, w), (.10, w * .72), (.06, w * .38), (.008, .010)], 6, 7, up=sd, sec='lens', cap=.2, col='steel', on=on)
    C = spline(N, 60); D = np.gradient(C, axis=0); W_ = []
    for i in range(9):
        j = 57 - i * 6; t = -unit(D[j]); o = unit(np.cross(t, Y_ := A(0, 1, 0))); o = o if o[0] < 0 or o[2] > .8 else -o; r = np.interp(i, [0, 8], [.50, .80])
        for y in (0, .42, -.42): W_.append(wisp(C[j] + o * r * (1 - .30 * abs(y)) + Y_ * y, unit(o + Y_ * y * .8), t, Y_, (1.35 if y == 0 else 1.05) * rng.uniform(.85, 1.2), .30, 'neck'))
    for side in (1, -1):
        for i in range(5): p = H((-.40 - .05 * i, side * .52, .50 - .22 * i))[0]; W_.append(wisp(p, unit(A(-.25, side * 1.0, .25 - .2 * i)), unit(A(-1, side * .25, .15 - .22 * i)), unit(A(0, .3, 1)), 1.25 - .10 * abs(i - 1), .26, 'head'))
    tx, ty, tz = (F.tail([v])[0] - F.tail([(0, 0, 0)])[0] for v in ((1, 0, 0), (0, 1, 0), (0, 0, 1))); z = -.4; i = 0
    while z < 36: r = TR(z); L = (1.35 if i % 2 == 0 else .95) * np.interp(z, [0, 20, 36], [1, .85, .5]) * rng.uniform(.85, 1.2); yo = (0, .30, -.30)[i % 3] * r; W_.append(wisp(F.tail([(r * .88, yo, z)])[0], unit(tx + ty * yo * .8), tz, ty, L, .32 * np.interp(z, [0, 36], [1, .55]), 'tail')); z += .66; i += 1
    F.add(W_)
    # the hind legs, half a dragon further back; and a spray of fin at the end of him
    jt = lambda z: f"chain{int(round(np.clip(z / F.rig['chain']['len'], 0, 1) * (F.rig['chain']['n'] - 1)))}"; T_ = lambda *P: F.tail(np.array(P, float)); zz = 17.5
    leg = [loft(T_((.15, .35, zz), (-.10, .95, zz - .1), (-.55, 1.45, zz + .35)), [.46, .44, .30], 12, 12, col='main', on='tail'), loft(T_((-.50, 1.42, zz + .30), (-1.05, 1.60, zz - .25), (-1.55, 1.62, zz - .10)), [.29, .24, .18], 12, 12, col='main', on='tail')]
    for g in (leg, [q.flip() for q in leg]): F.flesh(g, vox=.06, smooth=3, tris=900)
    F.add(pair([loft(T_((-1.50, 1.62, zz - .10), (-1.72, 1.62 + y * .7, zz + .05 - abs(y) * .3), (-1.88, 1.62 + y * 1.4, zz + .45 - abs(y) * .5)), [.15, .13, .11], 8, 7, col='main', on='tail') for y in (-.36, -.02, .34)] + [horn(T_((-1.84, 1.62 + y * 1.35, zz + .42 - abs(y) * .5), (-2.05, 1.62 + y * 1.7, zz + .72 - abs(y) * .5), (-2.36, 1.62 + y * 1.8, zz + .78 - abs(y) * .5)), .10, 8, 7, on='tail') for y in (-.36, -.02, .34)] + [loft(T_((.0, 1.05, zz + .10), (.35, 1.45, zz + .65 + q * .3), (.30, 1.75, zz + 1.35 + q * .4)), [(.07, .20), (.06, .15), (.01, .01)], 8, 8, up=ty, sec='lens', cap=.2, col='acc', on='tail') for q in (0, 1)]))
    for a in (-66, -34, 0, 34, 66): s, c = math.sin(math.radians(a)), math.cos(math.radians(a)); F.add(feather(F.tail([(0, 0, 37.4), (s * .9, .0, 38.6 + .3 * c), (s * 1.7, 0, 39.2 + 2.0 * c)]), .36, .1, ty, 'acc' if a else 'main', 'tail'), thin=.8)
    # flame-shaped spurs at the elbow, and the third eye in its gold ring
    F.add(pair([loft([F.el + (F.fo(p)[0] - F.el) for p in ((.18, y * .5, .25), (.6, y, -.1), (1.15, y * 1.7, -.60 + abs(y) * .5))], [(.08, .20), (.07, .15), (.01, .01)], 10, 9, up=F.dF, sec='lens', cap=.2, col='acc', on='foL') for y in (-.24, 0, .24)]), thin=.8)
    b0, bd = H((.50, 0, .60))[0], unit(A(.42, 0, .91)); F.add(lathe([(.04, -.05), (.26, -.04), (.33, .04), (.28, .10), (.22, .06)], b0, bd, 20, col='acc', on='head'), ball(b0 + bd * .05, (.20, .20, .10), rot(0, 25, 0), 'glow', 'head', 14))
    F.add(pair([loft(H((1.05, .16, .34), (.72, .40, .62), (.30, .60, .74), (-.15, .74, 1.0)), [(.07, .10), (.10, .20), (.09, .18), (.01, .01)], 10, 12, up=(0, -.3, 1), sec='lens', cap=.2, col='acc', on='head'), loft(H((.85, .22, .36), (.60, .46, .74), (.25, .64, .98)), [(.06, .08), (.08, .14), (.01, .01)], 8, 9, up=(0, -.3, 1), sec='lens', cap=.2, col='acc', on='head')]))
    return F
