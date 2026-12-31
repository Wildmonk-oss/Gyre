"""The Hollow King: a suit of royal plate with nobody in it. He is far too tall and there is nothing to him: a cage of ribs shut with a gold seal round a light that is not his,
a bare spine for a waist, long legs that come down on their points, lost in what is left of a robe. High horned shoulders, a crown of uneven points, one pair of arms that keeps
its hands folded, and a second, thinner pair that belongs to whatever moves the armour. Plate is `main`, gold `dark`, rags `main` lined with `acc`.
Every hand has fingers that bend twice and a thumb; the robe is ten torn strips, each hung from the belt and jointed half way down."""
from kit import *

sg = lambda x, k: math.copysign(abs(x) ** k, x)
HIP, KNEE, ANK, BALL = A(.0, .46, -2.35), A(.50, .54, -4.95), A(-.10, .56, -7.30), A(.26, .58, -7.90)
BELT = -2.0
# the robe: where each strip hangs from the belt (degrees round from the front), how long it is and how wide it ends
ROBE = [(48, 4.4, 1.55), (80, 4.7, 1.75), (110, 5.0, 1.85), (140, 5.2, 1.85), (168, 5.15, 1.80)]
hang_at = lambda a, r=1.0: A(math.cos(a) * .74 * r - .04, math.sin(a) * .98 * r, BELT)                  # the line of the belt, seen from above
strip_way = lambda a: A(math.cos(a) * (.55 if math.cos(a) > 0 else 1.15), math.sin(a) * 2.0, 0)          # which way a strip falls outward

def fingers(fr, k, w=.36, L=1.15, spread=9, r=.085):
    """Where the joints of a long bony hand are, in its own frame: four fingers of three bones, and a thumb."""
    way = lambda yaw, p: A(math.cos(math.radians(p)) * math.cos(math.radians(yaw)), math.cos(math.radians(p)) * math.sin(math.radians(yaw)), math.sin(math.radians(p))); F = []
    for i in range(4):
        e = (i - 1.5) / 1.5; l = L * [.92, 1.02, 1.0, .82][i]; J = [A(.80 - .07 * e * e, e * w, .06 - .05 * e * e)]
        for p, q in ((8, .44), (-20, .32), (-46, .32)): J.append(J[-1] + way(e * spread, p) * l * q)
        F.append(J)
    T = [A(.26, -w * .92, -.08)]
    for y, p, q in ((-48, -14, .40), (-34, -30, .42)): T.append(T[-1] + way(y, p) * L * q)
    return [[A(*fr([j * k])[0]) for j in J] for J in F + [T]]

def band(f, n, th=.17, on='body', col='dark', closed=False):
    """Gold laid over the edge of a plate: a strip with a crown along its middle and a flat back that nobody sees. f(u, v), u along it."""
    U = np.linspace(0, 1, n + 1)[:-1] if closed else np.linspace(0, 1, n); G = np.array([[f(u, v) for v in (0, .5, 1)] for u in U]); du = (np.roll(G, -1, 0) - np.roll(G, 1, 0)) if closed else np.gradient(G, axis=0)
    N = np.cross(du, np.gradient(G, axis=1)); N /= np.linalg.norm(N, axis=2)[..., None] + 1e-9
    if (N * (G - G.mean((0, 1)))).sum() < 0: N = -N
    V = np.stack([G[:, 0] - N[:, 0] * th * .3, G[:, 0] + N[:, 0] * th * .22, G[:, 1] + N[:, 1] * th * .55, G[:, 2] + N[:, 2] * th * .22, G[:, 2] - N[:, 2] * th * .3], 1).reshape(-1, 3); k = len(U); W = k if closed else k - 1
    q = [(i * 5 + j, i * 5 + (j + 1) % 5, (i + 1) % k * 5 + (j + 1) % 5, (i + 1) % k * 5 + j) for i in range(W) for j in range(5)]
    return Geo(V, q if closed else q + [tuple(range(5))[::-1], tuple((k - 1) * 5 + j for j in range(5))], None, col, on)
def sleeve(fr, z0, z1, r, on, bead=.045, n=16, m=4):
    """A plate closed round a limb, a gold bead at either end."""
    ring_ = lambda v, k=0: [fr([(math.cos(a) * (r(v) + k), math.sin(a) * (r(v) + k), z0 + (z1 - z0) * v)])[0] for a in np.arange(n) / n * 2 * math.pi]
    P = [fr([(0, 0, z0 + (z1 - z0) * v)])[0] for v in np.linspace(0, 1, m)]; return [loft(P, [r(v) + .03 for v in np.linspace(0, 1, m)], n, m, up=fr([(1, 0, 0)])[0] - fr([(0, 0, 0)])[0], cap=0, on=on)] + [ring(ring_(v, .02), bead, 'dark', on, 5) for v in (0, 1)]

