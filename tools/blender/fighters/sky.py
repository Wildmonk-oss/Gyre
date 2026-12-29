"""The sky dragons' shared body: one long tube, evenly thick from the throat back, and nothing else as big as it is.
What makes the kind: a body built in links, each flaring to a lip over the next, with a pair of flat rudders at the joints and an oval ring let into each flank;
a broad flat wedge of a head that is mostly jaw; two long blades of horn running straight back off the brow and two short ones off the corners of the jaw; and arms
so small they are an afterthought, three claws each, slung close under the throat. No chest, no mane, no hair. The arms do not reach: the whole body goes."""
from kit import *
from hands import *
from bull import Skin

def slab(o, ex, ey, pts, th, col='main', on='body', tip=.45, w=.022):
    """A flat blade cut to the outline pts (x along ex, y along ey), thinner toward the far end of ex. Its edges are planed off and worn bright."""
    ex, ey = unit(ex), unit(ey - unit(ex) * np.dot(ey, unit(ex))); n = np.cross(ex, ey); m = len(pts); X = max(p[0] for p in pts); k = [th * (1 - (1 - tip) * max(0, p[0]) / X) for p in pts]
    v = [o + ex * x + ey * y + n * s * t for s in (1, -1) for (x, y), t in zip(pts, k)]; return crisp(Geo(v, [tuple(range(m)), tuple(range(2 * m - 1, m - 1, -1))] + [(i, i + m, (i + 1) % m + m, (i + 1) % m) for i in range(m)], None, col, on), w, 1)

# a rudder: out along x, back along y. The front edge is long and swept, the back edge short and notched
RUDDER = [(-.25, -.30), (.35, -.12), (1.05, .42), (1.72, 1.32), (1.12, 1.10), (.92, 1.42), (.40, 1.02), (-.25, .95)]
def rudder(o, out, back, k, on, col='main', th=.09):
    """The rudder in its own colour, over a thinner one a little further back that shows as a coloured edge."""
    P = [(x * k, y * k) for x, y in RUDDER]; return [slab(o, out, back, P, th * k, col, on), slab(o + unit(back) * .17 * k + unit(out) * .06 * k, out, back, P, th * .55 * k, 'acc', on)]

