"""Riverjaw: an old river frog, broad as a bell, who has sat on this stone longer than anyone remembers.
From life: a toad has no neck, the head runs straight into the back; the eyes stand up in turrets on top of it under heavy lids; the mouth is as wide as the skull and turns
down; under it the throat hangs in rolls. The belly is one soft mass that sags over the hips and gives when he moves. Short thick arms and legs, knees out, webbed feet.
Like the great toads of Japanese legend he wears a champion's rope with tassels, folded paper and lily pads tucked in it, a lotus on his brow, and a fan of fin behind
his head stretched between spines."""
from kit import *
from bull import Skin
from parts import *

CZ, G = 5.6, -4.45                                                           # how high his chest is, standing, and the ground, seen from it
LEG = dict(hip=(.0, 1.45, -2.55), knee=(1.55, 3.30, -2.40), ankle=(.45, 3.50, G + .62), ball=(1.45, 3.95, G + .20))
SH, REST, HEAD = (-.1, 2.32, .62), (1.25, 6.05, -1.65), (.45, 1.75)          # the arms are modelled held well clear of the belly and the thighs, or the skins would fuse
straw = lambda gs: [(setattr(g, 'col', 'steel'), setattr(g, 'horn', True), setattr(g, 'u', np.full(len(g.v), .56)), g)[-1] for g in (gs if isinstance(gs, list) else [gs])]      # the colour of bone and rope

def digit(fr, P, r, on, tip=1.18):
    """A thick finger or toe, a little fatter at its joints and at the end."""
    P = arr(P); n = len(P); C, Q = [P[0]], [r * 1.10]
    for i in range(n - 1): C += [(P[i] + P[i + 1]) / 2, P[i + 1]]; Q += [r * .92, r * (1.08 if i < n - 2 else 1.0)]
    return [loft(fr(C), Q, 14, on=on, cap=.7), ball(fr([P[-1]])[0], r * tip, None, on=on, n=16)]
arr = lambda P: np.atleast_2d(np.asarray(P, float))

