"""Cinderling: a fire salamander, small and wiry, down on all fours with his head up and grinning.
From life: smooth wet skin, a head too big for the body, wide round snout, eyes that bulge, slim limbs held out to the side with the elbows back, long round-tipped
fingers spread flat on the ground, a lithe back that bends as he walks, bold dark blotches along it, a pale underside and a long round tail.
From the bestiaries: it is born in flame, so his mane is a fire and his tail ends in one. All he wears is a charred scarf, knotted at the throat under a brass button.

He is drawn the way he stands, level (`lv`), and then tipped back into the chest's own space, which leans forward when he stands. So when a blow asks for an upright
chest he rears up on his hind legs for it, and drops back onto his hands after."""
from kit import *
from bull import Skin

LEAN, TW = .70, .06                                                         # how far the chest leans over, standing
CX, CZ, FLOOR = 1.9, 4.6, 1.75                                              # where the chest is, standing, and how high the ground is under it
G = FLOOR - CZ                                                              # the ground, seen from the chest
U, W = 2.5, 2.6
SH, HAND = A(-.1, 1.42, .85), A(3.55, 3.0, FLOOR + .36)                    # shoulder (chest space), left hand (where it stands)
HIP, WAIST = (-1.85, 0, -.52), (-.75, 0, -.22)
LEG = dict(hip=(-1.85, .62, -.55), knee=(-.90, 2.15, -.40), ankle=(-1.95, 2.35, G + .42), ball=(-1.30, 2.62, G + .17))
NECK, HEAD, TILT = [(.95, 0, .42), (1.35, 0, .62)], (1.72, 0, .86), -.20      # TILT: how the head is modelled on the chest; standing, the neck lifts it level

arr = lambda P: np.atleast_2d(np.asarray(P, float))
def pitch(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])                    # nose down by a
R0 = pitch(LEAN); lvd = lambda P: arr(P) @ R0; unl = lambda P: arr(P) @ R0.T; pt = lambda *p: lvd([p])[0]; l3 = lambda p: pt(*p).round(4).tolist()      # level to chest, and back
lv = lambda gs: [g.to(lvd) for g in gs]
HD = pt(*HEAD); hR = pitch(TILT); HK = 1.2; hs = lambda P: HD + HK * arr(P) @ hR.T; h1 = lambda *p: hs([p])[0]                    # the head's own space: x to the nose
def wrist(S, H):                                                            # how a hand lies at the end of an arm, as rogue/avatar.js works it out
    d, p = unit(H - S), A(-.55, .75, -.65); p = unit(p - d * d.dot(p)); L = np.linalg.norm(H - S); c = (U * U + L * L - W * W) / (2 * U * L); f = unit(H - S - d * U * c - p * math.sqrt(1 - c * c) * U)
    k = A(0, 0, 1) - f * f[2]; k = unit(k if k @ k >= .02 else A(-1, 0, 0)); return np.array([f, np.cross(k, f), k]).T
# the hand is drawn flat on the ground where it stands, then carried back to where the arm is modelled
RZ = rot(0, 0, math.degrees(TW)); REST = lvd([HAND - A(CX, 0, CZ)])[0]; MS, MB = wrist(RZ @ (R0 @ SH) + A(CX, 0, CZ), HAND), wrist(SH, REST)
paw = lambda P: REST + ((arr(P) - A(0, 0, HAND[2] - FLOOR)) @ MS) @ MB.T; p1 = lambda *p: paw([p])[0]                # x forward, y out, z up from the ground
pdir = lambda *v: p1(*v) - p1(0, 0, 0)

FLAMES = []
def flame(fr, P, r, on, flat=.6, up=(0, 1, 0), m=22):
    """A tongue of fire: S-curved, fattest a third of the way up, drawn out to a point."""
    C = fr(spline(P, m)); t = np.linspace(0, 1, m); w = r * np.minimum(1, .72 + 1.0 * t) * (1 - t ** 1.8) ** .8 + .03; FLAMES.append(np.column_stack([C, t, w])); return loft(C, np.column_stack([np.maximum(w * flat, .05), w]), 12, m, up, cap=.3, on=on)
