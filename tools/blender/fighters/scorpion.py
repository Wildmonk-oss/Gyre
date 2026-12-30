"""Stingshade: a scorpion, all of it, with a thin hooded killer grown out of the front where its head should be.
From life: the back is a row of plates that lap like tiles, wide in the middle; eight legs that go up to the knee and then down, so the body hangs between them;
arms that are feelers ending in one fixed finger and one hinged; a tail of barrels, each a little longer than the last, and a bulb with a hooked needle.
The shell is `dark` (crimson in his own colours) and the cloth `main` (near black). He wears a hood, a rag of a cape, and the pin that holds them."""
from kit import *
from bull import Skin
from parts import band
from kit import crisp

def build():
    F = Fighter('scorpion', dict(feet=.30, tall=-.65, aside=6.2, wide=1.3, stoop=.30, whirl=.5, panel=.92, u=2.15, f=2.3, sh=[.10, 1.28, .85], rest=[1.6, 3.1, -1.7], head=[.40, 2.05], r0=.42, r1=.34, r2=.30, tor=dict(w=1.3, d=1.0, h=2.6),
        chain=dict(kind='sting', back=1.3, at=[-3.68, 0, -1.12], dir=[-.74, 0, .67], up=[-.67, 0, -.74], len=14.0, n=28),
        hang=[dict(name='fangL', on='head', at=[1.0, .16, 1.8], jaw=.30, ax=[0, .35, .94]), dict(name='thumbL', on='handL', at=[0, 0, 0], jaw=.62, ax=[0, 1, 0]), dict(name='cape', on='chest', at=[-.55, 0, 1.4], x=.08, y=.10, z=.10, drag=.8, rate=2.9), dict(name='capeB', on='chest', at=[-.55, 0, 1.3], x=.10, y=.13, z=.16, drag=1.0, rate=2.4, ph=1.1),
              *[dict(name=f'leg{i}L', on='chest', at=a, x=.03, z=.07, y=.03, drag=.22, rate=2.0 + i * .3, ph=i * 1.9) for i, a in enumerate([[.45, .75, -2.45], [-.45, 1.0, -2.55], [-1.35, 1.15, -2.5], [-2.15, 1.1, -2.3]])]],
        gear=dict(head=dict(t=[-.35, 1.0, .1], b=[.9, .55], c=1.05, r=.95), sh=.85, arm=[1.0, 1.5, .5])))
    X, Y, Z = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1); hd = lambda *P: F.headf(P); h1 = lambda *p: F.headf([p])[0]; one = lambda f, *p: f([p])[0]; rng = np.random.default_rng(3)
    ROLL = rot(26, 0, 0); hand = lambda P: F.hand(np.atleast_2d(np.asarray(P, float)) @ ROLL.T); hinge = one(hand, .80, 0, -.30); ax = unit(one(hand, 0, 1, 0) - F.ha)
    for h, s in zip([h for h in F.rig['hang'] if h['name'].startswith('thumb')], (1, -1)): h['at'] = [float(hinge[0]), float(s * hinge[1]), float(hinge[2])]; h['ax'] = [float(s * ax[0]), float(ax[1]), float(s * ax[2])]
    # ---- what is under the plates: a wasted trunk, thin arms, and the long low body it stands in
    torso = [loft([(-.02, 0, 1.75), (.04, 0, 1.1), (.10, 0, .4), (.04, 0, -.5), (.06, 0, -1.3), (.15, 0, -2.1)], [(.46, .60), (.66, 1.02), (.66, .92), (.44, .54), (.50, .60), (.70, .84)], 22, up=X, col='main')]
    neck = [loft([(-.05, 0, 1.3), (.12, 0, 1.8), (.32, 0, 2.05)], [(.42, .5), (.34, .38), (.34, .38)], 16, up=X, col='main', on='neck')]
    AB = [(.75, 0, -2.35), (.0, 0, -2.42), (-.85, 0, -2.38), (-1.75, 0, -2.22), (-2.6, 0, -1.92), (-3.25, 0, -1.52), (-3.75, 0, -1.05)]; AR = [(.45, .75), (.66, 1.05), (.80, 1.36), (.88, 1.48), (.80, 1.24), (.62, .86), (.46, .50)]
    low = [loft(AB, AR, 24, 44, up=Z, col='main')]
    arm = pair([loft([F.sh + A(0, -.35, .1), F.sh, one(F.up, 0, 0, .8), one(F.up, 0, 0, 1.6), F.el], [.40, .40, .27, .25, .27], 14, col='main', on='armL'), loft([F.el, one(F.fo, 0, 0, .5), one(F.fo, 0, 0, 1.7), F.ha], [.27, .28, .25, .22], 14, col='main', on='armL')])
    cord = [loft(F.tail([(0, 0, -.5), (0, 0, .6), (0, 0, 5), (0, 0, 10.6)]), [.40, .42, .36, .28], 12, 40, col='main', on='tail')]
    S = Skin(F.flesh(torso, vox=.075, smooth=3, keep='geo')); F.flesh(torso + low + neck + arm, vox=.07, smooth=4, tris=5200, soft=.25, marks=[lambda P: -.05 * np.exp(-((((P[:, 2] + .15) * 3.2) % 1 - .5) / .16) ** 2) * (P[:, 2] < .5) * (P[:, 2] > -1.3) * (P[:, 0] > -.5)]); F.flesh(cord, vox=.09, smooth=2, tris=1200)
    # ---- the back: seven tiles, each sliding under the one in front, keeled down the middle
    C = spline(AB, 60); W = spline(AR, 60); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    def at(s, a, lift=0):
        q = np.clip(s, 0, 1) * 59; i = min(int(q), 58); k = q - i; c = C[i] * (1 - k) + C[i + 1] * k; r = W[i] * (1 - k) + W[i + 1] * k; t = T[i]; b = unit(np.cross(Y, -t)); b = b if b[2] > 0 else -b; return c + b * (r[0] + lift) * math.cos(a) + Y * (r[1] + lift) * math.sin(a)
    cut = np.linspace(.06, 1.0, 8)
    for i in range(7):
        w = math.radians([84, 92, 98, 100, 100, 100, 104][i]); s = lambda v: cut[i] - .02 + (cut[i + 1] - cut[i] + .045) * v
        F.add(crisp(shell(lambda u, v: at(s(v) + .020 * (1 - abs(2 * u - 1)) * v, (2 * u - 1) * w, .02 + .20 * v ** 1.4 + .07 * v * max(0, 1 - abs(2 * u - 1) * 5)), 19, 5, .11, col='dark'), .025, 1))
        for q in (-.62, .62): p = at(s(.92), q * w, .22); F.add(horn([p, p + (T[int(cut[i] * 58)] * .22 + unit(p - C[int(cut[i] * 58)]) * .16)], .075, 6, 4, col='main', on='body'))
    # ---- the legs: up to the knee and down again, armoured in three pieces with the joints bare
    K = [[(.45, .72, -2.45), (1.35, 1.75, -1.85), (2.05, 2.65, -3.15), (2.30, 2.95, -4.10), (2.62, 3.18, -4.95)], [(-.45, 1.0, -2.55), (-.35, 2.35, -1.70), (-.20, 3.45, -3.05), (-.10, 3.80, -4.10), (.05, 4.05, -4.95)], [(-1.35, 1.12, -2.5), (-1.85, 2.40, -1.60), (-2.3, 3.35, -2.95), (-2.5, 3.70, -4.05), (-2.62, 3.92, -4.95)], [(-2.15, 1.05, -2.3), (-3.1, 2.05, -1.45), (-4.05, 2.80, -2.80), (-4.4, 3.08, -4.0), (-4.7, 3.30, -4.95)]]
    for i, k in enumerate(K):
        k = np.array(k); n = f'leg{i}L'; sd = unit(np.cross(k[1] - k[0], k[2] - k[1])); z = lambda a, b, r, r2, bow=.0: loft([a + (b - a) * .10, a + (b - a) * .30 + Z * bow * .7, a + (b - a) * .65 + Z * bow, b - (b - a) * .06], [(r * .72, r * .72), (r, r * .92), (r2 * 1.05, r2), (r2 * 1.12, r2 * 1.05)], 9, 9, up=sd, col='dark', on=n)
        up_ = [z(k[0], k[1], .27, .21, .10), z(k[1], k[2], .23, .16, .06), z(k[2], k[3], .15, .12)]; j = [ball(k[0] + (k[1] - k[0]) * .03, .27, None, 'main', n, 10), ball(k[1], .20, None, 'main', n, 10), ball(k[2], .155, None, 'main', n, 10), ball(k[3], .115, None, 'main', n, 8)]
        sp = [horn([k[a] + (k[a + 1] - k[a]) * q + Z * .12, k[a] + (k[a + 1] - k[a]) * (q + .06) + Z * .30 + A(0, .16, 0)], .07, 6, 4, col='main', on=n) for a, q in ((0, .72), (1, .3), (1, .6))]; F.add(pair(up_ + j + sp + [horn([k[3], (k[3] + k[4]) / 2 + A(0, .05, .02), k[4]], .105, 8, 6, col='dark', on=n)]))
    # ---- the tail: six barrels on a cord, each waisted where the next one turns in it
    jt = lambda z: f"chain{int(round(np.clip(z / F.rig['chain']['len'], 0, 1) * (F.rig['chain']['n'] - 1)))}"; o = one(F.tail, 0, 0, 0); td, tx, ty = one(F.tail, 0, 0, 1) - o, one(F.tail, 1, 0, 0) - o, one(F.tail, 0, 1, 0) - o; z = .10
    for i, (L, r) in enumerate(zip([1.35, 1.55, 1.75, 1.9, 2.05, 2.2], [.62, .62, .60, .57, .53, .48])):
        g = jt(z + L / 2); p = one(F.tail, 0, 0, z); F.add(ball(p, r * .74, None, 'acc' if i % 2 else 'main', jt(z), 14)); F.out[-1]['u'][:] = 0
        F.add(crisp(lathe([(r * .50, .10), (r * .78, .14), (r * 1.02, .36), (r * 1.12, L * .55), (r * 1.10, L - .22), (r * .92, L - .06), (r * .55, L - .04)], p, td, 10, (1.0, .94), col='dark', on=g, x=tx), .03, 1))
        F.add([horn(F.tail([(r * 1.02, s * .20, z + L * .66), (r * 1.02 + .22, s * .24, z + L * .82), (r * 1.02 + .34, s * .26, z + L * 1.06)]), .085, 6, 6, col='main', on=g) for s in (-1, 1)] + [horn(F.tail([(r * .50, s * r * .92, z + L * .7), (r * .62, s * (r + .26), z + L * .95)]), .07, 6, 4, col='main', on=g) for s in (-1, 1)]); z += L
    g = jt(z + .9); p = one(F.tail, 0, 0, z); F.add(ball(p, .34, None, 'main', jt(z), 14))
    def lit(P, N): q = (P - o) @ td - z; return [('acc', np.ones(len(P))), ('glow', step(.65, 1.15, q) * step(2.35, 1.6, q) * step(-.35, .25, N @ tx + .3))]
    F.flesh([loft(F.tail([(0, 0, z + .10), (.05, 0, z + .55), (.08, 0, z + 1.10), (.02, 0, z + 1.65), (-.14, 0, z + 2.15), (-.42, 0, z + 2.75), (-.92, 0, z + 3.25), (-1.5, 0, z + 3.45)]), [.26, .56, .70, .60, .36, .22, .12, .02], 18, 44, col='acc', on=g)], vox=.055, smooth=2, tris=1300, paint=lit, long=.5)
    # ---- plates on the trunk: a breast of two, a throat, ribs, and the skirt where man becomes scorpion
    def girdle(a0, a1, z0, z1, l0, l1, rise=0, nu=8, col='dark', nv=4):
        def f(u, v): a = a0 + (a1 - a0) * u; q = z0 + (z1 - z0) * v + rise * u; d = A(math.cos(a), math.sin(a), 0); return S.out((.04, 0, q), d, 3, .5) + d * (l0 + (l1 - l0) * v)
        return crisp(shell(f, nu, nv, .09, col=col), .022, 1)
    F.add(pair(girdle(.05, 1.5, 1.28, .42, .05, .17, .06, 9)))
    for i, (z0, z1) in enumerate(((.48, .12), (.18, -.18), (-.12, -.48))): F.add(pair(girdle(.06, 1.35 - .1 * i, z0, z1, .05, .13, .16)))
    for i, (z0, z1) in enumerate(((-.55, -.92), (-.84, -1.22), (-1.12, -1.50))): F.add(girdle(-1.2, 1.2, z0, z1, .03, .10, 0, 13, 'main'))
    for q, w, l in ((-62, 26, .95), (62, 26, .95), (-30, 24, 1.10), (30, 24, 1.10), (0, 20, 1.30)):
        a, b = math.radians(q), math.radians(w)
        def tas(u, v): t = a + b * (2 * u - 1) * (1 - .55 * v ** 2); zz = -1.42 - l * v + .22 * v * abs(2 * u - 1); d = A(math.cos(t), math.sin(t), 0); return A(.10, 0, zz) + d * (np.interp(zz, [-2.8, -1.4], [1.05, .66]) + .08 * math.cos((2 * u - 1) * 1.5)) * A(1.0, 1.12, 1)
        F.add(crisp(shell(tas, 9, 6, .10, .035, 'acc', 'dark'), 0)); p = tas(.5, 1); F.add(horn([p, p + A(math.cos(a) * .22, math.sin(a) * .22, -.30)], .085, 6, 4, col='acc', on='body'))
    # ---- the arms: a round shoulder cap edged in bronze, bare elbow, and a gauntlet that swells into the claw
    def cap(R, e0, e1, wide, on, rim='acc'):
        def f(u, v): p = math.radians(wide * (u - .5) * 2); e = math.radians(e0 + (e1 - e0) * v); return F.sh + A(math.sin(p), math.cos(p) * math.sin(e), math.cos(p) * math.cos(e)) * R
        return shell(f, 13, 7, .10, .04, rim, 'dark', on)
    F.add(pair(cap(.76, -20, 62, 62, 'halfL') + cap(.62, 42, 98, 54, 'halfL:.5+upL:.5')))
    fd, fx, fy = F.dF, one(F.fo, 1, 0, 0) - F.el, one(F.fo, 0, 1, 0) - F.el
    gaunt = [crisp(loft(F.fo([(0, 0, .18), (.02, 0, .55), (.06, 0, 1.2), (.06, 0, 1.85), (.02, 0, 2.2)]), [(.33, .30), (.47, .42), (.52, .46), (.44, .40), (.33, .31)], 10, 12, up=fx, col='dark', on='foL'), .03, 1), crisp(loft(F.up([(0, 0, .75), (.02, 0, 1.1), (.0, 0, 1.75)]), [.31, .38, .31], 10, 8, col='dark', on='upL'), .03, 1), ball(F.el, .33, None, 'main', 'foL', 14)]
    gaunt += [band(F.el, fd, 2.18, .32, 'foL', .06, .05), lathe([(.10, .30), (.16, .34), (.15, .42), (.04, .46)], F.el, fy, 12, col='acc', on='foL'), lathe([(.10, .30), (.16, .34), (.15, .42), (.04, .46)], F.el, -fy, 12, col='acc', on='foL')]
    uo = unit(Z - fd * fd[2]); so = np.cross(fd, uo); fp = lambda q, r, s=0: F.el + fd * q + uo * r + so * s
    gaunt += [horn([fp(q, .40, s), fp(q - .12, .72, s * 1.5), fp(q - .38, .98, s * 1.9)], .13, 8, 7, col='acc', on='foL') for q, s in ((.62, .12), (1.12, -.10), (1.66, .10))]; F.add(pair(gaunt))
    # the claw: a palm like a seed pod, one finger grown from it and one on a pin
    hx, hy, hz = (one(hand, *e) - F.ha for e in np.eye(3)); H_ = lambda *P: hand(np.array(P, float))
    palm = [loft(H_((-.05, 0, 0), (.25, 0, .02), (.75, 0, .05), (1.20, 0, .22), (1.55, 0, .30)), [(.28, .26), (.52, .42), (.62, .48), (.40, .34), (.26, .24)], 18, up=hz, col='dark', on='handL'), loft(H_((1.2, 0, .26), (1.8, 0, .42), (2.5, 0, .40), (3.1, 0, .16), (3.55, 0, -.22)), [(.32, .28), (.27, .22), (.21, .17), (.13, .11), (.02, .02)], 14, 20, up=hz, col='dark', on='handL')]
    thumb = [loft(H_((.70, 0, -.26), (1.15, 0, -.52), (1.8, 0, -.66), (2.45, 0, -.58), (3.0, 0, -.26), (3.30, 0, .06)), [(.24, .24), (.27, .22), (.22, .18), (.17, .14), (.10, .09), (.02, .02)], 14, 22, up=hz, col='dark', on='thumbL')]
    fire = lambda P, N: [('acc', step(1.75, 2.55, (P * np.c_[np.ones(len(P)), np.where(P[:, 1] < 0, -1, 1), np.ones(len(P))] - F.ha) @ hx))]
    for g in (palm, thumb): F.flesh(pair(g), vox=.05, smooth=2, tris=2400 if g is palm else 1500, paint=fire, long=.5)
    F.add(pair([lathe([(.05, -.44), (.17, -.42), (.19, -.36), (.19, .36), (.17, .42), (.05, .44)], hinge, hy, 14, col='acc', on='handL')] + [horn(H_((x, 0, q), (x + .06, 0, q - .24)), .085, 6, 4, col='main', on='handL') for x, q in ((1.75, .24), (2.12, .26), (2.48, .24))] + [horn(H_((x, 0, q), (x + .04, 0, q + .22)), .08, 6, 4, col='main', on='thumbL') for x, q in ((1.55, -.46), (1.92, -.48), (2.28, -.44))] + [lathe([(.02, .13), (.12, .11), (.15, .02), (.12, -.06)], one(hand, .62, .0, .56), hz, 10, col='acc', on='handL')]))
    # ---- the face in the hood: a mask of plates with a ridge, two lit slits, two fangs
    skull = [loft(hd((-.35, 0, .05), (.15, 0, .10), (.50, 0, .02), (.72, 0, -.18)), [(.40, .42), (.50, .50), (.40, .40), (.20, .22)], 20, col='dark', on='head'), loft(hd((.52, 0, .42), (.76, 0, .16), (.80, 0, -.12)), [(.08, .10), (.09, .09), (.08, .08)], 10, col='dark', on='head')] + pair([loft(hd((.30, .46, .02), (.62, .36, -.16), (.74, .16, -.34)), [.16, .15, .10], 12, col='dark', on='head'), loft(hd((.34, .48, .32), (.62, .32, .24), (.80, .10, .12)), [(.07, .12), (.09, .12), (.08, .08)], 10, col='dark', on='head')])
    F.flesh(skull, vox=.04, smooth=2, tris=2400, marks=[both(crease(hd((.66, .06, .40), (.40, .26, .58), (.0, .36, .62)), .05, .05)), both(crease(hd((.80, .14, -.16), (.60, .42, -.02), (.3, .54, .0)), .04, .05))])
    F.add(pair([ball(h1(.655, .29, .07), (.12, .27, .095), rot(30, 0, -36), 'glow', 'head', 12), horn(hd((.72, .17, -.30), (.88, .19, -.46), (.86, .10, -.80)), .10, 8, 8, on='fangL'), horn(hd((.58, .34, -.26), (.70, .40, -.42), (.70, .32, -.62)), .07, 8, 7, col='main', on='fangL')]))
    # ---- the hood, the cowl under it, and what the wind has left of the cape
    def hood(u, v):
        op = np.interp(v, [0, .18, .45, .75, 1], [.30, .62, .80, .66, .30]); a = math.pi + (2 * u - 1) * (math.pi - op); r = .80 * math.sin(min(1, .10 + v * 1.45) * math.pi / 2) ** .8 + .10 * v; pk = max(0, 1 - v * 2.6); fr = abs(2 * u - 1) ** 6
        return h1(-.02 - .34 * pk + r * (1.02 * math.cos(a)) + .12 * fr * (1 - v), r * .94 * math.sin(a), 1.02 - 1.55 * v - .16 * pk * fr + .05 * math.cos(a * 6) * v)
    F.add(shell(hood, 33, 14, .08, .03, 'main', 'main', 'head'))
    J = rng.random(24)
    def cowl(u, v): a = .10 + (2 * math.pi - .20) * u; c_, s_ = math.cos(a), math.sin(a); r = .62 + (.62 + .34 * abs(s_) ** 2) * v ** .8; q = 1.80 - .28 * v - (.72 + .30 * J[int(u * 23.99)] - .34 * max(0, c_) ** .5) * v ** 2; k = .06 * math.cos(a * 9 + v * 2) * v; return A(-.02 + (r + k) * .92 * c_ + .10 * c_, (r + k) * 1.08 * s_, q)
    F.add(shell(cowl, 49, 9, .08, 0, col='main'), shell(lambda u, v: (lambda a: A(.02 + (.70 + .12 * math.sin(v * math.pi)) * math.cos(a) * 1.02, (.70 + .12 * math.sin(v * math.pi)) * math.sin(a), 1.92 - .42 * v - .16 * max(0, math.cos(a)) * v + .05 * math.sin(a * 5 + 1)))(u * 2 * math.pi), 32, 6, .10, col='main', closed=True))
    def rag(y0, w, L, lift, on, seed, n=13, m=13):
        r_ = np.random.default_rng(seed); J = r_.random(n)
        def f(u, v): s = 2 * u - 1; t = v * (1 - .30 * J[int(round(u * (n - 1)))] * v ** 5); return A(-.62 - L * t, y0 + s * w * (1 + .10 * t) + .12 * math.sin(t * 5 + seed), 1.45 + lift * t - .55 * math.sin(t * 2.4) + .20 * math.sin(t * 6 + s * 1.2 + seed) * t + .13 * math.cos(s * 5) * (1 - t * .3))
        return shell(f, n, m, .07, 0, col='main', on=on)
    F.add(rag(.25, 1.0, 2.6, .55, 'cape', 1), rag(-.35, .75, 3.5, 1.0, 'capeB', 4, 11))
    F.add(lathe([(.02, .13), (.10, .12), (.13, .07), (.24, .06), (.29, .10), (.33, .04), (.30, -.06), (.04, -.08)], (.98, .0, 1.22), (1, 0, .42), 22, col='acc'), lathe([(.02, .165), (.07, .15), (.09, .10)], (.98, 0, 1.22), (1, 0, .42), 12, col='glow'))
    return F
