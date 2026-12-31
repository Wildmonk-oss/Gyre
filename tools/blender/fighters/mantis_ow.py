"""Petal Edge: an orchid mantis (Hymenopus coronatus) that fights like a sword dancer.
From life: a small triangular face, widest at the top where the tall eyes rise to a point; a long slender neck with a green crescent at its root; forelegs of a slim
upper arm, a forearm with two rows of spines, and a last piece that shuts on it like a jackknife and ends in a sickle; an abdomen of lapping plates that curls up
behind. She stands very tall on two thin legs out of a skirt of orchid petals, every one of which hangs by itself. White hearts (`dark`), pink rims (`main`), green
(`acc`) where a flower is green: at the root. Her right blade hangs open, her left is folded."""
from kit import *
from kit import crisp
import chunky as ch

HIP, KN, AN, BA = A(-.05, .40, -1.60), A(1.30, 1.50, -3.95), A(-.26, 2.36, -6.55), A(.12, 2.52, -7.22)
RAD = math.radians
FOLD = 138       # degrees the left blade lies folded back on the forearm, on the side its spines are. Its hinge (bladeL jaw 3.28) swings it the short way round to stand about 34 past straight on the other side when she strikes, where it always stood: the reach of her blows hangs on that
# the skirt: name, degrees round from the front, how wide, the line from the waist out and down (radius, height), how it swings
OUT, LONG = [(.20, -1.12), (.82, -.94), (1.52, -1.34), (2.16, -2.28)], [(.20, -1.34), (.86, -1.56), (1.54, -2.48), (2.24, -3.80)]
SKIRT = [('petAL', 40, .74, OUT, .30), ('petBL', 92, .76, OUT, .45), ('petCL', 145, .74, OUT, .55), ('petF', 0, .44, [(.22, -1.14), (.58, -1.10), (.86, -1.65), (1.02, -2.70)], .25), ('petB', 180, .66, OUT, .6),
         ('lowAL', 82, .60, LONG, .35), ('lowBL', 124, .66, LONG, .5), ('lowCL', 164, .60, LONG, .6), ('lowF', 0, .50, [(.18, -1.36), (.45, -1.55), (.62, -2.6), (.55, -3.95)], .2)]

TIP = lambda n: n[:-1] + '2' + n[-1] if n[-1] in 'LR' else n + '2'

