"""Zephyrax, lord of the high sky: a storm with a spine. Where Longwei is a courtier, this one has never been indoors: no clothes, one endless ribbon of jade scale
with a pale gold belly, four small legs far apart along it, a mane of white cloud torn off whatever it last flew through, antlers like lightning, and a third eye.
The body is one hose from the skull to the tail. The chest hangs behind and the neck comes up out of it, over in an arch and down to the head, so a blow is thrown
with the whole length of it; the arms are only there to hold on with."""
from kit import *

class Hose:
    """A body along a line that lies in the plane y = 0. at(s, a, r): the point s along it (0 to 1), a round from the belly (0) towards the left, r out from the middle."""
    def __init__(s, P, R, n=160):
        s.C = spline(P, n); s.R = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(R)), R); T = np.gradient(s.C, axis=0); s.T = T / np.linalg.norm(T, axis=1)[:, None]; s.L = np.linalg.norm(np.diff(s.C, axis=0), axis=1).sum(); s.n = n
    def on(s, q): i = np.clip(q, 0, 1) * (s.n - 1); a = min(int(i), s.n - 2); k = i - a; m = lambda X: X[a] * (1 - k) + X[a + 1] * k; t = unit(m(s.T)); return m(s.C), t, A(-t[2], 0, t[0]), float(m(s.R))       # middle, along, back, radius
    def at(s, q, a, r=0): c, t, b, R = s.on(q); return c + (A(0, 1, 0) * math.sin(a) - b * math.cos(a)) * (R + r)

def white(g, lo=.80, hi=1.0):
    """Cloud: pale all through and palest at the tip."""
    g.col = 'steel'; g.horn = g.claw = True; g.u = lo + (hi - lo) * np.asarray(g.u, float); return g
def flame(p, out, back, side, L, w, th=.12, bend=0, on='body', col='steel', n=6, m=9):
    """A tongue of cloud: up off the skin, over, and drawn out along the way the wind went."""
    g = loft([p - out * .16, p + out * L * .34 + back * L * .06 + side * bend * .3, p + out * L * .54 + back * L * .44 + side * bend * .7, p + out * L * .50 + back * L * .86 + side * bend, p + out * L * .74 + back * L * 1.28 + side * bend * 1.3], [(th * .8, w * .85), (th, w), (th * .8, w * .74), (th * .5, w * .40), (.010, .012)], n, m, up=side, sec='lens', cap=0, col=col, on=on)
    return white(g) if col == 'steel' else g
def claw(P, r, on, n=8, m=9, up=(0, 0, 1)):
    """A smooth hooked talon or a tooth."""
    t = np.linspace(0, 1, m); g = loft(spline(P, m), [(max(.008, r * (1 - q ** 1.7)), max(.008, r * .74 * (1 - q ** 1.7))) for q in t], n, m, up, cap=.35, col='steel', on=on); g.horn = g.claw = True; g.u = .42 + .58 * g.u; return g
def paw(fr, k, on, toes, thumb, n=3, spread=24, flat=0, r=.115):
    """A dragon's foot: a narrow palm, n long knuckled toes and one behind, each with a hooked claw. fr: x along the toes, z the back of the foot. flat: how far the toes lie down."""
    h = lambda *P: fr(np.array(P, float) * k); up = h((0, 0, 1))[0] - h((0, 0, 0))[0]
    soft = [loft(h((-.55, 0, .0), (-.15, 0, .0), (.22, 0, .03), (.52, 0, .02)), [(.19 * k, .20 * k), (.18 * k, .22 * k), (.19 * k, .34 * k), (.13 * k, .33 * k)], 14, 14, on=on, up=up)]; hard = []
    def toe(at, yaw, pitch, B, r, on):
        d = lambda a: A(math.cos(math.radians(a)) * math.cos(yaw), math.cos(math.radians(a)) * math.sin(yaw), math.sin(math.radians(a))); a = A(*at); j = [a]
        for q, l in zip(pitch, B): j.append(j[-1] + d(q) * l)
        soft.append(loft(h(a - d(pitch[0]) * .16, a, (j[0] + j[1]) / 2, j[1], (j[1] + j[2]) / 2, j[2]), [r * .9 * k, r * 1.22 * k, r * .92 * k, r * 1.16 * k, r * .88 * k, r * .92 * k], 10, 16, on=on))
        e, p = j[2], pitch[1]; hard.append(claw(h(e - d(p) * r * .8 + A(0, 0, r * .2), e + d(p - 4) * .17, e + d(p - 4) * .17 + d(p - 34) * .20, e + d(p - 4) * .17 + d(p - 34) * .20 + d(p - 66) * .17), r * .92 * k, on, up=up))
    for i in range(n): e = (i / (n - 1) * 2 - 1) if n > 1 else 0; toe((.55 - .06 * e * e, e * .27, .04), math.radians(e * spread), (24 - flat, -34 + flat * .5), (.36 + .04 * (1 - abs(e)), .32), r, toes)
    toe((.02, -.20, -.04), math.radians(-62), (2 - flat * .3, -46 + flat * .5), (.26, .22), r * .95, thumb); return soft, hard

