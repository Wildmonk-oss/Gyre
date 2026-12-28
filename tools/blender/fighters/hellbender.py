"""Riverjaw: a hellbender, the giant salamander of cold rivers, built like a sumo wrestler.
From life: the head is a broad flat shovel, as wide as the neck, and the mouth splits it nearly from side to side; tiny eyes sit far apart on top of it;
it breathes through its skin, so loose frilled folds of it run from armpit to hip, down the back of every limb and across the throat; the tail is a deep
rudder, flat from side to side. Four blunt toes in front, five behind, and no claws."""
from kit import *
from hands import *

def frill(line, out, wave, w, n=5, ph=0., thick=.17, on='body', nu=64, wmin=.12, sway=.30):
    """A skirt of loose skin along `line`, standing out along `out`, its free edge gathered into n waves to either side along `wave`. Both may be rows."""
    L = spline(line, 80); O = spline(np.atleast_2d(out) if np.ndim(out) > 1 else [out, out], 80); W = spline(np.atleast_2d(wave) if np.ndim(wave) > 1 else [wave, wave], 80); q = np.linspace(0, 1, 80); at = lambda M, u: np.array([np.interp(u, q, M[:, k]) for k in range(3)])
    def fn(u, v): e = math.sin(math.pi * min(1, max(0, .04 + .92 * u))) ** .6; s = math.sin(u * n * 2 * math.pi + ph); d = v * (w * e + wmin); return at(L, u) + unit(at(O, u)) * (d - .3) + unit(at(W, u)) * (s * sway * w * e * v ** 1.4)
    return shell(fn, nu, 9, thick, col='main', on=on), np.array([fn(u, 1) for u in np.linspace(0, 1, nu)])
def near(P, L):
    """Distance from each point to the nearest of the points L."""
    return np.concatenate([np.sqrt(((P[i:i + 2000, None] - L[None]) ** 2).sum(2)).min(1) for i in range(0, len(P), 2000)])
def warts(where, gap, r, h, seed=3):
    """Raised tubercles strewn where where(P) holds, at least gap apart, the same on both sides."""
    def f(P):
        rng = np.random.default_rng(seed); I = np.flatnonzero(where(P) & (P[:, 1] >= 0)); rng.shuffle(I); S = []
        for p in P[I[:6000]]:
            if all(np.linalg.norm(p - q) > gap for q in S): S.append(p)
        o = np.zeros(len(P)); Q = P * A(1, 1, 1); Q[:, 1] = np.abs(Q[:, 1])
        for i, p in enumerate(S): k = .65 + .7 * ((i * .618) % 1); o = np.maximum(o, h * k * np.exp(-(np.linalg.norm(Q - p, axis=1) / (r * k)) ** 4))
        return o
    return f

