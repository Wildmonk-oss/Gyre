"""Tailwind: a falcon with arms as well as wings.
From life: the crown is flat and a bony brow hoods the eye, which is the scowl; the neck is lost in feathers and runs straight into a breast as deep as a keel;
the wing leaves from the shoulder blade, goes back to the elbow, up to the wrist and out along the hand. Primaries grow from the hand, secondaries from the
forearm, and rows of coverts are shingled over their roots, the inner feather always lying on the outer one."""
from kit import *
from hands import *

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
    F = Fighter('raptor', dict(u=2.55, f=2.65, sh=[0, 1.75, .9], rest=[1.8, 3.3, -2.0], head=[.5, 2.05], r0=.55, r1=.36, r2=.34, tor=dict(w=1.75, d=1.35, h=2.9),
        wing=dict(hinge=[-.75, .7, 1.05], tip=[-1.7, 2.5, 2.55], rate=2.6, amp=.13, open=.55),
        hang=[dict(name='jaw', on='head', at=[.95, 0, 2.35], jaw=.5), dict(name='fan', on='chest', at=[-.75, 0, -1.9], x=.05, y=.07, z=.09, drag=-.35, rate=2.4), dict(name='thighL', on='chest', at=[.0, .55, -1.7], x=.05, y=.06, drag=.3, rate=2.0)],
        gear=dict(head=dict(t=[-.3, .78, .55], b=[.85, .95], c=1.35, r=.85), sh=.85)))
    HK = 1.36
    H = lambda *P: (F.headf(P) - F.hd) * HK + F.hd
    # trunk: a deep keel of a breast, a tucked waist
    body = [loft([(-.25, 0, 1.9), (-.1, 0, 1.2), (.12, 0, .3), (.05, 0, -.7), (-.12, 0, -1.6), (-.25, 0, -2.5)], [(.7, 1.0), (1.05, 1.5), (1.25, 1.5), (.98, 1.12), (.74, .84), (.4, .5)], 26, up=(1, 0, 0)), loft([(.45, 0, 1.5), (.95, 0, .7), (1.0, 0, -.1), (.55, 0, -1.2)], [.5, .62, .58, .3], 18)]
    body += pair([ball((.6, .55, .55), (.66, .82, .85), rot(0, 15, 18)), loft([(-.35, .3, 1.75), (-.3, .9, 1.2), (-.1, 1.6, .9)], [.55, .55, .5]), loft([(-.7, .45, 1.5), (-.78, .75, .9), (-.55, .65, -.2), (-.3, .4, -1.2)], [(.3, .45), (.4, .55), (.3, .5), (.2, .3)])])
    neck = [loft([(-.15, 0, 1.0), (-.08, 0, 1.6), (.15, 0, 2.15), (.4, 0, 2.6)], [(1.0, 1.35), (.95, 1.1), (.85, .92), (.72, .84)], 22, up=(1, 0, 0), on='neck')]
    # head: flat on top, brows out over the eyes, cheeks full
    skull = [loft(H((-.62, 0, .42), (-.2, 0, .5), (.35, 0, .48), (.75, 0, .38)), [(.42, .5), (.52, .68), (.46, .64), (.32, .4)], 24, sec='round', on='head')]
    skull += pair([ball(H((.2, .38, .16))[0], (.62, .42, .42), on='head'), loft(H((-.5, .36, .74), (.0, .54, .80), (.46, .58, .64), (.84, .30, .46)), [(.1, .2), (.11, .24), (.11, .24), (.07, .13)], 12, on='head')])
    arm = pair([loft([F.sh + A(-.1, -.35, .15), F.sh, F.up((0, 0, .7))[0], F.up((0, 0, 1.6))[0], F.el], [.48, .54, .43, .33, .29], on='armL'), ball(F.up((-.05, 0, .28))[0], (.54, .54, .62), on='armL'), loft(F.up([(-.12, 0, .4), (-.16, 0, 1.1), (-.05, 0, 1.9)]), [.27, .3, .18], on='armL'), loft(F.up([(.14, 0, .6), (.18, 0, 1.3), (.1, 0, 2.2)]), [.24, .25, .17], on='armL'),
                loft([F.el, F.fo((0, 0, .5))[0], F.fo((0, 0, 1.4))[0], F.fo((0, 0, 2.05))[0]], [.29, .35, .29, .23], on='armL')])
    # the wing's own arm, rooted between the shoulder blades
    hi, el, wr, ti = A(-.75, .7, 1.05), A(-1.7, 1.45, .85), A(-1.7, 2.5, 2.55), A(-2.45, 3.1, 2.95)
    wing = pair([loft([A(-.35, .35, .9), hi, el * .55 + hi * .45 + A(0, 0, .15), el], [(.5, .55), (.46, .5), .38, .3], on='wingL'), loft([el, el * .5 + wr * .5 + A(.12, .1, -.05), wr], [.3, .27, .22], on='wingL'), loft([wr, wr * .5 + ti * .5 + A(.06, 0, .06), ti], [.23, .17, .08], on='wingL'),
                 shell(lambda u, v: (hi + A(.1, 0, .55)) * (1 - u) ** 2 + 2 * u * (1 - u) * A(-1.15, 1.6, 2.0) + wr * u * u if v < .01 else ((hi + A(.1, 0, .55)) * (1 - u) ** 2 + 2 * u * (1 - u) * A(-1.15, 1.6, 2.0) + wr * u * u) * (1 - v) + v * ((hi * (1 - u) + el * u) if u < .5 else (hi * .5 + el * .5) * (2 - 2 * u) + (el * .4 + wr * .6) * (2 * u - 1)), 10, 6, .2, col='main', on='wingL')[0]])
    def paint(P, N):
        x, y, z = P.T; ay = np.abs(y); h = (P - F.hd) / HK; hx, hy, hz = h[:, 0], np.abs(h[:, 1]), h[:, 2]; hd = z > 1.9
        lim = np.interp(z, [-2.6, -1.2, .3, 1.2, 1.8, 2.2], [.3, .62, 1.0, .92, .86, 1.1]); belly = step(-.1, .1, lim - ay) * step(-.05, .2, N[:, 0]) * step(2.25, 2.0, z) * step(0, .2, x)
        bars = belly * step(-.7, .7, np.cos((z - .42 * ay + .12) * 2 * np.pi / .62) - .1) * step(.32, .12, z - .42 * ay) * step(-2.3, -2.1, z)
        cheek = step(.1, -.1, np.hypot((hx - .2) / .62, (hz + .1) / .40) - 1) * hd; mal = step(.17, .07, np.abs(hx - .32 + (hz - .2) * -.45) + .12 * step(-.1, -.5, hz)) * step(-.5, -.3, hz) * step(.55, .45, hz) * hd * (hy > .3); mask = step(.34, .20, np.hypot((hx - .46) / 1.5, (hz - .40) * 1.15)) * hd * (hy > .2)
        return [('acc', np.maximum(belly, cheek)), ('dark', bars), ('dark', np.maximum(mal, mask))]
    F.flesh(body + neck + skull + arm + wing, vox=.075, smooth=5, tris=9500, paint=paint, marks=[both(crease([(.35, .75, 2.1), (.0, 1.0, 1.7), (-.3, 1.05, 1.5)], .1, .04))])
    # bill: cere, a deep hook, the gape running back under the eye
    F.flesh([loft(H((.6, 0, .36), (.86, 0, .40), (1.10, 0, .31), (1.27, 0, .08), (1.27, 0, -.2)), [(.30, .36), (.30, .27), (.24, .18), (.13, .11), (.02, .02)], 18, 22, on='head')] + pair([loft(H((.25, .5, .15), (.6, .38, .14), (.9, .2, .13)), [(.03, .06), (.045, .08), (.05, .08)], 10, on='head')]), vox=.04, smooth=3, tris=1300, paint=lambda P, N: [('acc', np.ones(len(P))), ('dark', step(.93, 1.03, (P[:, 0] - F.hd[0]) / HK - .25 * ((P[:, 2] - F.hd[2]) / HK - .2)))])
    F.flesh([loft(H((.3, 0, .02), (.65, 0, .0), (.95, 0, .02), (1.12, 0, .08)), [(.1, .36), (.1, .24), (.08, .15), (.03, .05)], 14, on='jaw')], vox=.04, smooth=3, tris=600, paint=lambda P, N: [('acc', np.ones(len(P))), ('dark', np.maximum(step(.4, .7, N[:, 2]), step(.80, .88, (P[:, 0] - F.hd[0]) / HK)))])
    F.add(pair([ball(H((.50, .52, .41))[0], (.23, .13, .17), rot(0, 18, -24), 'glow', 'head', 14), ball(H((.80, .205, .47))[0], (.07, .05, .05), rot(0, 20, -20), 'dark', 'head', 8), ball(H((.575, .62, .42))[0], (.085, .04, .115), rot(0, 14, -24), 'dark', 'head', 10)]))
    lp = unit(A(.36, .12, .92)); l1 = unit(np.cross(lp, A(0, 1, 0))); l2 = np.cross(lp, l1); RL = rot(0, 18, -24)       # the hooded eye: a lid cut low toward the bill
    lid = lambda a, v: H((.50, .52, .41))[0] + HK * RL @ (A(.265, .165, .205) * (lp * math.cos(v * .84) + (l1 * math.cos(a * 2 * math.pi) + l2 * math.sin(a * 2 * math.pi)) * math.sin(v * .84)))
    F.add(pair(shell(lid, 16, 5, .06, .035, 'dark', 'main', 'head', closed=True)))
    # hands: scaled toes, three forward and one back, black hooks
    toes, claws = open_hand(F, 1.12, 3, w=.34, L=1.12, r=.125, wrist=(.185, .195), spread=17, pitch=(18, -24, -56), claw=dict(L=.66, r=.92, col='dark'), pad=True, thick=.17, col='acc', thumb=dict(yaw=-66, L=.86))
    toes.append(loft([F.fo((0, 0, 1.7))[0], F.fo((0, 0, 2.2))[0], F.ha], [.2, .205, .205], on='foreL', col='acc')); scute = lambda P: -.016 * (np.sin((np.where(P[:, 1:2] > 0, P, P * A(1, -1, 1)) @ F.dF) * 30) > .55)
    F.flesh(pair(toes), vox=.045, smooth=3, tris=4200, marks=[scute]); F.add(pair(claws))

    # ---- the wing's feathers ----
    Nw = unit(np.cross(A(-.8, .5, .6), A(-.8, .2, -.7))) * -1; Nw = Nw * np.sign(Nw[1])
    root = lambda q: el * (1 - q / .55) + wr * q / .55 if q < .55 else wr + (ti - wr) * (q - .55) / .45
    D = spline([(-.55, .02, -.95), (-.80, .10, -.78), (-.95, .25, -.42), (-.92, .42, .02), (-.80, .55, .42)], 101); dirn = lambda q: unit(D[int(round(q * 100))]); L0 = lambda q: np.interp(q, [0, .3, .55, .8, .95, 1], [1.7, 2.1, 2.55, 3.3, 3.45, 3.1])
    def quill(q, L, w, lift, col, bend=.10, **k): r = root(q) + Nw * lift; d = dirn(q); return vane([r - d * .15, r + d * L * .35 + Nw * bend * L * .5, r + d * L * .7 + Nw * bend * L * .45, r + d * L - Nw * bend * L * .1 + A(0, 0, -.05 * L)], w, unit(Nw + .18 * np.cross(d, Nw)), col, **k)
    fl = []; n = 17
    for i in range(n):
        q = i / (n - 1); pr = q > .55; fl.append(quill(q, L0(q), .30 if pr else .34, .0 - .012 * i, (lambda t, s: 'dark' if t > .5 else 'main') if pr else (lambda t, s: 'acc' if t > .86 else 'dark'), m=9, asym=.35 if pr else .1, point=.8 if pr else .55, notch=.3 if q > .62 else 0, tip=.5 if pr else .3))
    for row, (k, w, lift, n) in enumerate(((.50, .28, .12, 14), (.33, .25, .19, 13), (.19, .22, .25, 12))):
        for i in range(n): q = min(1, (i + .5 * (row % 2)) / (n - 1)) * .97; fl.append(quill(q, L0(q) * k, w * (1 - .25 * q), lift * (1 - .5 * q) - .006 * i, (lambda t, s: 'acc' if t > .8 else 'main') if row == 0 else (lambda t, s: 'main'), m=7, point=.55))
    for i in range(10): q = i / 9 * .96; fl.append(quill(q, L0(q) * .45, .3, -.14, lambda t, s: 'acc', m=6, point=.55, bend=.02))       # the lining
    for i in range(3): fl.append(vane([wr + A(.1, .1, .1) + Nw * .1, wr + A(-.22, .3, .22 - i * .08) + Nw * .16, wr + A(-.6 - .08 * i, .55, .3 - i * .16) + Nw * .12], .11, Nw, lambda t, s: 'dark', m=6))      # the alula
    lay(F, fl, 'wingL')
    # hackles: the neck's long feathers fall over the shoulders and the wing's root
    skin = tree([F.flesh(body + neck + arm, vox=.1, smooth=14, keep='geo')])
    def lie(p, out, o=.05): h = skin.ray_cast(Vector(p + unit(out) * 2.5), Vector(-unit(out)), 5); return p if h[0] is None else np.array(h[0]) + np.array(h[1]) * o
    for row, (r0, L, w, n) in enumerate(((1.22, .72, .27, 9), (.98, .72, .27, 9), (.76, .66, .25, 8))):
        for i in range(n):
            deg = 70 + 102 * (i + .5 * (row % 2)) / (n - .5); a = math.radians(deg); u = A(math.cos(a), math.sin(a), 1.5); p = lambda k: lie(A(-.12 + math.cos(a) * k * .95, math.sin(a) * k * 1.12, 1.75 - k * .55), u, .05 + .035 * row); k = r0 * (1 + .1 * math.sin(a)); b, c, d = p(k), p(k + L * .4), p(k + L * .8); d = d * .5 + (c + (c - b)) * .5
            lay(F, [vane([b, c, d, d + (d - c) * .5 + A(0, 0, -.05)], w, A(math.cos(a), math.sin(a), .8), lambda t, s, row=row: 'dark' if t > (.72 if row else .5) else 'main', m=6, point=.62, tip=.55, thick=.07)], 'halfL' if 65 < deg < 130 and row < 2 else 'chest')
    # sleeves: feathers trailing from the forearm, longest at the elbow
    sl = []
    for r, (k, w, o, n) in enumerate(((1, .27, 0, 7), (.55, .24, .1, 6))):
        for i in range(n): z = .05 + i * .29; e = k * (1.55 - .13 * i); b = F.fo([(.1, .02 + o, z + .1), (.42 * e, .08 + o, z - .2 * e), (.72 * e, .1 + o, z - .68 * e)]); sl.append(vane(b, w, F.fo((0, 1, 0))[0] - F.el, (lambda t, s: 'acc' if t > .84 else 'dark') if r == 0 else (lambda t, s: 'main'), m=7, point=.6))
    lay(F, sl, 'foreL')
    # fan tail, and feathered thighs that end in points
    tl = []
    for i in range(6):
        a = math.radians(4 + i * 10); b = A(-.85, .05 + .07 * i, -1.85 - .02 * i); d = A(-.62 * math.cos(a), math.sin(a) * .95, -.8 * math.cos(a)); L = 3.0 - .12 * i; u = A(-.8, .1, .62); tl.append(vane([b, b + d * L * .4 + u * .12, b + d * L * .75 + u * .1, b + d * L], .36, unit(u + A(0, .12, 0)), lambda t, s: 'acc' if t > .88 else 'main' if .66 < t < .78 else 'dark', m=11, point=.5, tip=.25, base=.5)); tl[-1].v += u * -.03 * i
    for i in range(5): a = math.radians(5 + i * 13); b = A(-.8, .06 + .1 * i, -1.6); d = A(-.62 * math.cos(a), math.sin(a), -.8 * math.cos(a)); tl.append(vane([b, b + d * .7 + A(-.1, 0, .14), b + d * 1.35], .32, A(-.8, .1, .62), lambda t, s: 'main', m=6, point=.6))
    lay(F, tl, 'fan')
    F.flesh([loft([(-.05, .35, -1.3), (.12, .62, -2.0), (.08, .62, -2.8), (-.12, .5, -3.4)], [(.45, .4), (.55, .5), (.36, .34), (.06, .06)], 16, up=(1, 0, 0), on='thighL')], vox=.07, smooth=3, tris=900); F.flesh([loft([(-.05, -.35, -1.3), (.12, -.62, -2.0), (.08, -.62, -2.8), (-.12, -.5, -3.4)], [(.45, .4), (.55, .5), (.36, .34), (.06, .06)], 16, up=(1, 0, 0), on='thighR')], vox=.07, smooth=3, tris=900)
    # a crest swept back from the crown
    cr = [vane(H((.1 - .22 * i, .06 + .1 * i, .92 - .04 * i), (-.45 - .22 * i, .1 + .13 * i, 1.12 - .16 * i), (-1.15 - .2 * i + .12 * i * i, .14 + .2 * i, 1.22 - .34 * i)), .2 - .02 * i, A(0, .55, 1), lambda t, s: 'dark' if t > .55 else 'main', m=8, point=.8) for i in range(4)]
    lay(F, cr, 'head')
    return F
