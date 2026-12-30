"""Galewing: a falcon the way a dancer would wear one. The arms are the wings.
From life: the crown is flat and a bony brow hoods the eye, which is the scowl; the breast is a deep keel over almost no waist; a bird stands on its toes, so what
looks like a backward knee is the heel, and the leg is feathered to there and scaled below. Primaries grow from the hand, secondaries from the forearm, and
rows of coverts are shingled over their roots. A falcon carries little: a harness with the medallion, a scarf, and only if it must a few thin plates."""
from kit import *
from hands import *
from bull import Skin
from parts import *

def vane(P, w, up, col, m=9, asym=0, tip=.4, point=.75, base=.45, cup=.16, thick=.05, notch=0):
    """One feather along P: a raised shaft and two vanes that droop from it. w: half its width; col(t, s) -> colour, t along, s across from -1 to 1.
    asym: how much narrower the s > 0 vane is; point: 0.5 round to 1 pointed; notch: how much the outer half narrows, as in a hawk's primaries."""
    C = spline(P, m); t = np.linspace(0, 1, m); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; V = []; K = []
    for i, q in enumerate(t):
        N = unit(np.asarray(up, float) - T[i] * np.dot(up, T[i])); B = np.cross(T[i], N); r = base + (1 - base) * step(0, .35, q); e = 1 if q < 1 - tip else max(0, 1 - ((q - 1 + tip) / tip) ** 2) ** point; W = w * max(.03, r * e) * (1 - notch * step(.35, .6, q)); h = thick * (1 - .7 * q)
        for s, z in ((-1, 0), (-.5, h * .7), (0, h * 1.5), (.5, h * .7), (1, 0), (0, -h)): x = s * W * (1 - asym if s > 0 else 1); V.append(C[i] + B * x + N * (z - cup * W * s * s)); K.append(COL.index(col(q, s)))
    f = [(i * 6 + j, i * 6 + (j + 1) % 6, (i + 1) * 6 + (j + 1) % 6, (i + 1) * 6 + j) for i in range(m - 1) for j in range(6)] + [tuple(range(6))[::-1], tuple((m - 1) * 6 + j for j in range(6))]; g = Geo(V, f); g.K = np.array(K); return g

