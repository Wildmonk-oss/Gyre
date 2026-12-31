"""Petal Edge: an orchid mantis (Hymenopus coronatus) that fights like a sword dancer.
From life: a small triangular face, widest at the top where the tall eyes rise to a point; a long slender neck with a green crescent at its root; forelegs of a slim
upper arm, a forearm with two rows of spines, and a last piece that shuts on it like a jackknife and ends in a sickle; an abdomen of lapping plates that curls up
behind. She stands very tall on two thin legs out of a skirt of orchid petals, every one of which hangs by itself. White hearts (`dark`), pink rims (`main`), green
(`acc`) where a flower is green: at the root. Her right blade hangs open, her left is folded."""
from kit import *
from kit import crisp

HIP, KN, AN, BA = A(-.05, .40, -1.60), A(1.30, 1.50, -3.95), A(-.26, 2.36, -6.55), A(.12, 2.52, -7.22)
RAD = math.radians
# the skirt: name, degrees round from the front, how wide, the line from the waist out and down (radius, height), how it swings
OUT, LONG = [(.20, -1.12), (.82, -.94), (1.52, -1.34), (2.16, -2.28)], [(.20, -1.34), (.86, -1.56), (1.54, -2.48), (2.24, -3.80)]
SKIRT = [('petAL', 40, .74, OUT, .30), ('petBL', 92, .76, OUT, .45), ('petCL', 145, .74, OUT, .55), ('petF', 0, .44, [(.22, -1.14), (.58, -1.10), (.86, -1.65), (1.02, -2.70)], .25), ('petB', 180, .66, OUT, .6),
         ('lowAL', 82, .60, LONG, .35), ('lowBL', 124, .66, LONG, .5), ('lowCL', 164, .60, LONG, .6), ('lowF', 0, .50, [(.18, -1.36), (.45, -1.55), (.62, -2.6), (.55, -3.95)], .2)]

