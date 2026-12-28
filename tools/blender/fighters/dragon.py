"""Longwei: a loong, the river and sky dragon of China, drawn as the nine resemblances have it.
A stag's antlers, a camel's long head, a demon's bulging eyes under burning brows, an ox's ears, a snake's neck, a clam's belly (wide pale plates), a carp's
scales, an eagle's claws. One serpent, evenly thick from throat to tail; the mane starts on the crown and never stops, it only thins into the crest down the back
and gathers again as a flame at the tail."""
from kit import *
from hands import *

def lock(P, w, th=.10, up=(0, 0, 1), col='dark', on='head', n=6, m=9):
    """A tongue of flame, or a lock of mane: broad past the root, drawn out to a point."""
    return loft(P, [(th * a, w * b) for a, b in zip(np.interp(np.linspace(0, 1, len(P)), [0, .5, 1], [1, .8, .1]), np.interp(np.linspace(0, 1, len(P)), [0, .3, .6, .85, 1], [.62, 1, .72, .32, .02]))], n, m, up, 'lens', cap=0, col=col, on=on)

def spike(P, r, n=7, m=7, col='steel', on='head', sharp=1.5):
    """kit.horn without its rounded ends, for roots that are buried anyway."""
    t = np.linspace(0, 1, m); g = loft(spline(P, m), [max(.012, r * (1 - q ** sharp)) for q in t], n, m, cap=0, col=col, on=on); g.claw = col == 'steel' and r < .18; return g.ridged() if col == 'steel' else g

