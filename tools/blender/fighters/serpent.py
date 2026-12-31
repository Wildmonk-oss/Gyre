"""Backwash: a king cobra reared to strike, dressed for a drowned court. No arms: the neck is the punch and the tail is the blade.
From life: the hood is the neck's own ribs swung outward, cupped forward, widest a third of the way down; the head is a flat wedge, broadest at the venom glands
behind the eyes, with a hard ridge over each eye that makes the stare; the eyes are one solid light; one row of broad plates runs from the throat to the tail; the two
fangs lie folded back along the roof of the mouth and swing down as it opens.
The hide (`main`) is one skin, the belly and the inside of the hood `acc` and `dark`. She sits on three coils of herself with the water
still coming off them, wears four gold rings and a seal round the neck, one plain band lower down, and a crystal on each wing of the hood.
Trunk, neck, hood and coil are one skin, so she bends anywhere: the hood goes with the neck, and the strike runs through all of it.
"""
from kit import *
from bull import Skin
from parts import *
from wyrm import Hose, claw, white

def pile(at, d, up, L, n, chest):
    """Where the coil lies at rest (SPINE.pile in rogue/avatar.js): for each joint its place, back, side and way along. For modelling what goes round it as it lies, not straightened out."""
    b = A(*chest) + at; d = unit(d); Q = [b, b + d * .8]; W = []
    for i in range(19): u = i / 18; a = .45 + u * 15.05; r = 1.75 + 1.85 * u ** .9; W.append(A(math.cos(a) * r - .4, math.sin(a) * r, 4.3 - 3.1 * u ** .92))
    H = np.linalg.norm(W[0] - Q[1])
    for s in (1 / 3, 2 / 3): Q.append(Q[1] * (1 - 3 * s * s + 2 * s ** 3) + (d * min(H, 3) + A(0, 1.2, 0)) * (s - 2 * s * s + s ** 3) + W[0] * (3 * s * s - 2 * s ** 3) + A(-.43, .9, -.1) * H * (s ** 3 - s * s))
    Q += W
    Q += [A(-4.9, -1.6, 1.5), A(-6.0, -2.9, 2.7)]; Q = [2 * Q[0] - Q[1], *Q, 2 * Q[-1] - Q[-2]]; C = []
    for i in range(1, len(Q) - 2):
        q = Q[i - 1:i + 3]; k = np.cumsum([0] + [np.linalg.norm(q[j + 1] - q[j]) ** .5 for j in range(3)])
        for t in np.linspace(k[1], k[2], 30, endpoint=False): m = lambda a, b, i, j: a * (k[j] - t) / (k[j] - k[i]) + b * (t - k[i]) / (k[j] - k[i]); a1, a2, a3 = m(q[0], q[1], 0, 1), m(q[1], q[2], 1, 2), m(q[2], q[3], 2, 3); C.append(m(m(a1, a2, 0, 2), m(a2, a3, 1, 3), 1, 2))
    C = np.array(C); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]); P = np.stack([np.interp(np.linspace(0, s[-1], n), s, C[:, i]) for i in range(3)], 1); T = np.gradient(P, axis=0); N = A(*up); o = []
    for i in range(n): t = unit(T[i]); N = N + A(0, 0, .3 * min(1, i / (n - 1) * 8)); N = unit(N - t * N.dot(t)); o.append((P[i], N, np.cross(t, N), t))
    return o

