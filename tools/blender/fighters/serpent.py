"""Backwash: a king cobra reared to strike, dressed for a drowned court. No arms: the neck is the punch and the tail is the blade.
From life: the hood is the neck's own ribs swung outward, cupped forward, widest a third of the way down; the head is a flat wedge, broadest at the venom glands
behind the eyes, with a hard ridge over each eye that makes the stare; the pupil is a slit; one row of broad plates runs from the throat to the tail; the two
fangs lie folded back along the roof of the mouth and swing down as it opens.
The hide (`main`) is one skin. All else is a piece of its own: belly plates that lap, a gorget, ribs on the back of the hood and a drum on each side of its face, a
helmet that stops at the brow, plates bolted along the back of the coil, and a blade on the end of it."""
from kit import *
from bull import Skin
from parts import *

def build():
    F = Fighter('serpent', dict(u=2.6, f=2.7, sh=[-.15, 2.1, 1.9], rest=[1.5, 3.3, -2.5], head=[.45, 2.8], r0=.55, r1=.44, r2=.5, tor=dict(w=1.1, d=1.0, h=2.8), lift=.6, armless=[[29, 27, .42, .50], [25, 23, .56, .62]],
        chain=dict(kind='coil', at=[-.1, 0, -1.7], dir=[0, 0, -1], up=[-1, 0, 0], len=25, n=36),
        hang=[dict(name='jaw', on='head', at=[.30, 0, 2.62], jaw=.75), dict(name='fangs', on='head', at=[2.02, 0, 2.62], jaw=-.75)],
        gear=dict(head=dict(t=[-.5, 1.0, .35], b=[.75, .95], c=1.35, r=1.0), sh=.70)))
    K = 1.38; H = lambda P: F.hd + np.atleast_2d(np.asarray(P, float)) * K; hd = lambda *p: H(p)[0]; X, Y, Z = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1)
    # ---- the hide: one long body, bent like a drawn bow, and the hood that opens out of it
    AX = [(-.10, 0, -2.6), (-.05, 0, -1.7), (.14, 0, -.8), (.16, 0, .1), (-.05, 0, 1.0), (-.32, 0, 1.8)]; axis = lambda z: A(np.interp(z, [q[2] for q in AX], [q[0] for q in AX]), 0, z)
    body = [loft(AX, [(.80, .82), (.84, .88), (.92, 1.0), (.90, 1.04), (.78, .95), (.60, .74)], 24, up=X)]
    neck = [loft([(-.25, 0, 1.4), (-.36, 0, 2.0), (-.18, 0, 2.6), (.30, 0, 2.86)], [(.64, .80), (.56, .70), (.52, .66), (.50, .64)], 20, up=X, on='neck')]
    RIM = lambda v: float(spline([.80, .94, 1.16, 1.60, 2.28, 2.86, 3.14, 2.72, 1.25], 97)[int(round(np.clip((v + .36) / 1.36, 0, 1) * 96))][0])      # v below 0 is the root: it leaves the flanks slowly, well down the body
    def sail(u, v, off=0): y = 2 * u - 1; return A(-.62 + .62 * abs(y) ** 1.9 + .14 * v + off, y * RIM(v), -.15 + 3.75 * v - .42 * y * y * max(0, v - .25))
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
    look = unit(A(.70, .71, .10)); EP = face.out(hd(.62, .30, .235), look, 4); ER = .30; E = EP - look * .185; b1 = unit(np.cross(Z, look)); b2 = np.cross(look, b1)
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
    for v in (.22, .37, .52, .67, .82): F.add(pair(forged([loft([sail(u, v + .10 * (u - .5), -.17) for u in (.54, .68, .82, .97)], [(.07, .15), (.06, .12), (.05, .09), (.04, .05)], 8, 14, up=X, col='dark')]) + [rivet(sail(.955, v + .045, -.19), -X, .065)]))
    for i in range(5): v = .16 + .155 * i; F.add(forged([crisp(bar([(sail(.5, v + d, -.20 - o), w, .10, .06) for d, w, o in ((.155, .13, .02), (.08, .27, .07), (-.015, .20, .13))], -Y, .5, col='dark'), .022, 1)])); F.add(rivet(sail(.5, v + .06, -.38), -X, .06))
    lin = lambda u, v: sail(.5 + (.17 + .27 * u), .30 + .56 * v, .175); F.add(pair(shell(lin, 9, 12, .05, .04, 'acc', 'dark')))
    dp = sail(.80, .64, .20); dn = unit(np.cross(sail(.84, .64) - sail(.76, .64), sail(.80, .70) - sail(.80, .58))); F.add(pair([crisp(lathe([(.34, -.08), (.45, -.04), (.45, .06), (.36, .11), (.30, .05)], dp, dn, 14, col='acc'), .018, 1), ball(dp + dn * .02, (.13, .31, .31), np.array([dn, unit(np.cross(Z, dn)), np.cross(dn, unit(np.cross(Z, dn)))]).T, 'dark', n=16), ball(dp + dn * .10, (.08, .10, .19), np.array([dn, unit(np.cross(Z, dn)), np.cross(dn, unit(np.cross(Z, dn)))]).T, 'glow', n=12)]))

    # ---- trunk: belly plates, each over the next; a gorget hung over them; laps of plate down the back
    def girdle(m, a0, a1, z0, z1, l0, l1, bow=0, nu=13, col='acc', **k):
        def f(u, v): a = m + a0 + (a1 - a0) * u; z = z0 + (z1 - z0) * v - bow * (1 - (2 * u - 1) ** 2) * v; d = A(math.cos(a), math.sin(a), 0); return S.out(axis(z), d, 1.6) + d * (l0 + (l1 - l0) * v)
        return shell(f, nu, 4, .11, col=col, **k)
    for i in range(9): z = 1.62 - .46 * i; w = .52 + .16 * min(1, i / 3); F.add(crisp(girdle(0, -w, w, z, z - .56, .04, .16, .06), .025, 1))
    F.add(forged(girdle(0, -.86, .86, .74, .02, .15, .25, .22, 15, 'dark', rim=.045, rimcol='acc')))
    kn = S.out(axis(.30), X, 3) + X * .27; F.add(crisp(lathe([(.27, -.08), (.33, 0), (.25, .10), (.12, .13)], kn, X, 8, col='acc'), .02, 1), ball(kn + X * .13, (.08, .14, .14), None, 'glow', n=12)); F.add(pair([rivet(S.out(axis(.42), A(math.cos(q), math.sin(q), 0), 3) + A(math.cos(q), math.sin(q), 0) * .27, A(math.cos(q), math.sin(q), 0), .06) for q in (.45, .72)]))
    F.add(pair(S.strap([S.out(axis(.12), A(math.cos(q), math.sin(q), 0), 1.6) for q in (.80, 1.3, 1.9, 2.5, 3.1)], .24, off=.05, th=.08, n=15)))
    for i in range(4): z = -.05 - .58 * i; F.add(forged(girdle(math.pi, -.95, .95, z, z - .70, .05, .20, .10, 13, 'dark', rim=.04, rimcol='acc')))

    # ---- the coil: a plate over the back at every other joint, stiff, bolted; scales and a pale belly show between; then the blade
    L, n = F.rig['chain']['len'], F.rig['chain']['n']; R = lambda q: float(np.interp(q, [-.9, 1, 6, 12, 18, 22, 25], [.82, .82, .82, .72, .52, .34, .20])); jt = lambda z: f"chain{int(round(np.clip(z / L, 0, 1) * (n - 1)))}"; T = way(F.tail); tx, ty, tz = T(1, 0, 0), T(0, 1, 0), T(0, 0, 1); Q = np.array([-.9, .5, 3, 6, 9, 12, 15, 18, 21, 23, 25])
    F.flesh([loft(F.tail([(0, 0, q) for q in Q]), [(R(q) * .96, R(q)) for q in Q], 20, 70, up=(-1, 0, 0), on='tail')], vox=.08, smooth=2, tris=5200)
    step_ = L / (n - 1); wrap = lambda q, a, o: one(F.tail, math.cos(a) * (R(q) * .96 + o), math.sin(a) * (R(q) + o), q)
    for i in range(2, 32, 2):
        q0 = i * step_; w = 1.12; r = R(q0)
        F.add(forged(shell(lambda u, v: wrap(q0 + (v - .5) * 1.12 + .10 * (1 - abs(2 * u - 1)) * v, (2 * u - 1) * w, .03 + .12 * r * v + .04 * (1 - abs(2 * u - 1))), 9, 4, .09, .035, 'acc', 'dark', jt(q0))))
        F.add([rivet(wrap(q0 + .1, s * .80, .12), tx * math.cos(.8) + ty * math.sin(.8) * s, .05, on=jt(q0)) for s in (1, -1)])
    for i in range(1, 60):
        q0 = .2 + i * .39; r = R(q0)
        if q0 < 22.5: F.add(shell(lambda u, v: wrap(q0 + (v - .5) * .44, math.pi + (2 * u - 1) * .78, .015 + .045 * v), 7, 3, .06, col='acc', on=jt(q0)))
    j = jt(24.6); o = one(F.tail, 0, 0, 23.3); F.add(forged([sleeve(o, tz, [(.36, -.55), (.42, -.40), (.40, .30), (.46, .48)], jt(23.3), 10, x=tx)]) + [band(o, tz, .46, .44, jt(23.3), .06, .05, 20), band(o, tz, -.42, .40, jt(23.3), .05, .04, 20)])
    B = [(0, .5, .20, .12), (.02, .95, .34, .13), (.0, 1.5, .27, .11), (-.10, 2.3, .16, .08), (-.30, 3.0, .01, .01)]; F.add(crisp(bar([(one(F.tail, x, 0, 23.3 + h), d, w, w) for x, h, w, d in B], ty, .92, .92, 'steel', jt(23.8)), .014))
    F.add(bar([(one(F.tail, x, 0, 23.3 + h), d * 1.12, w * .22, w * .22) for x, h, w, d in B[1:4]], ty, .5, .5, 'glow', jt(23.8)))
    return F
