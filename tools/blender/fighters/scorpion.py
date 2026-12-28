"""Night Shift: a scorpion that stands up.
From life: one shield (the carapace) over the head end, a pair of eyes on a hump in the middle of it and small ones at its front corners; two stubby pincers
under its front edge; then seven back plates that lap like roof tiles, and a tail of five keeled barrels, each longer than the last, out of the very end of
the body. The arms are the feelers: a flared femur, a swollen patella, and a hand drawn out into one fixed finger with one movable finger hinged under it.
Armour is `main`, the skin that shows between plates is `dark`, venom is `acc`."""
from kit import *

def build():
    F = Fighter('scorpion', dict(u=2.5, f=2.45, sh=[.05, 1.55, .75], rest=[1.75, 3.0, -2.1], head=[.45, 1.75], r0=.5, r1=.42, r2=.42, tor=dict(w=1.6, d=1.2, h=2.6),
        chain=dict(kind='sting', at=[-.62, 0, -2.45], dir=[-.86, 0, -.5], up=[.5, 0, -.86], len=19, n=34),
        hang=[dict(name='cheliL', on='head', at=[1.0, .3, 1.45], jaw=.42, ax=[0, .35, .94]), dict(name='thumbL', on='handL', at=[0, 0, 0], jaw=.62, ax=[0, 1, 0]),
              *[dict(name=f'leg{i}L', on='chest', at=a, x=.05, z=.07, y=.03, drag=.25, rate=2.0 + i * .3, ph=i * 1.9) for i, a in enumerate([[.35, .8, -1.05], [-.05, .85, -1.55], [-.35, .75, -2.0]])]],
        gear=dict(head=dict(t=[-.35, 1.2, .1], b=[1.1, .55], c=.85, r=1.1), sh=.85)))
    H = F.headf; one = lambda f, *p: f([p])[0]
    ROLL = rot(26, 0, 0); hand = lambda P: F.hand((np.atleast_2d(np.asarray(P, float)) * 1.0) @ ROLL.T)          # the pincer is rolled so its lower finger is also the outer one
    th = [h for h in F.rig['hang'] if h['name'].startswith('thumb')]; hinge = one(hand, 1.12, 0, -.42); ax = unit(one(hand, 0, 1, 0) - F.ha)
    for h, s in zip(th, (1, -1)): h['at'] = [float(hinge[0]), float(s * hinge[1]), float(hinge[2])]; h['ax'] = [float(s * ax[0]), float(ax[1]), float(s * ax[2])]

    # ---- trunk: deep chest, waist, and the body's end swept back into the tail
    SP = [(.05, 0, 1.75), (.02, 0, 1.0), (.10, 0, .1), (.05, 0, -.9), (-.15, 0, -1.8), (-.55, 0, -2.4), (-1.1, 0, -2.72)]; SR = [(.62, .8), (.95, 1.3), (1.0, 1.28), (.82, 1.0), (.66, .8), (.56, .62), (.44, .48)]
    body = [loft(SP, SR, 26, 40, up=(1, 0, 0), col='dark')]
    # the hips of the legs meet at the breastbone, like ribs
    ribs = []
    for i, (z0, y1, z1) in enumerate([(.55, 1.22, 1.15), (.18, 1.25, .45), (-.2, 1.12, -.25), (-.55, .92, -.95)]): ribs.append(loft([(1.0 - i * .03, .2, z0), (.92 - i * .03, .7, (z0 + z1) / 2 + .02), (.42 - i * .03, y1, z1)], [(.10, .10), (.16, .24), (.2, .30)], 12, col='main'))
    body += pair(ribs)
    neck = [loft([(.0, 0, 1.1), (.25, 0, 1.75), (.55, 0, 1.95)], [(.8, .9), (.66, .78), (.5, .7)], 20, up=(1, 0, 0), col='dark', on='neck')]
    skull = [loft(H([(-.5, 0, .1), (.2, 0, .12), (.8, 0, .02), (1.05, 0, -.06)]), [(.42, .85), (.46, .95), (.42, .86), (.3, .62)], 22, col='main', on='head')]
    # ---- arms: three pieces of armour with skin at the joints
    seg = lambda fr, zs, rs, c, **k: loft(fr([(x, 0, z) for x, z in zs]), rs, 18, col=c, on='armL', **k)
    arm = [loft([(-.1, .95, .85), F.sh + A(0, -.1, .02), one(F.up, 0, 0, .5), one(F.up, 0, 0, 1.4), F.el], [.62, .5, .36, .36, .37], 18, col='dark', on='armL'), loft([F.el, one(F.fo, 0, 0, .5), one(F.fo, 0, 0, 1.6), F.ha], [.37, .36, .3, .28], 18, col='dark', on='armL')]
    Z = one(hand, 0, 0, 1) - F.ha
    palm = [loft(hand([(-.12, 0, 0), (.3, 0, .02), (.85, 0, .06), (1.35, 0, .16), (1.75, 0, .38)]), [(.28, .26), (.68, .52), (.86, .62), (.7, .5), (.38, .3)], 22, 30, up=Z, col='main', on='handL'),
            loft(hand([(1.35, 0, .3), (1.95, 0, .58), (2.55, 0, .52), (3.05, 0, .2)]), [(.42, .36), (.3, .27), (.22, .2), (.12, .12)], 14, up=Z, col='main', on='handL')]
    def tube(fr, z0, z1, prof, on, keels=8, n=32, m=9, k0=.13, flat=1.0, bow=0):
        """A length of keeled armour in a limb's own space: prof = radii along it."""
        V = []
        for t in np.linspace(0, 1, m):
            q = float(spline(prof, 41)[int(round(t * 40))][0]); k = k0 * q * math.sin(math.pi * min(1, t)) ** .5
            for j in range(n): a = j / n * 2 * math.pi; w = abs((a * keels / (2 * math.pi)) % 1 - .5) * 2; e = q * (1 - .045 * (1 - w)) + k * math.exp(-((1 - w) / .42) ** 2); V.append((e * math.cos(a) * flat + bow * math.sin(math.pi * t), e * math.sin(a), z0 + (z1 - z0) * t))
        f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(m - 1) for j in range(n)] + [tuple(range(n))[::-1], tuple((m - 1) * n + j for j in range(n))]
        return Geo(fr(V), f, None, 'main', on)
    tooth = lambda P, r, on, col='acc': loft(P, [r, r * .72, .012] if len(P) > 2 else [r, .012], 7, 5, cap=0, col=col, on=on)
    # ---- tail: a cord of skin, and over it five barrels with eight keels, crowned with teeth at the far end
    seglen = [2.35, 2.65, 3.0, 3.4, 3.95]; R0 = [.68, .68, .66, .62, .56]; z = -.45; barrels = []
    for i, (L, r) in enumerate(zip(seglen, R0)):
        barrels.append(tube(F.tail, z + .1, z + L - .06, [r * k for k in (.68, .95, 1.0, 1.0, 1.0, 1.03, 1.10, .80)], 'tail'))
        for a in (-45, 0, 45):                                                          # teeth on the outer keels, leaning on along the tail
            c, q = math.cos(math.radians(a)), math.sin(math.radians(a)); barrels.append(tooth(F.tail([(r * .95 * c, r * .99 * q, z + L * .66), (r * 1.22 * c, r * 1.26 * q, z + L * .84), (r * 1.42 * c, r * 1.46 * q, z + L * 1.0)]), .15, 'tail'))
        z += L
    tl = [loft(F.tail([(0, 0, -.9), (0, 0, .4), (0, 0, 5), (0, 0, 10), (0, 0, 15.0)]), [.46, .52, .5, .46, .38], 14, 50, col='dark', on='tail')]
    tl.append(loft(F.tail([(0, 0, z + .0), (.04, 0, z + .4), (.12, 0, z + 1.15), (.02, 0, z + 1.95), (-.08, 0, z + 2.35)]), [.3, .56, .76, .48, .27], 22, 24, up=(0, 1, 0), col='acc', on='tail'))
    def keel(P):                                                                        # the hand's ridges, from the wrist out on to the fixed finger
        o = np.zeros(len(P)); near = np.linalg.norm(P - F.ha, axis=1) < 3.6
        if near.any(): o[near] = sum(crease(hand(L), .09, d)(P[near]) for L, d in KL)
        return o
    KL = [([(.25, .40, .42), (.8, .5, .62), (1.4, .38, .62), (2.2, .16, .74)], -.15), ([(.25, .52, .0), (.8, .66, .1), (1.35, .54, .16)], -.15), ([(.3, .45, -.42), (.8, .5, -.55), (1.2, .36, -.4)], -.13), ([(.3, -.42, .3), (.85, -.52, .5), (1.4, -.4, .5)], -.13)]
    HM = np.array([unit(one(hand, *e) - F.ha) for e in np.eye(3)])
    def red(P, N): q = (P * np.c_[np.ones(len(P)), np.sign(P[:, 1]), np.ones(len(P))] - F.ha) @ HM.T; return [('dark', step(-.06, .06, q[:, 0] - 1.42 - .55 * np.abs(q[:, 2] - .42) + .25 * np.abs(q[:, 1])) * (np.linalg.norm(q, axis=1) < 4))]      # the fingers are red, in a point up the hand
    F.flesh(body + neck + skull + pair(arm + palm) + tl, vox=.075, smooth=3, tris=9300, marks=[both(keel)], paint=red)
    F.add(barrels)
    F.add(pair([tube(F.up, .28, 2.5, [.34, .44, .46, .46, .48, .55, .60, .46], 'upL', 6, 30, 9, .14), tube(F.fo, -.14, 2.16, [.40, .56, .64, .60, .55, .50, .50, .36], 'foL', 6, 30, 9, .13, bow=.05)]))
    # shoulder guard: a domed plate rooted under the edge of the head shield
    c0 = F.sh + A(-.02, -.16, -.02); M = rot(-42, 6, 0)
    def dome(u, v, l=0):
        a = u * 2 * math.pi; out = math.exp(-(((a - math.pi / 2 + math.pi) % (2 * math.pi) - math.pi) / .55) ** 2); r = math.sin(v * 1.55 + .001) * (1 + .12 * v ** 6 + l + .30 * out * v ** 2)          # a shield, not a ball: it runs to a blunt point down the arm, with a keel along the middle
        return c0 + M @ (A(.84 * math.cos(a) * r, .80 * math.sin(a) * r, .60 * math.cos(v * 1.55) + .13 * out * math.sin(math.pi * v) - .16 * out * v ** 3))
    F.add(pair([g.set(on='halfL') for g in shell(dome, 30, 7, .12, col='main', closed=True) + shell(lambda u, v: dome(u, .93 + .09 * v, .03), 30, 2, .12, col='acc', closed=True)]))
    F.add(pair(ball(c0 + M @ A(0, 0, .54), (.22, .22, .13), M, 'main', 'halfL', 10)))
    # the patella hoods the elbow
    F.add(pair(loft(F.fo([(.34, 0, .95), (.45, 0, .40), (.40, 0, -.10), (.12, 0, -.44)]), [(.10, .16), (.17, .42), (.19, .44), (.10, .16)], 12, 12, up=F.fo([(1, 0, 0)])[0] - F.el, sec='keel', col='main', on='foL')))

    # ---- the seven back plates
    spine = spline([(.02, 0, 1.75), (-.02, 0, 1.0), (.04, 0, .1), (.0, 0, -.9), (-.2, 0, -1.75), (-.6, 0, -2.35), (-1.25, 0, -2.8)], 80); rad = spline([(1.0, 1.32), (1.12, 1.5), (1.16, 1.48), (.98, 1.2), (.8, .98), (.68, .76), (.54, .58)], 80); tan = np.gradient(spine, axis=0)
    def at(s, a, lift=0): q = np.clip(s, 0, 1) * 79; i = min(int(q), 78); k = q - i; c = spine[i] * (1 - k) + spine[i + 1] * k; r = rad[i] * (1 - k) + rad[i + 1] * k; t = unit(tan[i]); b = np.cross(t, [0, 1, 0]); b = b if b[0] < 0 else -b; return c + b * (r[0] + lift) * math.cos(a) + A(0, 1, 0) * (r[1] + lift) * math.sin(a)
    plates = []; cut = np.linspace(.06, 1.0, 8)
    for i in range(7):
        w = math.radians([94, 112, 108, 104, 100, 100, 104][i])
        plates += shell(lambda u, v: at(cut[i] - .03 + (cut[i + 1] - cut[i] + .055) * v - .02 * (1 - abs(2 * u - 1) ** 2) * 0, (2 * u - 1) * w, -.02 + .15 * v ** 1.4 + .05 * math.exp(-((2 * u - 1) / .09) ** 2) * v), 26, 5, .12, col='main')
        if i: plates += shell(lambda u, v: at(cut[i] - .03 + (cut[i + 1] - cut[i] + .055) * (.90 + .13 * v), (2 * u - 1) * w * 1.005, -.005 + .15 * (.9 + .13 * v) ** 1.4 + .05 * math.exp(-((2 * u - 1) / .09) ** 2)), 26, 2, .12, col='acc')
    for i in range(3, 7): plates += shell(lambda u, v: at(cut[i] - .04 + (cut[i + 1] - cut[i] + .05) * v, math.pi + (2 * u - 1) * math.radians([0, 0, 0, 44, 52, 58, 64][i]), -.14 + .13 * v), 14, 5, .1, col='main')
    F.add(plates)
    # ---- carapace: a shield from the brow, over the head, down on to the first plate
    top = spline([(1.52, 0, .34), (1.1, 0, .62), (.4, 0, .84), (-.5, 0, .74), (-1.3, 0, .2), (-1.72, 0, -.62)], 40); wd = spline([.95, 1.12, 1.26, 1.44, 1.58, 1.56], 40)[:, 0]; dp = spline([.10, .42, .8, 1.05, 1.2, 1.25], 40)[:, 0]
    def cara(u, v, lift=0):
        q = v * 39; i = min(int(q), 38); k = q - i; c = top[i] * (1 - k) + top[i + 1] * k; w = wd[i] * (1 - k) + wd[i + 1] * k + lift; d = dp[i] * (1 - k) + dp[i + 1] * k; a = (2 * u - 1) * math.radians(96); s, e = math.sin(a), math.cos(a); f = (1 - v) ** 4
        return one(H, c[0] - .50 * f * abs(s) ** 1.6 + .35 * (1 - e) * v, w * s, c[2] + lift * e - d * (1 - e) + f * (.20 * math.sin(math.pi * min(1, abs(s) * 1.05)) - .10 * e ** 8))      # the brow dips in the middle and lifts over each eye: a scowl
    F.add([g.set(on='head') for g in shell(cara, 36, 15, .17, col='main') + shell(lambda u, v: cara(u, .955 + .05 * v, .05), 30, 2, .13, col='acc')])
    # two keels run back from the brow
    F.add(pair([loft([cara(.5 + .11 + .035 * t, .04 + .8 * t, .03) for t in np.linspace(0, 1, 7)], [.05, .085, .085, .08, .075, .06, .02], 8, 24, col='main', on='head')]))
    # eyes: the great pair under the brow, the pair on the hump, three small ones at each front corner
    eyes = [ball(one(H, 1.13, .50, .20), (.13, .33, .11), rot(27, 0, 34), 'glow', 'head', 14), ball(one(H, 1.235, .47, .19), (.075, .05, .10), rot(12, 0, 34), 'main', 'head', 8), ball(one(H, .74, .12, .88), (.1, .08, .1), None, 'glow', 'head', 10)]
    for i in range(3): eyes.append(ball(one(H, .93 - i * .2, 1.0 + i * .045, .34 - .03 * i), .075, None, 'glow', 'head', 8))
    hump = [loft(H([(1.0, 0, .66), (.72, 0, .84), (.3, 0, .87)]), [(.06, .1), (.13, .2), (.05, .12)], 12, col='main', on='head')]
    # chelicerae
    ch = [loft(H([(.75, .26, -.24), (1.12, .3, -.32), (1.42, .28, -.42)]), [.2, .25, .19], 14, col='dark', on='cheliL'), horn(H([(1.38, .36, -.4), (1.66, .4, -.55), (1.62, .24, -.88)]), .12, 7, 6, on='cheliL'), horn(H([(1.38, .2, -.46), (1.56, .16, -.6), (1.55, .16, -.82)]), .09, 7, 6, on='cheliL')]
    F.add(hump, pair(eyes + ch))
    # ---- movable finger and the teeth of both
    thumb = [loft(hand([(1.0, 0, -.38), (1.45, 0, -.72), (2.1, 0, -.74), (2.7, 0, -.42), (3.05, 0, -.02)]), [(.26, .28), (.31, .29), (.24, .22), (.17, .16), (.05, .05)], 12, 14, up=Z, cap=.6, col='dark', on='thumbL')]
    for i in range(5): x = 1.72 + i * .25; thumb.append(tooth(np.vstack([(q:=hand([(x, 0, [-.55, -.54, -.5, -.4, -.24][i]), (x + .03, 0, [-.3, -.3, -.27, -.19, -.05][i])])), 2 * q[1] - q[0]])[[0, 1]], .085, 'thumbL'))
    teeth = [tooth(hand([(x, 0, y), (x + .02, 0, y - .25)]), .085, 'handL') for x, y in [(1.75, .22), (2.0, .34), (2.25, .37), (2.5, .33), (2.75, .24)]]
    F.add(pair(thumb + teeth))
    # a row of teeth down the outside of the femur and the hand
    sp = lambda fr, x, y, zz, l: tooth(fr([(x, y, zz), (x * 1.0 + l * .75, y * 1.1, zz + .06), (x + l * 1.1, y * 1.15, zz + .28)]), .12, 'upL')
    F.add(pair([sp(F.up, .44, 0, q, l) for q, l in ((.95, .25), (1.4, .32), (1.9, .42))] + [tooth(hand([(x, .1, h), (x - .02, .14, h + l * .7), (x - .2, .16, h + l)]), .13, 'handL') for x, h, l in ((.45, .66, .32), (.85, .84, .4), (1.25, .8, .32))]))
    # the combs a scorpion carries under its waist
    F.add(pair([loft([(.82, .1, -.95), (.86, .5, -1.25), (.72, .9, -1.75)], [.1, .1, .05], 8, 12, col='acc')] + [loft([(.85 - .02 * k, .18 + .11 * k, -1.02 - .11 * k), (.88 - .02 * k, .10 + .10 * k, -1.35 - .13 * k)], [.065, .045], 6, 2, cap=0, col='acc') for k in range(6)]))
    # ---- walking legs
    for i, K in enumerate([[(.25, .75, -1.0), (1.0, 1.55, -.95), (1.65, 2.05, -2.0), (1.7, 2.1, -3.1), (2.1, 2.25, -3.75)], [(-.1, .75, -1.5), (-.1, 1.85, -1.25), (-.15, 2.6, -2.3), (-.2, 2.7, -3.3), (-.1, 3.05, -4.0)], [(-.4, .6, -1.95), (-1.2, 1.45, -1.5), (-1.95, 2.0, -2.35), (-2.1, 2.0, -3.3), (-2.4, 2.3, -3.95)]]):
        K = np.array(K); n = f'leg{i}L'; g = [loft([K[0], (K[0] + K[1]) / 2 + A(0, 0, .06), K[1]], [.19, .26, .17], 8, 6, cap=.4, col='main', on=n), loft([K[1], (K[1] + K[2]) / 2 + A(0, .05, .05), K[2]], [.17, .21, .12], 8, 6, cap=.4, col='main', on=n), loft([K[2], (K[2] + K[3]) / 2, K[3]], [.12, .15, .09], 8, 6, cap=0, col='dark', on=n), horn([K[3], (K[3] + K[4]) / 2 + A(0, .06, 0), K[4]], .1, 7, 5, 'steel', n)]
        F.add(pair(g))
    # ---- the sting
    F.add(horn(F.tail([(-.05, 0, z + 2.05), (.16, 0, z + 2.7), (.05, 0, z + 3.35), (-.5, 0, z + 3.95)]), .34, 14, on='tail'))
    F.out[-1]['w'] = F.bind(F.out[-1]['v'], 'tail')
    return F
