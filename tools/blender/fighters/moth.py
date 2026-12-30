"""Lamplight: a dusk moth, somewhere between an emperor and an atlas.
From life: the thorax is a plump ball of fur with a ruff that hides the neck, and both pairs of wings hang from its sides, right behind the shoulders; the
forewing has a strong curved front edge and a hooked tip, the hindwing is rounder and slides under it; the antennae are ferns, a curved rib with paired combs;
the abdomen is short, stout and ringed. The arms are an insect's: thin, dark and jointed, with fur where they leave the body."""
from kit import *
from hands import *

def piece(F, v, f, C, on, k=None):
    """Lay down a surface with its own colour at every point: C is one row of five strengths each."""
    ob = to_mesh([Geo(v, f)]); bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(ob.data); bm.free(); p, N, t = arrays(ob.data); bpy.data.objects.remove(ob)
    F.out.append(dict(v=p, n=N, t=t, c=C, u=np.zeros(len(p)), k=np.full(len(p), .5) if k is None else k, w=F.bind(p, on), soft=False))
def both_sides(F, v, f, C, on, k=None): piece(F, v, f, C, on, k); piece(F, v * A(1, -1, 1), [q[::-1] for q in f], C, SWAP(on), k)
def tuft(P, w, up, c0, c1=None, at=.6, m=6, fat=.5):
    """A lock of fur: full at the root, bowed, drawn out to a point."""
    C = spline(P, m); t = np.linspace(0, 1, m); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; V = []; K = []
    for i, q in enumerate(t):
        N = unit(np.asarray(up, float) - T[i] * np.dot(up, T[i])); B = np.cross(T[i], N); W = w * max(.02, (.8 + .8 * q - 1.6 * q ** 1.7))
        for s, z in ((-1, 0), (-.5, .8), (0, 1.1), (.5, .8), (1, 0), (0, -.5)): V.append(C[i] + B * s * W + N * z * W * fat); K.append(COL.index(c1 if c1 and q > at else c0))
    f = [(i * 6 + j, i * 6 + (j + 1) % 6, (i + 1) * 6 + (j + 1) % 6, (i + 1) * 6 + j) for i in range(m - 1) for j in range(6)] + [tuple(range(6))[::-1], tuple((m - 1) * 6 + j for j in range(6))]; C = np.zeros((len(V), 5)); C[np.arange(len(V)), K] = 1; return np.array(V), f, C

