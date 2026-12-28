"""Zephyrax, lord of the high sky: an old storm dragon. Where Longwei is a festival dragon, round and flowing, this one is a predator: a long crocodile skull,
antlers swept back like lightning, a neck held in an S, and blades of horn down the whole length of its back. One body from the throat to the tail."""
from kit import *
from hands import *

def build():
    F = Fighter('wyrm', dict(big=1, u=2.7, f=2.7, sh=[-.05, 1.65, .75], rest=[1.7, 3.3, -2.6], head=[.95, 2.95], r0=.62, r1=.48, r2=.54, tor=dict(w=1.6, d=1.3, h=2.8),
        chain=dict(kind='sky', at=[-.1, 0, -1.6], dir=[0, 0, -1], up=[-1, 0, 0], len=34, n=42),
        hang=[dict(name='jaw', on='head', at=[1.0, 0, 2.72], jaw=.5)] + [dict(name='whiskL', on='head', at=[2.75, .42, 3.0], x=.12, z=.16, drag=-.25, rate=2.0)]))
    k = 1.22; H = lambda *P: F.headf(np.array(P) * k)
    N = [(-.1, 0, .6), (-.55, 0, 1.55), (-.35, 0, 2.45), (.45, 0, 3.0), (1.0, 0, 3.05)]
    b = [loft([(-.05, 0, .9), (-.05, 0, .1), (0, 0, -.8), (-.1, 0, -1.6), (-.1, 0, -2.3)], [(1.0, 1.25), (1.08, 1.35), (.92, 1.05), (.92, .98), (.98, 1.0)], 24, up=(1, 0, 0)), loft(N, [(.98, 1.2), (.78, .84), (.66, .68), (.62, .64), (.6, .62)], 22, 34, up=(1, 0, 0), on='neck')]
    b += pair([loft([(-.45, .3, 1.5), (-.3, 1.0, 1.15), (-.05, 1.6, .8)], [.5, .6, .56]), ball((.62, .55, .35), (.45, .62, .55), rot(0, 15, 12)), loft([(-.6, .75, .8), (-.6, .8, 0), (-.35, .5, -1.0)], [(.4, .52), (.36, .42), (.2, .25)])])
    # skull: a long low wedge; cheek, brow and nostril are its three bumps
    sk = [loft(H((-.45, 0, .12), (.1, 0, .28), (.65, 0, .20), (1.25, 0, .06), (1.75, 0, .06), (2.0, 0, .0)), [(.44, .5), (.56, .66), (.44, .56), (.28, .38), (.27, .36), (.14, .24)], 22, 34, on='head')]
    sk += pair([loft(H((-.35, .42, -.1), (.1, .56, -.12), (.55, .46, -.08)), [.3, .36, .22], on='head'), loft(H((-.1, .46, .58), (.45, .52, .60), (.95, .30, .32)), [(.12, .16), (.15, .17), (.07, .09)], on='head'), ball(H((1.80, .20, .20))[0], (.24, .17, .17), on='head')])
    arm = [loft([F.sh + A(-.05, -.3, .1), F.sh, F.up((0, 0, .7))[0], F.up((0, 0, 1.7))[0], F.el], [.6, .62, .54, .42, .4], on='armL'), loft(F.up([(-.2, 0, .4), (-.24, 0, 1.1), (-.1, 0, 2.0)]), [.32, .4, .22], on='armL'), loft(F.up([(.2, 0, .6), (.24, 0, 1.3), (.12, 0, 2.2)]), [.26, .33, .2], on='armL'), loft([F.el, F.fo((0, 0, .6))[0], F.fo((0, 0, 1.6))[0], F.ha], [.41, .5, .37, .27], on='armL')]; hs, tips = open_hand(F, 1.42, 4, w=.44, L=1.10, r=.125, wrist=(.19, .20), spread=11, claw=dict(L=.70, r=.86), pad=True)
    tl = [loft(F.tail([(0, 0, -.7), (0, 0, .6), (0, 0, 8), (0, 0, 18), (0, 0, 26), (0, 0, 31), (0, 0, 34)]), [(.92, .95), (.98, 1.0), (1.0, 1.02), (.84, .86), (.52, .54), (.27, .28), (.06, .06)], 22, 70, up=(-1, 0, 0), on='tail')]
    def paint(P, n):
        x, y, z = P.T; hw = np.interp(z, [-36, -28, -10, -1.6, .2, 1.4, 2.3], [.03, .34, .60, .60, .74, .46, .36]); front = step(-.1, .06, hw - np.abs(y)) * step(-.05, .22, n[:, 0]) * (z < 2.75) * (np.abs(y) < 1.4)
        seam = step(.965, .985, np.sin(z * 1.05 + 1.1)) * (z < -8) * (1 - front); side = step(.35, .5, np.abs(n[:, 1])) * 0
        snout = step(.62, .75, n[:, 2]) * (x > 1.4) * (z > 3.2) * (np.abs(y) < .55); return [('dark', front), ('glow', seam), ('dark', snout)]
    def plates(P): z, y = P[:, 2], P[:, 1]; hw = np.interp(z, [-36, -28, -10, -1.6, .2, 1.4], [.03, .34, .60, .60, .74, .46]); fr = (np.abs(y) < hw + .02) & (P[:, 0] > np.where(z < -1.6, .1, .2)) & (z < 1.5); s = (z * 2.1 + 100) % 1; return fr * .06 * (s - .55)
    F.flesh(b + sk + pair(arm + hs) + tl, vox=.072, smooth=4, tris=25000, marks=[plates], paint=paint)
    F.add(pair(tips))
    # jaw with its own teeth, and those of the upper lip
    F.flesh([loft(H((-.05, 0, -.30), (.5, 0, -.42), (1.2, 0, -.36), (1.78, 0, -.26)), [(.20, .46), (.18, .46), (.12, .32), (.10, .20)], 20, on='jaw')], vox=.05, smooth=3, tris=1300, paint=lambda P, n: [('dark', step(.0, -.3, n[:, 2]))])
    T = [talon(H((x, y, -.16), (x + .03, y * 1.05, -.16 - L * .6), (x - .06, y * 1.02, -.16 - L)), r) for x, y, L, r in ((1.86, .17, .46, .085), (1.55, .31, .28, .06), (1.25, .35, .34, .065), (.95, .40, .24, .055))] + [talon(H((x, y, -.32), (x + .03, y * 1.1, -.32 + L * .6), (x - .03, y * 1.1, -.32 + L)), r, on='jaw') for x, y, L, r in ((1.68, .15, .38, .075), (1.38, .25, .24, .055), (1.08, .32, .26, .055))]
    F.add(pair(T), pair([ball(H((.52, .52, .40))[0], (.24, .13, .17), rot(0, 14, -16), 'glow', 'head', 16), ball(H((.57, .625, .41))[0], (.045, .035, .15), rot(0, 14, -16), 'dark', 'head', 10), ball(H((1.93, .27, .22))[0], (.09, .06, .07), col='dark', on='head', n=10)]))
    # antlers: one beam swept back, tines rising off its front edge
    an = [horn(H((-.1, .36, .62), (-.55, .62, 1.10), (-1.35, .95, 1.42), (-2.2, 1.05, 2.0), (-2.75, .85, 2.75)), .24, 12, 26, 'acc'), horn(H((-.38, .54, .98), (-.30, .80, 1.55), (-.58, .92, 2.15)), .15, 10, 12, 'acc'), horn(H((-1.10, .88, 1.36), (-1.10, 1.18, 1.95), (-1.42, 1.22, 2.60)), .14, 10, 12, 'acc'), horn(H((-1.85, 1.02, 1.70), (-2.35, 1.35, 1.95), (-2.95, 1.45, 1.95)), .11, 10, 10, 'acc')]
    # fins behind the jaw, in a fan, and long whiskers
    fan = [feather(H((-.25, .52, .20 - i * .16), (-.85, .98 - i * .03, .42 - i * .34), (-1.65 + i * .16, 1.12 - i * .06, .62 - i * .58)), .24, .09, (0, 1, 0), 'main' if i % 2 else 'acc', 'head') for i in range(4)]
    wh = [loft(H((1.80, .26, .06), (2.02, .55, -.02), (2.02, 1.0, -.12), (1.72, 1.45, -.22), (1.2, 1.8, -.2), (.55, 2.05, .05), (-.1, 2.15, .55)), [.085, .08, .075, .065, .055, .04, .012], 8, 40, col='acc', on='whiskL')]; beard = [loft(H((.9 + i * .28, .10 + .06 * (i % 2), -.46), (.62 + i * .26, .16, -.95), (.18 + i * .24, .12, -1.25 + .1 * i)), [(.10, .09), (.08, .07), (.012, .012)], 8, 14, col='acc', on='jaw') for i in range(3)]
    F.add(pair(an + fan + wh + beard), thin=.8)
    # blades down the spine, from the brow to the tail, biggest over the shoulders; each rooted in the back and leaning along it
    C = spline(N, 60); D = np.gradient(C, axis=0)
    for i in range(6): j = 52 - i * 8; t = unit(D[j]); o = unit(np.cross(t, [0, 1, 0])); o = o if o[0] < 0 or o[2] > .8 else -o; r = [.60, .62, .64, .68, .76, .92][i]; L = .95 + .14 * i; p = C[j] + o * (r - .22); F.add(loft([p, p + o * L * .55 - t * .30, p + o * L * .85 - t * .95], [(.09, .34), (.075, .25), (.01, .01)], 10, 9, up=(0, 1, 0), sec='lens', cap=.2, col='acc', on='neck'), thin=.8)
    for i in range(24):
        z = -.2 + i * 1.36; u = z / 34; r = np.interp(z, [0, 8, 18, 26, 31, 34], [1.0, 1.0, .84, .52, .27, .06]); L = (1.25 if i % 2 else .85) * (1.05 - .5 * u); F.add(loft(F.tail([(r - .16, 0, z), (r + L * .5, 0, z + .32), (r + L * .82, 0, z + 1.0)]), [(.085, .36 * (1 - .5 * u)), (.07, .26 * (1 - .5 * u)), (.01, .01)], 10, 8, up=(0, 1, 0), sec='lens', cap=.2, col='acc' if i % 2 else 'main', on='tail'), thin=.8)
    # the tail ends in a spray of long fins
    for a in (-60, -25, 0, 25, 60): s, c = math.sin(math.radians(a)), math.cos(math.radians(a)); F.add(feather(F.tail([(0, 0, 32.2), (s * .75 * 1.0, .0, 33.6), (s * 1.35, 0, 34.4 + 1.5 * c)]), .30, .1, F.tail([(0, 1, 0)])[0] - F.c0, 'acc' if a % 50 else 'main', 'tail'), thin=.8)
    # flame-shaped spurs at the elbow and a plate over the shoulder that grows from the scales
    F.add(pair([loft([F.el + (F.fo(p)[0] - F.el) for p in ((.25, y * .5, .25), (.75, y, -.1), (1.35, y * 1.7, -.65 + abs(y) * .5))], [(.09, .24), (.08, .18), (.01, .01)], 10, 9, up=F.dF, sec='lens', cap=.2, col='acc', on='foL') for y in (-.28, 0, .28)] + [loft([F.sh + A(-.25 + d * .5, .1, .35), F.sh + A(-.45 + d, .55, .95), F.sh + A(-1.0 + d * 1.6, .95, 1.45 + .2 * (d == 0))], [(.11, .36), (.09, .27), (.01, .01)], 10, 9, up=(0, 1, .6), sec='lens', cap=.2, col='main' if d else 'acc', on='halfL') for d in (-.55, 0, .55)]), thin=.8)
    return F