def build():
    F = Fighter('hellbender', dict(u=2.55, f=2.6, sh=[-.1, 1.95, .7], rest=[1.9, 4.1, -2.1], head=[.45, 1.7], r0=.95, r1=.74, r2=.72, tor=dict(w=1.95, d=1.6, h=2.8),
        chain=dict(kind='tail', at=[-.7, 0, -2.1], dir=[-1, 0, -.35], up=[0, 0, 1], len=8.3, n=16), motes='water',
        hang=[dict(name='jaw', on='head', at=[.15, 0, 1.45], jaw=.55), dict(name='legL', on='chest', at=[-.1, 1.0, -2.2], x=.05, y=.05, drag=.35, rate=2.1)],
        gear=dict(head=dict(t=[-.2, 1.45, .2], b=[1.0, .75], c=1.0, r=1.35), sh=1.15)))
    hd = lambda *P: F.headf(P); one = lambda f, *p: f(p)[0]; rims = []
    def fr(*a, **k): g, r = frill(*a, **k); rims.append(r); return g
    # trunk: a barrel that spreads into a belly, then turns under into the pelvis
    body = [loft([(-.25, 0, 1.75), (-.25, 0, 1.0), (.0, 0, .1), (.3, 0, -.9), (.18, 0, -1.9), (-.15, 0, -2.75), (-.3, 0, -3.2)], [(.7, 1.1), (1.1, 1.75), (1.35, 1.8), (1.58, 1.85), (1.4, 1.6), (.8, 1.0), (.35, .45)], 28, up=(1, 0, 0))]
    body += pair([loft([(-.2, .7, 1.8), (-.35, 1.5, 1.35), (-.15, 2.15, .75)], [.62, .72, .78]), ball((.85, .8, .35), (.62, .85, .62), rot(0, 25, 10)),          # traps, breast
                  loft([(-.8, .8, 1.1), (-1.0, .9, 0), (-.75, .7, -1.5)], [(.45, .7), (.5, .65), (.4, .45)])])
    # skirts of skin from armpit to hip
    side = fr([(-.05, 1.62, .15), (.1, 1.78, -.6), (.1, 1.72, -1.4), (-.2, 1.3, -2.2), (-.75, .8, -2.7)], [(-.25, 1, -.1), (-.2, 1, 0), (-.25, 1, -.15), (-.3, 1, -.4), (-.4, .8, -.7)], (1, .15, 0), 1.25, 4, thick=.2, sway=.42)
    body += pair(side)
    neck = [loft([(-.35, 0, .9), (-.15, 0, 1.6), (.25, 0, 1.85)], [(.9, 1.35), (.72, 1.45), (.55, 1.4)], 22, up=(1, 0, 0), on='neck')]
    neck += fr([(-.2, 1.95, 1.5), (.5, 1.6, 1.0), (1.05, .85, .72), (1.2, 0, .62), (1.05, -.85, .72), (.5, -1.6, 1.0), (-.2, -1.95, 1.5)], [(.4, 1, -.2), (.8, .7, -.3), (1, .3, -.3), (1, 0, -.3), (1, -.3, -.3), (.8, -.7, -.3), (.4, -1, -.2)], (.3, 0, 1), .85, 5, ph=1.57, on='neck', nu=110, thick=.19)
    # skull: flat, rounded like a shovel
    skull = [loft(hd((-.9, 0, .1), (-.1, 0, .3), (.8, 0, .3), (1.65, 0, .18), (2.25, 0, .05)), [(.42, 1.3), (.5, 1.85), (.42, 2.02), (.32, 1.66), (.22, 1.0)], 28, on='head')]
    skull += pair([loft(hd((.3, 1.1, .5), (.9, 1.28, .64), (1.45, 1.22, .56), (1.85, 1.0, .34)), [(.16, .3), (.2, .34), (.17, .3), (.1, .2)], on='head'), loft(hd((1.9, 1.05, .52), (1.78, 1.4, .67), (1.4, 1.7, .66)), [.12, .14, .1], 12, on='head'), loft(hd((-.9, .9, .1), (-.2, 1.6, .14), (.5, 1.75, 0)), [.35, .42, .3], on='head'), ball(one(hd, 2.28, .34, .2), (.14, .13, .1), on='head')])
    jaw = [loft(hd((-.5, 0, -.42), (.4, 0, -.46), (1.4, 0, -.38), (2.2, 0, -.22)), [(.32, 1.25), (.36, 1.9), (.33, 1.78), (.24, 1.12)], 28, on='jaw')]
    for g in skull + jaw: x, y, z = g.v.T; q = np.clip(np.abs(y) / 1.9, 0, 1) ** 2.5 * step(-.6, .3, x - F.hd[0]); g.v[:, 2] += .30 * q * (1 if g.on == 'jaw' else step(.35, -.1, z - F.hd[2]))          # the corners of the mouth turn up: it is enjoying this
    # arms: short, thick and flat
    arm = [loft([F.sh + A(-.1, -.7, .15), F.sh, one(F.up, 0, 0, .8), one(F.up, 0, 0, 1.7), F.el], [.8, .95, .86, .72, .7], on='armL'), loft([F.el, one(F.fo, 0, 0, .6), one(F.fo, 0, 0, 1.6), F.ha], [.72, .82, .68, .58], on='armL')]
    arm += fr(F.up([(.55, 0, .55), (.6, 0, 1.3), (.62, 0, 2.2)]), F.up([(1, 0, 0)])[0] - F.sh, F.up([(0, 1, 0)])[0] - F.sh, .62, 2, on='armL', nu=36)
    arm += fr(F.fo([(.6, 0, .1), (.62, 0, 1.0), (.45, 0, 2.2)]), F.fo([(1, 0, 0)])[0] - F.el, F.fo([(0, 1, 0)])[0] - F.el, .72, 2.5, ph=1., on='armL', nu=40)
    # hands: paddles, four blunt fingers webbed to the last joint
    palm, _ = open_hand(F, 1.5, 4, w=.56, L=.98, r=.158, wrist=(.38, .39), spread=15, pitch=(12, -12, -26), thumb=False, pad=True, web=.85, thick=.27)
    # hind legs, folded in a crouch
    leg = [loft([(-.25, .75, -2.0), (.35, 1.35, -2.25), (.75, 1.75, -2.6)], [.75, .68, .48], on='legL'), loft([(.75, 1.75, -2.6), (.3, 1.75, -3.1), (.15, 1.7, -3.55)], [.46, .38, .28], on='legL'), loft([(.05, 1.68, -3.6), (.5, 1.78, -3.72)], [(.18, .3), (.16, .42)], on='legL')]
    for i in range(5): a = (i - 2) * .36; leg.append(loft([(.45, 1.78 + a * .5, -3.7), (.95 - abs(a) * .2, 1.8 + a * 1.05, -3.76)], [.14, .15], 10, on='legL', cap=.9))
    # tail: a rudder
    tl = [loft(F.tail([(.1, 0, -.9), (.05, 0, .4), (0, 0, 1.8), (.05, 0, 4), (.1, 0, 6), (.1, 0, 7.6), (.05, 0, 8.6)]), [(1.0, 1.1), (.92, 1.0), (.72, .78), (.72, .5), (.74, .32), (.55, .2), (.12, .07)], 24, 50, up=(0, 0, 1), on='tail')]
    tl += fr(F.tail([(.45, 0, 2.2), (.55, 0, 3.6), (.65, 0, 5.2), (.6, 0, 7), (.2, 0, 8.5)]), unit(F.cx), F.cy, 1.0, 2.5, on='tail', nu=90, wmin=.0, thick=.2)
    C = neck[-1].v[::3]; R = np.vstack(rims); R = np.vstack([R, R * A(1, -1, 1)])
    def paint(P, N):
        z, x, y = P[:, 2], P[:, 0], np.abs(P[:, 1]); hw = np.interp(z, [-3.3, -2.4, -1, .3, 1.2, 1.9], [.5, 1.0, 1.3, 1.0, 1.05, 1.3]); belly = step(-.12, .12, hw + .05 * np.sin(z * 5) - y) * step(-.05, .3, N[:, 0]) * (x > .1) * step(.9, .6, z); q = P @ F.cd - F.c0 @ F.cd
        b = np.sin(x * 3.9 + 1 + np.sin(z * 2.3)) * np.sin(P[:, 1] * 3.3 + .6 + np.sin(x * 2.1)) * np.sin(z * 3.1 + .5) + .32 * np.sin(x * 7.1 + z * 5) * np.sin(P[:, 1] * 6.7 + 1); back = np.maximum(step(.1, -.3, N[:, 0]), step(.2, .6, N[:, 2]))
        edge = step(.24, .06, near(P, R))
        H = P - F.hd; roof = step(-.35, -.75, N[:, 2]) * step(.0, .3, H[:, 0]) * step(-.4, -.3, H[:, 2]) * step(1.95, 1.75, np.hypot(H[:, 0] / 1.13, y))
        return [('dark', step(-.09, .15, b - .43 + .25 * step(1.1, .2, y) * (N[:, 0] < .1)) * back * (1 - belly)), ('acc', belly * step(.1, .24, near(P, C))), ('acc', edge), ('dark', roof)]
    gul = [both(crease([(1.55, .1, .02), (1.35, .9, -.14), (.6, 1.6, .1)], .1, .09)), both(crease([(.75, 1.95, 1.5), (.4, 1.95, 1.6), (.15, 1.8, 1.95)], .09, .13)),
        both(crease([(1.1, 1.3, -1.9), (.5, 1.75, -1.75), (-.3, 1.8, -1.5)], .1, .07)), both(crease([(.9, 1.35, -.45), (.3, 1.8, -.5), (-.4, 1.75, -.35)], .1, .06))]
    head = lambda P: (P[:, 2] > 1.75) & (P[:, 0] > -.8) & (P[:, 0] < 2.35)
    F.flesh(body + neck + skull + pair(arm + palm + leg) + tl, vox=.072, smooth=4, tris=27000, paint=paint, marks=gul + [warts(head, .34, .13, .07)])
    tongue = [loft(hd((.0, 0, -.2), (.7, 0, -.12), (1.45, 0, -.14)), [(.16, .8), (.16, .95), (.1, .6)], 18, on='jaw', col='acc')]
    jp = lambda P, N: [('acc', step(.09, -.09, P[:, 2] - 1.26 - .06 * np.maximum(P[:, 0], 0) - .3 * np.clip(np.abs(P[:, 1]) / 1.9, 0, 1) ** 2.5)), ('dark', step(.55, .8, N[:, 2]))]
    F.flesh(jaw, vox=.06, smooth=4, tris=2500, paint=jp, marks=[warts(lambda P: (P[:, 2] < 1.4) & (P[:, 2] > 1.05) & (P[:, 0] > .4), .3, .11, .06, 5)])
    eye = [ball(one(hd, 1.55, 1.42, .54), (.25, .22, .18), rot(0, 6, 38), 'glow', 'head', 16), ball(one(hd, 1.735, 1.545, .55), (.08, .075, .13), rot(0, 6, 38), 'dark', 'head', 10)]
    F.flesh(tongue, vox=.07, smooth=3, tris=500); teeth = [horn(hd(*[(1.9 * math.cos(a) ** .8 + .02, 1.6 * math.sin(a), z + .3 * math.sin(a) ** 2.5) for z in (.08, -.10, -.2)]), .08, 6, on='head') for a in (.1, .27, .44, .61, .78, .95)]
    F.add(pair(eye + teeth))
    return F