def lay(F, gs, on, edge=.5):
    """Put coloured feathers on the left and mirrored on the right, all of them as one piece."""
    for g in gs:
        for s in (1, -1):
            v = g.v * A(1, s, 1); ob = to_mesh([Geo(v, g.f if s > 0 else [q[::-1] for q in g.f])]); bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(ob.data); bm.free(); p, N, t = arrays(ob.data); bpy.data.objects.remove(ob)
            C = np.zeros((len(v), 5)); C[np.arange(len(v)), g.K] = 1; F.out.append(dict(v=p, n=N, t=t, c=C, u=np.zeros(len(v)), k=np.tile([.38, .5, .36, .5, .38, .5], len(v) // 6), w=F.bind(p, on if s > 0 else SWAP(on)), soft=False))

def build():
    F = Fighter('raptor', dict(start=[], lift=1.6, whirl=.55, panel=1.12, u=2.6, f=2.7, sh=[-.02, 1.42, 1.12], rest=[.9, 3.7, -2.1], head=[.42, 2.75], r0=.46, r1=.32, r2=.30, tor=dict(w=1.42, d=1.2, h=2.8),
        hang=[dict(name='jaw', on='head', at=[.85, 0, 3.0], jaw=.5), dict(name='fan', on='chest', at=[-.55, 0, -1.9], x=.05, y=.07, z=.09, drag=-.35, rate=2.4), dict(name='thighL', on='chest', at=[.0, .46, -1.9], x=.04, y=.08, drag=.45, rate=1.7),
            dict(name='scarfA', on='chest', at=[-.55, .2, 2.0], x=.10, y=.12, z=.22, drag=.9, rate=3.1), dict(name='scarfB', on='chest', at=[-.55, -.1, 1.9], x=.12, y=.14, z=.20, drag=1.0, rate=2.7, ph=1.3), dict(name='medal', on='chest', at=[1.22, 0, .55], x=.02, y=.04, drag=.2)],
        gear=dict(head=dict(t=[-.3, .70, .50], b=[.78, .85], c=1.2, r=.78), sh=.72)))
    HK = 1.2
    H = lambda *P: (F.headf(P) - F.hd) * HK + F.hd; Y = A(0, 1, 0); X = A(1, 0, 0)
    # trunk: a keel of a breast over a dancer's waist
    body = [loft([(-.2, 0, 2.0), (-.05, 0, 1.3), (.12, 0, .55), (.02, 0, -.35), (-.08, 0, -1.05), (-.12, 0, -1.75), (-.2, 0, -2.35)], [(.55, .8), (.85, 1.18), (.98, 1.18), (.70, .78), (.50, .56), (.56, .72), (.36, .46)], 26, up=(1, 0, 0)), loft([(.42, 0, 1.6), (.78, 0, .95), (.84, 0, .3), (.42, 0, -.6)], [.42, .50, .46, .22], 18)]
    body += pair([ball((.48, .44, .75), (.54, .66, .70), rot(0, 15, 18)), loft([(-.28, .25, 1.95), (-.22, .75, 1.45), (-.06, 1.3, 1.12)], [.45, .45, .42]), loft([(-.55, .38, 1.6), (-.60, .58, 1.0), (-.42, .48, .1), (-.22, .3, -.7)], [(.25, .38), (.33, .45), (.24, .4), (.16, .24)])])
    neck = [loft([(-.12, 0, 1.4), (-.08, 0, 2.0), (.08, 0, 2.55), (.32, 0, 3.05)], [(.78, 1.0), (.66, .78), (.60, .66), (.58, .66)], 22, up=(1, 0, 0), on='neck')]
    skull = [loft(H((-.62, 0, .42), (-.2, 0, .5), (.35, 0, .48), (.75, 0, .38)), [(.38, .44), (.47, .60), (.42, .57), (.30, .36)], 24, sec='round', on='head')]
    skull += pair([ball(H((.2, .34, .16))[0], (.52, .36, .38), on='head'), loft(H((-.5, .34, .74), (.0, .52, .80), (.46, .56, .64), (.84, .28, .46)), [(.09, .17), (.10, .21), (.10, .21), (.06, .11)], 12, on='head')])
    arm = pair([loft([F.sh + A(-.1, -.35, .15), F.sh, F.up((0, 0, .7))[0], F.up((0, 0, 1.6))[0], F.el], [.42, .48, .38, .30, .26], on='armL'), ball(F.up((-.05, 0, .28))[0], (.46, .46, .56), on='armL'), loft(F.up([(-.10, 0, .4), (-.14, 0, 1.1), (-.05, 0, 1.9)]), [.24, .27, .16], on='armL'), loft(F.up([(.12, 0, .6), (.16, 0, 1.3), (.1, 0, 2.2)]), [.21, .22, .15], on='armL'),
                loft([F.el, F.fo((0, 0, .5))[0], F.fo((0, 0, 1.4))[0], F.fo((0, 0, 2.1))[0]], [.26, .31, .26, .20], on='armL')])
    def paint(P, N):
        x, y, z = P.T; ay = np.abs(y); h = (P - F.hd) / HK; hx, hy, hz = h[:, 0], np.abs(h[:, 1]), h[:, 2]; hd = z > 2.35
        lim = np.interp(z, [-2.6, -1.7, -1.0, .3, 1.3, 2.0, 2.6], [.16, .34, .30, .74, .72, .60, .8]); belly = step(-.09, .09, lim - ay) * step(-.05, .2, N[:, 0]) * step(2.7, 2.45, z) * step(0, .2, x)
        bars = belly * step(-.6, .6, np.cos((z - .5 * ay + .05) * 2 * np.pi / .46) - .2) * step(.12, -.1, z - .5 * ay) * step(-1.75, -1.55, z)
        cheek = step(.1, -.1, np.hypot((hx - .2) / .62, (hz + .1) / .40) - 1) * hd; mal = step(.17, .07, np.abs(hx - .32 + (hz - .2) * -.45) + .12 * step(-.1, -.5, hz)) * step(-.5, -.3, hz) * step(.55, .45, hz) * hd * (hy > .25); mask = step(.36, .20, np.hypot((hx - .40) / 1.9, (hz - .40) * 1.05)) * hd * (hy > .18)
        return [('acc', np.maximum(belly, cheek)), ('dark', bars), ('dark', np.maximum(mal, mask))]
    soft = body + neck + skull + arm; S = Skin(F.flesh(body + neck + arm, vox=.08, smooth=5, keep='geo'))
    F.flesh(soft, vox=.065, smooth=5, tris=9000, paint=paint, marks=[both(crease([(.35, .62, 2.5), (.0, .85, 2.0), (-.3, .9, 1.8)], .1, .04))])
    # bill: cere, a deep hook, the gape running back under the eye
    F.flesh([loft(H((.6, 0, .36), (.86, 0, .40), (1.10, 0, .31), (1.27, 0, .08), (1.27, 0, -.2)), [(.26, .31), (.26, .24), (.21, .16), (.11, .10), (.02, .02)], 18, 22, on='head')] + pair([loft(H((.25, .46, .15), (.6, .34, .14), (.9, .18, .13)), [(.03, .06), (.045, .08), (.05, .08)], 10, on='head')]), vox=.04, smooth=3, tris=1300, paint=lambda P, N: [('acc', np.ones(len(P))), ('dark', step(.80, .92, (P[:, 0] - F.hd[0]) / HK - .25 * ((P[:, 2] - F.hd[2]) / HK - .2)))])
    F.flesh([loft(H((.3, 0, .02), (.65, 0, .0), (.95, 0, .02), (1.12, 0, .08)), [(.1, .32), (.1, .21), (.08, .13), (.03, .05)], 14, on='jaw')], vox=.04, smooth=3, tris=600, paint=lambda P, N: [('acc', np.ones(len(P))), ('dark', np.maximum(step(.4, .7, N[:, 2]), step(.70, .80, (P[:, 0] - F.hd[0]) / HK)))])
    F.add(pair([ball(H((.50, .47, .41))[0], (.215, .13, .165), rot(0, 18, -24), 'glow', 'head', 14), ball(H((.80, .185, .47))[0], (.06, .04, .045), rot(0, 20, -20), 'dark', 'head', 8), ball(H((.575, .57, .42))[0], (.080, .04, .108), rot(0, 14, -24), 'dark', 'head', 10)]))
    lp = unit(A(.36, .12, .92)); l1 = unit(np.cross(lp, Y)); l2 = np.cross(lp, l1); RL = rot(0, 18, -24)       # the hooded eye: a lid cut low toward the bill
    lid = lambda a, v: H((.50, .47, .41))[0] + HK * RL @ (A(.245, .160, .19) * (lp * math.cos(v * .84) + (l1 * math.cos(a * 2 * math.pi) + l2 * math.sin(a * 2 * math.pi)) * math.sin(v * .84)))
    F.add(pair(shell(lid, 16, 5, .06, .035, 'dark', 'main', 'head', closed=True)))
    # the claws at the wrist
    toes, claws = open_hand(F, .98, 3, w=.32, L=1.0, r=.115, wrist=(.165, .175), spread=17, pitch=(18, -24, -56), claw=dict(L=.62, r=.85, col='dark'), pad=True, thick=.16, col='steel', thumb=dict(yaw=-66, L=.86))
    toes.append(loft([F.fo((0, 0, 1.75))[0], F.fo((0, 0, 2.25))[0], F.ha], [.18, .182, .178], on='foreL', col='steel')); scute = lambda P: -.014 * (np.sin((np.where(P[:, 1:2] > 0, P, P * A(1, -1, 1)) @ F.dF) * 30) > .55)
    F.flesh(pair(toes), vox=.042, smooth=3, tris=3600, marks=[scute]); F.add(pair(claws))

    # ---- the wing: a sheet of feathers behind the arm. fo's x is the way the elbow points, so they trail from it however the arm is thrown
    fx, fy, fz = way(F.fo)(1, 0, 0), way(F.fo)(0, 1, 0), way(F.fo)(0, 0, 1); ux, uy, uz = way(F.up)(1, 0, 0), way(F.up)(0, 1, 0), way(F.up)(0, 0, 1); fl = []; un = []
    th = lambda q: math.radians(np.interp(q, [0, .35, .7, 1], [14, 34, 64, 86])); L0 = lambda q: np.interp(q, [0, .3, .6, .85, 1], [1.35, 2.05, 3.35, 4.5, 4.35]); rt = lambda q: F.fo((.10 * (1 - q), 0, .05 + 2.62 * q))[0]
    def quill(q, L, w, lift, col, bend=.07, side=1, **k): r = rt(q) + fy * lift; d = fx * math.cos(th(q)) + fz * math.sin(th(q)); n = fy * side; return vane([r - d * .12, r + d * L * .35 + n * bend * L * .5, r + d * L * .7 + n * bend * L * .45, r + d * L - n * bend * L * .15 + fx * .10 * L * q], w, unit(n + .16 * np.cross(d, n)), col, **k)
    n = 18
    for i in range(n): q = i / (n - 1); pr = q > .5; fl.append(quill(q, L0(q), .27 if pr else .31, .03 - .010 * i, (lambda t, s: 'dark' if t > .80 else 'main' if t > .60 or t < .26 else 'acc') if pr else (lambda t, s: 'dark' if t > .86 else 'acc' if t > .5 else 'main'), m=10, asym=.35 if pr else .1, point=.8 if pr else .55, notch=.3 if q > .62 else 0, tip=.45 if pr else .3))
    for row, (k, w, lift, n) in enumerate(((.46, .26, .10, 14), (.29, .23, .17, 13), (.16, .20, .23, 12))):
        for i in range(n): q = min(1, (i + .5 * (row % 2)) / (n - 1)) * .95; fl.append(quill(q, L0(q) * k, w * (1 - .25 * q), lift - .006 * i, (lambda t, s: 'dark' if t > .86 else 'main') if row == 0 else (lambda t, s: 'main'), m=7, point=.55))
    for i in range(11): q = i / 10 * .95; un.append(quill(q, L0(q) * .50, .28, -.10 + .004 * i, lambda t, s: 'steel' if t > .7 else 'acc', side=-1, m=6, point=.55, bend=.02))       # the lining
    lay(F, fl + un, 'foL')
    sc = []                                                                 # tertials: from the back of the upper arm, joining the wing to the body
    for r, (k, o, m) in enumerate(((1, 0, 7), (.6, .10, 7))):
        for i in range(m): q = (i + .5 * r) / (m - 1); b = F.up((.08, o, .25 + 2.2 * min(1, q)))[0]; a = math.radians(52 - 50 * q); d = ux * math.cos(a) + uz * math.sin(a); L = k * (1.35 - .35 * q); sc.append(vane([b - d * .1, b + d * L * .4 + uy * .07 * L, b + d * L * .75 + uy * .06 * L, b + d * L], .21, uy, lambda t, s, r=r: 'dark' if t > (.80 if not r else .88) else 'acc' if t > .60 and not r else 'main', m=8, point=.65, tip=.45))
    lay(F, sc, 'upL')
    # shoulder feathers, long and loose like a cape
    skin = S.t
    def lie(p, out, o=.05): h = skin.ray_cast(Vector(p + unit(out) * 2.5), Vector(-unit(out)), 5); return p if h[0] is None else np.array(h[0]) + np.array(h[1]) * o
    for row, (r0, L, w, n) in enumerate(((1.02, .86, .22, 9), (.80, .70, .21, 9), (.58, .56, .19, 8))):
        for i in range(n):
            deg = 58 + 118 * (i + .5 * (row % 2)) / (n - .5); a = math.radians(deg); u = A(math.cos(a), math.sin(a), 1.4); p = lambda k: lie(A(-.08 + math.cos(a) * k * .85, math.sin(a) * k * 1.12, 2.15 - k * .60), u, .05 + .035 * row); k = r0 * (1 + .1 * math.sin(a)); b, c, d = p(k), p(k + L * .4), p(k + L * .8); d = d * .5 + (c + (c - b)) * .5
            lay(F, [vane([b, c, d, d + (d - c) * .5 + A(0, 0, .06)], w, A(math.cos(a), math.sin(a), .8), lambda t, s, row=row: 'dark' if t > (.74 if row else .5) else 'main', m=6, point=.62, tip=.55, thick=.06)], 'halfL' if 62 < deg < 130 and row < 2 else 'chest')
    # tail: long and narrow, banded like a kestrel's
    tl = []
    for i in range(6):
        a = math.radians(3 + i * 7); b = A(-.55, .04 + .06 * i, -1.75 - .02 * i); d = A(-.74 * math.cos(a), math.sin(a) * .95, -.66 * math.cos(a)); L = 3.7 - .16 * i; u = A(-.66, .1, .74); tl.append(vane([b, b + d * L * .4 + u * .10, b + d * L * .75 + u * .16, b + d * L + u * .30], .33, unit(u + A(0, .12, 0)), lambda t, s: 'dark' if t > .92 or .74 < t < .82 or .54 < t < .62 else 'main' if t < .36 else 'acc', m=14, point=.5, tip=.2, base=.5)); tl[-1].v += u * -.03 * i
    for i in range(5): a = math.radians(5 + i * 11); b = A(-.5, .06 + .08 * i, -1.5); d = A(-.70 * math.cos(a), math.sin(a), -.70 * math.cos(a)); tl.append(vane([b, b + d * .7 + A(-.08, 0, .12), b + d * 1.4], .28, A(-.7, .1, .7), lambda t, s: 'main', m=6, point=.6))
    lay(F, tl, 'fan')
    # crest: four plumes that stand up off the crown and fall back
    cr = [vane(H((.12 - .16 * i, .05 + .07 * i, .90 - .03 * i), (-.22 - .20 * i, .10 + .10 * i, 1.42 - .22 * i), (-.95 - .22 * i, .16 + .17 * i, 1.80 - .46 * i), (-1.55 - .12 * i, .20 + .25 * i, 1.62 - .62 * i)), .17 - .012 * i, A(.2, .55, 1), lambda t, s: 'dark' if t > .66 else 'main', m=9, point=.8) for i in range(4)]
    lay(F, cr, 'head')

    # ---- legs: feathered to the heel, scaled below it, four toes. The left carries him, the right is drawn up
    def leg(j, on, drop):
        hip, kn, hk, ft = map(lambda p: A(*p), j); Sg = np.sign(hip[1])
        F.flesh([loft([hip + A(0, 0, .25), hip * .45 + kn * .55 + A(-.06, 0, .05), kn], [(.56, .47), (.58, .48), .37], 18, up=X, on=on), loft([kn + A(-.02, 0, .10), kn * .55 + hk * .45, hk], [(.36, .34), (.30, .27), (.19, .18)], 16, up=X, on=on)], vox=.055, smooth=4, tris=1500)
        cuff = []; d = unit(hk - kn); a1 = unit(np.cross(d, Y)); a2 = np.cross(d, a1)                         # ragged feather ends over the heel
        for i in range(9): a = i / 9 * 2 * math.pi; o = a1 * math.cos(a) + a2 * math.sin(a); b = kn * .30 + hk * .70 + o * .22; cuff.append(vane([b, b + d * .28 + o * .08, b + d * .62 + o * .10], .13, o, lambda t, s: 'dark' if t > .7 else 'main', m=5, point=.7))
        for i in range(8): a = (i / 7 - .5) * 3.4; o = X * math.cos(a) + Y * math.sin(a); b = hip * .5 + kn * .5 + o * .44 + A(0, 0, .15); cuff.append(vane([b, b + (kn - hip) * .22 + o * .06, b + (kn - hip) * .42 + o * .03], .20, o, lambda t, s: 'main', m=5, point=.55))
        for g in cuff: v = g.v; ob = to_mesh([g]); bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(ob.data); bm.free(); p, N, t = arrays(ob.data); bpy.data.objects.remove(ob); C = np.zeros((len(v), 5)); C[np.arange(len(v)), g.K] = 1; F.out.append(dict(v=p, n=N, t=t, c=C, u=np.zeros(len(v)), k=np.tile([.38, .5, .36, .5, .38, .5], len(v) // 6), w=F.bind(p, on), soft=False))
        g = [loft([hk + (kn - hk) * .12, hk, hk * .5 + ft * .5, ft], [.15, .165, .115, .15], 12, on=on, col='steel')]; nails = []
        for yaw, l, r in ((-34, .78, .098), (0, .95, .105), (34, .80, .098), (178, .55, .10)):
            y = math.radians(yaw + 4 * Sg); dr = A(math.cos(y), math.sin(y), 0); dn = lambda k: A(0, 0, -k); P = [ft, ft + dr * l * .40 + dn(-.05 + .10 * drop), ft + dr * l * .72 + dn(.10 + .30 * drop), ft + dr * l * .98 + dn(.18 + .62 * drop)]
            g.append(loft(P, [r * 1.15, r * 1.12, r * .95, r * .85], 10, on=on, col='steel')); g += [ball(P[2], r * 1.12, None, 'steel', on, 10)]; e = P[3]; q = unit(P[3] - P[2]); nails.append(horn([e - q * .06, e + q * .20 + A(0, 0, .06), e + q * .38 + dn(.10), e + q * .42 + dn(.34)], r * .92, 8, 8, col='dark', on=on))
        F.flesh(g, vox=.042, smooth=2, tris=1500, marks=[lambda P: -.016 * (np.sin(P[:, 2] * 30) > .5) * (P[:, 2] > ft[2] + .15)]); F.add(nails); return hip, kn, hk, ft
    J = [leg([(-.05, .44, -1.9), (.42, .62, -3.1), (-.16, .66, -4.25), (.18, .68, -5.35)], 'thighL', 0), leg([(-.05, -.44, -1.9), (.98, -.66, -2.62), (.22, -.70, -3.55), (.62, -.70, -4.50)], 'thighR', 1)]

    # ---- what he wears: crossed straps of leather with the medallion where they meet, and a scarf
    md = S.out((0, 0, .62), X, 4)
    F.add(pair(S.strap([md + A(-.02, .05, .02), (.75, .55, 1.25), (.25, .82, 1.95), (-.45, .72, 1.85), (-.85, .30, 1.35), (-.85, 0, 1.10)], .24, off=.05, th=.08, n=20)), pair(S.strap([md + A(-.02, .05, -.02), (.85, .60, .15), (.35, .95, -.15), (-.30, .85, -.10), (-.72, .40, .25), (-.85, 0, .60)], .24, off=.05, th=.08, n=18)))
    mp = S.near(A(-.9, 0, .85))[0] - X * .06; F.add(crisp(lathe([(.10, -.08), (.27, -.06), (.27, .06), (.18, .09)], mp, (-1, 0, .1), 8, col='acc'), .02, 1), S.strap([(-.85, 0, 1.15), (-.85, 0, .55)], .22, off=.04, n=5))
    F.add(lathe([(.10, -.10), (.36, -.06), (.40, .02), (.36, .09), (.30, .10), (.27, .06), (.02, .07)], md + X * .08, (1, 0, .05), 24, col='acc', on='medal'), lathe([(.13, .04), (.12, .10), (.07, .13), (.01, .13)], md + X * .08, (1, 0, .05), 6, col='glow', on='medal'))
    nk = lambda a, z, o: S.out(A(-.05, 0, z), A(math.cos(a), math.sin(a), 0), 3, .7) + A(math.cos(a), math.sin(a), 0) * o
    F.add([ring([nk(a, 2.12 + .10 * math.cos(a) * -1 + dz, .06 + .02 * math.sin(3 * a + k)) for a in np.linspace(0, 2 * math.pi, 33)[:-1]], r, 'acc', 'chest:.7+neck:.3', 8) for k, (dz, r) in enumerate(((0, .13), (.17, .11), (-.15, .10)))]); kn = nk(math.pi - .25, 2.10, .16); F.add(ball(kn, (.17, .16, .17), None, 'acc', 'chest', 12))
    for nm, dy, dz, L, ph in (('scarfA', .55, .30, 2.7, 0), ('scarfB', -.25, -.15, 2.3, 1.4)):
        C = spline([kn, kn + A(-.55, dy * .3, .10 + dz * .4), kn + A(-1.2, dy * .8, -.05 + dz), kn + A(-1.9 * L / 2.7, dy * .7, .22 + dz * .8), kn + A(-L, dy * 1.2, -.05 + dz * .6)], 16); wd = lambda v: .13 + .20 * step(0, .35, v)
        F.add(shell(lambda u, v, C=C, ph=ph: (lambda i: C[i] + A(0, .30 * math.sin(v * 5 + ph), 1) / np.linalg.norm([.30 * math.sin(v * 5 + ph), 1]) * (u - .5) * 2 * wd(v) * (1 - (.16 * (u * 6 % 2 > 1)) * (v > .97)) + A(0, .05 * math.sin(u * 7 + v * 6), 0))(int(round(v * 15))), 7, 16, .05, col='acc', on=nm))

    # ---- and if it must: thin plate, cut like feathers so that it can still fly
    with F.part('head'):
        br = Skin(F.flesh(skull, vox=.06, smooth=4, keep='geo'))
        def visor(u, v): a = (u - .5) * 2; x = .72 - 1.05 * v; w = np.interp(v, [0, .25, .7, 1], [.10, .52, .62, .30]); return br.out(H((x * .6, 0, .2))[0], unit(A(.9 - 1.5 * v, a * w * 1.6, 1.0)), 4) + unit(A(.3, a * .3, 1)) * (.07 + .05 * (1 - abs(a)))
        F.add(forged(shell(visor, 11, 9, .07, .035, 'acc', 'dark', 'head')), pair(forged(crisp(bar([(H((.02, .60, .62))[0], .13, .04, .03), (H((-.45, .78, .85))[0], .15, .04, .03), (H((-1.05, .92, 1.22))[0], .03, .02, .02)], (.3, 0, 1), .4, on='head'), .012, 1))), ball(visor(.5, .34) + A(.04, 0, .03), (.10, .07, .07), None, 'glow', 'head', 10))
    with F.part('shoulders'):
        for i, (R, e0, e1, on) in enumerate(((.60, 74, 118, 'halfL:.45+upL:.55'), (.69, 40, 90, 'halfL:1'), (.78, -8, 58, 'chest:.45+halfL:.55'))):
            def f(u, v): q = (u - .5) * 2; p = math.radians(62 * q); e = math.radians(e0 + (e1 - e0) * v + 24 * v * (1 - abs(q))); return F.sh + A(math.sin(p), math.cos(p) * math.sin(e), math.cos(p) * math.cos(e)) * (R + .16 + .10 * (1 - abs(q)) * v)
            F.add(pair(forged(shell(f, 13, 6, .07, .035, 'acc', 'dark' if i != 1 else 'main', on))))
        q0 = F.sh + A(.05, .35, .98); F.add(pair(rivet(q0, (0, .3, 1), .09, on='chest:.45+halfL:.55'))); back = S.out((-.1, .5, 1.5), (-1, .2, .3), 3); F.add(pair(S.strap([q0 - A(0, .15, .1), (-.35, .95, 1.85), (-.75, .45, 1.45), (-.85, .1, 1.2)], .17, off=.12, th=.06, n=9)))
    with F.part('arms'):                                                    # a bracer on the leading edge only: the feathers have to come out behind
        def brace(u, v): a = math.pi + (u - .5) * 3.3 * (1 - .15 * v); z = .35 + 1.45 * v + .16 * math.cos((u - .5) * 3) * (v * 2 - 1); r = np.interp(z, [.3, 1.0, 1.8], [.42, .40, .31]); return F.fo((math.cos(a) * r, math.sin(a) * r, z))[0]
        F.add(pair(forged(shell(brace, 13, 8, .07, .035, 'acc', 'dark', 'foL')) + [rivet(F.fo((-.43, 0, z))[0], -fx, .06, on='foL') for z in (.6, 1.1)]))
        F.add(pair(forged([slab(lambda P: F.fo(P), [((-.38, 0, .55), .07, .04, .03), ((-.50, 0, 1.1), .10, .22, .03), ((-.36, 0, 1.75), .04, .05, .03)], (0, 1, 0), 'dark', 'foL', .8)])))
        F.add(pair(forged([slab(lambda P: F.hand(P), [((-.05, 0, .16), .17, .05, .03), ((.30, 0, .21), .24, .07, .03), ((.66, 0, .20), .20, .04, .03)], (0, 1, 0), 'dark', 'handL')])))
    with F.part('legs'):
        for (hip, kn, hk, ft), on in zip(J, ('thighL', 'thighR')):
            d = unit(ft - hk); fw = unit(X - d * d[0]); sd = np.cross(d, fw); sd = sd if np.cross(d, sd) @ fw > 0 else -sd
            F.add(crisp(forged([bar([(hk + fw * .20 - d * .20, .06, .05, .04), (hk + fw * .24 + d * .10, .17, .07, .04), (hk + fw * .21 + d * .55, .13, .06, .04), (hk + fw * .20 + d * .95, .05, .04, .03)], sd, .45, on=on)]), .018, 1), [lathe([(.15, -.05), (.21, -.04), (.23, 0), (.21, .04), (.15, .05)], hk + d * z, d, 14, col='acc', on=on) for z in (.28, .72)])
            dk = unit(kn - hip); fk = unit(A(1, 0, .55)); F.add(crisp(forged([lathe([(.36, -.08), (.38, 0), (.26, .11), (.06, .17)], kn + fk * .28, fk, 7, col='dark', on=on)]), .02, 1), lathe([(.10, .12), (.09, .20), (.01, .22)], kn + fk * .28, fk, 6, col='glow', on=on))
    return F