def burning(P, N):
    """Fire is hottest at the root: bright, then gold, then the red it goes out in."""
    X = np.vstack(FLAMES); D = np.concatenate([np.stack([(d := np.sqrt(((P[i:i + 1500, None] - X[None, :, :3]) ** 2).sum(2)) - .5 * X[None, :, 4]).min(1), X[(j := d.argmin(1)), 3], X[j, 4], np.sqrt(((P[i:i + 1500] - X[j, :3]) ** 2).sum(1))], 1) for i in range(0, len(P), 1500)])
    t = D[:, 1] + .14 * (D[:, 3] / D[:, 2] - .8); return [('main', np.ones(len(P))), ('acc', step(.86, .74, t)), ('glow', step(.62, .50, t))]

def digit(fr, P, r, on, tip=1.5):
    """A finger or a toe: a slim jointed rod with a round pad for an end. P: knuckle, joints, tip."""
    P = arr(P); n = len(P); C, Q = [P[0]], [r * 1.05]
    for i in range(n - 1): C += [(P[i] + P[i + 1]) / 2, P[i + 1]]; Q += [r * .86, r * (1.08 if i < n - 2 else .95)]
    return [loft(fr(C), Q, 12, on=on, cap=.5), ball(fr([P[-1] + unit(P[-1] - P[-2]) * r * .5 + A(0, 0, -.01)])[0], r * tip, None, on=on, n=14)]
def spread(fr, at, yaws, Ls, r, on, rise=.30, pad=.15):                     # fingers from a palm at `at`, arched up at the knuckle and down on their pads
    o = []
    for y, L in zip(yaws, Ls): a = math.radians(y); d = A(math.cos(a), math.sin(a), 0); k = A(*at) + d * .26; o += digit(fr, [k + A(0, 0, .02), k + d * L * .42 + A(0, 0, rise - at[2]), k + d * L * .78 + A(0, 0, (rise + pad) / 2 - at[2] - .01), k + d * L + A(0, 0, pad - at[2])], r, on)
    return o