def dragon(name, kind, ln, joints, R=.80, mark='acc', horn2=False, spine=False, ribbons=False, big=0, hk=1.36, links=3.5, pearl=False):
    hang = [dict(name='jaw', on='head', at=[.42, 0, 2.86], jaw=.62)]
    if ribbons: hang += [dict(name='barbL', on='head', at=[1.0, .75, 2.75], y=.10, z=.14, x=.08, drag=.35, rate=1.8)]
    F = Fighter(name, dict(u=.98, f=.92, reach=.37, sh=[.34, .58, .86], rest=[1.32, 1.16, .20], head=[.40, 3.05], r0=.24, r1=.20, r2=.17, hr=.34, tor=dict(w=.80, d=.78, h=2.8), lift=1.5,
        chain=dict(kind=kind, at=[-.10, 0, -1.7], dir=[0, 0, -1], up=[-1, 0, 0], len=ln, n=joints), hang=hang, gear=dict(head=dict(t=[-.35, .80, .42], b=[.55, .62], c=1.05, r=1.0), sh=.42), **({'big': 1} if big else {}), **({'pearl': True} if pearl else {})))
    X, Y, Z = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1); K = hk; H = lambda *P: F.headf(np.array(P, float) * K); h1 = lambda *p: H(p)[0]
    # ---- the raised front of it: three links, bent like a swan's neck, no wider at the arms than anywhere else
    AX = [(-.16, 0, -2.6), (-.10, 0, -1.7), (.16, 0, -.7), (.24, 0, .3), (-.04, 0, 1.2), (-.42, 0, 2.0), (-.30, 0, 2.7), (.25, 0, 3.10)]; zs = [q[2] for q in AX]; axis = lambda z: A(np.interp(z, zs, [q[0] for q in AX]), 0, z)
    def link(z0, z1, r0, r1, on): P = [axis(z) for z in np.linspace(z0, z1, 4)]; return loft(P, [(r0 * .97, r0), (r0 * 1.0, r0 * 1.03), ((r0 + r1) / 2 * 1.02, (r0 + r1) / 2 * 1.05), (r1 * .97, r1)], 24, up=X, cap=.22, on=on)
    front = [link(-2.6, -.95, R * 1.0, R * .92, 'body'), link(-1.10, .95, R * 1.12, R * .90, 'body'), link(.80, 2.05, R * 1.02, R * .80, 'body'), loft([axis(1.7), axis(2.2), axis(2.7), AX[-1]], [(R * .80, R * .84), (R * .76, R * .82), (R * .74, R * .84), (R * .66, R * .80)], 22, up=X, on='neck')]
    front += pair([ball(F.sh + A(-.10, -.18, .02), (.34, .28, .34))])                                   # just enough of a shoulder for the arm to grow out of
    # ---- the rest of it, straight down the chain
    n = joints; J = lambda z: f"chain{int(round(np.clip(z / ln, 0, 1) * (n - 1)))}"; rad = lambda q: R * float(np.interp(q / ln, [-.1, 0, .45, .70, .88, 1.0], [1, 1, .96, .74, .44, .12]))
    cuts = [-.9]; step_ = links
    while cuts[-1] < ln - 2.2: cuts.append(cuts[-1] + step_); step_ *= .955
    cuts[-1] = ln; tl = []
    for a, b in zip(cuts, cuts[1:]): last = b == ln; tl.append(loft(F.tail([(0, 0, q) for q in (a - .1, a + (b - a) * .35, a + (b - a) * .75, b + (0 if last else .12))]), [(rad(q) * k, rad(q) * k * 1.03) for q, k in ((a, .90), (a + (b - a) * .35, .97), (a + (b - a) * .75, 1.05), (b, 1.13 if not last else .8))], 22, 16, up=(-1, 0, 0), cap=.18, on='tail'))
    # ---- head: flat on top, widest at the hinge of the jaw, a blunt snout that hooks down over the lower lip
    skull = [loft(H((-.55, 0, .16), (-.05, 0, .25), (.55, 0, .24), (1.15, 0, .17), (1.70, 0, .11), (2.02, 0, .02)), [(.30 * K, .50 * K), (.36 * K, .72 * K), (.33 * K, .68 * K), (.27 * K, .52 * K), (.22 * K, .38 * K), (.15 * K, .20 * K)], 28, 34, on='head')]
    skull += pair([loft(H((-.55, .48, .02), (-.05, .70, .0), (.55, .62, .02), (1.2, .42, .02), (1.75, .24, -.01)), [(.20 * K, .20 * K), (.24 * K, .22 * K), (.18 * K, .17 * K), (.14 * K, .14 * K), (.11 * K, .12 * K)], on='head'), loft(H((-.30, .50, .44), (.30, .52, .46), (.85, .40, .36)), [(.11 * K, .20 * K), (.13 * K, .20 * K), (.05 * K, .08 * K)], on='head')]) + [ball(h1(1.98, 0, -.06), (.14 * K, .17 * K, .17 * K), rot(0, 25, 0), on='head')]
    face = Skin(F.flesh(skull, vox=.06, smooth=3, keep='geo')); torso = Skin(F.flesh(front, vox=.07, smooth=3, keep='geo')); tail = Skin(F.flesh(tl, vox=.08, smooth=2, keep='geo'))
    # ---- arms: thin, and three claws
    arm = pair([loft([F.sh + A(-.05, -.18, .02), F.sh, F.up((0, 0, .55))[0], F.el], [.22, .235, .205, .160], on='armL'), loft([F.el, F.fo((0, 0, .28))[0], F.fo((0, 0, .65))[0], F.ha], [.165, .185, .145, .118], on='armL')])
    hand, claws = open_hand(F, .52, 2, w=.30, L=.98, r=.150, wrist=(.20, .21), spread=20, pitch=(18, -26, -56), thumb=dict(L=.92), claw=dict(L=.66, r=.90), pad=False)
    F.flesh(front + arm + pair(hand), vox=.048, smooth=3, tris=7600); F.flesh(tl, vox=.075, smooth=2, tris=8200, long=.7); F.flesh(skull, vox=.055, smooth=3, tris=3000); F.add(pair(claws))
    # ---- mouth: long and wide open to the hinge. Dark inside, a flat tongue, few teeth and big ones
    jaw = [loft(H((-.30, 0, -.20), (.30, 0, -.27), (1.05, 0, -.26), (1.62, 0, -.22), (1.86, 0, -.17)), [(.15 * K, .60 * K), (.16 * K, .60 * K), (.13 * K, .43 * K), (.11 * K, .27 * K), (.07 * K, .13 * K)], 24, on='jaw')]; F.flesh(jaw, vox=.055, smooth=3, tris=1300)
    F.add(loft(H((-.1, 0, -.09), (.7, 0, -.10), (1.72, 0, -.10)), [(.05, .60 * K), (.05, .50 * K), (.05, .20 * K)], 16, 10, col='dark', on='head'), loft(H((-.1, 0, -.125), (.6, 0, -.13), (1.58, 0, -.115)), [(.05, .54 * K), (.05, .47 * K), (.04, .18 * K)], 16, 10, col='dark', on='jaw'), loft(H((.1, 0, -.09), (.8, 0, -.07), (1.42, 0, -.08)), [(.05, .20 * K), (.05, .19 * K), (.025, .07 * K)], 10, 10, col='acc', on='jaw'))
    T = [talon(H((x, y, -.03), (x + .03, y * 1.03, -.03 - l * .6), (x - .06, y, -.03 - l)), r) for x, y, l, r in ((1.76, .19, .44, .095), (1.32, .36, .25, .070), (.86, .49, .27, .075))] + [talon(H((x, y, -.20), (x + .03, y * 1.05, -.20 + l * .6), (x - .04, y * 1.03, -.20 + l)), r, on='jaw') for x, y, l, r in ((1.55, .19, .36, .080), (1.08, .37, .24, .065))]
    F.add(pair(T))
    # ---- eyes: narrow, lit, in a dark socket cut on a slant under one straight brow
    look = unit(A(.52, .84, .16)); EP = face.out(h1(.62, .25, .20), look, 4); b1 = unit(np.cross(Z, look)); b2 = np.cross(look, b1); q_ = math.radians(17); s1, s2 = b1 * math.cos(q_) + b2 * math.sin(q_), b2 * math.cos(q_) - b1 * math.sin(q_)
    s1 = s1 if s1[0] < 0 else -s1; fr = np.array([look, s1, np.cross(look, s1)]).T; up_ = np.cross(look, s1); up_ = up_ if up_[2] > 0 else -up_
    F.add(pair([ball(EP - look * .05, (.13, .43, .22), fr, 'dark', 'head', 20), ball(EP - look * .01, (.13, .33, .145), fr, 'glow', 'head', 18), ball(EP + look * .085 - s1 * .06, (.045, .045, .115), fr, 'dark', 'head', 10)]))
    F.add(pair(crisp(bar([(h1(x, y, z), w, .13, .10) for x, y, z, w in ((-.35, .60, .56, .15), (.15, .635, .545, .21), (.62, .56, .44, .19), (1.02, .42, .30, .07))], unit(A(.35, .85, -.35)), .5, col='main', on='head'), .03, 2)))
    F.add(pair([ball(face.out(h1(1.80, .10, .05), unit(A(.35, .55, .75)), 3), (.10, .045, .05), rot(0, 20, 25), 'dark', 'head', 10)]))
    # a plate down the middle of the snout, its edges straight: the one hard line on a smooth head
    top = lambda x, y: face.out(h1(x, y, .0), Z, 3); F.add(crisp(shell(lambda u, v: top(-.35 + 2.05 * v, (2 * u - 1) * float(np.interp(v, [0, .35, .8, 1], [.16, .27, .13, .03]))) + Z * .045, 7, 12, .09, col='main', on='head'), .03, 1))
    # ---- horns. Off the brow: two long flat blades, straight back, a notch cut in the outer edge. Off the jaw: two short ones
    def blade(P, W, up, th, on): S = spline(H(*P), 15); q = np.interp(np.linspace(0, 1, 15), np.linspace(0, 1, len(W)), W); return crisp(bar([(p, w * K, th * K * (1 - .7 * i / 14), th * K * (1 - .7 * i / 14)) for i, (p, w) in enumerate(zip(S, q))], up, .72, .72, col='main', on=on), .02, 1)
    L = 1.18 if horn2 else 1.0; B = [(.10, .43, .44), (-.75, .66, .70), (-1.85 * L, .90, .98), (-3.05 * L, 1.02, 1.36 * L)]; side = unit(A(.12, .80, -.60)); F.add(pair([blade(B, [.17, .27, .25, .19, .01], side, .085, 'head')]))
    S = spline(H(*B), 21); F.add(pair([slab(S[9], unit(A(-.55, .75, -.25)), -X, [(-.1, -.35), (.45, .0), (.85, .62), (.35, .48), (-.1, .55)], .07, 'main', 'head')]))
    F.add(pair(crisp(bar([(S[i] + unit(np.cross(S[i + 1] - S[i], side)) * .085 * K * (1 - .7 * i / 20) * .9, .055 * K * (1 - i / 24), .045, .045) for i in range(3, 18)], side, .4, .4, 'acc', 'head'), .012, 1)))          # a line let into the top of it
    F.add(pair([blade([(-.02, .66, -.10), (-.55, .92, -.22), (-1.25, 1.10, -.26), (-1.75, 1.14, -.12)], [.16, .20, .13, .01], unit(A(.1, .35, .93)), .075, 'head')]))
    if horn2: F.add(pair([blade([(-.30, .24, .50), (-.90, .32, .98), (-1.70, .38, 1.50), (-2.35, .36, 2.15)], [.12, .16, .11, .01], Y, .075, 'head')]))
    if ribbons: F.add(pair(loft(H((.55, .58, -.08), (.35, 1.10, -.30), (-.45, 1.60, -.28), (-1.50, 1.80, .10), (-2.45, 1.95, .05), (-3.35, 2.25, .55)), [(.035, .085), (.035, .10), (.035, .10), (.03, .09), (.03, .07), (.01, .01)], 8, 40, cap=.2, col='acc', on='barbL')))
    # ---- rings let into the flanks, a rudder pair behind the arms and at every other joint, and a dark seam under each lip
    def oval(S_, o, ax, out, sd, a, b, on, r=.052): C = []; [C.append(S_.out(o + ax * math.cos(t) * a + 0 * sd, unit(out + sd * math.sin(t) * b), 3)) for t in np.linspace(0, 2 * math.pi, 29)[:-1]]; return ring(np.array(C), r, mark, on)
    for z, a in ((-.12, .56), (1.38, .34)): F.add(pair(oval(torso, axis(z) + X * 0, Z, unit(A(-.35, 1, 0)) if z < 1 else Y, X, a, .52, 'body' if z < 1 else 'body')))
    F.add(oval(torso, axis(-.55), Z, X, Y, .30, .42, 'body'))
    seam = lambda S_, o, ax, x, y, on: ring(np.array([S_.out(o, x * math.cos(t) + y * math.sin(t), 3) for t in np.linspace(0, 2 * math.pi, 33)[:-1]]), .045, 'dark', on)
    for z in (-1.03, .88): F.add(seam(torso, axis(z), Z, X, Y, 'body'))
    F.add(pair(rudder(axis(.70) + A(-.30, R * .62, 0), unit(A(-.62, .78, .10)), unit(A(-.35, .05, -1)), 1.12, 'chest')))
    T_ = lambda *p: F.tail([p])[0]; tx, ty, tz = T_(1, 0, 0) - F.c0, T_(0, 1, 0) - F.c0, T_(0, 0, 1) - F.c0
    for i, (a, b) in enumerate(zip(cuts, cuts[1:])):
        r = rad((a + b) / 2)
        if b < ln: F.add(seam(tail, T_(0, 0, b + .16), tz, tx, ty, 'tail'))
        if b - a > 1.5 and r > .22: F.add(pair_tail(F, oval(tail, T_(0, 0, (a + b) / 2), tz, unit(ty + tx * .45), tx, (b - a) * .27, .50, 'tail', .052 * max(.6, r / R))))
        if i % 2 == 1 and b < ln: k = max(.55, 1.05 * rad(b) / R); g = rudder(T_(rad(b) * .50, rad(b) * .58, b - .75 * k), unit(ty + tx * .55), tz, k * 1.05, J(b - .1)); F.add([q for h in g for q in pair_tail(F, h)])
        if spine and b < ln and b > ln * .52: k = .62 * rad(b) / R + .12; F.add(slab(T_(rad(b) * .8, 0, b - 1.0 * k), tx, tz, [(x * k, y * k) for x, y in RUDDER], .09 * k, 'acc', J(b - .1)))
    # ---- and the end of it: two pairs of rudders set as a fluke
    for z, k, f in ((ln - 2.0, .95, .15), (ln - .75, 1.25, -.05)): F.add([q for h in rudder(T_(0, rad(z) * .4, z), unit(ty + tx * f), unit(tz + ty * .12), k, J(z)) for q in pair_tail(F, h)])
    return F

def pair_tail(F, g): m = g.copy(); m.v[:, 1] *= -1; m.f = [q[::-1] for q in g.f]; return [g, m]