def build():
    X, Y, Z = np.eye(3); hd0 = A(HEAD[0], 0, HEAD[1])
    F = Fighter('hellbender', dict(feet=1.0, aside=7.8, wide=1.25, whirl=.5, panel=1.3, stoop=.95, hr=.75, face=[[.5, 0, .3, 2.3]], u=2.55, f=2.6, sh=list(SH), rest=list(REST), head=list(HEAD), r0=1.0, r1=.86, r2=.78, tor=dict(w=2.8, d=2.4, h=3.8),
        spine=[[0, 0, -2.45], [.05, 0, -1.0]], legs={k: list(v) for k, v in LEG.items()}, stance=[.05, .10, 0, CZ, [2.45, -4.20, CZ - 1.55], [2.30, 4.20, CZ - 1.50], -.02], motes='water',
        hang=[dict(name='jaw', on='head', at=[.0, 0, 1.95], jaw=.42), dict(name='gut', on='belly', at=[.2, 0, -.5], y=.035, x=.025, drag=.30, rate=2.6), dict(name='crest', on='head', at=[-.45, 0, 2.3], y=.05, z=.03, drag=.30, rate=1.6),
            dict(name='fingL', on='handL', at=[0, 0, 0], grip=.75, ax=[0, 1, 0]), dict(name='thumbL', on='handL', at=[0, 0, 0], grip=.55, ax=[1, 0, 0]),
            dict(name='medal', on='hips', at=[2.2, 0, -2.3], y=.10, x=.08, drag=.5), dict(name='leafF', on='hips', at=[2.1, 0, -2.2], y=.06, drag=.4, rate=1.9), dict(name='leafL', on='hips', at=[1.5, 1.6, -2.0], y=.05, x=.05, drag=.35, rate=1.7, ph=.8), dict(name='tassL', on='hips', at=[1.8, 1.2, -2.1], y=.10, x=.08, drag=.55, ph=.5), dict(name='paperL', on='hips', at=[2.0, .7, -2.2], y=.11, x=.06, drag=.7, rate=2.7, ph=1.3)],
        gear=dict(head=dict(t=[-.3, 1.75, .5], b=[1.3, 1.1], c=1.55, r=2.2), sh=1.4, arm=[1.1, 1.9, 1.02])))
    HS = A(1.05, 1.27, .90); H = lambda P: F.headf(arr(P) * HS); wd = lambda q: [(a * .90, b * 1.27) for a, b in q]; hd = lambda *p: one(H, *p); up, fo, ha = F.up, F.fo, F.hand; hw = way(ha); hg = {h['name']: h for h in F.rig['hang']}
    def hinge(n, at, ax):                                                   # set a hinge for the left hand and its mirror image
        hg[n]['at'], hg[n]['ax'] = [np.asarray(q, float).round(4).tolist() for q in (at, ax)]; m = hg[SWAP(n)]; m['at'], m['ax'] = [at[0], -at[1], at[2]], [-ax[0], ax[1], -ax[2]]; m['at'], m['ax'] = [[float(q) for q in w] for w in (m['at'], m['ax'])]
    # ---- the hide: a bell of a body, no neck, a head as wide as the shoulders
    trunk = [loft([(-.45, 0, 1.75), (-.40, 0, 1.15), (-.15, 0, .30), (.05, 0, -.60), (.10, 0, -1.50), (.02, 0, -2.35), (-.05, 0, -3.05)], [(.85, 1.65), (1.45, 2.10), (1.85, 2.48), (2.15, 2.80), (2.18, 2.85), (1.80, 2.35), (.85, 1.30)], 32, up=X)]
    trunk += pair([loft([(-.5, .7, 1.65), (-.45, 1.6, 1.25), (-.2, 2.25, .75)], [.80, .90, .92]), ball((1.20, 1.05, .42), (1.05, 1.20, .72), rot(0, 20, 12))])
    gut = [ball((1.15, 0, -1.05), (2.60, 3.25, 1.86), None, on='belly:.40+gut:.60', n=32)]
    neck = [loft([(-.6, 0, 1.0), (-.35, 0, 1.6), (.1, 0, 2.0)], [(1.2, 2.0), (1.1, 2.1), (.8, 2.1)], 24, up=X, on='neck'), ball((1.10, 0, 1.00), (1.35, 2.05, .58), rot(0, 12, 0), on='neck', n=24), ball((1.05, 0, 1.38), (1.40, 2.08, .50), rot(0, 8, 0), on='neck', n=24)]
    sag = lambda y: -.40 * (np.abs(y) / 2.4) ** 2.4
    def frown(g): g.v[:, 2] += sag(g.v[:, 1]) * step(-.8, .5, g.v[:, 0] - hd0[0]) * (1 if g.on == 'jaw' else step(.7, .0, g.v[:, 2] - hd0[2])); return g
    skull = [loft(H([(-.95, 0, .35), (-.15, 0, .52), (.65, 0, .56), (1.35, 0, .50), (1.85, 0, .40)]), wd([(.75, 1.50), (.84, 1.92), (.76, 1.98), (.58, 1.68), (.38, 1.12)]), 32, on='head')]
    skull += pair([ball(hd(.62, 1.26, 1.10), (.66, .60, .56), None, on='head'), ball(hd(1.98, .30, .72), (.14, .15, .10), on='head'), loft(H([(1.0, 1.0, .95), (1.5, .75, .85), (1.95, .42, .68)]), [.22, .17, .10], 12, on='head')]); skull = [frown(g) for g in skull]
    arm = [loft([F.sh + A(-.1, -.8, .12), F.sh, one(up, 0, 0, .8), one(up, 0, 0, 1.7), F.el], [.95, 1.02, .98, .88, .82], on='armL'), loft(up([(-.32, 0, .5), (-.36, 0, 1.2), (-.2, 0, 2.0)]), [.56, .62, .46], on='armL'), ball(F.el, .84, None, on='armL'),
        loft([F.el, one(fo, 0, 0, .7), one(fo, 0, 0, 1.6), one(fo, 0, 0, 2.3), F.ha], [.82, .98, .86, .66, .58], on='armL')]
    kk = 1.45; hf = lambda P: ha(arr(P) * kk)
    way_ = lambda yaw, p: A(math.cos(math.radians(p)) * math.cos(math.radians(yaw)), math.cos(math.radians(p)) * math.sin(math.radians(yaw)), math.sin(math.radians(p)))
    def finger(at, yaw, slopes, bones, r, on): P = [A(*at)]; [P.append(P[-1] + way_(yaw, s) * l) for s, l in zip(slopes, bones)]; return P, digit(hf, P, r, on)
    arm += [loft(hf([(-.25, 0, 0), (.10, 0, .02), (.45, 0, .04), (.74, 0, .02)]), [(.34 * kk, .36 * kk), (.28 * kk, .40 * kk), (.25 * kk, .50 * kk), (.19 * kk, .52 * kk)], 22, on='handL', up=hw(0, 0, 1)), ball(hf([(.25, -.34, -.10)])[0], .22 * kk, None, on='handL')]
    FG = [finger((.70 - .05 * abs(i - 1.5), (i - 1.5) * .31, .04), (i - 1.5) * 21, (0, -22, -40), [q * [.94, 1.06, 1.0, .84][i] for q in (.42, .34, .26)], .138 * kk, 'fingL') for i in range(4)]; TH = finger((.30, -.46, -.10), -52, (-10, -38), (.36, .30), .165 * kk, 'thumbL')
    for g in FG + [TH]:
        for q in g[1]: pass
    hinge('fingL', hf([(.66, 0, 0)])[0], hw(0, 1, 0)); hinge('thumbL', hf([(.26, -.40, -.08)])[0], hw(.62, .78, 0))
    J = {k: A(*v) for k, v in LEG.items()}; hip, kn, an, bl = J['hip'], J['knee'], J['ankle'], J['ball']
    leg = [loft([hip + A(0, -.3, .1), hip + A(.35, .35, .02), (hip + kn) / 2 + A(.15, .15, .05), kn], [1.15, 1.28, 1.22, .96], 24, on='legL'), ball(kn, .96, None, on='legL'), loft([kn, kn * .62 + an * .38 + A(-.12, .06, 0), an], [.92, .88, .58], 20, on='legL'), loft([an, (an + bl) / 2 + A(0, 0, .02), bl], [(.54, .56), (.38, .70), (.25, .86)], 20, on='legL', up=Z)]
    fw = math.degrees(math.atan2(*(bl - an)[1::-1])); toes = []
    for y, L in zip((-46, -14, 18, 50), (1.10, 1.45, 1.42, 1.10)): d = way_(fw + y, 0); k = bl + d * .28 + A(0, 0, .05); toes.append([k, k + d * L * .45 + A(0, 0, .10), k + d * L - A(0, 0, .04)]); leg += digit(ID, toes[-1], .19, 'legL', 1.12)
    soft = trunk + gut + neck + skull + pair(arm + [g for f in FG + [TH] for g in f[1]]) + pair(leg); S = Skin(F.flesh(soft, vox=.09, smooth=5, keep='geo'))
    on = lambda P: S.drape(P, 0, 12)[0]; cr = lambda L, w=.12, d=.12: both(crease(on(L), w, d))
    ft = lambda a, z: S.out((.3, 0, z), (math.cos(a), math.sin(a), 0), 4)
    fold = lambda L, w, d: both(crease([ft(*q) for q in L], w, d)); nv = ft(0, -1.25)
    folds = [fold([(0, .02), (.35, -.10), (.75, -.02), (1.10, .30)], .16, .17), fold([(0, .62), (.40, .60), (.85, .72)], .15, .11), fold([(0, 1.18), (.5, 1.18), (1.0, 1.25)], .15, .11), crease([ft(0, .55), ft(0, .15)], .13, .09),
        fold([(.45, -.42), (.95, -.34), (1.35, -.12)], .15, .08), lambda P: -.20 * np.exp(-(((P - nv) * A(.5, .75, 1.5)) ** 2).sum(1) / .014), cr([(-2.0, .5, 1.1), (-2.2, .55, .0), (-2.0, .5, -1.4)], .22, -.06)]
    rng = np.random.default_rng(3); SP = []
    for q in ((-.9, .3, .25, .17), (-.7, .75, .55, .15), (-.1, .9, .35, .12), (-.9, .0, .75, .15), (-.4, .9, 1.05, .14), (-.8, -.4, 1.2, .12), (-.75, .5, 1.05, .10), (.1, 1.0, .85, .10)): SP.append((S.near(one(up, *q[:3]))[0], q[3]))
    SP += [(S.near(A(*q[:3]))[0], q[3]) for q in ((-1.7, 1.6, .9, .17), (-2.1, .9, .5, .19), (-2.0, 1.7, -.1, .15), (-2.2, .5, -.3, .17), (-2.2, 1.2, -.8, .18), (-1.7, 2.2, -.7, .13), (-2.1, .3, .9, .12), (-2.1, .7, -1.3, .13), (-1.2, 1.9, 1.3, .15), (-1.6, .5, 1.6, .15))]
    SC, SR = np.array([q[0] for q in SP]), np.array([q[1] for q in SP])
    def paint(P, N):
        Q = np.abs(P) * A(0, 1, 0) + P * A(1, 0, 1); wob = .22 * np.sin(P[:, 0] * 8 + P[:, 2] * 5) * np.sin(P[:, 1] * 7) ; sp = np.zeros(len(P))
        for i in range(0, len(P), 2000): sp[i:i + 2000] = step(1.25, .85, np.linalg.norm(Q[i:i + 2000, None] - SC[None], axis=2) / SR[None] * (1 + wob[i:i + 2000, None])).max(1)
        w = np.interp(P[:, 2], [-2.9, -2.2, -1.2, -.2, .7, 1.2, 1.9], [2.1, 2.70, 3.02, 2.85, 2.35, 2.15, 2.10]); pale = step(.10, -.10, np.abs(P[:, 1]) - w) * step(.1, .5, P[:, 0]) * step(1.75, 1.55, P[:, 2]) * step(-.35, -.05, N[:, 0]) * (np.linalg.norm(np.stack([Q[:, 1] - F.ha[1], P[:, 2] - F.ha[2]], 1), axis=1) > .9)
        return [('dark', sp * (1 - pale)), ('acc', pale)]
    F.flesh(soft, vox=.07, smooth=6, tris=44000, marks=folds, paint=paint, long=.34, soft=.32, wblur=6)
    def worn(*gs):                                                          # the rope bends with the trunk, point by point, and takes no notice of the thighs
        n = len(F.out); F.add(*gs)
        for o in F.out[n:]: o['w'] = F.bind(o['v'], 'body')
    # ---- the jaw: a heavy lip turned down at the corners
    jaw = [frown(g) for g in [loft(H([(-.45, 0, -.42), (.45, 0, -.46), (1.25, 0, -.36), (1.80, 0, -.20)]), wd([(.42, 1.62), (.46, 1.94), (.42, 1.66), (.30, 1.10)]), 30, on='jaw')]]
    F.flesh(jaw, vox=.065, smooth=4, tris=3400, paint=lambda P, N: [('acc', step(-.34, -.48, P[:, 2] - hd0[2] - sag(P[:, 1])))])
    F.add(frown(loft(H([(-.3, 0, -.08), (.6, 0, -.08), (1.70, 0, .06)]), wd([(.12, 1.40), (.12, 1.70), (.09, .95)]), 24, 12, col='dark', on='head')), frown(loft(H([(-.3, 0, -.16), (.6, 0, -.16), (1.66, 0, -.02)]), wd([(.12, 1.36), (.12, 1.68), (.08, .90)]), 24, 12, col='dark', on='jaw')), frown(loft(H([(.0, 0, -.06), (.8, 0, -.02), (1.4, 0, .05)]), wd([(.09, .5), (.10, .6), (.07, .4)]), 18, 10, col='acc', on='jaw')))
    F.add(pair(ball(hd(2.10, .32, .74), (.07, .08, .06), rot(0, 0, 25), 'dark', 'head', 10)))
    # ---- eyes: high on the head, half shut
    e = hd(.86, 1.40, 1.12); f = unit(A(.86, .50, -.02)); k = unit(np.cross(Z, f)); h = np.cross(f, k); er = .52
    F.add(pair(ball(e, er, None, 'glow', 'head', 26)))          # one solid light: no pupil
    def lid(q0, q1, rr, s):
        def fn(u, v): a = (u - .5) * 3.3; b = f * math.cos(a) + k * math.sin(a); q = math.radians(q0) + v * math.radians(q1 - q0); return e + (b * math.cos(q) + s * h * math.sin(q)) * er * rr
        return shell(fn, 22, 8, .10, col='main', on='head')
    F.add(pair(lid(9, 120, 1.13, 1) + lid(30, 110, 1.10, -1)))
    # ---- the fan: fin stretched and pleated between nine spines, standing up behind the head
    c0 = hd(-.55, 0, .30); an_ = np.radians(np.linspace(-24, 204, 10)); R1 = [3.05, 3.25, 3.45, 3.60, 3.70, 3.70, 3.60, 3.45, 3.25, 3.05]
    def fan(a, r): d = A(0, math.cos(a), math.sin(a)); return c0 + d * r + A(-.18 - .045 * r * r, 0, 0)
    def fin(u, v): i = min(8, int(u * 9 - 1e-9)); w = u * 9 - i; a = an_[i] * (1 - w) + an_[i + 1] * w; R = R1[i] * (1 - w) + R1[i + 1] * w; r = .9 + (R * (1 - .10 * math.sin(math.pi * w)) - .9) * v; pl = abs((w * 3) % 1 - .5) * 2; return fan(a, r) + A((pl - .5) * .24 * v, 0, 0)
    F.add(shell(fin, 9 * 12 + 1, 7, .06, col='acc', on='crest'))
    for a, R in zip(an_, R1): F.add(horn([fan(a, .8) + A(.05, 0, 0), fan(a, R * .55) + A(.05, 0, 0), fan(a, R) + A(.03, 0, 0), fan(a, R + .75)], .13, 9, 12, col='dark', on='crest', sharp=1.2))
    # a lotus on the brow
    lp = S.near(hd(.55, 0, 1.4))[0]; ln = unit(A(.25, 0, 1)); F.add(ball(lp + ln * .20, (.15, .15, .16), None, 'glow', 'head', 10))
    for r, n, t, l in ((.26, 9, 1.0, .62), (.16, 7, .55, .60)):
        for i in range(n): a = i / n * 2 * math.pi + t; d = A(math.cos(a), math.sin(a), 0); F.add(feather([lp + d * r * .5 + ln * .02, lp + d * (r + l * .5 * t) + ln * (.06 + l * .30), lp + d * (r + l * .62 * t) + ln * (.08 + l * .95)], .17, .06, d, 'acc', 'head', 8, 8, .7))
    # ---- webs between the fingers and the toes, let in low and cut back in a curve
    def web(fr, a, b, reach, on, dip=.05):
        c1, c2 = spline(a, 25), spline(b, 25)
        def fn(u, v): i = int(round(24 * v * reach * (1 - .45 * math.sin(math.pi * u)))); return fr([c1[i] * (1 - u) + c2[i] * u - A(0, 0, dip)])[0]
        return shell(fn, 9, 7, .07, col='acc', on=on)
    for a, b in zip(FG, FG[1:]): F.add(pair(web(hf, a[0], b[0], .66, 'fingL')))
    for a, b in zip(toes, toes[1:]): F.add(pair(web(ID, a, b, .86, 'legL', .04)))
    # ---- the champion's rope, slung under the belly
    BA = np.linspace(0, 2 * math.pi, 73)[:-1]; zr = lambda q: -1.75 - .68 * max(0, math.cos(q)); ax = lambda z: A(.05, 0, z)
    br = np.array([max(np.linalg.norm((S.out(ax(zr(q) + dz), (math.cos(q), math.sin(q), 0), 4, 2) - ax(zr(q) + dz))[:2]) for dz in (-.15, .1)) for q in BA])
    lim = np.array([2.75 if abs(math.sin(q)) > .55 else 9 for q in BA]); br = np.minimum(br, lim)
    for _ in range(10): br = (np.roll(br, 1) + 2 * br + np.roll(br, -1)) / 4
    W_ = lambda q: float(np.interp(q % (2 * math.pi), np.append(BA, 2 * math.pi), np.append(br, br[0]))); at = lambda q, dz=0, o=0: A(.05 + math.cos(q) * (W_(q) + o), math.sin(q) * (W_(q) + o), zr(q) + dz)
    worn(straw(rope([at(q, 0, .20) for q in BA], .46, 13, closed=True)))
    # lily pads tucked behind it, folded paper, tassels, and a bronze disc in the middle
    def pad(q0, r, on, tilt=.0, drop=0):
        c = at(q0, -.10 - drop, .02); n = A(math.cos(q0), math.sin(q0), 0); t = A(-math.sin(q0), math.cos(q0), 0)
        def fn(u, v): a = math.radians(-155 + 310 * u) + tilt; rr = r * v * (1 + .045 * math.cos(a * 11)); return c + t * math.sin(a) * rr - Z * (math.cos(a) * rr + r * .80) + n * (.10 + .10 * math.cos(a * 11) * v * .5 + .14 * v * v)
        o = [g.set(on=on) for g in shell(fn, 40, 6, .07, .028, 'acc', 'dark')]
        return o + [loft([fn(u, v) + n * .06 for v in (.15, .45, .7, .93)], [.05, .04, .03, .012], 6, 8, col='acc', on=on) for u in (.5,)]
    F.add(pad(0, .98, 'leafF'), pair(pad(.42, .92, 'leafL', .15) + pad(.80, .82, 'leafL', -.1)), pair(pad(math.pi - .40, .80, 'leafL', .1)))
    def tassel(q, l, on, k=1.0):
        p = at(q, -.22, .30); return straw(rope([p + A(0, 0, .30), p, p - Z * l * .35], .15 * k, 2, on=on, n=14) + [lathe([(.05, .16), (.19, .12), (.22, .0), (.17, -.10), (.19, -.16)], p - Z * l * .35, Z, 14, on=on), lathe([(.16, -.12), (.21, -.30), (.27, -.62), (.31, -.95), (.26, -1.0), (.04, -.96)], p - Z * l * .35, Z, 14, on=on)])
    F.add(pair(tassel(.86, .5, 'tassL')), tassel(0, 1.5, 'medal', .9))
    mp = at(0, -.62, .60); F.add(straw([lathe([(.50, -.08), (.60, -.06), (.64, .0), (.60, .09), (.52, .10), (.48, .05), (.02, .07)], mp, X, 26, on='medal'), lathe([(.24, .02), (.21, .12), (.02, .15)], mp, X, 6, on='medal')]), straw([band(at(0, 0, .12), Y, 0, .44, 'medal', .20, .05, 20)]))
    for q in (.40,):                                                       # a strip of paper folded into a lightning bolt
        p = at(q, -.32, .34); t = A(-math.sin(q), math.cos(q), 0); n = A(math.cos(q), math.sin(q), 0)
        F.add(pair([crisp(bar([(p + t * a0 + n * .04 * j + Z * z0, w, .025, .025), (p + t * a1 + n * .04 * j + Z * z1, w, .025, .025)], t, .2, .2, 'steel', 'paperL'), .006, 1) for j, (a0, z0, a1, z1, w) in enumerate(((-.12, .10, .14, -.34, .17), (-.14, -.24, .14, -.70, .165), (-.14, -.58, .14, -1.04, .155), (-.12, -.92, .10, -1.32, .13)))]))
    return F
