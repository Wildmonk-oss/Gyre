"""Stingshade: a scorpion, all of it, with a thin hooded killer grown out of the front where its head should be.
From life: the back is a row of plates that lap like tiles, wide in the middle, and it curls up without a break into the tail; eight legs that go up to the knee and
then down, so the body hangs between them; arms that end in one long finger above and one below; a tail of barrels, each a little thinner than the last, and a bulb
with a hooked needle. The shell is `dark` (crimson in his own colours) and the cloth `main` (near black). He wears a hood, a rag of a cape, and the pin that holds them.
The hips are the scorpion's front half. The tail's chain already begins in the middle of the back, so the back bends with it."""
from kit import *
from bull import Skin
from parts import band
from kit import crisp
import chunky as ch

# hip, knee, ankle, the point it stands on, the end of its claw; from the front pair back
LEGS = [[A(.45, .85, -3.05), A(1.02, 2.10, -2.10), A(1.12, 2.66, -3.95), A(1.32, 2.94, -5.45), A(1.68, 3.16, -5.78)],
        [A(-.55, 1.05, -3.10), A(-.48, 2.52, -2.12), A(-.50, 3.02, -4.00), A(-.43, 3.32, -5.45), A(-.22, 3.66, -5.78)],
        [A(-1.65, 1.10, -2.95), A(-2.10, 2.46, -1.95), A(-2.26, 2.95, -3.90), A(-2.38, 3.24, -5.45), A(-2.40, 3.62, -5.78)],
        [A(-2.85, 1.05, -2.50), A(-3.60, 2.12, -1.50), A(-3.86, 2.62, -3.60), A(-4.12, 2.90, -5.45), A(-4.32, 3.24, -5.78)]]
ROLL = rot(26, 0, 0)

