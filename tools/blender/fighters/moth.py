"""Lamplight: a dusk moth, somewhere between an emperor and an atlas.
From life: the thorax is a plump ball of fur with a ruff that hides the neck, and both pairs of wings hang from its sides, right behind the shoulders; the
forewing is broad with a rounded tip, the hindwing is rounder and slides under it, and on both the veins run out from the root while every marking runs along the
edge, from vein to vein; the antennae are ferns, a curved rib with paired combs; the waist is nothing at all; the abdomen is short, stout and ringed. The arms are
an insect's, two pairs of them: thin, dark and jointed, with fur at the wrist. One low hand carries the lamp.
How it moves: it hovers. Nothing below the waist bears weight, so the legs hang from hip, knee and ankle and trail behind it. Each wing beats in four parts, one after
another: the root of the forewing, its outer half, its soft edge, and the hindwing with an outer half of its own."""
from kit import *
from hands import *
from bull import Skin
from mathutils.kdtree import KDTree

def piece(F, v, f, C, on, k=None, u=None, z=None):
    """Lay down a surface with its own colour at every point: C is one row of five strengths each. on: a region, or the weights themselves."""
    ob = to_mesh([Geo(v, f)]); bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(ob.data); bm.free(); p, N, t = arrays(ob.data); bpy.data.objects.remove(ob); n = len(p)
    F.out.append(dict(v=p, n=N, t=t, c=C, u=np.zeros(n) if u is None else u, k=np.full(n, .5) if k is None else k, z=np.zeros(n) if z is None else z, w=F.bind(p, on) if isinstance(on, str) else on, soft=False))
def tuft(P, w, up, c0, c1=None, at=.6, m=6, fat=.5):
    """A lock of fur: full at the root, bowed, drawn out to a point. Returns points, faces, colours, creases and how far along each point is."""
    C = spline(P, m); t = np.linspace(0, 1, m); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; V = []; K = []; e = []; tt = []
    for i, q in enumerate(t):
        N = unit(np.asarray(up, float) - T[i] * np.dot(up, T[i])); B = np.cross(T[i], N); W = w * max(.02, (.8 + .8 * q - 1.6 * q ** 1.7))
        for s, z in ((-1, 0), (-.5, .8), (0, 1.1), (.5, .8), (1, 0), (0, -.5)): V.append(C[i] + B * s * W + N * z * W * fat); K.append(COL.index(c1 if c1 and q > at else c0)); e.append(.64 if abs(s) == 1 else .5); tt.append(q)
    f = [(i * 6 + j, i * 6 + (j + 1) % 6, (i + 1) * 6 + (j + 1) % 6, (i + 1) * 6 + j) for i in range(m - 1) for j in range(6)] + [tuple(range(6))[::-1], tuple((m - 1) * 6 + j for j in range(6))]; C = np.zeros((len(V), 5)); C[np.arange(len(V)), K] = 1; return np.array(V), f, C, np.array(e), np.array(tt)

HIP, KN, AN, TO = A(.02, .30, -1.40), A(.26, .40, -3.35), A(-.02, .37, -5.35), A(.10, .36, -6.20)