def build():
    base = dict(u=2.7, f=2.85, sh=[.10, .85, .95], rest=[1.7, 3.0, -2.1], head=[.30, 2.62]); G = Fighter('x', dict(base, r0=.3, r1=.3)); L_ = lambda v: [round(float(q), 4) for q in v]
    ax = unit(G.fo([(0, 1, 0)])[0] - G.el); hinge = G.fo([(0, 0, 2.78)])[0]; M_ = A(1, -1, 1); sway = lambda a, k: dict(x=round(-k * math.sin(RAD(a)), 3), y=round(k * math.cos(RAD(a)), 3))
    F = Fighter('mantis', dict(base, feet=.45, tall=1.05, aside=6.6, wide=1.12, whirl=.5, panel=.86, r0=.26, r1=.24, r2=.20, hr=.30, tor=dict(w=.75, d=.6, h=2.6),
        stance=[.0, .18, 0, 7.75, [2.3, -4.0, 5.1], [1.9, 2.9, 9.5], .02],
        spine=[[-.05, 0, -1.55], [0, 0, -.5]], legs=dict(hip=HIP.tolist(), knee=KN.tolist(), ankle=AN.tolist(), ball=BA.tolist()), neck=[[.02, 0, 1.40], [.10, 0, 1.92]], sway=.8,
        chain=dict(kind='tail', at=[-.25, 0, -1.75], dir=[-.80, 0, -.60], up=[.60, 0, -.80], len=9.3, n=16),
        hang=[dict(name='bladeL', on='handL', at=L_(hinge), jaw=3.28, ax=L_(ax)), dict(name='antL', on='head', at=[.60, .13, 3.05], x=.05, y=.10, z=.05, drag=-.3, rate=2.7),
              dict(name='foldL', on='chest', at=[-.28, .30, .95], x=.04, y=.08, z=.05, drag=.35, rate=2.3), dict(name='calfL', on='shL', at=L_(KN + unit(AN - KN) * .35), x=.03, y=.07, drag=.3, rate=2.0),
              *[dict(name=n, on='hips', at=[round(.24 * math.cos(RAD(a)), 3), round(.24 * math.sin(RAD(a)), 3), P[0][1]], drag=dr, rate=1.9 + .13 * i, ph=i * 1.1, **sway(a, .075)) for i, (n, a, w, P, dr) in enumerate(SKIRT)],
              *[dict(name=TIP(n), on=n, at=[round(P[2][0] * math.cos(RAD(a)) - .02, 3), round(P[2][0] * math.sin(RAD(a)), 3), P[2][1]], drag=dr * 1.4, rate=1.9 + .13 * i, ph=i * 1.1 - .9, **sway(a, .11)) for i, (n, a, w, P, dr) in enumerate(SKIRT)]],      # and each petal bends again past its middle, later and further than its root
        gear=dict(head=dict(t=[-.25, .70, .04], b=[.48, .37], c=.82, r=.70), sh=.5)))
    # the right arm holds its blade another way, so its hinge opens less far
    for h in F.rig['hang']:
        if h['name'] == 'bladeR': h['jaw'] = -.62
    HK = 1.15; H = lambda P: np.atleast_2d(np.asarray(P, float)) * HK + F.hd; one = lambda f, *p: f([p])[0]; X, Y, Z = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1); T_ = F.tail

    def coloured(g, on=None):
        """A piece that carries a colour for every point (g.cc)."""
        F.add(g); o = F.out[-1]
        if len(g.cc) == len(o['v']): o['c'] = g.cc
        for q in getattr(g, 'veins', []): F.add(q)
    def lay(gs):
        for g in gs:
            coloured(g); q = g.flip(); q.cc = g.cc; q.veins = [v.flip() for v in getattr(g, 'veins', [])]; coloured(q)
    def petal(P, w, side, on, thick=.12, cup=.18, nu=17, nv=13, waist=.14, white=.66, green=.10, wave=.03, tip=.30):
        """A real petal along P: narrow at the root, widest past the middle, cupped across, wavy at the rim and drawn to a point. White heart, pink that runs in from the rim in streaks, green root."""
        C = spline(P, 41); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; side = np.asarray(side, float); S = side - T * (T @ side)[:, None]; S /= np.linalg.norm(S, axis=1)[:, None]; N = np.cross(T, S)
        def f(u, v):
            q = v * 40; i = min(int(q), 39); r = q - i; mix = lambda X: X[i] * (1 - r) + X[i + 1] * r; a = 2 * u - 1; W = w * (waist + (1 - waist) * math.sin(math.pi * min(1, .04 + v ** 1.1 * .74)) ** .9) * (1 if v < .62 else max(0, 1 - ((v - .62) / .3801) ** 1.9) ** .62 * .97 + .03)
            z = cup * W * (a * a - .35) - .035 * w * math.exp(-(a / .10) ** 2) * math.sin(math.pi * v) + .012 * math.cos(a * 12) * math.sin(math.pi * v) + wave * w * math.sin(v * 9 + a * 3) * a * a * v; return mix(C) + mix(S) * a * W + mix(N) * z + mix(T) * tip * w * (1 - abs(a)) ** 2 * v ** 6
        g = shell(f, nu, nv, thick, on=on)[0]; U, V = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(0, 1, nv), indexing='ij'); a, v = np.abs(U).ravel(), V.ravel(); run = np.array([.17, -.13, .08, -.17])[np.arange(nu) % 4][:, None].repeat(nv, 1).ravel()      # the pink runs in from the rim in streaks of uneven length, so the rim fades instead of ending in a band
        pk = np.clip(.5 + 2.4 * (v ** 1.3 * .88 + a ** 2 * .34 * step(.10, .5, v) + run * v - white), 0, 1); gr = np.clip(.5 + 7 * (green + .10 * (1 - a) - v), 0, 1); c = np.zeros((len(v), 5)); c[:, 2] = gr; c[:, 0] = pk * (1 - gr); c[:, 1] = (1 - pk) * (1 - gr); g.cc = np.vstack([c, c])
        g.veins = [loft([f(.5 + k * .5 * (.25 + .75 * t), .05 + (.50 if k == 0 else .56) * t) for t in np.linspace(0, 1, 5)], [.085, .10, .08, .05, .010] if k == 0 else [r * thick / .12 for r in (.066, .078, .074, .066, .010)], 6 if k == 0 else 4, 6, cap=0, col='acc' if k == 0 else 'main', on=on) for k in (-.46, 0, .46)]; return g

    # ---- body: hardly anything of it. Narrow shoulders, a small breast, a waist to close two hands round, and the neck
    trunk = [loft([(.04, 0, 1.45), (.08, 0, 1.12), (.12, 0, .72), (.08, 0, .20), (.02, 0, -.35), (.0, 0, -.85), (-.04, 0, -1.35), (-.14, 0, -1.9)], [(.21, .25), (.33, .56), (.43, .64), (.37, .50), (.26, .33), (.25, .31), (.40, .50), (.44, .54)], 24, 44, up=X, col='dark')]
    trunk += pair([loft([(.30, .16, .62), (.36, .24, .50), (.24, .30, .34)], [.17, .20, .12], 12, col='dark'), loft([(.04, .10, 1.28), (.06, .48, 1.16), F.sh], [.13, .15, .17], 12, col='dark')])
    neck = [loft([(.0, 0, 1.15), (.02, 0, 1.45), (.10, 0, 1.95), (.24, 0, 2.45), (.30, 0, 2.75)], [(.30, .34), (.25, .26), (.21, .22), (.22, .23), (.26, .28)], 16, 30, up=X, col='dark', on='neck')]
    arm = pair([loft([F.sh - Y * .25, F.sh, one(F.up, 0, 0, .55), one(F.up, 0, 0, 1.6), one(F.up, 0, 0, 2.4), F.el], [.22, .32, .28, .23, .23, .26], 14, 40, col='dark', on='armL'),
        loft(F.fo([(.0, 0, -.05), (.06, 0, .35), (.10, 0, .85), (.06, 0, 1.7), (0, 0, 2.45), (0, 0, 2.80)]), [(.26, .23), (.46, .28), (.52, .30), (.38, .24), (.24, .19), (.26, .18)], 16, 34, up=one(F.fo, 1, 0, 0) - F.el, col='dark', on='armL')])
    ABZ, ABR = [-.45, .4, 1.5, 2.9, 4.2, 5.4, 6.3], [(.32, .38), (.44, .50), (.55, .64), (.57, .66), (.44, .49), (.24, .27), (.05, .06)]
    belly = [loft(T_([(0, 0, z) for z in ABZ]), [(a * .93, b * .93) for a, b in ABR], 22, 40, up=F.cx, col='dark', on='tail')]
    fold = lambda P: P * np.c_[np.ones(len(P)), np.where(P[:, 1] < 0, -1, 1), np.ones(len(P))]
    def paint(P, N):
        Q = fold(P); w = (Q - F.el) @ F.dF; out = (Q[:, 1] > 1.6); fx = unit(one(F.fo, 1, 0, 0) - F.el); sd = -np.ones(len(P)); L = (P - F.c0) @ F.cd      # both forearms are pink on the side away from their spines
        return [('main', out * step(.05, .45, sd * ((Q - F.el - np.outer(w, F.dF)) @ fx) / .46 + .15 * (sd < 0)) * (w > -.1) * (np.linalg.norm(Q - F.el - np.outer(w, F.dF), axis=1) < .58)), ('main', out * step(2.2, 2.7, w) * .999), ('main', step(.46, .30, np.linalg.norm(Q - F.el, axis=1))), ('main', (L > 0) * (np.abs(P[:, 1]) < .9) * (P[:, 2] < -1.5) * step(5.1, 5.7, L))]
    marks = [crease([(.34, 0, 1.0), (.48, 0, .62), (.40, 0, .1), (.24, 0, -.5)], .06, .045), both(crease([(.16, .04, 1.20), (.20, .30, 1.17), (.14, .66, 1.10)], .05, -.05)), both(crease([(.46, .06, .34), (.38, .32, .28), (.18, .46, .44)], .06, .05))] + [both(crease([(.36, .10, z), (.26, .30, z + .04), (.02, .42, z + .16)], .05, .03)) for z in (.05, -.18)]
    F.kind = 'shell'                                                        # what these surfaces are made of: she is lacquered chitin all over, and her petals are soft
    F.flesh(trunk + neck + arm + belly, vox=.045, smooth=3, tris=12000, paint=paint, marks=marks, soft=.22, long=.30)
    # the lines of her shell, cut crisp on the smooth skin: each a thin hard ridge that lies on the skin and bends with it
    def seams(L, w=.03, h=.032, col='main', n=17, **k):
        sk = F.out[-1]; BT = BVHTree.FromPolygons(sk['v'].tolist(), sk['t'].tolist()); n0 = len(F.out)
        for P in L:
            R = [BT.find_nearest(Vector(q)) for q in spline(np.array(P, float), n)]; F.add(ch.rib_ow([np.array(r[0]) + np.array(r[1]) * .012 for r in R], [np.array(r[1]) for r in R], w, h, col, 'chest', sink=.03, hard=0, **k))
        for q in F.out[n0:]:
            for i, p in enumerate(q['v'].tolist()): t = sk['t'][BT.find_nearest(Vector(p))[2]]; d = 1 / (np.linalg.norm(sk['v'][t] - p, axis=1) + 1e-3); q['w'][i] = (sk['w'][t] * d[:, None]).sum(0) / d.sum()
    mir = lambda P: [P, [(x, -y, z) for x, y, z in P]]
    seams([[(.56, 0, .74), (.58, 0, .45), (.50, 0, .05), (.36, 0, -.40), (.30, 0, -.80)], [(-.34, 0, 1.10), (-.36, 0, .55), (-.30, 0, 0), (-.26, 0, -.55)]] + mir([(.30, .05, 1.24), (.34, .30, 1.20), (.24, .62, 1.10)]) + mir([(.54, .05, .36), (.46, .30, .28), (.22, .50, .44)])
        + [q for z in (.06, -.16, -.38) for q in mir([(.44, .07, z), (.34, .26, z + .04), (.06, .42, z + .17)])])
    seams([[(.01 + .40 * math.cos(a), .46 * math.sin(a), z + .05 * math.cos(a)) for a in np.linspace(0, 2 * math.pi, 9)] for z in (-.62, 1.52)], w=.04, h=.04, n=33, ends=0)      # the waist, and the root of the neck
    # ---- legs: two stilts with a real knee, pink at the joints, on feet like little hands
    leg = [loft([HIP + A(0, -.05, .15), HIP, HIP * .6 + KN * .4, KN * .85 + HIP * .15, KN], [.36, .40, .32, .24, .24], 16, 34, col='dark', on='legL'), loft([KN, KN * .85 + AN * .15, KN * .6 + AN * .4 - A(.06, 0, 0), KN * .12 + AN * .88, AN], [.24, .23, .24, .15, .15], 14, 34, col='dark', on='legL'), loft([AN, (AN + BA) / 2, BA], [.15, .15, .17], 12, 10, col='main', on='legL')]
    pinkleg = lambda P, N: [('main', np.maximum(step(.54, .30, np.linalg.norm(fold(P) - KN, axis=1)), step(AN[2] + .9, AN[2] + .3, P[:, 2])))]
    F.flesh(leg + [q.flip() for q in leg], vox=.04, smooth=2, tris=5600, paint=pinkleg, soft=.2, long=.30)
    toes = [horn([BA + A(-.05, 0, .02), BA + A(.26 * math.cos(b), .26 * math.sin(b), .03), BA + A(.50 * math.cos(b), .50 * math.sin(b), -.05), BA + A(.68 * math.cos(b), .68 * math.sin(b), -.20)], .155, 10, 12, col='main', on='legL', sharp=2.2) for b in (-.50, -.02, .50, 2.7)]
    for g in toes: g.mat = 'claw'
    cuff = lambda p, d, r, on, col='main', h=.10: crisp(lathe([(r * .72, -h), (r * 1.04, -h * .86), (r * 1.12, -h * .34), (r * 1.12, h * .34), (r * 1.04, h * .86), (r * .72, h)], p, d, 16, col=col, on=on), h * .12, 1)      # a band with a flat face and cut edges, not a ring of dough
    F.add(pair(toes + [cuff(KN + unit(KN - HIP) * -.10, KN - HIP, .27, 'thL', h=.13), cuff(KN + unit(AN - KN) * .16, AN - KN, .27, 'shL', h=.13)] + [cuff(AN + (BA - AN) * q, BA - AN, .18, 'ftL', h=.085) for q in (.18, .62)] + [cuff(F.el + F.dU * -.20, F.dU, .28, 'upL', h=.12), cuff(F.el + F.dF * .12, F.dF, .30, 'foL', 'acc', .11)]))
    F.kind = 'skin'                                                         # petals: soft, matte, the light goes a little way into them
    s1 = unit(AN - KN); lay([petal([KN + s1 * .40 + A(-.10, .02, 0), KN + s1 * .95 + A(-.42, .10, 0), KN + s1 * 1.6 + A(-.66, .16, 0), KN + s1 * 2.25 + A(-.45, .12, 0)], .42, (.9, -.10, .3), 'calfL', cup=.14, waist=.12, white=.80)])
    # ---- the forearm's two rows of spines, longest by the elbow
    F.kind = 'horn'
    for q in (1, -1):                                                       # the right arm is held out palm down, so its spines and its blade are on the other side
        sp = [loft(F.fo([(-(-.30 + .14 * i / 5), s * .15, .40 + i * .37), (-(-.30 + .14 * i / 5 - l * .6), s * .22, .45 + i * .37), (-(-.30 + .14 * i / 5 - l), s * .24, .57 + i * .37)]), [.10, .07, .006], 6, 5, cap=0, col='acc', on='foL') for i, l in enumerate((.46, .56, .60, .52, .44, .34)) for s in (-1, 1)]
        F.add(sp if q > 0 else [g.flip() for g in sp])
    # ---- the last piece of the arm: a toothed shank on a pin and the long sickle grown from it. Drawn straight out, then folded back by `turn` about the pin
    e0 = one(F.fo, 0, 0, 0); FX, FY, FZ = (one(F.fo, *e) - e0 for e in np.eye(3))
    def blade(turn, on, right):
        m = -1; c, s = math.cos(RAD(turn)), math.sin(RAD(turn)); B = lambda *P: F.fo([(m * (x * c - z * s), y, 2.78 + x * s + z * c) for x, y, z in P]); up = one(F.fo, m * c, 0, s) - e0; g = []
        shank = loft(B((.02, 0, -.12), (.03, 0, .25), (.05, 0, .8), (.02, 0, 1.45), (-.04, 0, 1.98)), [(.19, .13), (.29, .16), (.31, .16), (.23, .13), (.15, .10)], 14, 26, up=up, sec='keel', col='main', on=on); q = (shank.v - B((0, 0, 0))[0]) @ up; w = np.where(q < -.01, 1., 0.); cc = np.zeros((len(q), 5)); cc[:, 0] = 1 - w; cc[:, 1] = w; shank.cc = cc
        g += [loft(B((-.16, k * .09, .30 + i * .27), (-.16 - l * .6, k * .13, .35 + i * .27), (-.16 - l, k * .13, .45 + i * .27)), [.08, .055, .006], 6, 5, cap=0, col='acc', on=on) for i, l in enumerate((.28, .36, .38, .34, .28, .20)) for k in (-1, 1)]
        P = B((-.04, 0, 1.80), (-.03, 0, 2.15), (-.08, 0, 2.70), (-.26, 0, 3.25), (-.60, 0, 3.72)); g += [loft(P, [(.16, .10), (.30, .09), (.27, .075), (.17, .05), (.008, .006)], 10, 28, up=up, sec='lens', cap=0, col='acc', on=on), crisp(loft(B((-.17, 0, 1.94), (-.31, 0, 2.18), (-.33, 0, 2.70), (-.42, 0, 3.22), (-.615, 0, 3.73)), [(.09, .062), (.14, .075), (.13, .066), (.09, .048), (.008, .005)], 6, 16, up=up, sec='lens', cap=0, col='dark', on=on), .014, 1),      # the cutting edge: a pale hard strip that stands proud of the green all along the inside of the curve
 horn(B((.06, 0, 1.75), (.12, 0, 2.05), (.02, 0, 2.38)), .13, 8, 8, col='main', on=on)]
        g += [lathe([(.07, -.27), (.19, -.26), (.23, -.18), (.23, .18), (.19, .26), (.07, .27)], B((0, 0, 0))[0], FY, 14, col='main', on=on), lathe([(.03, -.31), (.11, -.295), (.11, .295), (.03, .31)], B((0, 0, 0))[0], FY, 10, col='acc', on=on)]
        for q in g[:12] + [g[13], g[14]]: q.mat = 'horn'                       # its teeth, its cutting edge and its spur are horn; the rest is shell
        if right: k = shank.cc; shank = shank.flip(); shank.cc = k; g = [q.flip() for q in g]
        coloured(shank); F.add(g)
    F.kind = 'shell'
    blade(FOLD, 'bladeL', False); blade(42, 'bladeL', True)      # the left one is folded, but not shut: it stands off the forearm far enough to be seen for what it is
    # ---- the skirt
    F.kind = 'skin'
    side_ = lambda a: (-math.sin(a), math.cos(a), 0); ray = lambda a, L: [(r * math.cos(a) - .02, r * math.sin(a), z) for r, z in L]
    for n, a, w, P, _ in SKIRT:
        lower = n.startswith('low'); g = petal(ray(RAD(a), P), w, side_(RAD(a)), n, cup=-.24 if not lower else -.18, white=.80 if not lower else .74, green=.12 if not lower else .04, waist=.20, wave=.04, nu=25, nv=23)
        n0 = len(F.out); lay([g]) if n.endswith('L') else coloured(g)
        for q in F.out[n0:]:                                                 # shared out down its length between its root joint and its tip joint, so it curls instead of swinging like a board
            b = F.bones[int(q['w'].sum(0).argmax())]
            if b[:3] in ('pet', 'low'): t = np.clip((P[1][1] - q['v'][:, 2]) / (P[1][1] - P[3][1]), 0, 1); t = t * t * (3 - 2 * t) * .9; q['w'][:] = 0; q['w'][:, F.ix[b]] = 1 - t; q['w'][:, F.ix[TIP(b)]] = t
    lay([petal(ray(RAD(a), [(.16, -.92), (.46, -.62), (.84, -.60), (1.16, -.92)]), .27, side_(RAD(a)), 'hips', cup=-.2, nu=11, nv=9, waist=.25, white=.84, green=.30) for a in (24, 72, 122, 164)])
    # ---- over the shoulders two small petals, and down the back what is left of wings
    lay([petal([(-.06, .34, 1.20), (-.06, .74, 1.42), (-.08, 1.14, 1.34), (-.12, 1.46, 1.02)], .24, X, 'halfL', white=.78, nu=11, nv=9), petal([(-.24, .24, 1.02), (-.52, .46, .75), (-.70, .60, .0), (-.72, .66, -.72)], .30, (.2, 1, .1), 'foldL', white=.82, nu=13), petal([(-.24, .12, .95), (-.55, .18, .55), (-.78, .22, -.3), (-.86, .24, -1.0)], .26, (0, 1, 0), 'foldL', white=.72, nu=13)])
    # ---- the calyx: green sepals round the root of the neck, and the little gold sun that pins them
    for q in (0, 45, 90, 135, 180):
        c, k = math.cos(RAD(q)), math.sin(RAD(q)); g = loft([(.06 + .15 * c, .16 * k, 1.86), (.04 + .21 * c, .23 * k, 1.58), (.04 + .33 * c, .42 * k, 1.32), (.05 + .46 * c, .60 * k, 1.08)], [(.06, .12), (.085, .21), (.075, .17), (.008, .012)], 10, 12, up=(c, k, .6), sec='lens', cap=.2, col='acc', on='neck:.3+chest:.7'); F.add(g if q in (0, 180) else pair(g))
    F.kind = 'metal'
    sun = [lathe([(.03, .15), (.15, .12), (.21, .04), (.21, -.08), (.03, -.10)], (.57, 0, 1.0), (1, 0, .35), 18, col='steel', on='chest')] + [horn([(.56, .16 * math.cos(a), 1.0 + .16 * math.sin(a)), (.59, .40 * math.cos(a), 1.0 + .40 * math.sin(a))], .09, 6, 4, col='steel', on='chest') for a in np.linspace(0, 2 * math.pi, 7)[:-1] + .52]
    F.kind = 'gem'; F.add(lathe([(.02, .19), (.08, .18), (.11, .11)], (.57, 0, 1.0), (1, 0, .35), 12, col='glow', on='chest')); F.kind = 'metal'
    for g in sun: F.add(g); F.out[-1]['u'][:] = .60; F.out[-1]['z'][:] = 0
    # ---- the abdomen's plates, each lapping the next, a thin pink lip on each
    F.kind = 'shell'
    cut = np.linspace(.15, 5.6, 6); W = lambda l: np.interp(l, ABZ, [r[1] for r in ABR]); D = lambda l: np.interp(l, ABZ, [r[0] for r in ABR])
    for i in range(5):
        def f(u, v): l = cut[i] - .08 + (cut[i + 1] - cut[i] + .16) * v; a = (2 * u - 1) * RAD(128); k = (.17 if i == 0 else .11 if i == 1 else .08) + .08 * v ** 1.5; return T_([(-(D(l) + k) * math.cos(a), (W(l) + k) * math.sin(a), l + .10 * math.cos(a) * v)])[0]
        g = shell(f, 17, 12, .16, on='tail')[0]; v = np.tile(np.tile(np.linspace(0, 1, 12), 17), 2); pk = np.clip(.5 + 5 * (v - (.78 if i < 3 else .5 if i < 4 else .1)), 0, 1); g.cc = np.zeros((len(v), 5)); g.cc[:, 0] = pk; g.cc[:, 1] = 1 - pk; coloured(g); F.add(ch.line_ow(f, [(.03, .90), (.5, .90), (.97, .90)], .08, .05, .055, 'main', 'tail', n=13, ends=.08))      # and a hard lip along the edge of it
    # ---- and off the end of it a wisp, like scent or smoke, in three thin strands
    F.kind = 'skin'
    for k, (y, r, l) in enumerate(((0, .25, 9.1), (.20, .16, 8.0), (-.19, .15, 7.5))):
        zs = np.linspace(5.7, l, 7); F.add(loft(T_([(.16 * math.sin(i * 1.5 + k * 2) * i / 4, y * (1 + i * .25) + .13 * math.sin(i * 1.7 + k) * i / 4, z) for i, z in enumerate(zs)]), [(r * q, r * q * .6) for q in (.6, 1, 1.1, .9, .65, .38, .04)], 8, 26, up=F.cx, cap=0, col='main' if k == 1 else 'dark', on='tail'))
    F.kind = 'shell'
    # ---- the head: a small heart of a face, eyes at its corners, tall and leaning out under a hard lid
    face = [loft(H([(.46, 0, -.62), (.38, 0, -.30), (.24, 0, .08), (.06, 0, .40)]), [(.08, .08), (.16, .18), (.27, .44), (.22, .46)], 22, 20, up=X, col='dark', on='head')] + pair([loft(H([(.14, .22, .14), (.08, .46, .34), (.0, .62, .56)]), [.20, .24, .16], 14, col='dark', on='head')])
    F.flesh(face, vox=.035, smooth=2, tris=2400, long=.3, paint=lambda P, N: [('main', step(.30 * HK, .46 * HK, P[:, 2] - F.hd[2] + .25 * np.abs(P[:, 1]))), ('main', step(.05, .02, np.abs(np.abs(P[:, 1]) - .10 - .20 * (P[:, 2] - F.hd[2]))) * step(-.05, .10, P[:, 2] - F.hd[2]) * (N[:, 0] > .2) * .999)], marks=[both(crease(H([(.50, .05, -.44), (.36, .20, -.34), (.18, .32, -.10)]), .035, .035))])
    fk = F.out[-1]; FT = BVHTree.FromPolygons(fk['v'].tolist(), fk['t'].tolist())
    def fline(P, w=.02, h=.024, col='main', n=11, **k): R = [FT.find_nearest(Vector(q)) for q in spline(H(P), n)]; return ch.rib_ow([np.array(r[0]) + np.array(r[1]) * .008 for r in R], [np.array(r[1]) for r in R], w, h, col, 'head', sink=.015, **k)
    F.add(fline([(.14, 0, .36), (.30, 0, .08), (.42, 0, -.26), (.47, 0, -.50)], .026, .03), pair([fline([(.49, .05, -.46), (.38, .19, -.34), (.20, .32, -.10), (.10, .40, .08)]), fline([(.40, .04, -.14), (.30, .16, -.02), (.20, .26, .12)], .016, .02)]))      # the ridge of the nose, the edge of each cheek and the plate between
    c, rr, E = one(H, .22, .62, .32), A(.33, .31, .48), rot(-30, 12, 0); p = unit(A(.34, -.52, .80)); q1 = unit(np.cross(p, [1, 0, 0])); q2 = np.cross(p, q1)
    lid = lambda u, v: c + E @ ((p * math.cos(.05 + v * .98) + (q1 * math.cos(u * 2 * math.pi) + q2 * math.sin(u * 2 * math.pi)) * math.sin(.05 + v * .98)) * (rr * 1.13 + .03 * v))
    F.add(pair([ball(one(H, .08, .58, .38), (.34, .29, .54), rot(-30, 8, 0), 'main', 'head', 18), ball(c, rr, E, 'glow', 'head', 18)] + shell(lid, 18, 5, .10, col='main', on='head', closed=True) + [
        loft(H([(-.02, .76, .62), (-.06, .87, .82), (-.14, .98, 1.10)]), [.15, .09, .012], 8, 6, cap=0, col='acc', on='head'), loft(H([(.42, .08, .18), (.46, .30, .38), (.38, .58, .66), (.06, .86, .92)]), [(.06, .085), (.08, .15), (.07, .14), (.012, .024)], 10, 12, col='main', on='head'),
        (lambda g: (setattr(g, 'mat', 'horn'), g)[1])(crisp(loft(H([(.40, .07, -.47), (.47, .145, -.60), (.50, .135, -.76), (.48, .06, -.90), (.45, -.01, -.97)]), [(.06, .05), (.085, .062), (.075, .05), (.045, .032), (.006, .006)], 8, 12, up=X, sec='lens', col='main', on='head'), .012, 1)),      # mandibles: two flat hooks that cross at their points
        loft(H([(.46, .035, -.58), (.50, .05, -.74), (.47, .03, -.86)]), [.028, .026, .006], 6, 6, col='acc', on='head'),      # and a palp inside each
        horn(H([(.30, .12, .38), (.44, .20, 1.0), (.36, .42, 1.75), (-.04, .72, 2.45)]), .062, 8, 18, 'acc', 'antL', 3), horn(H([(.36, .06, .36), (.62, .10, .62), (.80, .20, .98), (.84, .34, 1.36)]), .042, 6, 10, 'acc', 'antL', 3)]))      # antennae: a long pair and a shorter pair inside them
    # the eyes are faceted: a hard rim where the lid ends, and a net of fine lines over the light
    eye = lambda th, ph: (lambda d: (c + E @ (d * rr * 1.004), unit(E @ (d / rr))))(p * math.cos(th) + (q1 * math.cos(ph) + q2 * math.sin(ph)) * math.sin(th))
    net = [[eye(th, ph) for ph in np.linspace(0, 2 * math.pi, 23)] for th in (1.42, 1.80, 2.18)] + [[eye(th, ph) for th in np.linspace(1.06, 2.5, 7)] for ph in np.linspace(0, 2 * math.pi, 13)[:-1]]
    F.add(pair([ch.rib_ow([q for q, _ in L], [m for _, m in L], .008, .010, 'acc', 'head', ends=0, sink=.008, hard=0) for L in net] + [ring([lid(u, 1.0) for u in np.linspace(0, 1, 25)[:-1]], .03, 'main', 'head', 6)]))
    F.add(loft(H([(.28, 0, .42), (.18, 0, .64), (-.02, 0, .84)]), [(.08, .17), (.07, .12), (.012, .024)], 10, 8, col='main', on='head'))
    return F
