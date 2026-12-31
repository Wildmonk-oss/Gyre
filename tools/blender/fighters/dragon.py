"""Longwei: a loong, the river and sky dragon of China, drawn as the nine resemblances have it.
A stag's antlers, a camel's long head, a demon's bulging eyes under burning brows, an ox's ears, a snake's long neck, a clam's belly (wide pale plates), a carp's
scales, an eagle's claws. One serpent, evenly thick from throat to tail, standing up out of its own loops in a short silk coat: the neck rises out of the collar,
leans back and brings the head forward, and the mane starts on the crown and runs all the way down it. The left hand is held open, palm up, under the pearl."""
from kit import *
from hands import open_hand
from wyrm import Hose, claw, white

def lock(P, w, th=.10, up=(0, 0, 1), col='dark', on='head', n=6, m=10):
    """A lock of mane: broad past the root, drawn out to a point."""
    k = np.linspace(0, 1, len(P)); g = loft(P, [(th * a, w * b) for a, b in zip(np.interp(k, [0, .5, 1], [1, .8, .1]), np.interp(k, [0, .3, .6, .85, 1], [.62, 1, .72, .32, .02]))], n, m, up, 'lens', cap=0, col=col, on=on); return g.tress(n) if col == 'dark' else g

LEN = 31.0                                                                  # the hose below the coat
def build():
    NK = [(-.34, 0, 1.55), (-.68, 0, 2.40), (-.66, 0, 3.25), (-.22, 0, 3.98)]
    F = Fighter('dragon', dict(feet=.35, aside=7.9, wide=1.14, whirl=.5, panel=.95, u=2.5, f=2.7, sh=[-.05, 1.38, .75], rest=[1.6, 3.0, -2.5], head=[.42, 4.42], r0=.52, r1=.42, r2=.42, tor=dict(w=1.45, d=1.15, h=2.8), pearl=True, hr=.8, face=[[.6, 0, .2, 1.3]],
        stance=[-.02, .22, 0, 6.1, [.1, -2.9, 3.5], [3.5, 2.1, 6.5], .02], lift=.4, off=[0, 0, .4],
        spine=[[-.24, 0, -1.75], [-.06, 0, -.80]], neck=[list(p) for p in NK], sway=1.2,
        chain=dict(kind='lung', at=[-.24, 0, -1.75], dir=[-.16, 0, -1], up=[-1, 0, .16], len=LEN, n=48),
        hang=[dict(name='jaw', on='head', at=[.42, 0, 4.24], jaw=.36), dict(name='barbL', on='head', at=[2.45, .45, 4.55], y=.10, z=.16, x=.10, drag=.35, rate=2.0), dict(name='earL', on='head', at=[.25, .7, 5.0], x=.10, z=.10, drag=.3, rate=1.6),
              dict(name='mane', on='head', at=[-.2, 0, 4.8], y=.05, z=.05, drag=.22, rate=2.3), dict(name='beard', on='jaw', at=[1.75, 0, 3.6], y=.09, z=.06, drag=.25, rate=2.4, ph=1), dict(name='seal', on='chest', at=[1.05, 0, .30], y=.10, x=.06, drag=.6, rate=2.2),
              dict(name='robeL', on='chest', at=[.5, .7, -.7], y=.06, x=.05, drag=.45, rate=1.8), dict(name='cuffL', on='foL', at=[0, 0, 0], y=.07, x=.06, drag=.5, rate=2.0),
              dict(name='open', on='handL', at=[0, 0, 0], ax=[0, 1, 0], grip=.6), dict(name='rake', on='handR', at=[0, 0, 0], ax=[0, 1, 0], grip=.6)],
        gear=dict(head=dict(t=[-.2, .72, .45], b=[.55, .8], c=1.10, r=.85), sh=.95)))
    HK = 1.05; turned = lambda P: F.hand(np.atleast_2d(np.asarray(P, float)) * A(1, -1, -1)); d0 = F.hand([(0, 1, 0)])[0] - F.ha; knuckle = F.hand([(.6 * HK, 0, 0)])[0]
    for h in F.rig['hang']:                                                 # the left hand lies on its back, so it shuts the other way
        if h['name'] == 'open': h['at'] = knuckle.tolist(); h['ax'] = (-d0).tolist()
        if h['name'] == 'rake': h['at'] = (knuckle * A(1, -1, 1)).tolist(); h['ax'] = (d0 * A(-1, 1, -1)).tolist()
        if h['name'][:4] == 'cuff': h['at'] = (F.fo([(0, 0, .6)])[0] * A(1, 1 if h['name'][-1] == 'L' else -1, 1)).tolist()
    K = 1.20; H = lambda *P: F.hd + np.array(P, float) * K; h1 = lambda *p: H(p)[0]; X, Y, Z = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1)
    # ---- one serpent from the skull down: the trunk that fills the coat, the long neck, and the rest of it straight, for the chain to bend
    P = [(-.36, 0, -2.45), (-.20, 0, -1.55), (.02, 0, -.65), (.02, 0, .25), (-.10, 0, .95), *NK, (.42, 0, 4.42)]; R = [.74, .80, .92, .98, .88, .74, .65, .60, .57, .54]; N = Hose(P, R)
    TR = lambda z: float(np.interp(z, [-.8, 1, 6, 12, 18, 23, 27.5, LEN], [.72, .74, .78, .76, .66, .48, .28, .08])); zs = np.linspace(-.8, LEN, 40)
    trunk = [loft(P[:6], [(r, r * 1.06) for r in R[:6]], 24, 38, up=(-1, 0, 0)), loft(P[4:], [(r, r * 1.03) for r in R[4:]], 24, 44, up=(-1, 0, 0), on='neck')]
    trunk += pair([loft([(-.3, .3, 1.35), (-.25, .85, 1.08), (-.1, 1.36, .82)], [.42, .50, .46]), loft([(-.42, .6, .7), (-.45, .7, 0), (-.35, .5, -.9)], [(.34, .45), (.32, .4), (.2, .25)])])
    tail = [loft(F.tail([(0, 0, z) for z in zs]), [(TR(z), TR(z) * 1.03) for z in zs], 22, 150, up=F.cx, on='tail')]
    # ---- head: a camel's, long and high-browed, dipping before a broad upturned nose
    skull = [loft(H((-.50, 0, .12), (0, 0, .30), (.5, 0, .25), (1.0, 0, .09), (1.5, 0, .10), (1.86, 0, .16)), [(.44, .50), (.52, .62), (.42, .53), (.28, .40), (.24, .38), (.19, .32)], 24, 36, on='head'), ball(h1(1.76, 0, .27), (.29, .35, .21), on='head')]
    skull += pair([ball(h1(1.72, .26, .27), (.25, .19, .19), rot(0, -20, 10), on='head'), loft(H((1.05, .20, .36), (.72, .40, .54), (.25, .56, .66), (-.22, .60, .70)), [(.09, .12), (.16, .19), (.17, .20), (.10, .13)], on='head'),
        loft(H((.55, .44, -.04), (.1, .58, -.10), (-.35, .48, -.14)), [(.22, .20), (.33, .28), (.26, .24)], on='head'), loft(H((.25, .47, -.12), (.8, .42, -.11), (1.35, .37, -.08), (1.78, .28, -.01), (1.96, .10, .04)), [.12, .13, .13, .13, .12], on='head')])
    arm = pair([loft([F.sh + A(-.05, -.3, .1), F.sh, F.up((0, 0, .7))[0], F.up((0, 0, 1.6))[0], F.el], [.52, .54, .45, .36, .34], on='armL'), loft([F.el, F.fo((0, 0, .55))[0], F.fo((0, 0, 1.5))[0], F.ha], [.35, .40, .31, .23], on='armL')])
    # four-clawed, as a prince's dragon is: three long scaled fingers and a thumb. The left lies palm up
    def hand(fr, side, grip):
        s, c = open_hand(F, HK, 3, w=.40, L=1.14, r=.130, wrist=(.20, .21), spread=17, pitch=(20, -16, -34) if grip == 'open' else (18, -20, -40), claw=dict(L=.62, r=.86), pad=True, fr=fr, on='foreL')
        o0 = F.ha; far = lambda g: float(np.mean((g.v - o0) @ F.dF)); s = [g.set(on=grip) if i > 0 and far(g) > .80 * HK else g for i, g in enumerate(s)]
        for g in c: g.on = grip if far(g) > .95 * HK else 'handL'; g.horn = g.claw = True; g.u = .42 + .58 * g.u
        return (s, c) if side > 0 else ([g.flip().set(on=q) for g, q in zip(s, [grip if g.on == grip else 'foreR' for g in s])], [g.flip().set(on=q) for g, q in zip(c, [grip if g.on == grip else 'handR' for g in c])])
    ls, lc = hand(turned, 1, 'open'); rs, rc = hand(F.hand, -1, 'rake')
    def paint(P, Q):                                                        # gold from the wrist on, as a crane's legs are
        y = P[:, 1]; al = np.maximum((P - F.ha) @ F.dF * (y > 0), (P * A(1, -1, 1) - F.ha) @ F.dF * (y < 0)); fx = np.minimum(np.linalg.norm(P - F.ha, axis=1), np.linalg.norm(P * A(1, -1, 1) - F.ha, axis=1)); return [('acc', step(.10, .55, al) * (fx < 3.4) * (np.abs(y) > 1.2))]
    F.flesh(trunk + tail + skull + arm + ls + rs, vox=.066, smooth=5, tris=25000, long=.34, paint=paint, marks=[both(crease(H((1.62, .44, .30), (1.4, .40, .34), (1.2, .30, .30)), .06, .05)), both(crease(H((1.0, .36, .0), (.62, .52, .04), (.15, .64, .10)), .06, .04))])
    skin = F.out[-1]; SK = BVHTree.FromPolygons(skin['v'].tolist(), skin['t'].tolist())
    def follow(n0):
        """What was added since n0 bends exactly as the skin under it does."""
        for q in F.out[n0:]:
            for i, p in enumerate(q['v'].tolist()): t = skin['t'][SK.find_nearest(Vector(p))[2]]; d = 1 / (np.linalg.norm(skin['v'][t] - p, axis=1) + 1e-3); q['w'][i] = (skin['w'][t] * d[:, None]).sum(0) / d.sum()
    def rooted(n0):
        """What was added since n0 stands each on one spot of the skin and turns with it."""
        for q in F.out[n0:]: t = skin['t'][SK.find_nearest(Vector(q['v'][:6].mean(0)))[2]]; q['w'][:] = skin['w'][t].mean(0)
    # ---- the clam's belly: broad plates from the throat to the tail, each lip over the next
    def scute(at, z, dz, a, nu=9):
        def f(u, v): e = 2 * u - 1; return at(z + dz * (v * 1.20 - .10) + .16 * dz * (1 - abs(e)) ** 1.2 * 2.2, e * a, (.02 + .075 * v) * (1 - .55 * abs(e) ** 3))
        return shell(f, nu, 3, .07, col='acc')
    def lay(z, a, r): c = N.on(z)[0]; d = unit(N.at(z, a) - c); hit = SK.ray_cast(Vector(c), Vector(d), 1.4)[3]; return c + d * ((hit if hit else N.on(z)[3]) + r)
    n0 = len(F.out); q, st = .955, .52 / N.L
    while q > .08: F.add([g.set(on='body') for g in scute(lay, q, -st, float(np.interp(q, [.1, .30, .45, .62, 1], [1.02, .95, .92, 1.0, .80])))]); q -= st
    follow(n0); q = -.15; bel = lambda z, a, r: F.tail([(-math.cos(a) * (TR(z) + r), math.sin(a) * (TR(z) * 1.03 + r), z)])[0]
    while q < LEN - 1.6: d = .54 * (.45 + .55 * TR(q) / .78); F.add([g.set(on='tail') for g in scute(bel, q, d, 1.02, 9 if q < 25 else 7)]); q += d
    F.add(lc, rc)
    # ---- the jaw hangs open, dark inside, with a tongue
    J = lambda *P: (H(*P) - A(.42, 0, 4.24)) @ rot(0, 18, 0).T + A(.42, 0, 4.24); j1 = lambda *p: J(p)[0]
    F.flesh([loft(J((-.22, 0, -.22), (.40, 0, -.34), (1.0, 0, -.33), (1.46, 0, -.27), (1.68, 0, -.20)), [(.22, .50), (.18, .48), (.14, .37), (.13, .30), (.09, .20)], 22, on='jaw'), ball(j1(1.50, 0, -.35), (.22, .28, .19), on='jaw')], vox=.052, smooth=4, tris=1700, paint=lambda P, n: [('dark', step(.40, .65, n[:, 2]))])
    F.add(loft(H((-.1, 0, -.12), (.5, 0, -.17), (1.0, 0, -.15), (1.72, 0, -.08)), [(.10, .52), (.10, .47), (.09, .39), (.07, .26)], 14, 10, col='dark', on='head'), loft(J((.1, 0, -.15), (.6, 0, -.12), (1.1, 0, -.04), (1.5, 0, .08), (1.74, 0, .08)), [(.08, .24), (.08, .24), (.07, .21), (.05, .15), (.02, .03)], 10, 16, on='jaw', col='main'))
    T = [claw(H((x, y, -.11), (x + .03, y * 1.02, -.11 - l * .6), (x - .05, y, -.11 - l)), r, 'head') for x, y, l, r in ((1.70, .26, .50, .085), (1.88, .11, .22, .055), (1.42, .33, .24, .06), (1.18, .36, .28, .065), (.92, .39, .22, .055), (.68, .42, .18, .05))]
    T += [claw(J((x, y, -.20), (x + .03, y * 1.05, -.20 + l * .6), (x - .03, y * 1.03, -.20 + l)), r, 'jaw') for x, y, l, r in ((1.54, .19, .42, .075), (1.28, .27, .24, .055), (1.02, .32, .26, .055), (.74, .37, .20, .05))]
    look = unit(A(.60, .78, .10)); E = h1(.66, .41, .27); side = unit(np.cross(Z, look)); upw = np.cross(look, side); B = np.array([look, side, upw]).T @ rot(18, 0, 0)
    eye = [ball(E + look * .02, (.13, .28, .20), B, 'dark', 'head', 18), ball(E + look * .065 - upw * .01, (.13, .21, .14), B, 'glow', 'head', 18), ball(h1(1.90, .24, .28), (.09, .08, .065), rot(0, 20, 40), 'dark', 'head', 10)]
    # an ox's ears, set low behind the antlers
    ear = lambda s, th, off, col: loft(H((-.18, .58, .50), (-.42, .94, .66), (-.78, 1.26, .72), (-1.14, 1.46, .62)) + A(.05, .02, .03) * off, [(th, .15 * s), (th, .28 * s), (th * .8, .19 * s), (.01, .012)], 10, 16, up=(.55, .25, .8), sec='lens', cap=.2, col=col, on='earL')
    # a stag's antlers: one beam up and back, tines off it
    C = spline(H((.00, .34, .58), (-.20, .54, 1.20), (-.72, .84, 1.78), (-1.16, 1.08, 2.46), (-1.24, 1.12, 3.20)), 41); tine = lambda i, d, L, r: horn([C[i] - unit(d) * .05, C[i] + unit(d) * L * .5 + A(.05, 0, -.03), C[i] + unit(d) * L + A(0, 0, .14)], r, 9, 10, 'acc')
    ant = [horn(C[::5], .21, 12, 30, 'acc', sharp=2.4), ball(C[1], (.24, .24, .12), rot(0, -12, 0), 'acc', 'head', 14), tine(10, A(.62, .20, .80), 1.15, .145), tine(19, A(-.70, .45, .60), 1.15, .135), tine(26, A(.50, .25, .85), 1.10, .12), tine(33, A(-.60, .25, .75), .75, .10)]
    # ---- hair: burning brows, a sheaf of it behind the jaw, and the mane from the crown to the collar
    L_ = [lock(H((1.00 - i * .22, .30 + i * .10, .48 + i * .05), (.72 - i * .28, .46 + i * .13, .74 + i * .06), (.32 - i * .36, .60 + i * .16, .86 + i * .11), (.0 - i * .40, .66 + i * .20, 1.16 + i * .10)), .17, .09, (0, -.4, 1)) for i in range(3)]
    for i in range(6): q = i / 5; L_.append(lock(H((-.10 - .1 * q, .52, .16 - .42 * q), (-.55, .90 + .05 * q, .16 - .50 * q), (-1.10, 1.08, .06 - .66 * q), (-1.72, 1.06 - .05 * q, .30 - .92 * q)), .26, .11, (.2, 1, .2)))
    F.add(pair(T + eye + [ear(1, .10, 0, 'main'), ear(.60, .06, 1, 'acc')] + ant + L_))
    rng = np.random.default_rng(5); ru = rng.uniform; M = []
    for i in range(3):                                                      # over the crown
        for y in (0, .24, -.24): p = h1(.10 - i * .28, y, .72 - .03 * i - abs(y) * .2); L = ru(1.5, 1.9); M.append(lock([p - Z * .1, p + A(-.22 * L, y * .5, .34 * L), p + A(-.56 * L, y * .9, .40 * L), p + A(-.98 * L, y * 1.2, .26 * L), p + A(-1.28 * L, y * 1.3, .40 * L)], .30, .16, (0, 1, 0), on='mane'))
    F.add(M); M = []; n0 = len(F.out); q = .97; i = 0
    while q > .42:                                                          # and down the back of the neck, in three ranks
        c, t, b, r = N.on(q)
        for a in ((0, .75, -.75) if i % 2 else (.38, -.38, 1.10, -1.10)):
            o = unit(b * math.cos(a) + Y * math.sin(a)); p = c + o * r * .9; L = np.interp(q, [.42, .7, 1], [1.25, 1.75, 1.6]) * ru(.85, 1.15) * (1 - .16 * abs(a)); s = Y * math.sin(a); k = ru(-.15, .15)
            M.append(lock([p - o * .15, p + o * L * .30 + t * .06 * L + Y * k * .3, p + o * L * .56 - t * L * .20 + Y * k, p + o * L * .74 - t * L * .52 + Y * k + s * .1, p + o * L * 1.02 - t * L * .70 + Y * k * 1.3 + s * .15], .27, .15, unit(np.cross(o, t)), on='neck'))
        q -= .42 / N.L; i += 1
    def nape(u, v):                                                         # the hair they all grow out of, so no scale shows between them
        c, t, b, r = N.on(.985 - .565 * v); w = (2 * u - 1) * (1.05 - .35 * v); return c + unit(b * math.cos(w) + Y * math.sin(w)) * (r * 1.02 + .07 * (1 - (2 * u - 1) ** 4))
    M += [g.set('dark', 'neck') for g in shell(nape, 14, 26, .08)]; F.add(M); rooted(n0)
    # the crest runs on down the back, a flame to every other scale, and at the tip it all goes up in a brush
    M = []; z = 1.2; i = 0
    while z < LEN - 1.4: r = TR(z); k = np.interp(z, [0, 20, LEN], [1, .85, .5]) * (1 if i % 2 == 0 else .74); a = .12 * (-1) ** i; o = lambda x, dz: F.tail([(x * math.cos(a), x * math.sin(a), z + dz)])[0]; M.append(lock([o(r - .18, -.15), o(r + .40 * k, .06), o(r + .58 * k, .50 * k), o(r + .92 * k, 1.15 * k)], .32 * k, .09 * k + .02, F.cy, 'dark', 'tail', 6, 8)); z += .72; i += 1
    F.add(M); M = []
    for i in range(7):
        a = (i - 3) / 3; L = (2.7 - 1.0 * abs(a)) * (1 if i % 2 else .85); g = a * .85; bx, bz = math.sin(g), math.cos(g); e = A(.08 * a, .05 * (i % 2 - .5), LEN - 1.6); w = lambda t, b: e + A(bx * L * t - bz * b * np.sign(a or 1), (i % 2 - .5) * .25 * t, bz * L * t + abs(bx) * b); M.append(lock(F.tail([w(0, 0), w(.3, .10), w(.62, -.06), w(1, .28)]), .30, .11, F.cy, 'dark', 'tail', 6, 10))
    F.add(M)
    # smoke: the end of him is never quite there
    def wisp(z, s, k, x):
        P = [(x - .10, s * .30, -1.1), (x + .10, s * .62, -.3), (x + .02, s * .92, .6), (x + .30, s * .80, 1.5), (x + .72, s * 1.02, 2.1), (x + 1.02, s * 1.30, 1.9), (x + .92, s * 1.40, 1.5)]
        return white(loft(F.tail([(a * k, b * k + s * TR(min(z, LEN)) * .5, z + c * k) for a, b, c in P]), [(.13 * k * q, .19 * k * q) for q in (.05, .7, 1, .85, .62, .36, .08)], 8, 34, up=F.cy, cap=.5, sec='lens', on=f'chain{min(46, int(round(z / LEN * 47)))}'), .85)
    F.add([wisp(z, s, k, x) for z, s, k, x in ((LEN - 4.2, 1, .85, .1), (LEN - 3.0, -1, 1.05, .1), (LEN - 1.6, 1, 1.15, .1), (LEN - .7, -1, .95, .2), (LEN - .2, 1, .70, .5))])
    # ---- the coat: green silk, open down the front and only as long as the ribs, bordered in gold everywhere it ends; a short sleeve over a very wide one
    def cloth(gs, region, soft=None):
        """Silk gives with whatever is under it, point by point. soft(points) -> (joint, how much of it hangs free)."""
        for g in gs if isinstance(gs, list) else [gs]:
            n = len(F.out); F.add(g); q = F.out[n]; q['w'] = F.bind(q['v'], region)
            if soft:
                for j, k in soft(q['v']): q['w'] *= (1 - k)[:, None]; q['w'][:, F.ix[j]] += k
    wr = lambda z: np.interp(z, [-1.9, -1.2, -.5, .3, 1.0, 1.5], [1.34, 1.26, 1.18, 1.22, 1.04, .84]); gp = lambda z: np.interp(z, [-1.9, -1.0, .4, 1.5], [.92, .80, .66, .52])
    def coat(u, v, off=0): z = 1.52 - 3.25 * v; g = gp(z); a = g + (2 * math.pi - 2 * g) * u; r = wr(z) + off + .06 * math.cos(a * 7) * step(.3, 1, v); return A(-.12 - .06 * v + r * .94 * math.cos(a), r * 1.04 * math.sin(a), z + .12 * math.cos(a * 2) * v + .10 * step(.25, 0, v) * -math.cos(a))
    free = lambda P: [(j, step(-.5, -1.7, P[:, 2]) * step(-.2, .7, P[:, 0]) * (P[:, 1] * s > 0) * .8) for j, s in (('robeL', 1), ('robeR', -1))]
    cloth(shell(coat, 57, 17, .10, 0, col='dark'), 'body', free)
    cloth(pair(shell(lambda u, v: coat(-.012 + .062 * u, v * 1.0, .065), 4, 20, .07, col='acc')), 'body', free); cloth(shell(lambda u, v: coat(u, .915 + .095 * v, .06), 57, 3, .07, col='acc'), 'body', free); cloth(shell(lambda u, v: coat(u, -.02 + .07 * v, .06), 45, 3, .07, col='acc'), 'body')
    def tube(fr, z0, z1, r0, r1, col, on, fold=0, n=26, m=8, drop=0):       # a sleeve round a limb: it hangs a little where it is wide
        def f(u, v): a = u * 2 * math.pi; d = fr((math.cos(a), math.sin(a), 0))[0] - fr((0, 0, 0))[0]; r = r0 + (r1 - r0) * v ** 1.3 + fold * math.cos(a * 7) * v; return fr((r * math.cos(a), r * math.sin(a), z0 + (z1 - z0) * v))[0] - Z * max(0, -d[2]) * drop * v ** 1.6
        return shell(f, n, m, .08, col=col, on=on, closed=True), f
    up_, fup = tube(F.up, .15, 1.45, .70, .84, 'dark', 'armL', .03, drop=.12); lo_, flo = tube(F.fo, -.05, 2.05, .50, 1.0, 'dark', 'armL', .045, 30, 11, drop=1.15)
    trim = lambda f, v0, k, n: shell(lambda u, v: (lambda c, p: c + (p - c) * k)(np.mean([f(q, v0 + (1.02 - v0) * v) for q in np.linspace(0, 1, 9)[:-1]], 0), f(u, v0 + (1.02 - v0) * v)), n, 3, .09, col='acc', closed=True)
    cap = [loft([F.sh + A(-.05, -.55, .12), F.sh + A(0, 0, .04), F.up((0, 0, .7))[0]], [.66, .76, .70], 20, 12, col='dark', on='armL', cap=.2), loft([F.up((0, 0, .9))[0], F.up((0, 0, 1.8))[0], F.el, F.fo((0, 0, .4))[0]], [.50, .55, .58, .57], 18, 18, col='dark', on='armL', cap=.2)]
    hem = lambda P: [(j, step(.9, 2.3, (P * A(1, s, 1) - F.el) @ F.dF) * step(.1, -.9, (P * A(1, s, 1) - F.el - ((P * A(1, s, 1) - F.el) @ F.dF)[:, None] * F.dF)[:, 2]) * (P[:, 1] * s > 0) * .8) for j, s in (('cuffL', 1), ('cuffR', -1))]
    for s in (1, -1):
        w = lambda gs: gs if s > 0 else [g.flip() for g in gs]; r = 'armL' if s > 0 else 'armR'; cloth(w(cap + up_ + trim(fup, .80, 1.04, 26)), r); cloth(w(lo_ + trim(flo, .80, 1.03, 30)), r, hem)
    # a red cord, the gold sun on it, and a tassel
    cord = [lay(q, a, .14) for q, a in ((.70, math.pi), (.69, 2.3), (.655, 1.55), (.59, .95), (.52, .50), (.465, .10))]; F.add(pair(loft(cord, [.06] * 6, 7, 30, col='main', on='body'))); sc = cord[-1] * A(1, 0, 1) + A(.14, 0, -.34)
    F.add(lathe([(.02, .14), (.24, .12), (.31, .06), (.39, .09), (.44, .02), (.39, -.06), (.02, -.08)], sc, (1, 0, .10), 24, col='acc', on='seal'), [horn([sc + A(0, .39 * math.cos(a), .39 * math.sin(a)), sc + A(.02, .72 * math.cos(a), .72 * math.sin(a))], .10, 6, 4, col='acc', on='seal') for a in np.linspace(0, 2 * math.pi, 13)[:-1]], lathe([(.02, .17), (.15, .15), (.19, .10)], sc, (1, 0, .10), 14, col='glow', on='seal'),
          ball(sc + A(.03, 0, -.86), .12, None, 'acc', 'seal', 10), [loft([sc + A(.03 + .05 * math.cos(a), .05 * math.sin(a), -.90), sc + A(.04 + .10 * math.cos(a), .10 * math.sin(a), -1.25), sc + A(.04 + .13 * math.cos(a), .13 * math.sin(a), -1.75)], [.05, .06, .03], 5, 6, col='main', on='seal') for a in np.linspace(0, 2 * math.pi, 8)[:-1]])
    # barbels from the upper lip: out in front, round, and away behind; and a beard
    F.add(pair(loft(H((1.66, .34, .08), (2.02, .64, -.02), (2.12, 1.02, .06), (1.72, 1.36, -.02), (1.05, 1.55, -.34), (.30, 1.85, -.42), (-.45, 2.30, -.15), (-1.05, 2.65, -.10)), [.080, .074, .066, .058, .050, .040, .028, .008], 7, 48, cap=0, col='acc', on='barbL')))
    B_ = []
    for i in range(7): y = (i - 3) * .10; l = 1.35 - .15 * abs(i - 3); p = j1(1.48 - .10 * abs(i - 3), y, -.42); B_.append(lock([p + A(0, 0, .14), p + A(.03, y * .5, -.35 * l), p + A(-.10, y * .9, -.75 * l), p + A(-.42, y * .8, -1.15 * l)], .16, .10, (1, y, .2), 'dark', 'beard'))
    F.add(B_)
    return F