def build():
    rig = dict(feet=.62, tall=1.75, aside=7.0, wide=1.2, whirl=.5, panel=.98, u=2.6, f=2.7, sh=[-.1, 2.0, 1.15], rest=[1.6, 4.0, -2.3], head=[.28, 2.45], r0=.52, r1=.42, r2=.46, tor=dict(w=2.0, d=1.45, h=3.0),
        arms2=dict(u=2.4, f=2.5, sh=[-.15, 1.10, -.45], rest=[1.5, 2.9, -3.9], r0=.38, r1=.3, r2=.36, lag=9, off=[-.75, 2.15, -2.75]),
        spine=[-2.2, -1.0], legs=dict(zip(('hip', 'knee', 'ankle', 'ball'), [p.tolist() for p in (HIP, KNEE, ANK, BALL)]), heel=.35), stance=[.03, .06, 0, 8.45, [1.80, -.72, 7.25], [1.52, .78, 7.02], -.03])
    F = Fighter('king', dict(rig, hang=[])); T = F.two; hang = [dict(name='jaw', on='head', at=[.5, 0, 2.2], jaw=.16)]
    HANDS = [(F, F.hand, '', 1.12, .36), (T, T.hand, '2', 1.22, .33)]
    for f, fr, n, k, w in HANDS:                                            # fingers shut in two steps, the thumb across them
        J = fingers(fr, k, w); o = fr([(0, 0, 0)])[0]; y = fr([(0, 1, 0)])[0] - o; z = fr([(0, 0, 1)])[0] - o; mid = lambda i: ((J[1][i] + J[2][i]) / 2).round(4).tolist()
        hang += [dict(name=f'fing{n}L', on=f'hand{n}L', at=mid(0), ax=y.round(4).tolist(), grip=1.15), dict(name=f'curl{n}L', on=f'fing{n}L', at=mid(1), ax=y.round(4).tolist(), grip=1.45), dict(name=f'thum{n}L', on=f'hand{n}L', at=J[4][0].round(4).tolist(), ax=unit(y * .7 + z * .7).round(4).tolist(), grip=.95)]
    for i, (a, l, w) in enumerate(ROBE):
        a = math.radians(a); p, d = hang_at(a), strip_way(a); q = p + d * .42 * l / 5 + A(0, 0, -l * .46)
        hang += [dict(name=f'robe{i}L', on='chest', at=p.round(3).tolist(), x=.05 * math.sin(a), y=.05, z=.02, drag=.42, rate=1.5, ph=i * .9), dict(name=f'hem{i}L', on=f'robe{i}L', at=q.round(3).tolist(), x=.08 * math.sin(a), y=.09, z=.05, drag=.62, rate=1.5, ph=i * .9 - 1.1)]
    hang += [dict(name='tabard', on='chest', at=[.78, 0, BELT], y=.05, drag=.16, rate=1.7), dict(name='tabhem', on='tabard', at=[1.0, 0, -3.5], y=.10, x=.04, drag=.42, rate=1.7, ph=-1.1), dict(name='seal', on='chest', at=[1.18, 0, .92], y=.05, x=.04, drag=.25, rate=1.9)]
    F = Fighter('king', dict(rig, hang=hang)); T = F.two; X, Y, Z = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1)
    hs = A(.90, .92, .88); H = lambda *P: F.hd + np.array(P, float) * hs; h1 = lambda *p: F.hd + A(*p) * hs
    plate = lambda f, nu, nv, th=.10, on='body', w=.024, col='main', **k: [g.set(on=on) for g in crisp(shell(f, nu, nv, th, 0, col=col, **k), w, 1)]
    def border(f, n, a, b, on='body', th=.17, along=True, u=(0, 1), col='dark', closed=False):     # gold laid over the edge of a plate: v from a to b all along u, or the other way about
        g = (lambda s, t: f(u[0] + (u[1] - u[0]) * s, a + (b - a) * t)) if along else (lambda s, t: f(a + (b - a) * t, u[0] + (u[1] - u[0]) * s)); return [forged(crisp(band(g, max(4, round(n * .8)), th, on, col, closed), .018, 1))]
    keel = lambda t, w=1: max(0, 1 - abs(t) / w)
    wrap = lambda a: (a + math.pi) % (2 * math.pi) - math.pi

    # ---- what is underneath: dark, gaunt, sinewed; a spine that carries a cage of ribs, and nothing else
    core = [loft([(-.30, 0, 1.75), (-.42, 0, .9), (-.42, 0, 0), (-.30, 0, -.8), (-.20, 0, -1.4), (-.14, 0, -2.0)], [.20, .20, .19, .17, .17, .24], 14, up=X, col='main'), loft([(-.10, 0, -1.85), (-.05, 0, -2.2), (0, 0, -2.6)], [(.32, .40), (.46, .70), (.34, .50)], 20, up=X, col='main')]
    core += pair([loft([(-.15, .0, 1.62), (-.22, .9, 1.55), (-.12, 1.75, 1.25), F.sh], [(.34, .40), (.34, .36), (.36, .36), .40], col='main'), loft([(-.42, .1, .3), (-.40, .6, -.1), T.sh], [(.18, .3), (.20, .26), .28], col='main')])
    core += [loft([(-.15, 0, 1.6), (.0, 0, 2.2), (.22, 0, 2.75)], [(.36, .40), (.28, .30), (.28, .30)], 18, up=X, col='main', on='neck')]
    arm = [loft([F.sh + A(0, -.3, .1), F.sh, F.up((0, 0, .8))[0], F.up((0, 0, 1.8))[0], F.el, F.fo((0, 0, .6))[0], F.fo((0, 0, 1.6))[0], F.ha], [.44, .46, .36, .28, .30, .34, .27, .21], 16, 40, on='armL', col='main')]
    lean = [loft([T.sh + A(-.1, -.45, .1), T.sh, T.up((0, 0, .8))[0], T.up((0, 0, 1.7))[0], T.el, T.fo((0, 0, .5))[0], T.fo((0, 0, 1.5))[0], T.ha], [.32, .34, .31, .24, .27, .31, .22, .18], 14, 40, on='arm2L', col='main')]
    F.flesh(core + pair(arm + lean), vox=.065, smooth=4, tris=9500, long=.30)
    # the waist: bare bones, one joint each, so it bends like a chain
    for k in range(9): z = -.02 - .235 * k; x = np.interp(z, [-2, -1.4, -.8, 0], [-.14, -.20, -.30, -.42]); F.add(crisp(lathe([(.20, -.085), (.27, -.05), (.27, .05), (.20, .085)], (x + .03, 0, z), Z, 9, (1, 1.12), 'main'), .025, 1), pair(horn([(x - .05, .16, z), (x - .12, .40, z - .02), (x - .20, .56, z - .10)], .075, 6, 5, col='main', on='body')), horn([(x - .15, 0, z), (x - .42, 0, z - .06), (x - .60, 0, z - .16)], .09, 6, 5, col='main', on='body'))
    # the cage: a dim red heart with lights in it, seven pairs of ribs shut round it, a breastbone, and the seal that keeps it closed
    F.add(ball((.02, 0, .46), (.78, 1.02, 1.12), None, 'acc', n=20))
    way_ = lambda a, z, k=1: A(.02 + .80 * k * math.cos(a) * math.sqrt(max(.05, 1 - ((z - .46) / 1.14) ** 2)), 1.04 * k * math.sin(a) * math.sqrt(max(.05, 1 - ((z - .46) / 1.14) ** 2)), z); rnd = np.random.default_rng(4)
    for i in range(16):                                                     # wisps of light that crawl over it and show between the ribs
        a, z = i * 2.4, 1.25 - 1.6 * ((i * .618) % 1); F.add(loft([way_(a + q * .8, z + q * .34 + .06 * math.sin(q * 5 + i)) for q in (-.5, -.2, .15, .5)], [(.02, .02), (.05, .13), (.05, .10), (.02, .015)], 6, 7, up=way_(a, z) - A(.02, 0, z), cap=0, col='glow'))
    ZR = [-.85, -.35, .2, .8, 1.25, 1.6]; RW, RD = lambda z: np.interp(z, ZR, [.58, 1.00, 1.30, 1.34, 1.14, .82]), lambda z: np.interp(z, ZR, [.50, .84, 1.04, 1.06, .90, .62]); ribs = []
    for i in range(7):
        z = 1.42 - .335 * i; end = .10 if i < 4 else .45 + .32 * (i - 4); a_ = np.linspace(math.pi - .06, end, 17)
        P = [(-.05 + RD(z) * math.cos(a), RW(z) * math.sin(a), z + .20 * -math.cos(a) * (1 if a > 1.2 else .55) - .16 * math.sin(a) + (.26 * (1 - a / 1.2) ** 2 if a < 1.2 else 0)) for a in a_]; ribs.append(loft(P, [(.065, .09)] + [(.068, .10)] * 14 + [(.06, .085), (.03, .04)], 6, 17, up=Z, col='main'))
    F.add(pair(ribs))
    F.add(forged(crisp([bar([((.94, 0, 1.44), .20, .08, .08), ((1.04, 0, 1.0), .25, .11, .08), ((1.08, 0, .35), .15, .11, .08), ((.98, 0, -.30), .03, .05, .05)], Y, .5, col='main')], .025, 1)))
    # the seal: a boss of gold on a short chain from the collar, a spike under it
    sl = lambda p: A(1.20, 0, .62) + A(*p); chain = pair([loft([(1.16, .06, .95), (1.14, .34, 1.22), (.98, .68, 1.48), (.62, .98, 1.72)], [.05, .05, .05, .04], 7, 14, col='dark')])
    F.add(forged(chain), forged(lathe([(.02, .24), (.15, .22), (.25, .14), (.31, .06), (.36, .15), (.42, .06), (.38, -.05), (.02, -.07)], sl((0, 0, 0)), (1, 0, .05), 24, col='dark', on='seal')), forged(crisp(bar([(sl((-.02, 0, -.34)), .17, .10, .06), (sl((0, 0, -.55)), .12, .12, .06), (sl((-.03, 0, -1.12)), .015, .02, .02)], Y, .5, col='dark', on='seal'), .02, 1)), ring([sl((-.02, .10 * math.cos(q), .44 + .10 * math.sin(q))) for q in np.linspace(0, 2 * math.pi, 13)[:-1]], .035, 'dark', 'seal', 6))

    # ---- belt, and plates off it that open like a coat
    def girdle(u, v): a = u * 2 * math.pi; t = wrap(a); r = 1.0 + .12 * v + .06 * math.sin(v * math.pi); return A(math.cos(a) * .72 * r - .04, math.sin(a) * .94 * r, -1.70 - .48 * v - .20 * keel(t, .7) * v + .10 * keel(t, .6) * (1 - v))
    F.add(plate(girdle, 30, 5, .11, closed=True), border(girdle, 30, 0, .20, closed=True), border(girdle, 30, .80, 1, closed=True))
    F.add(forged(crisp(lathe([(.36, -.06), (.40, .0), (.30, .09), (.24, .06)], (.80, 0, -1.98), X, 4, (1.15, .92), 'dark', 'hips', Z), .02, 1)), crisp(lathe([(.24, .03), (.17, .13), (.02, .16)], (.80, 0, -1.98), X, 4, (1.15, .92), 'main', 'hips', Z), .02, 1))
    def tas(c, w, l, k, on, z0=-1.86, m=11):                                # a hip plate: its lower edge runs in steps to a point behind the leg's side seam
        def f(u, v): t = 2 * u - 1; b = c + t * w * (1 + .12 * v); e = l * (1 - .34 * abs(t) ** 1.3 + .07 * abs(math.sin(t * 5.2))); r = 1.06 + k + .52 * math.sin(min(1, v * 1.05) * 1.5); return A(math.cos(b) * (.72 * r + .06 * v) - .04, math.sin(b) * (.94 * r), z0 - e * v)
        return plate(f, m, 5, .10, on, .02) + border(f, m, .84, 1, on, .16) + border(f, 8, 0, .07, on, .16, along=False) + border(f, 8, .93, 1, on, .16, along=False)
    F.add(pair(tas(1.52, .70, 2.05, .08, 'hips:.62+legL:.38') + tas(1.40, .60, 1.35, .18, 'hips:.8+legL:.2') + tas(1.30, .50, .70, .28, 'hips') + tas(2.45, .46, 1.05, .10, 'hips')))

    # ---- the robe: torn strips from the belt, black outside and red within, each on two joints of its own
    def worn(gs, at, l, up, lo, thigh=0):                                   # a cloth goes from its upper joint to its lower one as it falls
        n = len(F.out); F.add(gs)
        for o in F.out[n:]:
            d = (at - o['v'][:, 2]) / l; k = step(.28, .64, d); o['w'][:] = 0; o['w'][:, F.ix[up]] = 1 - k; o['w'][:, F.ix[lo]] = k
            if thigh: g = thigh * step(.1, .5, d); o['w'] *= (1 - g)[:, None]; o['w'][:, F.ix['thL']] += g / 2; o['w'][:, F.ix['thR']] += g / 2
    def strip(a, l, w0, w1, col, seed, inn=0, n=15, m=14, th=.06, waves=1.0, deep=.09):
        rnd = np.random.default_rng(seed); tn = A(-math.sin(a) * .85, math.cos(a), 0); tn = unit(tn); d = strip_way(a); cut = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, 7), np.where(np.arange(7) % 2, rnd.uniform(.12, .30, 7), rnd.uniform(0, .10, 7))); ph = rnd.uniform(0, 6)
        def f(u, v):
            t = u * 2 - 1; c = cut[int(round(u * (n - 1)))] + .16 * abs(t) ** 2; s = v * (1 - c); w = (w0 + (w1 - w0) * s ** .8) / 2; fold = deep * (.35 + 1.1 * s) * math.sin(u * waves * 2 * math.pi + ph) - .10 * t * t * (1 - s)
            return hang_at(a, 1 - inn) + tn * t * w + unit(d) * fold + d * (1.0 * s ** 1.25) * l / 5 * (1 - inn * .5) + A(0, 0, -l * s)
        return shell(f, n, m, th, 0, col=col)
    for i, (a, l, w) in enumerate(ROBE):
        for s in (1, -1):
            b = math.radians(a); q = 'L' if s > 0 else 'R'; gs = strip(b, l, .86, w, 'main', 11 + i * 3 + (s > 0)); gi = strip(b + .10, l * .93, .80, w * 1.02, 'acc', 31 + i * 5 + (s > 0), .10, 13, 11, .05)
            worn([g if s > 0 else g.flip() for g in gs + gi], BELT, l, f'robe{i}{q}', f'hem{i}{q}')
    def tab(u, v): t = u * 2 - 1; c = [.0, .08, .20, .27, .14, .03, .11, .25, .32, .17, .05, .14, .22][int(round(u * 12))] + .10 * abs(t); s = v * (1 - c); return A(.80 + .34 * s ** .8 + .07 * (.4 + s) * math.cos(u * 2 * 2 * math.pi) - .10 * t * t, t * (.50 + .06 * s), BELT - .05 - 3.05 * s)
    worn(shell(tab, 25, 14, .06, 0, col='acc'), BELT, 3.0, 'tabard', 'tabhem', .45)

    # ---- legs: long, straight, plated, gone to points
    td, sd = unit(KNEE - HIP), unit(ANK - KNEE); lf = lambda o, d: (lambda P: np.atleast_2d(np.asarray(P, float)) @ np.array([unit(X - d * d[0]), np.cross(d, unit(X - d * d[0])), d]) + o); th, sh = lf(HIP, td), lf(KNEE, sd)
    lg = [loft([HIP + A(-.02, -.10, .25), HIP, (HIP + KNEE) / 2, KNEE], [.36, .38, .29, .24], 14, 22, col='main', on='legL'), loft([KNEE, KNEE * .65 + ANK * .35 + A(-.05, 0, 0), ANK, BALL], [.24, .27, .15, .10], 12, 24, col='main', on='legL')]
    for g in (lg, [q.flip() for q in lg]): F.flesh(g, vox=.055, smooth=3, tris=2400, soft=.2, long=.30)
    lim = lambda fr, z0, z1, R, on, top=0, low=0, m=4, n=14, sq=1.0: (lambda f: (f, plate(f, n, m, .08, on, .02, closed=True)))(lambda u, v: (lambda a: (lambda r: fr((r * sg(math.cos(a), .9), r * sq * sg(math.sin(a), .9), z0 + (z1 - z0) * v + low * keel(wrap(a), 1.2) * v - top * keel(wrap(a), 1.2) * (1 - v)))[0])(np.interp(v, np.linspace(0, 1, len(R)), R)))(u * 2 * math.pi))      # a plate closed round a limb, its ends running to a point in front
    f1, g1 = lim(th, .45, 1.72, (.47, .46, .40), 'thL', 0, .26); f2, g2 = lim(sh, .42, 2.08, (.36, .42, .37, .24), 'shL', .22, .0); G = g1 + border(f1, 16, .87, 1, 'thL', .14, closed=True) + g2 + border(f2, 16, 0, .10, 'shL', .14, closed=True) + border(f2, 16, .92, 1, 'shL', .13, closed=True)
    ridge = lambda fr, S, on: forged(crisp(bar([(fr((x, 0, z))[0], w, .06, .06) for z, x, w in S], Y, .6, .3, 'dark', on), .015, 1)); G += [ridge(th, ((.55, .47, .03), (1.2, .46, .06), (1.75, .42, .05)), 'thL'), ridge(sh, ((.42, .38, .06), (1.0, .42, .055), (2.05, .24, .02)), 'shL')]
    jk = 'thL:.5+shL:.5'
    def knee(z0, z1, up_, dn, k): return lambda u, v: (lambda t: sh((k * math.cos(t * 1.35) + .10 * keel(t, .5), k * .98 * math.sin(t * 1.35), (z0 - up_ * keel(t, .9)) * (1 - v) + (z1 + dn * keel(t, .8)) * v))[0])(u * 2 - 1)
    for f in (knee(-.34, .16, .16, .30, .40), knee(-.56, -.12, .18, .24, .46)): G += plate(f, 13, 5, .09, jk) + border(f, 13, .76, 1, jk, .15) + border(f, 13, 0, .16, jk, .14)
    foot = lambda P, R, on, n=8: crisp(loft(P, R, n, 9, up=Z, cap=.2, col='main', on=on), .025, 1); tp = BALL + unit(BALL - ANK) * .62 + A(.10, 0, .02)
    G += [foot([ANK + A(-.03, 0, .16), ANK * .5 + BALL * .5 + A(.05, 0, .02), BALL + A(.02, 0, .0)], [(.21, .21), (.23, .22), (.16, .17)], 'ftL'), foot([BALL + A(-.06, 0, .08), BALL * .5 + tp * .5 + A(.02, 0, 0), tp], [(.15, .16), (.10, .11), (.012, .012)], 'toeL'), horn([ANK + A(-.12, 0, -.12), ANK + A(-.38, 0, -.26), ANK + A(-.56, 0, -.18)], .085, 6, 5, col='dark', on='ftL')]
    F.add(pair([forged(g) for g in G]))

    # ---- shoulders: a round cap drawn out to a point, two plates sliding under it, horns
    def cut(R, e0, e1, wide, on, point=0, nu=15, nv=6, bead=1, side=0):      # plates cut from balls about the joint, each a size smaller than the one over it
        def f(u, v): q = u * 2 - 1; p = math.radians(wide * q); e = math.radians(e0 + (e1 - e0) * v + point * v * (1 - abs(q)) - 8 * (1 - v) * q * q); d = A(math.sin(p), math.cos(p) * math.sin(e), math.cos(p) * math.cos(e)); return F.sh + A(0, .02, .02) + d * (R + .07 * keel(q, .5) * v + .08 * v ** 4)
        return f, plate(f, nu, nv, .10, on, .022) + border(f, nu, .86, 1, on, .19) + (border(f, nv + 2, 0, .07, on, .19, along=False) + border(f, nv + 2, .93, 1, on, .19, along=False) if side else [])
    j1, j2, j3 = 'chest:.45+halfL:.55', 'halfL:1', 'halfL:.45+upL:.55'
    c1, g1 = cut(1.16, -38, 66, 78, j1, 16, 21, 10, side=1); _, g2 = cut(1.02, 48, 88, 66, j2, 12); _, g3 = cut(.88, 74, 112, 58, j3, 10)
    root = lambda p, e, R=1.16: (lambda d: (F.sh + A(0, .02, .02) + d * R, d))(A(math.sin(math.radians(p)), math.cos(math.radians(p)) * math.sin(math.radians(e)), math.cos(math.radians(p)) * math.cos(math.radians(e)))); S = g1 + g2 + g3
    for p, e, L, r, on in ((14, 4, 1.45, .24, j1), (-26, 20, 1.05, .19, j1), (40, 30, .80, .16, j1), (4, 44, .75, .16, j1)):
        q, d = root(p, e); v = unit(d + A(0, .45, .1)); S += [forged(lathe([(r + .07, -.05), (r + .08, .04), (r + .01, .10), (r - .05, .10)], q, d, 11, col='dark', on=on)), horn([q - d * .05, q + v * L * .45, q + v * L * .72 + A(0, .02, L * .28), q + v * L * .80 + A(0, -.06, L * .62)], r, 11, 9, on=on)]
    S += [horn([F.sh + A(-.10, -.92, .72), F.sh + A(-.12, -.72, 1.25), F.sh + A(-.14, -.66, 1.75), F.sh + A(-.14, -.84, 2.25)], .20, 11, 9, on='chest:.8+halfL:.2')]
    F.add(pair(S))

    # ---- arms: a sleeve above the elbow, a cop with hooks, a long bare forearm, a wide gold bracelet
    ez = unit(F.dU + F.dF); PL = []
    def limb(fr, o, el, R, z, on, k=1):                                     # fr: the forearm's frame
        e1, e2 = fr((1, 0, 0))[0] - o, fr((0, 1, 0))[0] - o; ax = fr((0, 0, 1))[0] - o
        cop = lambda u, v: (lambda a, b: o + (e1 * math.cos(b) * math.cos(a) + e2 * math.cos(b) * math.sin(a) + ax * math.sin(b)) * R * (1 + .10 * keel(a, .5)))((u * 2 - 1) * 1.7, (v * 2 - 1) * .95 + .30 * (v - .5) * keel(u * 2 - 1, .8)); r = plate(cop, 11, 5, .09, on) + border(cop, 13, 0, .16, on, .15) + border(cop, 13, .84, 1, on, .15)
        r += [horn([o + (e1 * math.cos(a) + e2 * math.sin(a)) * R * .92 + ax * h, o + (e1 * math.cos(a) + e2 * math.sin(a)) * (R + .32 * k) + ax * (h - .06), o + (e1 * math.cos(a) + e2 * math.sin(a)) * (R + .62 * k) + ax * (h - .28 * k)], .13 * k, 8, 5, on=on) for a, h in ((0, 0), (.75, .16), (-.75, .16))]; return r
    PL += [forged(g) for g in sleeve(F.up, 1.10, 1.95, lambda v: .47 - .07 * v, 'upL', .04)]; PL += limb(F.fo, F.el, None, .52, 0, 'foL')
    PL += [forged(g) for g in sleeve(F.fo, .52, 2.0, lambda v: .43 - .07 * v + .03 * math.sin(v * 3.1), 'foL', .035)] + [horn([F.fo((.36, 0, z))[0], F.fo((.66, 0, z - .06))[0], F.fo((.92, 0, z - .36))[0]], .13, 8, 5, on='foL') for z in (.95, 1.40)]
    PL += [forged(crisp(lathe([(.26, 2.10), (.42, 2.10), (.45, 2.16), (.42, 2.22), (.40, 2.46), (.44, 2.52), (.41, 2.58), (.24, 2.58)], F.el, F.dF, 16, col='dark', on='foL'), .012, 1))]
    PL += [forged(g) for g in sleeve(T.up, 1.0, 1.85, lambda v: .39 - .04 * v, 'up2L', .035)]; PL += limb(T.fo, T.el, None, .42, 0, 'fo2L', .7)
    PL += [forged(g) for g in sleeve(T.fo, .42, 1.72, lambda v: .37 - .08 * v + .03 * math.sin(v * 3.1), 'fo2L', .03)] + [forged(crisp(lathe([(.22, 1.84), (.36, 1.84), (.39, 1.90), (.36, 1.96), (.36, 2.24), (.40, 2.30), (.37, 2.36), (.20, 2.36)], T.el, T.dF, 16, col='dark', on='fo2L'), .012, 1))]
    # hands: a dark palm, and bones of gold on pins
    for f, fr, n, k, w in HANDS:
        J = fingers(fr, k, w); o = fr([(0, 0, 0)])[0]; up = fr([(0, 0, 1)])[0] - o; sd_ = fr([(0, 1, 0)])[0] - o; hp = lambda *p: fr([A(*p) * k])[0]; pal, fg, cu, tm = (q + n + 'L' for q in ('hand', 'fing', 'curl', 'thum'))
        PL += [crisp(bar([(hp(-.30, 0, 0), .17 * k, .13 * k, .13 * k), (hp(.0, 0, 0), .20 * k, .13 * k, .13 * k), (hp(.40, 0, .0), w * .88 * k, .12 * k, .15 * k), (hp(.80, 0, .0), w * 1.12 * k, .10 * k, .13 * k)], sd_, .4, .35, 'main', pal), .025, 1)]
        def bone(a, b, r, on, tip=False, col='dark'):                       # thick at the ends, thin in the middle; the last one comes to a point
            d = b - a; q = [(a, r), (a + d * .30, r * .72), (a + d * .72, r * .66), (b, r * .86)] if not tip else [(a, r), (a + d * .5, r * .72), (b, r * .06)]; return forged(loft([p for p, _ in q], [w for _, w in q], 6, len(q), up=up, cap=0, col=col, on=on))
        for i, D in enumerate(J):
            r = .092 * k * [1, 1.04, 1, .92, 1.1][i]; js = (fg, cu, cu) if i < 4 else (tm, tm)
            shaft = 'main' if n else 'dark'                                 # the hanging hands are dark, gold only at the tips; the folded pair is gold
            if i < 4: PL += [bone(hp(.12, (i - 1.5) / 1.5 * w * .45, .10), D[0] + up * .05 * k, r * .80, pal, col=shaft)]
            PL += [bone(D[m], D[m + 1], r * (1 - .08 * m), js[m], m == len(js) - 1, 'dark' if m == len(js) - 1 else shaft) for m in range(len(js))] + [ball(D[m], r * 1.16 * (1 - .06 * m), None, 'main', js[m], 7) for m in range(len(js))]
        PL += [forged(crisp(bar([(hp(-.02, 0, .10), .17 * k, .06 * k, .05 * k), (hp(.22, 0, .13), .25 * k, .08 * k, .05 * k), (hp(.44, 0, .13), .06 * k, .04 * k, .05 * k)], sd_, .4, .3, 'dark', pal), .015, 1))]
    F.add(pair(PL))

    # ---- collar, helm, and the dark inside it
    def collar(u, v): a = u * 2 * math.pi; t = wrap(a); f = keel(t, 1.0); return A(math.cos(a) * ((1.00 if math.cos(a) > 0 else .92) * (1 - v) + .60 * v) + .02 + .16 * v, math.sin(a) * (1.12 * (1 - v) + .62 * v), 1.52 - .36 * f * (1 - v) + (.72 - .40 * f + .10 * abs(math.sin(a))) * v)
    F.add(plate(collar, 28, 6, .10, 'chest:.6+neck:.4', closed=True), border(collar, 28, 0, .16, 'chest:.6+neck:.4', .17, closed=True), border(collar, 28, .84, 1, 'chest:.6+neck:.4', .17, closed=True))
    F.add(ball(h1(-.04, 0, .15), hs * A(.72, .66, .92), None, 'main', 'head', 18)); F.out[-1]['k'][:] = .95
    def helm(u, v): a = math.radians(26 + u * 308); t = abs(wrap(a)); c = step(1.5, .45, t); z = 1.05 - v * (1.72 + .52 * c); w = np.interp(v, [0, .3, .65, 1], [.70, .86, .86, .82 - .20 * c]); d = np.interp(v, [0, .3, .65, 1], [.72, .94, .98, 1.02 - .06 * c]); return h1(math.cos(a) * d + .10 * c * v, math.sin(a) * w * (1 - .10 * c * v), z)
    F.add(plate(helm, 31, 11, .11, 'head'), border(helm, 31, .93, 1, 'head', .15))
    F.add(pair([loft(H((1.00, .10, .16), (.94, .34, .26), (.78, .58, .42)), [(.05, .035), (.07, .115), (.04, .03)], 10, up=X, sec='lens', col='glow', on='head'), forged(crisp(bar([(h1(1.06, .04, .22), .07, .06, .05), (h1(1.02, .34, .42), .08, .08, .05), (h1(.84, .66, .62), .05, .05, .04)], Z, .4, .3, 'dark', 'head'), .015, 1))]))
    cheek = lambda u, v: h1(1.02 - .12 * u - .04 * v, .15 + .62 * u - .05 * v * u, .06 - .06 * u - (.96 - .22 * u) * v)
    F.add(pair(plate(cheek, 6, 6, .09, 'jaw') + border(cheek, 7, 0, .13, 'jaw', .13, along=False) + border(cheek, 6, .90, 1, 'jaw', .13)))          # cheek plates: they part when he strikes
    # crown: a band that comes to a point between the eyes, out of which claws of uneven height grow
    def band_(u, v): a = u * 2 * math.pi; t = wrap(a); return h1(math.cos(a) * (.93 + .05 * v) + .02, math.sin(a) * (.88 + .05 * v), .50 + .10 * abs(math.sin(a)) + .44 * v - .36 * keel(t, .42) * (1 - v) + .14 * keel(t, .5) * v)
    F.add(forged(plate(band_, 34, 5, .15, 'head', col='dark', closed=True)))
    for i in range(11):
        a = i / 11 * 2 * math.pi; L = [1.95, .75, 1.35, .70, 1.15, .75, .75, 1.15, .70, 1.35, .75][i]; c, s = math.cos(a), math.sin(a); o = .10 + .10 * (L > 1.0) * (i > 0); w = .27 if L > 1 else .19
        F.add(forged(crisp(loft([h1(c * .93, s * .89, .78), h1(c * (1.00 + o), s * (.96 + o), .98 + L * .22), h1(c * (1.05 + o * 1.7), s * (1.0 + o * 1.7), .98 + L * .58), h1(c * (.98 + o * 1.0), s * (.94 + o * 1.0), .98 + L)], [(.11, w), (.11, w * .72), (.08, w * .42), (.012, .012)], 6, 10, up=(c, s, 0), sec='round', cap=0, col='dark', on='head'), .02, 1)))
    F.add(ball(h1(1.04, 0, .78), (.08, .10, .15), None, 'glow', 'head', 10), forged(ring([h1(1.02, .15 * math.cos(q), .78 + .21 * math.sin(q)) for q in np.linspace(0, 2 * math.pi, 13)[:-1]], .035, 'dark', 'head', 6)))
    return F
