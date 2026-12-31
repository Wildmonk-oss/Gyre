"""Lord Vorhelm: an old war boar who never lost and never washed. He slouches; the height is all in the hump.
From life: a wild boar is highest at the withers and falls away behind; the head is a third of him, one long wedge to a flat disc of a nose; the tusks turn up out of the
lower jaw and a shorter pair out of the upper one hones them; bristles stand in a crest from the brow to the small of the back; the hooves are cloven and the hind legs go
back at the hock. One eye is shut for good. He has half a crown, one slab of iron with somebody else's medal nailed to it, a cleaver, and the chain it used to hang from.
The coat is some hundreds of locks, each rooted in the skin and moving with that spot of it; his belly, face and hands are bare."""
from kit import *
from hands import *
from bull import Skin, lock, blur1
from mathutils.kdtree import KDTree

LEAN = .40                                                                  # his slouch at ease. The legs are drawn upright, as they stand on the floor, and tipped back by that much into the chest's space
tip = lambda P: np.atleast_2d(np.asarray(P, float)) @ rot(0, -math.degrees(LEAN), 0).T
UPR = [A(-.45, .85, -1.85), A(.62, 1.32, -2.95), A(-.42, 1.50, -4.20), A(.06, 1.56, -5.12), A(.22, 1.58, -5.36)]       # hip, knee, hock, fetlock, hoof
LEG = [tip(p)[0] for p in UPR]
STANCE = [LEAN, .16, -.3, 6.25, [2.35, -3.0, 3.95], [2.25, 2.95, 3.0], -.10]
def wrist(S, H, u, f, s):
    """Which way a hand lies when it is at H: its own x, y and z, as rogue/avatar.js works them out. s: 1 left, -1 right"""
    d = H - S; L = min(np.linalg.norm(d), (u + f) * .998); d = unit(d); c = np.clip((u * u + L * L - f * f) / (2 * u * L), -1, 1); q = A(-.55, s * .75, -.65); q = unit(q - d * q.dot(d)); E = S + d * u * c + q * math.sqrt(1 - c * c) * u
    x = unit(S + d * L - E); k = A(0, 0, 1) - x * x[2]; k = unit(k if k @ k >= .02 else A(-1, 0, 0)); return np.array([x, np.cross(k, x), k]).T

