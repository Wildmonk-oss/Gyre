"""Palisade: a walking gate. A tall knight in broad, flat-sided plate with a door of a shield on his left arm.
What holds it together: the shoulder plates hang from straps under the raised gold guards that keep a blade off the neck; the breast is two plates, the lower lapping
the upper; the skirt is lames strung on leather, a pointed one in front and a stack over each hip; every joint shows the padded coat or the mail under it.
Take the plate off and he is a big man in a quilted coat, a mail hood and tall boots."""
from kit import *
from hands import *
from parts import band, pin, rope

sg = lambda x, k: math.copysign(abs(x) ** k, x)
def build():
    F = Fighter('knight', dict(feet=.21, aside=-8.2, wide=1.14, whirl=.6, panel=1.26, stoop=.5, u=2.45, f=2.5, sh=[-.05, 2.12, 1.15], rest=[1.5, 3.55, -2.3], head=[.10, 2.62], r0=.78, r1=.60, r2=.55, tor=dict(w=2.0, d=1.45, h=3),
        hang=[dict(name='plume', on='head', at=[-.45, 0, 4.25], y=.06, z=.09, drag=.34, rate=2.3), dict(name='tassF', on='chest', at=[1.15, 0, -2.0], y=.04, drag=.18, rate=1.9), dict(name='tassL', on='chest', at=[.1, 1.35, -2.0], x=.03, y=.04, drag=.14, rate=1.7), dict(name='legL', on='chest', at=[0, .8, -2.3], x=.02, y=.04, drag=.22, rate=1.9)],
        gear=dict(head=dict(t=[-.10, .86, .55], b=[.90, .75], c=1.45, r=.95), sh=1.45)))
    X, Y, Z = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1); K = 1.12; hd = lambda *p: F.hd + A(*p) * K; up, fo = F.up, F.fo
    trim = lambda gs, w=.028: crisp(gs, w, 1)
    def edge(fn, v=1, n=17, r=.075, closed=False, col='acc', on='body'):    # a square gold border along one end of a plate
        q = [fn(u, v) for u in np.linspace(0, 1, n + closed)[:n]]; return ring(q, r, col, on, 5) if closed else loft(q, [r] * n, 5, n, cap=.2, col=col, on=on)

    def dull(k, *gs):                                                      # dark cloth, leather and mail: neither shiny nor in his colours
        n = len(F.out); F.add(*gs)
        for q in F.out[n:]: q['u'][:] = k
    def leather(gs):
        for g in gs: g.col, g.iron = ('steel', False) if g.col == 'dark' else (g.col, g.iron)
        return gs
    # ---- the man: a quilted coat to the hips, mail at the neck and under the arms, breeches, boots
    W = lambda z: np.interp(z, [-2.6, -1.9, -1.1, -.2, .6, 1.3, 1.9], [1.30, 1.16, 1.18, 1.46, 1.66, 1.52, .95]); D = lambda z: np.interp(z, [-2.6, -1.9, -1.1, -.2, .6, 1.3, 1.9], [1.02, .92, .94, 1.12, 1.24, 1.10, .74])
    zz = [1.95, 1.3, .6, -.2, -1.1, -1.9, -2.6]; coat = [loft([(-.05, 0, z) for z in zz], [(D(z), W(z)) for z in zz], 26, up=X, col='dark')]
    coat += pair([loft([(-.1, 1.0, 1.35), F.sh, up((0, 0, .9))[0], up((0, 0, 1.7))[0], F.el], [.74, .80, .68, .60, .55], 18, col='dark', on='armL'), loft([F.el, fo((0, 0, .7))[0], fo((0, 0, 1.6))[0], F.ha], [.56, .60, .50, .38], 18, col='dark', on='armL')])
    quilt = lambda P: -.045 * np.exp(-(((np.arctan2(P[:, 1], P[:, 0]) * 11 / math.pi) % 1 - .5) / .13) ** 2) * (np.abs(P[:, 1]) < 1.7) * step(1.8, 1.4, P[:, 2]) - .05 * np.exp(-(((P[:, 2] * 1.15) % 1 - .5) / .10) ** 2) * (np.abs(P[:, 1]) < 1.7)
    def puff(P): Q = P * A(1, 0, 1) + np.outer(np.abs(P[:, 1]), A(0, 1, 0)); t = (Q - F.sh) @ F.dU; k = (Q - F.el) @ F.dF; return -.05 * ((Q[:, 1] > 1.9) & (t > .3)) * np.exp(-((((np.where(k > .1, k, t - 2.45)) * 1.9) % 1 - .5) / .13) ** 2)
    F.flesh(coat, vox=.075, smooth=5, tris=4200, marks=[quilt, puff], soft=.25, paint=lambda P, N: [('steel', step(-.75, -.35, (P * A(1, 0, 1) + np.outer(np.abs(P[:, 1]), A(0, 1, 0)) - F.sh) @ F.dU))]); F.out[-1]['u'][:] = .025
    F.add(shell(lambda u, v: (lambda a: A((1.02 + .24 * v) * math.cos(a) - .05, (1.30 + .22 * v) * math.sin(a), -2.35 - .95 * v - .05 * math.cos(a * 9) * v))(u * 2 * math.pi), 37, 4, .10, .05, 'acc', 'dark', 'body', closed=True))        # the skirt of the coat
    mail = [loft([(-.08, 0, 1.55), (-.02, 0, 2.05), (.08, 0, 2.55), hd(0, 0, .30)], [(.92, 1.12), (.74, .84), (.66, .70), (.70, .72)], 22, up=X, col='steel', on='neck')]
    F.flesh(mail, vox=.07, smooth=4, tris=1000); F.out[-1]['u'][:] = .04    # dark and dull: rings too small to draw
    hip, kn, an = A(.0, .86, -2.35), A(.30, 1.14, -4.35), A(-.02, 1.30, -6.10)
    leg = [loft([hip + A(0, 0, .3), hip, (hip + kn) / 2, kn], [(.80, .72), (.84, .74), (.74, .66), .54], 20, up=X, col='steel', on='legL'), loft([kn, kn * .6 + an * .4 + A(-.08, 0, 0), an], [.54, .56, .42], 18, col='steel', on='legL')]
    for g in (leg, [q.flip() for q in leg]): F.flesh(g, vox=.07, smooth=4, tris=900, soft=.2); F.out[-1]['u'][:] = .025
    ft = lambda x, y, z: an + A(x, y, z)
    boot = [loft([ft(-.42, 0, -.42), ft(.0, .02, -.36), ft(.55, .05, -.42), ft(1.12, .08, -.56)], [(.36, .40), (.44, .46), (.36, .50), (.20, .40)], 18, 14, up=Z, cap=.5, col='steel', on='legL'), loft([kn * .45 + an * .55, an + A(0, 0, .3), an + A(0, 0, -.3)], [(.54, .54), (.50, .50), (.48, .46)], 18, col='steel', on='legL')]
    with F.part('bare:legs'):
        for g in (boot, [q.flip() for q in boot]): F.flesh(g, vox=.06, smooth=4, tris=900); F.out[-1]['u'][:] = .05
        F.add(pair([lathe([(.56, -.14), (.66, -.12), (.70, .0), (.64, .12), (.54, .13)], kn * .45 + an * .55, an - kn, 20, col='dark', on='legL')]))
    hand, cuts = fist(F, 1.42, on='handL', wrist=(.30, .32), col='steel')
    with F.part('bare:arms'):
        for g in (hand, [q.flip() for q in hand]): F.flesh(g, vox=.05, smooth=2, tris=1700, marks=cuts); F.out[-1]['u'][:] = .06          # leather gloves
        F.add(pair([lathe([(.46, -.16), (.56, -.14), (.60, .0), (.52, .14), (.42, .15)], fo((0, 0, 2.2))[0], F.dF, 18, col='steel', on='foL')]))
    # the head under the helm: a mail hood, a shadow, two eyes
    with F.part('bare:head'):
        F.flesh([loft([hd(-.12, 0, -.35), hd(-.06, 0, .15), hd(-.04, 0, .75), hd(-.10, 0, 1.18)], [(.62, .66), (.74, .72), (.74, .70), (.42, .42)], 22, up=X, col='steel', on='head')], vox=.06, smooth=4, tris=900); F.out[-1]['u'][:] = .04
        F.add(ball(hd(.42, 0, .42), (.36, .44, .50), None, 'steel', 'head', 18)); F.out[-1]['u'][:] = .012; F.out[-1]['k'][:] = .2
        a = np.linspace(0, 2 * math.pi, 23)[:-1]; F.add(ring([hd(.60 - .10 * abs(math.sin(t)), .50 * math.sin(t), .42 + .56 * math.cos(t)) for t in a], .085, 'acc', 'head', 7))
        F.add(pair(ball(hd(.74, .19, .50), (.07, .13, .055), rot(12, 0, 14), 'glow', 'head', 12)))

    # ---- the trunk in plate
    box = lambda a, z, k=0, n=.74: A((D(z) + .20 + k) * sg(math.cos(a), n) - .05, (W(z) + .14 + k) * sg(math.sin(a), n), z)
    def breast(u, v):                                                       # one broad plate, a flat facet each side of a low ridge
        t = u * 2 - 1; top = 1.62 - .38 * math.exp(-(t / .30) ** 2) - .55 * step(.66, 1, abs(t)); bot = -.42 - .30 * (1 - abs(t)) ** 1.2; z = bot + (top - bot) * v; p = box(t * 1.55, z, .10 * math.sin(math.pi * min(1, v * 1.1))); p[0] += .20 * (1 - min(1, abs(t) / .55)) * (1 - .35 * v); return p
    def spine(u, v): t = u * 2 - 1; z = -1.9 + (3.45 - .5 * step(.6, 1, abs(t))) * v; return box(math.pi + t * 1.56, z, .02)
    def belly(i):
        def f(u, v): t = u * 2 - 1; top = -.30 - .46 * i - .16 * (1 - abs(t)); z = top - .62 * v - (.22 * (1 - abs(t) / .42) if abs(t) < .42 else 0) * v; p = box(t * 1.50, z, .06 - .03 * i + .05 * v); p[0] += .14 * (1 - min(1, abs(t) / .45)); return p
        return f
    F.add(trim(shell(spine, 13, 8, .13, 0, col='main')), edge(spine, 1), [q for i in (2, 1, 0) for q in trim(shell(belly(i), 17, 4, .11, 0, col='main')) + ([edge(belly(i), 1, 17, .06)] if i != 1 else [])], trim(shell(breast, 21, 9, .15, 0, col='main')), edge(breast, 0, 21, .06))
    seam = lambda s: loft([box(s * 1.56, z, .05) for z in (1.0, .2, -.6, -1.4)], [(.09, .20)] * 4, 6, 10, up=(0, s, 0), sec='box', cap=.2, col='steel'); F.add(seam(1), seam(-1))       # hinge down each side
    F.add(pair([rivet(breast(.5 + s, .88) + X * .06, X, .075) for s in (.12, .24, .36)]))
    # gorget: a gold-bound collar that comes to a point on the breast
    def gor(u, v): a = u * 2 * math.pi; f = max(0, math.cos(a)); r = 1.42 - .42 * v; return A(r * .92 * math.cos(a) - .02, r * 1.02 * math.sin(a), 1.42 + .62 * v - .52 * f ** 3 * (1 - v))
    def gor2(u, v): a = u * 2 * math.pi; r = .98 + .05 * v; return A(r * .94 * math.cos(a) + .03, r * math.sin(a), 1.86 + .50 * v - .10 * max(0, math.cos(a)))
    F.add(trim(shell(gor, 26, 4, .13, 0, col='acc', closed=True)), trim(shell(gor2, 22, 3, .12, .055, 'acc', 'main', 'neck', closed=True)))
    F.add([rivet(gor(u, .42) + unit(gor(u, .42) - A(0, 0, .9)) * .07, unit(gor(u, .42) - A(0, 0, .9)), .07, 'main') for u in (-.17, -.10, -.035, .035, .10, .17)])
    # belt and skirt of lames
    belt = lambda u, v: (lambda a: box(a, -1.92, .10 + .02 * math.cos(v * 6)) * A(1, 1, 0) + A(0, 0, -2.12 + .40 * v))(u * 2 * math.pi); F.add(trim(shell(belt, 28, 3, .15, .05, 'acc', 'main', closed=True)))
    F.add([rivet(belt(u, .5) + unit(belt(u, .5) * A(1, 1, 0)) * .09, unit(belt(u, .5) * A(1, 1, 0)), .075) for u in np.linspace(.06, .94, 12)])
    def apron(i):                                                           # in front, narrowing to a point
        z0 = -2.02 - .43 * i; w = [.80, .78, .70, .58][i]
        def f(u, v): t = u * 2 - 1; pt = .42 * (1 - abs(t)) * v * (1 if i == 3 else .35); r = 1.34 + .07 * i + .10 * v; return A(r + .10 * (1 - abs(t)) - .22 * t * t, t * w * (1 - .10 * v), z0 - .56 * v - pt)
        return [g.set(on='tassF') for g in trim(shell(f, 9, 4, .12, 0, col='main')) + ([edge(f, 1, 9, .065)] if i in (0, 3) else [])] + [rivet(f(.5 + s, .5) + X * .06, X, .065, on='tassF') for s in (-.36, .36)]
    def tasset(i):                                                          # and a stack over each hip
        z0 = -2.00 - .50 * i
        def f(u, v): t = u * 2 - 1; a = 1.30 + t * (.66 - .03 * i); r = .26 + .13 * i + .13 * v; p = box(a, -1.92, r) * A(1, 1, 0); return p + A(0, 0, z0 - .62 * v - .10 * t * v)
        return [g.set(on='tassL') for g in trim(shell(f, 13, 4, .13, 0, col='main')) + ([edge(f, 1, 13, .075)] if i == 3 else [])] + [rivet(f(.5 + s, .55) + unit(f(.5 + s, .5) * A(1, 1, 0)) * .08, unit(f(.5 + s, .5) * A(1, 1, 0)), .07, on='tassL') for s in (-.38, .30)]
    F.add(*[apron(i) for i in (3, 2, 1, 0)], pair([g for i in (3, 2, 1, 0) for g in tasset(i)]))

    # ---- shoulders: a great flat-sided cap turning about the joint, two lames under it, and the guard
    def cap(k, e0, e1, wide, on, drop=0, nu=15, nv=7, n=4.2, a=(1.30, 1.42, 1.02), rim=()):
        def f(u, v):
            q = u * 2 - 1; p = math.radians(wide * q); e = math.radians(e0 + (e1 - e0) * v); d = A(math.sin(p), math.cos(p) * math.sin(e), math.cos(p) * math.cos(e)); r = 1 / (abs(d[0] / a[0]) ** n + abs(d[1] / a[1]) ** n + abs(d[2] / a[2]) ** n) ** (1 / n)
            return F.sh + A(0, .06, 0) + d * r * k - Z * drop * v * (.35 + .65 * step(-.2, 1, q))
        return [g.set(on=on) for g in trim(shell(f, nu, nv, .15, 0, col='main'), .035)] + [edge(f, v, nu, .10, on=on) for v in rim], f
    j1, j2, j3 = 'chest:.45+halfL:.55', 'halfL:1', 'halfL:.4+upL:.6'
    with F.part('shoulders'):
        g3, _ = cap(.80, 62, 112, 54, j3, .10, 11, 4); g2, _ = cap(.92, 48, 98, 60, j2, .14, 13, 4); g1, f1 = cap(1.10, -40, 82, 66, j1, .22, 17, 10, rim=(1,))
        def guard(u, v):                                                    # the wall between shoulder and neck: tallest over the collar, stepping down in front
            q = u * 2 - 1; b = f1(np.clip(.5 + .52 * q, 0, 1), .02); h = 1.02 * (1 - .55 * step(.35, 1, abs(q))); return b + A(q * .12, -.10 + .16 * v, -.12 + h * v)
        gd = trim(shell(guard, 13, 4, .26, 0, col='acc'), .05)
        fr = lambda v: f1(.985, v) + X * .06; lap = trim([loft([fr(v) for v in (.03, .3, .6, .98)], [(.10, .17)] * 4, 6, 12, up=X, sec='box', cap=.2, col='acc', on=j1), loft([f1(.015, v) - X * .06 for v in (.03, .3, .6, .98)], [(.10, .17)] * 4, 6, 12, up=X, sec='box', cap=.2, col='acc', on=j1)])
        nut = [rivet(f1(u, .86) + unit(f1(u, .86) - F.sh) * .09, unit(f1(u, .86) - F.sh), .085, on=j1) for u in (.12, .36, .64, .88)]
        F.add(pair(g3 + g2 + g1 + [g.set(on=j1) for g in gd] + lap + nut))
    # ---- arms
    ez = unit(F.dU + F.dF); ex = up((1, 0, 0))[0] - F.sh; side = unit(np.cross(F.dF, F.dU)); side = side if side[1] > 0 else -side
    def tube(fr_, z0, z1, r, on, n=8, sq=(1.0, 1.0), col='main', rims=(0, 1), th=.12):
        o = fr_((0, 0, 0))[0]; ax = unit(fr_((0, 0, 1))[0] - o); xx = fr_((1, 0, 0))[0] - o; R = lambda v: np.interp(v, np.linspace(0, 1, len(r)), r); m = 4; vs = np.linspace(0, 1, m)
        g = [crisp(lathe([(R(0) - th, z0), *[(R(v), z0 + (z1 - z0) * v) for v in vs], (R(1) - th, z1)], o, ax, n, sq, col, on, xx), .04, 1)]
        return g + [crisp(lathe([(R(v) - .08, z0 + (z1 - z0) * v - .11), (R(v) + .06, z0 + (z1 - z0) * v - .11), (R(v) + .06, z0 + (z1 - z0) * v + .11), (R(v) - .08, z0 + (z1 - z0) * v + .11)], o, ax, n, sq, 'acc', on, xx), .025, 1) for v in rims]
    with F.part('arms'):
        cop = lambda u, v: (lambda th, ph: F.el + ex * (.76 * math.cos(ph) * math.cos(th) + .14 * math.exp(-(th * th + ph * ph) / .10)) + np.cross(ez, ex) * .78 * math.cos(ph) * math.sin(th) + ez * .72 * math.sin(ph))((u * 2 - 1) * 1.9, (v * 2 - 1) * 1.05)
        wing = crisp(bar([(F.el + side * .74 - ex * .05 + ez * z, w, .12, .10) for z, w in ((-.62, .26), (-.10, .50), (.10, .50), (.62, .26))], ex, .35, .3, 'main', 'foL'), .035, 1)
        F.add(pair(tube(up, 1.42, 1.98, (.72, .70), 'upL', 10, rims=(0,)) + [g.set(on='foL') for g in trim(shell(cop, 13, 7, .12, .05, 'acc', 'main'))] + [wing, lathe([(.05, .22), (.14, .20), (.20, .10), (.20, -.02)], F.el + side * .84 - ex * .05, side, 10, col='acc', on='foL')]
            + tube(fo, .62, 2.08, (.80, .84, .72, .66), 'foL', 8) + [crisp(loft([fo((.02 + r * math.cos(b), r * math.sin(b), z))[0] for z, r in ((.75, .80), (1.3, .80), (1.95, .68))], [(.07, .11)] * 3, 6, 7, up=fo((math.cos(b), math.sin(b), 0))[0] - F.el, sec='box', cap=.2, col='acc', on='foL'), .02, 1) for b in (.4, 2.75)]))
        gl = gauntlet(F, 1.52, plate='main', knuckle='main', hinge='acc', cuff=(.66, .58), reach=-.50)
        for g in gl: g.seg = 1
        soft_ = [g for g in gl if g.col == 'dark']; dull(.025, pair(leather(soft_))); F.add(pair([g for g in gl if not any(g is q for q in soft_)]))
    F.rig['gear']['arm'] = [1.05, 1.5, .78]

    # ---- legs: a thigh plate, a great square knee, a flared greave over a lamed shoe
    with F.part('legs'):
        td = unit(kn - hip); sd = unit(an - kn); lf = lambda o, d: (lambda P: np.atleast_2d(np.asarray(P, float)) @ np.array([unit(X - d * d[0]), np.cross(d, unit(X - d * d[0])), d]) + o)
        th, sh = lf(hip, td), lf(kn, sd)
        G = tube(th, .55, 1.72, (.94, .86), 'legL', 8, (1, .94), rims=()) + tube(sh, .42, 1.72, (.62, .70, .80, .90), 'legL', 8, (1.04, .98), rims=(1,))
        def cap_k(u, v): t = u * 2 - 1; z = -.62 + 1.30 * v; w = np.interp(v, [0, .3, .62, 1], [.46, .70, .74, .30]); pt = .25 * (1 - abs(t)); return sh((.62 + .20 * (1 - abs(t)) + .16 * math.sin(math.pi * v) - .52 * abs(t) ** 2.4, t * w, z + (pt * (v - .5) * 1.1)))[0]
        G += [g.set(on='legL') for g in trim(shell(cap_k, 9, 7, .15, .085, 'acc', 'main'), .04)] + [lathe([(.05, .20), (.22, .18), (.30, .09), (.32, -.06), (.05, -.08)], kn + A(-.02, s * .56, .02), (0, s, 0), 16, col='main', on='legL') for s in (1, -1)] + [lathe([(.05, .16), (.13, .14), (.18, .05), (.18, -.04)], kn + A(-.02, s * .70, .02), (0, s, 0), 10, col='acc', on='legL') for s in (1, -1)]
        G += [crisp(bar([(sh((.74, 0, z))[0], w, .13, .10) for z, w in ((.72, .10), (1.05, .20), (1.62, .26))], Y, .5, .3, 'main', 'legL'), .03, 1)] + [lathe([(.05, .17), (.17, .15), (.24, .05), (.24, -.05)], sh((-.05, s * .86, 1.42))[0], (0, s, 0), 14, col='acc', on='legL') for s in (1, -1)]
        for i, (x0, x1, h0, h1, w0, w1) in enumerate(((.62, 1.36, .30, .16, .52, .40), (.30, .92, .44, .32, .57, .54), (-.06, .56, .58, .46, .58, .58))):      # shoe: three lames, each over the one before it
            G.append(crisp(bar([(ft(x, .05, -.62), w, h, .04) for x, w, h in ((x0, w0, h0), ((x0 + x1) / 2, (w0 + w1) / 2 + .02, (h0 + h1) / 2 + .03), (x1, w1, h1))], Y, .5, .1, 'main', 'legL'), .04, 1))
        G += [crisp(bar([(ft(x, .04, -.62), w, h, .05) for x, w, h in ((-.62, .34, .62), (-.35, .52, .74), (.05, .56, .60))], Y, .45, .1, 'main', 'legL'), .04, 1)]
        F.add(pair(G))

    # ---- the helm: a round skull with a gold comb, a brow that overhangs the slit, a wedge of a face full of holes
    with F.part('head'):
        def skull(u, v): a = u * 2 * math.pi; ph = -.95 + 2.52 * v; r = math.cos(max(0, ph)) ** .85 if ph > 0 else 1 + .02 * ph; f = math.cos(a); z = .62 + (.92 * math.sin(ph) if ph > 0 else .78 * ph); z = max(z, .60) if f > .45 else z; return hd(-.04 + .90 * r * f, .80 * r * math.sin(a), z)
        F.add([g.set(on='head') for g in trim(shell(skull, 26, 9, .12, 0, col='main', closed=True))])
        F.add(loft([hd(-.05, 0, -.5), hd(-.02, 0, .2), hd(0, 0, .75)], [(.66, .60), (.74, .66), (.62, .54)], 18, up=X, col='steel', on='head')); F.out[-1]['u'][:] = .012
        def face(u, v):
            t = u * 2 - 1; z = -.74 + 1.12 * v; r = np.interp(v, [0, .35, 1], [.66, .88, .93]); a = t * 1.62; keel = .26 * (1 - min(1, abs(t) / .62)) * np.interp(v, [0, .4, 1], [.5, 1, .55]); return hd(-.04 + r * sg(math.cos(a), .72) + keel, .84 * (r / .9) * sg(math.sin(a), .85), z - .12 * (1 - abs(t)) * (1 - v))
        F.add([g.set(on='head') for g in trim(shell(face, 17, 7, .13, 0, col='main'))], edge(face, 1, 17, .06, on='head'))
        def brow(u, v): t = u * 2 - 1; a = t * 1.66; pk = 1 - min(1, abs(t) / .5); return hd(-.03 + (.99 - .06 * v) * sg(math.cos(a), .8) + .12 * pk, .87 * (1 - .05 * v) * sg(math.sin(a), .9), .84 + .06 * abs(t) - .05 * pk + .32 * v + .12 * pk * v)
        F.add([g.set(on='head') for g in trim(shell(brow, 17, 4, .15, 0, col='main'))], edge(brow, 0, 17, .065, on='head'))
        F.add(pair([ball(hd(.92, .31, .60), (.09, .27, .10), rot(10, 0, 26), 'glow', 'head', 12)] + [lathe([(.04, .22), (.16, .20), (.24, .10), (.30, .06), (.30, -.10)], hd(.0, .84, .50), Y, 16, col='main', on='head'), lathe([(.03, .28), (.10, .26), (.12, .16)], hd(.0, .84, .50), Y, 8, col='acc', on='head')]))
        dots = []
        for i in range(3):
            for j in range(3): u, v = .5 + .10 + i * .062, .24 + j * .20; p = face(u, v); n = np.cross(face(u + .01, v) - p, face(u, v + .01) - p); n = unit(n if n[0] > 0 else -n); dots.append(lathe([(.055, .055), (.075, .075), (.09, .06), (.085, .01)], p + n * .03, n, 8, col='steel', on='head')); dots.append(ball(p + n * .045, (.05, .05, .05), None, 'steel', 'head', 6))
        m0 = len(F.out); F.add(pair(dots))
        for q in F.out[m0:]: q['u'][:] = .015
        comb = [hd(.90, 0, 1.06), hd(.52, 0, 1.46), hd(-.05, 0, 1.64), hd(-.55, 0, 1.44)]; F.add(crisp(loft(comb, [(.10, .11), (.17, .13), (.19, .14), (.14, .12)], 6, 12, sec='box', cap=.2, col='acc', on='head'), .03, 1))
        # the plume: a tail of yellow hair out of a gold socket, up, over and away behind
        r0 = hd(-.42, 0, 1.52); ax = unit(A(-.55, 0, 1)); F.add(lathe([(.10, -.22), (.26, -.18), (.30, .0), (.24, .16), (.32, .30), (.10, .34)], r0, ax, 14, col='acc', on='head')); rng = np.random.default_rng(3); hair = []
        for i in range(15):
            a = i * 2.39996; q = math.sqrt(i / 14); y, w = q * math.sin(a), q * math.cos(a); L = 1 - .18 * q * rng.random(); P = [r0 + ax * .15 + A(0, y * .12, w * .10), r0 + ax * .62 + A(-.10, y * .34, w * .30), r0 + A(-1.0, y * .62, 1.02 + w * .50), r0 + A(-1.95 * L, y * .70, .92 + w * .52), r0 + A(-2.85 * L, y * .55 + .10 * math.sin(i), .30 + w * .42), r0 + A(-3.45 * L, y * .32 + .16 * math.sin(i * 2), -.35 + w * .30 + .30 * rng.random())]
            hair.append(loft(P, [(.13, .15), (.22, .27), (.24, .32), (.21, .28), (.14, .18), (.015, .02)], 7, 16, up=(0, y, w + .3), sec='lens', cap=0, col='acc', on='plume'))
        F.add(hair)

    # ---- the shield: a tower of planks behind plate, taller than his chest, quartered, with a gold cross and a boss
    HW, TOP, BOT = 1.62, 2.55, -3.15; hw = lambda z: HW * np.interp(z, [BOT, -1.2, 1.2, TOP], [.72, .94, 1.0, .97]); c0 = 2.20
    T_ = math.radians(-14)                                                    # hung a little forward, so it stands straight when he holds it low
    def at(y, z, h=0): x = -.10 * y * y - .012 * z * z + h; return F.hand([(c0 + x * math.cos(T_) + z * math.sin(T_), y, z * math.cos(T_) - x * math.sin(T_))])[0]
    top = lambda y: TOP + .16 * (1 - (y / HW) ** 2); bot = lambda y: BOT - .10 * (1 - (y / HW) ** 2)
    def field(u, v): t = u * 2 - 1; y0 = t * HW; z = bot(y0) + (top(y0) - bot(y0)) * v; return at(t * hw(z), z)
    def quarter(y0, y1, z0, z1, col, h=.10, nu=5, nv=7, th=.07):
        def f(u, v): z = z0 + (z1 - z0) * v; lim = hw(z) - .24; a, b = np.clip(y0, -lim, lim), np.clip(y1, -lim, lim); y = a + (b - a) * u; z = min(max(z, bot(y) + .24), top(y) - .24); return at(y, z, h)
        return trim(shell(f, nu, nv, th, 0, col=col), .02)
    cz, cw = .55, .27; S = trim(shell(field, 13, 15, .20, 0, col='main'), .03)
    B = [(t * hw(z), z) for t, z in [(-1, z) for z in np.linspace(BOT, TOP, 9)] + [(t, top(t * HW)) for t in np.linspace(-1, 1, 7)[1:-1]] + [(1, z) for z in np.linspace(TOP, BOT, 9)] + [(t, bot(t * HW)) for t in np.linspace(1, -1, 7)[1:-1]]]
    rm = [at(y * .955, z * .985, .05) for y, z in B]; S.append(crisp(loft(rm + [rm[0]], [(.17, .14)] * (len(rm) + 1), 6, len(rm) * 2, up=F.dF, sec='box', cap=0, col='steel'), .035, 1))
    S += quarter(cw, 9, cz + cw, 9, 'dark') + quarter(-9, -cw, cz + cw, 9, 'main') + quarter(cw, 9, BOT, cz - cw, 'main', nv=9) + quarter(-9, -cw, BOT, cz - cw, 'dark', nv=9)
    def arm_(P, w0, w1, sd): n = len(P); return crisp(bar([(at(y, z, .15), np.interp(i / (n - 1), [0, .72, .86, 1], [w0, w0, w1, w1]), .09, .06) for i, (y, z) in enumerate(P)], sd, .45, .2, 'acc'), .03, 1)
    hy, hz = F.hand((0, 1, 0))[0] - F.ha, F.hand((0, 0, 1))[0] - F.ha
    S += [arm_([(0, cz + (top(0) - .22 - cz) * t) for t in np.linspace(0, 1, 7)], .23, .36, hy), arm_([(0, cz + (bot(0) + .22 - cz) * t) for t in np.linspace(0, 1, 10)], .23, .38, hy)] + [arm_([(s * (hw(cz) - .24) * t, cz) for t in np.linspace(0, 1, 6)], .23, .36, hz) for s in (1, -1)]
    S += [crisp(lathe([(.70, -.04), (.70, .10), (.60, .16), (.50, .12), (.46, .14), (.36, .30), (.18, .40), (.03, .42)], at(0, cz, .18), F.dF, 20, col='acc'), .02, 1)] + [rivet(at(.60 * math.cos(b), cz + .60 * math.sin(b), .34), F.dF, .055, 'steel') for b in np.arange(8) * math.pi / 4 + .39]
    S += [rivet(at(y * .955, z * .985, .20), F.dF, .085, 'steel') for y, z in [(s * hw(z), z) for s in (1, -1) for z in (-2.7, -1.5, -.3, .95, 2.1)]] + [rivet(at(0, z, .27), F.dF, .075) for z in (2.05, -2.55)] + [rivet(at(s * 1.15, cz, .25), F.dF, .075) for s in (1, -1)]
    S.append(loft([at(-.85, -.2, -.06), F.hand([(1.70, -.95, -.34)])[0], F.hand([(1.45, -.62, -.34)])[0], F.hand([(1.45, .62, -.34)])[0], F.hand([(1.70, .95, -.34)])[0], at(.85, -.2, -.06)], [.10] * 6, 8, 20, col='acc'))      # the bar his fist closes on
    F.add([g.set(on='handL') for g in S])
    return F