def build():
    F = Fighter('serpent', dict(u=2.6, f=2.7, sh=[-.15, 2.1, 1.9], rest=[1.5, 3.3, -2.5], head=[.60, 3.05], r0=.55, r1=.44, r2=.5, tor=dict(w=1.1, d=1.0, h=2.8), feet=.62, lift=1.7, stance=[.05, .08, 0, 6.3, [2.6, -2.1, 5.4], [3.3, 1.8, 6.0], -.02], sway=1.5, spine=[[.42, 0, -1.7], [.12, 0, -.75]], neck=[[-.42, 0, .85], [-.72, 0, 1.70], [-.52, 0, 2.52]], aside=6.4, wide=1.25, whirl=.5, panel=.92, armless=[[40, 37, .42, .50], [36, 33, .56, .62]],
        chain=dict(kind='pile', at=[.42, 0, -1.7], dir=[.36, 0, -1], up=[-1, 0, -.36], len=46, n=46),
        hang=[dict(name='jaw', on='head', at=[.45, 0, 2.87], jaw=.75), dict(name='fangs', on='head', at=[2.17, 0, 2.87], jaw=-.75), dict(name='seal', on='chest', at=[.55, 0, 1.0], y=.10, x=.06, drag=.6, rate=2.2)],
        gear=dict(head=dict(t=[-.5, 1.0, .35], b=[.75, .95], c=1.35, r=1.0), sh=.70)))
    K = 1.42; H = lambda P: F.hd + np.atleast_2d(np.asarray(P, float)) * K; hd = lambda *p: H(p)[0]; X, Y, Z = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1)
    # ---- the hide: one long body, bent like a drawn bow, and the hood that opens out of it
    AX = [(.74, 0, -2.6), (.42, 0, -1.7), (.16, 0, -.8), (-.12, 0, .05), (-.42, 0, .85), (-.72, 0, 1.70), (-.52, 0, 2.52), (.45, 0, 3.05)]; AR = [.84, .90, .94, .88, .78, .67, .61, .60]; N = Hose(AX, AR)
    body = [loft(AX[:6], [(r, r * 1.06) for r in AR[:6]], 24, 38, up=X)]
    neck = [loft(AX[4:], [(r * .96, r * 1.10) for r in AR[4:]], 22, 30, up=X, on='neck')]
    RIM = lambda v: float(spline([.82, .98, 1.26, 1.84, 2.72, 3.52, 3.92, 3.45, 1.75], 97)[int(round(np.clip((v + .36) / 1.36, 0, 1) * 96))][0])      # v below 0 is the root: it leaves the flanks slowly, well down the body
    def sail(u, v, off=0): y = 2 * u - 1; return A(-.86 + 1.05 * abs(y) ** 1.9 + .14 * v + .62 * step(.15, -.36, v) + off, y * RIM(v), -.35 + 4.25 * v - .50 * y * y * max(0, v - .25))
    hood = shell(lambda u, v: sail(u, 1.36 * v - .36), 44, 34, .30) + pair([loft([(.02, .50, -1.4), (-.14, .82, -.5), (-.46, 1.00, .4), (-.68, 1.05, 1.3), (-.72, .80, 2.2)], [(.40, .40), (.50, .46), (.46, .56), (.34, .60), (.20, .40)], 16, up=X)])      # and muscle under it, so there is no crease where it starts
    # the coil, straight, for the chain to bend: thick and wet, down to a tail like a whip
    L, n = F.rig['chain']['len'], F.rig['chain']['n']; R = lambda q: float(np.interp(q, [-.9, 1, 6, 14, 26, 35, 41, 46], [.84, .82, .82, .84, .82, .66, .42, .10])); Q = np.linspace(-.9, 46, 42)
    coil = [loft(F.tail([(0, 0, q) for q in Q]), [(R(q) * .94, R(q)) for q in Q], 22, 170, up=F.cx, on='tail')]
    soft = body + neck + hood; [g.set('main') for g in soft]; [setattr(g, 'on', 'neck') for g in hood]; S = Skin(F.flesh(soft, vox=.08, smooth=9, keep='geo')); F.flesh(soft + coil, vox=.07, smooth=9, tris=18000, long=.38)
    skin = F.out[-1]; SK = BVHTree.FromPolygons(skin['v'].tolist(), skin['t'].tolist())
    def follow(n0):
        """What was added since n0 bends exactly as the skin under it does."""
        for q in F.out[n0:]:
            for i, p in enumerate(q['v'].tolist()): t = skin['t'][SK.find_nearest(Vector(p))[2]]; d = 1 / (np.linalg.norm(skin['v'][t] - p, axis=1) + 1e-3); q['w'][i] = (skin['w'][t] * d[:, None]).sum(0) / d.sum()
    def lay(z, a, r): c = N.on(z)[0]; d = unit(N.at(z, a) - c); hit = SK.ray_cast(Vector(c), Vector(d), 1.6)[3]; return c + d * ((min(hit, N.on(z)[3] * 1.35) if hit else N.on(z)[3]) + r)
    gold = lambda gs: [(F.add(g), F.out[-1]['u'].__setitem__(slice(None), .56)) for g in (gs if isinstance(gs, list) else [gs])]      # steel with the colour of old horn: as near to gold as she owns
    # ---- head: a broad blunt wedge, flat on top, with no helmet: its own hide is the armour. Big cracked plates over the crown, a row of square ones along both
    # lips, small eyes sunk under a straight brow that runs down to the nose, and four horns of the same hide off the back corners
    skull = [loft(H([(-.75, 0, .14), (-.20, 0, .22), (.45, 0, .20), (1.05, 0, .13), (1.52, 0, .06)]), [(.30 * K, .60 * K), (.38 * K, .98 * K), (.36 * K, .90 * K), (.30 * K, .72 * K), (.24 * K, .55 * K)], 28, on='head')]
    skull += pair([loft(H([(-.60, .55, .02), (-.15, .78, .0), (.40, .66, .0)]), [.26 * K, .32 * K, .22 * K], on='head'), loft(H([(-.25, .66, .50), (.35, .62, .50), (.95, .44, .38), (1.35, .28, .26)]), [(.10 * K, .20 * K), (.13 * K, .20 * K), (.11 * K, .16 * K), (.06 * K, .09 * K)], on='head')])
    jaw = [loft(H([(-.35, 0, -.17), (.25, 0, -.25), (.95, 0, -.24), (1.44, 0, -.18)]), [(.16 * K, .74 * K), (.19 * K, .78 * K), (.17 * K, .62 * K), (.12 * K, .44 * K)], 24, col='acc', on='jaw')]
    face, chin = [Skin(F.flesh(q, vox=.06, smooth=4, keep='geo')) for q in (skull, jaw)]
    F.flesh(skull, vox=.055, smooth=4, tris=2200); F.flesh(jaw, vox=.055, smooth=4, tris=900)
    # mouth: a dark roof and floor just inside the line of it, a forked tongue
    F.add(loft(H([(-.2, 0, -.10), (.5, 0, -.13), (1.36, 0, -.10)]), [(.06, .66 * K), (.06, .64 * K), (.05, .38 * K)], 18, 10, col='dark', on='head'), loft(H([(-.2, 0, -.10), (.4, 0, -.10), (1.30, 0, -.07)]), [(.06, .62 * K), (.06, .60 * K), (.05, .34 * K)], 18, 10, col='dark', on='jaw'))
    F.add(loft(H([(.1, 0, -.03), (.7, 0, -.01), (1.15, 0, -.02)]), [(.04, .10), (.035, .09), (.03, .07)], 8, 8, col='acc', on='jaw'), pair(loft(H([(1.12, .01, -.02), (1.32, .05, -.02), (1.50, .12, .01)]), [(.03, .045), (.025, .035), (.008, .008)], 6, 6, col='acc', on='jaw')))
    # fangs: big ones, each in its own gum, folded back at rest; two short ones stand in the lower jaw
    F.add(pair([ball(hd(1.13, .34, -.10), (.19, .15, .12), None, 'acc', 'fangs', 12), claw(H([(1.13, .34, -.08), (1.14, .37, -.46), (.92, .375, -1.02)]), .175, 'fangs', 12, 12), claw(H([(1.22, .22, -.16), (1.26, .23, .04), (1.20, .23, .22)]), .080, 'jaw', 8, 7)]))
    # lips: square plates, side by side from the corner of the mouth round to the nose; the lower row sits half a plate along
    def lips(skin, on, A0, z0, z1, off, col='main'):
        for i in range(len(A0) - 1):
            a0, a1 = A0[i] + .018, A0[i + 1] - .018
            def f(u, v): q = a0 + (a1 - a0) * u; return skin.out(hd(.45, 0, z0 + (z1 - z0) * v), unit(A(math.cos(q), math.sin(q), 0)), 4) + unit(A(math.cos(q), math.sin(q), 0)) * (off + .03 * math.sin(v * math.pi))
            g = crisp(shell(f, 4, 4, .10, col=col, on=on), .03, 1); F.add(g if a0 < 0 else pair(g))
    lips(face, 'head', [0, .25, .50, .82, 1.22, 1.68, 2.12], -.09, .125, .045); lips(chin, 'jaw', [-.16, .16, .42, .74, 1.12, 1.56, 2.0], -.31, -.135, .035, 'acc')
    # crown: plates fitted like broken stone, a pair to each row, the seams between them left open
    top = lambda x, y: face.out(hd(x, y, .10), Z, 3)
    def stone(c, h=.05):
        c = np.array(c, float); m = c.mean(0); c = m + (c - m) * .955
        def f(u, v): q = (c[0] * (1 - u) + c[1] * u) * (1 - v) + (c[3] * (1 - u) + c[2] * u) * v; return top(*q) + Z * (h + .035 * (1 - (2 * u - 1) ** 2) * (1 - (2 * v - 1) ** 2))
        return crisp(shell(f, 5, 5, .11, col='main', on='head'), .03, 1)
    F.add(pair([g for c in ([(1.64, .01), (1.60, .30), (1.30, .29), (1.34, .01)], [(1.31, .01), (1.27, .30), (.92, .36), (1.02, .01)], [(.99, .01), (.89, .37), (.50, .42), (.42, .01)], [(.39, .01), (.47, .43), (.02, .60), (-.10, .20)], [(.39, -.01), (-.10, .18), (-.52, .24), (-.40, .01)], [(-.02, .62), (-.13, .22), (-.52, .27), (-.48, .62)]) for g in stone(c)]))
    F.add(pair(ball(top(1.50, .15) + Z * .10, (.085, .045, .04), rot(0, 20, 35), 'dark', 'head', 10)))
    # eyes: small, in a dark socket: one solid light, no pupil
    look = unit(A(.70, .71, .10)); EP = face.out(hd(.62, .30, .235), look, 4); ER = .37; E = EP - look * .235; b1 = unit(np.cross(Z, look)); b2 = np.cross(look, b1)
    def disc(R, a, b, col, lift=(0, 0), n=24): c = unit(look + b1 * lift[0] + b2 * lift[1]); u1 = unit(np.cross(Z, c)); u2 = np.cross(c, u1); return shell(lambda u, v: E + unit(c + (u1 * math.cos(u * 2 * math.pi) * a + u2 * math.sin(u * 2 * math.pi) * b) * v) * R, n, 5, .03, col=col, on='head', closed=True)
    b3 = unit(b1 * .96 + b2 * .28); sock = [ball(EP - look * .035 - b1 * .10, (.17, .50, .245), np.array([look, b3, np.cross(look, b3)]).T, 'dark', 'head', 22)]
    F.add(pair(sock + [ball(E, ER, None, 'dark', 'head', 20)] + disc(ER + .012, .92, .92, 'glow')))
    # the brow: one hard straight edge over the eye, low at the nose; and a cheek plate that comes up under it
    F.add(pair(crisp(bar([(hd(x, y, z), w, .12, .10) for x, y, z, w in ((-.10, .80, .64, .16), (.35, .78, .59, .24), (.80, .67, .485, .24), (1.26, .45, .30, .12))], unit(A(.45, .85, -.22)), .5, col='main', on='head'), .03, 2)))
    # horns: cones of the same hide, ringed with old creases; the outer pair long and wide, the inner pair short
    def spur(P, r, n=17): t = np.linspace(0, 1, n); return loft(spline(H(P), n), [max(.015, r * (1 - q ** 1.25) * (.90 if i % 4 == 3 else 1)) for i, q in enumerate(t)], 10, 26, cap=.3, col='main', on='head')
    F.add(pair([spur([(-.20, .50, .34), (-.36, .74, .92), (-.66, .92, 1.52), (-1.20, .88, 2.20)], .30, 21)] + [spur([(x, y, z), (x - .12, y + .05, z + h * .5), (x - .34, y + .08, z + h)], .12, 7) for x, y, z, h in ((.22, .42, .50, .40), (-.08, .26, .52, .56), (-.42, .20, .48, .70), (-.55, .62, .36, .62), (-.62, .80, .16, .50))]))

    # ---- hood. Behind: ribs from the spine to the rim, and a keel of plates down the middle. In front: a dark lining, a drum each side
    n0 = len(F.out); edge = [sail(1, v) for v in np.linspace(-.18, .98, 28)]; F.add(pair(loft(edge, list(np.interp(np.arange(28), [0, 9, 26, 27], [.03, .12, .12, .07])), 8, 44, cap=.4, col='acc')))
    F.add(loft([sail(u, 1) + A(0, 0, .02) for u in np.linspace(0, 1, 15)], [.11] * 15, 8, 30, cap=.4, col='acc'))
    # spines along the top of it, longest next to the head
    F.add(pair([horn([sail(u, 1) - A(0, 0, .05), sail(u, 1) + A(-.06, 0, h * .5), sail(u, 1) + A(-.22, (u - .5) * .8, h)], .16, 8, 8, col='main', on='body') for u, h in ((.64, .70), (.725, .80), (.805, .78), (.88, .66), (.95, .48))]))
    # the inside: dark, with a great false eye on each side, and pale webbing under it
    lin = lambda u, v: sail(.5 + (.13 + .335 * u), .34 + .60 * v, .175); F.add(pair(shell(lin, 13, 16, .05, .035, 'acc', 'dark')))
    def eye_(a, b, col, off, dy=0, dv=0, pt=0): return shell(lambda q, k: (lambda t: sail(.795 + dy + k * a * math.cos(t), .665 + dv + k * b * (math.sin(t) + pt * .28 * math.sin(t) ** 3 * (1 if math.sin(t) < 0 else .4)) + k * pt * .06 * math.cos(t), off))(q * 2 * math.pi), 28, 6, .05, col=col, on='body', closed=True)
    F.add(pair(eye_(.105, .175, 'main', .22, pt=1) + eye_(.082, .135, 'acc', .27, pt=1) + eye_(.046, .080, 'dark', .32) + eye_(.022, .040, 'glow', .36)))
    # a crystal on each wing, held in a claw of the rim: a long facet up and out, and two fins under it
    fac = lambda P, W: crisp(loft([sail(y, v, o) for y, v, o in P], W, 6, 7, up=X, cap=.1, col='main', on='body'), .025, 1); fin = lambda P: loft([sail(y, v, .12) for y, v in P], [(.15, .24), (.14, .30), (.015, .02)], 10, 12, up=X, sec='lens', cap=.2, col='acc', on='body')
    F.add(pair([fac([(.945, .42, .26), (.985, .49, .32), (1.035, .59, .28), (1.095, .72, .14)], [(.14, .18), (.24, .40), (.20, .30), (.012, .015)]), fin([(.93, .47), (.965, .62), (1.03, .86)]), fin([(.95, .38), (1.03, .40), (1.13, .55)]), fin([(.93, .37), (.98, .31), (1.06, .30)])]))
    follow(n0)
    # ---- the belly: one row of broad pale plates from the chin down and on round the coil, each over the next
    def scute(at, z, dz, a, nu=11):
        def f(u, v): e = 2 * u - 1; return at(z + dz * (v * 1.18 - .09) + .05 * dz * (1 - e * e) * 2, e * a, (.02 + .07 * v) * (1 - .55 * abs(e) ** 3))
        return shell(f, nu, 3, .07, col='acc')
    n0 = len(F.out); q, st = .955, .50 / N.L
    while q > .05: F.add([g.set(on='body') for g in scute(lay, q, -st, 1.02)]); q -= st
    follow(n0); bel = lambda z, a, r: F.tail([(-math.cos(a) * (R(z) * .94 + r), math.sin(a) * (R(z) + r), z)])[0]; q = -.2
    while q < 44: d = .62 * (.42 + .58 * R(q)); F.add([g.set(on='tail') for g in scute(bel, q, d, 1.10, 9 if q < 32 else 7)]); q += d
    # four gold rings lying close on one another, a loose one with the seal on it, and a plain band further down
    n0 = len(F.out); hoop = lambda q, tilt, r, w: loft([lay(q - tilt * math.cos(a), a, r) for a in np.linspace(-1.55, 1.55, 33)], [w] * 33, 8, 60, cap=.4, col='steel', on='body')      # the hood closes them behind
    gold([hoop(.735 - .030 * i, .012, .15 + .012 * i, .088) for i in range(4)] + [hoop(.60, .040, .17, .06)]); sc = lay(.57, 0, .22); sd = lay(.485, 0, .34)
    def cuff(u, v): a = u * 2 * math.pi; k = 1 - 2 * v; return lay(.315 + (.050 + .012 * math.cos(a) ** 8) * k - .022 * math.cos(a) - .016 * max(0, math.cos(a)) ** 6, a, .13 + .03 * (1 - k * k))
    F.add(shell(cuff, 48, 6, .12, col='steel', closed=True)); F.add([ring([cuff(u, v) for u in np.linspace(0, 1, 49)[:-1]], .075, 'acc', 'body', 7) for v in (.03, .97)])
    F.add(pair([loft([cuff(u + .018 * math.cos(a) * r, .5 + .26 * math.sin(a) * r) + unit(cuff(u, .5) * A(1, 1, 0)) * .06 for a, r in zip(np.linspace(0, 7.6, 14), np.linspace(1, .25, 14))], [.030] * 14, 5, 18, col='acc', on='body') for u in (.035, .095, .155)])); follow(n0)
    gold([lathe([(.02, .12), (.30, .10), (.36, .05), (.46, .09), (.52, .02), (.46, -.06), (.02, -.08)], sd, (1, 0, .32), 24, on='seal', col='steel'), ring([sd + A(-.16, .10 * math.cos(a), .54 + .13 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 13)[:-1]], .05, 'steel', 'seal', 6)] + [horn([sd + A(.10 - .05 * math.sin(a), .16 * math.cos(a), .16 * math.sin(a)), sd + A(.12 - .09 * math.sin(a), .27 * math.cos(a), .27 * math.sin(a))], .05, 5, 4, on='seal') for a in np.linspace(0, 2 * math.pi, 9)[:-1]])
    F.add(lathe([(.02, .15), (.12, .14), (.16, .09)], sd, (1, 0, .32), 14, col='glow', on='seal'))
    F.add([loft(F.tail([(R(43) * .2, s * .2, 42.6), (R(43) + .15, s * .55, 43.6), (R(43) + .25, s * .9, 45.0)]), [(.06, .22), (.05, .26), (.01, .02)], 8, 10, sec='lens', cap=.2, col='acc', on='tail') for s in (-1, 1)])
    # ---- the water she came up out of, thrown up round the foot of the coil. Drawn where the coil lies, then carried back to the straight body: each splash rides on the
    # one joint it stands beside, and keeps as high off the ground as the coil itself does
    lie = pile(F.c0, F.cd, F.rig['chain']['up'], L, n, (0, 0, 8.0)); rng = np.random.default_rng(3); ru = rng.uniform
    def splash(mid, span, tall, k):
        at = A(-.4 + 4.5 * math.cos(mid), 4.5 * math.sin(mid), 1.2); j = min(range(int(n * .55), n - 5), key=lambda i: np.linalg.norm(lie[i][0] - at)); o, nn, bb, tt = lie[j]; back = lambda P: F.c0 + F.cd * L * j / (n - 1) + (P - o) @ np.array([nn, bb, tt]).T @ np.array([F.cx, F.cy, F.cd])
        out = lambda a: A(math.cos(a), math.sin(a), 0); lay_ = lambda a, r, z: A(-.4, 0, .45) + out(a) * r + Z * z; gs = []
        wall = lambda u, v: (lambda a, h: lay_(a, 4.45 + .10 * math.sin(u * 17) + .55 * v ** 1.6, .55 + h * v))(mid + span * (2 * u - 1), .12 + tall * .62 * math.sin(math.pi * u) ** .8 * (.8 + .2 * math.sin(u * 23)))
        gs += shell(wall, 26, 6, .13, col='acc')
        for i in range(k):                                                  # tongues that rise, lean along the way it turns, and hook over
            e = (i + .5) / k * 2 - 1; a = mid + span * e * .92; h = tall * (1.12 - .75 * abs(e) ** 1.5) * ru(.85, 1.15); s = .12 * np.sign(e or 1) * ru(.6, 1.3)
            C = spline([lay_(a - s * .3, 4.50, .60), lay_(a, 4.74, .60 + h * .42), lay_(a + s * .8, 5.02, .60 + h * .80), lay_(a + s * 1.7, 5.38, .60 + h * .98), lay_(a + s * 2.6, 5.66, .60 + h * .84)], 17)
            gs.append(loft(C, [(.16 - .10 * t, .52 * (1 - t) ** .8 + .07) for t in np.linspace(0, 1, 17)], 8, 17, up=out(a), sec='lens', cap=.4, col='acc'))
            gs.append(white(loft(C[6:] + out(a) * .02 + Z * .05, [(.12 * (.6 + .4 * t), .25 * (1 - t) ** .7 + .09) for t in np.linspace(0, 1, 11)], 8, 11, up=out(a), sec='lens', cap=.6), .85))
            for q in range(2): r = ru(.06, .12); gs.append(ball(lay_(a + s * ru(1.5, 4), 5.4 + ru(-.2, .4), .60 + h * ru(.95, 1.35)), (r, r, r * 1.25), None, 'acc' if q else 'steel', n=8)); q or white(setattr(gs[-1], 'u', np.ones(len(gs[-1].v))) or gs[-1])
        for g in gs: g.v = back(g.v); g.on = f'chain{j}'
        F.add(gs)
    splash(math.radians(-22), .66, 2.3, 7); splash(math.radians(206), .62, 2.1, 7); splash(math.radians(92), .50, 1.5, 5)
    return F
