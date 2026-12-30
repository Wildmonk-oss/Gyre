"""Petal Edge: an orchid mantis (Hymenopus coronatus) that fights like a sword dancer.
From life: a small triangular face, widest at the top where the tall eyes rise to a point; a long slender prothorax that swells where the forelegs join it, with
a green crescent across it; forelegs of a slim coxa, a femur swollen by the elbow with two rows of spines, and a tibia that shuts on it like a jackknife and
ends in a hook; four walking legs that carry petals on the femur; a broad layered abdomen that curls up behind. White hearts (`dark`), pink rims (`main`),
green (`acc`) where a flower is green: at the root."""
from kit import *

def build():
    F = Fighter('mantis', dict(feet=.45, tall=1.2, aside=6.6, wide=1.1, whirl=.5, panel=.86, u=2.7, f=2.85, sh=[.18, .95, .95], rest=[1.7, 3.0, -2.1], head=[.35, 3.05], r0=.36, r1=.34, r2=.26, tor=dict(w=.95, d=.8, h=2.8),
        chain=dict(kind='tail', at=[-.30, 0, -1.75], dir=[-.86, 0, -.50], up=[.50, 0, -.86], len=5.3, n=14),
        hang=[dict(name='bladeL', on='handL', at=[0, 0, 0], jaw=2.5, ax=[0, 1, 0]), dict(name='antL', on='head', at=[.84, .2, 3.73], x=.05, y=.10, z=.05, drag=-.3, rate=2.7),
dict(name='legL', on='chest', at=[-.1, .3, -1.6], x=.03, y=.04, drag=.25, rate=1.9), dict(name='petL', on='chest', at=[0, .3, -1.0], x=.06, y=.06, drag=.45, rate=2.1), dict(name='petF', on='chest', at=[.3, 0, -1.0], y=.08, drag=.5, rate=2.4, ph=.6),
              dict(name='foldL', on='chest', at=[-.5, .3, .75], x=.03, y=.06, z=.05, drag=.3, rate=2.3)],
        gear=dict(head=dict(t=[-.35, .95, .05], b=[.65, .5], c=1.1, r=.95), sh=.6)))
    T_ = lambda P: F.tail(np.atleast_2d(np.asarray(P, float)) * A(1, 1, .63)); H = F.headf; one = lambda f, *p: f([p])[0]; big = lambda gs: [g.grow(1.36, F.hd) for g in gs]
    ax = unit(one(F.fo, 0, 1, 0) - F.el); hinge = one(F.fo, 0, 0, 2.7)
    for h in F.rig['hang']:
        if h['name'].startswith('blade'): s = 1 if h['name'].endswith('L') else -1; h['at'] = [float(hinge[0]), float(s * hinge[1]), float(hinge[2])]; h['ax'] = [float(s * ax[0]), float(ax[1]), float(s * ax[2])]

    def lay(gs):
        """Both sides of pieces that carry a colour for every point (g.cc)."""
        for g in gs:
            for q in (g, g.flip()):
                F.add(q); o = F.out[-1]
                if hasattr(g, 'cc') and len(g.cc) == len(o['v']): o['c'] = g.cc
            F.add(pair(getattr(g, 'veins', [])))
    def petal(P, w, side, on, thick=.055, cup=.16, nu=11, nv=11, waist=.14, white=.62, green=.13, wave=.05, tip=.16):
        """A real petal along P: narrow at the root, widest past the middle, cupped across and wavy at the rim. White heart, pink rim, pink veins, green root."""
        C = spline(P, 41); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; side = np.asarray(side, float); S = side - T * (T @ side)[:, None]; S /= np.linalg.norm(S, axis=1)[:, None]; N = np.cross(T, S)
        def f(u, v):
            q = v * 40; i = min(int(q), 39); r = q - i; mix = lambda X: X[i] * (1 - r) + X[i + 1] * r; a = 2 * u - 1; W = w * (waist + (1 - waist) * math.sin(math.pi * min(1, .04 + v ** 1.2 * .76)) ** .9) * (1 if v < .7 else math.sqrt(max(0, 1 - ((v - .7) / .3001) ** 2.2)) * .95 + .05)
            z = cup * W * (a * a - .35) + .018 * math.cos(a * 14) * math.sin(math.pi * v) + wave * w * math.sin(v * 9 + a * 3) * a * a * v; return mix(C) + mix(S) * a * W + mix(N) * z + mix(T) * tip * w * (1 - abs(a)) ** 2 * v ** 6
        g = shell(f, nu, nv, thick, on=on)[0]; U, V = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(0, 1, nv), indexing='ij'); a, v = np.abs(U).ravel(), V.ravel()
        pk = np.clip(.5 + 2.2 * (v ** 1.4 * .85 + a ** 2 * .45 * step(.05, .4, v) + .10 * np.cos(U.ravel() * 3.2) * v - white - .06), 0, 1); gr = np.clip(.5 + 9 * (green + .10 * (1 - a) - v), 0, 1); c = np.zeros((len(v), 5)); c[:, 2] = gr; c[:, 0] = pk * (1 - gr); c[:, 1] = (1 - pk) * (1 - gr); g.cc = np.vstack([c, c]); g.veins = [loft([f(.5 + k * .5 * (.25 + .75 * t), .06 + (.80 if k == 0 else .58 - abs(k) * .3) * t) for t in np.linspace(0, 1, 5)], [.09, .10, .085, .06, .01] if k == 0 else [.018, .026, .026, .02, .006], 4, 5, cap=0, col='acc' if k == 0 else 'main', on=on) for k in ((-.55, -.28, 0, .28, .55) if nu > 11 else (-.4, 0, .4))]; return g

    # ---- body: slender, bent like a bow; the prothorax flares where the arms spring from it
    body = [loft([(.26, 0, 2.6), (.12, 0, 2.05), (.06, 0, 1.5), (.10, 0, .95), (.0, 0, .2), (-.12, 0, -.6), (-.18, 0, -1.25), (-.4, 0, -1.9)], [(.21, .22), (.23, .24), (.36, .42), (.56, .74), (.52, .56), (.38, .38), (.48, .52), (.5, .6)], 24, 44, up=(1, 0, 0), col='dark')]
    neck = [loft([(.12, 0, 2.1), (.24, 0, 2.65), (.36, 0, 3.15)], [(.28, .29), (.21, .23), (.24, .26)], 16, up=(1, 0, 0), col='dark', on='neck')]
    # ---- head: a heart-shaped triangle, small mouth, eyes at the corners
    face = big([loft(H([(.50, 0, -.56), (.42, 0, -.28), (.24, 0, .12), (.06, 0, .46)]), [(.10, .10), (.19, .22), (.32, .56), (.26, .56)], 22, 18, up=(1, 0, 0), col='dark', on='head')] + pair([loft(H([(.14, .25, .18), (.08, .55, .40), (.0, .74, .66)]), [.24, .29, .2], 14, col='dark', on='head')]))
    arm = pair([loft([(.05, .3, .95), F.sh, one(F.up, 0, 0, .5), one(F.up, 0, 0, 1.6), one(F.up, 0, 0, 2.35), F.el], [.42, .42, .33, .23, .23, .27], 16, col='dark', on='armL'),
                loft(F.fo([(.02, 0, -.12), (.10, 0, .30), (.16, 0, .80), (.08, 0, 1.75), (0, 0, 2.65)]), [(.28, .20), (.54, .29), (.58, .31), (.31, .21), (.17, .15)], 18, 26, up=F.fo([(1, 0, 0)])[0] - F.el, col='main', on='armL')])
    tl = [loft(T_([(0, 0, -.8), (0, 0, .4), (0, 0, 2.0), (0, 0, 4.0), (0, 0, 5.8), (0, 0, 7.2)]), [(.44, .5), (.48, .60), (.62, 1.0), (.60, 1.06), (.44, .74), (.18, .26)], 22, 40, up=F.cx, col='dark', on='tail')]
    def paint(P, N):
        x, y, z = P[:, 0], np.abs(P[:, 1]), P[:, 2]; L = (P - F.c0) @ F.cd / .63; Q = P * np.c_[np.ones(len(P)), np.sign(P[:, 1]), np.ones(len(P))]
        flank = step(.05, -.08, N[:, 0]) * step(.10, .3, y) * step(1.55, 1.35, z) * step(-1.6, -1.2, z) * step(.80, .72, y)
        back = step(-.5, -.75, N[:, 0]) * step(.24, .14, y) * (z > 1.7) * (z < 2.6)
        coxa = (y > 1.5) * step(1.9, 2.1, (Q - F.sh) @ F.dU) * (y > 1.0) * step(-.2, .3, (Q - F.sh) @ F.dU); brow = step(.32, .5, z - F.hd[2] + .25 * y) * (z > 2.75)
        belly = (L > .6) * (x < -.5) * step(.55, .8, np.sin(L * 5.2)) * (N @ F.cx > .2)
        return [('main', np.maximum(np.maximum(flank, back), np.maximum(coxa, belly) * .999)), ('main', brow)]
    F.flesh(body + neck + face + arm + tl, vox=.055, smooth=4, tris=10000, paint=paint, marks=[crease([(.44, 0, 1.45), (.68, 0, .95), (.54, 0, .2), (.28, 0, -.6), (.32, 0, -1.2)], .075, -.19)] + [both(crease([(x, .0, z), (x - .06, .28, z + .16), (x - .45, .62, z + .42)], .06, .12)) for x, z in ((.62, .38), (.50, -.05), (.38, -.45), (.32, -.85))])
    # ---- the eyes: tall cones, leaning out, with a hard lid over them
    c, rr, E = one(H, .22, .765, .42), A(.26, .25, .42), rot(-30, 12, 0); p = unit(A(.34, -.52, .80)); q1 = unit(np.cross(p, [1, 0, 0])); q2 = np.cross(p, q1)
    lid = lambda u, v: c + E @ ((p * math.cos(.05 + v * .98) + (q1 * math.cos(u * 2 * math.pi) + q2 * math.sin(u * 2 * math.pi)) * math.sin(.05 + v * .98)) * (rr * 1.13 + .03 * v))
    slit = [c + E @ (unit(d) * rr * .985) for d in ((.60, .46, .60), (.72, .68, .18), (.70, .72, -.24), (.54, .62, -.62))]; dk = big([loft(slit, [.035, .07, .06, .012], 8, 8, col='steel', on='head')])[0]
    for g in (dk, dk.flip()): F.add(g); F.out[-1]['u'][:] = .012; F.out[-1]['k'][:] = 1.          # the darkest thing on it: steel shaded as the root of a horn
    eye = [ball(one(H, .08, .72, .48), (.32, .27, .54), rot(-30, 8, 0), 'main', 'head', 18), ball(c, rr, E, 'glow', 'head', 16)] + [g.set(on='head') for g in shell(lid, 18, 5, .07, col='main', closed=True)] + [
           loft(H([(-.02, .92, .80), (-.07, 1.05, 1.02), (-.18, 1.17, 1.34)]), [.13, .07, .012], 8, 6, cap=0, col='acc', on='head'),
           loft(H([(.50, .10, .26), (.55, .38, .50), (.44, .72, .82), (.08, 1.04, 1.12)]), [(.05, .08), (.07, .15), (.06, .13), (.01, .02)], 10, 12, col='acc', on='head'),
           loft(H([(.47, .06, -.48), (.55, .13, -.64), (.52, .03, -.86)]), [.05, .06, .012], 8, 8, col='main', on='head')]
    ant = [horn(H([(.36, .15, .50), (.60, .28, 1.15), (.55, .60, 1.85), (.10, .95, 2.35)]), .055, 7, 14, 'acc', 'antL', 3)]
    F.add(pair(big(eye + ant))); F.add(big([ball(one(H, .45, 0, .34), (.05, .06, .09), None, 'glow', 'head', 8), loft(H([(.34, 0, .52), (.22, 0, .80), (-.02, 0, 1.02)]), [(.08, .16), (.06, .11), (.01, .02)], 10, 8, col='main', on='head')]))
    # ---- the scythe: a thin blade, broad at the hinge, one long curve to a needle. Shut, it lies along the femur edge to spines, its point past the elbow
    X, Y, Z = (unit(one(F.fo, *e) - F.el) for e in np.eye(3)); m, n = 34, 16
    K = spline(F.fo([(.02, 0, 2.66), (-.34, 0, 2.70), (-.70, 0, 2.18), (-.84, 0, 1.35), (-.80, 0, .45), (-.58, 0, -.38), (-.10, 0, -.86)]), m); t = np.linspace(0, 1, m); w = np.interp(t, [0, .10, .22, .4, .62, .82, .94, 1], [.15, .20, .25, .245, .20, .13, .06, .008])
    b = loft(K, [(.075 * (1 - .75 * q) + .004, x) for q, x in zip(t, w)], n, m, up=Y, sec='lens', cap=0, col='main', on='bladeL'); T = np.gradient(K, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; I = np.cross(T, Y); I *= np.sign((I @ X).sum())
    e = ((b.v.reshape(m, n, 3) - K[:, None]) * I[:, None]).sum(2) / np.maximum(w, .01)[:, None]; keen = np.clip(.5 + 5 * (e - .30), 0, 1).ravel(); b.cc = np.zeros((m * n, 5)); b.cc[:, 1] = keen; b.cc[:, 0] = 1 - keen; lay([b])
    # the joint: cheek plates lapped over one another, sunk in the end of the femur, the blade's neck between them
    M = np.array([X, Y, Z]).T; cheek = lambda x, y, z, rx, rz, c, on: ball(one(F.fo, x, y, z), (rx, .075, rz), M, c, on, 12)
    F.add(pair([cheek(.0, q * .13, 2.52, .25, .42, 'main', 'foL') for q in (-1, 1)] + [cheek(-.05, q * .165, 2.60, .11, .11, 'acc', 'foL') for q in (-1, 1)]))
    # two rows of spines on the femur, longest by the elbow
    F.add(pair([loft(F.fo([(-.36 + .30 * (i / 6), s * .15, .32 + i * .31), (-.36 + .30 * (i / 6) - l * .6, s * .23, .36 + i * .31), (-.36 + .30 * (i / 6) - l, s * .25, .46 + i * .31)]), [.075, .05, .006], 6, 4, cap=0, col='acc', on='foL') for i, l in enumerate((.56, .50, .58, .40, .44, .28, .20)) for s in (-1, 1)]))
    # ---- petals: on the four walking legs, over the shoulders, from the elbows, and the wings folded down the back
    hip, kn, an = A(-.08, .34, -1.65), A(.70, 1.50, -3.95), A(.08, 2.20, -6.20); hs = unit(kn - hip); ss = unit(an - kn)
    leg = [loft([hip, hip + hs * .7, hip + hs * 1.5, kn - hs * .12], [.34, .36, .27, .20], 16, col='dark', on='legL'), loft([kn + ss * .12, kn + ss * .7, kn + ss * 1.4, an], [.20, .24, .17, .11], 14, col='dark', on='legL'), ball(kn, .25, None, 'main', 'legL', 14)]
    ft = [A(.08, 2.20, -6.20), A(.28, 2.28, -6.47), A(.60, 2.38, -6.65)]; leg += [loft(ft, [.13, .15, .13], 10, 8, col='main', on='legL')] + [horn([ft[2] + A(-.05, q * .05, .0), ft[2] + A(.35, q * .20 + .06, .02), ft[2] + A(.66, q * .34 + .10, -.10)], .10, 7, 7, col='main', on='legL') for q in (-1, 1)] + [horn([ft[0], ft[0] + A(-.25, -.02, -.25), ft[0] + A(-.42, -.02, -.44)], .08, 7, 7, col='main', on='legL')]
    F.flesh(leg[:2] + [q.flip() for q in leg[:2]], vox=.05, smooth=3, tris=2200, paint=lambda P, N: [('main', np.maximum(step(.75, .15, np.linalg.norm(P * A(1, 0, 1) + np.outer(np.abs(P[:, 1]), A(0, 1, 0)) - kn, axis=1)), step(-5.1, -6.0, P[:, 2])) * .999)]); F.add(pair(leg[2:]))
    lay([petal([kn + ss * .15 + A(-.12, .06, 0), kn + ss * .8 + A(-.55, .30, 0), kn + ss * 1.5 + A(-.72, .42, 0), kn + ss * 1.95 + A(-.42, .30, 0)], .50, (.75, -.35, .1), 'legL', cup=.16, tip=.25, waist=.12, white=.55)])
    ray = lambda a, L: [(r * math.cos(a) - .02, r * math.sin(a), z) for r, z in L]; side_ = lambda a: (-math.sin(a), math.cos(a), 0); rad = math.radians
    OUT = [(.26, -1.05), (.95, -.92), (1.55, -1.55), (1.88, -2.65)]; LOW = [(.24, -1.20), (.80, -1.35), (1.25, -2.35), (1.42, -3.75)]; UP = [(.26, -.80), (.72, -.52), (1.12, -.55), (1.45, -.95)]
    lay([petal(ray(rad(a), OUT), w, side_(rad(a)), 'petL', cup=.24, tip=.45, wave=.09, nu=13, nv=15, waist=.22, white=.60, green=.16) for a, w in ((38, .72), (92, .76), (146, .72))] + [petal(ray(rad(a), LOW), w, side_(rad(a)), 'petL', cup=.22, tip=.55, wave=.08, nu=13, nv=15, waist=.22, white=.66, green=.10) for a, w in ((66, .66), (118, .70), (165, .60))] + [petal(ray(rad(a), UP), .40, side_(rad(a)), 'petL', cup=.20, tip=.3, waist=.25, white=.55, green=.18) for a in (66, 122)])
    mid = [petal(ray(0, [(.28, -1.05), (.72, -1.02), (1.10, -1.60), (1.18, -2.55)]), .52, side_(0), 'petF', cup=.22, tip=.45, waist=.22, white=.58, green=.2, nu=13, nv=15), petal(ray(math.pi, [(.26, -1.05), (.95, -.75), (1.75, -1.05), (2.35, -1.75)]), .70, side_(math.pi), 'petL', cup=.22, tip=.4, waist=.22, white=.6, nu=13, nv=15)]
    for q in mid: F.add(q); F.out[-1]['c'] = q.cc; F.add(q.veins)
    lay([petal([(.02, .45, 1.45), (.05, 1.05, 1.68), (.05, 1.70, 1.48), (.02, 2.18, .92)], .54, (1, 0, 0), 'halfL', white=.55), petal([(-.05, .45, 1.2), (-.16, 1.0, 1.36), (-.32, 1.55, 1.02), (-.50, 1.95, .42)], .55, (1, 0, -.2), 'halfL', white=.75, nv=11)])
    lay([petal([(-.45, .22, .95), (-1.05, .62, .55), (-1.75, 1.05, -.75), (-2.5, 1.35, -2.0)], .62, (.25, 1, .35), 'foldL', white=.7), petal([(-.5, .15, .7), (-.95, .3, .1), (-1.45, .45, -.9), (-2.1, .5, -1.8)], .5, (.1, 1, .1), 'foldL', white=.45)])
    # the calyx: green sepals round the root of the neck, where the living one has its green crescent
    for q in (0, 52, 104, 152):
        c, k = math.cos(math.radians(q)), math.sin(math.radians(q)); L = [(.08 + .24 * c, .26 * k, 2.12), (.06 + .38 * c, .44 * k, 1.74), (.06 + (.64 if q < 60 else .60) * c, .80 * k, 1.42), (.06 + .84 * c, 1.05 * k, 1.22 - .12 * abs(c))]; g = loft(L, [(.05, .12), (.07, .23), (.06, .17), (.01, .015)], 10, 10, up=(c, k, .6), sec='lens', cap=.2, col='acc', on='body'); F.add(g if q == 0 else pair(g))
    # the seal: a little gold sun at the throat (gold by paint: the green is his only other bright)
    sun = [lathe([(.02, .12), (.14, .10), (.17, .03), (.17, -.06), (.02, -.08)], (.80, 0, 1.18), (1, 0, .35), 16, col='glow')] + [horn([(.80, .15 * math.cos(a), 1.18 + .15 * math.sin(a)), (.82, .30 * math.cos(a), 1.18 + .30 * math.sin(a))], .05, 5, 3, col='acc') for a in np.linspace(0, 2 * math.pi, 9)[:-1]]; F.add(sun)
    # ---- the abdomen's plates, each lapping the next, pink at the lip
    cut = np.linspace(.35, 7.0, 7); W = lambda l: np.interp(l, [0, .4, 2, 4, 5.8, 7.2, 7.8], [.5, .60, 1.0, 1.06, .74, .26, .06]); D = lambda l: np.interp(l, [0, .4, 2, 4, 5.8, 7.2, 7.8], [.44, .48, .62, .60, .44, .18, .05])
    for i in range(6):
        def f(u, v): l = cut[i] - .1 + (cut[i + 1] - cut[i] + .28) * v; a = (2 * u - 1) * math.radians(98); k = .03 + .13 * v ** 1.5; return T_([(-(D(l) + k) * math.cos(a), (W(l) + k) * math.sin(a), l + .16 * math.cos(a) * v)])[0]
        g = shell(f, 13, 5, .08, on='tail')[0]; v = np.tile(np.tile(np.linspace(0, 1, 5), 13), 2); pk = np.clip(.5 + 5 * (v - .62), 0, 1); g.cc = np.zeros((len(v), 5)); g.cc[:, 0] = pk; g.cc[:, 1] = 1 - pk; F.add(g); F.out[-1]['c'] = g.cc
    return F
