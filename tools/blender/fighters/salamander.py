"""Cinderling: a fire salamander, small-waisted and quick, with the fire of the old stories in it.
From life: smooth wet skin, a rounded snout, big dark bulging eyes, a swollen pored gland behind each eye, bold blotches in two rows from the glands down
either side of the spine, grooves between the ribs along the flank, slim limbs, four round-tipped fingers, a round tapering tail.
From the bestiaries: it is born in flame, so tongues of it rise from the glands and the spine and the tail ends in one.
Over that, one garment: a sorcerer's black robe, open down the front, pinned at the throat and tied with a rope, burnt along every hem and through at the back where his spine is alight."""
from kit import *
from hands import *
from parts import rope

def build():
    F = Fighter('salamander', dict(feet=2.15, aside=5.8, wide=1.05, whirl=.5, u=2.5, f=2.6, sh=[-.1, 1.42, .85], rest=[1.8, 3.2, -2.1], head=[.35, 2.0], r0=.52, r1=.42, r2=.46, tor=dict(w=1.4, d=1.05, h=2.7),
        chain=dict(kind='brand', at=[-.45, 0, -2.15], dir=[-1, 0, -.35], up=[0, 0, 1], len=9, n=16), motes='fire',
        hang=[dict(name='jaw', on='head', at=[.2, 0, 1.92], jaw=.5), dict(name='legL', on='chest', at=[-.2, .55, -2.15], x=.06, y=.09, drag=.5, rate=2.7),
              dict(name='robeL', on='chest', at=[.35, .62, -.7], x=.05, y=.07, drag=.42, rate=2.1), dict(name='tailsL', on='chest', at=[-.6, .5, -.7], y=.07, x=.05, drag=.5, rate=1.8, ph=.8), dict(name='flask', on='chest', at=[.62, .92, -.62], x=.10, y=.12, drag=.6, rate=2.6)],
        gear=dict(head=dict(t=[-.4, 1.0, .2], b=[.95, .85], c=1.15, r=1.0), sh=.85)))
    hd = lambda *P: F.headf(P); one = lambda f, *p: f(p)[0]; T = []
    def flame(P, r, on, flat=.55, up=(0, 1, 0), hot=0, m=26):
        """A tongue of fire rooted in the skin: S-curved, thickest a third of the way up, drawn out to a point. hot: how far down the glow comes."""
        C = spline(P, m); t = np.linspace(0, 1, m); w = r * np.minimum(1, .75 + .9 * t) * (1 - t ** 1.7) ** .85 + .035; T.append(np.column_stack([C, t + hot, w])); return loft(C, np.column_stack([np.maximum(w * flat, .06), w]), 12, m, up, cap=.3, on=on)
    # trunk: ribs like a runner's, a narrow waist, small hips
    body = [loft([(-.15, 0, 1.55), (-.15, 0, .95), (.0, 0, .2), (.08, 0, -.7), (.0, 0, -1.45), (-.15, 0, -2.1), (-.3, 0, -2.7)], [(.5, .6), (.8, 1.12), (.95, 1.2), (.72, .84), (.62, .7), (.68, .82), (.3, .4)], 24, up=(1, 0, 0))]
    body += pair([ball((.5, .5, .55), (.42, .6, .42), rot(0, 20, 14)), loft([(-.2, .35, 1.7), (-.28, .9, 1.35), (-.12, 1.4, .95)], [.38, .46, .42]),
                  loft([(-.5, .72, .95), (-.55, .85, .1), (-.3, .5, -1.0)], [(.36, .48), (.34, .42), (.2, .25)]), loft([(.6, .28, -.1), (.66, .26, -.75), (.5, .22, -1.6)], [.26, .25, .2])])
    neck = [loft([(-.25, 0, 1.1), (-.25, 0, 1.75), (.1, 0, 2.15)], [(.6, .75), (.52, .68), (.5, .7)], 20, up=(1, 0, 0), on='neck')]
    # head: a round blunt snout, cheeks, and the glands swelling behind the eyes
    skull = [loft(hd((-.55, 0, .3), (0, 0, .38), (.7, 0, .34), (1.35, 0, .22), (1.72, 0, .12)), [(.45, .7), (.56, .92), (.48, .86), (.36, .66), (.25, .46)], 24, on='head')]
    skull += pair([loft(hd((.3, .62, .72), (.72, .72, .86), (1.12, .6, .66)), [.2, .24, .14], on='head'), ball(one(hd, 1.78, .2, .26), (.1, .09, .07), on='head')])
    gland = pair([loft(hd((.18, .82, .5), (-.3, .95, .5), (-.8, .82, .42)), [(.2, .22), (.32, .3), (.2, .2)], 16, on='head', col='acc')])
    jaw = [loft(hd((-.25, 0, -.2), (.45, 0, -.24), (1.15, 0, -.19), (1.66, 0, -.1)), [(.22, .7), (.24, .84), (.2, .66), (.14, .4)], 22, on='jaw')]
    # arms
    arm = [loft([F.sh + A(-.05, -.3, .1), F.sh, one(F.up, 0, 0, .7), one(F.up, 0, 0, 1.6), F.el], [.5, .56, .46, .34, .33], on='armL'), loft([F.sh + A(-.05, .02, .22), one(F.up, .02, -.12, .45), one(F.up, .0, -.05, 1.05)], [.4, .44, .2], on='armL'), loft(F.fo([(.12, 0, -.05), (.16, 0, .55), (.05, 0, 1.4)]), [.28, .34, .18], on='armL'), loft(F.up([(-.15, 0, .45), (-.2, 0, 1.1), (-.1, 0, 1.9)]), [.28, .33, .2], on='armL'), loft(F.up([(.15, 0, .7), (.18, 0, 1.3), (.1, 0, 2.1)]), [.24, .28, .2], on='armL'),
           loft([F.el, one(F.fo, 0, 0, .6), one(F.fo, 0, 0, 1.5), F.ha], [.34, .42, .31, .23], on='armL')]
    arm += open_hand(F, 1.12, 4, w=.42, L=1.02, r=.128, wrist=(.205, .21), spread=16, pitch=(16, -18, -40), thumb=False, pad=True)[0]
    leg = [loft([(-.3, .45, -2.0), (.2, .95, -2.35), (.6, 1.25, -2.75)], [.5, .42, .28], on='legL'), loft([(.6, 1.25, -2.75), (.2, 1.3, -3.2), (-.05, 1.25, -3.6)], [.28, .25, .17], on='legL'), loft([(-.1, 1.24, -3.6), (.35, 1.32, -3.78)], [(.13, .2), (.12, .28)], on='legL')]
    for i in range(5): a = (i - 2) * .3; leg.append(loft([(.3, 1.32 + a * .5, -3.76), (.75 - abs(a) * .2, 1.33 + a * 1.1, -3.84)], [.09, .12], 10, on='legL', cap=.9))
    tl = [loft(F.tail([(.05, 0, -.7), (0, 0, .5), (0, 0, 2.2), (0, 0, 4.5), (0, 0, 6.6), (0, 0, 8.3), (0, 0, 9.2)]), [.72, .72, .6, .48, .36, .27, .16], 20, 44, on='tail')]
    # fire: from the glands, down the spine, and at the end of the tail
    fl = pair([flame(hd((-.35, .9, .55), (-1.0, 1.25, .75), (-1.5, 1.2, 1.35), (-2.2, 1.45, 1.75)), .36, 'head', up=(0, .4, 1)), flame(hd((-.45, .85, .35), (-1.05, 1.3, .3), (-1.55, 1.4, .65), (-2.05, 1.75, .75)), .27, 'head', up=(0, .4, 1)), flame(hd((.0, .75, .75), (-.5, .85, 1.2), (-.85, .75, 1.65), (-1.35, .9, 2.0)), .24, 'head', up=(0, 1, .3))])
    fl += [flame(hd((-.1, 0, .7), (-.6, 0, 1.15), (-1.1, 0, 1.4), (-1.6, 0, 2.1)), .3, 'head'), flame([(-.55, 0, 1.75), (-1.05, 0, 2.1), (-1.45, 0, 2.2), (-1.9, 0, 2.8)], .3, 'neck')]
    for z, L, r in ((1.0, 1.25, .34), (.25, .8, .24), (-.45, 1.0, .28), (-1.2, .65, .2)): fl.append(flame([(-.55, 0, z - .1), (-.8 - L * .3, 0, z + L * .25), (-.85 - L * .55, 0, z + L * .45), (-.9 - L * .9, 0, z + L * 1.05)], r, 'body'))
    for z, L, r in ((2.9, 1.05, .28), (3.9, .7, .2), (5.0, .95, .25), (6.1, .7, .2)): k = np.interp(z, [0, 9], [.6, .2]); fl.append(flame(F.tail([(k - .15, 0, z - .1), (k + L * .3, 0, z + L * .3), (k + L * .45, 0, z + L * .6), (k + L * .95, 0, z + L)]), r, 'tail'))
    tip = [((0, 0, 7.2), (.12, .06, 8.5), (-.3, -.1, 9.6), (.3, .1, 11.1), .62), ((.1, .05, 7.3), (.5, .2, 8.3), (.42, .2, 9.0), (.95, .35, 9.9), .32), ((-.1, -.05, 7.2), (-.5, -.2, 8.1), (-.55, -.24, 8.7), (-1.05, -.4, 9.4), .3), ((0, .1, 7.0), (.0, .5, 7.8), (-.1, .5, 8.4), (.1, .9, 9.2), .27), ((0, -.1, 6.8), (.1, -.5, 7.6), (.05, -.48, 8.2), (.25, -.85, 8.8), .25)]
    fl += [flame(F.tail(q[:4]), q[4], 'tail', flat=.75, hot=.04) for q in tip]
    X = np.vstack(T); X = np.vstack([X, X * A(1, -1, 1, 1, 1)])
    def paint(P, N):
        z, x, y = P[:, 2], P[:, 0], np.abs(P[:, 1]); q = (P - F.c0) @ F.cd; side = (P - F.c0) @ F.cx; H = P - F.hd
        D = np.concatenate([np.stack([(d := np.sqrt(((P[i:i + 1500, None] - X[None, :, :3]) ** 2).sum(2))).min(1), X[(j := d.argmin(1)), 3], X[j, 4]], 1) for i in range(0, len(P), 1500)]); fire = step(.6, .4, D[:, 0])
        onhead = z > 2.05; back = np.where(onhead, step(.56, .78, H[:, 2]) * step(1.4, 1.15, H[:, 0]), step(-.07, -.27, x + .25 * np.cos(z * 2.2)) * step(1.05, .8, np.where(z > -1.8, y / 1.35, 0))); back = np.where(q > .8, step(-.15, .05, side + .1 * np.sin(q * 2)), back)
        arm = (P - F.el * A(1, 1, 1)); w = np.maximum((P * [1, 1, 1] - F.el) @ F.dF, (P * [1, -1, 1] - F.el) @ F.dF); near_arm = np.minimum(np.linalg.norm(P - F.el - np.clip((P - F.el) @ F.dF, 0, 4)[:, None] * F.dF, axis=1), np.linalg.norm(P * [1, -1, 1] - F.el - np.clip((P * [1, -1, 1] - F.el) @ F.dF, 0, 4)[:, None] * F.dF, axis=1)); glove = step(.68, .92, w + .1 * np.sin(x * 9)) * (near_arm < 1.4) * (y > 1.7)
        S = 0
        for c, r in SP: S = np.maximum(S, step(1.25, .75, np.linalg.norm((P * A(1, np.sign(1), 1) - c) / r, axis=1))); S = np.maximum(S, step(1.25, .75, np.linalg.norm((P * A(1, -1, 1) - c) / r, axis=1)))
        belly = step(-.1, .1, np.interp(z, [-2.6, -1.4, .3, 1.5, 2.2], [.3, .42, .78, .52, .5]) + .06 * np.sin(z * 7) - y) * step(0, .35, N[:, 0]) * (x > 0) * (z < 2) * ((x < 1.15) | (z < 1.5))
        roof = step(-.35, -.75, N[:, 2]) * step(.0, .3, H[:, 0]) * step(-.3, -.2, H[:, 2]) * step(.86, .70, np.hypot(H[:, 0] / 2.0, y)); t = D[:, 1] - .20 * np.clip(D[:, 0] / D[:, 2] - .75, -.6, .6); return [('dark', back), ('dark', glove), ('acc', S * np.maximum(back, glove)), ('acc', belly), ('dark', roof), ('main', fire * step(-.02, .16, t)), ('acc', fire * step(.22, .42, t)), ('glow', fire * step(.66, .80, t))]
    SP = [(A(-.75, .55, z), A(.7, .26 + .08 * (i % 2), .36 - .1 * (i % 2))) for i, z in enumerate((1.15, .3, -.45, -1.2, -1.9))] + [(F.tail((np.interp(z, [0, 9], [.6, .2]), np.interp(z, [0, 9], [.4, .12]), z))[0], A(.45, .28, .45) * k) for z, k in ((1.2, .8), (2.4, 1), (3.6, .8), (4.7, .9), (5.8, .7))] + [(F.fo((-.35, -.1, 1.3))[0], A(.3, .3, .3)), (F.fo((-.1, .35, 1.9))[0], A(.22, .22, .22)), (F.hand((.4, .1, .3))[0], A(.26, .2, .2))]
    ribs = [both(crease([(-.55, 1.12 - .06 * i, .55 - i * .36), (.05, 1.2 - .09 * i, .32 - i * .38), (.5, .95 - .08 * i, .0 - i * .36)], .075, .13)) for i in range(5)]
    F.flesh(body + neck + skull + gland + pair(arm + leg) + tl + fl, vox=.065, smooth=3, tris=26000, paint=paint, marks=ribs)
    F.flesh(jaw, vox=.05, smooth=4, tris=1500, paint=lambda P, N: [('acc', step(.08, -.08, P[:, 2] - 1.80 - .05 * P[:, 0])), ('dark', step(.5, .85, N[:, 2]))])
    e = one(hd, .9, .74, .62); f = unit(A(.70, .66, .06)); k = unit(np.cross(A(0, 0, 1), f)); h = np.cross(f, k); L = lambda a, r=.375: e + r * (f * math.cos(a) + h * math.sin(a))
    eye = [ball(e, .33, None, 'dark', 'head', 18), lathe([(.02, .30), (.20, .275), (.21, .30), (.10, .345), (.02, .35)], e, f, 18, col='glow', on='head'), ball(e + f * .345, (.045, .045, .14), None, 'dark', 'head', 10)]
    # a heavy lid, low towards the nose: a temper
    def lid(u, v): a = (u - .5) * 2.9; p = f * math.cos(a) + k * math.sin(a); t = math.radians(24 + 13 * a) + v * math.radians(105 - 13 * a); return e + .385 * (p * math.cos(t) + h * math.sin(t))
    F.add(pair(eye + shell(lid, 18, 9, .09, col='main', on='head')))
    # ---- the robe: open down the front, tied once, burnt along every edge
    X, Z = A(1, 0, 0), A(0, 0, 1); R = lambda z: np.interp(z, [-3.0, -2.4, -1.6, -1.1, -.7, 0, .7, 1.2, 1.6], [1.66, 1.50, 1.18, 1.03, 1.0, 1.29, 1.36, 1.22, .92]); O = lambda z: np.interp(z, [-3, -.7, 0, 1.2], [.06, .02, -.02, -.10])
    wide = lambda z: np.interp(z, [-3, -1.6, -.7, .2, 1.0, 1.6], [.95, .66, .46, .56, .22, .03])      # half the angle it stands open in front
    def ember(q, on, r=.045): return loft(q, [r * (.7 + .6 * abs(math.sin(i * 1.9))) for i in range(len(q))], 5, len(q), cap=.3, col='glow', on=on)
    def upper(u, v): z = -.78 + 2.38 * v; g = wide(z); a = g + (2 * math.pi - 2 * g) * u; r = R(z) + .05 * math.cos(a * 7 + z * 2) * step(.3, -.6, z); return A(O(z) + r * .92 * math.cos(a), r * 1.06 * math.sin(a), z)
    F.add(shell(upper, 44, 11, .10, 0, col='dark'))
    def hem(a0, a1, top, bot, on, n=27, torn=.55, seed=1, fold=3.0, m=9):
        rg = np.random.default_rng(seed); J = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, 10), rg.random(10)); J = J * .75 + .25 * rg.random(n)
        def f(u, v): a = a0 + (a1 - a0) * u; i = min(n - 1, int(round(u * (n - 1)))); z = top + (bot + torn * J[i] - top) * v; r = R(z) + .04 + (.02 + .15 * v) * math.cos((u * fold + .15) * 2 * math.pi); return A(O(z) + r * .94 * math.cos(a) - .10 * v * v, r * 1.06 * math.sin(a), z)
        return [g.set(on=on) for g in shell(f, n, m, .09, 0, col='dark')] + [ember([f(u, 1) for u in np.linspace(0, 1, n)], on)]
    F.add(pair(hem(.40, 1.66, -.66, -2.75, 'robeL', seed=4)), pair(hem(1.54, 2.74, -.62, -3.0, 'tailsL', n=21, seed=9, fold=2.0)))      # the back is split for his tail
    def bell(fr, z0, z1, r0, r1, seed, n=30):                               # a sleeve that falls open, longest underneath
        rg = np.random.default_rng(seed); J = np.interp(np.linspace(0, 1, n + 1)[:-1], np.linspace(0, 1, 8), np.append(rg.random(7), 0)); dn = fr((0, 0, 0))[0]; d = lambda a: fr((math.cos(a), math.sin(a), 0))[0] - dn
        def f(u, v): a = u * 2 * math.pi; w = d(a); low = max(0, -w[2]); i = int(round(u * n)) % n; r = r0 + (r1 - r0) * v ** 1.6; z = z0 + (z1 - z0) * v * (1 - .16 * J[i]); return fr((r * math.cos(a), r * math.sin(a), z))[0] - Z * low * .75 * v ** 1.8
        return [g.set(on='armL') for g in shell(f, n, 8, .08, 0, col='dark', closed=True)] + [ember([f(u, 1) for u in np.linspace(0, 1, n + 1)], 'foL')]
    for s in (0, 1): g = [loft([F.sh + A(-.05, -.55, .15), F.sh + A(0, 0, .04), one(F.up, 0, 0, .8), one(F.up, 0, 0, 1.8), F.el], [.60, .68, .60, .55, .58], 16, 24, col='dark', on='armL')] + bell(F.fo, -.28, 1.25, .58, .84, 20 + s); F.add(g if s == 0 else [q.flip() for q in g])
    def cape(u, v): a = .20 + (2 * math.pi - .40) * u; r = .86 + (.86 + .34 * abs(math.sin(a)) ** 2) * v ** .85; z = 1.80 - .24 * v - 1.00 * v * v - .10 * math.cos(a * 8) * v; return A(-.08 + r * .88 * math.cos(a), r * 1.04 * math.sin(a), z)
    F.add(shell(cape, 45, 8, .09, 0, col='dark'), ember([cape(u, 1) for u in np.linspace(0, 1, 46)], 'body', .035))
    def collar(u, v): a = .62 + (2 * math.pi - 1.24) * u; f_ = math.cos(a); pk = math.exp(-((abs(u - .5) - .43) / .07) ** 2); r = .84 + .22 * v + .52 * v * v; return A(-.12 + r * .95 * f_, r * 1.06 * math.sin(a), 1.62 + (.62 + .20 * pk - .22 * max(0, f_)) * v)
    F.add(shell(collar, 33, 7, .10, .045, 'main', 'dark', 'neck'))
    pin = A(.86, 0, 1.30); F.add(lathe([(.04, .17), (.16, .16), (.24, .10), (.33, .07), (.36, .0), (.33, -.06), (.05, -.08)], pin, (1, 0, .30), 22, col='acc'), lathe([(.03, .21), (.12, .19), (.15, .14)], pin, (1, 0, .30), 6, col='glow'))
    # ---- the rope, and what hangs on it
    a_ = np.linspace(0, 2 * math.pi, 49)[:-1]; wr = lambda a, dz=0, k=.10: A(O(-.7) + (R(-.7) + k) * .94 * math.cos(a), (R(-.7) + k) * 1.06 * math.sin(a), -.70 + dz)
    F.add(rope([wr(a, -.04 * math.cos(a)) for a in a_], .11, 9, 'acc', closed=True), rope([wr(a, -.20 - .04 * math.sin(a * 2), .12) for a in a_], .10, 9, 'acc', closed=True))
    kn = wr(0, -.12, .20); F.add(ball(kn, (.16, .20, .18), None, 'acc', n=12)); [F.add(rope([kn, kn + A(.10, s * .10, -.30), kn + A(.06, s * .16, -.62), kn + A(.02, s * .20, -l)], .085, 3, 'acc', n=20), lathe([(.03, .10), (.10, .05), (.09, -.05), (.15, -.34), (.04, -.36)], kn + A(.02, s * .20, -l), Z, 9, col='acc')) for s, l in ((1, .92), (-1, .76))]
    fk = wr(.95, -.80, .34); F.add(rope([wr(.95, -.15, .14), wr(.95, -.35, .26), fk + A(0, 0, .34)], .06, 2, 'acc', 'flask', n=14), [g.set(on='flask') for g in [lathe([(.04, -.36), (.22, -.33), (.35, -.16), (.38, .02), (.31, .20), (.14, .33), (.13, .46), (.19, .49), (.18, .53), (.05, .54)], fk + A(0, 0, -.10), Z, 20, col='main'), lathe([(.10, .0), (.13, .02), (.12, .17), (.09, .18)], fk + A(0, 0, .42), Z, 10, col='steel')]], [ball(fk + A(.24 * math.cos(a), .24 * math.sin(a), z), .12, None, 'glow', 'flask', 10) for a, z in ((.2, -.18), (1.3, -.02), (2.6, -.2), (-.9, -.06), (.6, .08))])
    for i, (a, tz) in enumerate(((-.80, .10), (-1.06, .22), (-1.34, .04))): c0 = wr(a, -.12, .20); ax = unit(A(.10, .16 * (i - 1), 1)); F.add(lathe([(.06, -.44), (.15, -.44), (.15, .44 + tz), (.12, .44 + tz), (.12, .36 + tz), (.05, .36 + tz), (.05, .45 + tz), (.02, .45 + tz)], c0, ax, 12, col='steel'), lathe([(.155, -.05), (.175, -.04), (.175, .04), (.155, .05)], c0 + ax * .05, ax, 12, col='main'))
    return F
