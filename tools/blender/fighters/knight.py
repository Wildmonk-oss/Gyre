"""Palisade: a man-at-arms in a harness of about 1480, half Milanese, half Gothic.
From life: the breastplate is a globe over a pinched waist with a second plate, the plackart, rising to a point over it; the hoops of the fauld and the lames of
the shoulder overlap like shingles so the wearer can bend; the big left pauldron and its raised neck guard face the enemy, the right one is cut away to free the
arm, and a round besagew hangs over the gap; the visor is a snout that turns on a pivot at the temple. Between the plates there is mail."""
from kit import *
from hands import *

def edge(fn, v=1, n=22, r=.05, closed=True, col='acc', on='body'):
    """A gold bead along one edge of a plate, instead of all round it: v = 0 or 1, or a function of u."""
    q = [fn(u, v) for u in np.linspace(0, 1, n + closed)[:n]]; return ring(q, r, col, on, 4) if closed else loft(q, [r] * n, 4, n, cap=0, col=col, on=on)

def strip(F, near=.9):
    """Drop the insides of plates that lie against what is under them: triangles with no way out within `near`, whichever way you look."""
    o = F.out; b = np.cumsum([0] + [len(q['v']) for q in o]); T = BVHTree.FromPolygons(np.vstack([q['v'] for q in o]).tolist(), np.vstack([q['t'] + i for q, i in zip(o, b)]).tolist())
    g = np.arange(30) + .5; ph = np.arccos(1 - g / 30 * .97); th = math.pi * (1 + 5 ** .5) * g; H = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1)[::-1]
    for q in o:
        if q.get('whole'): continue
        P = q['v'][q['t']]; N = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12; keep = np.zeros(len(P), bool)
        for i in range(len(P)):
            n = N[i]; x = unit(np.cross(n, [0, 0, 1] if abs(n[2]) < .9 else [1, 0, 0])); D = (H @ np.array([x, np.cross(n, x), n])).tolist()
            for c in (P[i].mean(0), P[i, 0] * .8 + P[i].mean(0) * .2, P[i, 1] * .8 + P[i].mean(0) * .2):
                p = Vector(c + n * .012)
                if any(T.ray_cast(p, Vector(d), near)[0] is None for d in D): keep[i] = True; break
        hot = np.zeros(len(q['v']), bool); hot[q['t'][keep].ravel()] = True; keep = hot[q['t']].any(1)      # and the next row in, so no cut edge shows
        u, inv = np.unique(q['t'][keep], return_inverse=True); q['t'] = inv.reshape(-1, 3)
        for k in 'vncukw': q[k] = q[k][u]
    F.out = [q for q in o if len(q['t'])]; return F