def build():
    hinge = A(-.52, .46, 1.05); S, FW = unit(A(-.40, .92, 0)), A(-.10, 0, 1); FW = unit(FW - S * FW.dot(S)); NW = np.cross(S, FW); WK = 1.10; li = lambda v: [float(x) for x in v]; at = lambda x, y, o=(0, 0, 0): hinge + A(*o) + S * x * WK + FW * y * WK
    R1, R2 = dict(u=2.5, f=2.7, sh=[.10, 1.02, .55], rest=[1.6, 3.5, .15], r0=.40, r1=.24, r2=.22), dict(u=1.7, f=1.8, sh=[.16, .74, -.20], rest=[.8, 2.65, -2.4], r0=.27, r1=.18, r2=.17); G1, G2 = (Fighter('moth', dict(r, head=[.32, 2.02])) for r in (R1, R2)); hx = lambda G, *v: li((G.hand([v]) - G.hand([(0, 0, 0)]))[0]); hp = lambda G, *v: li(G.hand([v])[0]); HO = (-.22, -.06, -1.0)
    lamp = A(*hp(G2, .62, 0, -.22)) * A(1, -1, 1); CH = 1.55
    F = Fighter('moth', dict(feet=.75, lift=1.1, aside=6.8, wide=1.28, whirl=.45, panel=.98, **R1, head=[.32, 2.02], tor=dict(w=1.4, d=1.2, h=2.6), spine=[-1.15, -.45], arms2=dict(R2, lag=11, off=[-.9, -1.0, -2.75]),
        stance=[.02, .12, 0, 6.7, [1.5, -3.8, 7.85], [1.9, 3.5, 8.35], .02],
        wing=dict(hinge=li(hinge), tip=li(at(2.7, .8)), rate=4.6, amp=.16, open=.45),
        hang=[dict(name='edgeL', on='tipL', at=li(at(4.4, .5)), z=.13, x=.03, drag=-.22, rate=5.75, ph=-2.7), dict(name='hindL', on='chest', at=li(at(0, 0, HO)), z=.15, x=.03, drag=.18, rate=5.75, ph=-1.6), dict(name='hind2L', on='hindL', at=li(at(1.7, -1.6, HO)), z=.13, y=.03, drag=.30, rate=5.75, ph=-2.7),
            dict(name='antL', on='head', at=[.60, .22, 2.90], x=.07, y=.07, drag=-.25, rate=2.6), dict(name='ant2L', on='antL', at=[.70, .95, 3.75], x=.10, y=.12, z=.06, drag=-.35, rate=2.6, ph=-1.0), dict(name='ruff', on='chest', at=[0, 0, 1.3], x=.03, y=.035, z=.03, drag=.16, rate=2.6, ph=-.6),
            dict(name='abd', on='hips', at=[-.22, 0, -1.2], y=.05, z=.05, drag=.35, rate=2.2), dict(name='abd2', on='abd', at=[-.60, 0, -2.3], y=.09, z=.08, drag=.35, rate=2.2, ph=-.9),
            dict(name='thighL', on='hips', at=li(HIP), x=.015, y=.05, drag=.45, rate=1.5), dict(name='shinL', on='thighL', at=li(KN), y=.06, drag=.75, rate=1.5, ph=-.8), dict(name='footL', on='shinL', at=li(AN), y=.08, drag=.45, rate=1.5, ph=-1.5),
            *[d for G, n, k in ((G1, '', 1), (G2, '2', .80)) for d in (dict(name=f'claw{n}L', on=f'hand{n}L', at=hp(G, .84 * k, 0, .06 * k), grip=.62, ax=hx(G, 0, 1, 0), rate=1.7, ph=.8 * k), dict(name=f'thumb{n}L', on=f'hand{n}L', at=hp(G, .32 * k, -.24 * k, -.08 * k), grip=.45, ax=hx(G, .3, 0, 1), rate=1.7))],
            dict(name='chain', on='hand2R', at=li(lamp), x=.08, y=.10, drag=.5, rate=1.7), dict(name='medal', on='chain', at=li(lamp - A(0, 0, CH * .55)), x=.10, y=.13, drag=.6, rate=1.7, ph=-.9)],
        gear=dict(head=dict(t=[-.25, .8, .5], b=[.7, .95], c=1.3, r=.85), sh=.75)))
    HK = .94; H = lambda *P: (F.headf(P) - F.hd) * HK + F.hd; X = A(1, 0, 0); T2 = F.two; ix = F.ix
    turn = [ix[(b[:-1] + ('L' if b[-1] == 'R' else 'R')) if b[-1] in 'LR' else b] for b in F.bones]
    def on(*L): return lambda n: sum((lambda W: (np.add.at(W, (slice(None), ix[j]), k), W)[1])(np.zeros((n, len(F.bones)))) for j, k in L)       # weights from (joint, share) pairs
    def two(v, f, C, W, k=None, u=None, z=None):                               # on the left and mirrored on the right; W: a region, or weights for the left
        piece(F, v, f, C, W, k, u, z); piece(F, v * A(1, -1, 1), [q[::-1] for q in f], C, SWAP(W) if isinstance(W, str) else W[:, turn], k, u, z)

    # ---- one skin: thorax, a waist like a wasp's, the pelvis, two pairs of arms and the hanging legs
    body = [loft([(-.12, 0, 1.55), (-.08, 0, 1.05), (.04, 0, .35), (.04, 0, -.15), (-.02, 0, -.55), (.0, 0, -.95), (.02, 0, -1.30), (.02, 0, -1.72)], [(.45, .55), (.72, .86), (.70, .78), (.46, .54), (.33, .37), (.38, .47), (.42, .55), (.24, .32)], 26, up=X)]
    body += pair([ball((.20, .34, .50), (.44, .44, .52)), loft([(-.25, .2, .95), (-.08, .62, .80), F.sh], [.40, .40, .30]), loft([(-.05, .30, -.05), (.05, .55, -.15), T2.sh], [.30, .28, .22])])
    neck = [loft([(-.05, 0, .9), (.15, 0, 1.5), (.35, 0, 2.1)], [(.55, .6), (.42, .45), (.38, .40)], 18, up=X, on='neck'), loft([(-.02, 0, .75), (0, 0, 1.1), (.08, 0, 1.5), (.16, 0, 1.85)], [(.90, .98), (.96, 1.02), (.82, .86), (.52, .55)], 24, up=X, on='neck', col='acc')]
    skull = [ball(H((.1, 0, .5))[0], (.72, .72, .66), on='head'), loft(H((.4, 0, .35), (.75, 0, .16), (.90, 0, -.06)), [(.36, .36), (.27, .25), (.13, .14)], 16, on='head')]
    def limb_(G, reg, k, l):                                                    # an insect's arm: pinched at the joint, swollen between
        return [loft([G.sh + A(-.08, -.25, .08), G.sh, *G.up([(0, 0, .30 * l), (0, 0, .55 * l)])], [.32 * k, .30 * k, .24 * k, .18 * k], on=reg), loft([*G.up([(0, 0, .36 * l), (0, 0, .62 * l), (0, 0, .85 * l)]), G.el], [.17 * k, .23 * k, .19 * k, .15 * k], on=reg, col='dark'), loft([G.el, *G.fo([(0, 0, .22 * l), (0, 0, .60 * l)]), G.ha], [.15 * k, .23 * k, .19 * k, .14 * k], on=reg, col='dark')]
    arm = pair(limb_(F, 'armL', 1, 2.6) + limb_(T2, 'arm2L', .80, 1.75))
    leg = pair([loft([HIP + A(0, -.02, .12), HIP * .7 + KN * .3 + A(.03, .02, 0), HIP * .3 + KN * .7, KN], [.27, .285, .215, .15], 16, up=X, on='thighL', col='dark'), loft([KN, KN * .72 + AN * .28 + A(-.05, 0, 0), KN * .3 + AN * .7, AN], [.145, .195, .135, .095], 16, up=X, on='shinL', col='dark'), loft([AN, (AN + TO) / 2 + A(.03, 0, 0), TO], [(.095, .095), (.115, .105), (.06, .075)], 12, up=X, on='footL', col='dark')])
    def paint(P, N):
        h = (P - F.hd) / HK; z = P[:, 2]; face = step(.08, -.08, np.hypot((h[:, 0] - .8) / .5, h[:, 1] / .30) - 1 + np.maximum(0, h[:, 2] - .5) * 2) * (z > 1.75) * (h[:, 0] > 0)
        return [('dark', .0 * face)]
    F.flesh(body + neck + skull + arm + leg, vox=.05, smooth=5, tris=15000, long=.30, soft=.16, paint=paint, marks=[lambda P: -.028 * np.exp(-((np.abs(((P[:, 2] + .16 * np.abs(P[:, 1])) / .27) % 1 - .5) * .27) / .035) ** 2) * (P[:, 2] < .1) * (P[:, 2] > -1.2) * (np.abs(P[:, 1]) < .6)]); hide = F.out[0]      # rings round the waist
    iron = lambda o: o.update(u=(o['c'][:, 1] > .3) * 1.); iron(hide); hide['k'] = np.maximum(hide['k'], .62 * (hide['v'][:, 2] < .2) * (hide['c'][:, 0] > .5)); S_ = Skin(Geo(hide['v'], [tuple(q) for q in hide['t'].tolist()]))
    kd = KDTree(len(hide['v'])); [kd.insert(p, i) for i, p in enumerate(hide['v'])]; kd.balance()
    asskin = lambda p: np.array([np.average(hide['w'][[i for _, i, _ in h]], 0, [1 / (d + .05) for _, _, d in h]) for h in (kd.find_n(q, 5) for q in p)])
    def worn(*gs, k=None):                                                      # what lies on the skin moves exactly as it does
        n = len(F.out); F.add(*gs)
        for o in F.out[n:]: o['w'] = asskin(o['v']); o['k'] = o['k'] if k is None else np.full(len(o['v']), k)
    # plates down the belly, each lapped over the next, and the bowl of the pelvis
    for i, (z, w, h_) in enumerate(((.16, 1.0, .30), (-.10, .95, .29), (-.34, .95, .28), (-.58, .98, .28), (-.84, 1.0, .36))):
        def f(u, v, z=z, w=w, h_=h_, i=i): a = (u - .5) * 2; zz = z + .10 * a * a * (1 if i < 4 else .8) - (v - .35) * h_ * (1 if i < 4 else 1.5 - .7 * abs(a)); c, n_ = S_.near(S_.out((0, 0, zz), (math.cos(a * w), math.sin(a * w), 0), 2, .4)); return c + n_ * (.0 + .075 * v)
        worn(shell(f, 13, 5, .06, 0, col='main'), k=.56 if i % 2 else .60)
    F.add(pair([ball(q, r, None, 'main', j, 12) for q, r, j in ((F.el, .20, 'foL'), (T2.el, .155, 'fo2L'), (KN, .185, 'shinL'), (HIP + A(.02, .10, -.04), .27, 'thighL'), (AN, .12, 'footL'))]))
    for o in F.out[-10:]: o['k'][:] = .74
    # the abdomen, ringed, behind the legs
    ab = lambda t: np.array([np.interp(t, [0, .25, .5, .75, 1], q) for q in ([-.12, -.42, -.72, -.98, -1.15], [0] * 5, [-1.05, -1.75, -2.55, -3.35, -4.10])]); q = np.linspace(0, 1, 43); ph = q * 7.0 % 1; rad = np.interp(q, [0, .2, .5, .8, 1], [.34, .50, .47, .33, .06]) * (1 + .20 * (ph - .4))
    g = loft([ab(t) for t in q], rad, 26, 64, up=X); th = np.arange(len(g.v)) % 26 * 2 * math.pi / 26; kk = np.clip((np.sin(2 * math.pi * (g.u * 7 + .05 * np.abs(np.sin(th * 4))) - 2.6)) * .8 + .1, 0, 1) * (g.u > .08) * (g.u < .97); z = g.v[:, 2]; t = step(-1.9, -2.8, z); s = step(-1.0, -1.5, z); C = np.zeros((len(z), 5)); C[:, 0] = 1
    piece(F, g.v, g.f, C, on(('hips', 1 - s), ('abd', s * (1 - t)), ('abd2', s * t))(len(z)), .5 + .28 * kk)

    # ---- fur: a deep ruff, longest in front where it comes to a point, and locks at the shoulders and all four wrists
    rnd = np.random.default_rng(4)
    for r, (z, R, L, w, n, dr) in enumerate(((.62, .98, .74, .155, 24, -1.35), (.84, 1.06, .84, .165, 26, -1.05), (1.08, 1.06, .82, .165, 26, -.80), (1.32, .98, .74, .155, 24, -.52), (1.54, .84, .64, .145, 20, -.26), (1.74, .66, .52, .13, 16, .02), (1.90, .52, .42, .12, 13, .35))):
        for i in range(n):
            a = 2 * math.pi * (i + .5 * (r % 2) + .30 * rnd.uniform(-1, 1)) / n; d = A(math.cos(a), math.sin(a), 0); fr = max(0, d[0]) ** 2; l = L * (1 + (.55 if r < 3 else .2) * fr) * rnd.uniform(.80, 1.25); b = A(.04 * r - .02, 0, z + .06) + d * R * .80; e = unit(d * (1 - .45 * fr * (r < 3)) + A(0, 0, dr) + A(-d[1], d[0], 0) * (rnd.uniform(-.25, .25) - .5 * d[1] * (r < 3) * (d[0] > 0)))
            v, f, C, k, t = tuft([b - d * .12, b + unit(d + A(0, 0, .5 * dr)) * l * .5, b + e * l + A(0, 0, -.08)], w, d * .6 + A(0, 0, 1), 'main' if r == 0 and fr < .35 or i % 7 == 3 and fr < .5 else 'acc', None, .74, 5, .75); s = step(.1, .9, t) * (.8 if r < 4 else .3); W = on(('chest' if r < 4 else 'neck', 1 - s), ('ruff', s))(len(v)); piece(F, v, f, C, W, k)
    for p, d, L, w in [((.72, .0, .62), (.22, 0, -1), 1.10, .22), ((.68, .20, .66), (.22, .02, -1), 1.0, .20), ((.58, .42, .66), (.20, .06, -1), .85, .19)]:                      # the bib
        v, f, C, k, t = tuft([p, A(*p) + unit(d) * L * .5 + A(.12, 0, 0), A(*p) + unit(d) * L], w, A(1, .2, .3), 'acc', m=7); W = on(('chest', 1 - .8 * t), ('ruff', .8 * t))(len(v)); two(v, f, C, W, k) if p[1] else piece(F, v, f, C, W, k)
    for G, reg, k in ((F, 'armL', 1), (T2, 'arm2L', .72)):
        for i in range(8): a = 2 * math.pi * i / 8; c, s = math.cos(a) * k, math.sin(a) * k; v, f, C, e, _ = tuft(G.up([(c * .22, s * .22, .22 * k), (c * .32, s * .32, .60 * k), (c * .24, s * .24, 1.12 * k)]), .17 * k, G.up((c, s, 0))[0] - G.sh, 'main' if i % 3 else 'acc'); two(v, f, C, reg, e)
        Lf = 2.7 if k == 1 else 1.8
        for r in range(2):
            for i in range(10): a = 2 * math.pi * (i + .5 * r) / 10; c, s = math.cos(a) * k, math.sin(a) * k; z0 = Lf - (.62 - .22 * r) * k; v, f, C, e, _ = tuft(G.fo([(c * .13, s * .13, z0), (c * .34, s * .34, z0 + .20 * k), (c * .37, s * .37, z0 + (.52 + .1 * rnd.uniform(-1, 1)) * k)]), .13 * k, G.fo((c, s, 0))[0] - G.el, 'acc', m=5, fat=.7); two(v, f, C, 'foL' if k == 1 else 'fo2L', e)

    # ---- wings: thin cupped sheets. Lines run from the root out to the edge (a, from the front vein to the back one) and along the edge (r, 0 at the root to 1)
    lin = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1)
    def even(P, n): Q = spline(P, 240); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]); return lambda t: np.array([np.interp(t * s[-1], s, Q[:, k]) for k in (0, 1)]).T
    def sheet(lead, edge, trail, off, eye, er, cells, per, nr, cup, back, W):
        L, M, T = even(lead, 0), even(edge, 0), even(trail, 0); a = np.linspace(0, 1, cells * per + 1); g_ = 1 + 1.5 * np.exp(-((np.linspace(0, 1, 200) - eye[2]) / .16) ** 2) + 1.2 * np.exp(-((np.linspace(0, 1, 200) - .93) / .10) ** 2); cs = np.concatenate([[0], np.cumsum(g_[1:] + g_[:-1])]); r = np.interp(np.linspace(0, 1, nr), cs / cs[-1], np.linspace(0, 1, 200))
        A_, R_ = np.meshgrid(a, r, indexing='ij'); q, p = A_[..., None], R_[..., None]; wave = np.abs(np.sin(cells * math.pi * a)); E = M(a); c0 = A(2.2, -.3) if off is None else A(1.2, -1.2); E = E + (E - c0) / np.linalg.norm(E - c0, axis=1)[:, None] * ((wave - .5) * .17 * np.minimum(1, 6 * np.minimum(a, 1 - a)))[:, None]
        XY = (1 - q) * L(r)[None] + q * T(r)[None] + p * (E[:, None] - (1 - q) * M(np.zeros(1)) - q * M(np.ones(1))); x, y = XY[..., 0], XY[..., 1]; w = wave[:, None]; ln = np.linalg.norm(np.diff(XY, axis=1), axis=2).sum(1)[:, None]; de = (1 - R_) * ln          # de: how far in from the edge
        dv = np.abs((A_ * cells + .5) % 1 - .5); wid = np.linalg.norm(np.gradient(XY, axis=0), axis=2) * per; vein = np.exp(-(dv * wid / .040) ** 2) * step(.03, .12, R_)                      # dv: how far from the nearest vein, in cells
        h = cup * np.sin(np.minimum(1, R_) * math.pi * .85) + .05 * w * step(.2, .9, R_) - .10 * (A_ - .4) ** 2 * R_ + .02 * vein; O = hinge + (A(0, 0, 0) if off is None else A(*off)); P = O + (x * WK)[..., None] * S + (y * WK)[..., None] * FW + (h - back)[..., None] * NW; thk = (.09 * (1 - R_) + .030)[..., None]; P1, P2 = P + NW * thk / 2, P - NW * thk / 2
        C = np.zeros(x.shape + (5,)); C[..., 0] = 1; put = lambda c, k: C.__setitem__(Ellipsis, C * (1 - np.clip(k, 0, 1))[..., None] + np.eye(5)[COL.index(c)] * np.clip(k, 0, 1)[..., None]); s = .06; rr = np.hypot(x - eye[0], y - eye[1]); arc = lambda d, t, bow=.20: lin(t / 2 + s, t / 2 - s / 2, np.abs(de + bow * w - d))
        put('acc', lin(.30, .34, R_ + .06 * (1 - w)) * lin(1.62, 1.72, de - .55 * w) * lin(.40, .52, w - .55 * np.maximum(0, R_ - .5)))                                                            # a pale wash in the middle, cell by cell
        put('acc', arc(.78, .20, .30) * lin(.15, .3, w))                                                                              # crescents along the edge
        k = np.zeros_like(x); shade = lambda q: np.maximum(k, q, out=k); shade(vein * .9); shade(arc(1.22, .22, .34)); shade(arc(.40, .20, .24)); shade(lin(.16, .02, de)); shade(lin(.34, .08, R_) * .8)
        zig = .19 + .055 * (np.abs(np.sin(cells * math.pi * A_)) - .5); put('dark', lin(.034, .014, np.abs(R_ - zig)))                                       # the jagged band across the root
        for q_, c in ((1, 'dark'), (.79, 'acc'), (.50, 'dark'), (.25, 'glow')): put(c, lin(er * q_ + s, er * q_ - s, rr)); k *= lin(er - .02, er + .06, rr) if c == 'dark' and q_ == 1 else 1
        C = C.reshape(-1, 5); nu, nv = x.shape; n = nu * nv; I = lambda i, j, b=0: b * n + i * nv + j; f = []
        for i in range(nu - 1):
            for j in range(nv - 1): f += [(I(i, j), I(i + 1, j), I(i + 1, j + 1), I(i, j + 1)), (I(i, j, 1), I(i, j + 1, 1), I(i + 1, j + 1, 1), I(i + 1, j, 1))]
            f += [(I(i, 0, 1), I(i + 1, 0, 1), I(i + 1, 0), I(i, 0)), (I(i, nv - 1), I(i + 1, nv - 1), I(i + 1, nv - 1, 1), I(i, nv - 1, 1))]
        for j in range(nv - 1): f += [(I(0, j), I(0, j + 1), I(0, j + 1, 1), I(0, j, 1)), (I(nu - 1, j, 1), I(nu - 1, j + 1, 1), I(nu - 1, j + 1), I(nu - 1, j))]
        k = (.5 + .28 * np.clip(k, 0, 1)).ravel(); w_ = W(P.reshape(-1, 3), R_.ravel()); two(np.vstack([P1.reshape(-1, 3), P2.reshape(-1, 3)]), f, np.vstack([C, C]), np.vstack([w_, w_]), np.concatenate([k, k])); return P[0], w_[:nv]
    def fore(p, r): d = F.wt - F.wh; t = step(.35, 1.35, (p - F.wh) @ d / (d @ d)); e = step(.55, 1.0, r) * t; return on(('wingL', 1 - t), ('tipL', t - e), ('edgeL', e))(len(p))
    def hind(p, r): t = step(.35, .95, r); return on(('hindL', 1 - t), ('hind2L', t))(len(p))
    ld, wl = sheet([(0, .35), (1.2, 1.25), (2.9, 2.35), (4.4, 2.95), (5.3, 2.90)], [(5.3, 2.90), (5.85, 2.35), (5.65, .95), (5.10, -.35), (4.70, -1.45), (4.15, -1.90)], [(0, -.55), (.7, -1.25), (2.2, -1.80), (4.15, -1.90)], None, (3.05, .75, .52), .92, 9, 7, 50, .34, 0, fore)
    sheet([(0, .25), (.9, .30), (2.2, .15), (3.2, -.15)], [(3.2, -.15), (3.85, -1.0), (3.65, -2.1), (2.80, -3.0), (1.75, -3.40), (.95, -3.15)], [(-.05, -.45), (.15, -1.5), (.45, -2.4), (.95, -3.15)], HO, (2.02, -1.30, .56), .70, 8, 7, 37, .22, .06, hind)
    g = loft(ld[::3], np.interp(np.linspace(0, 1, len(ld[::3])), [0, .3, 1], [.17, .11, .035]), 9, len(ld[::3]), up=NW, cap=0); C = np.zeros((len(g.v), 5)); C[:, 1] = 1; two(g.v, g.f, C, np.repeat(wl[::3], 9, 0))                                  # the stiff front edge
    for i in range(6): b = hinge + A(.20, -.12, .60 - i * .30); d = S * (1 - i * .10) + FW * (.55 - .34 * i); v, f, C, k, _ = tuft([b, b + d * .45 + NW * .10, b + d * 1.0 + NW * .06], .24, NW, 'acc' if i % 2 else 'main'); two(v, f, C, 'wingL' if i < 4 else 'hindL', k)

    # ---- head: lantern eyes, a small dark mouth, ferns ----
    F.add(pair([ball(H((.36, .46, .48))[0], (.49, .35, .53), rot(0, 12, 28), 'dark', 'head', 18), ball(H(A(.36, .46, .48) + rot(0, 12, 28) @ A(.10, .13, 0))[0], (.47, .35, .50), rot(0, 12, 28), 'glow', 'head', 22)]))
    F.add(pair(talon(H((.80, .10, .04), (.92, .15, -.10), (.92, .07, -.24)), .065, 'dark', 'head')), ball(H((.93, 0, .05))[0], (.05, .11, .05), None, 'dark', 'head', 10))
    v, f, C, k, _ = tuft(H((.62, .17, .22), (.84, .24, .10), (.94, .26, -.12)), .13, A(1, .3, .6), 'main', m=6); two(v, f, C, 'head', k + .06)
    for i in range(3):                                                          # fur over the back of the head
        for j in range(5): a = math.pi - (j + .5 * (i % 2)) * .36; e_ = math.radians((62, 28, -8)[i]); o_ = A(math.cos(a) * math.cos(e_), math.sin(a) * math.cos(e_), math.sin(e_)); b = H((.1, 0, .5))[0] + o_ * A(.72, .72, .66) * HK; dn = unit(A(0, 0, -1) + o_ * o_[2] + A(-.1, 0, 0)); v, f, C, k, _ = tuft([b - dn * .1, b + dn * .22 + o_ * .10, b + dn * .52 + o_ * .10], .17, o_, 'main' if (i + j) % 3 else 'acc', m=5); two(v, f, C, 'head', k) if abs(b[1]) > .05 else piece(F, v, f, C, 'head', k)
    lp = unit(A(-.42, .30, .86)); l1 = unit(np.cross(lp, A(0, 1, 0))); l2 = np.cross(lp, l1); RL = rot(0, 12, 28)       # sleepy lids: a cap of fur-skin over the top of each eye, lower at the outer corner
    lid = lambda a, v: H((.41, .48, .485))[0] + HK * RL @ (A(.54, .46, .57) * (lp * math.cos(v * .80) + (l1 * math.cos(a * 2 * math.pi) + l2 * math.sin(a * 2 * math.pi)) * math.sin(v * .80)))
    F.add(pair(shell(lid, 20, 6, .09, .045, 'main', 'main', 'head', closed=True)))
    for i in range(4): y = .10 + i * .13; v, f, C, k, _ = tuft(H((.42 - .05 * i, y, .98 - .04 * i), (.2, y * 1.2, 1.24 - .03 * i), (-.2, y * 1.5, 1.24 - .05 * i)), .12, A(0, .3, 1), 'main' if i % 2 else 'acc', m=6); two(v, f, C, 'head', k)
    rib = spline(H((.42, .22, .92), (.60, .55, 1.45), (.58, 1.10, 2.05), (.42, 1.70, 2.50), (.22, 2.15, 2.66)), 46); g = [loft(rib[::3], np.linspace(.075, .025, 16), 7, 18, col='dark')]; T = np.gradient(rib, axis=0)
    for i in range(17):
        k = 6 + int(i * 2.3); q = i / 16; t = unit(T[k]); s = unit(np.cross(t, A(1, .1, .35))); L = .70 * math.sin(math.pi * (.14 + .82 * q)) ** .8
        for sg in (1, -1): d = unit(s * sg + t * .70); g.append(loft([rib[k], rib[k] + d * L * .55, rib[k] + d * L + t * .14 * L], [(.035, .052), (.035, .060), (.010, .016)], 4, 4, up=A(1, .1, .35), cap=0, col='main'))
    for q in g: C = np.zeros((len(q.v), 5)); C[:, COL.index(q.col)] = 1; t = step(.25, .75, np.linalg.norm(q.v - rib[0], axis=1) / np.linalg.norm(rib[-1] - rib[0])); two(q.v, q.f, C, on(('antL', 1 - t), ('ant2L', t))(len(t)), np.full(len(t), .69))

    # ---- hands: three slender fingers and a thumb on each of the four, shut by their own hinges ----
    for G, n, k in ((F, '', 1.12), (T2, '2', .90)):
        o, c = open_hand(G, k, 3, w=.23, L=1.22, r=.075, wrist=(.12, .125), spread=25, pitch=(20, -14, -48), claw=dict(L=.36, r=.9, col='dark'), thick=.105, col='dark', on='foreL' if not n else 'hand2L', thumb=dict(yaw=-58, L=.84)); m = 2
        for i in range(3): o[1 + i * m + 1].set(on=f'claw{n}L'); c[i].set(on=f'claw{n}L')
        o[-1].set(on=f'thumb{n}L'); c[3].set(on=f'thumb{n}L'); F.flesh(pair(o), vox=.030, smooth=2, tris=3900, long=.3, soft=.08, wblur=2); iron(F.out[-1]); F.add(pair(forged(c)))
    F.add(pair([horn(F.fo([(.1, y, z), (.28, y * 1.6, z - .02), (.40, y * 2, z - .16)]), .075, 6, 4, 'dark', 'foL') for y, z in ((.05, .75), (-.05, 1.15))] + [talon([TO + A(0, q * .03, .04), TO + A(.12, q * .09, -.14), TO + A(.10, q * .12, -.36)], .055, 'dark', 'footL') for q in (-1, 0, 1)]))

    # ---- the lamp: a gold seal on a chain from one low hand ----
    brass = lambda k: [q.update(u=np.full(len(q['v']), .52)) for q in F.out[-k:]]; n = 13
    F.add([ring([lamp + A(math.sin(a) * .050 * (i % 2), math.sin(a) * .050 * ((i + 1) % 2), -.02 - i * CH / (n - 1) + math.cos(a) * .088) for a in np.linspace(0, 2 * math.pi, 9)[:-1]], .020, 'steel', 'chain' if i < n * .55 else 'medal', 5) for i in range(n)]); brass(n); c = lamp - A(0, 0, CH + .50)
    F.add(lathe([(.02, .10), (.26, .09), (.32, .05), (.42, .07), (.47, .0), (.42, -.07), (.32, -.05), (.26, -.09), (.02, -.10)], c, X, 28, col='steel', on='medal'), ring([c + A(0, math.sin(a) * .36, math.cos(a) * .36) + A(.06, 0, 0) for a in np.linspace(0, 2 * math.pi, 25)[:-1]], .025, 'steel', 'medal', 5)); brass(2); F.add([lathe([(.02, .17 * s), (.13, .14 * s), (.17, .06 * s)], c, X, 8, col='glow', on='medal') for s in (1, -1)])
    return F
