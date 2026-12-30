"""Cinderling: a fire salamander who taught himself sorcery and never learned to be careful.
From life: a round blunt head on a soft neck, eyes that stand up off the skull, a mouth that runs back past them, smooth wet skin with bold blotches, a pale belly,
long splayed toes. From the bestiaries: it is born in fire, so its hair is one and its tail ends in one.
He wears one garment: a black robe with a high collar, pinned at the throat, tied with a rope, burnt at every hem and still burning. On the rope hang a flask of
something hot and three scrolls. The staff is a root that curled round an ember."""
from kit import *
from hands import *
from parts import rope, band

def build():
    F = Fighter('salamander', dict(feet=.30, aside=5.8, wide=1.1, whirl=.5, panel=1.15, u=2.35, f=2.45, sh=[-.10, 1.10, 1.22], rest=[1.35, 3.25, -1.2], head=[.12, 2.86], r0=.42, r1=.32, r2=.28, tor=dict(w=1.15, d=.95, h=2.6), sword=[0, 0, 0],
        chain=dict(kind='brand', at=[-.55, 0, -2.0], dir=[-1, 0, -.35], up=[0, 0, 1], len=8.2, n=14), motes='fire',
        hang=[dict(name='jaw', on='head', at=[-.1, 0, 2.94], jaw=.38), dict(name='legL', on='chest', at=[-.05, .55, -1.9], x=.03, y=.05, drag=.32, rate=2.3), dict(name='fire', on='head', at=[-.4, 0, 4.1], y=.10, z=.12, x=.05, drag=.55, rate=5.2),
              dict(name='robeL', on='chest', at=[.35, .62, -.7], x=.05, y=.07, drag=.42, rate=2.1), dict(name='robeB', on='chest', at=[-.65, 0, -.7], y=.07, z=.05, drag=.5, rate=1.8, ph=.8), dict(name='flask', on='chest', at=[.62, .92, -.62], x=.10, y=.12, drag=.6, rate=2.6)],
        gear=dict(head=dict(t=[-.2, 1.05, .6], b=[1.05, 1.0], c=1.75, r=1.05), sh=.95)))
    X, Y, Z = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1); hd = lambda *P: F.headf(P); one = lambda *p: F.headf([p])[0]; rng = np.random.default_rng(7)
    roll = lambda P: F.hand(np.atleast_2d(np.asarray(P, float)) @ np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)); gk = .98; at = roll((.90 * gk, 0, -.24 * gk))[0] * A(1, -1, 1); F.rig['sword'] = [float(q) for q in at]
    # ---- the animal: a soft pear of a body, thin arms, a neck as wide as his jaw
    body = [loft([(-.12, 0, 1.75), (-.10, 0, 1.2), (.02, 0, .4), (.14, 0, -.5), (.16, 0, -1.3), (.02, 0, -2.0), (-.15, 0, -2.5)], [(.52, .60), (.66, .98), (.78, .98), (.86, .90), (.88, .92), (.72, .82), (.34, .44)], 24, up=X)]
    neck = [loft([(-.10, 0, 1.2), (-.02, 0, 1.8), (.10, 0, 2.5), (.12, 0, 3.1)], [(.58, .70), (.54, .62), (.60, .70), (.66, .9)], 20, up=X, on='neck')]
    arm = lambda gs: gs + [loft([F.sh + A(-.05, -.3, .05), F.sh, F.up((0, 0, .8))[0], F.up((0, 0, 1.6))[0], F.el], [.40, .42, .34, .28, .28], 14, on='armL'), loft([F.el, F.fo((0, 0, .6))[0], F.fo((0, 0, 1.6))[0], F.ha], [.28, .33, .25, .20], 14, on='armL')]
    leg = [loft([(-.10, .42, -1.75), (.10, .78, -2.35), (.48, 1.12, -3.15)], [.52, .46, .30], 16, on='legL'), loft([(.48, 1.12, -3.15), (.12, 1.22, -3.95), (-.02, 1.22, -4.55)], [.30, .28, .19], 14, on='legL'), loft([(-.16, 1.22, -4.62), (.18, 1.28, -4.80), (.50, 1.34, -4.90)], [(.16, .20), (.15, .32), (.10, .36)], 16, up=Z, on='legL')]
    for i in range(4):                                                      # toes: long, spread, each with a round pad
        a = (i - 1.5) * .42 + .10; d = A(math.cos(a), math.sin(a), 0); b = A(.34, 1.31, -4.86); L = [.86, 1.04, 1.02, .82][i]; leg.append(loft([b, b + d * L * .55 + A(0, 0, .05), b + d * L + A(0, 0, -.05)], [.13, .095, .11], 10, on='legL')); leg.append(ball(b + d * (L + .06) + A(0, 0, -.06), (.17, .17, .11), None, 'main', 'legL', 12))
    tl = [loft(F.tail([(.10, 0, -.7), (0, 0, .5), (0, 0, 2.0), (0, 0, 4.0), (0, 0, 6.0), (0, 0, 7.6), (0, 0, 8.4)]), [.62, .62, .52, .40, .29, .19, .10], 18, 40, on='tail')]
    left, _ = open_hand(F, 1.12, 4, w=.40, L=1.08, r=.115, wrist=(.185, .19), spread=17, pitch=(20, -10, -30), thumb=False, pad=True); right, cuts = fist(F, gk, fr=roll, wrist=(.22, .23))
    SP = [(A(x, y, z), A(rx, ry, rz)) for x, y, z, rx, ry, rz in ((-.75, .5, .9, .4, .3, .35), (-.7, -.4, .1, .4, .3, .4), (.2, 1.0, -2.3, .2, .3, .2), (.6, 1.35, -2.9, .25, .15, .2), (.35, .8, -3.3, .2, .16, .2), (.2, 1.45, -3.8, .2, .14, .22), (.1, 1.0, -4.2, .2, .14, .16), (.55, 1.4, -4.8, .14, .10, .12), (.35, -.75, -2.5, .24, .2, .24))] + [(F.tail((np.interp(z, [0, 8], [.5, .14]) * s, .25 * s, z))[0], A(.34, .24, .30) * k) for z, k, s in ((.9, 1, 1), (2.0, .8, .7), (3.0, .95, 1), (4.0, .7, .6), (4.9, .8, 1), (5.9, .55, .8))] + [(F.fo((.2 * s, .22, z))[0], A(.15, .15, .15) * k) for s, z, k in ((1, 1.2, 1), (-1, 1.8, 1.1), (.4, 2.2, .7))] + [(F.hand((.35, .15, .2))[0], A(.13, .11, .12)), (F.hand((.6, -.2, .2))[0], A(.09, .08, .09))]
    def spots(P): S = 0; [S := np.maximum(S, step(1.15, .85, np.linalg.norm((P - c) / r, axis=1))) for c0, r in SP for c in (c0, c0 * A(1, -1, 1))]; return S
    def paint(P, N):
        z, x, y = P[:, 2], P[:, 0], np.abs(P[:, 1]); tq = (P - F.c0) @ F.cd; ts = (P - F.c0) @ F.cx; belly = step(-.08, .10, np.interp(z, [-2.7, -1.6, 0, 1.4, 2.6], [.50, .72, .68, .50, .70]) - y) * step(.05, .30, N[:, 0]) * (x > -.1); under = step(-.10, -.32, ts / np.interp(tq, [0, 8], [.6, .12])) * (tq > .7) * (x < -.4)
        return [('dark', spots(P) * (belly < .5)), ('acc', np.maximum(belly, under))]
    F.flesh(body + neck + arm(left) + [g.flip() for g in arm(right)] + pair(leg) + tl, vox=.055, smooth=4, tris=15000, paint=paint, marks=[lambda P: sum(f(P * A(1, -1, 1)) for f in cuts)], soft=.2, wblur=2)
    # ---- the head: twice as wide as his neck, flat on top, eyes standing up off it, and the grin
    HK = 1.34; ES = 1.20; h = lambda *P: (F.headf(P) - F.hd) * HK + F.hd; h1 = lambda *p: h(p)[0]
    skull = [loft(h((-.72, 0, .52), (-.35, 0, .62), (.25, 0, .60), (.85, 0, .46), (1.28, 0, .36)), [(.50, .82), (.66, 1.12), (.66, 1.16), (.50, .96), (.26, .56)], 26, 26, cap=.7, on='head')]
    skull += pair([ball(h1(.30, .72, 1.12), (.42, .36, .44), None, 'main', 'head', 18), ball(h1(1.42, .20, .54), (.09, .08, .06), None, 'main', 'head', 10), loft(h((-.55, .95, .25), (.0, 1.08, .22), (.5, .95, .22)), [.24, .30, .20], 14, on='head')])
    hs = [(A(.62, .10, 1.02), A(.30, .22, .22)), (A(.85, -.28, .86), A(.16, .14, .16)), (A(.05, .22, 1.18), A(.24, .16, .2)), (A(.9, .45, .82), A(.10, .10, .12)), (A(-.35, .95, .75), A(.24, .22, .24)), (A(-.25, -.98, .95), A(.2, .2, .26)), (A(-.45, -.9, .4), A(.16, .16, .16)), (A(1.1, .02, .74), A(.09, .08, .1))]
    def face(P, N): Q = (P - F.hd) / HK; S = np.zeros(len(P)); [np.maximum(S, step(1.15, .85, np.linalg.norm((Q - c) / r, axis=1)), out=S) for c, r in hs]; return [('dark', S), ('acc', step(.06, -.06, Q[:, 2] - .22 - .10 * step(.2, 1.3, Q[:, 0])))]
    F.flesh(skull, vox=.05, smooth=4, tris=4200, paint=face)
    jaw = [loft(h((-.45, 0, -.02), (.15, 0, -.10), (.80, 0, -.06), (1.22, 0, .02)), [(.24, .84), (.28, 1.04), (.24, .84), (.16, .46)], 24, 18, col='acc', on='jaw')]; F.flesh(jaw, vox=.05, smooth=4, tris=1500)
    def lip(u, dz, out=0): a = (u * 2 - 1) * 1.72; sm = abs(u * 2 - 1); return h1(-.02 + 1.40 * math.cos(a) ** (1 if math.cos(a) < 0 else .85) + out * math.cos(a), (1.13 + out) * math.sin(a), .20 + .30 * max(0, sm - .45) ** 1.3 + dz)
    F.add(shell(lambda u, v: lip(u, -.17 + .30 * v, .02), 41, 4, .06, 0, col='dark', on='head'))      # the dark of the mouth, and two rows of teeth in it that do not quite meet
    for k, (lo, hi, n) in enumerate(((.02, .125, 13), (-.155, -.035, 12))):
        for i in range(n):
            u0, u1 = .07 + .86 * i / n + .004, .07 + .86 * (i + 1) / n - .004; big = .9 + .2 * rng.random(); F.add(shell(lambda u, v, u0=u0, u1=u1: lip(u0 + (u1 - u0) * u, (hi - (hi - lo) * big * (1 - v) * (1 if k == 0 else 1)) if k == 0 else lo + (hi - lo) * big * v, .055), 4, 3, .05, 0, col='steel', on='head' if k == 0 else 'jaw'))
            F.out[-1]['u'][:] = 0
    F.add(loft([lip(u, .165, .05) for u in np.linspace(.03, .97, 29)], [.055] * 29, 7, 40, col='main', on='head'), loft([lip(u, -.20, .05) for u in np.linspace(.05, .95, 29)], [.06] * 29, 7, 40, col='acc', on='jaw'))
    e = h1(.44, .84, 1.18); f = unit(A(.80, .60, .06)); k_ = unit(np.cross(Z, f)); q_ = np.cross(f, k_)
    F.add(pair([ball(e, .36 * ES, None, 'acc', 'head', 22), lathe([(a * ES, b * ES) for a, b in ((.02, .335), (.18, .32), (.29, .245), (.31, .235))], e, f, 22, col='glow', on='head'), ball(e + f * .345 * ES, (.05, .085, .27), np.array([f, k_, q_]).T, 'dark', 'head', 14)]))
    def lid(u, v): a = (u - .5) * 2.7; p = f * math.cos(a) + k_ * math.sin(a); t = math.radians(38 + 10 * a) + v * math.radians(95 - 10 * a); return e + .42 * ES * (p * math.cos(t) + q_ * math.sin(t))
    F.add(pair(shell(lid, 16, 7, .09, col='main', on='head')))
    # ---- fire: one body of it from the brow back, licking up; another on the tail
    def blaze(tongues, on, m=22, tris=5200, vox=.07):
        G, T = [], []
        for P, r in tongues: C = spline(P, m); t = np.linspace(0, 1, m); w = r * np.minimum(1, .70 + 1.4 * t) * (1 - t ** 1.9) ** .8 + .03; G.append(loft(C, np.column_stack([np.maximum(w * .62, .05), w]), 12, m, Y, cap=.3, on=on)); T.append(np.column_stack([C, t, w]))
        T = np.vstack(T)
        def heat(P, N): d = np.sqrt(((P[:, None] - T[None, :, :3]) ** 2).sum(2)) / (T[None, :, 4] + .12); j = d.argmin(1); t = T[j, 3] + .10 * np.sin(P[:, 0] * 5 + P[:, 2] * 7); return [('main', np.ones(len(P))), ('acc', step(.62, .50, t)), ('glow', step(.34, .22, t))]
        F.flesh(G, vox=vox, smooth=3, tris=tris, paint=heat)
    c = h1(-.35, 0, 1.0); fl = [([c + A(.35, y, .05), c + A(.05 - .1 * l, y * 1.1, .55 * l), c + A(-.55 * l, y * 1.25, .95 * l), c + A(-.65 * l - .25, y * 1.35, 1.65 * l), c + A(-1.15 * l - .1, y * 1.3, 2.25 * l)], r) for y, l, r in ((0, 1.62, .66), (.40, 1.30, .54), (-.42, 1.42, .54), (.80, .95, .42), (-.80, .85, .42))]
    fl += [([c + A(-.25, y, -.25), c + A(-.95, y * 1.2, .10), c + A(-1.45, y * 1.4, .15), c + A(-2.0 * l, y * 1.5, .75), c + A(-2.75 * l, y * 1.3, .85)], r) for y, l, r in ((.1, 1.25, .58), (.62, 1.0, .46), (-.58, 1.08, .46))] + [([c + A(-.15, y, -.55), c + A(-.65, y * 1.25, -.55), c + A(-1.15, y * 1.35, -.45), c + A(-1.75, y * 1.4, .05)], .30) for y in (.62, -.62)]
    blaze(fl, 'fire')
    tf = lambda *P: F.tail(P); blaze([(tf((0, 0, 7.0), (0, 0, 7.8), (.10, .05, 8.8), (-.12, -.05, 9.8), (.28, .1, 11.0)), .54), (tf((.1, .05, 7.1), (.42, .16, 8.0), (.40, .16, 8.7), (.85, .30, 9.6)), .30), (tf((-.1, -.05, 7.1), (-.40, -.16, 7.9), (-.46, -.2, 8.5), (-.85, -.3, 9.2)), .28), (tf((0, .1, 7.0), (0, .40, 7.8), (-.1, .42, 8.4), (.1, .72, 9.2)), .24)], 'tail', tris=1900, vox=.065)
    # ---- the robe: open down the front, tied once, burnt along every edge
    R = lambda z: np.interp(z, [-3.4, -2.2, -1.2, -.7, 0, .7, 1.25, 1.62], [1.62, 1.42, 1.16, 1.04, 1.10, 1.17, 1.02, .70]); O = lambda z: .02 + np.interp(z, [-3.4, -.7, 0, 1.2], [.16, .14, .06, -.08])
    wide = lambda z: np.interp(z, [-3.4, -1.6, -.7, .2, 1.05, 1.62], [.90, .66, .50, .58, .16, .02])      # half the angle it stands open in front
    def upper(u, v): z = -.78 + 2.40 * v; g = wide(z); a = g + (2 * math.pi - 2 * g) * u; r = R(z) + .05 * math.cos(a * 7 + z * 2) * step(.3, -.6, z); return A(O(z) + r * .92 * math.cos(a), r * 1.06 * math.sin(a), z)
    F.add(shell(upper, 44, 11, .10, 0, col='dark'))
    def ember(q, on, r=.045, closed=False): return loft(q, [r * (.7 + .6 * abs(math.sin(i * 1.9))) for i in range(len(q))], 5, len(q), cap=.3, col='glow', on=on)
    def hem(a0, a1, top, bot, on, n=27, torn=.62, seed=1, fold=3.0, m=9):
        rg = np.random.default_rng(seed); J = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, 10), rg.random(10)); J = J * .75 + .25 * rg.random(n)
        def f(u, v): a = a0 + (a1 - a0) * u; i = min(n - 1, int(round(u * (n - 1)))); z = top + (bot + torn * J[i] - top) * v; r = R(z) + .04 + (.02 + .15 * v) * math.cos((u * fold + .15) * 2 * math.pi); return A(O(z) + r * .94 * math.cos(a) - .10 * v * v, r * 1.06 * math.sin(a), z)
        return [g.set(on=on) for g in shell(f, n, m, .09, 0, col='dark')] + [ember([f(u, 1) for u in np.linspace(0, 1, n)], on)]
    F.add(pair(hem(.36, 1.62, -.66, -3.25, 'robeL', seed=4)), hem(1.50, 2 * math.pi - 1.50, -.62, -3.55, 'robeB', n=37, seed=9, fold=5.0))
    def bell(fr, z0, z1, r0, r1, seed, n=30):                               # a sleeve that falls open, longest underneath
        rg = np.random.default_rng(seed); J = np.interp(np.linspace(0, 1, n + 1)[:-1], np.linspace(0, 1, 8), np.append(rg.random(7), 0)); dn = F.fo((0, 0, 0))[0]; d = lambda a: fr((math.cos(a), math.sin(a), 0))[0] - dn
        def f(u, v): a = u * 2 * math.pi; w = d(a); low = max(0, -w[2]); i = int(round(u * n)) % n; r = r0 + (r1 - r0) * v ** 1.6; z = z0 + (z1 - z0) * v * (1 - .16 * J[i]); return fr((r * math.cos(a), r * math.sin(a), z))[0] - Z * low * .85 * v ** 1.8
        return [g.set(on='armL') for g in shell(f, n, 8, .08, 0, col='dark', closed=True)] + [ember([f(u, 1) for u in np.linspace(0, 1, n + 1)], 'foL')]
    for s in (0, 1): g = [loft([F.sh + A(-.05, -.55, .15), F.sh + A(0, 0, .04), F.up((0, 0, .8))[0], F.up((0, 0, 1.7))[0], F.el], [.52, .60, .52, .48, .50], 16, 24, col='dark', on='armL')] + bell(F.fo, -.25, 1.55, .50, .72, 20 + s); F.add(g if s == 0 else [q.flip() for q in g])
    def cape(u, v): a = .16 + (2 * math.pi - .32) * u; r = .74 + (.92 + .30 * abs(math.sin(a)) ** 2) * v ** .85; z = 1.74 - .30 * v - 1.02 * v * v - .10 * math.cos(a * 8) * v; return A(-.05 + r * .88 * math.cos(a), r * 1.02 * math.sin(a), z)
    F.add(shell(cape, 45, 8, .09, 0, col='dark'), ember([cape(u, 1) for u in np.linspace(0, 1, 46)], 'body', .035))
    def collar(u, v): a = .42 + (2 * math.pi - .84) * u; f_ = math.cos(a); pk = math.exp(-((abs(u - .5) - .43) / .07) ** 2); r = .74 + .20 * v + .58 * v * v; return A(-.04 + r * .95 * f_, r * 1.02 * math.sin(a), 1.60 + (1.02 + .22 * pk - .18 * max(0, f_)) * v)
    F.add(shell(collar, 33, 7, .10, .045, 'main', 'dark', 'neck'))
    F.add(lathe([(.04, .17), (.16, .16), (.24, .10), (.33, .07), (.36, .0), (.33, -.06), (.05, -.08)], (.78, 0, 1.44), (1, 0, .30), 22, col='acc'), lathe([(.03, .21), (.12, .19), (.15, .14)], (.78, 0, 1.44), (1, 0, .30), 6, col='glow'))
    # ---- the rope, and what hangs on it
    a_ = np.linspace(0, 2 * math.pi, 49)[:-1]; wr = lambda a, dz=0, k=.10: A(O(-.7) + (R(-.7) + k) * .94 * math.cos(a), (R(-.7) + k) * 1.06 * math.sin(a), -.70 + dz)
    F.add(rope([wr(a, -.04 * math.cos(a)) for a in a_], .11, 9, 'acc', closed=True), rope([wr(a, -.20 - .04 * math.sin(a * 2), .12) for a in a_], .10, 9, 'acc', closed=True))
    kn = wr(0, -.12, .20); F.add(ball(kn, (.16, .20, .18), None, 'acc', n=12)); [F.add(rope([kn, kn + A(.10, s * .10, -.30), kn + A(.06, s * .16, -.72), kn + A(.02, s * .20, -l)], .085, 3, 'acc', n=20), lathe([(.03, .10), (.10, .05), (.09, -.05), (.15, -.34), (.04, -.36)], kn + A(.02, s * .20, -l), Z, 9, col='acc')) for s, l in ((1, 1.02), (-1, .84))]
    fk = wr(.86, -.86, .30); F.add(rope([wr(.86, -.15, .14), wr(.86, -.35, .24), fk + A(0, 0, .34)], .06, 2, 'acc', 'flask', n=14), [g.set(on='flask') for g in [lathe([(.04, -.36), (.22, -.33), (.35, -.16), (.38, .02), (.31, .20), (.14, .33), (.13, .46), (.19, .49), (.18, .53), (.05, .54)], fk + A(0, 0, -.10), Z, 20, col='main'), lathe([(.10, .0), (.13, .02), (.12, .17), (.09, .18)], fk + A(0, 0, .42), Z, 10, col='steel')]], [ball(fk + A(.24 * math.cos(a), .24 * math.sin(a), z), .12, None, 'glow', 'flask', 10) for a, z in ((.2, -.18), (1.3, -.02), (2.6, -.2), (-.9, -.06), (.6, .08))])
    for i, (a, tz) in enumerate(((-.72, .10), (-.98, .22), (-1.26, .04))): c0 = wr(a, -.12, .20); ax = unit(A(.10, .16 * (i - 1), 1)); F.add(lathe([(.06, -.44), (.15, -.44), (.15, .44 + tz), (.12, .44 + tz), (.12, .36 + tz), (.05, .36 + tz), (.05, .45 + tz), (.02, .45 + tz)], c0, ax, 12, col='steel'), lathe([(.155, -.05), (.175, -.04), (.175, .04), (.155, .05)], c0 + ax * .05, ax, 12, col='main'))
    # ---- the staff: a root, thick and knotted, that closed round an ember
    k = F.sword_ = lambda P: at + (F.hand((np.atleast_2d(np.asarray(P, float))) @ rot(0, -29, 0).T) - F.ha) * A(1, -1, 1); w = lambda z: A(.07 * math.sin(z * 2.3), .06 * math.cos(z * 1.7), 0)
    st = [A(0, 0, z) + w(z) * step(.3, 1, abs(z)) for z in np.linspace(-4.3, 3.0, 20)]; stick = [loft(k(st), [.085 + .06 * (i / 19) + .024 * math.sin(i * 2.4) for i in range(20)], 9, 60, col='acc', on='sword')]
    cr = [(0, 0, 2.7), (-.10, .0, 3.2), (-.52, .05, 3.6), (-.62, .05, 4.2), (-.20, 0, 4.72), (.42, -.03, 4.66), (.76, -.02, 4.18), (.58, 0, 3.66), (.22, .02, 3.62)]; stick.append(loft(k(cr), [.16, .19, .22, .22, .21, .19, .15, .11, .05], 9, 46, col='acc', on='sword'))
    for z, a, l in ((1.7, 1.2, .26), (2.5, 4.0, .30), (-1.6, 2.6, .2), (3.65, 3.1, .34)): p = A(0, 0, z) + w(z) + (A(-.60, 0, 0) if z > 3.5 else 0); stick.append(horn(k([p, p + A(math.cos(a) * l * .7, math.sin(a) * l * .7, l * .5), p + A(math.cos(a) * l, math.sin(a) * l, l * 1.2)]), .085, 7, 6, col='acc', on='sword'))
    grain = lambda P: -.02 * np.sin(np.arctan2(*((P - at) @ rot(0, -29, 0))[:, [1, 0]].T) * 4 + P[:, 2] * 3) ; F.flesh(stick, vox=.042, smooth=2, tris=2600, marks=[grain], paint=lambda P, N: [('dark', np.full(len(P), .66))], long=1.2)
    F.add(loft(k([(.06, 0, 3.82), (.08, 0, 4.05), (.03, 0, 4.30), (.10, 0, 4.62)]), [(.10, .10), (.20, .20), (.13, .13), (.01, .01)], 12, 14, col='glow', on='sword'))
    return F
