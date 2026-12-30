"""Backwash: a king cobra reared to strike, dressed for a drowned court. No arms: the neck is the punch and the tail is the blade.
From life: the hood is the neck's own ribs swung outward, cupped forward, widest a third of the way down; the head is a flat wedge, broadest at the venom glands
behind the eyes, with a hard ridge over each eye that makes the stare; the pupil is a slit; one row of broad plates runs from the throat to the tail; the two
fangs lie folded back along the roof of the mouth and swing down as it opens.
The hide (`main`) is one skin, the belly and the inside of the hood `acc` and `dark`. She sits on three coils of herself, wears four rings and a seal round the neck, one
plain band lower down, and a clasp on each wing of the hood.
"""
from kit import *
from bull import Skin
from parts import *

def build():
    F = Fighter('serpent', dict(u=2.6, f=2.7, sh=[-.15, 2.1, 1.9], rest=[1.5, 3.3, -2.5], head=[.80, 2.95], r0=.55, r1=.44, r2=.5, tor=dict(w=1.1, d=1.0, h=2.8), feet=.62, tall=1.7, aside=6.4, wide=1.25, whirl=.5, panel=.92, armless=[[40, 37, .42, .50], [36, 33, .56, .62]],
        chain=dict(kind='pile', at=[-.1, 0, -1.7], dir=[-.25, 0, -1], up=[-1, 0, .25], len=43, n=46),
        hang=[dict(name='jaw', on='head', at=[.65, 0, 2.77], jaw=.75), dict(name='fangs', on='head', at=[2.37, 0, 2.77], jaw=-.75), dict(name='seal', on='chest', at=[1.05, 0, 1.05], y=.10, x=.06, drag=.6, rate=2.2)],
        gear=dict(head=dict(t=[-.5, 1.0, .35], b=[.75, .95], c=1.35, r=1.0), sh=.70)))
    K = 1.38; H = lambda P: F.hd + np.atleast_2d(np.asarray(P, float)) * K; hd = lambda *p: H(p)[0]; X, Y, Z = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1)
    # ---- the hide: one long body, bent like a drawn bow, and the hood that opens out of it
    AX = [(-.10, 0, -2.6), (-.05, 0, -1.7), (.14, 0, -.8), (.16, 0, .1), (-.05, 0, 1.0), (-.32, 0, 1.8)]; axis = lambda z: A(np.interp(z, [q[2] for q in AX], [q[0] for q in AX]), 0, z)
    body = [loft(AX, [(.80, .82), (.84, .88), (.92, 1.0), (.90, 1.04), (.78, .95), (.60, .74)], 24, up=X)]
    neck = [loft([(-.25, 0, 1.4), (-.36, 0, 2.0), (-.12, 0, 2.62), (.62, 0, 3.0)], [(.64, .80), (.56, .70), (.52, .66), (.50, .64)], 20, up=X, on='neck')]
    RIM = lambda v: float(spline([.82, .98, 1.26, 1.84, 2.72, 3.52, 3.92, 3.45, 1.75], 97)[int(round(np.clip((v + .36) / 1.36, 0, 1) * 96))][0])      # v below 0 is the root: it leaves the flanks slowly, well down the body
    def sail(u, v, off=0): y = 2 * u - 1; return A(-.62 + .80 * abs(y) ** 1.9 + .14 * v + off, y * RIM(v), -.35 + 4.25 * v - .50 * y * y * max(0, v - .25))
    hood = shell(lambda u, v: sail(u, 1.36 * v - .36), 44, 34, .30) + pair([loft([(-.08, .55, -1.3), (-.16, .85, -.5), (-.30, 1.02, .4), (-.42, 1.05, 1.3), (-.45, .80, 2.2)], [(.40, .40), (.50, .46), (.46, .56), (.34, .60), (.20, .40)], 16, up=X)])      # and muscle under it, so there is no crease where it starts
    soft = body + neck + hood; [g.set('main') for g in soft]; [setattr(g, 'on', 'body') for g in hood]; S = Skin(F.flesh(soft, vox=.08, smooth=9, keep='geo')); F.flesh(soft, vox=.07, smooth=10, tris=8800)
    # ---- head: a broad blunt wedge, flat on top, with no helmet: its own hide is the armour. Big cracked plates over the crown, a row of square ones along both
    # lips, small eyes sunk under a straight brow that runs down to the nose, and four horns of the same hide off the back corners
    skull = [loft(H([(-.75, 0, .14), (-.20, 0, .22), (.45, 0, .20), (1.05, 0, .13), (1.52, 0, .06)]), [(.30 * K, .60 * K), (.38 * K, .98 * K), (.36 * K, .90 * K), (.30 * K, .72 * K), (.24 * K, .55 * K)], 28, on='head')]
    skull += pair([loft(H([(-.60, .55, .02), (-.15, .78, .0), (.40, .66, .0)]), [.26 * K, .32 * K, .22 * K], on='head'), loft(H([(-.25, .66, .50), (.35, .62, .50), (.95, .44, .38), (1.35, .28, .26)]), [(.10 * K, .20 * K), (.13 * K, .20 * K), (.11 * K, .16 * K), (.06 * K, .09 * K)], on='head')])
    jaw = [loft(H([(-.35, 0, -.17), (.25, 0, -.25), (.95, 0, -.24), (1.44, 0, -.18)]), [(.16 * K, .78 * K), (.18 * K, .80 * K), (.16 * K, .62 * K), (.12 * K, .44 * K)], 24, on='jaw')]
    face, chin = [Skin(F.flesh(q, vox=.06, smooth=4, keep='geo')) for q in (skull, jaw)]
    F.flesh(skull, vox=.055, smooth=4, tris=2200); F.flesh(jaw, vox=.055, smooth=4, tris=900)
    # mouth: a dark roof and floor just inside the line of it, a forked tongue
    F.add(loft(H([(-.2, 0, -.10), (.5, 0, -.13), (1.36, 0, -.10)]), [(.06, .66 * K), (.06, .64 * K), (.05, .38 * K)], 18, 10, col='dark', on='head'), loft(H([(-.2, 0, -.10), (.4, 0, -.10), (1.30, 0, -.07)]), [(.06, .62 * K), (.06, .60 * K), (.05, .34 * K)], 18, 10, col='dark', on='jaw'))
    F.add(loft(H([(.1, 0, -.03), (.7, 0, -.01), (1.15, 0, -.02)]), [(.04, .10), (.035, .09), (.03, .07)], 8, 8, col='acc', on='jaw'), pair(loft(H([(1.12, .01, -.02), (1.32, .05, -.02), (1.50, .12, .01)]), [(.03, .045), (.025, .035), (.008, .008)], 6, 6, col='acc', on='jaw')))
    # fangs: big ones, each in its own gum, folded back at rest; two short ones stand in the lower jaw
    F.add(pair([ball(hd(1.13, .34, -.10), (.19, .15, .12), None, 'acc', 'fangs', 12), horn(H([(1.13, .34, -.10), (1.10, .36, -.42), (.90, .365, -.82)]), .155, 12, 10, on='fangs'), horn(H([(1.22, .20, -.14), (1.25, .21, .02), (1.20, .21, .15)]), .075, 8, 7, on='jaw')]))
    # lips: square plates, side by side from the corner of the mouth round to the nose; the lower row sits half a plate along
    def lips(skin, on, A0, z0, z1, off):
        for i in range(len(A0) - 1):
            a0, a1 = A0[i] + .018, A0[i + 1] - .018
            def f(u, v): q = a0 + (a1 - a0) * u; return skin.out(hd(.45, 0, z0 + (z1 - z0) * v), unit(A(math.cos(q), math.sin(q), 0)), 4) + unit(A(math.cos(q), math.sin(q), 0)) * (off + .03 * math.sin(v * math.pi))
            g = crisp(shell(f, 4, 4, .10, col='main', on=on), .03, 1); F.add(g if a0 < 0 else pair(g))
    lips(face, 'head', [0, .25, .50, .82, 1.22, 1.68, 2.12], -.09, .125, .045); lips(chin, 'jaw', [-.16, .16, .42, .74, 1.12, 1.56, 2.0], -.31, -.135, .035)
    # crown: plates fitted like broken stone, a pair to each row, the seams between them left open
    top = lambda x, y: face.out(hd(x, y, .10), Z, 3)
    def stone(c, h=.05):
        c = np.array(c, float); m = c.mean(0); c = m + (c - m) * .955
        def f(u, v): q = (c[0] * (1 - u) + c[1] * u) * (1 - v) + (c[3] * (1 - u) + c[2] * u) * v; return top(*q) + Z * (h + .035 * (1 - (2 * u - 1) ** 2) * (1 - (2 * v - 1) ** 2))
        return crisp(shell(f, 5, 5, .11, col='main', on='head'), .03, 1)
    F.add(pair([g for c in ([(1.64, .01), (1.60, .30), (1.30, .29), (1.34, .01)], [(1.31, .01), (1.27, .30), (.92, .36), (1.02, .01)], [(.99, .01), (.89, .37), (.50, .42), (.42, .01)], [(.39, .01), (.47, .43), (.02, .60), (-.10, .20)], [(.39, -.01), (-.10, .18), (-.52, .24), (-.40, .01)], [(-.02, .62), (-.13, .22), (-.52, .27), (-.48, .62)]) for g in stone(c)]))
    F.add(pair(ball(top(1.50, .15) + Z * .10, (.085, .045, .04), rot(0, 20, 35), 'dark', 'head', 10)))
    # eyes: small, in a dark socket: a lit iris, a slit, one spark
    look = unit(A(.70, .71, .10)); EP = face.out(hd(.62, .30, .235), look, 4); ER = .37; E = EP - look * .235; b1 = unit(np.cross(Z, look)); b2 = np.cross(look, b1)
    def disc(R, a, b, col, lift=(0, 0), n=24): c = unit(look + b1 * lift[0] + b2 * lift[1]); u1 = unit(np.cross(Z, c)); u2 = np.cross(c, u1); return shell(lambda u, v: E + unit(c + (u1 * math.cos(u * 2 * math.pi) * a + u2 * math.sin(u * 2 * math.pi) * b) * v) * R, n, 5, .03, col=col, on='head', closed=True)
    b3 = unit(b1 * .96 + b2 * .28); sock = [ball(EP - look * .035 - b1 * .10, (.17, .50, .245), np.array([look, b3, np.cross(look, b3)]).T, 'dark', 'head', 22)]
    F.add(pair(sock + [ball(E, ER, None, 'dark', 'head', 20)] + disc(ER + .012, .92, .92, 'acc') + disc(ER + .026, .17, .84, 'dark') + disc(ER + .04, .12, .12, 'glow', (.30, .20), 10)))
    # the brow: one hard straight edge over the eye, low at the nose; and a cheek plate that comes up under it
    F.add(pair(crisp(bar([(hd(x, y, z), w, .12, .10) for x, y, z, w in ((-.10, .80, .64, .16), (.35, .78, .59, .24), (.80, .67, .485, .24), (1.26, .45, .30, .12))], unit(A(.45, .85, -.22)), .5, col='main', on='head'), .03, 2)))
    # horns: cones of the same hide, ringed with old creases; the outer pair long and wide, the inner pair short
    def spur(P, r, n=17): t = np.linspace(0, 1, n); return loft(spline(H(P), n), [max(.015, r * (1 - q ** 1.25) * (.90 if i % 4 == 3 else 1)) for i, q in enumerate(t)], 10, 26, cap=.3, col='main', on='head')
    F.add(pair([spur([(-.22, .60, .30), (-.34, .92, .72), (-.56, 1.22, 1.16), (-.92, 1.42, 1.66)], .33), spur([(-.30, .27, .42), (-.44, .36, .82), (-.72, .46, 1.26)], .23)]))

    # ---- hood. Behind: ribs from the spine to the rim, and a keel of plates down the middle. In front: a dark lining, a drum each side
    edge = [sail(1, v) for v in np.linspace(-.02, .98, 28)]; F.add(pair(loft(edge, list(np.interp(np.arange(28), [0, 9, 26, 27], [.02, .085, .085, .05])), 8, 44, cap=.4, col='acc')))
    F.add(loft([sail(u, 1) + A(0, 0, .02) for u in np.linspace(0, 1, 15)], [.085] * 15, 8, 30, cap=.4, col='acc'))
    # spines along the top of it, longest next to the head
    F.add(pair([horn([sail(u, 1) - A(0, 0, .05), sail(u, 1) + A(-.06, 0, h * .5), sail(u, 1) + A(-.22, (u - .5) * .8, h)], .16, 8, 8, col='main', on='body') for u, h in ((.64, .70), (.725, .80), (.805, .78), (.88, .66), (.95, .48))]))
    # the inside: dark, with a great false eye on each side, and pale webbing under it
    lin = lambda u, v: sail(.5 + (.13 + .335 * u), .34 + .60 * v, .175); F.add(pair(shell(lin, 13, 16, .05, .035, 'acc', 'dark')))
    def eye_(a, b, col, off, dy=0, dv=0, pt=0): return shell(lambda q, k: (lambda t: sail(.795 + dy + k * a * math.cos(t), .665 + dv + k * b * (math.sin(t) + pt * .28 * math.sin(t) ** 3 * (1 if math.sin(t) < 0 else .4)) + k * pt * .06 * math.cos(t), off))(q * 2 * math.pi), 28, 6, .05, col=col, on='body', closed=True)
    F.add(pair(eye_(.105, .175, 'main', .22, pt=1) + eye_(.082, .135, 'acc', .27, pt=1) + eye_(.046, .080, 'dark', .32) + eye_(.022, .040, 'glow', .36)))
    # a clasp on each wing: two swept points and a stone
    c0 = lambda y, v, o=0: sail(y, v, o); cl = [((.945, .42), (1.00, .50), (1.075, .74)), ((.945, .42), (1.01, .45), (1.09, .56)), ((.93, .44), (.965, .37), (1.02, .30))]
    F.add(pair([loft([c0(*q, .10) for q in P], [(.10, .30), (.09, .26), (.015, .02)], 10, 12, up=X, sec='lens', cap=.2, col='acc') for P in cl] + [loft([c0(.955, .46, .20), c0(1.005, .54, .20), c0(1.05, .66, .16)], [(.05, .10), (.07, .15), (.01, .02)], 10, 10, up=X, sec='lens', cap=.2, col='main')]))
    # ---- trunk: belly plates, each over the next
    def girdle(m, a0, a1, z0, z1, l0, l1, bow=0, nu=13, col='acc', **k):
        def f(u, v): a = m + a0 + (a1 - a0) * u; z = z0 + (z1 - z0) * v - bow * (1 - (2 * u - 1) ** 2) * v; d = A(math.cos(a), math.sin(a), 0); return S.out(axis(z), d, 1.6) + d * (l0 + (l1 - l0) * v)
        return shell(f, nu, 4, .11, col=col, **k)
    for i in range(9): z = 1.72 - .46 * i; w = .56 + .22 * min(1, i / 4); F.add(crisp(girdle(0, -w, w, z, z - .56, .03, .13, .06), .025, 1))
    gold = lambda gs: [(F.add(g), F.out[-1]['u'].__setitem__(slice(None), .30)) for g in gs]
    hoop = lambda z, tilt, r: (lambda P: loft(P, [.095] * len(P), 8, 60, cap=.2, col='steel'))([axis(z) + A((.70 + r) * math.cos(a), (.90 + r) * math.sin(a), -tilt * math.cos(a)) for a in np.linspace(-2.25, 2.25, 31)])      # the hood closes them behind
    # four rings, the last one loose with the seal on it, and a carved band further down
    F.add([hoop(1.42 - .175 * i, .16, .26 + .02 * i) for i in range(4)], hoop(.62, .40, .40)); sc = A(1.36, 0, -.24)
    F.add(lathe([(.02, .12), (.28, .10), (.34, .05), (.44, .09), (.50, .02), (.44, -.06), (.02, -.08)], sc, (1, 0, .05), 24, col='steel', on='seal'), lathe([(.02, .15), (.12, .14), (.16, .09)], sc, (1, 0, .05), 14, col='glow', on='seal'), ring([sc + A(0, .10 * math.cos(a), .46 + .12 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 13)[:-1]], .045, 'steel', 'seal', 6))
    zz = lambda a: .16 * abs(((a / (2 * math.pi) * 10) % 1) * 2 - 1)
    def cuff(u, v): a = u * 2 * math.pi; d = A(math.cos(a), math.sin(a), 0); z = -.92 - .10 * math.cos(a) + (.30 + zz(a)) * (1 - 2 * v); return S.out(axis(z), d, 1.8) + d * .17
    F.add(shell(cuff, 60, 5, .12, col='acc', closed=True)); F.add([ring([cuff(u, v) + unit(cuff(u, v) * A(1, 1, 0)) * .03 for u in np.linspace(0, 1, 61)[:-1]], .06, 'main', 'body', 6) for v in (0, 1)])
    # ---- the coils: thick, plain and wet, pale underneath, down to a tail like a whip
    L, n = F.rig['chain']['len'], F.rig['chain']['n']; R = lambda q: float(np.interp(q, [-.9, 1, 6, 14, 24, 33, 39, 43], [.84, .86, .98, 1.04, .98, .74, .44, .10])); jt = lambda z: f"chain{int(round(np.clip(z / L, 0, 1) * (n - 1)))}"; Q = np.linspace(-.9, 43, 22)
    F.flesh([loft(F.tail([(0, 0, q) for q in Q]), [(R(q) * .92, R(q)) for q in Q], 20, 110, up=(-1, 0, 0), on='tail')], vox=.10, smooth=2, tris=7600)
    wrap = lambda q, a, o: one(F.tail, math.cos(a) * (R(q) * .92 + o), math.sin(a) * (R(q) + o), q); q0 = .3
    while q0 < 40.5: h = .62 * (.45 + .55 * R(q0)); F.add(shell(lambda u, v: wrap(q0 + (v - .5) * h * 1.12, math.pi + (2 * u - 1) * .88, .012 + .045 * v), 7, 3, .06, col='acc', on=jt(q0))); q0 += h
    F.add([loft(F.tail([(R(40) * .2, s * .2, 39.6), (R(40) + .15, s * .55, 40.6), (R(40) + .25, s * .9, 42.0)]), [(.06, .22), (.05, .26), (.01, .02)], 8, 10, sec='lens', cap=.2, col='acc', on='tail') for s in (-1, 1)])
    return F