def build():
    F = Fighter('warlord', dict(feet=1.05, aside=7.6, wide=1.15, stoop=.62, whirl=.6, panel=1.12, hr=.95, swing=[1.0, .85, -.35, 2.1], u=2.75, f=2.75, sh=[.25, 2.05, 1.35], rest=[2.7, 4.2, -1.6], head=[2.55, 1.05], r0=.92, r1=.74, r2=.70, tor=dict(w=2.0, d=1.6, h=3), sword=[0, 0, 0],
        spine=[-1.70, -.50], legs=dict(zip(('hip', 'knee', 'ankle', 'ball'), [q.tolist() for q in LEG])), stance=STANCE,
        hang=[dict(name='jaw', on='head', at=[2.7, 0, .30], jaw=.36), dict(name='earL', on='head', at=[2.45, .66, 1.65], x=.07, y=.06, drag=-.25, rate=1.3), dict(name='crest0', on='neck', at=[1.6, 0, 2.0], y=.05, x=.03, drag=-.30, rate=1.9), dict(name='crest1', on='chest', at=[-.4, 0, 2.6], y=.05, x=.04, drag=-.30, rate=1.6, ph=.7), dict(name='crest2', on='chest', at=[-1.2, 0, 1.6], y=.05, x=.04, drag=-.25, rate=1.5, ph=1.5),
            dict(name='whip', on='hips', at=[-1.0, 0, -1.35], z=.16, y=.08, drag=.5, rate=1.7), dict(name='whip2', on='whip', at=[-1.75, 0, -1.55], z=.20, y=.10, drag=.4, rate=1.7, ph=-.8), dict(name='whip3', on='whip2', at=[-2.35, 0, -2.15], z=.26, y=.12, drag=.4, rate=1.7, ph=-1.6), dict(name='ragL', on='ftL', at=[0, 0, 0], y=.10, x=.08, drag=.5, rate=2.3)]
            + [dict(name=f'{c}{i}', on=(o if i == 0 else f'{c}{i - 1}'), at=[0, 0, 0], x=.05 + .03 * i, y=.06 + .03 * i, drag=.30 + .1 * i, rate=1.9, ph=-.7 * i) for c, o in (('link', 'handL'), ('stub', 'sword')) for i in range(3)],
        gear=dict(head=dict(t=[-.1, 1.0, .1], b=[.95, .75], c=1.35, r=1), sh=1.5)))
    HK = 1.20; X, Y, Z = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1); hd = lambda *P: (F.headf(P) - F.hd) * HK + F.hd; h1 = lambda *p: hd(p)[0]; up, fo = F.up, F.fo; one = lambda f, *p: f([p])[0]; rng = np.random.default_rng(11)
    M3 = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float); roll = lambda P: F.hand(np.atleast_2d(np.asarray(P, float)) @ M3); gk = 1.32; cock = rot(0, 36, 0); rollR = lambda P: F.hand(np.atleast_2d(np.asarray(P, float)) @ M3 @ cock.T); at = rollR((.90 * gk, 0, -.24 * gk))[0] * A(1, -1, 1); F.rig['sword'] = [float(q) for q in at]
    lean, tw, cx_, cz_ = STANCE[:4]; RC = rot(0, math.degrees(lean), math.degrees(tw)); hang_ = {}
    def rests(s, D, g=None):                                                 # a direction in the world at ease, as it is in the sculpt, in the left hand (1) or, turned by g on its grip, in the right (-1)
        S0, H0 = F.sh * A(1, s, 1), F.ha * A(1, s, 1); M0 = wrist(S0, H0, F.rig['u'], F.rig['f'], s); M1 = wrist(RC @ S0 + A(cx_, 0, cz_), A(*STANCE[5 if s > 0 else 4]), F.rig['u'], F.rig['f'], s); return M0 @ (rot(0, 0 if g is None else math.degrees(g), 0).T @ (M1.T @ unit(D)))
    M1 = wrist(RC @ (F.sh * A(1, -1, 1)) + A(cx_, 0, cz_), A(*STANCE[4]), F.rig['u'], F.rig['f'], -1); bd_ = M1.T @ unit(A(.97, 0, -.24)); F.rig['swing'][0] = round(math.atan2(bd_[0], bd_[2]), 3)      # how the cleaver tips so that at ease it points forward and down
    # ---- the beast: hump, pot belly, no neck to speak of
    body = [loft([(-.45, 0, 3.0), (-.40, 0, 1.9), (.12, 0, .6), (.38, 0, -.55), (.18, 0, -1.45), (-.05, 0, -2.25)], [(1.05, 1.10), (1.55, 1.70), (1.42, 1.62), (1.38, 1.46), (1.12, 1.22), (.72, .92)], 24, up=X), ball((-.62, 0, 2.75), (1.40, 1.25, 1.35))]
    body += pair([loft([(-.55, .45, 3.0), (-.35, 1.2, 2.4), (.12, 1.8, 1.75)], [.90, .82, .62]), loft([(1.05, .35, .85), (1.0, 1.0, .85), (.65, 1.65, 1.15)], [(.62, .55), (.66, .58), (.56, .52)]), loft([(-.65, 1.2, 1.4), (-.65, 1.25, .5), (-.45, .95, -.6)], [(.70, .60), (.62, .50), (.40, .36)])])
    neck = [loft([(-.6, 0, 2.6), (.4, 0, 2.35), (1.3, 0, 1.75), (2.1, 0, 1.35), (2.7, 0, 1.15)], [(1.18, 1.18), (1.26, 1.28), (1.12, 1.12), (.92, .94), (.74, .78)], 24, on='neck')]
    skull = [loft(hd((-.45, 0, .22), (.10, 0, .34), (.70, 0, .06), (1.35, 0, -.34), (1.95, 0, -.66), (2.22, 0, -.80)), [(.58, .72), (.72, .82), (.60, .64), (.44, .46), (.36, .40), (.34, .42)], 24, cap=.3, on='head')]
    skull += pair([loft(hd((-.05, .58, -.10), (.45, .58, -.45), (1.0, .42, -.72)), [(.44, .32), (.46, .32), (.26, .22)], 16, on='head'), loft(hd((.18, .30, .72), (.62, .46, .46), (1.02, .38, .10)), [(.16, .22), (.20, .24), (.12, .14)], 12, on='head'), loft(hd((1.45, .42, -.62), (1.85, .40, -.80), (2.12, .28, -.90)), [.16, .18, .12], 12, on='head')])
    arm = pair([loft([F.sh + A(-.1, -.45, .2), F.sh, one(up, 0, 0, .8), one(up, 0, 0, 1.8), F.el], [.92, .98, .82, .66, .62], on='armL'), loft(up([(-.30, 0, .6), (-.36, 0, 1.4), (-.2, 0, 2.2)]), [.44, .52, .34], on='armL'), loft([F.el, *fo([(0, 0, .7), (0, 0, 1.6), (0, 0, 2.3), (0, 0, 2.6)])], [.64, .84, .72, .50, .42], on='armL')])
    soft = body + neck + arm; sg = F.flesh(soft + skull, vox=.085, smooth=5, keep='geo'); S = Skin(sg)
    def bare(P, N):                                                         # skin shows on breast and belly and on the inside of the arms; the rest is under the coat
        k = step(1.12, .92, np.linalg.norm((P - A(1.35, 0, -.55)) / A(1.25, 1.45, 1.85), axis=1)) * (np.abs(P[:, 1]) < 2.2); return [('dark', k)]
    folds = [both(crease(S.drape(L, 0, 9)[0], w, d)) for L, w, d in (([(1.5, 0, .62), (1.5, .7, .40), (1.0, 1.4, .60)], .12, .12), ([(1.75, 0, .02), (1.65, .75, -.05), (1.1, 1.35, .12)], .09, .08), ([(1.9, 0, -1.15), (1.6, .8, -1.05), (1.1, 1.2, -.8)], .10, .08))]
    F.flesh(soft, vox=.075, smooth=6, tris=12000, soft=.2, wblur=3, long=.34, paint=bare, marks=folds); SK = F.out[-1]
    wr = [both(crease(hd((1.05 + i * .22, .02, .36 - i * .13), (1.10 + i * .22, .24, .24 - i * .13), (1.02 + i * .22, .42, .02 - i * .12)), .05, .07)) for i in range(4)]
    F.flesh(skull, vox=.05, smooth=3, tris=5000, marks=wr, long=.4, paint=lambda P, N: [('dark', step(.02, .16, (P - F.hd)[:, 0] / HK - .12 * np.abs((P - F.hd)[:, 1])))])      # a worn grey face, so it reads against the coat
    # ---- the nose: a flat disc set on the end of the wedge, two holes in it, and the jaw under
    nd = unit(A(.93, 0, -.36)); nc = h1(2.40, 0, -.90); nu_ = np.cross(nd, Y); nz = nu_ if nu_[2] > 0 else -nu_
    F.add(lathe([(.02, .10), (.34, .10), (.44, .06), (.47, -.03), (.42, -.20), (.34, -.34)], nc, nd, 24, squash=(.86, 1.06), col='dark', on='head'), pair(ball(nc + nd * .09 + Y * .17 + nz * .02, (.05, .11, .15), np.array([nd, unit(Y + nz * .35), unit(nz - Y * .35)]).T, 'main', 'head', 12)))
    F.flesh([loft(hd((.25, 0, -.78), (.85, 0, -.98), (1.45, 0, -1.06), (1.98, 0, -1.10)), [(.28, .56), (.26, .48), (.20, .38), (.14, .26)], 20, on='jaw')], vox=.05, smooth=3, tris=900)
    bone = lambda *P, r, on: horn(hd(*P), r, 12, 14, on=on)
    F.add(pair([talon(hd((1.38, .36, -.98), (1.60, .80, -1.10), (1.88, 1.14, -.78), (1.92, 1.16, -.18), (1.70, .98, .28)), .23, 'steel', 'jaw', n=14, m=22, slim=.95, sharp=2.2), talon(hd((1.66, .40, -.76), (1.86, .68, -.76), (1.94, .76, -.38)), .16, 'steel', 'head', n=10, m=10, slim=.95)] + [talon(hd((x, .26, -1.02), (x + .04, .28, -.86), (x, .27, -.70)), .07, 'steel', 'jaw', n=7, m=5) for x in (1.72, 1.88)]))
    # ---- one good eye, one shut, and the scars that go with it
    e = h1(.70, .56, .22); en = unit(A(.66, .74, .12)); et = unit(A(.74, -.50, -.44) - en * (A(.74, -.50, -.44) @ en)); eb = np.cross(en, et); eb = eb if eb[2] > 0 else -eb; EM = np.array([et, eb, en]).T
    F.add(ball(e, (.25, .15, .14), EM, 'glow', 'head', 16))
    mir = A(1, -1, 1); F.add(ball(e * mir, (.26, .15, .13), np.array([et * mir, eb * mir, en * mir]).T, 'main', 'head', 14), loft([(e - et * .24 - eb * .02 + en * .12) * mir, (e - eb * .07 + en * .16) * mir, (e + et * .24 - eb * .05 + en * .10) * mir], [(.03, .02), (.04, .028), (.02, .02)], 6, 8, col='dark', on='head'))
    F.add(pair(loft([e - et * .40 + eb * .22 - en * .06, e - et * .05 + eb * .25 + en * .10, e + et * .32 + eb * .10 + en * .06], [(.10, .16), (.13, .20), (.06, .08)], 12, 10, up=eb, sec='lens', col='main', on='head')))
    for a, l in ((.06, .52), (.36, .34)): c = (e + et * a) * mir; d = unit((eb + et * .35) * mir); m = en * mir; F.add(loft([c - d * l + m * .02, c - d * l * .3 + m * .13, c + d * l * .4 + m * .13, c + d * l + m * .02], [(.02, .008), (.03, .014), (.03, .012), (.02, .006)], 6, 8, up=m, sec='lens', cap=0, col='acc', on='head'))
    # ears: tall, pointed, a bite out of the left one
    for s in (1, -1):
        root, top = hd((-.08, .62, .50))[0], hd((-.42, 1.62, 2.05))[0]; ax_ = unit(top - root); fc = A(.82, .56, .05); fc = unit(fc - ax_ * fc.dot(ax_)); sd_ = np.cross(ax_, fc)
        def ear(u, v, k=1.0, o=0): q = 2 * u - 1; w = .66 * k * math.sin(min(1, .26 + v * .80) * math.pi) ** .75 * (1 - v ** 3) + .02; w *= 1 - (.55 if s > 0 and q > 0 and .45 < v < .62 and k == 1 else 0); vv = v if k == 1 else .04 + v * .84; return root + (top - root) * vv - fc * .22 * math.sin(vv * math.pi) + sd_ * q * w - fc * ((1 - q * q) * w * .55 / k - o)
        g = shell(ear, 9, 14, .10, 0, 'main', 'main', 'earL') + shell(lambda u, v: ear(u, v, .72, .085), 9, 11, .05, 0, 'dark', 'dark', 'earL'); F.add(g if s > 0 else [q.flip() for q in g])
    # ---- half a crown: a band of iron across the brow, three points, the middle one tall
    def cr(u, v): a = math.radians((u - .5) * 200); r = A(.92 * math.cos(a) - .02, .90 * math.sin(a), 0); lean = .08 * v; return h1(.10 + r[0] * (1 + lean), r[1] * (1 + lean), .84 - .44 * max(0, math.cos(a)) + .34 * (v - .5) + .10)
    F.add(crisp(forged(shell(cr, 25, 3, .12, .05, 'dark', 'dark', 'head')), .02, 1))
    for u, h, w in ((.5, 1.30, .32), (.28, .72, .26), (.72, .80, .26), (.09, .50, .22), (.91, .28, .20)):
        b = cr(u, 1); o = unit((b - h1(.10, 0, .9)) * A(1, 1, 0)); s_ = np.cross(Z, o); F.add(crisp(forged(bar([(b - Z * .16 + o * .02, w * .8, .06, .05), (b + Z * h * .30 + o * .06, w, .07, .05), (b + Z * h * .55 + o * .08, w * .45, .05, .04), (b + Z * h + o * .10, .02, .02, .02)], s_, .4, col='dark', on='head')), .015, 1)); F.add(rivet(cr(u, .5) + o * .06, o, .06, 'steel', 'head'))
    # ---- the coat. Each lock is rooted at a spot of the skin and goes with it; along the crest the tips give as well
    kd = KDTree(len(SK['v'])); [kd.insert(p, i) for i, p in enumerate(SK['v'])]; kd.balance(); ix = F.ix; arms_ = [ix[b + q] for q in 'RL' for b in ('half', 'up', 'fo', 'hand')]
    skin_w = lambda p: np.average(SK['w'][[i for _, i, _ in kd.find_n(p, 4)]], 0)
    def scatter(V, N, ok, gap):                                             # spots at least gap apart
        G = KDTree(len(V)); [G.insert(p, i) for i, p in enumerate(V)]; G.balance(); dead = np.zeros(len(V), bool); o = []
        for i in rng.permutation(len(V)):
            if dead[i] or not ok[i]: continue
            o.append(i); [dead.__setitem__(j, True) for _, j, _ in G.find_range(V[i], gap[i])]
        return o
    def tuft(p, N, d0, d1, L, w, on=None, W=None, sway=None, th=.13, n=6, m=7):
        C = [p - N * .10]; [C.append(C[-1] + unit(unit(d0) * (1 - j / (m - 2)) + unit(d1) * (j / (m - 2))) * L / (m - 1)) for j in range(m - 1)]; T = unit(C[-1] - C[0]); g = lock(np.array(C), [unit(N - T * N.dot(T))], w, th, 'dark' if rng.random() < .30 else 'main', on or 'chest', n, (.75, 1, .80, .46, .03)); F.add(g); o = F.out[-1]
        if W is not None:
            o['w'] = np.repeat(W[None], len(o['v']), 0)
            if sway: k = np.clip(g.u, 0, 1)[:, None] * .85 if len(g.u) == len(o['v']) else np.linalg.norm(o['v'] - C[0], axis=1)[:, None] / L * .85; o['w'] = o['w'] * (1 - k); o['w'][:, ix[sway]] += k[:, 0]
    V = sg.v; me = to_mesh([sg]); _, NV, _ = arrays(me.data); bpy.data.objects.remove(me); inner = ((V - F.hd)[:, 0] > -.2 * HK) & (np.abs(V[:, 1]) < 1.15 * HK) & (V[:, 2] > -.35)      # the head has its own
    WV = np.array([skin_w(p) for p in V]); aw = WV[:, arms_].sum(1); sgn = np.sign(V[:, 1]); Vl = V * np.stack([np.ones(len(V)), sgn, np.ones(len(V))], 1); Nl = NV * np.stack([np.ones(len(V)), sgn, np.ones(len(V))], 1)
    zf = (Vl - F.el) @ F.dF; armish = aw > .55; plate = (V[:, 1] > 0) & (np.linalg.norm(V - F.sh, axis=1) < 1.95) & (Nl @ unit(A(0, 1, .55)) > .05)
    ok = np.where(armish, (zf < 2.05) & (Nl @ unit(A(-.7, .55, .1)) > -.35), ~((np.linalg.norm((V - A(1.35, 0, -.55)) / A(1.25, 1.45, 1.85), axis=1) < 1.06) & (NV[:, 0] > -.1)) & (V[:, 2] > -2.4)) & ~plate & ~inner & ~((np.linalg.norm(Vl - (hd((-.10, .85, .80))[0]), axis=1) < .75))
    ridge = step(1.25, .25, np.abs(V[:, 1])) * step(-.15, .45, NV @ unit(A(-.35, 0, 1)) + .35 * (V[:, 0] < -1)) * (V[:, 2] > .3) * ~armish
    for i in scatter(V, NV, ok, np.where(armish, .40, .44) - .10 * ridge):
        p, N, c, sd = V[i], NV[i], ridge[i], A(1, sgn[i] or 1, 1)
        if armish[i]: ax = (F.dF if zf[i] > 0 else F.dU) * sd; d = unit(ax + A(-.25, 0, -.25)); d = unit(d - N * d.dot(N)); L = (.80 if zf[i] < -.6 else .72) * rng.uniform(.75, 1.25); tuft(p, N, d + N * .50, d + N * .10 + rng.normal(0, .12, 3), L, .23 * rng.uniform(.85, 1.2), W=WV[i])
        else:
            d = A(-.85, .25 * (sgn[i] or 1) * (1 - c), -.95); d = unit(d - N * d.dot(N)); L = (.95 + .75 * c) * rng.uniform(.75, 1.25); wd = (.27 + .05 * c) * rng.uniform(.85, 1.2); sway = None if c < .35 else 'crest0' if p[0] > .9 else 'crest1' if p[0] > -.9 else 'crest2'
            fr = float(step(.0, .6, N[0])); c *= 1 - .75 * fr; L *= 1 - .3 * fr; tuft(p, N, d * (1 - .55 * c) + N * (.45 + .75 * c), d + N * (.08 + .40 * c) + rng.normal(0, .12, 3), L, wd, W=WV[i], sway=sway)
    # the head: swept back off the cheeks, and a beard along the jaw
    hg = F.flesh(skull, vox=.06, smooth=3, keep='geo'); me = to_mesh([hg]); _, HN, _ = arrays(me.data); bpy.data.objects.remove(me); q = (hg.v - F.hd) / HK; ay = np.abs(q[:, 1]); el = (e - F.hd) / HK
    ok = (q[:, 0] - .30 * ay < .10) & (q[:, 0] > -.45) & (np.linalg.norm(np.abs(q) * A(1, 1, 0) + q * A(0, 0, 1) - el * A(1, 1, 1), axis=1) > .42) & (np.linalg.norm(np.stack([q[:, 0], ay, q[:, 2]], 1) - A(-.10, .80, .68), axis=1) > .52) & ~((q[:, 2] > .20) & (q[:, 0] > -.40))
    for i in scatter(hg.v, HN, ok, np.full(len(q), .33)): N = HN[i]; d = A(-.9, 0, -.55); d = unit(d - N * d.dot(N)); tuft(hg.v[i], N, d + N * .55, d + N * .22 + rng.normal(0, .12, 3), .75 * rng.uniform(.8, 1.2), .21, on='head', th=.11)
    for x, y, l in [(x, y, l) for x, l in ((.35, .75), (.70, .62), (1.05, .48)) for y in (-.34, 0, .34)]: tuft(h1(x, y * (1.2 - .35 * x), -1.12 - .06 * x), A(0, 0, -1), A(-.25, y * .4, -1), A(-.8, y * .3, -.8), l * rng.uniform(.85, 1.15), .19, on='jaw')
    # ---- hind legs: a heavy ham, the hock thrown back, wrapped cannons, cloven hooves
    hip, kn, hk, ft, ho = UPR; st = lambda gs: pair([g.to(tip) for g in gs])
    leg = [loft([hip + A(.0, -.15, .25), hip, (hip + kn) / 2 + A(-.05, .05, 0), kn], [.80, (.90, .84), (.88, .80), .58], on='legL'), loft([hip + A(-.40, .05, -.1), A(-.30, 1.15, -2.75), (kn + hk) / 2 + A(-.10, 0, .1)], [.60, .60, .40], on='legL'), loft([kn, (kn + hk) / 2 + A(-.08, 0, 0), hk], [.55, .48, .31], on='legL'), loft([hk + A(-.06, 0, .05), (hk + ft) / 2, ft], [.32, .25, .30], on='legL')]; leg = [g.to(tip) for g in leg]
    for g in (leg, [q.flip() for q in leg]): F.flesh(g, vox=.055, smooth=4, tris=3400, long=.30, paint=lambda P, N: [('dark', step(.30, .10, (P @ rot(0, math.degrees(LEAN), 0).T)[:, 2] + 4.05))])
    LK = F.out[-2]; lg = F.flesh(leg, vox=.08, smooth=3, keep='geo'); me = to_mesh([lg]); _, LN, _ = arrays(me.data); bpy.data.objects.remove(me); lkd = KDTree(len(LK['v'])); [lkd.insert(p, i) for i, p in enumerate(LK['v'])]; lkd.balance(); U = lg.v @ rot(0, math.degrees(LEAN), 0).T; UN = LN @ rot(0, math.degrees(LEAN), 0).T
    ok = (U[:, 2] > -4.0) & (U[:, 2] < -1.7) & (UN @ unit(A(-.6, .6, 0)) > -.55)
    for i in scatter(lg.v, LN, ok, np.full(len(U), .42)):
        N = LN[i]; d = tip(A(-.35, .05, -1))[0]; d = unit(d - N * d.dot(N)); n0 = len(F.out); tuft(lg.v[i], N, d + N * .50, d + N * .08 + rng.normal(0, .10, 3), (.85 if U[i, 2] > -3.3 else .60) * rng.uniform(.8, 1.2), .25, W=np.average(LK['w'][[j for _, j, _ in lkd.find_n(lg.v[i], 4)]], 0))
        o = F.out[n0]; m_ = dict(o); m_['v'] = o['v'] * A(1, -1, 1); m_['n'] = o['n'] * A(1, -1, 1); m_['t'] = o['t'][:, ::-1]; w = o['w'].copy()
        for b in ('th', 'sh', 'ft', 'toe'): w[:, [ix[b + 'L'], ix[b + 'R']]] = w[:, [ix[b + 'R'], ix[b + 'L']]]
        m_['w'] = w; F.out.append(m_)
    ld = unit(ft - hk); F.add(st([lathe([(.27, -.15), (.36, -.12), (.38, 0), (.35, .12), (.27, .15)], hk + ld * z, ld + A(.12 * (-1) ** i, .1, 0), 18, col='dark', on='ftL') for i, z in enumerate((.36, .58, .80))]))
    rg = hk + ld * .60 + A(-.36, .10, 0); F.add(st([feather([rg + A(.12, 0, .05), rg + A(-.10, .04, -.12), rg + A(-.14, .06, -.42), rg + A(-.24, .04, -.66)], .13, .05, A(-1, 0, .2), 'dark', 'ragL', 8, 9)])); a = tip(rg)[0]; [h.update(at=[float(a[0]), float(a[1] if h['name'][-1] == 'L' else -a[1]), float(a[2])]) for h in F.rig['hang'] if h['name'][:3] == 'rag']
    F.add(st(forged([loft([ft + A(-.02, s * .12, -.02), ho + A(.05, s * .17, -.05), ho + A(.26, s * .19, -.38)], [(.28, .17), (.38, .22), (.52, .27)], 14, 8, up=X, cap=.12, col='dark', on='toeL') for s in (1, -1)]) + [loft([ft + A(-.24, s * .16, .12), ft + A(-.42, s * .20, -.10)], [.11, .05], 8, 5, col='dark', on='ftL') for s in (1, -1)]))
    # ---- the slab: iron on one shoulder only, lapped three deep, chipped along its edges
    chip = lambda u, k: .10 * max(0, math.sin(u * 23 + k * 2.1)) ** 6 + .16 * max(0, math.sin(u * 9 + k * 4.3)) ** 14
    def lame(R, e0, e1, wide, on, k):
        def f(u, v): q = (u - .5) * 2; p = math.radians(wide * q); e_ = math.radians(e0 + (e1 - e0) * v * (1 - chip(u, k) * (v > .8))); return F.sh + A(-.05, 0, .0) + A(math.sin(p), math.cos(p) * math.sin(e_), math.cos(p) * math.cos(e_)) * (R + .05 * (1 - abs(q)))
        return crisp(forged(shell(f, 21, 8, .15, .05, 'dark', 'dark', on)), .025, 1)
    F.add(lame(1.34, 84, 122, 62, 'halfL:.45+upL:.55', 3), lame(1.50, 58, 102, 68, 'halfL:1', 2), lame(1.66, -38, 74, 76, 'chest:.45+halfL:.55', 1))
    bl = lambda p, e_, R: (lambda d: (F.sh + A(-.05, 0, 0) + d * R, d))(A(math.sin(math.radians(p)), math.cos(math.radians(p)) * math.sin(math.radians(e_)), math.cos(math.radians(p)) * math.cos(math.radians(e_))))
    for p, e_, R, j in [(q, -28, 1.74, 'chest:.45+halfL:.55') for q in (-60, -30, 0, 30, 60)] + [(-66, 20, 1.74, 'chest:.45+halfL:.55'), (66, 20, 1.74, 'chest:.45+halfL:.55'), (-52, 84, 1.57, 'halfL:1'), (52, 84, 1.57, 'halfL:1'), (-46, 108, 1.41, 'halfL:.45+upL:.55'), (46, 108, 1.41, 'halfL:.45+upL:.55')]: q, d = bl(p, e_, R); F.add(forged(rivet(q, d, .10, 'dark', j)))
    # the medal he took, split across, held on with nails
    mc, md = bl(16, 50, 1.74); a1 = unit(np.cross(Z, md)); a2 = np.cross(md, a1); j = 'chest:.45+halfL:.55'
    F.add(lathe([(.02, .12), (.56, .12), (.63, .19), (.75, .19), (.80, .09), (.77, -.08)], mc, md, 30, col='steel', on=j)); F.out[-1]['u'][:] = .26; ck = [(-.74, .36), (-.34, .14), (-.12, .26), (.07, -.07), (.36, -.02), (.72, -.40)]
    F.add(loft([mc + md * (.14 if abs(x) < .55 else .20) + a1 * x + a2 * y for x, y in ck], [(.03, .02), (.04, .05), (.04, .045), (.04, .055), (.04, .04), (.03, .015)], 6, 16, up=md, sec='lens', cap=0, col='main', on=j), loft([mc + md * .14 + a1 * x + a2 * y for x, y in ((.07, -.07), (.0, -.34), (.09, -.64))], [(.04, .045), (.04, .03), (.02, .01)], 6, 8, up=md, sec='lens', cap=0, col='main', on=j))
    for t in np.linspace(.3, 2 * math.pi + .3, 7)[:-1]: b = mc + (a1 * math.cos(t) + a2 * math.sin(t)) * .68; d = unit(md + (a1 * math.cos(t) + a2 * math.sin(t)) * .75); F.add(forged([loft([b - d * .05, b + d * .34], [.05, .05], 6, 3, col='dark', on=j), lathe([(.04, -.03), (.14, -.02), (.14, .03), (.04, .05)], b + d * .35, d, 8, col='dark', on=j)]))
    # ---- hands
    for s in (1, -1):                                                       # the palm is one piece; the fingers and the thumb are laid round what he holds, each on its own
        o, _ = fist(F, gk, on='handL', wrist=(.30, .32), fr=roll if s > 0 else rollR); wrap = [o[i] for i in (3, 6, 9, 12)] + [o[-1]]; palm = [g for g in o if not any(g is q for q in wrap)]; o = palm if s > 0 else [g.flip() for g in palm]
        F.flesh(o, vox=.05, smooth=3, tris=2200, long=.4, paint=lambda P, N: [('dark', np.full(len(P), 1.))]); F.add([g.set('dark') if s > 0 else g.flip().set('dark') for g in wrap])
        nail = (roll if s > 0 else rollR)([(1.24 * gk, -.14 * gk, -.68 * gk), (1.10 * gk, -.42 * gk, -.75 * gk)]); F.add([(g if s > 0 else g.flip()) for g in [ball(nail.mean(0), (.10, .10, .10), None, 'main', 'handL', 8)]])
    # ---- the cleaver: a hand and a half of wrapped wood, a slab of iron, an edge that has not cooled
    k = lambda P: at + (F.hand(np.atleast_2d(np.asarray(P, float))) - F.ha) * mir; o0 = k([(0, 0, 0)])[0]; ux, uy, uz = (k([v])[0] - o0 for v in (X, Y, Z))
    F.add(loft(k([(0, 0, -1.0), (0, 0, 0), (0, 0, .95)]), [(.24, .21), (.25, .22), (.23, .20)], 12, 8, up=ux, col='dark', on='sword'), [lathe([(.22, -.07), (.28, -.05), (.28, .05), (.22, .07)], k([(0, 0, z)])[0], uz + ux * .15 * (-1) ** i, 12, col='main', on='sword') for i, z in enumerate(np.linspace(-.75, .75, 9))], lathe([(.16, -.12), (.32, -.08), (.34, .04), (.22, .10)], k([(0, 0, .98)])[0], uz, 10, col='dark', on='sword'), ring(k([(.16 * math.cos(t), 0, -1.18 + .16 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 13)[:-1]]), .06, 'dark', 'sword', 6))
    prof = [(-.42, 1.05), (.75, 1.15), (.92, 1.45), (.98, 2.2), (1.10, 2.62), (1.02, 2.80), (1.18, 3.05), (1.25, 4.10), (.98, 4.22), (-.52, 4.05), (-.50, 3.4), (-.42, 3.3), (-.48, 2.2)]          # (toward the edge, along)
    PF = np.array(prof); cx = A(.3, 0, 2.6)
    def slab(t, sc): return k([(cx[0] + (x - cx[0]) * sc, t, cx[2] + (z - cx[2]) * sc) for x, z in prof])
    n = len(prof); V = np.vstack([slab(.10, .90), slab(.13, .82), slab(-.10, .90), slab(-.13, .82), slab(0, 1.0)]); f = []
    for i in range(n): j_ = (i + 1) % n; f += [(i, j_, n + j_, n + i), (2 * n + j_, 2 * n + i, 3 * n + i, 3 * n + j_), (4 * n + i, 4 * n + j_, j_, i), (4 * n + j_, 4 * n + i, 2 * n + i, 2 * n + j_)]
    f += [tuple(range(n, 2 * n)), tuple(range(3 * n, 4 * n))[::-1]]; F.add(crisp(forged(Geo(V, f, None, 'dark', 'sword')), .02, 1))
    ed = [(1.03, 1.5), (1.06, 2.2), (1.16, 2.62), (1.07, 2.80), (1.23, 3.05), (1.28, 3.6), (1.30, 4.06)]; F.add(loft(k([(x - .22, 0, z) for x, z in ed]), [(.12, .05), (.135, .26), (.135, .24), (.135, .28), (.135, .33), (.13, .33), (.10, .10)], 8, 30, up=uy, sec='lens', cap=.2, col='steel', on='sword'), loft(k([(x - .02, 0, z) for x, z in ed[1:]]), [(.05, .03), (.10, .12), (.10, .14), (.11, .20), (.11, .22), (.05, .08)], 8, 26, up=uy, sec='lens', cap=.2, col='glow', on='sword'))
    F.add(lathe([(.13, -.15), (.20, -.15), (.20, .15), (.13, .15), (.13, -.15)], k([(-.20, 0, 3.75)])[0], uy, 14, col='main', on='sword'))
    # ---- the chain: out of the left fist to the floor, and a broken end still on the cleaver. Three lengths each, so that they whip
    def link(c, d, s, on, r=.06, a=.145, b=.235): return ring([c + d * b * math.cos(t) * (1 if abs(math.cos(t)) > .3 else .9) + s * a * math.sin(t) for t in np.linspace(0, 2 * math.pi, 13)[:-1]], r, 'dark', on, 7)
    lh = roll((.90 * gk, 0, -.24 * gk))[0]; pitch = .345
    for c, o0_, dn, per, tilt in (('link', lh - rests(1, A(0, 0, -1)) * .55, rests(1, A(0, 0, -1)), (3, 2, 2), .06), ('stub', k([(0, 0, -1.16)])[0], rests(-1, A(-.15, 0, -1), F.rig['swing'][0]), (2, 1, 1), .10)):
        s1 = unit(np.cross(dn, A(.3, 1, .2))); s2 = np.cross(dn, s1); i = 0
        for j, m in enumerate(per):
            a = o0_ + dn * pitch * i; [h.update(at=[float(x) for x in (a if j else (lh if c == 'link' else a))]) for h in F.rig['hang'] if h['name'] == f'{c}{j}']
            for _ in range(m): F.add(forged(link(o0_ + dn * pitch * (i + .5), unit(dn + s1 * tilt * math.sin(i * 1.7)), (s1, s2)[i % 2], f'{c}{j}'))); i += 1
    hz = roll((0, 1, 0))[0] - roll((0, 0, 0))[0]; F.add([forged(link(lh + hz * pitch * (i - 1.5), hz, (unit(np.cross(hz, X)), unit(np.cross(hz, np.cross(hz, X))))[i % 2], 'handL')) for i in range(4)])
    # tail
    tl = tip([(-1.0, 0, -.75), (-1.95, 0, -1.10), (-2.60, 0, -1.85), (-2.95, 0, -2.75)]); [h.update(at=[float(x) for x in tl[int(h['name'][4:] or 1) - 1]]) for h in F.rig['hang'] if h['name'][:4] == 'whip']
    for j in range(3): F.add(loft(tl[j:j + 2], [(.15, .115, .085, .06)[j], (.15, .115, .085, .06)[j + 1]], 9, 6, cap=.9, col='main', on=('whip', 'whip2', 'whip3')[j]))
    e = A(*tl[-1])
    for a in np.linspace(0, 2 * math.pi, 8)[:-1]: d = A(math.cos(a), math.sin(a), 0); tuft(e + tip((.08, 0, .24))[0], d, tip((-.35, 0, -1))[0] + d * .55, tip((-.2, 0, -1))[0] + d * .05, 1.1 * rng.uniform(.8, 1.1), .19, on='whip3')
    return F