def build():
    F = Fighter('dragon', dict(u=2.5, f=2.7, sh=[-.05, 1.45, .75], rest=[1.6, 3.0, -2.5], head=[.55, 3.0], r0=.52, r1=.42, r2=.42, tor=dict(w=1.45, d=1.15, h=2.8), pearl=True,
        chain=dict(kind='lung', at=[-.3, 0, -1.7], dir=[0, 0, -1], up=[-1, 0, 0], len=27, n=36),
        hang=[dict(name='jaw', on='head', at=[.55, 0, 2.85], jaw=.36), dict(name='barbL', on='head', at=[2.55, .55, 3.2], y=.10, z=.16, x=.10, drag=.35, rate=2.0),
              dict(name='mane', on='head', at=[-.2, 0, 3.4], y=.05, z=.05, drag=.22, rate=2.3), dict(name='beard', on='jaw', at=[1.6, 0, 2.2], y=.09, z=.06, drag=.25, rate=2.4, ph=1)],
        gear=dict(head=dict(t=[-.2, .85, .45], b=[.45, .95], c=1.25, r=.9), sh=.95)))
    K = 1.22; hd = lambda *P: F.hd + np.array(P, float) * K; h1 = lambda *p: hd(p)[0]
    # ---- one serpent from the throat down, with arms slung from its shoulders
    body = [loft([(-.15, 0, 1.5), (-.12, 0, .7), (0, 0, -.1), (-.1, 0, -1.0), (-.3, 0, -1.8), (-.3, 0, -2.4)], [(.72, .82), (.92, 1.12), (.93, 1.05), (.82, .88), (.74, .78), (.72, .76)], 24, up=(1, 0, 0))]
    body += pair([ball((.42, .48, .55), (.45, .56, .5), rot(0, 15, 10)), loft([(-.3, .3, 1.7), (-.3, .85, 1.25), (-.1, 1.4, .85)], [.42, .5, .46]), loft([(-.5, .7, .8), (-.55, .75, 0), (-.4, .5, -1.0)], [(.34, .45), (.32, .4), (.2, .25)])])
    neck = [loft([(-.15, 0, .9), (-.38, 0, 1.7), (-.30, 0, 2.4), (.05, 0, 2.95), (.5, 0, 3.15)], [(.78, .84), (.68, .74), (.60, .66), (.56, .62), (.5, .58)], 22, up=(1, 0, 0), on='neck')]
    # ---- head: a camel's, long and high-browed, dipping before a broad upturned nose
    skull = [loft(hd((-.45, 0, .20), (0, 0, .32), (.5, 0, .26), (1.0, 0, .12), (1.5, 0, .14), (1.86, 0, .20)), [(.38, .46), (.46, .62), (.36, .52), (.24, .40), (.23, .38), (.18, .32)], 22, 30, on='head')]
    skull += [ball(h1(1.78, 0, .26), (.26, .36, .22), on='head')]                                                                                       # nose
    skull += pair([ball(h1(1.72, .27, .27), (.27, .20, .20), rot(0, -20, 0), on='head'),                                                            # its wings, blown wide
                   loft(hd((1.10, .20, .42), (.75, .40, .58), (.25, .60, .72), (-.25, .72, .92)), [(.10, .12), (.17, .20), (.17, .20), (.07, .09)], on='head'),   # brow
                   loft(hd((.55, .46, .0), (.1, .62, -.02), (-.3, .56, -.08)), [(.2, .18), (.30, .24), (.22, .2)], on='head'),                              # cheek
                   loft(hd((.25, .50, -.12), (.8, .43, -.10), (1.35, .38, -.06), (1.80, .30, .0), (2.0, .10, .05)), [.11, .13, .13, .14, .13], on='head')])      # the lip, curled over the teeth
    arm = pair([loft([F.sh + A(-.05, -.3, .1), F.sh, F.up((0, 0, .7))[0], F.up((0, 0, 1.6))[0], F.el], [.56, .56, .47, .37, .34], on='armL'), loft(F.up([(-.15, 0, .4), (-.2, 0, 1.0), (-.1, 0, 1.8)]), [.3, .35, .22], on='armL'), loft(F.up([(.16, 0, .7), (.2, 0, 1.3), (.12, 0, 2.1)]), [.24, .28, .2], on='armL'),
                loft([F.el, F.fo((0, 0, .55))[0], F.fo((0, 0, 1.5))[0], F.ha], [.35, .41, .32, .24], on='armL'), loft(F.fo([(-.1, .12, .15), (-.12, .16, .9), (0, .05, 1.8)]), [.25, .32, .18], on='armL')])
    # four-clawed, as a prince's dragon is: three long scaled fingers and a thumb
    foot, claw_ = open_hand(F, 1.22, 3, w=.40, L=1.12, r=.150, wrist=(.20, .21), spread=15, pitch=(20, -26, -58), claw=dict(L=.72, r=.86), pad=True)
    tl = [loft(F.tail([(0, 0, -.7), (0, 0, .6), (0, 0, 6), (0, 0, 13), (0, 0, 19), (0, 0, 24), (0, 0, 26.6)]), [(.72, .76), (.63, .67), (.74, .78), (.72, .75), (.56, .59), (.34, .36), (.12, .12)], 22, 60, up=(-1, 0, 0), on='tail')]
    HW = lambda z: np.interp(z, [-28, -21, -8, -1.7, .3, 1.4, 2.2, 3], [.04, .28, .46, .47, .62, .5, .42, .36])
    def paint(P, N):
        y = P[:, 1]; fx = np.minimum(np.linalg.norm(P * A(1, 1, 1) - F.ha, axis=1), np.linalg.norm(P * A(1, -1, 1) - F.ha, axis=1)); al = np.maximum((P - F.ha) @ F.dF * (y > 0), (P * A(1, -1, 1) - F.ha) @ F.dF * (y < 0)); nape = step(-.15, -.4, N[:, 0]) * step(.8, 1.0, P[:, 2]) * step(.62, .5, np.abs(y)); return [('dark', nape), ('acc', step(.0, .06, al - .10) * (fx < 3.4) * (np.abs(y) > 1.2))]
    F.flesh(body + neck + skull + arm + pair(foot) + tl, vox=.065, smooth=5, tris=13500, paint=paint, marks=[both(crease(hd((1.62, .44, .30), (1.4, .40, .34), (1.25, .30, .30)), .06, .05))])
    skin = F.out[-1]; SK = BVHTree.FromPolygons(skin['v'].tolist(), skin['t'].tolist())
    def follow(n0):
        """What was added since n0 bends exactly as the skin under it does."""
        for q in F.out[n0:]:
            for i, p in enumerate(q['v'].tolist()): t = skin['t'][SK.find_nearest(Vector(p))[2]]; d = 1 / (np.linalg.norm(skin['v'][t] - p, axis=1) + 1e-3); q['w'][i] = (skin['w'][t] * d[:, None]).sum(0) / d.sum()
    # the clam's belly: broad plates from the throat to the tail, each lip over the next
    n0 = len(F.out); z = 2.0; nu = 7
    while z > -26:
        L = np.interp(z, [-26, -14, 0], [.42, .60, .52]); g = []
        for a in np.linspace(-1, 1, nu):
            c = []
            for dz, h, w in ((.12, -.04, .92), (-.4, .07, 1), (-1.10, .12, .98), (-1.20, -.05, .95)):
                zz = z + dz * L - .16 * L * (1 - a * a) * (dz < -.2); y = a * w * (HW(zz) + .03); hit = SK.ray_cast(Vector((4, float(y), float(zz))), Vector((-1, 0, 0)))[0]; hit = hit if hit is not None and hit.x < 1.6 else Vector((.6, y, zz)); c.append(A(hit.x + h * (1 - .75 * a ** 4), y, zz))
            g.append(c)
        ix = lambda i, k: i * 4 + k % 4; F.add(Geo(np.array(g).reshape(-1, 3), [(ix(i, k), ix(i + 1, k), ix(i + 1, k + 1), ix(i, k + 1)) for i in range(nu - 1) for k in range(4)] + [(0, 1, 2, 3), tuple(ix(nu - 1, k) for k in (3, 2, 1, 0))], None, 'acc', 'body')); z -= L
    for q in F.out[n0:]:                                                                 # Blender cannot always tell which side of so flat a piece is out
        if q['n'][np.arange(len(q['n'])) % 4 == 1][:, 0].sum() < 0: q['n'] = -q['n']; q['t'] = q['t'][:, ::-1]
    follow(n0)
    # ---- the jaw hangs open, dark inside, with a tongue
    J = lambda *P: (hd(*P) - A(.55, 0, 2.85)) @ rot(0, 17, 0).T + A(.55, 0, 2.85)
    F.flesh([loft(J((-.15, 0, -.20), (.45, 0, -.30), (1.0, 0, -.30), (1.5, 0, -.24), (1.72, 0, -.18)), [(.18, .50), (.15, .46), (.12, .36), (.12, .29), (.08, .2)], 20, on='jaw'), ball(J((1.55, 0, -.32))[0], (.2, .28, .18), on='jaw')], vox=.055, smooth=4, tris=1300, paint=lambda P, N: [('dark', step(.35, .6, N[:, 2])), ('acc', step(-.3, -.6, N[:, 2]))])
    F.add(loft(J((.1, 0, -.12), (.6, 0, -.10), (1.1, 0, -.02), (1.5, 0, .10), (1.75, 0, .10)), [(.08, .24), (.08, .24), (.07, .22), (.05, .16), (.02, .03)], 10, 16, on='jaw', col='main'))
    # teeth, eyes, nostrils
    th = [spike(hd((x, y, -.10), (x + .03, y + .01, -.10 - l * .6), (x - .04, y, -.10 - l)), r, 7, 7, on='head') for x, y, l, r in ((1.62, .30, .58, .10), (1.30, .35, .26, .07), (1.06, .37, .24, .07), (.82, .39, .22, .07), (1.86, .13, .24, .06))]
    th += [spike(J((x, y, -.18), (x + .03, y + .02, -.18 + l * .6), (x - .03, y, -.18 + l)), r, 7, 7, on='jaw') for x, y, l, r in ((1.46, .27, .50, .09), (1.12, .33, .22, .065), (.86, .37, .22, .065), (1.66, .10, .2, .055))]
    for g in th: g.u[:] = .93                                                               # bone, not horn
    eye = [ball(h1(.66, .44, .36), (.23, .14, .20), rot(0, 0, -24), 'glow', 'head', 14), ball(h1(.73, .545, .365), (.055, .035, .17), rot(0, 8, -24), 'dark', 'head', 10), ball(h1(1.90, .24, .27), (.14, .11, .10), rot(0, 30, 30), 'dark', 'head', 10)]
    # an ox's ears, set low behind the antlers
    ear = [lock(hd((-.12, .58, .42), (-.25, .95, .50), (-.55, 1.28, .46), (-.85, 1.45, .30)), .25, .10, (.3, .2, 1), 'main'), lock(hd((-.10, .66, .46), (-.24, .96, .56), (-.50, 1.22, .53), (-.70, 1.34, .42)), .15, .07, (.3, .2, 1), 'acc')]
    # a stag's antlers: one beam sweeping back, tines off its upper side
    beam = hd((.05, .32, .70), (-.10, .55, 1.25), (-.60, .92, 1.72), (-1.35, 1.10, 2.02), (-1.95, .95, 2.62)); C = spline(beam, 41)
    ant = [spike(beam, .20, 10, 18, 'acc', sharp=2), ball(beam[0], (.21, .21, .12), rot(0, -15, 0), 'acc', n=12)]
    for i, d, l, r in ((8, (.55, .15, .85), .85, .13), (19, (.15, .25, 1), 1.05, .13), (29, (-.05, .5, .9), .80, .11)): d = unit(d); ant.append(spike([C[i], C[i] + d * l * .5 * K + A(-.08, 0, 0), C[i] + d * l * K + A(-.02, 0, .12)], r, 8, 9, 'acc'))
    # ---- hair: flaming brows, whiskers of flame behind the jaw, the mane
    H = [lock(hd((.90 - i * .24, .36 + i * .10, .66 + i * .04), (.62 - i * .30, .50 + i * .13, .92 + i * .05), (.25 - i * .38, .62 + i * .16, 1.02 + i * .10), (-.05 - i * .42, .66 + i * .20, 1.28 + i * .10)), .15, .08, (0, -.4, 1), 'dark') for i in range(3)]
    for i in range(5):
        q = i / 4; H.append(lock(hd((-.05 - .1 * q, .60, .16 - .42 * q), (-.50, .92 + .05 * q, .20 - .52 * q), (-1.02, 1.12, .12 - .70 * q), (-1.55, 1.20 - .05 * q, .42 - .95 * q)), .24, .10, (.2, 1, .2), 'dark' if i % 2 == 0 else 'acc'))
    M = []
    for j, (y, n) in enumerate(((0, 6), (.30, 6), (.52, 5))):
        for i in range(n):
            q = i / (n - 1); ro = spline([h1(.05, 0, .74), h1(-.45, 0, .55), A(-.55, 0, 2.7), A(-.98, 0, 1.9), A(-1.0, 0, 1.2)], 21)[int(q * 20 * (.92 if j else 1))]; ou = spline([A(-.35, 0, 1), A(-.8, 0, .65), A(-1, 0, .3), A(-1, 0, .1), A(-1, 0, 0)], 21)[int(q * 20)]; ou = unit(ou); s = A(0, y * K, -y * .30); ou = unit(ou + A(0, y * .7, 0)); L = (2.5 - .7 * q) * (1 - .12 * j); on = 'mane' if q < .35 else 'neck'
            g = lock([ro + s * 1.0 - ou * .15, ro + s * 1.3 + ou * L * .32 + A(0, 0, .12), ro + s * 1.6 + ou * L * .58 + A(-.12, 0, -.28), ro + s * 1.75 + ou * L * .82 + A(-.30, 0, -.42), ro + s * 1.8 + ou * L * 1.0 + A(-.45, 0, -.12)], .28, .19, (0, 1, .25 * (j > 0)), 'dark', on); M += [g] if j == 0 else pair(g)
    # the crest runs on down the back, a flame to every other scale
    F.add(M); M = []; n0 = len(F.out)
    sp = [(z, 1.0) for z in np.arange(1.0, -1.7, -.62)]
    for i, (z, k) in enumerate(sp): x = float(np.interp(z, [-1.7, -1.0, 0, .7, 1.3], [-1.02, -.90, -.93, -1.02, -.95])); M.append(lock([(x + .22, 0, z + .1), (x - .30, 0, z - .02), (x - .62, 0, z - .36), (x - .78, 0, z - .86)], .30, .10, (0, 1, 0), 'dark', 'body', 6, 7))
    N = 27; F.add(M); follow(n0); M = []
    for i in range(N): q = (i + .3) / N; z = .5 + 24.6 * q; r = np.interp(z, [0, 6, 13, 19, 24, 26.6], [.70, .76, .72, .56, .34, .12]); k = 1 - .45 * q; M.append(lock(F.tail([(r - .2, 0, z - .15), (r + .42 * k, 0, z + .06), (r + .66 * k, 0, z + .55 * k), (r + .98 * k, 0, z + 1.25 * k)]), .36 * k, .10 * k + .02, (0, 1, 0), 'dark', 'tail', 6, 7))
    # and at the tip it all goes up in a brush of flame
    for i in range(9):
        a = (i - 4) / 4; L = (3.3 - 1.5 * abs(a)) * (1 if i % 2 == 0 else .82); g = a * 1.15; bx, bz = math.sin(g), math.cos(g); o = A(.10 * a, .05 * (i % 2 - .5), 25.0 + .5 * (1 - abs(a))); q = lambda t, b: o + A(bx * L * t - bz * b * np.sign(a or 1), (i % 2 - .5) * .25 * t, bz * L * t + abs(bx) * b)
        M.append(lock(F.tail([q(0, 0), q(.3, .10), q(.62, -.06), q(1, .30)]), .34, .12, F.cy, ['dark', 'acc'][i % 2], 'tail', 6, 9))
    # flames licking back off the elbows and the points of the shoulders
    ex = F.up((1, 0, 0))[0] - F.sh; ey = F.up((0, 1, 0))[0] - F.sh; T = []
    for i in range(5):
        q = (i - 2) / 2; o = F.el + ex * .18 + ey * q * .22 + F.dF * (.35 - .15 * abs(q)); L = 1.7 - .45 * abs(q); d = unit(-F.dF * 1.0 + ex * .45 + ey * q * .45 + A(0, 0, .15)); T.append(lock([o, o + d * L * .35 + ex * .16, o + d * L * .7 + A(0, 0, .05), o + d * L + A(-.05, 0, .32)], .23, .09, ey + ex * .3 * q, ['dark', 'acc'][i % 2], 'foL'))
    for i in range(4):
        o = F.sh + A(-.12 - .12 * i, .12 - .08 * i, .42 + .02 * i); L = 1.7 - .15 * i; d = unit(A(-.95, .42 - .24 * i, .10 + .16 * i)); T.append(lock([o - d * .15, o + d * L * .35, o + d * L * .7 + A(-.1, 0, -.08), o + d * L + A(-.12, 0, .22)], .26, .10, (.5, -.3, 1), ['acc', 'dark'][i % 2], 'halfL'))
    # barbels from the upper lip, and a beard
    barb = [loft(hd((1.62, .34, .16), (1.90, .75, .22), (1.75, 1.25, .02), (1.20, 1.60, -.30), (.70, 1.85, -.25), (.35, 2.15, .10), (.0, 2.35, .02)), [.085, .075, .065, .055, .042, .03, .01], 6, 24, cap=0, col='acc', on='barbL')]
    B = []
    for i in range(5): y = (i - 2) * .13; l = 1.15 - .16 * abs(i - 2); p = J((1.50 - .10 * abs(i - 2), y, -.42))[0]; B.append(lock([p + A(0, 0, .12), p + A(-.02, y * .5, -.35 * l), p + A(-.20, y * .9, -.75 * l), p + A(-.55, y * 1.1, -1.1 * l)], .16, .09, (1, y, .2), ['dark', 'acc'][i % 2], 'beard'))
    F.add(pair(claw_ + th + eye + ear + ant + H + T + barb), M, B)
    return F
