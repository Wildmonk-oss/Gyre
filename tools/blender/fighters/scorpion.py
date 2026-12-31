"""Stingshade: a scorpion, all of it, with a thin hooded killer grown out of the front where its head should be.
From life: the back is a row of plates that lap like tiles, wide in the middle, and it curls up without a break into the tail; eight legs that go up to the knee and
then down, so the body hangs between them; arms that end in one long finger above and one below; a tail of barrels, each a little thinner than the last, and a bulb
with a hooked needle. The shell is `dark` (crimson in his own colours) and the cloth `main` (near black). He wears a hood, a rag of a cape, and the pin that holds them.
The hips are the scorpion's front half. The tail's chain already begins in the middle of the back, so the back bends with it."""
from kit import *
from bull import Skin
from parts import band
from kit import crisp

# hip, knee, ankle, the point it stands on, the end of its claw; from the front pair back
LEGS = [[A(.45, .85, -3.05), A(1.02, 2.10, -2.10), A(1.12, 2.66, -3.95), A(1.32, 2.94, -5.45), A(1.68, 3.16, -5.78)],
        [A(-.55, 1.05, -3.10), A(-.48, 2.52, -2.12), A(-.50, 3.02, -4.00), A(-.43, 3.32, -5.45), A(-.22, 3.66, -5.78)],
        [A(-1.65, 1.10, -2.95), A(-2.10, 2.46, -1.95), A(-2.26, 2.95, -3.90), A(-2.38, 3.24, -5.45), A(-2.40, 3.62, -5.78)],
        [A(-2.85, 1.05, -2.50), A(-3.60, 2.12, -1.50), A(-3.86, 2.62, -3.60), A(-4.12, 2.90, -5.45), A(-4.32, 3.24, -5.78)]]
ROLL = rot(26, 0, 0)