def build():
    F = Fighter('knight', dict(u=2.55, f=2.6, sh=[-.1, 1.78, .95], rest=[1.5, 3.3, -2.4], head=[.15, 2.35], r0=.62, r1=.5, r2=.5, tor=dict(w=1.85, d=1.4, h=2.9),
        hang=[dict(name='plume', on='head', at=[-.45, 0, 4.35], y=.05, z=.06, drag=.30, rate=2.6), dict(name='cape', on='chest', at=[-1.0, 0, 1.3], y=.05, z=.03, drag=.40, rate=1.7), dict(name='capeL', on='chest', at=[-.95, .75, 1.3], y=.06, z=.05, x=.03, drag=.46, rate=1.7, ph=-.7),
              dict(name='tassL', on='chest', at=[.75, .8, -2.2], y=.05, drag=-.12, rate=2.2)],
        gear=dict(head=dict(t=[-.15, .84, .45], b=[.72, .72], c=1.5, r=.9), sh=1.1)))
    sgn = lambda x, k: np.sign(x) * abs(x) ** k
    # ---- under the plates: mail over the body and arms, a pleated cloth skirt below
    body = [loft([(-.15, 0, 1.9), (-.12, 0, .9), (.0, 0, 0), (0, 0, -1.2), (0, 0, -2.3)], [(.6, .75), (.85, 1.35), (.9, 1.25), (.72, .92), (.85, 1.05)], 20, up=(1, 0, 0), col='steel'),
            loft([(-.05, 0, 1.3), (.05, 0, 2.2), (.15, 0, 2.7)], [(.62, .74), (.55, .6), (.5, .54)], 18, up=(1, 0, 0), col='steel', on='neck')]
    body += pair([loft([(-.1, .9, 1.25), F.sh, F.up((0, 0, .9))[0], F.up((0, 0, 1.7))[0], F.el], [.6, .62, .52, .45, .42], col='steel', on='armL'), loft([F.el, F.fo((0, 0, .7))[0], F.fo((0, 0, 1.7))[0], F.ha], [.42, .46, .38, .3], col='steel', on='armL')])
    F.flesh(body, vox=.08, smooth=4, tris=1700); F.out[-1]['u'][:] = .04       # dark and matt
    def sleeve(P, r, n, on):                                                             # rows of rings: every other one stands out, and the shader draws a line between
        k = 2 * n + 1; C = spline(P, k); R = spline(r, k)[:, 0]; g = loft(C, [q + .05 + .028 * (i % 2) for i, q in enumerate(R)], 10, k, cap=0, col='steel', on=on); g.u = np.repeat([.02 + .10 * (i % 2) for i in range(k)], 10); g.horn = True; return g
    F.add(pair([sleeve([F.up((0, 0, .35))[0], F.up((0, 0, 1.0))[0], F.up((0, 0, 1.6))[0]], [.60, .52, .47], 9, 'armL')]))
    def pleat(u, v): a = u * 2 * math.pi; r = 1.02 + .36 * v + (.05 + .15 * v) * math.sin(a * 13); return A(r * .84 * math.cos(a) - .04, r * 1.06 * math.sin(a), -2.35 - 1.15 * v - .12 * math.cos(a * 4) * v)
    F.add(shell(pleat, 65, 4, .08, 0, col='dark', closed=True))

    # ---- the cuirass
    def cui(a, z):                                                                       # the globe of the chest over a pinched waist. a: 0 is dead ahead
        w = np.interp(z, [-1.3, -.7, 0, .7, 1.2, 1.75], [1.1, 1.3, 1.62, 1.72, 1.52, 1.0]); d = np.interp(z, [-1.3, -.7, 0, .6, 1.2, 1.75], [.96, 1.22, 1.56, 1.58, 1.28, .86]); c, s = math.cos(a), math.sin(a)
        d = d if c > 0 else np.interp(z, [-1.3, 0, 1.0, 1.75], [.86, 1.1, 1.2, .95]); return A(d * sgn(c, .8) + .02, w * sgn(s, .82), z)
    def front(u, v):
        t = u * 2 - 1; a = t * 1.62; top = 1.72 - .42 * math.exp(-(t / .34) ** 2) - .62 * step(.62, 1, abs(t)); z = -1.25 + (top + 1.25) * v; p = cui(a, z); p[0] += .15 * math.exp(-(p[1] / .11) ** 2) * (1 - .4 * v)
        k = step(.38, .6, v) * step(1, .86, v); p *= A(1, 1, 1) + A(.028, .028, 0) * k * math.cos(a * 15) * step(.16, .3, abs(t)); return p          # Gothic flutes fan out over the breast
    def back(u, v): t = u * 2 - 1; p = cui(math.pi + t * 1.62, -1.25 + 2.85 * v - .5 * step(.6, 1, abs(t)) * v); p[0] += .06 * math.cos(t * 9) * step(.1, .5, v); return p
    F.add(shell(front, 33, 12, .13, col='main'), shell(back, 19, 7, .13, col='main'), edge(front, 1, 27, .055, False), edge(back, 1, 21, .05, False))
    def plack(u, v):                                                                     # rises to a point on the breastbone
        t = u * 2 - 1; a = t * 1.5; top = -.38 + 1.12 * (1 - abs(t)) ** 2.1 + .12 * math.cos(t * 9.4); z = -1.4 + (top + 1.4) * v; p = cui(a, z) * A(1.075, 1.075, 1); p[0] += .17 * math.exp(-(p[1] / .11) ** 2); return p
    F.add(shell(plack, 31, 6, .12, col='steel'), edge(plack, 1, 31, .05, False))
    def hoop(i):
        z0 = -1.22 - i * .36; r0, r1 = .97 + i * .10, 1.13 + i * .115
        def f(u, v): a = u * 2 * math.pi; r = r0 + (r1 - r0) * v; dip = .16 * max(0, math.cos(a)) ** 6 * (i + 1) / 4; return A(r * .88 * math.cos(a) * (1 + .05 * max(0, math.cos(a)) ** 24), r * 1.08 * math.sin(a), z0 - .5 * v - dip * v)
        return shell(f, 24, 3, .12, col='steel' if i % 2 else 'main', closed=True) + ([edge(f, 1, 24, .045)] if i == 3 else [])
    F.add([hoop(i) for i in range(4)][3], hoop(2), hoop(1), hoop(0))
    belt = lambda u, v: A((.99) * .90 * math.cos(u * 2 * math.pi) + .02, 1.14 * math.sin(u * 2 * math.pi), -1.36 + .26 * v); F.add(shell(belt, 32, 4, .14, 0, col='acc', closed=True))
    def tass(u, v):                                                                      # a tile hung over each thigh, keeled, coming to a point
        t = u * 2 - 1; w = np.interp(v, [0, .12, .6, .85, 1], [.36, .42, .44, .30, .05]); a = .60 + t * w; r = 1.50 + .30 * v + .07 * math.exp(-(t / .12) ** 2); return A(r * .90 * math.cos(a), r * 1.08 * math.sin(a), -2.42 - 1.42 * v)
    F.add(pair([g.set(on='tassL') for g in shell(tass, 11, 7, .13, .05, col='main')] + [g.set(on='tassL') for a in (-.5, .5) for g in [loft([tass(.5 + a * .7, .12), tass(.5 + a * .7, 0) + A(.02, .02, .05), tass(.5 + a * .7, 0) + A(-.1, -.1, .3)], [(.05, .10)] * 3, 6, up=(1, .6, 0), sec='box', col='acc')]]))

    # ---- shoulders: lames strung front to back over the shoulder and down the arm, each lapping the next
    X, dn = A(1, 0, 0), F.up
    spine = [A(-.12, .98, 1.72), A(-.12, 1.75, 1.92), dn((.62, .1, .1))[0] + A(.15, .15, .22), dn((.72, .05, .85))[0], dn((.62, .0, 1.6))[0]]
    S = spline([[*p] for p in spine], 60); NN = []
    for i in range(60): T = unit(S[min(59, i + 1)] - S[max(0, i - 1)]); n = np.cross(T, X); n = n if n @ (A(0, 1, 1)) > 0 else -n; NN.append(unit(n))
    def at(s): i = min(58, max(0, int(s * 59))); k = s * 59 - i; return S[i] * (1 - k) + S[i + 1] * k, unit(NN[i] * (1 - k) + NN[i + 1] * k), unit(S[i + 1] - S[i])
    def pauldron(big):
        out = []; cuts = [(0, .46), (.40, .60), (.55, .74), (.69, .87), (.82, 1.0)]
        for i, (a, b) in enumerate(cuts):
            def f(u, v, a=a, b=b, i=i):
                q = 2 * u - 1; e = q * q if q > 0 else .5 * q * q; s = a + (b - a) * v; s = s if i else .10 + .10 * e * (1 - v) * 2 + (b - .10) * v - .05 * e * v; c, n, t = at(s); W = np.interp(s, [0, .3, .5, .75, 1], [.86, 1.32, 1.30, .98, .80]) * (1.08 if big else 1); lift = .14 - .02 * i + .10 * v - .02; H = np.interp(s, [0, .3, .5, 1], [.55, 1.05, 1.15, .95])
                fr = 1.9 if big else 1.42; wr = .70 + .30 * step(0, .32, s); th = (-1.75 + (fr + 1.75) * u) * wr; bow = .10 * math.cos(th) * (1 if i else .5); return c + X * (W + lift) * sgn(math.sin(th), .9) + n * (H * (math.cos(th) - 1) + lift) + t * bow * v + n * .06 * math.exp(-(th / .13) ** 2)
            out += [g.set(on='armL') for g in shell(f, 17, 7 if not i else 3, .13, .05 if not i else 0, col=('main' if i % 2 == 0 else 'steel'))] + ([edge(f, 1, 17, .045, False, on='armL')] if i == 4 else [])
        if big:                                                                          # the raised guard that keeps a blade off the neck
            def haute(u, v): t = u * 2 - 1; y = 1.12 + .10 * v + .42 * v * v; return A(.18 + 1.12 * math.sin(t * 1.25), y + .30 * (1 - math.cos(t * 1.25)) * -1.2, 1.72 + (.95 * (1 - .55 * t * t)) * v - .25 * t * t)
            out += [g.set(on='halfL') for g in shell(haute, 13, 5, .12, .05, col='main')]
        else:                                                                            # and the round besagew over the gap at the armpit
            c = A(1.18, 1.62, .62); ax = unit(A(1, .35, .12)); out += [lathe([(.05, .16), (.12, .15), (.16, .10), (.44, .05), (.50, .06), (.54, .0), (.48, -.06), (.05, -.08)], c, ax, 24, col='steel', on='halfL'), lathe([(.02, .24), (.10, .2), (.15, .10), (.1, .05)], c, ax, 12, col='acc', on='halfL')]
        return out
    F.add(pauldron(True), [g.flip() for g in pauldron(False)])

    # ---- arms
    def tube(fr, on, z0, z1, r, n=20, m=4, col='main', rims=(1,), ridge=.07):
        g = lambda u, v: fr([((r(v) + ridge * math.exp(-(((u + .5) % 1 - .5) / .035) ** 2)) * math.cos(u * 2 * math.pi), r(v) * math.sin(u * 2 * math.pi), z0 + (z1 - z0) * v)])[0]
        return shell(g, n, m, .10, col=col, on=on, closed=True) + [edge(g, v, n, .045, on=on) for v in rims]
    arm = tube(F.up, 'upL', 1.25, 2.12, lambda v: .60 - .03 * v, rims=()) + tube(F.fo, 'foL', .42, 1.95, lambda v: .47 + .24 * (1 - v) ** 2.2 + .05 * math.sin(v * 3.1), m=5, rims=(0,))
    def cop(u, v): th = (u * 2 - 1) * 2.0; ph = (v * 2 - 1) * 1.15; r = .70; return F.el + ((F.up((1, 0, 0))[0] - F.sh) * (r * math.cos(ph) * math.cos(th) + .16 * math.exp(-((th * th + ph * ph) / .08))) + (F.up((0, 1, 0))[0] - F.sh) * r * math.cos(ph) * math.sin(th) + unit(F.dU + F.dF) * .72 * math.sin(ph))
    arm += [g.set(on='foL') for g in shell(cop, 17, 9, .12, col='steel')]
    out = unit(np.cross(F.dF, F.dU)); out = out if out[1] > 0 else -out; ex = F.up((1, 0, 0))[0] - F.sh; ez = unit(F.dU + F.dF)
    arm += [g.set(on='foL') for g in [loft([F.el + out * o - ex * x + ez * z for o, x, z in ((.60, .10, -.92), (.74, .12, -.45), (.78, .16, 0), (.74, .12, .45), (.60, .10, .92))], [(.05, .10), (.09, .46), (.13, .60), (.09, .46), (.05, .10)], 14, 13, up=out, sec='lens', cap=0, col='steel')]] + [lathe([(.03, .16), (.13, .12), (.18, .02), (.12, -.05)], F.el + out * .82 - ex * .14, out, 10, col='acc', on='foL')]
    F.add(pair(arm))
    # gauntlets: a bell cuff, a plate over the back of the hand, knuckles, and lames down the closed fingers
    k = 1.22; hp = lambda *P: F.hand([(x * k, y * k, z * k) for x, y, z in P]); clench, part = fist(F, k, col='steel', wrist=(.27, .29)); hard = []
    for i in range(4):
        y = (i - 1.5) * .275; l = [.96, 1.04, .98, .85][i]; x_ = [-.02, .03, .0, -.07][i]; pth = hp((.72 + x_, y, .14), (1.02 + x_, y, .17), (1.19 + x_, y, -.12 * l), (1.17 + x_, y, -.41 * l), (.86 + x_, y, -.54 * l), (.56, y, -.44 * l)); C = spline(pth, 33); T = np.gradient(C, axis=0)
        for j, (a, b) in enumerate([(6, 13), (11, 18), (17, 24)]):
            def lame(u, v, a=a, b=b, y=y, j=j): i0 = a + (b - a) * v; q = int(min(31, i0)); f = i0 - q; c = C[q] * (1 - f) + C[q + 1] * f; t = unit(T[q]); s = F.hand([(0, 1, 0)])[0] - F.ha; n = np.cross(t, s); n = -n if n @ (c - hp((.6, y, -.2))[0]) < 0 else n; th = (u * 2 - 1) * 1.5; return c + (n * math.cos(th) + s * math.sin(th)) * k * (.200 - .02 * v - .004 * j)
            hard += [g.set(on='handL') for g in shell(lame, 6, 3, .05, col='steel')]
        hard.append(ball(hp((.98 + x_, y, .33))[0], (.13, .125, .11), col='acc', on='handL', n=10))
    F.flesh(pair(clench), vox=.055, smooth=3, tris=3000, marks=part)
    def meta(u, v): th = (u * 2 - 1) * 1.45; return hp((-.22 + (1.02 - .24 * abs(u - .5) * 2) * v, (.50 + .13 * v) * math.sin(th * .92), .06 + .36 * math.cos(th * .92) + .05 * math.exp(-(th / .15) ** 2)))[0]
    hard += [g.set(on='handL') for g in shell(meta, 11, 4, .08, col='main')]
    hard += [g.set(on='foL') for g in tube(F.fo, 'foL', 1.45, 2.45, lambda v: .44 + .36 * (1 - v) ** 1.6, m=5, col='steel', rims=(0,), ridge=.05)]; F.add(pair(hard))

    # ---- helm: gorget lames, skull with a comb, a snouted visor on a pivot
    for i in range(4):
        def gor(u, v, i=i): a = u * 2 * math.pi; r = [1.16, .99, .90, .88][i] - (.13 if i < 2 else -.02) * v; return A(r * .98 * math.cos(a) * (1.10 if math.cos(a) > 0 else .95) + .03 + i * .035, r * math.sin(a) * 1.02, [1.32, 1.66, 1.92, 2.16][i] + .44 * v - (.20 * max(0, math.cos(a)) if i == 0 else 0) * (1 - v))
        F.add([g.set(on='chest' if i < 2 else 'neck') for g in shell(gor, 24, 3, .11, col=['main', 'steel', 'steel', 'steel'][i], closed=True)] + ([edge(gor, 0, 28, .045, on='chest')] if i == 0 else []))
    K = 1.27; hd = lambda p: F.hd + np.asarray(p) * K
    def skull(u, v):                                                                     # from the nape over the crown to the brow
        a = u * 2 * math.pi; ph = -.62 + 2.19 * v; c = math.cos(ph) if ph < 1.57 else 0; r = math.cos(max(0, ph)) if ph > 0 else 1 - .12 * ph * ph; fwd = math.cos(a); z = .52 + .92 * math.sin(ph) if ph > 0 else .52 + .95 * ph; lo = .60 * step(.25, .7, fwd)
        z = max(z, .52 - .0) if fwd > .55 and z < .52 else z; return hd((-.06 + .92 * r * fwd, .76 * r * math.sin(a), z))
    F.add([g.set(on='head') for g in shell(skull, 26, 9, .10, col='steel', closed=True)])
    F.add(loft([hd((-.05, 0, -.55)), hd((-.05, 0, .1)), hd((-.03, 0, .7))], [(.6 * K, .56 * K), (.70 * K, .64 * K), (.55 * K, .5 * K)], 22, up=(1, 0, 0), col='steel', on='head'))      # what is behind the slit, in shadow
    def visor(u, v):                                                                     # a beak: keeled down the middle, one side opening at the temple
        t = u * 2 - 1; a = t * 1.75; nose = math.exp(-(t / .42) ** 2); z = np.interp(v, [0, .5, 1], [-.72, -.18, .34]) - .10 * nose * v; r = np.interp(v, [0, .25, .5, .8, 1], [.66, .84, .90, .90, .88]); beak = np.interp(v, [0, .3, .5, .7, 1], [.12, .58, .70, .50, .10])
        return hd((-.05 + r * sgn(math.cos(a), .9) + beak * nose + .05 * math.exp(-(t / .035) ** 2), .84 * (r / .9) * math.sin(a), z))
    F.add([g.set(on='head') for g in shell(visor, 31, 10, .11, col='main')])
    def brow(u, v): t = u * 2 - 1; a = t * 1.72; pk = math.exp(-(t / .30) ** 2); r = .99 - .05 * v; return hd((-.05 + r * sgn(math.cos(a), .95) * (.96 + .06 * pk), .84 * r * math.sin(a), .74 - .15 * pk + .10 * abs(t) ** 2 + v * (.24 + .30 * pk) * (1 - .55 * abs(t) ** 4)))
    F.add([g.set(on='head') for g in shell(brow, 27, 5, .13, col='main')], edge(brow, 0, 27, .05, False, on='head'), edge(visor, 1, 27, .045, False, on='head'))
    eye = [ball(hd((.80, .27, .50)), (.10, .25, .10), rot(20, 0, 24), 'glow', 'head', 12)]
    pin = [lathe([(.03, .17), (.15, .15), (.2, .08), (.32, .05), (.34, -.03), (.2, -.10)], hd((.02, .80, .42)), (0, 1, 0), 18, col='acc', on='head')]
    for i in range(3):
        for j in range(3): u = .5 + .105 + i * .045; v = .36 + j * .11 + .02 * i; p = visor(u, v); q = np.cross(visor(u + .01, v) - p, visor(u, v + .01) - p); q = unit(q if q[0] > 0 else -q); pin.append(lathe([(.02, .05), (.05, .045), (.062, -.02), (.02, -.03)], p + q * .06, q, 7, col='acc', on='head'))
    F.add(pair(eye + pin))
    comb = [hd((.80, 0, .92)), hd((.45, 0, 1.36)), hd((-.1, 0, 1.52)), hd((-.62, 0, 1.30)), hd((-.98, 0, .72))]; F.add(loft(comb, [(.10, .05), (.19, .07), (.22, .08), (.19, .07), (.08, .05)], 10, up=(0, 0, 1), col='acc', on='head'))
    # ---- plume: ostrich feathers springing from a holder behind the crown and falling back
    r0 = hd((-.42, 0, 1.36)); F.add(lathe([(.10, -.2), (.17, -.1), (.15, .08), (.24, .26), (.20, .3), (.05, .3)], r0, (-.25, 0, 1), 14, col='acc', on='head')); rng = np.random.default_rng(4); fe = []
    for i in range(16):
        q = i / 15; lay = i % 3; y = (rng.random() - .5) * 1.5; up = 1.55 - .75 * q; bk = 1.1 + .9 * q; root = r0 + A(-.05, y * .12, .2); P = [root, root + A(-.25 - .3 * q, y * .30, .55 * up + .12), root + A(-bk, y * .75, up * .72), root + A(-bk - .85, y * 1.05, .05 - .55 * q), root + A(-bk - 1.0 - .1 * q, y * 1.2, -1.0 - 1.05 * q)]
        fe.append(feather(P, (.47 - .05 * (lay == 2)), .12, up=(-.3, y * .8, 1), col=['acc', 'acc', 'dark'][lay], on='plume', n=6, m=11, tip=.75))
    for g in fe: g.on = 'plume'
    F.add(fe)

    # ---- heater shield on the left arm, strapped just ahead of the fist
    def sh(y, z, h=0): return F.hand([(1.86 - .085 * y * y - .02 * (z + .3) ** 2 + h, y, z)])[0]
    hw = lambda z: 1.72 * (1 if z > .55 else max(.0, 1 - ((.55 - z) / 3.45) ** 2.1) ** .62) if z > -2.9 else 0; TOP, BOT = 2.05, -2.88
    def field(u, v): z = BOT + (TOP - BOT) * v; t = u * 2 - 1; return sh(t * max(.03, hw(z)), z + .16 * (abs(t) ** 2.5) * step(.8, 1, v))
    def quarter(l, r, b, t, col, h, m=8):
        def f(u, v): z = b + (t - b) * v; w = max(.04, hw(z) - .17); y0, y1 = [np.clip(q, -w, w) for q in (l, r)]; return sh(y0 + (y1 - y0) * u, z, h)
        return shell(f, 5, m, .05, 0, col=col)
    cr = .20; cz = .62; plates = shell(field, 15, 14, .16, .13, 'steel', 'main') + quarter(cr, 9, cz + cr, TOP - .14, 'dark', .09) + quarter(-9, -cr, BOT + .3, cz - cr, 'dark', .09, 14)
    plates += quarter(-cr, cr, BOT + .22, TOP - .14, 'acc', .13, 16) + quarter(-9, 9, cz - cr, cz + cr, 'acc', .135, 4) + [lathe([(.05, .42), (.2, .38), (.36, .22), (.44, .06), (.60, .04), (.62, -.02), (.4, -.06)], sh(0, cz, .12), F.dF, 26, col='steel')]
    for y, z in [(1.45, 1.75), (-1.45, 1.75), (1.45, .1), (-1.45, .1), (.95, -1.55), (-.95, -1.55)]: plates.append(ball(sh(y * 1.09, z, .07), .10, col='acc', n=8))
    plates.append(loft([sh(-.95, -.22, -.04), F.hand([(1.22, -.92, -.24)])[0], F.hand([(1.02, -.5, -.24)])[0], F.hand([(1.02, .5, -.24)])[0], F.hand([(1.22, .92, -.24)])[0], sh(.95, -.22, -.04)], [.10] * 6, 10, 26, col='acc'))      # the bar his fist closes on
    F.add([g.set(on='handL') for g in plates])

    # ---- the cloak: three lengths of cloth from the shoulders, each folded and lapping the next
    def cloth(y0, y1, w0, w1, L, on, x0, ph):
        def f(u, v): t = u * 2 - 1; y = (y0 + t * w0) * (1 - v) + (y1 + t * w1) * v; e = step(.55, 1, abs(t)); fold = (.03 + .17 * v) * math.cos(t * 5.5 + ph); return A(x0 - .75 * v ** .75 - .35 * v * v + fold + .10 * y * y * (1 - .3 * v) + .10 * e * v, y + .06 * v * math.sin(t * 8), 1.62 - L * v - .10 * y * y * (1 - v) + .28 * e * v + .07 * math.cos(t * 5.5) * v)
        return [g.set(on=on) for g in shell(f, 21, 9, .09, col='dark') + [edge(f, 1, 21, .06, False)]]
    n = len(F.out); F.add(cloth(0, 0, .66, 1.30, 5.0, 'cape', -1.26, 0), pair(cloth(1.0, 1.55, .62, .95, 4.6, 'capeL', -1.10, 1.5)))
    for q in F.out[n:]: q['whole'] = 1
    return strip(F)