LEN = 36.0                                                                  # the hose below the chest
def build():
    NK = [(-.32, 0, .85), (-.16, 0, 1.78), (.45, 0, 2.60), (1.42, 0, 3.02), (2.42, 0, 2.82), (3.18, 0, 2.18)]
    F = Fighter('wyrm', dict(feet=.2, aside=7.4, wide=1.12, whirl=.5, big=1, u=1.5, f=1.5, sh=[.18, .62, .20], rest=[1.75, 1.25, -1.0], head=[3.72, 1.42], r0=.34, r1=.27, r2=.24, tor=dict(w=1.0, d=.95, h=2.4), hr=.5, face=[[.4, 0, .2, 1.0]],
        stance=[.0, .10, -1.9, 6.7, [.5, -2.0, 6.0], [.35, 1.7, 5.7], .06], lift=1.5, off=[0, 0, 1.2],
        spine=[[.12, 0, -1.65], [-.05, 0, -.85]], neck=[list(p) for p in NK], sway=1.3,
        chain=dict(kind='sky', at=[.12, 0, -1.65], dir=[.34, 0, -1], up=[-1, 0, -.34], len=LEN, n=48),
        hang=[dict(name='jaw', on='head', at=[3.72, 0, 1.22], jaw=.42), dict(name='whiskL', on='head', at=[5.55, .42, 1.55], x=.12, z=.16, drag=-.25, rate=2.0), dict(name='earL', on='head', at=[3.55, .75, 2.05], x=.10, z=.10, drag=.3, rate=1.7), dict(name='beard', on='jaw', at=[5.2, 0, .75], y=.10, x=.08, drag=.35, rate=2.3),
              dict(name='mane', on='head', at=[3.4, 0, 2.2], y=.05, x=.05, drag=.25, rate=2.1), dict(name='fingL', on='handL', at=[0, 0, 0], ax=[0, 1, 0], grip=.75), dict(name='thumbL', on='handL', at=[0, 0, 0], ax=[0, 1, 0], grip=-.6)],
        gear=dict(head=dict(t=[-.2, .70, .45], b=[.60, .72], c=1.05, r=.78), sh=.55)))
    o0 = F.hand([(0, 0, 0)])[0]; hd_ = lambda *v: F.hand([v])[0] - o0; k0 = .92                    # where the fingers shut: about the knuckles, across the palm
    for h in F.rig['hang']:
        if h['name'][:-1] in ('fing', 'thumb'): s = 1 if h['name'][-1] == 'L' else -1; g = h['name'][0] == 'f'; at = F.hand([(.5 * k0, 0, 0) if g else (0, -.2 * k0, 0)])[0]; ax = hd_(0, 1, 0) if g else hd_(-.5, .85, 0); h['at'] = [float(at[0]), float(s * at[1]), float(at[2])]; h['ax'] = [float(s * ax[0]), float(ax[1]), float(s * ax[2])]
    K = 1.34; H = lambda *P: F.hd + np.array(P, float) * K; h1 = lambda *p: H(p)[0]; X, Y, Z = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1)
    # ---- the hose: from the hips up through the chest, over the arch and down into the skull; and all the rest of it, straight, for the chain to bend
    P = [(.38, 0, -2.35), (.09, 0, -1.55), (-.18, 0, -.65), (-.32, 0, .15), *NK, (3.72, 0, 1.50)]; R = [.74, .76, .81, .82, .77, .71, .67, .65, .63, .60, .56]; N = Hose(P, R); cut = 3
    TR = lambda z: float(np.interp(z, [-.8, 1, 7, 14, 21, 27, 31, LEN], [.74, .75, .78, .76, .66, .48, .27, .10])); zs = np.linspace(-.8, LEN, 40)
    trunk = [loft(P[:6], [(r, r * 1.04) for r in R[:6]], 24, 38, up=(-1, 0, 0)), loft(P[5:], [(r, r * 1.02) for r in R[5:]], 24, 44, up=(-1, 0, 0), on='neck')]
    tail = [loft(F.tail([(0, 0, z) for z in zs]), [(TR(z), TR(z) * 1.03) for z in zs], 22, 150, up=F.cx, on='tail')]
    trunk += pair([loft([(-.25, .20, .50), (-.10, .48, .36), F.sh + A(-.04, .05, 0)], [.36, .40, .35]), loft([(-.3, .42, .35), (-.22, .54, -.3), (-.05, .42, -.9)], [(.26, .34), (.22, .26), (.12, .16)])])
    arm = [loft([F.sh + A(-.02, -.25, .05), F.sh, F.up((0, 0, .5))[0], F.up((0, 0, 1.05))[0], F.el], [.34, .38, .33, .25, .24], on='armL'), loft(F.up([(-.12, 0, .3), (-.14, 0, .75), (-.06, 0, 1.25)]), [.16, .20, .12], on='armL'),
        loft([F.el, F.fo((-.02, 0, .4))[0], F.fo((0, 0, .95))[0], F.ha], [.25, .30, .22, .18], on='armL')]; soft_, claws = paw(F.hand, k0, 'foreL', 'fingL', 'thumbL')
    # ---- the hind legs, half a dragon further back: thigh out, shin down, toes forward
    T_ = lambda *Q: F.tail(np.array(Q, float)); tx, ty, tz = F.cx, F.cy, F.cd; zz = 14.2
    knee, heel = A(-.50, 1.42, zz - .72), A(-1.20, 1.36, zz + .10); leg = [loft(T_((.05, .35, zz + .15), (-.15, .95, zz - .20), knee), [.52, .46, .31], 14, 14, on='tail'), loft(T_(knee, (-.95, 1.44, zz - .35), heel), [.29, .27, .18], 12, 12, on='tail')]
    M = np.array([-tz * .97 - tx * .24, ty * 1.0, tx * .97 - tz * .24]); fr = lambda Q: T_(heel + A(-.30, 0, -.05))[0] + np.atleast_2d(Q) @ M; lsoft, lclaw = paw(fr, 1.0, 'tail', 'tail', 'tail', flat=14); leg += lsoft
    # ---- skull: short and deep, a long brow, cheeks like fists, and a blunt snout that turns up at the nose
    sk = [loft(H((-.62, 0, .12), (-.10, 0, .28), (.45, 0, .22), (.95, 0, .05), (1.42, 0, .04), (1.72, 0, .06)), [(.50, .56), (.60, .72), (.50, .62), (.34, .47), (.29, .43), (.22, .34)], 24, 36, on='head'), ball(h1(1.60, 0, .22), (.32, .36, .20), on='head')]
    sk += pair([loft(H((-.35, .46, -.16), (.12, .60, -.18), (.55, .48, -.14)), [.32, .38, .24], on='head'), loft(H((-.20, .50, .54), (.28, .54, .60), (.72, .40, .44), (1.02, .22, .27)), [(.13, .18), (.17, .19), (.14, .16), (.07, .09)], on='head'),
        ball(h1(1.62, .27, .22), (.25, .19, .19), rot(0, -20, 12), on='head'), loft(H((.28, .50, -.16), (.80, .45, -.15), (1.30, .40, -.13), (1.68, .28, -.07), (1.84, .08, -.03)), [.13, .14, .14, .14, .12], on='head')])
    J = lambda *P: (H(*P) - A(3.72, 0, 1.22)) @ rot(0, 19, 0).T + A(3.72, 0, 1.22); j1 = lambda *p: J(p)[0]
    soft = trunk + tail + sk + pair(arm + soft_) + leg + [g.flip() for g in leg]
    def paint(P, n):                                                        # the palms and soles are bare
        a = np.minimum(np.linalg.norm(P - F.ha, axis=1), np.linalg.norm(P * A(1, -1, 1) - F.ha, axis=1)); return [('dark', step(.95, .2, a) * 0)]
    F.flesh(soft, vox=.066, smooth=5, tris=26000, long=.34, marks=[both(crease(H((1.60, .46, .24), (1.32, .42, .32), (1.12, .30, .28)), .06, .05)), both(crease(H((.98, .36, -.02), (.62, .54, .02), (.20, .66, .12)), .06, .04))])
    skin = F.out[-1]; SK = BVHTree.FromPolygons(skin['v'].tolist(), skin['t'].tolist())
    def follow(n0):
        """What was added since n0 bends exactly as the skin under it does."""
        for q in F.out[n0:]:
            for i, p in enumerate(q['v'].tolist()): t = skin['t'][SK.find_nearest(Vector(p))[2]]; d = 1 / (np.linalg.norm(skin['v'][t] - p, axis=1) + 1e-3); q['w'][i] = (skin['w'][t] * d[:, None]).sum(0) / d.sum()
    # ---- the belly: broad pale plates, each with its point toward the tail and its lip over the next
    def scute(at, z, dz, a, nu=9):                                          # at(z, angle, lift)
        def f(u, v): e = 2 * u - 1; return at(z + dz * (v * 1.20 - .10) + .16 * dz * (1 - abs(e)) ** 1.2 * 2.2, e * a, (.02 + .075 * v) * (1 - .55 * abs(e) ** 3))
        return shell(f, nu, 3, .07, col='acc')
    def lay(z, a, r):                                                       # on the skin, wherever it bulges
        c = N.on(z)[0]; d = unit(N.at(z, a) - c); hit = SK.ray_cast(Vector(c), Vector(d), 1.3)[3]; return c + d * ((hit if hit else N.on(z)[3]) + r)
    n0 = len(F.out); q, st = .985, .50 / N.L
    while q > .10: F.add([g.set(on='body') for g in scute(lay, q, -st, float(np.interp(q, [.1, .28, .40, .52, .75, 1], [1.02, .95, .80, .95, 1.02, .78])))]); q -= st
    follow(n0); q = -.15; bel = lambda z, a, r: F.tail([(-math.cos(a) * (TR(z) + r), math.sin(a) * (TR(z) * 1.03 + r), z)])[0]
    while q < LEN - 1.6: d = .52 * (.45 + .55 * TR(q) / .78); F.add([g.set(on='tail') for g in scute(bel, q, d, 1.02, 9 if q < 26 else 7)]); q += d
    F.add(pair(claws), lclaw, [g.flip() for g in lclaw])
    # ---- the mouth: dark inside, a tongue, and teeth that do not quite fit
    F.flesh([loft(J((-.25, 0, -.24), (.35, 0, -.40), (.90, 0, -.40), (1.32, 0, -.33), (1.52, 0, -.27)), [(.24, .54), (.20, .52), (.16, .40), (.15, .32), (.10, .20)], 22, on='jaw'), ball(j1(1.34, 0, -.42), (.24, .28, .20), on='jaw')], vox=.052, smooth=4, tris=1700, paint=lambda P, n: [('dark', step(.40, .65, n[:, 2]))])
    F.add(loft(H((-.1, 0, -.14), (.5, 0, -.19), (1.0, 0, -.17), (1.62, 0, -.12)), [(.10, .56), (.10, .50), (.09, .42), (.07, .28)], 14, 10, col='dark', on='head'))
    F.add(loft(J((.1, 0, -.20), (.55, 0, -.17), (.95, 0, -.08), (1.30, 0, .02), (1.52, 0, .0)), [(.08, .24), (.09, .25), (.08, .22), (.05, .15), (.02, .03)], 10, 14, col='acc', on='jaw'))
    T = [claw(H((x, y, -.14), (x + .03, y * 1.03, -.14 - L * .6), (x - .05, y, -.14 - L)), r, 'head') for x, y, L, r in ((1.62, .27, .48, .085), (1.80, .12, .22, .055), (1.34, .36, .24, .06), (1.10, .40, .28, .065), (.84, .43, .22, .055), (.60, .46, .18, .05))]
    T += [claw(J((x, y, -.24), (x + .03, y * 1.06, -.24 + L * .6), (x - .03, y * 1.04, -.24 + L)), r, 'jaw') for x, y, L, r in ((1.40, .20, .42, .075), (1.18, .28, .24, .055), (.94, .34, .26, .055), (.68, .40, .20, .05))]
    # ---- eyes: lit, in a dark socket, cut across by the brow; gold flares off the brow; nostrils
    look = unit(A(.60, .78, .10)); E = h1(.62, .44, .25); side = unit(np.cross(Z, look)); upw = np.cross(look, side); B = np.array([look, side, upw]).T @ rot(20, 0, 0)
    eye = [ball(E + look * .02, (.13, .30, .215), B, 'dark', 'head', 18), ball(E + look * .065 - upw * .01, (.13, .225, .150), B, 'glow', 'head', 18), ball(h1(1.80, .25, .24), (.09, .08, .065), rot(0, 20, 40), 'dark', 'head', 10)]
    br = [loft(H((.98, .22, .30), (.70, .46, .50), (.30, .62, .66), (-.15, .78, .80), (-.55, .98, 1.02)), [(.07, .10), (.12, .17), (.12, .20), (.08, .15), (.01, .012)], 10, 18, up=(0, -.35, 1), sec='lens', cap=.2, col='acc', on='head'), loft(H((.55, .50, .60), (.30, .66, .84), (.05, .80, 1.12)), [(.06, .10), (.07, .12), (.01, .012)], 8, 9, up=(0, -.5, 1), sec='lens', cap=.2, col='acc', on='head')]
    F.add(pair(T + eye + br))
    # ---- antlers: a beam that goes up more than back, with a tine at every bend
    C = spline(H((-.02, .36, .60), (-.18, .56, 1.15), (-.62, .84, 1.72), (-.98, 1.04, 2.36), (-1.02, 1.06, 3.05)), 41); tine = lambda i, d, L, r: horn([C[i] - unit(d) * .05, C[i] + unit(d) * L * .5 + A(.05, 0, -.03), C[i] + unit(d) * L + A(0, 0, .14)], r, 9, 10, 'acc')
    F.add(pair([horn(C[::5], .225, 12, 30, 'acc', sharp=2.4), ball(C[1], (.27, .27, .13), rot(0, -12, 0), 'acc', 'head', 14), tine(11, A(.62, .20, .80), .95, .15), tine(21, A(-.75, .45, .55), 1.05, .14), tine(28, A(.50, .30, .85), .95, .125), tine(34, A(-.55, .15, .85), .60, .10)]))
    # ears behind them, lined in gold; and a webbed fan of gold behind the jaw
    ear = lambda s, th, off, col: loft(H((-.22, .60, .52), (-.52, .98, .68), (-.92, 1.34, .72), (-1.30, 1.56, .60)) + A(.05, .02, .03) * off, [(th, .15 * s), (th, .30 * s), (th * .8, .20 * s), (.01, .012)], 10, 16, up=(.55, .25, .8), sec='lens', cap=.2, col=col, on='earL')
    rib = [H((-.30, .60, -.06 - i * .10), (-.72, 1.02 - i * .02, .20 - i * .26), (-1.22 + i * .12, 1.30 - i * .10, .34 - i * .46)) for i in range(4)]; fan = [horn(q, .055, 7, 9, 'acc') for q in rib]
    for a, b in zip(rib, rib[1:]):
        a, b = spline(a, 9), spline(b, 9); fan += shell(lambda u, v: (lambda t, i: a[i] * (1 - u) + b[i] * u if t == i else (a[i] * (1 - u) + b[i] * u) * (1 - t + i) + (a[i + 1] * (1 - u) + b[i + 1] * u) * (t - i))(*(lambda t: (t, min(int(t), 7)))(8 * v * (1 - .30 * math.sin(math.pi * u)))), 6, 8, .045, col='acc', on='head')
    F.add(pair([ear(1, .10, 0, 'main'), ear(.62, .06, 1, 'acc')] + fan))
    # whiskers off the lip, one S each; a tuft of gold under the chin
    F.add(pair([loft(H((1.52, .36, .0), (1.80, .70, -.10), (1.86, 1.15, -.14), (1.70, 1.60, .02), (1.42, 1.92, .38), (1.30, 2.10, .85), (1.48, 2.25, 1.30)), [.085, .080, .070, .058, .045, .030, .010], 8, 44, col='acc', on='whiskL')]))
    rng = np.random.default_rng(8)
    for i in range(7): y = (i - 3) * .10; L = 1.25 - .13 * abs(i - 3); p = j1(1.36 - .10 * abs(i - 3), y, -.50); F.add(loft([p + A(0, 0, .16), p + A(.02, y * .5, -.35 * L), p + A(-.10, y * .8, -.75 * L), p + A(-.40, y * .4, -1.15 * L)], [(.10, .13), (.11, .15), (.08, .10), (.01, .012)], 7, 10, up=(1, y, .2), sec='lens', cap=0, col='acc', on='beard'))
    # ---- the third eye, in a gold ring
    b0, bd = h1(.52, 0, .70), unit(A(.46, 0, .89)); F.add(lathe([(.04, -.06), (.23, -.05), (.29, .03), (.25, .09), (.19, .05)], b0, bd, 20, col='acc', on='head'), ball(b0 + bd * .05, (.18, .18, .11), rot(0, 27, 0), 'glow', 'head', 14))
    # ---- the mane: white cloud from the brow to the last yard of the tail, in ragged tongues that all lean the way the wind went
    W = []; ru = rng.uniform
    for i in range(11):                                                     # a ruff round the back of the head
        a = (i / 10 * 2 - 1) * 1.9; o = A(-.35, math.sin(a), math.cos(a)); p = F.hd + A(-.50, 0, .30) + A(0, math.sin(a) * .62, math.cos(a) * .66); W.append(flame(p, unit(o * A(.4, 1, 1)), unit(A(-1, math.sin(a) * .5, .25 * math.cos(a) + .1)), unit(np.cross(o, X)), ru(.95, 1.3) * (1.15 - .28 * abs(a) / 1.9), .30, .13, ru(-.2, .2), 'mane'))
    q = .955; i = 0
    while q > .22:
        c, t, b, r = N.on(q); big = np.interp(q, [.22, .45, .8, 1], [.72, 1.12, 1.30, 1.05])
        for a in ((0,) if q < .36 else (0, .42, -.42) if i % 2 else (.2, -.2, .62, -.62)): o = unit(b * math.cos(a) + Y * math.sin(a)); W.append(flame(c + o * r * .94, o, -t, unit(np.cross(o, t)), big * ru(.85, 1.2) * (1 - .30 * abs(a)), .30 * (1 - .25 * abs(a)), .12, ru(-.18, .18), 'neck' if q > .34 else 'body'))
        q -= .48 / N.L; i += 1
    n0 = len(F.out); F.add(W); follow_ = [k for k in range(n0, len(F.out)) if k - n0 >= 11]
    for k in follow_:                                                       # each stands on one spot of the skin and turns with it
        q = F.out[k]; p = q['v'][:6].mean(0); t = skin['t'][SK.find_nearest(Vector(p))[2]]; q['w'][:] = skin['w'][t].mean(0)
    W = []; z = -.3; i = 0
    while z < LEN - 1.2: r = TR(z); a = (0, .32, -.32)[i % 3]; o = unit(tx * math.cos(a) + ty * math.sin(a)); L = (.92 if i % 2 == 0 else .62) * np.interp(z, [0, 18, 32, LEN], [1, .95, .75, .5]) * ru(.85, 1.15); W.append(flame(F.tail([(r * .95 * math.cos(a), r * .95 * math.sin(a), z)])[0], o, tz, unit(np.cross(o, tz)), L, .27 * np.interp(z, [0, LEN], [1, .6]), .10, ru(-.12, .12), 'tail', n=6, m=8)); z += .52; i += 1
    F.add(W)
    # ---- what it dragged down with it: curls of cloud, riding beside the body at the two ends of the turn
    def curl(at, s, k, on, turn=1.6):
        a = np.linspace(0, turn * 2 * math.pi, 15); r = k * (.85 - .62 * a / a[-1]); c = np.stack([np.sin(a) * r, a * 0, -np.cos(a) * r], 1); run = [A(-.5 * k, s * .25 * k, -2.9 * k), A(-.75 * k, s * .10 * k, -1.9 * k)]; m = len(c) + 2
        return white(loft(F.tail([A(*at) + A(p[0], p[1] * s + s * .05, p[2]) for p in [*run, *c]]), [(.13 * k * q, .20 * k * q) for q in np.interp(np.arange(m), [0, 2, 6, m - 3, m - 1], [.05, .8, 1, .75, .5])], 8, 64, up=ty, cap=.5, on=on), .85)
    for z, s, k in ((9.2, -1, .95), (10.6, -1, .62), (19.6, 1, .9), (21.0, 1, .60)): j = f'chain{int(round(z / LEN * 47))}'; F.add(curl((-.15 + (.55 if k < .8 else 0), s * (TR(z) + .34), z), s, k, j))
    # ---- gold spurs at elbow and heel, and at the end of him a fin of gold leaves with cloud streaming off it
    sp = lambda p, d, b, on: [loft([p, p + d * .34 + b * y * .5, p + d * .66 + b * y * 1.5 + A(0, 0, .06)], [(.07, .15), (.06, .11), (.01, .01)], 8, 8, up=np.cross(d, b), sec='lens', cap=.2, col='acc', on=on) for y in (-.26, 0, .26)]
    F.add(pair(sp(F.el - F.dU * -.02, unit(F.dU * .7 - F.dF * .7), unit(np.cross(F.dU, F.dF)), 'foL')))
    s_ = sp(T_(heel)[0], unit(tz * .9 + tx * .35), ty, 'tail'); F.add(s_, [g.flip() for g in s_])
    L0 = LEN - 1.0
    for a, L, c in ((-58, 1.7, 'acc'), (-30, 2.4, 'acc'), (0, 3.0, 'acc'), (30, 2.4, 'acc'), (58, 1.7, 'acc')): s, c_ = math.sin(math.radians(a)), math.cos(math.radians(a)); F.add(loft(F.tail([(s * .05, 0, L0 - .2), (s * L * .45, 0, L0 + c_ * L * .40), (s * L * .75, 0, L0 + c_ * L * .72), (s * L * .85, 0, L0 + c_ * L * 1.08)]), [(.08, .16), (.07, .34), (.05, .24), (.01, .012)], 8, 14, up=ty, sec='lens', cap=0, col=c, on='tail'))
    for i, a in enumerate((-44, -14, 16, 46)): s, c_ = math.sin(math.radians(a)), math.cos(math.radians(a)); L = 3.0 - .3 * abs(a) / 46; F.add(white(loft(F.tail([(s * .2, .06 * (-1) ** i, L0 + .3), (s * L * .5, .12 * (-1) ** i, L0 + c_ * L * .55), (s * L * .62 + .15, 0, L0 + c_ * L * .95), (s * L * .9 - .1, .1, L0 + c_ * L * 1.30)]), [(.05, .12), (.06, .17), (.04, .10), (.01, .012)], 6, 14, up=ty, sec='lens', cap=0, on='tail')))
    return F