def build():
    FLAMES.clear(); Z = A(0, 0, 1)
    knuckle, thumb = (.42, .16, .30), (.0, -.30, .24)
    F = Fighter('salamander', dict(feet=FLOOR, aside=6.6, wide=1.1, whirl=.5, stoop=.8, panel=1.1, hr=.42, face=[[.3, 0, .3, 1.15], [1.2, 0, 0, .95]], u=U, f=W, sh=SH.tolist(), rest=REST.round(4).tolist(), head=[float(HD[0]), float(HD[2])], r0=.48, r1=.36, r2=.40, tor=dict(w=1.15, d=.95, h=2.4),
        spine=[l3(HIP), l3(WAIST)], legs={k: l3(v) for k, v in LEG.items()}, paws=1, neck=[l3(p) for p in NECK], sway=.8,
        stance=[LEAN, TW, CX, CZ, [HAND[0] + .45, -HAND[1], HAND[2]], [HAND[0] - .1, HAND[1], HAND[2]], -.115],
        chain=dict(kind='brand', at=l3((-2.25, 0, -.56)), dir=lvd([(-1, 0, -.55)])[0].tolist(), up=lvd([(0, 0, 1)])[0].tolist(), len=8.6, n=17), motes='fire',
        hang=[dict(name='jaw', on='head', at=h1(-.1, 0, -.1).tolist(), jaw=.40), dict(name='fingL', on='handL', at=p1(*knuckle).tolist(), grip=.55, ax=pdir(.25, 1, 0).tolist()), dict(name='thumbL', on='handL', at=p1(*thumb).tolist(), grip=.45, ax=pdir(1, .4, 0).tolist()),
            dict(name='fireT', on='head', at=h1(-.1, 0, .8).tolist(), y=.10, x=.07, drag=.55, rate=3.3), dict(name='fireL', on='head', at=h1(-.2, .9, .3).tolist(), y=.08, z=.08, drag=.5, rate=2.9, ph=.9), dict(name='fireB', on='head', at=h1(-.6, 0, .5).tolist(), y=.10, x=.06, drag=.6, rate=2.6, ph=1.7),
            dict(name='torch', on='chain15', at=[0, 0, 0], y=.10, x=.12, drag=.5, rate=3.6),
            dict(name='ragL', on='chest', at=pt(1.55, .20, -.25).tolist(), y=.10, x=.08, drag=.7, rate=2.3), dict(name='wispL', on='chest', at=pt(.10, .35, 1.05).tolist(), y=.12, x=.10, z=.10, drag=.9, rate=2.8)],
        gear=dict(head=dict(t=[-.2, 1.15, .3], b=[1.05, .85], c=1.15, r=1.15), sh=.80)))
    TL = F.rig['chain']['len']; next(h for h in F.rig['hang'] if h['name'] == 'torch')['at'] = F.tail([(0, 0, TL * 15 / 16)])[0].round(4).tolist()
    # ---- one skin: a slim trunk, high at the shoulder, small in the waist
    body = [loft([(1.25, 0, .42), (.75, 0, .28), (.10, 0, .10), (-.60, 0, -.18), (-1.25, 0, -.42), (-1.85, 0, -.52), (-2.35, 0, -.54)], [(.58, .66), (.82, .98), (.86, 1.04), (.73, .87), (.67, .80), (.68, .84), (.56, .62)], 24)]
    body += pair([ball((.55, .72, .42), (.62, .48, .50)), loft([(.75, .35, .72), (.35, .55, .78), (-.3, .45, .45)], [.30, .36, .22]), ball((-1.80, .55, -.45), (.55, .42, .46))])
    neck = [loft([(.70, 0, .30), (1.15, 0, .48), (1.75, 0, .80)], [(.66, .78), (.62, .76), (.60, .80)], 20, on='neck')]
    grin = lambda y: .30 * (np.abs(y) / 1.25) ** 2.2
    def smile(g): q = (g.v - HD) @ hR / HK; g.v = g.v + np.outer(grin(q[:, 1]) * step(-.5, .5, q[:, 0]) * (1 if g.on == 'jaw' else step(.55, -.15, q[:, 2])), h1(0, 0, 1) - HD); return g
    hl = lambda P, q, n=20, m=None, **k: loft(hs(P), [x * HK if np.isscalar(x) else (x[0] * HK, x[1] * HK) for x in q], n, m, up=hR @ Z, **k); hb = lambda p, q, **k: ball(h1(*p), np.array(q) * HK, hR, **k)
    skull = [hl([(-.55, 0, .28), (.0, 0, .38), (.62, 0, .40), (1.14, 0, .33), (1.52, 0, .23)], [(.52, .84), (.66, 1.20), (.66, 1.30), (.57, 1.10), (.43, .78)], 28, on='head')]
    skull += pair([hb((.80, .78, .72), (.52, .50, .46), on='head'), hb((1.88, .22, .45), (.10, .12, .08), on='head'), hl([(.35, 1.00, .05), (-.15, 1.0, .05), (-.55, .75, .05)], [.30, .34, .24], on='head')]); skull = [smile(g) for g in skull]
    ua, fa = F.up, F.fo; at = lambda f, *p: f([p])[0]
    arm = [loft([F.sh + lvd([(-.1, -.55, -.05)])[0], F.sh, at(ua, 0, 0, .7), at(ua, 0, 0, 1.6), F.el], [.44, .47, .40, .31, .32], on='armL'), loft(ua([(-.14, 0, .4), (-.18, 0, 1.0), (-.08, 0, 1.8)]), [.26, .30, .18], on='armL'), ball(F.el, .35, None, on='armL'),
        loft([F.el, at(fa, 0, 0, .6), at(fa, 0, 0, 1.6), F.ha], [.31, .36, .27, .21], on='armL'), loft([F.ha, p1(.0, .0, .34), p1(.22, .05, .28), p1(.45, .10, .24)], [.22, .24, (.20, .32), (.16, .34)], 14, up=pdir(0, 0, 1), on='handL')]
    arm += spread(paw, (.22, .08, .24), (-22, 12, 46, 82), (1.10, 1.22, 1.12, .92), .105, 'fingL') + spread(paw, (.02, -.06, .24), (-66,), (.92,), .11, 'thumbL')
    J = {k: A(*v) for k, v in LEG.items()}; ft = lambda P: arr(P) + A(J['ankle'][0], J['ankle'][1], G); d = J['ball'] - J['ankle']; fy = math.degrees(math.atan2(d[1], d[0]))
    leg = [loft([J['hip'] + A(0, -.25, .05), J['hip'], (J['hip'] + J['knee']) / 2 + A(-.05, 0, .06), J['knee']], [.50, .52, .46, .30], on='legL'), ball(J['knee'], .31, None, on='legL'), loft([J['knee'], J['knee'] * .62 + J['ankle'] * .38 + A(-.08, .04, 0), J['ankle']], [.29, .31, .17], on='legL'),
        loft([J['ankle'], J['ankle'] + d * .5 + A(0, 0, .02), J['ball']], [(.17, .18), (.15, .24), (.13, .32)], 14, on='legL')] + spread(ft, (d[0] * .72, d[1] * .72, .20), [fy + y for y in (-58, -28, 0, 28, 60)], (.80, .98, 1.05, .95, .74), .098, 'legL', .24, .14)
    tail = [loft(F.tail([(0, 0, z) for z in (-.45, .2, 1.4, 3.0, 4.8, 6.4, 7.8, 8.6)]), [.56, .60, .56, .46, .37, .29, .22, .16], 18, 44, on='tail')]
    soft = lv(body + neck) + skull + pair(arm) + pair(lv(leg)) + tail
    # markings: blotches down the back, on the limbs and round the tail; pale under the chin, the belly and the tail
    rng = np.random.default_rng(11); SP = []
    for x, y, z, r in ((.55, .35, 1.1, .20), (.35, -.45, 1.1, .24), (-.05, .15, .85, .22), (-.15, .75, .55, .20), (-.35, -.40, .65, .26), (-.60, .35, .50, .19), (-.75, -.72, .10, .20), (-1.0, .10, .25, .24), (-1.25, .60, .05, .22), (-1.45, -.35, .12, .23), (-1.8, .25, .10, .22), (-2.0, -.55, -.1, .22), (.1, -.95, .25, .19), (-.5, .82, .0, .17)): SP.append((pt(x, y, z), r))
    for s in (1, -1):
        for f, L in ((ua, ((-.35, .1, .35, .22), (-.25, -.25, 1.0, .20), (.15, .32, 1.45, .17), (-.30, .05, 2.0, .17))), (fa, ((-.3, .1, .3, .17), (-.1, .32, .9, .17), (-.25, -.1, 1.6, .13)))): SP += [(at(f, *q[:3]) * A(1, s, 1), q[3]) for q in L]
        SP += [(pt(x, y * s, z), r) for x, y, z, r in ((-1.75, 1.0, -.05, .22), (-1.35, 1.45, -.25, .19), (-1.6, 1.85, -.6, .17), (-1.6, 2.35, -1.2, .16), (-1.95, 2.5, -1.75, .13))]
    for i, z in enumerate(np.arange(.5, 7.2, .62)): a = (.0, 1.0, -.8, .5, -1.3)[i % 5]; r = np.interp(z, [0, 8], [.52, .22]); SP.append((F.tail([(r * math.cos(a), r * math.sin(a), z)])[0], r * .62))
    SC, SR = np.array([q[0] for q in SP]), np.array([q[1] for q in SP])
    def paint(P, N):
        L, M = unl(P), unl(N); H = (P - HD) @ hR / HK; head = step(1.35, 1.75, L[:, 0]); q = (P - F.c0) @ F.cd; wob = .16 * np.sin(P[:, 0] * 9 + 1) * np.sin(P[:, 1] * 8) + .14 * np.sin(P[:, 2] * 10); spot = np.zeros(len(P))
        for i in range(0, len(P), 2000): spot[i:i + 2000] = (step(1.25, .85, np.linalg.norm(P[i:i + 2000, None] - SC[None], axis=2) / SR[None] * (1 + wob[i:i + 2000, None]))).max(1)
        trunk = (np.abs(P[:, 1]) < .85) * (L[:, 0] > -2.4); under = np.where(q > .3, step(-.45, -.75, N @ F.cx), step(-.30, -.62, M[:, 2]) * trunk); limb = np.clip((np.abs(P[:, 1]) > 1.25) * (L[:, 0] < 1.2) + (np.abs(P[:, 1]) > 1.75) + (L[:, 2] < -.9), 0, 1)
        lip = step(-.02, -.10, H[:, 2] - .02 - grin(H[:, 1])) * step(.0, .3, H[:, 0]); return [('acc', under * (1 - limb)), ('acc', lip * head * (1 - limb)), ('dark', spot * (1 - head) * (1 - under * (1 - limb)))]
    folds = [both(crease(lvd([(.45 - i * .30, 1.05, .55 - i * .12), (.25 - i * .30, 1.05, .0 - i * .12), (.15 - i * .30, .70, -.55 - i * .06)]), .06, .07)) for i in range(5)]
    F.flesh(soft, vox=.055, smooth=3, tris=44000, paint=paint, marks=folds, long=.32, soft=.2, wblur=3)
    # ---- the mouth: a wide pale jaw hung open a crack, dark inside, a tongue, small teeth
    jaw = [smile(g) for g in [hl([(-.25, 0, -.34), (.35, 0, -.62), (.95, 0, -.66), (1.38, 0, -.55)], [(.24, .84), (.36, 1.08), (.29, .94), (.17, .62)], 28, on='jaw')]]
    F.flesh(jaw, vox=.05, smooth=4, tris=2200, paint=lambda P, N: [('acc', np.ones(len(P)))])
    F.add(*[smile(hl(P, q, 22, 12, col=c, on=o)) for P, q, c, o in (([(-.1, 0, -.14), (.7, 0, -.18), (1.42, 0, -.13)], [(.10, .80), (.10, .98), (.09, .52)], 'dark', 'head'), ([(-.1, 0, -.26), (.6, 0, -.28), (1.28, 0, -.27)], [(.16, .70), (.16, .92), (.12, .48)], 'dark', 'head'),
        ([(-.1, 0, -.32), (.6, 0, -.37), (1.26, 0, -.41)], [(.10, .80), (.10, .92), (.07, .52)], 'dark', 'jaw'), ([(.2, 0, -.28), (.9, 0, -.32), (1.28, 0, -.36)], [(.07, .4), (.09, .50), (.05, .30)], 'main', 'jaw'))])
    up_, dn = Skin(skull[0]), Skin(jaw[0])
    for sk, z, s, on, n in ((up_, -.17, -1, 'head', 15), (dn, -.46, 1, 'jaw', 14)):
        for a in np.linspace(-1.35, 1.35, n): o = h1(.45, 0, z + float(grin(1.10 * math.sin(a)))); d = hR @ A(math.cos(a), math.sin(a), 0); q = sk.out(o, d, 3) - d * (.07 if s < 0 else .08); v = hR @ A(0, 0, s); F.add(horn([q - v * .07, q + v * .06, q + v * .19], .068, 6, 4, on=on))
    # ---- eyes: big and round, set in the skin, each one solid light
    e = h1(.98, .86, .78); f = unit(hR @ A(.76, .64, .10)); k = unit(np.cross(hR @ Z, f)); h = np.cross(f, k); er = .52
    F.add(pair(ball(e, er, None, 'glow', 'head', 26)))          # one solid light: no pupil
    def lid(u, v): a = (u - .5) * 3.3; s = f * math.cos(a) + k * math.sin(a); q = math.radians(50 - 3 * a) + v * math.radians(88); return e + (s * math.cos(q) + h * math.sin(q)) * er * (1.10 - .04 * v)
    F.add(pair(shell(lid, 20, 8, .08, col='main', on='head')))
    F.add(pair(ball(h1(1.96, .24, .46), (.06, .07, .05), hR, 'dark', 'head', 8)))
    # ---- fire
    def fire(name, L, tris): F.flesh([flame(*a, on=name) for a in L], vox=.05, smooth=1, tris=tris, paint=burning, long=.3)
    def lick(fr, o, d, L, r, bend, sd): o, d, sd = A(*o), unit(d), A(*sd); return (fr, [o, o + d * L * .30 + sd * bend * .55, o + d * L * .66 - sd * bend * .45, o + d * L + sd * bend * .8], r)
    rg = np.random.default_rng(8); top = [(hs, [(.35, 0, .78), (-.1, 0, 1.0), (-.6, 0, .7)], .62)]
    for x, y, L, b in ((.46, .10, 1.15, .22), (.34, -.52, 1.25, -.24), (.32, .60, 1.0, .20), (.02, -.12, 1.95, -.34), (-.05, .52, 1.65, .30), (-.02, -.88, 1.45, .26), (.0, .98, 1.15, -.24), (-.42, .14, 2.15, .36), (-.42, -.58, 1.75, -.30), (-.40, .80, 1.50, .26), (.20, .28, .85, -.20), (.22, -.24, .95, .2)):
        top.append(lick(hs, (x, y, .74 - .30 * y * y), (-.40, y * .55, 1), L, .20 + .085 * L, b, (.45, 1, 0)))
    fire('fireT', top, 7000)
    side = [lick(hs, (-.10, .92, .42), (-.45, .85, .80), 1.35, .30, .24, (1, 0, .3)), lick(hs, (-.20, .98, .12), (-.70, .95, .30), 1.15, .28, -.22, (.4, 0, 1)), lick(hs, (-.34, .90, -.18), (-.9, .85, -.05), .95, .25, .18, (.4, 0, 1))]
    n0 = len(F.out); fire('fireL', side, 2300)
    for o in F.out[n0:]: F.out.append(dict(o, v=o['v'] * A(1, -1, 1), n=o['n'] * A(1, -1, 1), t=o['t'][:, ::-1], w=(lambda w: (w.__setitem__((slice(None), F.ix['fireR']), 1), w)[1])(np.zeros_like(o['w'])))); break
    fire('fireB', [lick(hs, (-.40, q * .75, z), (-1, q * .5, .75 - .2 * i), L, .30, .24 * (-1) ** j, (.3, .6, 1)) for i, (z, L) in enumerate(((.55, 1.45), (.20, 1.15))) for j, q in enumerate((-.9, -.3, .35, .95))], 3600)
    tq = lambda P: F.tail(arr(P) + A(0, 0, TL - 9.0))
    fire('torch', [(tq, q[:4], q[4]) for q in (((0, 0, 8.3), (.14, .06, 9.2), (-.22, -.1, 10.2), (.16, .1, 11.5), .52), ((.1, .05, 8.3), (.50, .2, 9.0), (.42, .2, 9.7), (.85, .35, 10.6), .32), ((-.1, -.05, 8.3), (-.50, -.2, 8.9), (-.50, -.24, 9.6), (-.95, -.4, 10.3), .32), ((0, .1, 8.3), (.0, .5, 8.9), (-.1, .5, 9.5), (.1, .9, 10.2), .30), ((0, -.1, 8.3), (.1, -.5, 8.8), (.05, -.48, 9.4), (.25, -.85, 10.0), .28))], 3600)
    # ---- the scarf: two turns of charred cloth round the root of the neck, ends in front under the button, ends blowing behind
    def turn(c, n, rx, ry, r, w): n = unit(n); x = unit(np.cross(A(0, 1, 0), n)); a = np.linspace(0, 2 * math.pi, 33)[:-1]; return ring([A(*c) + x * math.cos(q) * rx + A(0, 1, 0) * math.sin(q) * ry + n * .05 * math.sin(3 * q + w) for q in a], r, 'dark', 'body', 10)
    F.flesh(lv([turn((1.18, 0, .46), (1, 0, .62), .90, .98, .27, 0), turn((.90, 0, .46), (1, 0, .40), 1.0, 1.10, .27, 1), turn((1.02, 0, .28), (1, 0, .95), 1.02, 1.04, .25, 2), loft([(1.45, 0, .0), (1.62, 0, -.45), (1.50, 0, -.95)], [(.26, .85), (.24, .62), (.10, .20)], 16, up=(1, 0, .3), col='dark')]), vox=.055, smooth=2, tris=6500, long=.3,
        marks=[both(crease(lvd([(1.9, .1, -.45), (1.75, .55, -.1), (1.2, .95, .25), (.6, .9, .7)]), .07, .08)), both(crease(lvd([(1.7, .0, -.8), (1.6, .45, -.45), (1.1, 1.05, .0)]), .06, .07))])
    def rag(P, w, on, seed):                                                # a strip of cloth with a torn end
        r = np.random.default_rng(seed); C = spline(P, 12); T = np.gradient(C, axis=0); sd = unit(np.cross(unit(T.mean(0)), A(0, 1, 0)) * .25 + A(0, 1, 0)); J = np.array([-.30, .05, .25, .0, -.35, -.05, .22, .30, -.05]) * r.uniform(.5, .8)
        def f(u, v): i = int(round(v * 11)); q = (u - .5) * 2; b = w * (.55 + .6 * v) * (1 - .35 * v ** 4); return C[i] + sd * q * b + unit(T[i]) * np.interp(u * 8, range(9), J) * v ** 5 + np.cross(unit(T[i]), sd) * .07 * math.sin(q * 3.2 + v * 4)
        return lv(shell(f, 17, 12, .08, col='dark', on=on))
    F.add(pair(rag([(1.72, .12, -.35), (1.88, .30, -.70), (1.84, .52, -1.10), (1.72, .68, -1.60)], .34, 'ragL', 3)))
    F.add(pair(rag([(.35, .25, .95), (-.15, .40, 1.25), (-.75, .55, 1.25), (-1.40, .70, 1.55)], .42, 'wispL', 7)), rag([(.35, .0, 1.0), (-.10, .1, 1.35), (-.6, .15, 1.65), (-1.15, .1, 1.70)], .36, 'wispL', 9))
    b = pt(2.06, 0, -.40); n = lvd([(1, 0, -.15)])[0]; F.add(lv([ball((1.86, 0, -.38), (.24, .34, .28), None, 'dark')]), lathe([(.05, -.10), (.20, -.09), (.24, .0), (.20, .09), (.10, .13), (.02, .14)], b, n, 20, col='acc'))
    up0 = lambda z: at(ua, 0, 0, z); F.rig['gear']['arm'] = [.95, 1.9, .47]
    return F