def build():
    hinge, S = A(-.45, .52, .80), unit(A(-.28, .86, .43)); FW = A(.45, -.12, .85); FW = unit(FW - S * FW.dot(S)); NW = np.cross(S, FW); WK = 1.22
    F = Fighter('moth', dict(feet=.8, tall=1.1, aside=6.2, wide=1.2, whirl=.45, panel=.86, u=2.5, f=2.7, sh=[.10, 1.02, .55], rest=[1.9, 3.0, -2.2], head=[.32, 2.02], r0=.42, r1=.26, r2=.26, tor=dict(w=1.4, d=1.2, h=2.6),
        wing=dict(hinge=hinge.tolist(), tip=(hinge + S * 2.7 * WK + FW * .1).tolist(), rate=4.6, amp=.17, open=.5),
        hang=[dict(name='antL', on='head', at=[.62, .24, 2.85], x=.10, y=.10, drag=-.3, rate=2.6), dict(name='abd', on='chest', at=[-.25, 0, -1.1], y=.06, z=.05, drag=-.3, rate=2.2), dict(name='abd2', on='abd', at=[-.6, 0, -2.3], y=.10, z=.08, drag=-.25, rate=2.2, ph=-.9), dict(name='smallL', on='chest', at=[.25, .85, -.10], x=.05, y=.05, z=.06, drag=.25, rate=2.1), dict(name='legL', on='chest', at=[.02, .30, -1.5], x=.03, y=.07, drag=.5, rate=1.6), dict(name='medal', on='smallR', at=[1.62, -2.0, -2.62], x=.14, y=.18, drag=.8, rate=2.0)],
        gear=dict(head=dict(t=[-.25, .8, .5], b=[.7, .95], c=1.3, r=.85), sh=.75)))
    HK = .98; H = lambda *P: (F.headf(P) - F.hd) * HK + F.hd
    # thorax: a plump ball; the neck is lost in it
    body = [loft([(-.15, 0, 1.55), (-.1, 0, 1.0), (.02, 0, .25), (-.05, 0, -.5), (-.25, 0, -1.15)], [(.45, .55), (.74, .88), (.76, .86), (.52, .56), (.46, .54)], 26, up=(1, 0, 0))]
    body += [loft([(-.02, 0, -.8), (.06, 0, -1.35), (.02, 0, -1.95)], [(.44, .50), (.52, .62), (.34, .40)], 22, up=(1, 0, 0))] + pair([ball((.22, .36, .45), (.46, .46, .58)), loft([(-.25, .2, .95), (-.08, .62, .80), F.sh], [.42, .42, .32]), ball((-.38, .45, .45), (.36, .36, .6))])
    neck = [loft([(-.05, 0, .9), (.15, 0, 1.5), (.35, 0, 2.1)], [(.55, .6), (.42, .45), (.38, .40)], 18, up=(1, 0, 0), on='neck'), loft([(-.02, 0, .75), (0, 0, 1.1), (.08, 0, 1.5), (.16, 0, 1.85)], [(.92, 1.0), (.98, 1.04), (.84, .88), (.56, .58)], 24, up=(1, 0, 0), on='neck', col='acc')]
    skull = [ball(H((.1, 0, .5))[0], (.72, .74, .68), on='head'), loft(H((.4, 0, .35), (.75, 0, .2), (.92, 0, .02)), [(.36, .38), (.26, .28), (.12, .15)], 16, on='head')]
    arm = pair([loft([F.sh + A(-.1, -.3, .1), F.sh, F.up((0, 0, .7))[0], F.up((0, 0, 1.15))[0]], [.34, .34, .27, .20], on='armL'), loft([F.up((0, 0, .9))[0], F.up((0, 0, 1.7))[0], F.el], [.2, .26, .17], on='armL', col='dark'),
                loft([F.el, F.fo((0, 0, .5))[0], F.fo((0, 0, 1.5))[0], F.ha], [.18, .27, .2, .16], on='armL', col='dark'), loft(F.fo([(0, 0, 1.55), (0, 0, 2.0), (0, 0, 2.3)]), [.2, .3, .2], on='armL', col='acc')])
    ab = lambda t: np.array([np.interp(t, [0, .25, .5, .75, 1], q) for q in ([-.2, -.42, -.72, -1.05, -1.40], [0] * 5, [-1.1, -1.75, -2.55, -3.3, -4.0])]); q = np.linspace(0, 1, 40); ph = q * 6.0 % 1; rad = np.interp(q, [0, .2, .5, .8, 1], [.44, .58, .54, .36, .08]) * (1 + .16 * (ph - .4))
    abd = loft([ab(t) for t in q], rad, 24, 62, up=(1, 0, 0), on='abd')
    def paint(P, N):
        x, y, z = P.T; ay = np.abs(y); h = (P - F.hd) / HK; bib = step(-.12, .12, np.interp(z, [-1, -.3, .6, 1.5], [.16, .34, .55, .7]) - ay) * step(0, .25, N[:, 0]) * (z < 1.8) * (x > .2)
        face = step(.08, -.08, np.hypot((h[:, 0] - .8) / .5, h[:, 1] / .34) - 1 + np.maximum(0, h[:, 2] - .5) * 2) * (z > 1.75) * (h[:, 0] > 0)
        return [('acc', np.maximum(bib, face))]
    F.flesh(body + neck + skull + arm, vox=.07, smooth=5, tris=4200, paint=paint)
    g = abd; th = np.arange(len(g.v)) % 24 * 2 * math.pi / 24; k = np.clip((np.sin(2 * math.pi * (g.u * 6 + .06 * np.abs(np.sin(th * 4))) - 2.6) + .15) * 1.2 + .5, 0, 1) * (g.u > .10) * (g.u < .97); C = np.zeros((len(k), 5)); C[:, 0], C[:, 1] = 1 - k, k; piece(F, g.v, g.f, C, 'chest')       # each ring furred, dark in its fold
    o = F.out[-1]; W = np.zeros_like(o['w']); t = step(-1.8, -2.8, o['v'][:, 2]); s = step(-.6, -1.3, o['v'][:, 2]); W[:, 0] = 1 - s; W[:, F.ix['abd']] = s * (1 - t); W[:, F.ix['abd2']] = s * t; o['w'] = W

    # ---- fur: a ruff in three rows, a bib, and locks at the wing roots, shoulders and cuffs ----
    rnd = np.random.default_rng(4)
    for r, (z, R, L, w, n, c, dr) in enumerate(((.80, 1.10, .95, .23, 19, 'main', -1.0), (1.02, 1.08, .85, .22, 19, 'acc', -.80), (1.32, .98, .72, .21, 17, 'acc', -.50), (1.62, .78, .62, .19, 14, 'acc', -.12), (1.80, .60, .46, .16, 11, 'main', .22))):
        for i in range(n):
            a = 2 * math.pi * (i + .5 * (r % 2) + .25 * rnd.uniform(-1, 1)) / n; d = A(math.cos(a), math.sin(a), 0); l = L * (1 + .22 * max(0, d[0])) * rnd.uniform(.82, 1.2); b = A(.04 * r, 0, z + .06) + d * R * .80; e = unit(d + A(0, 0, dr) + A(-d[1], d[0], 0) * rnd.uniform(-.22, .22))
            piece(F, *tuft([b - d * .12, b + unit(d + A(0, 0, .5 * dr)) * l * .5, b + e * l + A(0, 0, -.06)], w, d * .6 + A(0, 0, 1), c, 'dark' if r == 0 else None, .74, 5, .7), 'chest' if r < 2 else 'neck')
    for i, (p, d, L, w, c) in enumerate([((.70, .0, .72), (.32, 0, -1), 1.15, .30, 'acc'), ((.64, .30, .72), (.26, .06, -1), .95, .27, 'acc'), ((.46, .60, .66), (.22, .22, -1), .80, .25, 'acc')]):
        g = tuft([p, A(*p) + unit(d) * L * .5 + A(.10, 0, 0), A(*p) + unit(d) * L], w, A(1, .2, .3), c); both_sides(F, *g, 'chest') if p[1] else piece(F, *g, 'chest')
    for i in range(7):                                                                  # shoulders
        a = 2 * math.pi * i / 7; c, s = math.cos(a), math.sin(a); both_sides(F, *tuft(F.up([(c * .24, s * .24, .30), (c * .32, s * .32, .65), (c * .26, s * .26, 1.15)]), .23, F.up((c, s, 0))[0] - F.sh, 'main'), 'armL')
    for i in range(8):                                                                  # cuffs
        a = 2 * math.pi * i / 8; c, s = math.cos(a), math.sin(a); both_sides(F, *tuft(F.fo([(c * .2, s * .2, 1.75), (c * .34, s * .34, 2.1), (c * .36, s * .36, 2.55)]), .17, F.fo((c, s, 0))[0] - F.el, 'acc'), 'foreL')

    # ---- wings: a thin cupped sheet each, the painting on it ----
    lin = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1)
    def sheet(lead, trail, frame, eye, er, nu, nv, scal, back):
        dens = lambda c, w, n: (lambda g: np.interp(np.linspace(0, 1, n), np.concatenate([[0], np.cumsum(g[1:] + g[:-1])]) / (g[1:] + g[:-1]).sum(), np.linspace(0, 1, 200)))(1 + 1.6 * np.exp(-((np.linspace(0, 1, 200) - c) / w) ** 2))
        U, V = dens(eye[2], .2, nu), dens(eye[3], .28, nv); Le, Te = spline(lead, 201), spline(trail, 201); at = lambda E, u: np.array([np.interp(u, np.linspace(0, 1, 201), E[:, k]) for k in (0, 1)]).T
        a, b = at(Le, U), at(Te, U); b = b + (b - a) / np.maximum(.3, np.linalg.norm(b - a, axis=1))[:, None] * (scal * np.abs(np.sin(U * 9 * math.pi)) * step(.25, .5, U))[:, None]; G = a[:, None] * (1 - V)[None, :, None] + b[:, None] * V[None, :, None]; x, y = G[..., 0], G[..., 1]; u, v = np.meshgrid(U, V, indexing='ij'); ch = np.linalg.norm(b - a, axis=1)[:, None]; de = (1 - v) * ch      # de: how far in from the edge
        vein = np.zeros_like(v); ribs = (.16, .34, .52, .70, .87); [np.maximum(vein, np.exp(-((v - r) * ch / .055) ** 2) * step(.06, .2, u) * step(1.0, .8, u), out=vein) for r in ribs]
        lift = .30 * np.sin(np.minimum(1, x / 5.2) * math.pi * .9) - .055 * (y - .2) ** 2 + .07 * np.sin(v * 2 * math.pi * 2.5) * step(.2, .8, u) * v + .02 * vein
        O, Sx, Fx, Nx = frame; P = O + x[..., None] * Sx + y[..., None] * Fx + (lift - back)[..., None] * Nx; th = (.10 * (1 - v) * (1 - u) + .035)[..., None]; P1, P2 = P + Nx * th / 2, P - Nx * th / 2
        C = np.zeros(x.shape + (5,)); C[..., 0] = 1; put = lambda c, k: C.__setitem__(Ellipsis, C * (1 - np.clip(k, 0, 1))[..., None] + np.eye(5)[COL.index(c)] * np.clip(k, 0, 1)[..., None]); s = .13; r = np.hypot(x - eye[0], y - eye[1]); wob = .06 * np.sin(v * 9)
        put('dark', lin(1.05 + s, 1.05 - s, x * .9 + wob * 2) * lin(.0, .12, x)); put('acc', lin(.26, .0, np.abs(x * .9 + wob * 2 - 1.22)))                 # the dark root, and the pale line round it
        e2 = de + .07 * np.abs(np.sin(u * 9 * math.pi)) * step(.25, .5, u); put('acc', lin(.86, .60, e2) * lin(.2, .4, u)); put('dark', lin(.50, .22, e2) * lin(.1, .3, u))
        for q, c in ((1, 'dark'), (.80, 'acc'), (.50, 'dark'), (.24, 'glow')): put(c, lin(er * q + s, er * q - s, r))
        put('dark', lin(.10, .02, v * ch)); C = C.reshape(-1, 5); n = nu * nv; ix = lambda i, j, k=0: k * n + i * nv + j; f = []
        for i in range(nu - 1):
            for j in range(nv - 1): f += [(ix(i, j), ix(i + 1, j), ix(i + 1, j + 1), ix(i, j + 1)), (ix(i, j, 1), ix(i, j + 1, 1), ix(i + 1, j + 1, 1), ix(i + 1, j, 1))]
            f += [(ix(i, 0, 1), ix(i + 1, 0, 1), ix(i + 1, 0), ix(i, 0)), (ix(i, nv - 1), ix(i + 1, nv - 1), ix(i + 1, nv - 1, 1), ix(i, nv - 1, 1))]
        for j in range(nv - 1): f += [(ix(0, j), ix(0, j + 1), ix(0, j + 1, 1), ix(0, j, 1)), (ix(nu - 1, j, 1), ix(nu - 1, j + 1, 1), ix(nu - 1, j + 1), ix(nu - 1, j))]
        K = (.5 + .38 * vein).ravel(); both_sides(F, np.vstack([P1.reshape(-1, 3), P2.reshape(-1, 3)]), f, np.vstack([C, C]), 'wingL', np.concatenate([K, K])); return P[:, 0]
    ld = [(-.2, .1), (1.2, 1.0), (3.0, 1.65), (4.7, 1.45), (5.75, .35)]; tr = [(-.2, -.55), (1.1, -1.1), (2.6, -1.75), (3.95, -2.0), (4.5, -1.15), (4.8, -.2), (5.75, .3)]
    e = sheet(ld, tr, (hinge, S * WK, FW * WK, NW * WK), (3.2, .02, .55, .5), .95, 46, 25, .12, 0)
    F.add(pair(loft(e[::4], np.interp(np.linspace(0, 1, len(e[::4])), [0, .3, 1], [.2, .13, .05]), 8, 22, up=NW, on='wingL', col='dark')))
    an = math.radians(60); S2, F2 = S * math.cos(an) - FW * math.sin(an), FW * math.cos(an) + S * math.sin(an)
    sheet([(-.1, .3), (1.2, .8), (2.7, .75), (3.7, .0)], [(-.1, -.4), (.5, -1.4), (1.6, -2.3), (2.8, -2.25), (3.5, -1.3), (3.7, -.05)], (hinge + A(-.05, -.05, -.45), S2 * WK * 1.08, F2 * WK * 1.08, NW * WK), (2.15, -.5, .55, .5), .78, 29, 21, .10, .16)
    for i in range(5): b = hinge + A(.15, -.1, .45 - i * .3); d = S * (1 - i * .12) - FW * .28 * i; both_sides(F, *tuft([b, b + d * .45 + NW * .05, b + d * 1.0 - NW * .02], .27, NW, 'main'), 'wingL')

    # ---- head: lantern eyes, palps, ferns ----
    F.add(pair([ball(H((.36, .46, .48))[0], (.50, .36, .54), rot(0, 12, 28), 'dark', 'head', 16), ball(H(A(.36, .46, .48) + rot(0, 12, 28) @ A(.10, .13, 0))[0], (.49, .36, .52), rot(0, 12, 28), 'glow', 'head', 18)]))
    co = [A(.86 + math.cos(a) * k, 0, -.06 + math.sin(a) * k) for a, k in zip(np.linspace(1.9, -9.2, 22), np.linspace(.27, .05, 22))]; F.add(loft(H((.72, 0, .2), *co), [.085] + list(np.linspace(.075, .035, 22)), 5, 24, up=(0, 1, 0), col='dark', on='head'))      # the tongue, coiled
    both_sides(F, *tuft(H((.62, .17, .22), (.84, .22, .10), (.98, .24, -.10)), .15, A(1, .3, .6), 'main', m=6), 'head')
    lp = unit(A(-.42, .30, .86)); l1 = unit(np.cross(lp, A(0, 1, 0))); l2 = np.cross(lp, l1); RL = rot(0, 12, 28)       # sleepy lids: a cap of fur-skin over the top of each eye, lower at the outer corner
    lid = lambda a, v: H((.41, .48, .485))[0] + HK * RL @ (A(.55, .47, .59) * (lp * math.cos(v * .92) + (l1 * math.cos(a * 2 * math.pi) + l2 * math.sin(a * 2 * math.pi)) * math.sin(v * .92)))
    F.add(pair(shell(lid, 20, 6, .09, .045, 'main', 'main', 'head', closed=True)))
    for i in range(4): y = .10 + i * .13; both_sides(F, *tuft(H((.42 - .05 * i, y, .98 - .04 * i), (.2, y * 1.2, 1.22 - .03 * i), (-.2, y * 1.5, 1.20 - .05 * i)), .13, A(0, .3, 1), 'main', m=6), 'head')
    rib = spline(H((.42, .22, .92), (.62, .55, 1.5), (.42, 1.15, 2.0), (-.05, 1.65, 2.1), (-.42, 1.85, 1.9)), 41); g = [loft(rib[::4], np.linspace(.09, .03, 11), 7, 16, col='dark', on='antL')]; T = np.gradient(rib, axis=0)
    for i in range(12):
        k = 5 + i * 3; q = i / 11; t = unit(T[k]); s = unit(np.cross(t, A(1, .1, .35))); L = .78 * math.sin(math.pi * (.16 + .80 * q)) ** .8
        for sg in (1, -1): d = unit(s * sg + t * .75); g.append(loft([rib[k], rib[k] + d * L * .55, rib[k] + d * L + t * .12 * L], [(.05, .08), (.05, .09), (.014, .022)], 4, 4, up=A(1, .1, .35), cap=0, col='main', on='antL'))
    F.add(pair(g))

    # ---- hands: three slender fingers and a thumb; and the small pair folded at the breast ----
    hd, tip = open_hand(F, 1.12, 3, w=.25, L=1.22, r=.078, wrist=(.135, .14), spread=13, pitch=(22, -20, -58), claw=dict(L=.36, r=.9, col='dark'), thick=.115, col='dark'); F.flesh(pair(hd), vox=.036, smooth=2, tris=2600); F.add(pair(tip))
    sh2, el2, wr2 = A(.22, .78, .02), A(.35, 1.72, -1.05), A(1.35, 2.02, -1.95); w2 = unit(wr2 - el2); sd = unit(np.cross(w2, A(.25, -.15, 1))); dn = np.cross(sd, w2) * -1
    sm = [loft([sh2 + A(0, -.3, 0), sh2, (sh2 + el2) / 2, el2], [.20, .21, .17, .13], 10, 10, on='smallL', col='dark'), ball(el2, .15, None, 'main', 'smallL', 10), loft([el2, el2 + (wr2 - el2) * .35, wr2], [.13, .18, .11], 10, 8, on='smallL', col='dark'), loft([wr2 - w2 * .05, wr2 + w2 * .28, wr2 + w2 * .42], [(.12, .13), (.12, .20), (.08, .15)], 10, 6, up=dn, on='smallL', col='dark')]
    kn2 = wr2 + w2 * .36; sm += [loft([kn2 + sd * y, kn2 + sd * y * 1.5 + w2 * .42 * k + dn * .05, kn2 + sd * y * 1.8 + w2 * .72 * k + dn * .30, kn2 + sd * y * 1.8 + w2 * .74 * k + dn * .62 * k], [.07, .062, .05, .010], 6, 8, on='smallL', col='dark') for y, k in ((-.13, .92), (-.02, 1.08), (.10, .98))] + [loft([wr2 + sd * -.12 + w2 * .08, wr2 + sd * -.34 + w2 * .26 + dn * .12, wr2 + sd * -.36 + w2 * .40 + dn * .40], [.07, .055, .010], 6, 6, on='smallL', col='dark')]
    for i in range(8): a = 2 * math.pi * i / 8; d = sd * math.cos(a) + dn * math.sin(a); both_sides(F, *tuft([wr2 - w2 * .30 + d * .12, wr2 - w2 * .06 + d * .28, wr2 + w2 * .22 + d * .30], .13, d, 'acc'), 'smallL')
    hp, kn, an_, to = A(.04, .30, -1.55), A(.42, .40, -3.35), A(.16, .36, -5.05), A(.42, .38, -5.95)
    leg = [loft([hp, hp + (kn - hp) * .3, kn - (kn - hp) * .06], [.26, .30, .15], 12, 12, on='legL', col='dark'), ball(kn, .16, None, 'main', 'legL', 10), loft([kn, kn + (an_ - kn) * .25, an_], [.13, .19, .09], 10, 12, on='legL', col='dark'), loft([an_, (an_ + to) / 2 + A(-.03, 0, 0), to], [.09, .11, .07], 8, 7, on='legL', col='dark')] + [horn([to, to + A(.12, q * .10, -.22), to + A(.08, q * .13, -.48)], .06, 6, 6, 'dark', 'legL') for q in (-1, 0, 1)]
    F.add(pair(sm + leg + [horn(F.fo([(.1, y, z), (.3, y * 1.6, z - .02), (.44, y * 2, z - .16)]), .085, 6, 4, 'dark', 'foreL') for y, z in ((.06, .7), (-.06, 1.15))]))
    # the lamp: a gold seal on a chain from one low hand, dust pouring off it
    top = (wr2 + w2 * .78 + dn * .45) * A(1, -1, 1); F.rig['hang'][-1]['at'] = [float(q) for q in top]; [h.update(at=[float(q) for q in top]) for h in F.rig['hang'] if h['name'] == 'medal']; L_ = 1.9
    F.add([ring([top + A(math.sin(a) * .055 * (i % 2), math.sin(a) * .055 * ((i + 1) % 2), -.10 - i * .155 + math.cos(a) * .095) for a in np.linspace(0, 2 * math.pi, 9)[:-1]], .022, 'acc', 'medal', 5) for i in range(12)])
    F.add(lathe([(.02, .10), (.26, .09), (.32, .05), (.42, .07), (.47, .0), (.42, -.07), (.32, -.05), (.26, -.09), (.02, -.10)], top - A(0, 0, L_ + .42), (1, 0, 0), 24, col='acc', on='medal'), lathe([(.02, .15), (.12, .13), (.15, .07)], top - A(0, 0, L_ + .42), (1, 0, 0), 14, col='glow', on='medal'))
    return F
