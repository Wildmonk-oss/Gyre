"""Lord Vorhelm: an old war boar who never lost and never washed. He slouches; the height is all in the hump.
From life: a wild boar is highest at the withers and falls away behind; the head is a third of him, one long wedge to a flat disc of a nose; the tusks turn up out of the
lower jaw and a shorter pair out of the upper one hones them; bristles stand in a crest from the brow to the small of the back; the hooves are cloven and the hind legs go
back at the hock. One eye is shut for good. He has half a crown, one slab of iron with somebody else's medal nailed to it, a cleaver, and the chain it used to hang from."""
from kit import *
from hands import *
from bull import Skin, lock

def build():
    F = Fighter('warlord', dict(feet=1.05, aside=7.6, wide=1.15, stoop=.62, whirl=.6, panel=1.12, swing=[1.62, 1.2, -.35, 2.1], u=2.75, f=2.75, sh=[.25, 2.05, 1.35], rest=[2.0, 4.0, -3.4], head=[2.55, 1.05], r0=.92, r1=.74, r2=.70, tor=dict(w=2.0, d=1.6, h=3), sword=[0, 0, 0],
        hang=[dict(name='jaw', on='head', at=[2.7, 0, .30], jaw=.36), dict(name='legL', on='chest', at=[-.05, .8, -2.0], x=.03, y=.05, drag=.3, rate=2.0), dict(name='whip', on='chest', at=[-.9, 0, -1.5], z=.20, y=.08, drag=.7, rate=1.7), dict(name='crest', on='chest', at=[-.6, 0, 2.6], y=.03, z=.02, drag=-.20, rate=1.6), dict(name='links', on='handL', at=[0, 0, 0], x=.10, y=.12, drag=.5, rate=1.8)],
        gear=dict(head=dict(t=[-.1, 1.0, .1], b=[.95, .75], c=1.35, r=1), sh=1.5)))
    X, Y, Z = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1); hd = lambda *P: (F.headf(P) - F.hd) * 1.08 + F.hd; h1 = lambda *p: hd(p)[0]; up, fo = F.up, F.fo; one = lambda f, *p: f([p])[0]; rng = np.random.default_rng(11); more = lambda P, n=3, j=.22: [tuple(np.asarray(p) + rng.normal(0, j, 3) * (i > 0)) for p in P for i in range(n)]
    M3 = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float); roll = lambda P: F.hand(np.atleast_2d(np.asarray(P, float)) @ M3); gk = 1.32; at = roll((.90 * gk, 0, -.24 * gk))[0] * A(1, -1, 1); F.rig['sword'] = [float(q) for q in at]
    # ---- the beast: hump, pot belly, no neck to speak of
    body = [loft([(-.45, 0, 3.0), (-.40, 0, 1.9), (.12, 0, .6), (.38, 0, -.55), (.18, 0, -1.45), (-.05, 0, -2.25)], [(1.05, 1.10), (1.55, 1.70), (1.42, 1.62), (1.38, 1.46), (1.15, 1.26), (.78, .98)], 24, up=X), ball((-.62, 0, 2.75), (1.40, 1.25, 1.35))]
    body += pair([loft([(-.55, .45, 3.0), (-.35, 1.2, 2.4), (.12, 1.8, 1.75)], [.90, .82, .62]), loft([(1.05, .35, .85), (1.0, 1.0, .85), (.65, 1.65, 1.15)], [(.62, .55), (.66, .58), (.56, .52)]), loft([(-.65, 1.2, 1.4), (-.65, 1.25, .5), (-.45, .95, -.6)], [(.70, .60), (.62, .50), (.40, .36)])])
    neck = [loft([(-.6, 0, 2.6), (.4, 0, 2.35), (1.3, 0, 1.75), (2.1, 0, 1.35), (2.7, 0, 1.15)], [(1.18, 1.18), (1.26, 1.28), (1.12, 1.12), (.92, .94), (.74, .78)], 24, on='neck')]
    skull = [loft(hd((-.45, 0, .22), (.10, 0, .34), (.70, 0, .06), (1.35, 0, -.34), (1.95, 0, -.66), (2.22, 0, -.80)), [(.58, .72), (.72, .82), (.60, .64), (.44, .46), (.36, .40), (.34, .42)], 24, cap=.3, on='head')]
    skull += pair([loft(hd((-.05, .58, -.10), (.45, .58, -.45), (1.0, .42, -.72)), [(.44, .32), (.46, .32), (.26, .22)], 16, on='head'), loft(hd((.18, .30, .72), (.62, .46, .46), (1.02, .38, .10)), [(.16, .22), (.20, .24), (.12, .14)], 12, on='head'), loft(hd((1.45, .42, -.62), (1.85, .40, -.80), (2.12, .28, -.90)), [.16, .18, .12], 12, on='head')])
    arm = pair([loft([F.sh + A(-.1, -.45, .2), F.sh, one(up, 0, 0, .8), one(up, 0, 0, 1.8), F.el], [.92, .98, .82, .66, .62], on='armL'), loft(up([(-.30, 0, .6), (-.36, 0, 1.4), (-.2, 0, 2.2)]), [.44, .52, .34], on='armL'), loft([F.el, *fo([(0, 0, .7), (0, 0, 1.6), (0, 0, 2.3), (0, 0, 2.6)])], [.64, .84, .72, .50, .42], on='armL')])
    soft = body + neck + arm; S = Skin(F.flesh(soft + skull, vox=.085, smooth=5, keep='geo'))
    bare = lambda P, N: [('dark', step(.75, .35, np.linalg.norm((P - A(1.62, 0, -.35)) / A(1.0, 1.05, 1.25), axis=1)) * .45)]
    F.flesh(soft, vox=.08, smooth=6, tris=5600, soft=.2, wblur=2, paint=bare, marks=[both(crease(S.drape([(1.4, 0, .75), (1.45, .7, .45), (1.0, 1.4, .60)], 0, 9)[0], .14, .11)), both(crease(S.drape([(1.75, 0, .05), (1.65, .8, .0), (1.1, 1.35, .10)], 0, 9)[0], .10, .08))])
    wr = [both(crease(hd((1.05 + i * .22, .02, .36 - i * .13), (1.10 + i * .22, .24, .24 - i * .13), (1.02 + i * .22, .42, .02 - i * .12)), .05, .07)) for i in range(4)]
    F.flesh(skull, vox=.05, smooth=3, tris=3400, marks=wr, long=.5, paint=lambda P, N: [('dark', .95 * step(.55, .85, (P - F.hd)[:, 0] / 1.08 - .25 * np.abs((P - F.hd)[:, 1])))])      # a worn grey face, so it reads against the coat
    # ---- the nose: a flat disc set on the end of the wedge, two holes in it, and the jaw under
    nd = unit(A(.93, 0, -.36)); nc = h1(2.40, 0, -.90); nu_ = np.cross(nd, Y); nz = nu_ if nu_[2] > 0 else -nu_
    F.add(lathe([(.02, .10), (.34, .10), (.44, .06), (.47, -.03), (.42, -.20), (.34, -.34)], nc, nd, 24, squash=(.86, 1.06), col='dark', on='head'), pair(ball(nc + nd * .09 + Y * .17 + nz * .02, (.05, .11, .15), np.array([nd, unit(Y + nz * .35), unit(nz - Y * .35)]).T, 'main', 'head', 12)))
    F.flesh([loft(hd((.25, 0, -.78), (.85, 0, -.98), (1.45, 0, -1.06), (1.98, 0, -1.10)), [(.28, .56), (.26, .48), (.20, .38), (.14, .26)], 20, on='jaw')], vox=.05, smooth=3, tris=900)
    bone = lambda *P, r, on: horn(hd(*P), r, 12, 14, on=on)
    n0 = len(F.out); F.add(pair([bone((1.42, .36, -.98), (1.62, .80, -1.04), (1.86, 1.14, -.62), (1.86, 1.16, .02), (1.62, 1.02, .46), r=.24, on='jaw'), bone((1.70, .40, -.80), (1.86, .66, -.76), (1.92, .72, -.42), r=.14, on='head')] + [horn(hd((x, .26, -1.02), (x + .04, .28, -.86), (x, .27, -.72)), .06, 6, 4, on='jaw') for x in (1.72, 1.86)]))
    for o in F.out[n0:]: o['u'][:] = np.maximum(o['u'], .9)
    # ---- one good eye, one shut, and the scars that go with it
    e = h1(.70, .56, .22); en = unit(A(.66, .74, .12)); et = unit(A(.74, -.50, -.44) - en * (A(.74, -.50, -.44) @ en)); eb = np.cross(en, et); eb = eb if eb[2] > 0 else -eb; EM = np.array([et, eb, en]).T
    F.add(ball(e, (.25, .15, .14), EM, 'dark', 'head', 14), ball(e + en * .05, (.17, .105, .12), EM, 'glow', 'head', 14))
    mir = A(1, -1, 1); F.add(ball(e * mir, (.26, .15, .13), np.array([et * mir, eb * mir, en * mir]).T, 'main', 'head', 14), loft([(e - et * .24 - eb * .02 + en * .12) * mir, (e - eb * .07 + en * .16) * mir, (e + et * .24 - eb * .05 + en * .10) * mir], [(.03, .02), (.04, .028), (.02, .02)], 6, 8, col='dark', on='head'))
    F.add(pair(loft([e - et * .40 + eb * .22 - en * .06, e - et * .05 + eb * .25 + en * .10, e + et * .32 + eb * .10 + en * .06], [(.10, .16), (.13, .20), (.06, .08)], 12, 10, up=eb, sec='lens', col='main', on='head')))
    for a, l in ((.15, .50), (-.18, .42), (.45, .34)): c = (e + et * a) * mir; d = unit((eb + et * .35) * mir); m = en * mir; F.add(loft([c - d * l + m * .02, c - d * l * .3 + m * .13, c + d * l * .4 + m * .13, c + d * l + m * .02], [(.03, .012), (.035, .035), (.035, .03), (.02, .008)], 6, 8, up=m, sec='lens', cap=0, col='acc', on='head'))
    # ears: tall, pointed, a bite out of the left one
    for s in (1, -1):
        def ear(u, v): q = 2 * u - 1; w = .50 * math.sin(min(1, .30 + v * .85) * math.pi) ** .7 * (1 - v ** 3) + .02; w *= 1 - (.55 if s > 0 and q > 0 and .45 < v < .62 else 0); c = spline(hd((-.10, .62, .55), (-.16, 1.15, 1.0), (-.20, 1.62, 1.45), (-.42, 2.0, 2.0)), 21)[int(round(v * 20))]; return c + unit(A(.72, -.55, .1)) * q * w + unit(A(-.5, .55, .1)) * (1 - q * q) * w * .55
        g = shell(ear, 9, 12, .09, 0, 'main', 'main', 'head'); F.add(g if s > 0 else [q.flip() for q in g])
    # ---- half a crown: a band of iron across the brow, three points, the middle one tall
    def cr(u, v): a = math.radians((u - .5) * 205); r = A(.80 * math.cos(a) - .02, .80 * math.sin(a), 0); lean = .06 * v; return h1(.10 + r[0] * (1 + lean), r[1] * (1 + lean), .74 - .40 * max(0, math.cos(a)) + .26 * (v - .5) + .10)
    F.add(crisp(shell(cr, 25, 3, .11, .045, 'dark', 'dark', 'head'), .02, 1))
    for u, h, w in ((.5, .92, .26), (.30, .52, .20), (.70, .52, .20), (.12, .38, .16), (.88, .38, .16)):
        b = cr(u, 1); o = unit((b - h1(.10, 0, .9)) * A(1, 1, 0)); s_ = np.cross(Z, o); F.add(crisp(bar([(b - Z * .16 + o * .02, w * .8, .06, .05), (b + Z * h * .30 + o * .06, w, .07, .05), (b + Z * h * .55 + o * .08, w * .45, .05, .04), (b + Z * h + o * .10, .02, .02, .02)], s_, .4, col='dark', on='head'), .015, 1)); F.add(rivet(cr(u, .5) + o * .06, o, .06, 'steel', 'head'))
    # ---- bristles. The crest stands; everywhere else it hangs
    def tuft(p, d0, d1, L, w, on, th=.12, n=6): C = [np.asarray(p, float)]; [C.append(C[-1] + unit(unit(d0) * (1 - j / 5) + unit(d1) * (j / 5)) * L / 6) for j in range(6)]; return lock(np.array(C), [unit(np.cross(np.cross(d0, d1) if np.linalg.norm(np.cross(d0, d1)) > .05 else Y, d0))], w, th, 'dark' if rng.random() < .42 else 'main', on, n, (.7, 1, .75, .42, .03))      # grizzled: every other bristle has gone grey
    spine = spline([(2.35, 0, 2.05), (1.5, 0, 2.75), (.6, 0, 3.45), (-.5, 0, 4.05), (-1.5, 0, 3.6), (-2.0, 0, 2.5), (-1.95, 0, 1.2), (-1.6, 0, 0)], 17)
    for k in range(16, -1, -1):
        T = unit(spine[min(16, k + 1)] - spine[max(0, k - 1)]); m = (4, 5)[k % 2]
        for i in range(m):
            f = (i / (m - 1) * 2 - 1) + rng.uniform(-.1, .1); q, N = S.near(S.out(spine[k] - unit(spine[k] - A(0, 0, 1.2)) * 1.9, unit(spine[k] - A(0, 0, 1.2)) + A(0, f * .75, 0), 4)); L = (1.85 - .55 * abs(f)) * rng.uniform(.75, 1.25) * np.interp(k, [0, 3, 8, 12, 16], [.7, 1, 1.15, .95, .6]); on = 'neck' if k < 4 else 'crest'
            F.add(tuft(q - N * .10, N + T * .25 + A(0, f * .2, 0), T * 1.1 + N * .55 + A(0, f * .35, 0), L, .36 * rng.uniform(.85, 1.2), on))
    def coat(P, d, L, w, on, both_=True, frame=None):
        for p in P:
            q, N = S.near(p); g = tuft(q - N * .10, N * .42 + unit(d), unit(d) * 1.0 + N * .04 + A(rng.uniform(-.2, .2), rng.uniform(-.2, .2), 0), L * 1.35 * rng.uniform(.8, 1.2), w * 1.55, on, .15); F.add(pair(g) if both_ else g)
    coat(more([(.9 + .35 * i, 1.05 - .14 * i, 1.0 + .02 * i) for i in range(4)] + [(.4, 1.25, .9)], 2), (-.3, .1, -1), .95, .26, 'neck')                              # the ruff under his jaw
    coat([(2.05, .62, .30), (1.7, .85, .55), (1.45, .95, .95)], (-.8, .3, -.8), .8, .24, 'neck'); coat(more([one(up, -.7, .15 * q, z) for z, q in ((.4, 1), (.95, -1), (1.5, 1), (2.05, -1), (2.5, 1))], 2, .3), one(up, -.35, 0, 1) - F.sh, .85, .24, 'upL'); coat(more([one(up, .1 * q, .75, z) for z, q in ((.7, 1), (1.3, -1), (1.9, 1))], 3, .3), one(up, 0, .25, 1) - F.sh, .70, .22, 'upL')
    coat(more([one(fo, x, y, z) for x, y, z in ((-.7, .1, .1), (-.75, -.2, .6), (-.7, .2, 1.1), (-.1, .8, .5), (.0, .8, 1.1), (.55, .5, .9), (-.5, .5, 1.6))], 2), one(fo, -.25, .1, 1) - F.el, .85, .23, 'foL')
    coat(more([(-.6, 1.2, -.6), (-.2, 1.35, -1.1), (.5, 1.2, -1.3), (-1.0, .7, -1.0), (-.9, .9, .1), (.2, 1.4, -.4)], 2), (-.25, .1, -1), .9, .26, 'body')
    # ---- hind legs: a heavy ham, the hock thrown back, wrapped cannons, cloven hooves
    hip, kn, hk, ft, ho = A(-.05, .78, -1.95), A(.80, 1.20, -2.85), A(-.25, 1.32, -3.95), A(.18, 1.38, -4.90), A(.34, 1.40, -5.12)
    leg = [loft([hip, (hip + kn) / 2 + A(-.05, .05, 0), kn], [(.74, .70), (.78, .72), .50], on='legL'), loft([hip + A(-.40, .05, -.1), A(-.20, 1.05, -2.8), (kn + hk) / 2], [.52, .50, .34], on='legL'), loft([kn, (kn + hk) / 2 + A(-.08, 0, 0), hk], [.48, .42, .27], on='legL'), loft([hk, (hk + ft) / 2, ft], [.27, .23, .27], on='legL')]
    for g in (leg, [q.flip() for q in leg]): F.flesh(g, vox=.06, smooth=4, tris=1400)
    S2 = Skin(F.flesh(leg, vox=.08, smooth=3, keep='geo'))
    for p, d, L in [((-.7, 1.2, -2.3), (-.4, .1, -1), .9), ((-.3, 1.7, -2.4), (-.1, .2, -1), .9), ((.5, 1.7, -2.5), (.1, .2, -1), .8), ((.2, 1.75, -3.0), (-.5, .1, -1), .8), ((-.6, 1.3, -3.0), (-.5, .1, -1), .85), ((-.55, 1.35, -3.7), (-.5, .1, -1), .6), ((.95, 1.3, -2.9), (-.2, .1, -1), .6)]: q, N = S2.near(p); F.add(pair(tuft(q - N * .10, N * .42 + unit(d), unit(d), L * 1.4, .38, 'legL', .15)))
    ld = unit(ft - hk); F.add(pair([lathe([(.24, -.15), (.33, -.12), (.35, 0), (.32, .12), (.24, .15)], hk + ld * z, ld + A(.10 * (-1) ** i, .1, 0), 16, col='dark', on='legL') for i, z in enumerate((.38, .60, .80))]))
    F.add(pair([loft([ft + A(-.02, s * .11, -.02), ho + A(.05, s * .15, -.05), ho + A(.22, s * .17, -.38)], [(.24, .15), (.33, .19), (.46, .24)], 14, 8, up=X, cap=.12, col='dark', on='legL') for s in (1, -1)]))
    # ---- the slab: iron on one shoulder only, lapped three deep, chipped along its edges
    chip = lambda u, k: .10 * max(0, math.sin(u * 23 + k * 2.1)) ** 6 + .16 * max(0, math.sin(u * 9 + k * 4.3)) ** 14
    def lame(R, e0, e1, wide, on, k):
        def f(u, v): q = (u - .5) * 2; p = math.radians(wide * q); e_ = math.radians(e0 + (e1 - e0) * v * (1 - chip(u, k) * (v > .8))); return F.sh + A(-.05, 0, .0) + A(math.sin(p), math.cos(p) * math.sin(e_), math.cos(p) * math.cos(e_)) * (R + .05 * (1 - abs(q)))
        return crisp(shell(f, 21, 8, .15, .05, 'dark', 'dark', on), .025, 1)
    F.add(lame(1.22, 72, 118, 60, 'halfL:.45+upL:.55', 3), lame(1.38, 50, 98, 66, 'halfL:1', 2), lame(1.54, -34, 76, 74, 'chest:.45+halfL:.55', 1))
    bl = lambda p, e_, R: (lambda d: (F.sh + A(-.05, 0, 0) + d * R, d))(A(math.sin(math.radians(p)), math.cos(math.radians(p)) * math.sin(math.radians(e_)), math.cos(math.radians(p)) * math.cos(math.radians(e_))))
    for p, e_, R, j in [(q, -24, 1.62, 'chest:.45+halfL:.55') for q in (-60, -30, 0, 30, 60)] + [(-62, 20, 1.62, 'chest:.45+halfL:.55'), (62, 20, 1.62, 'chest:.45+halfL:.55'), (-52, 82, 1.45, 'halfL:1'), (52, 82, 1.45, 'halfL:1'), (-46, 104, 1.29, 'halfL:.45+upL:.55'), (46, 104, 1.29, 'halfL:.45+upL:.55')]: q, d = bl(p, e_, R); F.add(rivet(q, d, .085, 'steel', j))
    # the medal he took, split across, held on with nails
    mc, md = bl(8, 34, 1.60); a1 = unit(np.cross(Z, md)); a2 = np.cross(md, a1); j = 'chest:.45+halfL:.55'
    F.add(lathe([(.02, .10), (.46, .10), (.52, .16), (.62, .16), (.66, .08), (.64, -.06)], mc, md, 26, col='steel', on=j)); ck = [(-.60, .30), (-.28, .12), (-.10, .22), (.06, -.06), (.30, -.02), (.58, -.34)]
    F.add(loft([mc + md * (.12 if abs(x) < .45 else .17) + a1 * x + a2 * y for x, y in ck], [(.03, .02), (.04, .05), (.04, .045), (.04, .055), (.04, .04), (.03, .015)], 6, 16, up=md, sec='lens', cap=0, col='acc', on=j), loft([mc + md * .12 + a1 * x + a2 * y for x, y in ((.06, -.06), (.0, -.30), (.08, -.54))], [(.04, .045), (.04, .03), (.02, .01)], 6, 8, up=md, sec='lens', cap=0, col='acc', on=j))
    for t in np.linspace(.3, 2 * math.pi + .3, 7)[:-1]: b = mc + (a1 * math.cos(t) + a2 * math.sin(t)) * .56; d = unit(md + (a1 * math.cos(t) + a2 * math.sin(t)) * .75); F.add(loft([b - d * .05, b + d * .42], [.045, .045], 6, 3, col='dark', on=j), lathe([(.04, -.03), (.13, -.02), (.13, .03), (.04, .05)], b + d * .43, d, 8, col='dark', on=j))
    # ---- hands
    for s in (1, -1):
        o, cuts = fist(F, gk, on='handL', wrist=(.30, .32), fr=roll); o = o if s > 0 else [g.flip() for g in o]; F.flesh(o, vox=.05, smooth=2, tris=2100, marks=cuts, paint=lambda P, N: [('dark', np.full(len(P), .42))])
    # ---- the cleaver: a hand and a half of wrapped wood, a slab of iron, an edge that has not cooled
    k = lambda P: at + (F.hand(np.atleast_2d(np.asarray(P, float))) - F.ha) * mir; o0 = k([(0, 0, 0)])[0]; ux, uy, uz = (k([v])[0] - o0 for v in (X, Y, Z))
    F.add(loft(k([(0, 0, -1.0), (0, 0, 0), (0, 0, .95)]), [(.17, .14), (.18, .15), (.17, .14)], 12, 8, up=ux, col='dark', on='sword'), [lathe([(.16, -.07), (.22, -.05), (.22, .05), (.16, .07)], k([(0, 0, z)])[0], uz + ux * .15 * (-1) ** i, 12, col='main', on='sword') for i, z in enumerate(np.linspace(-.75, .75, 9))], lathe([(.12, -.12), (.26, -.08), (.28, .04), (.18, .10)], k([(0, 0, .98)])[0], uz, 10, col='dark', on='sword'), ring(k([(.16 * math.cos(t), 0, -1.18 + .16 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 13)[:-1]]), .06, 'dark', 'sword', 6))
    prof = [(-.42, 1.05), (.75, 1.15), (.92, 1.45), (.98, 2.2), (1.10, 2.62), (1.02, 2.80), (1.18, 3.05), (1.25, 4.10), (.98, 4.22), (-.52, 4.05), (-.50, 3.4), (-.42, 3.3), (-.48, 2.2)]          # (toward the edge, along)
    PF = np.array(prof); cx = A(.3, 0, 2.6)
    def slab(t, sc): return k([(cx[0] + (x - cx[0]) * sc, t, cx[2] + (z - cx[2]) * sc) for x, z in prof])
    n = len(prof); V = np.vstack([slab(.10, .90), slab(.13, .82), slab(-.10, .90), slab(-.13, .82), slab(0, 1.0)]); f = []
    for i in range(n): j_ = (i + 1) % n; f += [(i, j_, n + j_, n + i), (2 * n + j_, 2 * n + i, 3 * n + i, 3 * n + j_), (4 * n + i, 4 * n + j_, j_, i), (4 * n + j_, 4 * n + i, 2 * n + i, 2 * n + j_)]
    f += [tuple(range(n, 2 * n)), tuple(range(3 * n, 4 * n))[::-1]]; F.add(crisp(Geo(V, f, None, 'dark', 'sword'), .02, 1))
    ed = [(1.03, 1.5), (1.06, 2.2), (1.16, 2.62), (1.07, 2.80), (1.23, 3.05), (1.28, 3.6), (1.30, 4.06)]; F.add(loft(k([(x - .03, 0, z) for x, z in ed]), [(.06, .06), (.10, .13), (.10, .16), (.10, .16), (.11, .20), (.11, .22), (.05, .08)], 8, 30, up=uy, sec='lens', cap=.2, col='glow', on='sword'), loft(k([(x - .22, 0, z) for x, z in ed[1:]]), [(.13, .04), (.135, .10), (.135, .08), (.135, .13), (.135, .15), (.12, .03)], 8, 24, up=uy, sec='lens', cap=.2, col='acc', on='sword'))
    F.add(lathe([(.13, -.15), (.20, -.15), (.20, .15), (.13, .15), (.13, -.15)], k([(-.20, 0, 3.75)])[0], uy, 14, col='main', on='sword'))
    # ---- the chain: out of the left fist to the floor, and a broken end still on the cleaver
    def link(c, d, s, on, r=.055, a=.13, b=.22): return ring([c + d * b * math.cos(t) * (1 if abs(math.cos(t)) > .3 else .9) + s * a * math.sin(t) for t in np.linspace(0, 2 * math.pi, 13)[:-1]], r, 'dark', on, 6)
    lh = roll((.90 * gk, 0, -.24 * gk))[0]; F.rig['hang'][-1]['at'] = [float(q) for q in lh]; [h.update(at=[float(q) for q in (lh if h['name'].endswith('s') or h['name'].endswith('L') else lh * mir)]) for h in F.rig['hang'] if h['name'].startswith('links')]
    P = [lh + A(-.02, 0, .55), lh + A(0, 0, .25)] + [lh + A(.03 * math.sin(i), .03 * math.cos(i * 1.3), -.30 - .33 * i) for i in range(7)]
    F.add([link(p, Z if i > 1 else unit(A(.2, 0, 1)), (X, Y)[i % 2], 'links') for i, p in enumerate(P)]); F.add([link(k([(.10 * i, 0, -1.42 - .30 * i)])[0], unit(uz - ux * .3), (ux, uy)[i % 2], 'sword') for i in range(3)])
    # tail
    tl = [(-1.0, 0, -1.35), (-1.55, 0, -1.55), (-1.95, .08, -2.15), (-2.45, .10, -2.35)]; F.add(loft(tl, [.13, .10, .075, .06], 8, 14, col='main', on='whip')); e = A(*tl[-1])
    for dy, l in ((0, 1.1), (.16, .85), (-.16, .85)): F.add(tuft(e + A(.15, dy * .4, 0), A(-1, dy, -.2), A(-.8, dy * 2, -.9), l, .20, 'whip'))
    return F
