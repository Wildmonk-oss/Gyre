"""Galewing: a falcon the way a dancer would wear one. The arms are the wings.
From life: the crown is flat and a bony brow hoods the eye, which is the scowl; the breast is a deep keel over almost no waist; a bird stands on its toes, so what
looks like a backward knee is the heel, and the leg is feathered to there and scaled below. Primaries grow from the hand, secondaries from the forearm, and
rows of coverts are shingled over their roots. A falcon carries little: a harness with the medallion, two torn ribbons, and only if it must a few thin plates.
How it moves: every big feather hangs between three joints down the forearm (fanA at the wrist to fanC at the elbow), so the wing opens like a fan in a blow and folds
again after; the outer half of each feather turns on a second joint and comes late. Small feathers are laid on the skin and bend with it."""
from kit import *
from hands import *
from bull import Skin
from parts import *
from mathutils.kdtree import KDTree

HIP, KN, HK, FT = A(-.05, .56, -1.95), A(.50, .78, -4.05), A(-.42, .88, -6.15), A(.12, .94, -8.20)
GREY, TAN = .33, .46                                                        # how far along a horn the shader is to think this is: 'steel' then comes out as a grey feather, or as scaly bird skin

def vane(P, w, up, base='main', bands=(), m=9, asym=0, tip=.4, point=.75, root=.55, cup=.12, thick=.11, notch=0, u=GREY):
    """One feather along P: a raised shaft and two vanes that droop from it. w: half its width; bands: (colour, from, to) along it, meeting in a point at the shaft.
    asym: how much narrower the s > 0 vane is; point: 0.5 round to 1 pointed; notch: how much the outer half narrows, as in a hawk's primaries."""
    C = spline(P, m); t = np.linspace(0, 1, m); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9; V = []; K = []; tt = []; ed = []
    for i, q in enumerate(t):
        N = unit(np.asarray(up, float) - T[i] * np.dot(up, T[i])); B = np.cross(T[i], N); r = root + (1 - root) * step(0, .35, q); e = 1 if q < 1 - tip else max(0, 1 - ((q - 1 + tip) / tip) ** 2) ** point; W = w * max(.03, r * e) * (1 - notch * step(.35, .6, q)); h = thick * (1 - .7 * q)
        for s, z in ((-1, 0), (-.5, h * .7), (0, h * 1.5), (.5, h * .7), (1, 0), (0, -h)):
            V.append(C[i] + B * s * W * (1 - asym if s > 0 else 1) + N * (z - cup * W * s * s)); c = np.eye(5)[COL.index(base)]; x = q + .10 * abs(s) - .05
            for name, a, b in bands: k = np.clip((x - a) * m * .8 + .5, 0, 1) * np.clip((b - x) * m * .8 + .5, 0, 1); c = c * (1 - k) + np.eye(5)[COL.index(name)] * k
            K.append(c); tt.append(q); ed.append(.69 if abs(s) == 1 else .5)
    f = [(i * 6 + j, i * 6 + (j + 1) % 6, (i + 1) * 6 + (j + 1) % 6, (i + 1) * 6 + j) for i in range(m - 1) for j in range(6)] + [tuple(range(6))[::-1], tuple((m - 1) * 6 + j for j in range(6))]; g = Geo(V, f); g.C = np.array(K); g.t = np.array(tt); g.e = np.array(ed); g.U = np.full(len(V), u) if base == 'steel' else g.t * .45 + .05; return g