def build():
    base = dict(u=2.15, f=2.3, sh=[.10, 1.28, .85], rest=[1.6, 3.1, -1.7], head=[.40, 2.05])
    G = Fighter('x', dict(base, r0=.42, r1=.34)); HK = .72; hand = lambda P: G.hand(np.atleast_2d(np.asarray(P, float)) * HK @ ROLL.T); one = lambda f, *p: f([p])[0]; ax = unit(one(hand, 0, 1, 0) - G.ha); L_ = lambda v: [round(float(q), 4) for q in v]
    hingeA, hingeB = one(hand, 1.05, 0, .30), one(hand, .85, 0, -.34)
    F = Fighter('scorpion', dict(base, feet=.30, tall=.35, aside=6.2, wide=1.3, stoop=.42, whirl=.5, panel=.92, r0=.42, r1=.34, r2=.30, tor=dict(w=1.3, d=1.0, h=2.6),
        stance=[.02, .14, 0, 6.15, [2.35, -2.95, 3.3], [2.75, 2.55, 3.45], .10],
        spine=[[-1.1, 0, -2.9], [-.2, 0, -1.5]], legs=[dict(zip(('hip', 'knee', 'ankle', 'ball'), [p.tolist() for p in k]), heel=0) for k in LEGS],
        chain=dict(kind='sting', back=.01, at=[-2.65, 0, -2.10], dir=[-.90, 0, .43], up=[-.43, 0, -.90], len=15.9, n=28),
        hang=[dict(name='fangL', on='head', at=[1.0, .16, 1.8], jaw=.30, ax=[0, .35, .94]), dict(name='clawL', on='handL', at=L_(hingeA), grip=.17, ax=L_(ax)), dict(name='thumbL', on='handL', at=L_(hingeB), grip=.22, ax=L_(-ax)),
              dict(name='cape', on='chest', at=[-.55, 0, 1.4], x=.05, y=.07, z=.06, drag=.5, rate=2.9), dict(name='cape2', on='cape', at=[-1.45, .2, 1.55], x=.08, y=.12, z=.10, drag=.8, rate=2.9, ph=-.9), dict(name='cape3', on='cape2', at=[-2.35, .3, 1.6], x=.12, y=.18, z=.16, drag=1.1, rate=2.9, ph=-1.8),
              dict(name='capeB', on='chest', at=[-.55, 0, 1.3], x=.06, y=.08, z=.08, drag=.6, rate=2.4, ph=1.1), dict(name='capeB2', on='capeB', at=[-1.7, -.3, 1.75], x=.09, y=.13, z=.13, drag=.9, rate=2.4, ph=.2), dict(name='capeB3', on='capeB2', at=[-2.9, -.4, 2.3], x=.14, y=.20, z=.20, drag=1.2, rate=2.4, ph=-.7),
              dict(name='tasL', on='hips', at=[.35, .62, -1.55], x=.05, y=.03, drag=.35, rate=2.6, ph=.6), dict(name='tasF', on='hips', at=[.62, 0, -1.55], y=.05, drag=.4, rate=2.2)],
        gear=dict(head=dict(t=[-.35, 1.0, .1], b=[.9, .55], c=1.05, r=.95), sh=.85, arm=[1.0, 1.5, .5])))
    T = lambda P: F.tail(np.atleast_2d(np.asarray(P, float)) - A(0, 0, 1.5))                             # along the back from between the shoulders of the scorpion; its chain begins 1.5 further on, behind the last pair of legs
    X, Y, Z = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1); hd = lambda *P: F.headf(P); h1 = lambda *p: F.headf([p])[0]; rng = np.random.default_rng(3)
    def shade(k, gs, **o):                                                  # pieces that lie further from the light: the back and the tail are a darker red than the claws
        n = len(F.out); F.add(gs, **o)
        for q in F.out[n:]: q['k'] = np.where(q['k'] > .4, q['k'] + k, q['k'] + k * .5)
    # the small things, made of few faces so that there can be many: a faceted rivet, a thorn, and rivets set in the face of a plate
    stud = lambda p, d, r, col, on: lathe([(r * 1.15, -r * .8), (r * 1.15, r * .2), (r * .6, r * .75)], p, d, 6, col=col, on=on)
    thorn = lambda p, d, r, L, on, col='main', n=5: lathe([(r, -r * .7), (r * .92, 0), (r * .5, L * .5), (.012, L)], p, unit(d), n, col=col, on=on)
    def studs(f, uv, lift, r, col, on): at = ch.face_ow(f, lift); return [stud(p - m * r * .2, m, r, col, on) for p, m in (at(u, v) for u, v in uv)]
    # ---- what is under the plates: a wasted trunk, thin arms in sleeves, and the long low body it stands in
    torso = [loft([(-.02, 0, 1.75), (.04, 0, 1.1), (.08, 0, .4), (-.10, 0, -.5), (-.24, 0, -1.3), (-.18, 0, -2.3)], [(.48, .62), (.74, 1.14), (.72, 1.0), (.50, .62), (.54, .66), (.66, .82)], 22, up=X, col='main')]
    neck = [loft([(-.05, 0, 1.3), (.12, 0, 1.8), (.32, 0, 2.05)], [(.42, .5), (.34, .38), (.34, .38)], 16, up=X, col='main', on='neck')]
    AB = [(.55, 0, -2.62), (.10, 0, -2.80), (-.60, 0, -2.88), (-1.35, 0, -2.78)]; AR = [(.36, .60), (.62, .92), (.80, 1.14), (.88, 1.26)]
    front = [loft(AB, AR, 24, 20, up=Z, col='main', on='hips')]
    bz, bd, bw = [-.5, .6, 1.8, 3.0, 4.0, 4.9], [.86, .94, 1.0, .94, .80, .60], [1.22, 1.36, 1.42, 1.26, 1.0, .66]; D = lambda z: np.interp(z, bz, bd); W = lambda z: np.interp(z, bz, bw)
    back = [loft(T([(0, 0, z) for z in bz]), list(zip(bd, bw)), 24, 34, up=F.cx, col='main', on='tail')]
    cord = [loft(T([(0, 0, 4.4), (0, 0, 6), (0, 0, 10), (0, 0, 14.9)]), [.66, .62, .54, .42], 12, 44, col='main', on='tail')]
    arm = pair([loft([F.sh + A(0, -.35, .1), F.sh, one(F.up, 0, 0, .8), one(F.up, 0, 0, 1.6), F.el], [.50, .54, .43, .38, .36], 14, col='main', on='armL'), loft([F.el, one(F.fo, 0, 0, .5), one(F.fo, 0, 0, 1.7), F.ha], [.40, .38, .33, .28], 14, col='main', on='armL')])
    S = Skin(F.flesh(torso, vox=.075, smooth=3, keep='geo'))
    F.kind = 'cloth'                                                        # what these surfaces are made of: he is wrapped in black cloth under the plates
    F.flesh(torso + neck + arm, vox=.06, smooth=4, tris=5400, soft=.25, long=.32, marks=[lambda P: -.05 * np.exp(-((((P[:, 2] + .15) * 3.2) % 1 - .5) / .16) ** 2) * (P[:, 2] < .5) * (P[:, 2] > -1.3) * (P[:, 0] > -.5),
        lambda P: (lambda Q: -.045 * np.exp(-((((Q @ F.dU) * 3.4 + .35 * np.sin(Q @ Y * 5)) % 1 - .5) / .17) ** 2) * (Q @ F.dU > .55) * (np.abs(P[:, 1]) > 1.2) * (Q @ F.dU < 2.1))(P * np.c_[np.ones(len(P)), np.where(P[:, 1] < 0, -1, 1), np.ones(len(P))] - F.sh)])      # folds in the sleeves
    F.kind = dict(main='leather', dark='shell')                             # the scorpion's own body between its plates: a tough dark hide
    F.flesh(front + back + cord, vox=.09, smooth=3, tris=2800, soft=.5, long=.45, paint=lambda P, N: [('dark', step(-.05, -.25, N[:, 2]) * (P[:, 0] > -3.2) * (P[:, 2] < -2.6))])      # shell colour below, where the plates part when he is thrown
    # ---- the back: tiles, each sliding under the one in front, with a flat top and flat flanks
    F.kind = dict(dark='shell', main='horn', acc='metal')                   # plates of lacquered shell; every black thorn and hook is horn
    cut = np.array([-.35, .75, 1.85, 2.9, 3.9, 4.85])                       # five broad tiles
    for i in range(5):
        w = math.radians([88, 96, 104, 112, 122][i]); z0, z1 = cut[i] - .12, cut[i + 1] + .24
        def f(u, v): a = (2 * u - 1) * w; z = z0 + (z1 - z0) * v; k = .08 + .24 * v ** 1.5; return one(T, -(D(z) + k) * math.cos(a), (W(z) + k) * math.sin(a), z + .10 * math.cos(a) * v)
        # each tile is one designed plate: a thick raised border along its flanks and trailing edge, a sunk field, a keel down the middle and one growth line cut across it
        shade(.25, ch.plate(ch.relief_ow(f, .10, .075, .02, .10, .05, (.10, .80), cuts=((.42, .10),), cd=.05, cw=.03, sides=(1, 1, 0, 1)), 21, 12, .24, .16, col='dark', on='tail'))
        for q in (-.5, .5): p = f(.5 + q * .5, .84); o = one(T, 0, 0, z1); F.add(horn([p - unit(p - o) * .10, p + unit(p - o) * .46 + F.cd * .30], .20, 8, 5, col='main', on='tail'))
    for i in range(4):                                                      # and the belly, darker still
        z0, z1 = [-.10, 1.1, 2.3, 3.5][i], [1.35, 2.55, 3.75, 4.75][i]
        shade(.30, shell(lambda u, v: (lambda a, z: one(T, (D(z) + .07 + .09 * v) * math.cos(a), (W(z) + .01 + .07 * v) * math.sin(a), z))((2 * u - 1) * 1.45, z0 + (z1 - z0) * v), 9, 3, .20, col='dark', on='tail'))      # plain bent sheets: nobody sees under him
    # the shield over the shoulders of the scorpion, from behind the waist to the first tile
    C = spline(AB, 40); R = spline(AR, 40)
    def at(s, a, k): q = np.clip(s, 0, 1) * 39; i = min(int(q), 38); t = q - i; c = C[i] * (1 - t) + C[i + 1] * t; r = R[i] * (1 - t) + R[i + 1] * t; return c + Z * (r[0] + k) * math.cos(a) + Y * (r[1] + k) * math.sin(a)
    for s0, s1, w, k in ((.30, .74, 88, .03), (.66, 1.12, 90, .05)): shade(.20, ch.plate(lambda u, v: at(s0 + (s1 - s0) * v + .05 * math.cos((2 * u - 1) * 1.5) * v, (2 * u - 1) * math.radians(w), k + .16 * v ** 1.4), 13, 5, .22, .20, col='dark', on='hips'))
    shade(.30, shell(lambda u, v: at(.12 + 1.02 * v, math.pi + (2 * u - 1) * 1.5, .05 + .05 * v), 11, 5, .22, col='dark', on='hips'))
    for z0, z1, w, k in ((-3.55, -2.90, 1.45, .06), (-3.05, -2.35, 1.5, .12)): shade(.12, ch.plate(lambda u, v: (lambda a, z: A(.05 + (.92 - .55 * max(0, -z - 2.7) + k) * math.cos(a), (.98 - .45 * max(0, -z - 2.7) + k) * math.sin(a), z + .12 * math.cos(a)))((2 * u - 1) * w, z1 + (z0 - z1) * v), 13, 4, .22, .20, col='dark', on='hips'))
    def keel(u, v):                                                         # and one under the chin of it, seen when he is thrown on his back
        a = (2 * u - 1) * 1.5; p = A(.05 + .30 * math.cos(a), .72 * math.sin(a), -3.44 + .12 * math.cos(a)); p[0] += .22 * math.cos(a); return p * (1 - v) + at(.52, math.pi - a, .07) * v - Z * .16 * math.sin(math.pi * v) * math.cos(a)
    shade(.22, shell(keel, 11, 5, .22, col='dark', on='hips'))
    # ---- the legs: up to the knee and down again, three plates with the dark joints showing, and a claw
    cords = []
    for i, k in enumerate(LEGS):
        n = f"leg{i or ''}L"; sd = unit(np.cross(k[1] - k[0], k[2] - k[1])); cords += [loft([k[0] - A(0, .25, .05), k[0], (k[0] + k[1]) / 2, k[1]], [.30, .33, .25, .24], 10, col='main', on=n), loft([k[1], (k[1] + k[2]) / 2, k[2]], [.24, .20, .18], 10, col='main', on=n), loft([k[2], (k[2] + k[3]) / 2, k[3]], [.18, .15, .12], 10, col='main', on=n)]
        def plate(a, b, r0, r1, r2, bow, s=.12, e=.90): t = b - a; o = unit(np.cross(sd, t)); o = o if o[2] > 0 else -o; return crisp(loft([a + t * s, a + t * (s + .10) + o * bow * .5, a + t * (s + .5 * (e - s)) + o * bow, a + t * (e - .10) + o * bow * .4, a + t * e], [r0 * .80, r0, r1, r2, r2 * .84], 6, 6, up=o, sec='keel', cap=.5, col='dark', on=n), .04, 1)      # six flat faces and a ridge along the top
        kn = [lathe([(r * .45, -r * .85), (r * .9, -r * .6), (r, 0), (r * .9, r * .6), (r * .45, r * .85)], p, sd, 8, col='dark', on=n) for p, r in ((k[1], .31), (k[2], .23))]
        ko = unit(A(k[1][0] - k[0][0], 1.2, 0)); sp = [horn([k[1] + Z * .10, k[1] + Z * .52 + ko * .16, k[1] + Z * .92 + ko * .46], .19, 8, 7, col='main', on=n)]      # one long hooked thorn on each knee
        sp += [thorn(k[a] + (k[a + 1] - k[a]) * q + o * r0, o + unit(k[a + 1] - k[a]) * .3, .13, .58, n, n=6) for a, q, o, r0 in ((0, .52, Z, .28), (1, .52, unit(A(k[1][0] - k[0][0], 1.2, .3)), .17))]      # and one big one on the thigh and one on the shin: few, and seen from across the floor
        for g_ in sp: g_.mat = 'horn'
        claw = [horn([k[3] - unit(k[4] - k[3]) * .12, (k[3] + k[4]) / 2 + A(0, .02, .07), k[4]], .18, 7, 4, col='dark', on=n), horn([k[3], k[3] * .55 + k[4] * .45 - A(0, 0, .16) + (k[3] - k[4]) * A(.5, .5, 0)], .11, 6, 3, col='dark', on=n)]
        for g_ in claw: g_.mat = 'claw'
        F.add(pair([plate(k[0], k[1], .36, .44, .33, .06, .06, .90), plate(k[1], k[2], .32, .40, .28, .07, .09, .91), plate(k[2], k[3], .27, .30, .20, .03, .09, .98), ball(k[0], .40, None, 'dark', n, 7)] + kn + sp + claw))
    F.kind = 'leather'; F.flesh(pair(cords), vox=.05, smooth=1, tris=1700, soft=.2, long=.40, wblur=1); F.kind = dict(dark='shell', main='horn', acc='metal')
    # ---- the tail: barrels on a cord, each waisted where the next one turns in it
    N_, LEN = F.rig['chain']['n'], F.rig['chain']['len']; jt = lambda z: f"chain{int(round(np.clip((z - 1.5) / LEN, 0, 1) * (N_ - 1)))}"; o = one(T, 0, 0, 0); td, tx = F.cd, F.cx; z = 4.62
    for i, (L, r) in enumerate(zip([1.62, 1.68, 1.72, 1.74, 1.74, 1.70], [.88, .84, .79, .74, .69, .64])):
        g = jt(z + L / 2); p = one(T, 0, 0, z)
        shade(.24, lathe([(r * .50, .03), (r * .84, .07), (r * 1.0, .22), (r * 1.08, L * .5), (r * 1.14, L - .40), (r * 1.08, L - .16), (r * .88, L - .04), (r * .55, L - .0)], p, td, 18, (1.0, .96), col='dark', on=g, x=tx))
        # each barrel: four hard keels along it, and a cut lip round its wide end
        ty = np.cross(td, tx); br_ = lambda h: float(np.interp(h, [.22, L * .5, L - .40, L - .16], [r, r * 1.08, r * 1.14, r * 1.08])); hs = np.linspace(.26, L - .30, 4)
        shade(.24, [ch.rib_ow([p + td * h + (tx * math.cos(a) + ty * .96 * math.sin(a)) * br_(h) for h in hs], tx * math.cos(a) + ty * math.sin(a), .07, .085, 'dark', g, ends=.22) for a in (-1.25, -.45, .45, 1.25)] + [crisp(lathe([(r * 1.10, L - .36), (r * 1.19, L - .32), (r * 1.19, L - .22), (r * 1.08, L - .17)], p, td, 18, (1.0, .96), col='dark', on=g, x=tx), .02, 1)])
        F.kind = 'leather'; F.add(lathe([(r * .50, -.24), (r * .78, -.17), (r * .86, .0), (r * .78, .17), (r * .50, .24)], p, td, 18, col='main', on=jt(z))); F.kind = dict(dark='shell', main='horn', acc='metal')
        F.add([horn(T([(r * a * .92, s * r * b * .92, z + L * q), (r * a * 1.50 + .14, s * (r * b * 1.50), z + L * q + .34)]), .17, 8, 6, col='main', on=g, sharp=.9) for s in (-1, 1) for a, b, q in ((.80, .70, .74),)])
        F.add([thorn(T([(r * a * .96, s * r * b * .96, z + L * q)])[0], tx * a + ty * s * b + td * .45, .10, .34, g) for s in (-1, 1) for a, b, q in ((.92, .40, .42), (.24, .98, .60))]); z += L
    # the bulb hangs from the last barrel, lit from inside, and its needle hooks forward
    g = jt(z); bulb = T([(0, 0, z - .05), (-.16, 0, z + .34), (-.62, 0, z + .74), (-1.18, 0, z + .92), (-1.70, 0, z + .98), (-2.12, 0, z + 1.18), (-2.44, 0, z + 1.60), (-2.58, 0, z + 2.20)])
    BR = [.44, .66, .88, .82, .58, .36, .20, .01]; F.kind = 'shell'; F.flesh([loft(bulb, BR, 18, 46, up=tx, col='acc', on=g)], vox=.045, smooth=2, tris=1500, long=.4)
    bc, br = spline(bulb, 61), spline(BR, 61)[:, 0]
    # the bulb is shell too: a hard keel over it and one under it, a collar where it hangs and another where the needle starts
    btn = np.gradient(bc, axis=0); bfr = lambda q: (lambda u: (lambda e1: (e1, np.cross(u, e1)))(unit(Y - u * u[1])))(unit(btn[q]))
    for sg, a, b, w, h in ((1, 4, 50, .075, .11), (-1, 6, 44, .065, .09)):
        ix = np.linspace(a, b, 15).astype(int); F.add(ch.rib_ow([bc[q] + bfr(q)[1] * sg * br[q] * .97 for q in ix], [bfr(q)[1] * sg for q in ix], w, h, 'dark', g, ends=.16, sink=.05, hard=.018))
    for th in (1.02, -1.02): ix = np.linspace(9, 36, 11).astype(int); F.add(pair(ch.rib_ow([bc[q] + (bfr(q)[0] * math.cos(th) + bfr(q)[1] * math.sin(th)) * br[q] * .97 for q in ix], [bfr(q)[0] * math.cos(th) + bfr(q)[1] * math.sin(th) for q in ix], .045, .065, 'dark', g, ends=.25, sink=.04, hard=0)))
    for q, r in ((5, .075), (40, .05)): F.add(crisp(ring([bc[q] + (bfr(q)[0] * math.cos(t) + bfr(q)[1] * math.sin(t)) * (br[q] - r * .2) for t in np.linspace(0, 2 * math.pi, 17)[:-1]], r, 'dark', g, 6), .012, 1))
    for th, a, b, w in ((.05, 12, 34, .13), (.66, 14, 31, .09), (-.60, 14, 30, .09)):
        ix = np.linspace(a, b, 9).astype(int); tn = np.gradient(bc, axis=0); P = []
        for q in ix: u = unit(tn[q]); e1 = unit(Y - u * u[1]); e2 = np.cross(u, e1); P.append(bc[q] + (e1 * math.cos(th) + e2 * math.sin(th)) * br[q] * .985)
        F.add(pair([loft(P, [(.03, w * math.sin(math.pi * min(1, .06 + .94 * i / 8)) ** .7 + .008) for i in range(9)], 8, 16, up=Y, sec='lens', cap=0, col='glow', on=g)]))
    # ---- plates on the trunk: a breast of two, ribs, and the skirt where man becomes scorpion
    def girdle(a0, a1, z0, z1, l0, l1, rise=0, nu=8, col='dark', nv=4, on='body'):
        def f(u, v): a = a0 + (a1 - a0) * u; q = z0 + (z1 - z0) * v + rise * u; d = A(math.cos(a), math.sin(a), 0); return S.out((.04 - .28 * float(step(.4, -1.2, q)), 0, q), d, 3, .5) + d * (l0 + .05 + (l1 - l0) * v)
        g = ch.plate(f, nu, nv, .17, .14, col=col, on=on)
        return ch.plate(ch.relief_ow(f, .16, .05, .012, cuts=(.50,), cd=.035, cw=.05, sides=(0, 1, 0, 1)), nu + 6, nv + 4, .17, .10, col=col, on=on) if col == 'dark' else g      # each rib plate: a rolled lower edge and outer end, and a groove along it
    F.kind = dict(dark='shell', main='cloth', acc='metal')
    F.add(pair(girdle(.05, 1.5, 1.28, .42, .05, .17, .06, 9)))
    for i, (z0, z1) in enumerate(((.46, .0), (.04, -.46))): F.add(pair(girdle(.06, 1.35 - .1 * i, z0, z1, .05, .13, .16)))
    for i, (z0, z1) in enumerate(((-.58, -1.12), (-1.02, -1.62))): F.add(girdle(-1.3, 1.3, z0, z1, .03, .10, 0, 13, 'main'))
    for q, w, l in ((-54, 36, 1.0), (54, 36, 1.0), (0, 28, 1.30)):
        a, b = math.radians(q), math.radians(w)
        def tas(u, v): t = a + b * (2 * u - 1) * (1 - .55 * v ** 2); zz = -1.52 - l * v + .22 * v * abs(2 * u - 1); d = A(math.cos(t), math.sin(t), 0); return A(-.14, 0, zz) + d * (np.interp(zz, [-2.9, -1.5], [1.22, .66]) + .08 * math.cos((2 * u - 1) * 1.5)) * A(1.0, 1.12, 1)
        tn = 'tasF' if q == 0 else 'tasL' if q > 0 else 'tasR'; F.add(ch.plate(ch.relief_ow(tas, .12, .07, .02, .08, .06, (.14, .9), cuts=((.30, -.06),), cd=.04, cw=.03, sides=(1, 1, 0, 1)), 17, 13, .20, .10, col='dark', on=tn))      # tassets: bordered, keeled, each swinging from the belt by itself
    F.kind = 'horn'
    for y, l in ((.30, .62), (.78, .52)): F.add(pair([horn([(.95 - y * .3, y, -2.75), (1.12 - y * .3, y * 1.02, -3.05), (1.08 - y * .3, y * .96, -2.95 - l)], .23, 10, 8, col='dark', on='hips')]))
    # ---- the arms: a round shoulder cap edged in bronze, a bare sleeve, and a gauntlet that swells into the claw
    def cap(R, e0, e1, wide, on, rim='acc'):
        def f(u, v): p = math.radians(wide * (u - .5) * 2); e = math.radians(e0 + (e1 - e0) * v); return F.sh + A(math.sin(p), math.cos(p) * math.sin(e), math.cos(p) * math.cos(e)) * R
        return ch.plate(ch.relief_ow(f, .11, .07, .02, .08 if R > .8 else 0, .06, (.12, .78), cuts=((.60, .05),), cd=.045, cw=.03, sides=(1, 1, 0, 1)), 19, 12, .22, .10, .06, rim, 'dark', on)      # a bordered cap with a crest over the shoulder and a cut where the lower lame would slide
    F.kind = dict(dark='shell', main='horn', acc='metal')
    F.add(pair(cap(.90, -20, 62, 62, 'halfL') + cap(.74, 42, 98, 54, 'halfL:.5+upL:.5')))
    fd, fx, fy = F.dF, one(F.fo, 1, 0, 0) - F.el, one(F.fo, 0, 1, 0) - F.el
    gaunt = [loft(F.fo([(0, 0, .22), (.02, 0, .55), (.06, 0, 1.2), (.06, 0, 1.85), (.02, 0, 2.2)]), [(.37, .34), (.50, .45), (.55, .49), (.46, .42), (.34, .32)], 14, 12, up=fx, col='dark', on='foL'), loft(F.up([(0, 0, 1.22), (.02, 0, 1.52), (.0, 0, 1.90)]), [.50, .59, .50], 14, 8, col='dark', on='upL')]
    gaunt += [ch.band(F.el + fd * 2.16, fd, .33, 'foL', .11, .075), loft(F.fo([(.04, 0, .66), (.02, 0, .30), (.0, 0, -.02)]), [(.49, .44), (.56, .50), (.61, .54)], 14, 5, up=fx, cap=.3, col='dark', on='foL')] + [horn(F.fo([(.45 * math.cos(a), .44 * math.sin(a), .20), (.76 * math.cos(a), .70 * math.sin(a), -.14), (.92 * math.cos(a), .84 * math.sin(a), -.62)]), .19, 10, 7, col='dark', on='foL') for a in (0,)]
    gr_ = lambda q: float(np.interp(q, [.22, .55, 1.2, 1.85, 2.2], [.40, .55, .60, .51, .39]))
    uo = unit(Z - fd * fd[2]); so = np.cross(fd, uo); fp = lambda q, r, s=0: F.el + fd * q + uo * r + so * s
    gaunt += [horn([fp(q, .38, s), fp(q - .12, .72, s * 1.5), fp(q - .40, .98, s * 1.9)], .17, 10, 7, col='dark', on='foL') for q, s in ((.80, .10), (1.55, -.08))]
    FT = BVHTree.FromPolygons(*(lambda g: (g.v.tolist(), [tuple(f) for f in g.f]))(gaunt[0])); UT = BVHTree.FromPolygons(*(lambda g: (g.v.tolist(), [tuple(f) for f in g.f]))(gaunt[1]))
    def keel_on(tree, c, d, on, w, h, **k):                                 # a keel that lies on the plate itself, found from outside, so that all of it stands proud
        P = [(lambda hit: np.array(hit[0]) if hit[0] is not None else p)(tree.ray_cast(Vector(p + d * 1.5), Vector(-d), 3)) for p in c]; return ch.rib_ow(P, d, w, h, 'dark', on, sink=.05, **k)
    gaunt += [keel_on(FT, [F.el + fd * q for q in np.linspace(.50, 1.98, 7)], uo * math.cos(b) + so * math.sin(b), 'foL', .075, .11, ends=.2, hard=0) for b in (-2.3, -1.15, 0, 1.15, 2.3)]      # the gauntlet's own keels
    ud, ux, uy = F.dU, unit(one(F.up, 1, 0, 0) - one(F.up, 0, 0, 0)), unit(one(F.up, 0, 1, 0) - one(F.up, 0, 0, 0)); uc = lambda z: one(F.up, 0, 0, z)
    gaunt += [keel_on(UT, [uc(z) for z in np.linspace(1.27, 1.85, 5)], ux * math.cos(b) + uy * math.sin(b), 'upL', .07, .10, ends=.3, hard=0) for b in np.linspace(0, 2 * math.pi, 7)[:-1] + .5]      # the elbow piece: six keels, a cut lip at each end and studs round the middle
    gaunt += [crisp(lathe([(r - .06, z - .05), (r + .035, z - .04), (r + .035, z + .04), (r - .06, z + .05)], uc(0), ud, 16, col='dark', on='upL'), .014, 1) for z, r in ((1.27, .53), (1.85, .53))]
    gaunt += [crisp(lathe([(.43, .40), (.565, .42), (.565, .50), (.45, .52)], F.el, fd, 16, col='dark', on='foL'), .014, 1)]      # and a cut lip round the gauntlet below the elbow
    F.add(pair(gaunt))
    # the claw: a palm like a seed pod, a long finger above and one below, each on a pin
    hx, hy, hz = (one(hand, *e) - F.ha for e in np.eye(3)); H_ = lambda *P: hand(np.array(P, float))
    SQ = lambda P, r, n, on, col='dark', m=10, sec='round', w=.03, kk=1.32: crisp(loft(H_(*P), [tuple(np.array(q) * (kk if q[0] > .02 else 1) * HK) for q in r], 8, m, up=hz, sec=sec, cap=.35, col=col, on=on), .045, 1)
    claw = [SQ([(-.10, 0, 0), (.15, 0, .02), (.55, 0, .03), (.95, 0, .06), (1.28, 0, .12)], [(.27, .25), (.46, .36), (.64, .46), (.58, .42), (.34, .30)], 8, 'handL', m=9, w=.04, kk=1.18), SQ([(.10, 0, .34), (.55, 0, .60), (1.02, 0, .56)], [(.08, .14), (.12, .22), (.08, .12)], 8, 'handL', m=6),
        SQ([(.92, 0, .24), (1.30, 0, .45), (1.85, 0, .66), (2.42, 0, .70)], [(.33, .28), (.36, .27), (.30, .22), (.225, .17)], 7, 'clawL'), SQ([(2.20, 0, .69), (2.62, 0, .66), (3.15, 0, .40), (3.62, 0, -.10)], [(.17, .13), (.195, .145), (.13, .10), (.012, .012)], 7, 'clawL', 'acc'),
        SQ([(.68, 0, -.26), (1.08, 0, -.58), (1.62, 0, -.84), (2.08, 0, -.90)], [(.27, .25), (.30, .24), (.24, .19), (.185, .15)], 7, 'thumbL'), SQ([(1.90, 0, -.89), (2.28, 0, -.88), (2.80, 0, -.64), (3.22, 0, -.20)], [(.14, .11), (.16, .125), (.11, .09), (.012, .012)], 7, 'thumbL', 'acc')]; F.kind = dict(dark='shell', acc='claw'); F.add(pair(claw)); F.kind = dict(dark='shell', main='horn', acc='metal')
    pinp = lambda p, r: lathe([(x * HK, y * HK) for x, y in [(.07, -r - .16), (.21, -r - .13), (.25, -r - .04), (.25, r + .04), (.21, r + .13), (.07, r + .16)]], p, hy, 14, col='acc', on='handL')
    F.add(pair([pinp(hingeA, .40), pinp(hingeB, .38)] + [thorn(H_((x, 0, q))[0], hx * .2 - hz, .10, .28, 'clawL', n=6) for x, q in ((1.80, .34), (2.40, .44))] + [thorn(H_((x, 0, q))[0], hx * .2 - hz, .065, .18, 'clawL') for x, q in ((1.52, .26), (2.10, .40), (2.68, .46))] + [thorn(H_((x, 0, q))[0], hx * .15 + hz, .09, .26, 'thumbL', n=6) for x, q in ((1.55, -.56), (2.1, -.66))] + [thorn(H_((x, 0, q))[0], hx * .15 + hz, .06, .17, 'thumbL') for x, q in ((1.28, -.42), (1.84, -.62), (2.36, -.66))] + [ch.rib_ow(H_((1.02, 0, .70), (1.34, 0, .93), (1.85, 0, 1.06), (2.36, 0, 1.0)), hz, .05, .06, 'dark', 'clawL', ends=.25), ch.rib_ow(H_((.80, 0, -.62), (1.10, 0, -.96), (1.62, 0, -1.16), (2.02, 0, -1.14)), -hz, .05, .06, 'dark', 'thumbL', ends=.25)] + [horn(H_((.55, -.34, -.10), (.95, -.62, -.30), (1.45, -.62, -.52)), .27 * HK, 10, 9, col='dark', on='handL')]
        # where each horn tip grows out of its finger: the shell ends in a thick flared lip, and the tip sits inside it
        + [SQ([(x0, 0, z0), (x0 + .16, 0, z0 + dz * .5), (x0 + .30, 0, z0 + dz)], [(a * .96, b * .96), (a * 1.16, b * 1.18), (a * .86, b * .88)], 7, on, m=4, kk=1.32) for x0, z0, dz, a, b, on in ((2.10, .69, -.01, .215, .16, 'clawL'), (1.80, -.88, .0, .175, .14, 'thumbL'))]))
    # ---- the face in the hood: a mask of plates, ridged over the forehead, two lit slits under a hard brow, long jaws at the sides
    skull = [loft(hd((-.35, 0, .05), (.12, 0, .12), (.44, 0, .04), (.66, 0, -.22)), [(.40, .42), (.48, .46), (.38, .36), (.18, .18)], 20, col='dark', on='head')]
    F.kind = dict(dark='shell', steel='tooth')
    F.flesh(skull, vox=.045, smooth=2, tris=1200, long=.4)
    def fore(k):                                                            # bands lapping up over the forehead, dipping to the nose
        def f(u, v): a = (2 * u - 1) * (1.15 - .10 * k); e = .42 + .27 * (k + v * 1.5); r = .56 + .03 * (1 - v); return h1(.08 + r * math.cos(a) * math.cos(e * .92) * 1.05, r * math.sin(a) * (1.02 - .12 * k), .10 + .60 * math.sin(e) - .16 * math.cos(a * 1.35) * (1 - .25 * k))
        return ch.plate(f, 11, 3, .11, .06, col='dark', on='head')
    F.add(*[fore(k) for k in (2, 1, 0)])
    brow = [crisp(bar([(h1(.72, .06, .11), .10, .09, .08), (h1(.665, .26, .22), .12, .11, .08), (h1(.46, .50, .35), .10, .08, .07), (h1(.28, .62, .39), .04, .03, .03)], h1(1, 0, -.55) - F.hd, .4, col='dark', on='head'), .03)]
    cheek = [crisp(bar([(h1(.62, .13, -.10), .06, .05, .05), (h1(.52, .36, -.13), .11, .06, .06), (h1(.28, .53, -.06), .12, .06, .06)], (0, .25, 1), .4, col='dark', on='head'), .018), crisp(loft(hd((.18, .52, -.10), (.42, .50, -.38), (.66, .34, -.62), (.76, .16, -.80)), [(.19, .13), (.21, .14), (.16, .11), (.02, .02)], 10, 10, up=X, col='dark', on='fangL'), .03, 1)]
    F.add(pair([loft(hd((.665, .11, .02), (.625, .24, .06), (.53, .37, .15), (.44, .455, .22)), [(.02, .024), (.085, .078), (.078, .074), (.012, .014)], 10, 10, up=Z, col='glow', on='head')] + brow + cheek + [horn(hd((.62, .13, -.28), (.72, .14, -.46), (.70, .06, -.74)), .12, 10, 8, on='fangL')]))
    F.add(crisp(bar([(h1(.60, 0, .30), .05, .06, .06), (h1(.72, 0, .06), .075, .07, .06), (h1(.77, 0, -.16), .06, .05, .05), (h1(.70, 0, -.30), .03, .03, .03)], Y, .5, col='dark', on='head'), .018))
    # ---- the hood, the shawl under it, and what the wind has left of the cape
    HX, HR, HH, HZ = [.62, .32, -.12, -.58, -.98, -1.30], [.62, .76, .84, .74, .40, .04], [.70, .90, .99, .86, .48, .04], [.09, .10, .11, .10, .20, .50]
    def hood(u, v):
        a = (2 * u - 1) * math.radians(142 + 34 * min(1, v * 1.6)); q = v * 5; g = lambda T_: np.interp(q, range(6), T_); s_, c_ = math.sin(a), math.cos(a); k = .05 * math.sin(a * 4 + 1.2 * v) * math.sin(math.pi * v) * (1 + abs(a)); low = max(0, -c_)
        return h1(g(HX) - .10 * low * (1 - v) + .10 * max(0, c_) ** 4 * (1 - v) ** 2, (g(HR) + k) * s_ * (1 - .22 * low), g(HZ) + (g(HH) + k) * c_)
    F.kind = dict(main='cloth', acc='rope')                                 # cloth, sewn with a bronze cord
    F.add(shell(hood, 31, 13, .16, .075, 'main', 'main', 'head'))
    # the hood is sewn: a welted seam over the crown and down the back, one down each side, and bronze stitches across the middle one
    F.add([ch.line_ow(hood, [(u, v) for v in np.linspace(.10, .985, 9)], .08, .05, .055, 'main', 'head', n=25, ends=.08, hard=0) for u in (.5, .27, .73)])
    F.add([ch.line_ow(hood, [(.5 - .028, v), (.5, v + .012), (.5 + .028, v + .024)], .10, .02, .045, 'acc', 'head', ends=.3, hard=0) for v in np.linspace(.13, .93, 15)])
    J = rng.random(30)
    def cowl(u, v): a = .06 + (2 * math.pi - .12) * u; c_, s_ = math.cos(a), math.sin(a); r = .66 + (.62 + .36 * abs(s_) ** 2) * v ** .8; q = 1.80 - .28 * v - (.80 + .34 * J[int(u * 10.99)] - .20 * max(0, c_) ** .5) * v ** 2; k = .10 * math.cos(a * 5 + v * 2.5) * v; return A(-.02 + (r + k) * .92 * c_ + .10 * c_, (r + k) * 1.08 * s_, q)
    F.add(shell(cowl, 49, 9, .14, 0, col='main', on='chest'))
    for r, z0, dip, th, ph in ((.74, 1.82, .24, .22, 0), (.92, 1.56, .38, .21, 1.4)):      # wound twice round the neck
        F.add(loft([A(.02 + r * math.cos(a) * 1.0, r * math.sin(a) * 1.02, z0 - dip * max(0, math.cos(a)) ** 1.5 + .05 * math.sin(a * 2 + ph)) for a in np.linspace(math.pi, 3 * math.pi, 33)], [(th * (1 + .22 * math.sin(3 * q + ph)), th * .62) for q in np.linspace(0, 6.28, 33)], 9, 40, up=Z, cap=0, col='main', on='chest'))
    def rag(y0, w, L, lift, on, seed, n=13, m=13):
        r_ = np.random.default_rng(seed); J = r_.random(n)
        def f(u, v): s = 2 * u - 1; t = v * (1 - .30 * J[int(round(u * (n - 1)))] * v ** 5); return A(-.62 - L * t, y0 + s * w * (1 + .10 * t) + .12 * math.sin(t * 5 + seed), 1.45 + lift * t - .55 * math.sin(t * 2.4) + .20 * math.sin(t * 6 + s * 1.2 + seed) * t + .13 * math.cos(s * 5) * (1 - t * .3))
        return shell(f, n, m, .12, 0, col='main', on=on)
    for g, L, names in ((rag(.25, 1.0, 2.6, .55, 'cape', 1), 2.6, ('cape', 'cape2', 'cape3')), (rag(-.35, .75, 3.5, 1.0, 'capeB', 4, 11), 3.5, ('capeB', 'capeB2', 'capeB3'))):
        F.add(g); q = F.out[-1]; t = np.clip((-.62 - q['v'][:, 0]) / L, 0, 1) * 3; I = [0] + [F.ix[k] for k in names]; q['w'][:] = 0      # the cloth is weighted along its chain: fast at the shoulders, loose at the torn end
        for j in range(4): q['w'][:, I[j]] = np.clip(1 - np.abs(t - j * .95 - .12), 0, 1) if j < 3 else np.clip(t - 1.97, 0, 1)
        q['w'] /= q['w'].sum(1)[:, None]
    F.kind = dict(acc='metal', glow='gem')
    F.add(lathe([(.03, .18), (.14, .17), (.18, .10), (.33, .09), (.40, .14), (.46, .06), (.42, -.08), (.05, -.10)], (1.30, .0, .92), (1, 0, .22), 22, col='acc', on='chest'), lathe([(.02, .225), (.08, .21), (.12, .14)], (1.30, 0, .92), (1, 0, .22), 12, col='glow', on='chest'))
    return F