def build():
    base = dict(u=2.7, f=2.85, sh=[.10, .85, .95], rest=[1.7, 3.0, -2.1], head=[.30, 2.62]); G = Fighter('x', dict(base, r0=.3, r1=.3)); L_ = lambda v: [round(float(q), 4) for q in v]
    ax = unit(G.fo([(0, 1, 0)])[0] - G.el); hinge = G.fo([(0, 0, 2.78)])[0]; M_ = A(1, -1, 1); sway = lambda a, k: dict(x=round(-k * math.sin(RAD(a)), 3), y=round(k * math.cos(RAD(a)), 3))
    F = Fighter('mantis', dict(base, feet=.45, tall=1.05, aside=6.6, wide=1.12, whirl=.5, panel=.86, r0=.26, r1=.24, r2=.20, hr=.30, tor=dict(w=.75, d=.6, h=2.6),
        stance=[.0, .18, 0, 7.75, [2.3, -4.0, 5.1], [2.2, 2.2, 9.6], .02],
        spine=[[-.05, 0, -1.55], [0, 0, -.5]], legs=dict(hip=HIP.tolist(), knee=KN.tolist(), ankle=AN.tolist(), ball=BA.tolist()), neck=[[.02, 0, 1.40], [.10, 0, 1.92]], sway=.8,
        chain=dict(kind='tail', at=[-.25, 0, -1.75], dir=[-.80, 0, -.60], up=[.60, 0, -.80], len=9.3, n=16),
        hang=[dict(name='bladeL', on='handL', at=L_(hinge), jaw=2.5, ax=L_(ax)), dict(name='antL', on='head', at=[.60, .13, 3.05], x=.05, y=.10, z=.05, drag=-.3, rate=2.7),
              dict(name='foldL', on='chest', at=[-.28, .30, .95], x=.04, y=.08, z=.05, drag=.35, rate=2.3), dict(name='calfL', on='shL', at=L_(KN + unit(AN - KN) * .35), x=.03, y=.07, drag=.3, rate=2.0),
              *[dict(name=n, on='hips', at=[round(.24 * math.cos(RAD(a)), 3), round(.24 * math.sin(RAD(a)), 3), P[0][1]], drag=dr, rate=1.9 + .13 * i, ph=i * 1.1, **sway(a, .075)) for i, (n, a, w, P, dr) in enumerate(SKIRT)]],
        gear=dict(head=dict(t=[-.25, .70, .04], b=[.48, .37], c=.82, r=.70), sh=.5)))
    # the right arm holds its blade another way, so its hinge opens less far
    for h in F.rig['hang']:
        if h['name'] == 'bladeR': h['jaw'] = -.62
    H = F.headf; one = lambda f, *p: f([p])[0]; X, Y, Z = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1); T_ = F.tail

    def coloured(g, on=None):
        """A piece that carries a colour for every point (g.cc)."""
        F.add(g); o = F.out[-1]
        if len(g.cc) == len(o['v']): o['c'] = g.cc
        for q in getattr(g, 'veins', []): F.add(q)
    def lay(gs):
        for g in gs:
            coloured(g); q = g.flip(); q.cc = g.cc; q.veins = [v.flip() for v in getattr(g, 'veins', [])]; coloured(q)
    def petal(P, w, side, on, thick=.05, cup=.18, nu=17, nv=13, waist=.14, white=.66, green=.10, wave=.06, tip=.30):
        """A real petal along P: narrow at the root, widest past the middle, cupped across, wavy at the rim and drawn to a point. White heart, pink that runs in from the rim in streaks, green root."""
        C = spline(P, 41); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; side = np.asarray(side, float); S = side - T * (T @ side)[:, None]; S /= np.linalg.norm(S, axis=1)[:, None]; N = np.cross(T, S)
        def f(u, v):
            q = v * 40; i = min(int(q), 39); r = q - i; mix = lambda X: X[i] * (1 - r) + X[i + 1] * r; a = 2 * u - 1; W = w * (waist + (1 - waist) * math.sin(math.pi * min(1, .04 + v ** 1.1 * .74)) ** .9) * (1 if v < .62 else max(0, 1 - ((v - .62) / .3801) ** 1.9) ** .62 * .97 + .03)
            z = cup * W * (a * a - .35) - .035 * w * math.exp(-(a / .10) ** 2) * math.sin(math.pi * v) + .014 * math.cos(a * 14) * math.sin(math.pi * v) + wave * w * math.sin(v * 9 + a * 3) * a * a * v; return mix(C) + mix(S) * a * W + mix(N) * z + mix(T) * tip * w * (1 - abs(a)) ** 2 * v ** 6
        g = shell(f, nu, nv, thick, on=on)[0]; U, V = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(0, 1, nv), indexing='ij'); a, v = np.abs(U).ravel(), V.ravel(); run = np.where(np.arange(nu) % 2, .13, -.10)[:, None].repeat(nv, 1).ravel()
        pk = np.clip(.5 + 2.4 * (v ** 1.3 * .88 + a ** 2 * .34 * step(.10, .5, v) + run * v - white), 0, 1); gr = np.clip(.5 + 7 * (green + .10 * (1 - a) - v), 0, 1); c = np.zeros((len(v), 5)); c[:, 2] = gr; c[:, 0] = pk * (1 - gr); c[:, 1] = (1 - pk) * (1 - gr); g.cc = np.vstack([c, c])
        g.veins = [loft([f(.5 + k * .5 * (.25 + .75 * t), .05 + (.50 if k == 0 else .52) * t) for t in np.linspace(0, 1, 5)], [.055, .06, .05, .03, .008] if k == 0 else [.014, .020, .020, .016, .005], 4, 5, cap=0, col='acc' if k == 0 else 'main', on=on) for k in (-.45, 0, .45)]; return g

    # ---- body: hardly anything of it. Narrow shoulders, a small breast, a waist to close two hands round, and the neck
    trunk = [loft([(.04, 0, 1.45), (.08, 0, 1.12), (.12, 0, .72), (.08, 0, .20), (.02, 0, -.35), (.0, 0, -.85), (-.04, 0, -1.35), (-.14, 0, -1.9)], [(.17, .20), (.28, .46), (.36, .54), (.31, .43), (.21, .27), (.20, .25), (.34, .42), (.38, .46)], 24, 44, up=X, col='dark')]
    trunk += pair([loft([(.30, .16, .62), (.36, .24, .50), (.24, .30, .34)], [.17, .20, .12], 12, col='dark'), loft([(.04, .10, 1.28), (.06, .48, 1.16), F.sh], [.13, .15, .17], 12, col='dark')])
    neck = [loft([(.0, 0, 1.15), (.02, 0, 1.45), (.10, 0, 1.95), (.24, 0, 2.45), (.30, 0, 2.75)], [(.24, .28), (.19, .20), (.155, .16), (.16, .17), (.2, .22)], 16, 30, up=X, col='dark', on='neck')]
    arm = pair([loft([F.sh - Y * .25, F.sh, one(F.up, 0, 0, .55), one(F.up, 0, 0, 1.6), one(F.up, 0, 0, 2.4), F.el], [.17, .235, .205, .165, .165, .19], 14, 40, col='dark', on='armL'),
        loft(F.fo([(.0, 0, -.05), (.06, 0, .35), (.10, 0, .85), (.06, 0, 1.7), (0, 0, 2.45), (0, 0, 2.80)]), [(.19, .17), (.34, .20), (.38, .215), (.27, .17), (.17, .13), (.19, .12)], 16, 34, up=one(F.fo, 1, 0, 0) - F.el, col='dark', on='armL')])
    ABZ, ABR = [-.45, .4, 1.5, 2.9, 4.2, 5.4, 6.3], [(.32, .38), (.44, .50), (.55, .64), (.57, .66), (.44, .49), (.24, .27), (.05, .06)]
    belly = [loft(T_([(0, 0, z) for z in ABZ]), [(a * .93, b * .93) for a, b in ABR], 22, 40, up=F.cx, col='dark', on='tail')]
    fold = lambda P: P * np.c_[np.ones(len(P)), np.where(P[:, 1] < 0, -1, 1), np.ones(len(P))]
    def paint(P, N):
        Q = fold(P); w = (Q - F.el) @ F.dF; out = (Q[:, 1] > 1.6); fx = unit(one(F.fo, 1, 0, 0) - F.el); sd = np.where(P[:, 1] < 0, -1, 1); L = (P - F.c0) @ F.cd
        return [('main', out * step(.05, .45, sd * ((Q - F.el - np.outer(w, F.dF)) @ fx) / .34 + .15 * (sd < 0)) * (w > -.1) * (np.linalg.norm(Q - F.el - np.outer(w, F.dF), axis=1) < .42)), ('main', out * step(2.2, 2.7, w) * .999), ('main', step(.36, .22, np.linalg.norm(Q - F.el, axis=1))), ('main', (L > 0) * (np.abs(P[:, 1]) < .9) * (P[:, 2] < -1.5) * step(5.1, 5.7, L))]
    marks = [crease([(.34, 0, 1.0), (.48, 0, .62), (.40, 0, .1), (.24, 0, -.5)], .06, .045), both(crease([(.16, .04, 1.20), (.20, .30, 1.17), (.14, .66, 1.10)], .05, -.05)), both(crease([(.46, .06, .34), (.38, .32, .28), (.18, .46, .44)], .06, .05))] + [both(crease([(.36, .10, z), (.26, .30, z + .04), (.02, .42, z + .16)], .05, .03)) for z in (.05, -.18)]
    F.flesh(trunk + neck + arm + belly, vox=.045, smooth=3, tris=12000, paint=paint, marks=marks, soft=.22, long=.30)
    # ---- legs: two stilts with a real knee, pink at the joints, on feet like little hands
    leg = [loft([HIP + A(0, -.05, .15), HIP, HIP * .6 + KN * .4, KN * .85 + HIP * .15, KN], [.27, .30, .235, .165, .17], 16, 34, col='dark', on='legL'), loft([KN, KN * .85 + AN * .15, KN * .6 + AN * .4 - A(.06, 0, 0), KN * .12 + AN * .88, AN], [.17, .165, .175, .095, .095], 14, 34, col='dark', on='legL'), loft([AN, (AN + BA) / 2, BA], [.095, .10, .12], 12, 10, col='main', on='legL')]
    pinkleg = lambda P, N: [('main', np.maximum(step(.42, .22, np.linalg.norm(fold(P) - KN, axis=1)), step(AN[2] + .9, AN[2] + .3, P[:, 2])))]
    F.flesh(leg + [q.flip() for q in leg], vox=.04, smooth=2, tris=5600, paint=pinkleg, soft=.2, long=.30)
    toes = [horn([BA + A(-.05, 0, .02), BA + A(.26 * math.cos(b), .26 * math.sin(b), .03), BA + A(.50 * math.cos(b), .50 * math.sin(b), -.05), BA + A(.68 * math.cos(b), .68 * math.sin(b), -.20)], .10, 9, 12, col='main', on='legL', sharp=2.2) for b in (-.50, -.02, .50, 2.7)]
    cuff = lambda p, d, r, on, col='main', h=.10: lathe([(r * .7, -h), (r, -h * .7), (r * 1.10, 0), (r, h * .7), (r * .7, h)], p, d, 16, col=col, on=on)
    F.add(pair(toes + [cuff(KN + unit(KN - HIP) * -.10, KN - HIP, .185, 'thL', h=.09), cuff(KN + unit(AN - KN) * .14, AN - KN, .185, 'shL', h=.09)] + [cuff(AN + (BA - AN) * q, BA - AN, .115, 'ftL', h=.055) for q in (.12, .42, .72)] + [cuff(F.el + F.dU * -.16, F.dU, .20, 'upL', h=.08), cuff(F.el + F.dF * .10, F.dF, .215, 'foL', 'acc', .07)]))
    s1 = unit(AN - KN); lay([petal([KN + s1 * .40 + A(-.10, .02, 0), KN + s1 * .95 + A(-.42, .10, 0), KN + s1 * 1.6 + A(-.66, .16, 0), KN + s1 * 2.25 + A(-.45, .12, 0)], .42, (.9, -.10, .3), 'calfL', cup=.14, waist=.12, white=.80)])
    # ---- the forearm's two rows of spines, longest by the elbow
    for q in (1, -1):                                                       # the right arm is held out palm down, so its spines and its blade are on the other side
        sp = [loft(F.fo([(q * (-.20 + .10 * i / 8), s * .10, .30 + i * .27), (q * (-.20 + .10 * i / 8 - l * .6), s * .15, .34 + i * .27), (q * (-.20 + .10 * i / 8 - l), s * .16, .43 + i * .27)]), [.055, .04, .005], 6, 4, cap=0, col='acc', on='foL') for i, l in enumerate((.34, .42, .36, .44, .32, .36, .26, .28, .20)) for s in (-1, 1)]
        F.add(sp if q > 0 else [g.flip() for g in sp])
    # ---- the last piece of the arm: a toothed shank on a pin and the long sickle grown from it. Drawn straight out, then folded back by `turn` about the pin
    e0 = one(F.fo, 0, 0, 0); FX, FY, FZ = (one(F.fo, *e) - e0 for e in np.eye(3))
    def blade(turn, on, right):
        m = -1 if right else 1; c, s = math.cos(RAD(turn)), math.sin(RAD(turn)); B = lambda *P: F.fo([(m * (x * c - z * s), y, 2.78 + x * s + z * c) for x, y, z in P]); up = one(F.fo, m * c, 0, s) - e0; g = []
        shank = loft(B((.02, 0, -.12), (.03, 0, .25), (.05, 0, .8), (.02, 0, 1.45), (-.04, 0, 1.98)), [(.13, .09), (.20, .11), (.215, .11), (.16, .09), (.10, .07)], 14, 26, up=up, sec='keel', col='main', on=on); q = (shank.v - B((0, 0, 0))[0]) @ up; w = np.where(q < -.01, 1., 0.); cc = np.zeros((len(q), 5)); cc[:, 0] = 1 - w; cc[:, 1] = w; shank.cc = cc
        g += [loft(B((-.10, k * .06, .28 + i * .19), (-.10 - l * .6, k * .09, .32 + i * .19), (-.10 - l, k * .09, .40 + i * .19)), [.045, .032, .004], 6, 4, cap=0, col='acc', on=on) for i, l in enumerate((.20, .26, .22, .28, .20, .24, .18, .15)) for k in (-1, 1)]
        P = B((-.04, 0, 1.80), (-.03, 0, 2.15), (-.08, 0, 2.70), (-.26, 0, 3.25), (-.60, 0, 3.72)); g += [loft(P, [(.085, .055), (.135, .045), (.12, .035), (.08, .024), (.006, .004)], 10, 28, up=up, sec='lens', cap=0, col='acc', on=on), horn(B((.06, 0, 1.75), (.12, 0, 2.05), (.02, 0, 2.38)), .085, 8, 8, col='main', on=on)]
        g += [lathe([(.05, -.20), (.13, -.19), (.15, -.14), (.15, .14), (.13, .19), (.05, .20)], B((0, 0, 0))[0], FY, 14, col='main', on=on), lathe([(.02, -.225), (.07, -.215), (.07, .215), (.02, .225)], B((0, 0, 0))[0], FY, 10, col='acc', on=on)]
        if right: k = shank.cc; shank = shank.flip(); shank.cc = k; g = [q.flip() for q in g]
        coloured(shank); F.add(g)
    blade(166, 'bladeL', False); blade(42, 'bladeL', True)
    # ---- the skirt
    side_ = lambda a: (-math.sin(a), math.cos(a), 0); ray = lambda a, L: [(r * math.cos(a) - .02, r * math.sin(a), z) for r, z in L]
    for n, a, w, P, _ in SKIRT:
        lower = n.startswith('low'); g = petal(ray(RAD(a), P), w, side_(RAD(a)), n, cup=-.24 if not lower else -.18, white=.75 if not lower else .69, green=.12 if not lower else .04, waist=.20, wave=.08, nv=15)
        lay([g]) if n.endswith('L') else coloured(g)
    lay([petal(ray(RAD(a), [(.16, -.92), (.46, -.62), (.84, -.60), (1.16, -.92)]), .27, side_(RAD(a)), 'hips', cup=-.2, nu=11, nv=9, waist=.25, white=.84, green=.30) for a in (24, 72, 122, 164)])
    # ---- over the shoulders two small petals, and down the back what is left of wings
    lay([petal([(-.06, .34, 1.20), (-.06, .74, 1.42), (-.08, 1.14, 1.34), (-.12, 1.46, 1.02)], .24, X, 'halfL', white=.78, nu=11, nv=9), petal([(-.24, .24, 1.02), (-.52, .46, .75), (-.70, .60, .0), (-.72, .66, -.72)], .30, (.2, 1, .1), 'foldL', white=.82, nu=13), petal([(-.24, .12, .95), (-.55, .18, .55), (-.78, .22, -.3), (-.86, .24, -1.0)], .26, (0, 1, 0), 'foldL', white=.72, nu=13)])
    # ---- the calyx: green sepals round the root of the neck, and the little gold sun that pins them
    for q in (0, 45, 90, 135, 180):
        c, k = math.cos(RAD(q)), math.sin(RAD(q)); g = loft([(.06 + .15 * c, .16 * k, 1.86), (.04 + .21 * c, .23 * k, 1.58), (.04 + .33 * c, .42 * k, 1.32), (.05 + .46 * c, .60 * k, 1.08)], [(.03, .09), (.04, .15), (.04, .12), (.006, .01)], 10, 12, up=(c, k, .6), sec='lens', cap=.2, col='acc', on='neck:.3+chest:.7'); F.add(g if q in (0, 180) else pair(g))
    sun = [lathe([(.02, .11), (.11, .09), (.15, .03), (.15, -.06), (.02, -.08)], (.50, 0, 1.0), (1, 0, .35), 16, col='steel', on='chest')] + [horn([(.49, .12 * math.cos(a), 1.0 + .12 * math.sin(a)), (.51, .27 * math.cos(a), 1.0 + .27 * math.sin(a))], .05, 5, 3, col='steel', on='chest') for a in np.linspace(0, 2 * math.pi, 9)[:-1]]
    F.add(lathe([(.02, .14), (.05, .13), (.07, .08)], (.50, 0, 1.0), (1, 0, .35), 12, col='glow', on='chest'))
    for g in sun: F.add(g); F.out[-1]['u'][:] = .60; F.out[-1]['z'][:] = 0
    # ---- the abdomen's plates, each lapping the next, a thin pink lip on each
    cut = np.linspace(.15, 5.6, 8); W = lambda l: np.interp(l, ABZ, [r[1] for r in ABR]); D = lambda l: np.interp(l, ABZ, [r[0] for r in ABR])
    for i in range(7):
        def f(u, v): l = cut[i] - .08 + (cut[i + 1] - cut[i] + .16) * v; a = (2 * u - 1) * RAD(128); k = (.13 if i == 0 else .06 if i == 1 else .03) + .06 * v ** 1.5; return T_([(-(D(l) + k) * math.cos(a), (W(l) + k) * math.sin(a), l + .10 * math.cos(a) * v)])[0]
        g = shell(f, 17, 6, .06, on='tail')[0]; v = np.tile(np.tile(np.linspace(0, 1, 6), 17), 2); pk = np.clip(.5 + 5 * (v - (.86 if i < 5 else .55 if i < 6 else .1)), 0, 1); g.cc = np.zeros((len(v), 5)); g.cc[:, 0] = pk; g.cc[:, 1] = 1 - pk; coloured(g)
    # ---- and off the end of it a wisp, like scent or smoke, in three thin strands
    for k, (y, r, l) in enumerate(((0, .17, 9.1), (.16, .10, 8.0), (-.15, .09, 7.5))):
        zs = np.linspace(5.7, l, 7); F.add(loft(T_([(.16 * math.sin(i * 1.5 + k * 2) * i / 4, y * (1 + i * .25) + .13 * math.sin(i * 1.7 + k) * i / 4, z) for i, z in enumerate(zs)]), [(r * q, r * q * .6) for q in (.6, 1, 1.1, .9, .65, .38, .04)], 8, 26, up=F.cx, cap=0, col='main' if k == 1 else 'dark', on='tail'))
    # ---- the head: a small heart of a face, eyes at its corners, tall and leaning out under a hard lid
    face = [loft(H([(.46, 0, -.62), (.38, 0, -.30), (.24, 0, .08), (.06, 0, .40)]), [(.08, .08), (.16, .18), (.27, .44), (.22, .46)], 22, 20, up=X, col='dark', on='head')] + pair([loft(H([(.14, .22, .14), (.08, .46, .34), (.0, .62, .56)]), [.20, .24, .16], 14, col='dark', on='head')])
    F.flesh(face, vox=.035, smooth=2, tris=2400, long=.3, paint=lambda P, N: [('main', step(.30, .46, P[:, 2] - F.hd[2] + .25 * np.abs(P[:, 1]))), ('main', step(.05, .02, np.abs(np.abs(P[:, 1]) - .10 - .20 * (P[:, 2] - F.hd[2]))) * step(-.05, .10, P[:, 2] - F.hd[2]) * (N[:, 0] > .2) * .999)], marks=[both(crease(H([(.50, .05, -.44), (.36, .20, -.34), (.18, .32, -.10)]), .035, .035))])
    c, rr, E = one(H, .20, .62, .32), A(.25, .24, .38), rot(-30, 12, 0); p = unit(A(.34, -.52, .80)); q1 = unit(np.cross(p, [1, 0, 0])); q2 = np.cross(p, q1)
    lid = lambda u, v: c + E @ ((p * math.cos(.05 + v * .98) + (q1 * math.cos(u * 2 * math.pi) + q2 * math.sin(u * 2 * math.pi)) * math.sin(.05 + v * .98)) * (rr * 1.13 + .03 * v))
    F.add(pair([ball(one(H, .08, .58, .38), (.27, .23, .44), rot(-30, 8, 0), 'main', 'head', 18), ball(c, rr, E, 'glow', 'head', 18)] + shell(lid, 18, 5, .06, col='main', on='head', closed=True) + [
        loft(H([(-.02, .76, .62), (-.06, .87, .82), (-.14, .98, 1.10)]), [.10, .055, .010], 8, 6, cap=0, col='acc', on='head'), loft(H([(.42, .08, .18), (.46, .30, .38), (.38, .58, .66), (.06, .86, .92)]), [(.04, .06), (.055, .11), (.05, .10), (.01, .02)], 10, 12, col='main', on='head'),
        loft(H([(.43, .05, -.52), (.50, .11, -.68), (.47, .03, -.88)]), [.045, .05, .010], 8, 8, col='main', on='head'), horn(H([(.30, .12, .38), (.44, .20, 1.0), (.36, .42, 1.75), (-.04, .72, 2.45)]), .034, 7, 18, 'acc', 'antL', 3)]))
    F.add(loft(H([(.28, 0, .42), (.18, 0, .64), (-.02, 0, .84)]), [(.06, .13), (.05, .09), (.01, .02)], 10, 8, col='main', on='head'))
    return F