def build():
    # the wing first, on paper: it hangs from the left forearm
    G0 = Fighter('raptor', dict(u=2.6, f=2.7, sh=[-.02, 1.42, 1.12], rest=[.9, 3.7, -2.1], head=[.42, 2.75], r0=.46, r1=.32, r2=.30, tor=dict(w=1, d=1, h=1))); f0 = lambda *p: one(G0.fo, *p); ny, hy, hz = way(G0.fo)(0, 1, 0), way(G0.hand)(0, 1, 0), way(G0.hand)(.35, 0, 1)
    th = lambda q: math.radians(np.interp(q, [0, .35, .7, 1], [44, 57, 71, 83])); L0 = lambda q: np.interp(q, [0, .3, .6, .85, 1], [2.75, 3.3, 4.3, 4.95, 4.8]); li = lambda v: [float(x) for x in v]
    mid = lambda q, k: f0(.10 * (1 - q) + math.cos(th(q)) * L0(q) * k, 0, .05 + 2.62 * q + math.sin(th(q)) * L0(q) * k)
    wing = []
    for n, q, g, ph in (('A', 1, -.10, 0), ('B', .5, .28, -.5), ('C', 0, .62, -1.0)):
        wing += [dict(name=f'fan{n}L', on='foL', at=li(f0(.10 * (1 - q), 0, .05 + 2.62 * q)), grip=g, ax=li(ny), rate=1.6, ph=ph), dict(name=f'lag{n}L', on=f'fan{n}L', at=li(mid(q, .42)), x=.07, y=.06, z=.05, drag=.30, rate=1.9, ph=ph - .9)]
    F = Fighter('raptor', dict(start=[], feet=.1, lift=2.0, whirl=.55, panel=1.22, u=2.6, f=2.7, sh=[-.02, 1.42, 1.12], rest=[.9, 3.7, -2.1], head=[.42, 2.75], r0=.46, r1=.32, r2=.30, tor=dict(w=1.42, d=1.2, h=2.8),
        spine=[-1.80, -.55], legs=dict(hip=li(HIP), knee=li(KN), ankle=li(HK), ball=li(FT)), stance=[.03, .24, 0, 6.4, [.6, -3.7, 5.5], [1.3, 3.5, 5.7], -.04],
        hang=[dict(name='jaw', on='head', at=[.85, 0, 3.0], jaw=.5), dict(name='tail', on='hips', at=[-.5, 0, -1.95], x=.04, y=.07, z=.08, drag=.35, rate=1.7), dict(name='tailL', on='tail', at=[-.55, .10, -2.05], x=.03, z=.09, drag=.12, rate=1.7, ph=-.4), dict(name='tail2', on='tail', at=[-1.6, 0, -3.7], x=.06, y=.10, z=.07, drag=.45, rate=1.7, ph=-1.0),
            dict(name='ribA', on='chest', at=[-.62, .62, 1.95], x=.10, y=.12, z=.20, drag=.5, rate=2.9), dict(name='ribA2', on='ribA', at=[-1.75, 1.05, 2.35], x=.12, y=.20, z=.26, drag=.7, rate=2.9, ph=-1.1), dict(name='ribB', on='chest', at=[-.62, .55, 1.85], x=.12, y=.14, z=.18, drag=.6, rate=2.5, ph=1.3), dict(name='ribB2', on='ribB', at=[-1.6, .75, 1.75], x=.14, y=.22, z=.24, drag=.8, rate=2.5, ph=.2),
            dict(name='medal', on='chest', at=[1.22, 0, .45], x=.02, y=.04, drag=.15), dict(name='crestL', on='head', at=[-.05, .12, 3.75], x=.04, y=.05, z=.04, drag=-.28, rate=2.1), dict(name='crest2L', on='crestL', at=[-.95, .30, 4.35], x=.05, y=.09, z=.06, drag=-.35, rate=2.1, ph=-.9),
            dict(name='terL', on='upL', at=[-.35, 1.9, .2], x=.05, y=.05, z=.04, drag=.15, rate=1.8, ph=-.4), dict(name='clawL', on='handL', at=li(one(G0.hand, .72, 0, .05)), grip=.75, ax=li(hy), rate=1.9), dict(name='thumbL', on='handL', at=li(one(G0.hand, .27, -.29, -.08)), grip=.55, ax=li(hz), rate=1.9, ph=.6), *wing],
        gear=dict(head=dict(t=[-.3, .70, .50], b=[.78, .85], c=1.2, r=.78), sh=.72)))
    HK_ = 1.2; H = lambda *P: (F.headf(P) - F.hd) * HK_ + F.hd; Y = A(0, 1, 0); X = A(1, 0, 0); rnd = np.random.default_rng(7)
    turn = [F.ix[(b[:-1] + ('L' if b[-1] == 'R' else 'R')) if b[-1] in 'LR' else b] for b in F.bones]

    # ---- one skin: a keel of a breast over a dancer's waist, wing arms, and legs feathered to the heel
    body = [loft([(-.16, 0, 2.0), (-.05, 0, 1.35), (.10, 0, .6), (.06, 0, -.2), (.0, 0, -.8), (-.05, 0, -1.45), (-.08, 0, -2.05), (-.08, 0, -2.45)], [(.52, .74), (.84, 1.14), (.96, 1.20), (.78, .94), (.60, .78), (.60, .84), (.56, .84), (.34, .48)], 28, up=X)]
    body += pair([ball((.44, .46, .80), (.54, .66, .66), rot(0, 12, 18)), loft([(-.26, .25, 1.98), (-.20, .78, 1.52), (-.05, 1.3, 1.14)], [.44, .46, .44]), loft([(-.50, .40, 1.6), (-.55, .66, 1.0), (-.40, .58, .1), (-.24, .36, -.75)], [(.25, .38), (.33, .45), (.24, .42), (.18, .28)]), ball((-.36, .42, -2.0), (.44, .42, .50))])
    neck = [loft([(-.14, 0, 1.4), (-.10, 0, 2.0), (.08, 0, 2.55), (.32, 0, 3.05)], [(.80, 1.02), (.70, .82), (.62, .68), (.58, .66)], 22, up=X, on='neck')]
    skull = [loft(H((-.62, 0, .42), (-.2, 0, .5), (.35, 0, .48), (.75, 0, .38)), [(.38, .44), (.47, .60), (.42, .57), (.30, .36)], 24, sec='round', on='head')]
    skull += pair([ball(H((.2, .34, .16))[0], (.52, .36, .38), on='head'), loft(H((-.5, .34, .74), (.0, .52, .80), (.46, .56, .64), (.84, .28, .46)), [(.09, .17), (.10, .21), (.10, .21), (.06, .11)], 12, on='head')])
    arm = pair([loft([F.sh + A(-.1, -.35, .15), F.sh, *F.up([(0, 0, .7), (0, 0, 1.6)]), F.el], [.48, .58, .48, .39, .33], on='armL'), ball(F.up((-.05, 0, .30))[0], (.48, .48, .58), on='armL'), loft(F.up([(-.10, 0, .4), (-.14, 0, 1.1), (-.05, 0, 1.9)]), [.28, .34, .20], on='armL'), loft(F.up([(.12, 0, .6), (.16, 0, 1.3), (.1, 0, 2.2)]), [.21, .24, .15], on='armL'),
                loft([F.el, *F.fo([(0, 0, .5), (0, 0, 1.4), (0, 0, 2.2)])], [.33, .41, .33, .22], on='armL')])
    leg = pair([loft([HIP + A(0, .04, .20), HIP * .55 + KN * .45 + A(.02, .04, 0), KN], [(.72, .57), (.69, .58), (.44, .42)], 20, up=X, on='legL'), loft([HIP + A(-.30, .06, -.2), HIP * .45 + KN * .55 + A(-.30, .02, 0), KN + A(-.16, 0, -.2)], [.42, .38, .28], on='legL'), loft([KN + A(-.03, 0, .06), KN * .62 + HK * .38 + A(-.09, 0, 0), HK + (KN - HK) * .10], [(.41, .39), (.40, .36), (.25, .24)], 18, up=X, on='legL')])
    def paint(P, N):
        x, y, z = P.T; ay = np.abs(y); h = (P - F.hd) / HK_; hx, hy, hz = h[:, 0], np.abs(h[:, 1]), h[:, 2]; hd = z > 2.35
        lim = np.interp(z, [-2.75, -2.5, -2.0, -1.2, -.4, .4, 1.3, 2.0, 2.6], [.0, .20, .44, .62, .82, 1.0, .98, .72, .8]); belly = step(-.07, .07, lim - ay) * step(-.05, .2, N[:, 0]) * step(2.7, 2.45, z) * step(0, .2, x)
        cheek = step(.1, -.1, np.hypot((hx - .2) / .62, (hz + .1) / .40) - 1) * hd; mal = step(.17, .07, np.abs(hx - .32 + (hz - .2) * -.45) + .12 * step(-.1, -.5, hz)) * step(-.5, -.3, hz) * step(.55, .45, hz) * hd * (hy > .25); mask = step(.36, .20, np.hypot((hx - .40) / 1.9, (hz - .40) * 1.05)) * hd * (hy > .18)
        return [('acc', np.maximum(belly, cheek)), ('dark', np.maximum(mal, mask))]
    soft = body + neck + skull + arm + leg; S = Skin(F.flesh(body + neck + arm + leg, vox=.08, smooth=5, keep='geo'))
    F.flesh(soft, vox=.062, smooth=8, tris=17000, long=.32, soft=.22, paint=paint, marks=[both(crease([(.35, .62, 2.5), (.0, .85, 2.0), (-.3, .9, 1.8)], .1, .04))]); hide = F.out[0]; hide['z'] = step(.2, .4, hide['c'][:, 1]); hide['u'] = hide['z'] * .3
    kd = KDTree(len(hide['v'])); [kd.insert(p, i) for i, p in enumerate(hide['v'])]; kd.balance()
    asskin = lambda p: np.array([np.average(hide['w'][[i for _, i, _ in h]], 0, [1 / (d + .05) for _, _, d in h]) for h in (kd.find_n(q, 5) for q in p)])
    def lay(gs, W, sides=(1, -1)):
        """Coloured feathers on the left and mirrored on the right. W(points, t) -> weights on the left; None: they move as the skin under them does."""
        for s in sides:
            for g in gs:
                v = g.v * A(1, s, 1); ob = to_mesh([Geo(v, g.f if s > 0 else [q[::-1] for q in g.f])]); bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(ob.data); bm.free(); p, N, t = arrays(ob.data); bpy.data.objects.remove(ob)
                w = asskin(p) if W is None else W(g.v, g.t); w = w[:, turn] if W is not None and s < 0 else w; F.out.append(dict(v=p, n=N, t=t, c=g.C, u=g.U, k=g.e, z=np.ones(len(v)), w=w, soft=False))
    def on(*L):                                                             # weights from (joint, share) pairs, a share being a number or one per point
        def f(p, t): W = np.zeros((len(p), len(F.bones))); [np.add.at(W, (slice(None), F.ix[j]), k(p, t) if callable(k) else k) for j, k in L]; return W
        return f
    def worn(*gs):                                                          # what is strapped on moves exactly as the skin under it
        n = len(F.out); F.add(*gs)
        for o in F.out[n:]: o['w'] = asskin(o['v'])
    def coat(p, d, L, w, base='main', bands=(), lift=.07, sink=.03, m=6, **k):
        """A feather lying on the skin: from p along d, its tip standing off by lift."""
        P = []; N = None
        for q in np.linspace(0, 1, 5): c, n = S.near(p + d * L * q); N = n if N is None else unit(N * .5 + n * .5); P.append(c + N * (lift * q - sink * (1 - q)))
        return vane(P, w, N, base, bands, m=m, **k)
    ray = lambda az, z, x0=0: S.out((x0, 0, z), (math.cos(az), math.sin(az), 0), 3, .8)

    # bill: cere, a deep hook, the gape running back under the eye
    F.flesh([loft(H((.6, 0, .36), (.86, 0, .40), (1.10, 0, .31), (1.27, 0, .08), (1.27, 0, -.2)), [(.26, .31), (.26, .24), (.21, .16), (.11, .10), (.02, .02)], 18, 22, on='head')] + pair([loft(H((.25, .46, .15), (.6, .34, .14), (.9, .18, .13)), [(.03, .06), (.045, .08), (.05, .08)], 10, on='head')]), vox=.04, smooth=3, tris=1600, paint=lambda P, N: [('steel', np.ones(len(P)))])
    o = F.out[-1]; h = (o['v'] - F.hd) / HK_; o['z'][:] = 1; o['u'] = np.interp(h[:, 0] - .75 * h[:, 2], [.3, .75, .95, 1.25], [.62, .50, .30, .03])
    F.flesh([loft(H((.3, 0, .02), (.65, 0, .0), (.95, 0, .02), (1.12, 0, .08)), [(.1, .32), (.1, .21), (.08, .13), (.03, .05)], 14, on='jaw')], vox=.04, smooth=3, tris=700, paint=lambda P, N: [('steel', np.ones(len(P))), ('dark', step(.4, .7, N[:, 2]))])
    o = F.out[-1]; h = (o['v'] - F.hd) / HK_; o['z'][:] = 1; o['u'] = np.interp(h[:, 0], [.6, .85, 1.1], [.5, .34, .08])
    F.add(pair([ball(H((.50, .47, .41))[0], (.215, .13, .165), rot(0, 18, -24), 'glow', 'head', 14), ball(H((.80, .185, .47))[0], (.06, .04, .045), rot(0, 20, -20), 'dark', 'head', 8)]))
    lp = unit(A(.36, .12, .92)); l1 = unit(np.cross(lp, Y)); l2 = np.cross(lp, l1); RL = rot(0, 18, -24)       # the hooded eye: a lid cut low toward the bill
    lid = lambda a, v: H((.50, .47, .41))[0] + HK_ * RL @ (A(.245, .160, .19) * (lp * math.cos(v * .84) + (l1 * math.cos(a * 2 * math.pi) + l2 * math.sin(a * 2 * math.pi)) * math.sin(v * .84)))
    F.add(pair(shell(lid, 16, 5, .06, .035, 'dark', 'main', 'head', closed=True)))

    # ---- the hand on the leading edge of the wing: three long scaled fingers and a thumb
    toes, claws = open_hand(F, .90, 3, w=.33, L=1.08, r=.125, wrist=(.19, .20), spread=19, pitch=(14, -28, -60), claw=dict(L=.52, r=.90, col='dark'), pad=True, thick=.15, col='steel', thumb=dict(yaw=-66, L=.86), on='foreL')
    for i in range(3): [g.set(on='clawL') for g in toes[1 + i * 5 + 1:1 + i * 5 + 5]]; claws[i].set(on='clawL')
    [g.set(on='thumbL') for g in toes[-3:]]; claws[3].set(on='thumbL'); toes.append(loft([*F.fo([(0, 0, 1.75), (0, 0, 2.3)]), F.ha], [.22, .215, .205], on='foreL', col='steel'))
    F.flesh(pair(toes), vox=.036, smooth=4, tris=5200, long=.3, soft=.10, wblur=2); o = F.out[-1]; q = (o['v'] * A(1, 0, 1) + np.outer(np.abs(o['v'][:, 1]), Y) - F.ha) @ F.dF; o['u'] = np.interp(q, [-1, 0, 1.0, 2.0], [.40, .50, .62, .70]); F.add(pair(forged(claws)))

    # ---- the wing: a sheet of feathers behind the arm. fo's x is the way the elbow points, so they trail from it however the arm is thrown
    fx, fy, fz = way(F.fo)(1, 0, 0), way(F.fo)(0, 1, 0), way(F.fo)(0, 0, 1); ux, uy, uz = way(F.up)(1, 0, 0), way(F.up)(0, 1, 0), way(F.up)(0, 0, 1)
    rt = lambda q: one(F.fo, .10 * (1 - q) + .34 * float(step(.55, 1, q)), .16 * float(step(.55, 1, q)), .05 + 2.62 * q)
    def swing(q, late=1, L=1):                                                 # how a feather at q along the forearm shares its joints; L: its length against the longest there, for the late half
        a, b, c = max(0, 2 * q - 1), 1 - abs(2 * q - 1), max(0, 1 - 2 * q); k = lambda p, t: late * step(.30, .85, t * L)
        return on(*[(f'fan{n}L', lambda p, t, w=w: w * (1 - k(p, t))) for n, w in (('A', a), ('B', b), ('C', c)) if w], *[(f'lag{n}L', lambda p, t, w=w: w * k(p, t)) for n, w in (('A', a), ('B', b), ('C', c)) if w])
    def quill(q, L, w, lift, base, bands=(), bend=.07, side=1, **k):
        r = rt(q) + fy * lift; d = fx * math.cos(th(q)) + fz * math.sin(th(q)); n = fy * side
        return vane([r - d * .12, r + d * L * .35 + n * bend * L * .5, r + d * L * .7 + n * bend * L * .45 + fx * .02 * L, r + d * L - n * bend * L * .15 + fx * .10 * L * q], w, unit(n + .16 * np.cross(d, n)), base, bands, **k)
    n = 14
    for i in range(n):
        q = i / (n - 1); pr = q > .42; L = L0(q) * (1 + .03 * (-1) ** i)
        lay([quill(q, L, .42 if pr else .44, .03 - .012 * i, 'main', [('acc', .50, .76), ('dark', .76, 9)] if pr else [('acc', .62, .90), ('dark', .90, 9)], m=18, asym=.25 if pr else .05, point=.8 if pr else .62, notch=.20 if q > .6 else 0, tip=.45 if pr else .32)], swing(q))
        lay([quill(q, L * .97, .40 if pr else .42, -.05 - .012 * i, 'steel', [('dark', .84, 9)], side=-1, bend=-.07, m=13, asym=.2 if pr else .05, point=.8 if pr else .62, notch=.18 if q > .6 else 0, tip=.45 if pr else .32, thick=.07, u=GREY + .05 * (-1) ** i)], swing(q))
    for row, (k, w, lift, n) in enumerate(((.60, .40, .10, 11), (.42, .38, .18, 10), (.27, .35, .26, 9), (.14, .30, .33, 8))):
        for i in range(n): q = min(1, (i + .5 * (row % 2)) / (n - 1)) * .97; lay([quill(q, L0(q) * k * rnd.uniform(.94, 1.06) + .25, w * (1 - .22 * q), lift - .010 * i, 'main', m=9 - row, point=.62, tip=.5)], swing(q, 1, k))
    for i in range(9): q = i / 8 * .97; lay([quill(q, L0(q) * .46, .42, -.16 + .008 * i, 'steel', side=-1, m=8, point=.6, bend=.0, u=.44, thick=.07)], swing(q, 1, .46))      # the lining
    for r, (k, o_, m, c) in enumerate(((1, .02, 7, 0), (.68, .13, 6, 0), (.40, .22, 6, 0), (.95, -.08, 6, 1))):       # tertials: from the back of the upper arm, joining the wing to the body
        for i in range(m):
            q = min(1, (i + .5 * (r % 2)) / (m - 1)); b = one(F.up, .10, o_, .30 + 2.25 * q); a = math.radians(48 + 20 * q); d = unit(ux * math.cos(a) + uz * math.sin(a)); L = k * (1.40 - .05 * q); u_ = -uy if c else uy
            g = vane([b - d * .1, b + d * L * .4 + u_ * .07 * L, b + d * L * .75 + u_ * .06 * L, b + d * L], .36, u_, 'steel' if c else 'main', (), m=9, point=.65, tip=.45, thick=.07 if c else .11); lay([g], on(('upL', lambda p, t: 1 - step(.1, .8, t)), ('terL', lambda p, t: step(.1, .8, t))))

    # ---- small feathers, laid on the skin row over row
    # breast: white scallops
    for r, z in enumerate(np.arange(-.45, 1.95, .29)):
        hw = np.interp(z, [-.6, .4, 1.3, 1.9], [.96, 1.06, 1.00, .76]); n = 6 + (r % 2)
        for i in range(n):
            a = ((i + .5) / n * 2 - 1) * hw
            if a > -1e-6: p = ray(a, z + .30); lay([coat(p, unit(ray(a * 1.02, z - .22) - p), .60, .25, 'acc', m=6, point=.62, tip=.6, lift=.085, thick=.07)], None, (1, -1) if a > 1e-6 else (1,))
    # belly: five white bands cut to a V, each lapped over the next, dark where they go under
    for i in range(6):
        zt = -.42 - i * .33
        def bandf(u, v, zt=zt): a = (u - .5) * 2; lim = np.interp(zt, [-2.05, -1.4, -.4], [.26, .62, .98]); z = zt - .30 + .30 * abs(a) ** 1.25 - (v - .5) * (.43 - .20 * abs(a) ** 2); p = ray(a * lim, z); c, n_ = S.near(p); return c + n_ * (.012 + .075 * v)
        sh = shell(bandf, 17, 5, .05, 0, col='acc'); nv = np.arange(len(sh[0].v)) % 5; worn(sh); C = F.out[-1]['c']; k = np.array([0, 0, 0, .25, 1.])[nv]; C[:, COL.index('acc')] = 1 - k; C[:, COL.index('dark')] = k; F.out[-1]['z'][:] = 1; F.out[-1]['u'] = np.full(len(k), .2)
    # throat and nape: pointed hackles that end ragged over the breast and the shoulders
    for r, (z, L) in enumerate(((1.62, .66), (1.95, .62), (2.28, .55))):
        n = 13
        for i in range(n):
            a = (i + .5 * (r % 2)) / (n - .5) * math.pi; p = ray(a, z + .32, .1 * r - .1); white = a < .82 + .05 * r; q = S.near(p + A(math.cos(a) * .25, math.sin(a) * .25, -.6))[0]; lay([coat(p, unit(q - p), L * rnd.uniform(.85, 1.15), .19, 'acc' if white else 'main', m=7, point=.95, tip=.75, lift=.085, sink=.09, thick=.06, root=.25)], None)
    # back: broad ones, down to the rump
    for r, z in enumerate(np.arange(-1.8, 1.5, .42)):
        n = 4 + (r % 2)
        for i in range(n):
            a = math.pi - (i + (.5 if n == 4 else 0)) / n * 1.45; p = ray(a, z + .3); q = ray(a, z - .35); lay([coat(p, unit(q - p), .74, .28, 'main', m=6, point=.62, tip=.6, lift=.06, thick=.07)], None, (1,) if i == 0 and n == 5 else (1, -1))
    # shoulders: loose ragged feathers over the round of the arm
    sd = unit(F.dU); s1 = unit(np.cross(sd, X)); s2 = np.cross(s1, sd)
    for r, (z, L, w, lf) in enumerate(((1.15, .85, .27, .10), (.78, .90, .29, .14), (.40, .92, .30, .18), (.02, .85, .30, .20))):
        n = 9
        for i in range(n):
            a = (i + .5 * (r % 2)) / n * 2 * math.pi; o_ = s1 * math.cos(a) + s2 * math.sin(a)
            if o_ @ A(.0, .75, .75) < -.35: continue
            p = S.out(F.sh + sd * z, o_, 2, .5); lay([coat(p, unit(sd + o_ * .12), L * rnd.uniform(.8, 1.25), w, 'main', m=7, point=1.0, tip=.78, lift=lf * 1.2, sink=.06, thick=.07, root=.45)], None)
    # thighs and the ragged cuff over the heel
    for r, k in enumerate((.86, .62, .38)):
        c0 = HIP * (1 - k) + KN * k; d = unit(KN - HIP)
        for i in range(10):
            a = (i + .5 * (r % 2)) / 10 * 2 * math.pi; o_ = X * math.cos(a) + Y * math.sin(a); o_ = unit(o_ - d * (o_ @ d))
            if o_[1] < -.45: continue
            p = S.out(c0, o_, 2, .6); lay([coat(p, unit(d + A(0, 0, -.25)), .60 * rnd.uniform(.85, 1.15), .23, 'main', m=5, point=.95, tip=.75, lift=.06, sink=.06, thick=.05, root=.3)], None)
    d = unit(HK - KN); a1 = unit(np.cross(d, Y)); a2 = np.cross(d, a1)
    for r, (k, L, w, o0) in enumerate(((.80, .74, .17, .27), (.60, .72, .19, .35), (.38, .70, .20, .39))):
        for i in range(9): a = (i + .5 * r) / 9 * 2 * math.pi; o_ = a1 * math.cos(a) + a2 * math.sin(a); b = KN * (1 - k) + HK * k + o_ * o0 * .82; lay([vane([b, b + d * L * .4 + o_ * .07, b + d * L * .75 + o_ * .07, b + d * L * rnd.uniform(.9, 1.15) + o_ * .02], w, o_, 'main', m=6, point=.9, tip=.7, thick=.08)], on(('shL', 1)))
    # tail: long and narrow, banded like a kestrel's
    for i in range(5):
        a = math.radians(3 + i * 8.5); b = A(-.46, .03 + .055 * i, -1.85 - .02 * i); d = unit(A(-.60 * math.cos(a), math.sin(a) * .95, -.80 * math.cos(a))); L = 4.1 - .17 * i; u = unit(A(-.80, .06 * i, .60)); g = lambda sg, c, bd, m: vane([b - u * .04 * i, b + d * L * .4 + u * (.10 - .04 * i), b + d * L * .75 + u * (.14 - .04 * i), b + d * L + u * (.05 - .04 * i)], .40, u * sg, c, bd, m=m, point=.55, tip=.2, root=.5)
        e = i / 4; W = on(('tail', lambda p, t: (1 - e) * (1 - step(.3, .7, t))), ('tailL', lambda p, t: e * (1 - .5 * step(.3, .8, t))), ('tail2', lambda p, t: (1 - e) * step(.3, .7, t) + e * .5 * step(.3, .8, t))); top = g(1, 'main', [('acc', .40, .52), ('dark', .52, .60), ('acc', .60, .72), ('dark', .72, .80), ('acc', .80, .90), ('dark', .90, 9)], 24); low = g(-1, 'steel', [('dark', .52, .60), ('dark', .72, .80), ('dark', .90, 9)], 20); low.v -= u * .07; lay([top, low], W)
    for r, (L, z) in enumerate(((1.5, -1.6), (1.0, -1.45))):
        for i in range(4): a = math.radians(4 + i * 15); b = A(-.42 + .03 * r, .05 + .10 * i, z); d = unit(A(-.52 * math.cos(a), math.sin(a), -.80 * math.cos(a))); lay([vane([b, b + d * L * .5 + A(-.08, 0, .06), b + d * L], .32, A(-.8, .1 * i, .6), 'main', m=7, point=.7, tip=.5)], on(('hips', lambda p, t: 1 - step(0, .6, t)), ('tail', lambda p, t: step(0, .6, t))))
    # crest: plumes that stand up off the crown and are blown back
    for i, (y, x0, up_, bk, L, w, c) in enumerate(((.03, .20, 1.0, .65, 1.55, .20, 0), (.12, .10, .85, .85, 2.05, .21, 0), (.20, -.02, .66, 1.0, 2.25, .20, 1), (.24, -.18, .48, 1.05, 1.80, .19, 0), (.30, -.30, .25, 1.05, 2.05, .18, 1), (.34, -.42, .0, 1.0, 1.35, .17, 0))):
        b = H((x0, y, .92 - .10 * i * .5))[0]; d0, d1 = unit(A(-bk * .45, y * .5, up_ + .25)), unit(A(-bk, y * 1.0, up_ * .35 - .05)); w *= 1.45; P = [b - d0 * .1, b + d0 * L * .34, b + d0 * L * .42 + d1 * L * .36, b + d0 * L * .42 + d1 * L * .80 + A(0, 0, -.10)]
        lay([vane(P, w, A(.25, 1, .35), 'main', [('dark', .30 if c else .80, 9)], m=13, point=1.0, tip=.66, thick=.08, root=.35, cup=.2)], on(('head', lambda p, t: 1 - step(0, .15, t)), ('crestL', lambda p, t: step(0, .15, t) * (1 - step(.35, .8, t))), ('crest2L', lambda p, t: step(.35, .8, t))))
    for i, (x0, y, z) in enumerate(((.42, .10, .93), (.42, .28, .88), (.18, .34, .86), (.02, .46, .72), (-.2, .50, .58), (-.38, .44, .40))): b = H((x0, y, z))[0]; lay([vane([b - A(0, 0, .06), b + A(-.30, y * .1, .10), b + A(-.72, y * .25, .06)], .20, A(.1, y, 1), 'main', m=6, point=.9, tip=.7, thick=.09)], on(('head', 1)))      # the cap they grow out of

    # ---- feet: scaled below the heel, four toes, bent claws
    g = [loft([HK + (KN - HK) * .16, HK, HK * .5 + FT * .5, FT + A(0, 0, .06)], [.21, .225, .165, .22], 14, on='legL', col='steel')]; nails = []
    for yaw, l, r in ((-36, 1.12, .150), (-1, 1.34, .160), (33, 1.14, .150), (176, .78, .145)):
        y = math.radians(yaw); dr = A(math.cos(y), math.sin(y), 0); P = [FT, FT + dr * l * .34 + A(0, 0, .10), FT + dr * l * .68 + A(0, 0, -.06), FT + dr * l + A(0, 0, -.12)]
        g += [loft(P, [r * 1.15, r * 1.10, r * .98, r * .86], 12, 16, on='legL', col='steel'), ball(P[2] + A(0, 0, .02), r * 1.14, None, 'steel', 'legL', 12), ball(P[1] * .5 + P[2] * .5 - A(0, 0, .07), r * .95, None, 'steel', 'legL', 10), ball(P[3] - A(0, 0, .02), r * .98, None, 'steel', 'legL', 10)]; e = P[3]; q = dr; nails.append(talon([e - q * .08 + A(0, 0, .03), e + q * .20 + A(0, 0, .08), e + q * .40 + A(0, 0, .0), e + q * .50 + A(0, 0, -.20)], r * .84, 'dark', 'legL'))
    F.flesh(pair(g), vox=.042, smooth=4, tris=6000, long=.3, soft=.12, wblur=2, marks=[lambda P: -.016 * (np.sin((P[:, 2] - .25 * P[:, 0]) * 27) > .5) * (P[:, 2] > FT[2] + .25)]); o = F.out[-1]; v = o['v'] * A(1, 0, 1) + np.outer(np.abs(o['v'][:, 1]), Y); o['u'] = np.where(v[:, 2] > FT[2] + .3, np.interp(v[:, 2], [FT[2] + .3, HK[2]], [.50, .72]), np.interp(np.hypot(*(v - FT)[:, :2].T), [.1, 1.3], [.50, .70])); F.add(pair(forged(nails)))

    # ---- what he wears: crossed straps of leather with the medallion where they meet, and two torn ribbons
    md = S.out((0, 0, .50), X, 4); brass = lambda k: [q.update(u=np.full(len(q['v']), .52)) for q in F.out[-k:]]
    worn(pair(S.strap([md + A(-.02, .05, .02), (.80, .55, 1.15), (.30, .84, 1.95), (-.45, .74, 1.85), (-.85, .30, 1.30), (-.85, 0, 1.05)], .23, off=.13, th=.08, n=26)), pair(S.strap([md + A(-.02, .05, -.02), (.90, .60, .10), (.35, 1.0, -.22), (-.30, .90, -.16), (-.72, .40, .20), (-.85, 0, .55)], .23, off=.13, th=.08, n=24)))
    mp = S.near(A(-.9, 0, .80))[0] - X * .14; worn(crisp(lathe([(.10, -.08), (.27, -.06), (.27, .06), (.18, .09)], mp, (-1, 0, .1), 8, col='steel'), .02, 1), S.strap([(-.85, 0, 1.10), (-.85, 0, .50)], .22, off=.12, n=6)); F.out[-2]['u'] = np.full(len(F.out[-2]['v']), .52)
    mc = md + X * .15; F.add(lathe([(.10, -.12), (.34, -.08), (.40, .0), (.36, .08), (.30, .09), (.27, .05), (.02, .05)], mc, (1, 0, .05), 26, col='steel', on='medal'), lathe([(.24, .03), (.21, .12), (.12, .18), (.01, .20)], mc, (1, 0, .05), 16, col='steel', on='medal')); brass(2)
    kn = S.near(A(-.62, .62, 1.95))[0] + unit(A(-.62, .62, .6)) * .20; worn(ball(kn, (.17, .15, .17), None, 'acc', n=12), ring([kn + A(-.02, .0, .0) + A(math.cos(a) * .13, math.sin(a) * .11, 0) for a in np.linspace(0, 6.283, 13)[:-1]], .07, 'acc', 'body', 7))
    for nm, Q, ph in (('ribA', [(0, 0, 0), (-.55, .22, .30), (-1.15, .45, .42), (-1.75, .60, .22), (-2.35, .85, .28), (-3.0, 1.15, .02)], 0), ('ribB', [(0, 0, -.05), (-.45, .10, -.05), (-1.0, .15, -.22), (-1.55, .30, -.12), (-2.1, .50, -.35), (-2.65, .62, -.30)], 1.6)):
        C = kn + spline(Q, 26); wd = lambda v: (.10 + .17 * step(0, .30, v)) * (1 - .35 * step(.8, 1, v))
        def cloth(u, v, C=C, ph=ph):
            i = int(round(v * 25)); s = (u - .5) * 2; tear = (.10 + .16 * (abs(s) > .5) - .30 * (abs(s) < .3)) * (v > .97); a = .9 * math.sin(v * 4.2 + ph); return C[i] + A(.12 * math.sin(a), math.sin(a) * .8, math.cos(a)) * s * wd(v) + (C[25] - C[22]) * tear * 2 + A(0, .05 * math.sin(u * 6 + v * 9), 0)
        F.add(shell(cloth, 9, 26, .045, col='acc', on=nm)); o = F.out[-1]; t = np.tile(np.tile(np.linspace(0, 1, 26), 9), 2); W = np.zeros_like(o['w']); W[:, F.ix[nm]] = 1 - step(.30, .65, t); W[:, F.ix[nm + '2']] = step(.30, .65, t); o['w'] = W

    # ---- and if it must: thin plate, cut like feathers so that it can still fly
    with F.part('head'):
        br = Skin(F.flesh(skull, vox=.06, smooth=4, keep='geo'))
        def visor(u, v): a = (u - .5) * 2; x = .72 - 1.05 * v; w = np.interp(v, [0, .25, .7, 1], [.10, .52, .62, .30]); return br.out(H((x * .6, 0, .2))[0], unit(A(.9 - 1.5 * v, a * w * 1.6, 1.0)), 4) + unit(A(.3, a * .3, 1)) * (.10 + .05 * (1 - abs(a)))
        F.add(forged(shell(visor, 11, 9, .07, .035, 'acc', 'dark', 'head')), pair(forged(crisp(bar([(H((.02, .60, .62))[0], .13, .04, .03), (H((-.45, .78, .85))[0], .15, .04, .03), (H((-1.05, .92, 1.22))[0], .03, .02, .02)], (.3, 0, 1), .4, on='head'), .012, 1))), ball(visor(.5, .34) + A(.04, 0, .03), (.10, .07, .07), None, 'glow', 'head', 10))
    with F.part('shoulders'):
        for i, (R, e0, e1, j) in enumerate(((.66, 74, 118, 'halfL:.45+upL:.55'), (.75, 40, 90, 'halfL:1'), (.84, -8, 58, 'chest:.45+halfL:.55'))):
            def f(u, v): q = (u - .5) * 2; p = math.radians(62 * q); e = math.radians(e0 + (e1 - e0) * v + 24 * v * (1 - abs(q))); return F.sh + A(math.sin(p), math.cos(p) * math.sin(e), math.cos(p) * math.cos(e)) * (R + .16 + .10 * (1 - abs(q)) * v)
            F.add(pair(forged(shell(f, 13, 6, .07, .035, 'acc', 'dark' if i != 1 else 'main', j))))
        q0 = F.sh + A(.05, .35, 1.02); F.add(pair(rivet(q0, (0, .3, 1), .09, on='chest:.45+halfL:.55'))); F.add(pair(S.strap([q0 - A(0, .15, .1), (-.35, .95, 1.85), (-.75, .45, 1.45), (-.85, .1, 1.2)], .17, off=.18, th=.06, n=9)))
    with F.part('arms'):                                                    # a bracer on the leading edge only: the feathers have to come out behind
        def brace(u, v): a = math.pi + (u - .5) * 3.3 * (1 - .15 * v); z = .35 + 1.45 * v + .16 * math.cos((u - .5) * 3) * (v * 2 - 1); r = np.interp(z, [.3, 1.0, 1.8], [.45, .43, .34]); return F.fo((math.cos(a) * r, math.sin(a) * r, z))[0]
        F.add(pair(forged(shell(brace, 13, 8, .07, .035, 'acc', 'dark', 'foL')) + [rivet(F.fo((-.46, 0, z))[0], -fx, .06, on='foL') for z in (.6, 1.1)]))
        F.add(pair(forged([slab(lambda P: F.fo(P), [((-.41, 0, .55), .07, .04, .03), ((-.53, 0, 1.1), .10, .22, .03), ((-.39, 0, 1.75), .04, .05, .03)], (0, 1, 0), 'dark', 'foL', .8)])))
        F.add(pair(forged([slab(lambda P: F.hand(P), [((-.05, 0, .16), .16, .05, .03), ((.30, 0, .20), .22, .07, .03), ((.60, 0, .20), .19, .04, .03)], (0, 1, 0), 'dark', 'handL')])))
    with F.part('legs'):
        d = unit(FT - HK); fw = unit(X - d * d[0]); sd_ = np.cross(d, fw); sd_ = sd_ if np.cross(d, sd_) @ fw > 0 else -sd_
        F.add(pair(crisp(forged([bar([(HK + fw * .24 + d * .10, .06, .05, .04), (HK + fw * .26 + d * .40, .17, .07, .04), (HK + fw * .22 + d * 1.0, .13, .06, .04), (HK + fw * .24 + d * 1.55, .05, .04, .03)], sd_, .45, on='ftL')]), .018, 1)), pair([lathe([(.16, -.05), (.22, -.04), (.24, 0), (.22, .04), (.16, .05)], HK + d * z, d, 14, col='acc', on='ftL') for z in (.62, 1.15)]))
        fk = unit(A(1, 0, .45)); F.add(pair(crisp(forged([lathe([(.40, -.08), (.42, 0), (.29, .11), (.06, .17)], KN + fk * .46, fk, 7, col='dark', on='legL')]), .02, 1)), pair(lathe([(.10, .12), (.09, .20), (.01, .22)], KN + fk * .46, fk, 6, col='glow', on='legL')))
    return F