def build():
    base = dict(u=2.15, f=2.3, sh=[.10, 1.28, .85], rest=[1.6, 3.1, -1.7], head=[.40, 2.05])
    G = Fighter('x', dict(base, r0=.42, r1=.34)); hand = lambda P: G.hand(np.atleast_2d(np.asarray(P, float)) @ ROLL.T); one = lambda f, *p: f([p])[0]; ax = unit(one(hand, 0, 1, 0) - G.ha); L_ = lambda v: [round(float(q), 4) for q in v]
    hingeA, hingeB = one(hand, 1.05, 0, .30), one(hand, .85, 0, -.34)
    F = Fighter('scorpion', dict(base, feet=.30, tall=.35, aside=6.2, wide=1.3, stoop=.42, whirl=.5, panel=.92, r0=.42, r1=.34, r2=.30, tor=dict(w=1.3, d=1.0, h=2.6),
        stance=[.02, .14, 0, 6.15, [2.35, -2.95, 3.3], [2.75, 2.55, 3.45], .10],
        spine=[[-1.1, 0, -2.9], [-.2, 0, -1.5]], legs=[dict(zip(('hip', 'knee', 'ankle', 'ball'), [p.tolist() for p in k]), heel=0) for k in LEGS],
        chain=dict(kind='sting', back=.01, at=[-2.65, 0, -2.10], dir=[-.90, 0, .43], up=[-.43, 0, -.90], len=15.9, n=28),
        hang=[dict(name='fangL', on='head', at=[1.0, .16, 1.8], jaw=.30, ax=[0, .35, .94]), dict(name='clawL', on='handL', at=L_(hingeA), grip=.17, ax=L_(ax)), dict(name='thumbL', on='handL', at=L_(hingeB), grip=.22, ax=L_(-ax)),
              dict(name='cape', on='chest', at=[-.55, 0, 1.4], x=.08, y=.10, z=.10, drag=.8, rate=2.9), dict(name='capeB', on='chest', at=[-.55, 0, 1.3], x=.10, y=.13, z=.16, drag=1.0, rate=2.4, ph=1.1)],
        gear=dict(head=dict(t=[-.35, 1.0, .1], b=[.9, .55], c=1.05, r=.95), sh=.85, arm=[1.0, 1.5, .5])))
    T = lambda P: F.tail(np.atleast_2d(np.asarray(P, float)) - A(0, 0, 1.5))                             # along the back from between the shoulders of the scorpion; its chain begins 1.5 further on, behind the last pair of legs
    X, Y, Z = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1); hd = lambda *P: F.headf(P); h1 = lambda *p: F.headf([p])[0]; rng = np.random.default_rng(3)
    def shade(k, gs, **o):                                                  # pieces that lie further from the light: the back and the tail are a darker red than the claws
        n = len(F.out); F.add(gs, **o)
        for q in F.out[n:]: q['k'] = np.where(q['k'] > .4, q['k'] + k, q['k'] + k * .5)
    # ---- what is under the plates: a wasted trunk, thin arms in sleeves, and the long low body it stands in
    torso = [loft([(-.02, 0, 1.75), (.04, 0, 1.1), (.08, 0, .4), (-.10, 0, -.5), (-.24, 0, -1.3), (-.18, 0, -2.3)], [(.46, .60), (.66, 1.02), (.66, .92), (.46, .56), (.50, .60), (.62, .78)], 22, up=X, col='main')]
    neck = [loft([(-.05, 0, 1.3), (.12, 0, 1.8), (.32, 0, 2.05)], [(.42, .5), (.34, .38), (.34, .38)], 16, up=X, col='main', on='neck')]
    AB = [(.55, 0, -2.62), (.10, 0, -2.80), (-.60, 0, -2.88), (-1.35, 0, -2.78)]; AR = [(.36, .60), (.62, .92), (.80, 1.14), (.88, 1.26)]
    front = [loft(AB, AR, 24, 20, up=Z, col='main', on='hips')]
    bz, bd, bw = [-.5, .6, 1.8, 3.0, 4.0, 4.9], [.86, .94, 1.0, .94, .80, .60], [1.22, 1.36, 1.42, 1.26, 1.0, .66]; D = lambda z: np.interp(z, bz, bd); W = lambda z: np.interp(z, bz, bw)
    back = [loft(T([(0, 0, z) for z in bz]), list(zip(bd, bw)), 24, 34, up=F.cx, col='main', on='tail')]
    cord = [loft(T([(0, 0, 4.4), (0, 0, 6), (0, 0, 10), (0, 0, 14.9)]), [.56, .52, .44, .34], 12, 44, col='main', on='tail')]
    arm = pair([loft([F.sh + A(0, -.35, .1), F.sh, one(F.up, 0, 0, .8), one(F.up, 0, 0, 1.6), F.el], [.42, .44, .34, .32, .31], 14, col='main', on='armL'), loft([F.el, one(F.fo, 0, 0, .5), one(F.fo, 0, 0, 1.7), F.ha], [.31, .30, .26, .22], 14, col='main', on='armL')])
    S = Skin(F.flesh(torso, vox=.075, smooth=3, keep='geo'))
    F.flesh(torso + neck + arm, vox=.06, smooth=4, tris=7000, soft=.25, long=.32, marks=[lambda P: -.05 * np.exp(-((((P[:, 2] + .15) * 3.2) % 1 - .5) / .16) ** 2) * (P[:, 2] < .5) * (P[:, 2] > -1.3) * (P[:, 0] > -.5),
        lambda P: (lambda Q: -.045 * np.exp(-((((Q @ F.dU) * 3.4 + .35 * np.sin(Q @ Y * 5)) % 1 - .5) / .17) ** 2) * (Q @ F.dU > .55) * (np.abs(P[:, 1]) > 1.2) * (Q @ F.dU < 2.1))(P * np.c_[np.ones(len(P)), np.where(P[:, 1] < 0, -1, 1), np.ones(len(P))] - F.sh)])      # folds in the sleeves
    F.flesh(front + back + cord, vox=.09, smooth=3, tris=5200, soft=.5, long=.45, paint=lambda P, N: [('dark', step(-.05, -.25, N[:, 2]) * (P[:, 0] > -3.2) * (P[:, 2] < -2.6))])      # shell colour below, where the plates part when he is thrown
    # ---- the back: tiles, each sliding under the one in front, with a flat top and flat flanks
    cut = np.array([-.35, .45, 1.25, 2.05, 2.85, 3.6, 4.25, 4.85])
    for i in range(7):
        w = math.radians([86, 92, 98, 104, 110, 116, 124][i]); z0, z1 = cut[i] - .10, cut[i + 1] + .16
        def f(u, v): a = (2 * u - 1) * w; z = z0 + (z1 - z0) * v; k = .03 + .17 * v ** 1.5 + .09 * abs(math.cos(a * 3)) ** 2 * v; return one(T, -(D(z) + k) * math.cos(a), (W(z) + k) * math.sin(a), z + .10 * math.cos(a) * v)
        shade(.25, crisp(shell(f, 13, 5, .11, col='dark', on='tail'), .028, 1))
        for q in (-.55, .55): p = f(.5 + q * .5, .93); o = one(T, 0, 0, z1); F.add(horn([p - unit(p - o) * .06, p + unit(p - o) * .16 + F.cd * .16], .075, 6, 4, col='main', on='tail'))
    for i in range(6):                                                      # and the belly, darker still
        z0, z1 = [-.10, .75, 1.55, 2.35, 3.1, 3.85][i], [.95, 1.75, 2.55, 3.3, 4.05, 4.75][i]
        shade(.30, crisp(shell(lambda u, v: (lambda a, z: one(T, (D(z) + .07 + .07 * v) * math.cos(a), (W(z) + .01 + .05 * v) * math.sin(a), z))((2 * u - 1) * 1.45, z0 + (z1 - z0) * v), 11, 4, .10, col='dark', on='tail'), .025, 1))
    # the shield over the shoulders of the scorpion, from behind the waist to the first tile
    C = spline(AB, 40); R = spline(AR, 40)
    def at(s, a, k): q = np.clip(s, 0, 1) * 39; i = min(int(q), 38); t = q - i; c = C[i] * (1 - t) + C[i + 1] * t; r = R[i] * (1 - t) + R[i + 1] * t; return c + Z * (r[0] + k) * math.cos(a) + Y * (r[1] + k) * math.sin(a)
    for s0, s1, w, k in ((.30, .74, 88, .03), (.66, 1.12, 90, .05)): shade(.20, crisp(shell(lambda u, v: at(s0 + (s1 - s0) * v + .05 * math.cos((2 * u - 1) * 1.5) * v, (2 * u - 1) * math.radians(w), k + .16 * v ** 1.4), 13, 5, .11, col='dark', on='hips'), .028, 1))
    shade(.30, crisp(shell(lambda u, v: at(.12 + 1.02 * v, math.pi + (2 * u - 1) * 1.5, .05 + .05 * v), 13, 7, .10, col='dark', on='hips'), .025, 1))
    for z0, z1, w, k in ((-3.55, -2.90, 1.45, .06), (-3.05, -2.35, 1.5, .12)): shade(.12, crisp(shell(lambda u, v: (lambda a, z: A(.05 + (.92 - .55 * max(0, -z - 2.7) + k) * math.cos(a), (.98 - .45 * max(0, -z - 2.7) + k) * math.sin(a), z + .12 * math.cos(a)))((2 * u - 1) * w, z1 + (z0 - z1) * v), 13, 4, .11, col='dark', on='hips'), .028, 1))
    def keel(u, v):                                                         # and one under the chin of it, seen when he is thrown on his back
        a = (2 * u - 1) * 1.5; p = A(.05 + .30 * math.cos(a), .72 * math.sin(a), -3.44 + .12 * math.cos(a)); p[0] += .22 * math.cos(a); return p * (1 - v) + at(.52, math.pi - a, .07) * v - Z * .16 * math.sin(math.pi * v) * math.cos(a)
    shade(.22, crisp(shell(keel, 13, 6, .11, col='dark', on='hips'), .028, 1))
    # ---- the legs: up to the knee and down again, three plates with the dark joints showing, and a claw
    cords = []
    for i, k in enumerate(LEGS):
        n = f"leg{i or ''}L"; sd = unit(np.cross(k[1] - k[0], k[2] - k[1])); cords += [loft([k[0] - A(0, .25, .05), k[0], (k[0] + k[1]) / 2, k[1]], [.22, .24, .17, .17], 10, col='main', on=n), loft([k[1], (k[1] + k[2]) / 2, k[2]], [.17, .14, .13], 10, col='main', on=n), loft([k[2], (k[2] + k[3]) / 2, k[3]], [.13, .11, .09], 10, col='main', on=n)]
        def plate(a, b, r0, r1, r2, bow, s=.12, e=.90): t = b - a; o = unit(np.cross(sd, t)); o = o if o[2] > 0 else -o; return crisp(loft([a + t * s, a + t * (s + .10) + o * bow * .5, a + t * (s + .5 * (e - s)) + o * bow, a + t * (e - .10) + o * bow * .4, a + t * e], [r0 * .80, r0, r1, r2, r2 * .84], 7, 9, up=o, cap=0, col='dark', on=n), .025, 1)
        kn = [lathe([(r * .45, -r * .85), (r * .9, -r * .6), (r, 0), (r * .9, r * .6), (r * .45, r * .85)], p, sd, 12, col='dark', on=n) for p, r in ((k[1], .195), (k[2], .150))]
        sp = [horn([k[a] + (k[a + 1] - k[a]) * q + o * .16, k[a] + (k[a + 1] - k[a]) * (q + .10) + o * .36], .06, 6, 4, col='main', on=n) for a, q, o in ((0, .78, Z), (1, .55, unit(A(k[1][0] - k[0][0], 1.2, .3))))]
        claw = [horn([k[3] - unit(k[4] - k[3]) * .12, (k[3] + k[4]) / 2 + A(0, .02, .07), k[4]], .115, 8, 6, col='dark', on=n), horn([k[3], k[3] * .55 + k[4] * .45 - A(0, 0, .16) + (k[3] - k[4]) * A(.5, .5, 0)], .07, 6, 4, col='dark', on=n)]
        F.add(pair([plate(k[0], k[1], .24, .29, .22, .05, .06, .93), plate(k[1], k[2], .20, .24, .165, .06, .07, .93), plate(k[2], k[3], .155, .172, .125, .03, .07, .98), ball(k[0], .28, None, 'dark', n, 12)] + kn + sp + claw))
    F.flesh(pair(cords), vox=.05, smooth=1, tris=6400, soft=.2, long=.30, wblur=1)
    # ---- the tail: barrels on a cord, each waisted where the next one turns in it
    N_, LEN = F.rig['chain']['n'], F.rig['chain']['len']; jt = lambda z: f"chain{int(round(np.clip((z - 1.5) / LEN, 0, 1) * (N_ - 1)))}"; o = one(T, 0, 0, 0); td, tx = F.cd, F.cx; z = 4.62
    for i, (L, r) in enumerate(zip([1.62, 1.68, 1.72, 1.74, 1.74, 1.70], [.74, .70, .66, .62, .58, .54])):
        g = jt(z + L / 2); p = one(T, 0, 0, z)
        shade(.24, crisp(lathe([(r * .55, .06), (r * .84, .10), (r * 1.0, .30), (r * 1.10, L * .55), (r * 1.13, L - .24), (r * 1.0, L - .06), (r * .60, L - .02)], p, td, 9, (1.0, .96), col='dark', on=g, x=tx), .035, 1))
        F.add(lathe([(r * .60, -.16), (r * .86, -.10), (r * .92, .0), (r * .86, .10), (r * .60, .16)], p, td, 18, col='main', on=jt(z)))
        F.add([horn(T([(r * a * .96, s * r * b * .96, z + L * q), (r * a * 1.40 + .10, s * (r * b * 1.40), z + L * q + .20)]), .10, 6, 6, col='main', on=g, sharp=.9) for s in (-1, 1) for a, b, q in ((.92, .55, .84), (.98, .30, .50), (.30, 1.02, .72))]); z += L
    # the bulb hangs from the last barrel, lit from inside, and its needle hooks forward
    g = jt(z); bulb = T([(0, 0, z - .05), (-.16, 0, z + .34), (-.62, 0, z + .74), (-1.18, 0, z + .92), (-1.70, 0, z + .98), (-2.12, 0, z + 1.18), (-2.44, 0, z + 1.60), (-2.58, 0, z + 2.20)])
    BR = [.34, .50, .66, .62, .42, .25, .13, .006]; F.flesh([loft(bulb, BR, 18, 46, up=tx, col='acc', on=g)], vox=.045, smooth=2, tris=2200, long=.4)
    bc, br = spline(bulb, 61), spline(BR, 61)[:, 0]
    for th, a, b, w in ((.05, 12, 34, .085), (.62, 14, 31, .06), (-.55, 14, 30, .06)):
        ix = np.linspace(a, b, 9).astype(int); tn = np.gradient(bc, axis=0); P = []
        for q in ix: u = unit(tn[q]); e1 = unit(Y - u * u[1]); e2 = np.cross(u, e1); P.append(bc[q] + (e1 * math.cos(th) + e2 * math.sin(th)) * br[q] * .985)
        F.add(pair([loft(P, [(.03, w * math.sin(math.pi * min(1, .06 + .94 * i / 8)) ** .7 + .008) for i in range(9)], 8, 16, up=Y, sec='lens', cap=0, col='glow', on=g)]))
    # ---- plates on the trunk: a breast of two, ribs, and the skirt where man becomes scorpion
    def girdle(a0, a1, z0, z1, l0, l1, rise=0, nu=8, col='dark', nv=4, on='body'):
        def f(u, v): a = a0 + (a1 - a0) * u; q = z0 + (z1 - z0) * v + rise * u; d = A(math.cos(a), math.sin(a), 0); return S.out((.04 - .28 * float(step(.4, -1.2, q)), 0, q), d, 3, .5) + d * (l0 + (l1 - l0) * v)
        return crisp(shell(f, nu, nv, .09, col=col, on=on), .022, 1)
    F.add(pair(girdle(.05, 1.5, 1.28, .42, .05, .17, .06, 9)))
    for i, (z0, z1) in enumerate(((.48, .12), (.18, -.18), (-.12, -.48))): F.add(pair(girdle(.06, 1.35 - .1 * i, z0, z1, .05, .13, .16)))
    for i, (z0, z1) in enumerate(((-.60, -.98), (-.90, -1.28), (-1.20, -1.62))): F.add(girdle(-1.3, 1.3, z0, z1, .03, .10, 0, 13, 'main'))
    for q, w, l in ((-62, 26, .95), (62, 26, .95), (-30, 24, 1.10), (30, 24, 1.10), (0, 20, 1.30)):
        a, b = math.radians(q), math.radians(w)
        def tas(u, v): t = a + b * (2 * u - 1) * (1 - .55 * v ** 2); zz = -1.52 - l * v + .22 * v * abs(2 * u - 1); d = A(math.cos(t), math.sin(t), 0); return A(-.14, 0, zz) + d * (np.interp(zz, [-2.9, -1.5], [1.22, .66]) + .08 * math.cos((2 * u - 1) * 1.5)) * A(1.0, 1.12, 1)
        F.add(crisp(shell(tas, 9, 6, .11, 0, 'acc', 'dark', 'belly'), .025, 1))
    for y, l in ((.30, .62), (.78, .52)): F.add(pair([horn([(.95 - y * .3, y, -2.75), (1.12 - y * .3, y * 1.02, -3.05), (1.08 - y * .3, y * .96, -2.95 - l)], .17, 9, 8, col='dark', on='hips')]))
    # ---- the arms: a round shoulder cap edged in bronze, a bare sleeve, and a gauntlet that swells into the claw
    def cap(R, e0, e1, wide, on, rim='acc'):
        def f(u, v): p = math.radians(wide * (u - .5) * 2); e = math.radians(e0 + (e1 - e0) * v); return F.sh + A(math.sin(p), math.cos(p) * math.sin(e), math.cos(p) * math.cos(e)) * R
        return shell(f, 13, 7, .10, .04, rim, 'dark', on)
    F.add(pair(cap(.76, -20, 62, 62, 'halfL') + cap(.62, 42, 98, 54, 'halfL:.5+upL:.5')))
    fd, fx, fy = F.dF, one(F.fo, 1, 0, 0) - F.el, one(F.fo, 0, 1, 0) - F.el
    gaunt = [crisp(loft(F.fo([(0, 0, .22), (.02, 0, .55), (.06, 0, 1.2), (.06, 0, 1.85), (.02, 0, 2.2)]), [(.35, .32), (.46, .41), (.50, .45), (.43, .39), (.34, .32)], 8, 12, up=fx, col='dark', on='foL'), .03, 1), crisp(loft(F.up([(0, 0, 1.30), (.02, 0, 1.55), (.0, 0, 1.88)]), [.36, .41, .36], 8, 8, col='dark', on='upL'), .03, 1)]
    gaunt += [band(F.el, fd, 2.18, .33, 'foL', .06, .05), crisp(loft(F.fo([(.04, 0, .62), (.02, 0, .30), (.0, 0, .02)]), [(.44, .40), (.50, .45), (.56, .50)], 8, 5, up=fx, cap=0, col='dark', on='foL'), .03, 1)] + [horn(F.fo([(.42 * math.cos(a), .40 * math.sin(a), .20), (.66 * math.cos(a), .62 * math.sin(a), -.10), (.80 * math.cos(a), .74 * math.sin(a), -.48)]), .13, 8, 7, col='dark', on='foL') for a in (-.75, 0, .75)]
    uo = unit(Z - fd * fd[2]); so = np.cross(fd, uo); fp = lambda q, r, s=0: F.el + fd * q + uo * r + so * s
    gaunt += [horn([fp(q, .36, s), fp(q - .10, .62, s * 1.5), fp(q - .32, .84, s * 1.9)], .12, 8, 7, col='dark', on='foL') for q, s in ((.50, .12), (1.05, -.10), (1.60, .10))]; F.add(pair(gaunt))
    # the claw: a palm like a seed pod, a long finger above and one below, each on a pin
    hx, hy, hz = (one(hand, *e) - F.ha for e in np.eye(3)); H_ = lambda *P: hand(np.array(P, float))
    SQ = lambda P, r, n, on, col='dark', m=10, sec='round', w=.03: crisp(loft(H_(*P), r, n, m, up=hz, sec=sec, cap=.35, col=col, on=on), w, 1)
    claw = [SQ([(-.10, 0, 0), (.15, 0, .02), (.55, 0, .03), (.95, 0, .06), (1.28, 0, .12)], [(.27, .25), (.46, .36), (.64, .46), (.58, .42), (.34, .30)], 8, 'handL', m=9, w=.04), SQ([(.10, 0, .34), (.55, 0, .60), (1.02, 0, .56)], [(.08, .14), (.12, .22), (.08, .12)], 8, 'handL', m=6),
        SQ([(.92, 0, .24), (1.30, 0, .45), (1.85, 0, .66), (2.42, 0, .70)], [(.33, .28), (.36, .27), (.30, .22), (.225, .17)], 7, 'clawL'), SQ([(2.20, 0, .69), (2.62, 0, .66), (3.15, 0, .40), (3.62, 0, -.10)], [(.17, .13), (.195, .145), (.13, .10), (.012, .012)], 7, 'clawL', 'acc'),
        SQ([(.68, 0, -.26), (1.08, 0, -.58), (1.62, 0, -.84), (2.08, 0, -.90)], [(.27, .25), (.30, .24), (.24, .19), (.185, .15)], 7, 'thumbL'), SQ([(1.90, 0, -.89), (2.28, 0, -.88), (2.80, 0, -.64), (3.22, 0, -.20)], [(.14, .11), (.16, .125), (.11, .09), (.012, .012)], 7, 'thumbL', 'acc')]; F.add(pair(claw))
    pinp = lambda p, r: lathe([(.05, -r - .04), (.15, -r - .02), (.17, -r + .05), (.17, r - .05), (.15, r + .02), (.05, r + .04)], p, hy, 14, col='acc', on='handL')
    F.add(pair([pinp(hingeA, .40), pinp(hingeB, .38)] + [horn(H_((x, 0, q), (x + .06, 0, q - .22)), .08, 6, 4, col='main', on='clawL') for x, q in ((1.75, .40), (2.12, .48), (2.48, .50))] + [horn(H_((x, 0, q), (x + .04, 0, q + .20)), .075, 6, 4, col='main', on='thumbL') for x, q in ((1.5, -.62), (1.85, -.72), (2.2, -.74))] + [horn(H_((.55, -.34, -.10), (.95, -.62, -.30), (1.45, -.62, -.52)), .20, 9, 9, col='dark', on='handL')]))
    # ---- the face in the hood: a mask of plates, ridged over the forehead, two lit slits under a hard brow, long jaws at the sides
    skull = [loft(hd((-.35, 0, .05), (.12, 0, .12), (.44, 0, .04), (.66, 0, -.22)), [(.40, .42), (.48, .46), (.38, .36), (.18, .18)], 20, col='dark', on='head')]
    F.flesh(skull, vox=.045, smooth=2, tris=1200, long=.4)
    def fore(k):                                                            # bands lapping up over the forehead, dipping to the nose
        def f(u, v): a = (2 * u - 1) * (1.15 - .10 * k); e = .42 + .27 * (k + v * 1.18); r = .53 + .03 * (1 - v); return h1(.08 + r * math.cos(a) * math.cos(e * .92) * 1.05, r * math.sin(a) * (1.02 - .12 * k), .10 + .60 * math.sin(e) - .16 * math.cos(a * 1.35) * (1 - .25 * k))
        return crisp(shell(f, 11, 4, .07, col='dark', on='head'), .02, 1)
    F.add(*[fore(k) for k in (3, 2, 1, 0)])
    brow = [crisp(bar([(h1(.70, .06, .10), .07, .06, .07), (h1(.645, .26, .20), .085, .07, .07), (h1(.44, .50, .33), .07, .05, .06), (h1(.28, .60, .37), .03, .02, .03)], h1(1, 0, -.55) - F.hd, .4, col='dark', on='head'), .018)]
    cheek = [crisp(bar([(h1(.62, .13, -.10), .06, .05, .05), (h1(.52, .36, -.13), .11, .06, .06), (h1(.28, .53, -.06), .12, .06, .06)], (0, .25, 1), .4, col='dark', on='head'), .018), crisp(loft(hd((.18, .52, -.10), (.42, .50, -.38), (.66, .34, -.62), (.76, .16, -.80)), [(.15, .10), (.16, .10), (.12, .08), (.02, .02)], 7, 10, up=X, col='dark', on='fangL'), .02, 1)]
    F.add(pair([loft(hd((.665, .11, .02), (.625, .24, .06), (.53, .37, .15), (.44, .455, .22)), [(.018, .02), (.062, .05), (.055, .05), (.01, .012)], 10, 10, up=Z, col='glow', on='head')] + brow + cheek + [horn(hd((.62, .13, -.28), (.72, .14, -.46), (.70, .06, -.74)), .085, 8, 8, on='fangL')]))
    F.add(crisp(bar([(h1(.60, 0, .30), .05, .06, .06), (h1(.72, 0, .06), .075, .07, .06), (h1(.77, 0, -.16), .06, .05, .05), (h1(.70, 0, -.30), .03, .03, .03)], Y, .5, col='dark', on='head'), .018))
    # ---- the hood, the shawl under it, and what the wind has left of the cape
    HX, HR, HH, HZ = [.62, .32, -.12, -.58, -.98, -1.30], [.62, .76, .84, .74, .40, .04], [.70, .90, .99, .86, .48, .04], [.09, .10, .11, .10, .20, .50]
    def hood(u, v):
        a = (2 * u - 1) * math.radians(142 + 34 * min(1, v * 1.6)); q = v * 5; g = lambda T_: np.interp(q, range(6), T_); s_, c_ = math.sin(a), math.cos(a); k = .035 * math.sin(a * 7 + 1.2 * v) * math.sin(math.pi * v) * (1 + abs(a)); low = max(0, -c_)
        return h1(g(HX) - .10 * low * (1 - v) + .10 * max(0, c_) ** 4 * (1 - v) ** 2, (g(HR) + k) * s_ * (1 - .22 * low), g(HZ) + (g(HH) + k) * c_)
    F.add(shell(hood, 37, 16, .09, .045, 'main', 'main', 'head'))
    J = rng.random(30)
    def cowl(u, v): a = .06 + (2 * math.pi - .12) * u; c_, s_ = math.cos(a), math.sin(a); r = .66 + (.62 + .36 * abs(s_) ** 2) * v ** .8; q = 1.80 - .28 * v - (.80 + .34 * J[int(u * 29.99)] - .20 * max(0, c_) ** .5) * v ** 2; k = (.075 * math.cos(a * 9 + v * 2.5) + .04 * math.cos(a * 17)) * v; return A(-.02 + (r + k) * .92 * c_ + .10 * c_, (r + k) * 1.08 * s_, q)
    F.add(shell(cowl, 61, 10, .08, 0, col='main', on='chest'))
    for r, z0, dip, th, ph in ((.70, 1.82, .22, .15, 0), (.84, 1.62, .34, .15, 1.4), (.96, 1.45, .40, .12, 2.6)):      # wound twice round the neck
        F.add(loft([A(.02 + r * math.cos(a) * 1.0, r * math.sin(a) * 1.02, z0 - dip * max(0, math.cos(a)) ** 1.5 + .05 * math.sin(a * 2 + ph)) for a in np.linspace(math.pi, 3 * math.pi, 33)], [(th * (1 + .22 * math.sin(3 * q + ph)), th * .62) for q in np.linspace(0, 6.28, 33)], 9, 64, up=Z, cap=0, col='main', on='chest'))
    def rag(y0, w, L, lift, on, seed, n=13, m=13):
        r_ = np.random.default_rng(seed); J = r_.random(n)
        def f(u, v): s = 2 * u - 1; t = v * (1 - .30 * J[int(round(u * (n - 1)))] * v ** 5); return A(-.62 - L * t, y0 + s * w * (1 + .10 * t) + .12 * math.sin(t * 5 + seed), 1.45 + lift * t - .55 * math.sin(t * 2.4) + .20 * math.sin(t * 6 + s * 1.2 + seed) * t + .13 * math.cos(s * 5) * (1 - t * .3))
        return shell(f, n, m, .07, 0, col='main', on=on)
    F.add(rag(.25, 1.0, 2.6, .55, 'cape', 1), rag(-.35, .75, 3.5, 1.0, 'capeB', 4, 11))
    F.add(lathe([(.02, .13), (.10, .12), (.13, .07), (.24, .06), (.29, .10), (.33, .04), (.30, -.06), (.04, -.08)], (1.24, .0, .92), (1, 0, .22), 22, col='acc', on='chest'), lathe([(.02, .165), (.05, .15), (.07, .10)], (1.24, 0, .92), (1, 0, .22), 12, col='glow', on='chest'))
    return F
