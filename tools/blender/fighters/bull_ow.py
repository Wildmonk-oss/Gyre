"""Cinderhorn, a trial in a chunkier, cleaner, more sculpted style: the same bull as bull.py, in fewer and fatter pieces.
From life: the mass of a bull is its hump and neck. The hump stands higher than the head, the neck is thicker than the skull, and the head is slung out in front and
low, with a dewlap from chin to brisket; behind all that the hips are small and the legs short. The arms are a gorilla's: they hang to the floor. An ox yoke of iron
sits round the root of the neck and carries the medallion; the shoulder plates are bolted to it."""
from kit import *
from hands import *
from chunky import *
from parts import rope
from mathutils.kdtree import KDTree

class Skin:
    """The fused skin, to lay things on: straps, plates and hair all follow it."""
    def __init__(s, g): s.t = BVHTree.FromPolygons(g.v.tolist(), g.f)
    def out(s, o, d, far=3.2, r=None):                                      # from inside, along d, to the surface
        h = s.t.ray_cast(Vector(o), Vector(unit(d)), far); return np.asarray(o, float) + unit(d) * (h[3] if h[0] is not None else (r or 1))
    def near(s, p): h = s.t.find_nearest(Vector(p)); q, n = np.array(h[0]), np.array(h[1]); return q, n
    def drape(s, P, off, n=None):                                           # a line laid on the skin, `off` above it
        P = spline(P, n) if n else np.asarray(P, float); o = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, np.size(off)), np.atleast_1d(off)); r = [s.near(p) for p in P]; return np.array([q + m * k for (q, m), k in zip(r, o)]), np.array([m for _, m in r])
    def strap(s, P, w, off=.07, th=.1, n=17, col='dark', on='body', rim=0, rimcol='acc'):
        """A band of leather, w wide, lying on the skin along P."""
        C, N = s.drape(P, off, n); C = blur1(C, 2); N = blur1(N, 4); T = np.gradient(C, axis=0); B = np.cross(T, N); B /= np.linalg.norm(B, axis=1)[:, None]
        def f(u, v): i = u * (n - 1); a = min(int(i), n - 2); k = i - a; q = C[a] * (1 - k) + C[a + 1] * k + (B[a] * (1 - k) + B[a + 1] * k) * (v - .5) * w; h, m = s.near(q); return h + m * off if np.linalg.norm(h - q) < .5 else q
        return shell(f, n, 4, th, rim, rimcol, col, on)
def blur1(X, it):
    for _ in range(it): X = np.vstack([X[:1], (X[:-2] + 2 * X[1:-1] + X[2:]) / 4, X[-1:]])
    return X
def lock(C, N, w, th=.13, col='dark', on='body', n=8, shape=(.62, 1, .92, .6, .05)):
    """A clump of hair along C: thick at the root, to a point."""
    m = len(C); W = np.interp(np.linspace(0, 1, m), np.linspace(0, 1, len(shape)), shape) * w; return loft(C, [(th * (.35 + .65 * x / w), x) for x in W], n, m, N[0], 'lens', cap=0, col=col, on=on).tress()

def gauntlet_tx(F, k=2.0, cuff=(1.0, .9), reach=-.62, on='handL', fr=None, plate='dark', knuckle='acc', cuffed=True):
    """A clenched fist in plate with the proportions of a hand: one plate over the back, and every finger three lames, long, shorter, shortest, each a little
    narrower than the last and lapped over the next, curled down the front, back under and up into the palm; a low cop over each knuckle; the thumb comes out of the
    heel of the hand in three and lies across the first two fingers. The fingers differ in length and fan a little. Left hand; mirror with pair()."""
    f0 = fr or F.hand; h = lambda *P: f0(np.array(P, float) * k)[0] if len(P) == 1 else f0(np.array(P, float) * k); o0 = f0([(0, 0, 0)])[0]; d = lambda v: f0([v])[0] - o0; X, Y, Z = d((1, 0, 0)), d((0, 1, 0)), d((0, 0, 1)); w = .030 * k
    slab = lambda S, side=(0, 1, 0), col=plate, ch=.2, under=.16, w_=w: crisp(bar([(h(p), a * k, b * k, c * k) for p, a, b, c in S], d(side), ch, under, col, on), w_)
    def lame(a, b, wd, th, side=(0, 1, 0), t0=-.10, t1=.96, taper=.88, tip=False, ch=.34):      # one lame from joint a to joint b: flared and proud where it laps the joint behind it, waisted, then drawn in under the next
        a, b = A(*a), A(*b); at = lambda t: a + (b - a) * t
        return slab([(at(t0), wd * 1.02, th * .92, th * .70), (at(t0 + .14), wd * 1.04, th * 1.10, th * .80), (at(.55), wd * .95, th * .96, th * .76), (at(t1 - .12), wd * taper, th * (.74 if tip else .88), th * .70), (at(t1), wd * taper * (.62 if tip else .90), th * (.40 if tip else .70), th * (.42 if tip else .60))], side, ch=ch, under=.30)
    core = [loft(h((-.34, 0, -.02), (.0, 0, -.04), (.42, 0, -.10), (.80, 0, -.12), (.98, 0, -.14)), [(a * k, b * k) for a, b in ((.24, .30), (.24, .35), (.31, .45), (.31, .49), (.24, .47))], 18, 16, up=Z, sec='box', cap=.6, col=plate, on=on)]      # the hand itself, in a mitten of plate: rounded, what the fingers close on
    iron = [slab([((-.14, 0, .17), .36, .13, .06), ((.20, 0, .215), .47, .19, .06), ((.54, 0, .22), .52, .17, .06), ((.84, 0, .19), .53, .09, .06)], ch=.32)]            # back of the hand: one plate, ending short of the knuckles
    rnd = lambda P, R, up_, n=14, m=26, col=plate: loft(h(*P), [(a_ * k, b_ * k) for a_, b_ in R], n, m, up=d(up_), cap=.9, col=col, on=on)
    for i in range(4):                                                      # each finger is one limb of plate: out from under the back plate, over the knuckle, and curled in three bends, thicker at each joint, thinner between, blunt at the tip
        y = (i - 1.5) * .268; l = [.95, 1.05, 1.0, .84][i]; x = [-.03, .03, .0, -.08][i]; wd = [.118, .124, .120, .106][i]; sp = (i - 1.5) * .02
        M, Pj, D, T = A(1.0 + x, y, .15), A(1.05 + x + .22 * l, y + sp, .15 - .44 * l), A(.95 + x, y + sp * 1.5, .10 - .80 * l), A(.60 + x, y + sp * 1.5, -.50 * l)
        mid = lambda a_, b_, k_=.5, out=0.: a_ + (b_ - a_) * k_ + A(out, 0, 0)
        P = [M + A(-.34, -y * .08, -.06), M + A(-.06, 0, .0), mid(M, Pj, .5, .05), Pj + A(.03, 0, -.01), mid(Pj, D, .5, .03), D + A(-.01, 0, -.03), mid(D, T, .55), T]
        R = [(.10, wd * .90), (.150, wd * 1.10), (.128, wd * .98), (.150, wd * 1.10), (.120, wd * .94), (.138, wd * 1.04), (.114, wd * .92), (.088, wd * .78)]      # round in section, swelling at each joint
        iron.append(rnd(P, R, (1, 0, .4)))
        iron += [lathe([(r_ * k * .55, -wd * k * .98), (r_ * k, -wd * k * .78), (r_ * k, wd * k * .78), (r_ * k * .55, wd * k * .98)], h(c_), Y, 10, col=plate, on=on) for c_, r_ in ((Pj + A(-.03, 0, .0), .172), (D + A(.0, 0, .035), .152))]      # the joints: a barrel across the finger where its lames hinge
        iron.append(ball(h(M + A(.0, 0, .075)), (.165 * k, wd * 1.04 * k, .095 * k), np.array([unit(d((1, 0, -.30))), unit(Y), unit(d((.30, 0, 1)))]).T, knuckle, on, 14))      # the cop: a low boss over the knuckle
    B, J, E = A(.26, -.56, -.20), A(.72, -.72, -.50), A(1.15, -.60, -.66)
    iron.append(rnd([A(-.05, -.30, -.05), B, (B + J) / 2 + A(0, -.03, 0), J, (J + E) / 2, E], [(.20, .22), (.21, .20), (.17, .17), (.165, .165), (.14, .15), (.10, .12)], (0, -.6, -.8)))      # the thumb, out of the heel of the hand, shut across the fingers
    iron.append(ball(h(J + A(0, -.02, .0)), (.15 * k, .12 * k, .15 * k), None, knuckle, on, 12))
    if cuffed: r0, r1 = cuff; x1 = .02 * k; iron.append(lathe([(r0 - .22, reach), (r0 - .04, reach), (r0, reach + .06), (r1 + .04, x1 - .24), (r1 + .03, x1 - .06), (r1 - .16, x1 + .02)], o0, X, 28, col=plate, on=on)); iron.append(band(o0 + X * (x1 - .18), X, r1 + .06, on, .13, .09, knuckle, 28))
    for g in iron + core: g.iron = g.col == 'dark'
    return core + iron
# hip, knee, hock, fetlock, hoof
LEG = [A(.0, .82, -2.10), A(1.10, 1.48, -3.05), A(.20, 1.66, -4.45), A(.92, 1.74, -5.50), A(1.12, 1.76, -5.72)]
LEAN = .42                                                                  # his slouch at ease, as REST in rogue/avatar.js has it; the hooves are cut to stand flat at that lean
STANCE = [LEAN, .22, -.5, 6.9, [1.7, -4.0, 2.75], [2.9, 3.9, 2.95], -.16]
def build():
    F = Fighter('bull', dict(feet=.12, aside=7.6, wide=1.17, stoop=.72, whirl=.6, panel=1.32, hr=.80, face=[[.3, 0, .1, 1.0], [1.6, 0, -.75, .85]], u=2.9, f=3.0, sh=[.15, 2.7, 1.15], rest=[1.9, 4.7, -3.7], head=[2.35, .95], r0=1.1, r1=.92, r2=1.0, tor=dict(w=2.3, d=1.7, h=3),
        hang=[dict(name='jaw', on='head', at=[2.6, 0, .15], jaw=.42), dict(name='flapF', on='chest', at=[.75, 0, -2.0], y=.07, drag=.5), dict(name='flapB', on='chest', at=[-.75, 0, -2.0], y=.07, drag=.5, ph=1.2),
            dict(name='medal', on='chest', at=[2.15, 0, -1.0], y=.10, x=.05, drag=.6), dict(name='whip', on='chest', at=[-.7, 0, -1.8], z=.22, y=.08, drag=.7, rate=1.7), dict(name='whip2', on='whip', at=[-2.85, .10, -2.45], z=.30, y=.16, x=.10, drag=.6, rate=2.7, ph=-1.1)]
            + [dict(name=f'mn{r}{k}', on=(('neck' if r == 0 else 'chest') if k == 'a' else f'mn{r}a'), at=[0, 0, 0], x=(.03, .06)[k == 'b'], y=(.04, .07)[k == 'b'], drag=(-.30, -.46)[k == 'b'], rate=1.8 + .25 * r, ph=.9 * r - .8 * (k == 'b')) for r in range(3) for k in 'ab']      # the mane flows: three ranks along the neck and back, each a middle and two sides, each on its own chain of two
            + [dict(name=f'ms{r}{k}L', on=(('neck' if r == 0 else 'chest') if k == 'a' else f'ms{r}aL'), at=[0, 0, 0], x=(.04, .07)[k == 'b'], y=(.035, .065)[k == 'b'], z=(.02, .04)[k == 'b'], drag=(-.26, -.42)[k == 'b'], rate=2.05 - .2 * r, ph=1.7 + .8 * r - .8 * (k == 'b')) for r in range(3) for k in 'ab'],
        spine=[-1.75, -.55], stance=STANCE, legs=dict(zip(('hip', 'knee', 'ankle', 'ball'), [p.tolist() for p in LEG])),
        gear=dict(head=dict(t=[-.1, 1.0, .1], b=[.95, .75], c=1.35, r=1), sh=2.15)))
    hd = lambda *P: F.headf(P); up, fo, ha = F.up, F.fo, F.hand; X = (1, 0, 0); big = lambda gs: [g.grow(1.2, F.hd) for g in gs]
    # trunk: a barrel hung from the hump, narrowing to the belt
    # trunk: everything is hump and shoulder; it falls away to a narrow waist
    body = [loft([(-.55, 0, 2.6), (-.45, 0, 1.6), (.05, 0, .35), (.12, 0, -.8), (.0, 0, -1.7), (-.05, 0, -2.5)], [(1.25, 1.35), (1.85, 2.3), (1.70, 2.2), (1.06, 1.36), (.80, 1.0), (.76, .98)], 24, up=X), ball((-.85, 0, 2.75), (1.5, 1.55, 1.25)), ball((.15, 0, 2.75), (1.2, 1.35, 1.0))]
    body += pair([loft([(-.6, .5, 3.1), (-.4, 1.45, 2.55), (.0, 2.3, 1.7)], [1.1, 1.08, .85]),                                                 # trapezius: from the hump down to the point of the shoulder
        loft([(1.35, .3, .55), (1.25, 1.1, .6), (.8, 2.0, .95), (.3, 2.6, 1.15)], [(.9, .62), (1.05, .72), (.88, .70), (.66, .55)]),                 # breast, running out into the arm
        loft([(-.7, 1.5, 1.4), (-.75, 1.55, .5), (-.55, 1.15, -.6), (-.3, .75, -1.4)], [(.92, .78), (.78, .60), (.48, .4), (.28, .26)]),              # back, under the arm
        loft([(.75, 1.05, -.35), (.55, 1.0, -1.1), (.35, .78, -1.8)], [.42, .38, .32]), *[ball((1.10 - i * .13, .34, -.50 - i * .50), (.26, .40, .33)) for i in range(3)]])
    neck = [loft([(-.7, 0, 2.7), (.3, 0, 2.45), (1.25, 0, 1.75), (2.0, 0, 1.2), (2.6, 0, .95)], [(1.35, 1.35), (1.45, 1.5), (1.3, 1.32), (1.05, 1.08), (.85, .9)], 24, on='neck'),
        loft([(2.95, 0, .05), (2.7, 0, -.35), (2.2, 0, -.62), (1.6, 0, -.8)], [(.35, .22), (.5, .2), (.5, .2), (.3, .14)], 14, up=X, on='neck')]                              # dewlap
    # head: a wedge of flat planes, broad between the horns and straight down the nose. The muzzle, the brow and the plate on the forehead are laid over it as pieces of their own
    skull = [loft(hd((-.30, 0, .24), (.22, 0, .30), (.72, 0, .02), (1.20, 0, -.36), (1.62, 0, -.66)), [(.62, .78), (.74, .82), (.62, .66), (.50, .52), (.44, .50)], 24, cap=.3, sec='box', on='head')]
    skull += pair([loft(hd((.0, .60, -.10), (.34, .62, -.52), (.80, .50, -.82)), [(.42, .34), (.48, .34), (.30, .26)], 16, on='head'), loft(hd((-.1, .4, .55), (-.12, .8, .55), (-.12, 1.1, .56)), [.42, .42, .4], on='head')]); big(skull)      # jaw muscle, root of the horn
    arm = pair([loft([F.sh + A(-.1, -.5, .2), F.sh + A(-.02, .1, .1), up((0, 0, .8))[0], up((0, 0, 1.85))[0], F.el], [1.15, 1.38, 1.15, .90, .82], on='armL'),
        loft(up([(-.42, .0, .7), (-.50, 0, 1.5), (-.28, 0, 2.4)]), [.60, .78, .46], on='armL'), loft(up([(.32, .15, .7), (.46, .1, 1.4), (.3, 0, 2.4)]), [.64, .76, .46], on='armL'),       # biceps in front, triceps behind
        loft([F.el, *fo([(0, 0, .75), (0, 0, 1.7), (0, 0, 2.45), (0, 0, 2.82)])], [.84, 1.22, 1.08, .78, .56], on='armL'), loft(fo([(-.15, .45, -.35), (-.2, .58, .6), (-.05, .38, 1.7)]), [.50, .70, .44], on='armL')])
    soft = body + neck + arm; S = Skin(F.flesh(soft + skull, vox=.085, smooth=5, keep='geo')); face = Skin(F.flesh(skull, vox=.06, smooth=3, keep='geo')); H = lambda *P: (hd(*P) - F.hd) * 1.2 + F.hd                  # H: on the enlarged head
    on = lambda P: S.drape(P, 0, 9)[0]
    cr = lambda L, w=.13, d=.09: both(crease(L, w, d * 1.4))
    marks = [crease(on([(1.9, 0, -.5), (1.4, 0, -1.0), (1.2, 0, -1.9)]), .15, .10), cr(on([(1.95, .15, -.3), (1.9, .95, -.22), (1.5, 1.8, .1), (1.2, 2.3, .5)]), .15, .13),              # breastbone, under the breast
        cr(up([(1.0, .75, .6), (.85, 1.0, 1.2), (.2, 1.1, 1.8), (-.4, 1.0, 1.55), (-1.05, .55, .95)]), .15, .12)]                                                                  # edge of the deltoid
    # the eye sits on the flat of the cheek under the brow, slanting down to the nose
    en = unit([.62, .76, .16]); E = face.out(H((.74, .30, .02))[0], en); et = A(.74, -.36, -.50); et = unit(et - en * et.dot(en)); eb = np.cross(en, et); eb = eb if eb[2] > 0 else -eb
    def socket(P): Q = P * A(1, 0, 1) + np.outer(np.abs(P[:, 1]), A(0, 1, 0)) - E; return np.sqrt(((Q @ et) / 1.7) ** 2 + (Q @ eb) ** 2 + ((Q @ en) * .15) ** 2 + 9 * (np.abs(Q @ en) > .38))
    lines = [lambda P: -.10 * np.exp(-(socket(P) / .24) ** 2)]
    burn = lambda k: ('dark', .44 * np.clip(k, 0, 1))                       # under half: the red hide darkens like singed fur, without an edge
    def paint(P, N):
        Q = P * A(1, 0, 1) + np.outer(np.abs(P[:, 1]), A(0, 1, 0)); z = (Q - F.el) @ F.dF
        return [burn(step(.7, 2.2, z) * (Q[:, 1] > 1.8)), burn(step(2.9, 3.7, P[:, 2] + .55 * P[:, 0]) * step(1.7, .8, np.abs(P[:, 1])))]
    def mask(P, N):
        q = (P - F.hd) / 1.2; return [burn(.8 * step(1.15, 1.6, q[:, 0] - .25 * q[:, 2])), burn(step(.42, .24, socket(P)))]
    F.kind = 'skin'                                  # what these surfaces are made of
    muz = big([loft(hd((1.30, 0, -.50), (1.56, 0, -.63), (1.84, 0, -.80), (2.02, 0, -.90)), [(.46, .52), (.52, .64), (.50, .66), (.38, .56)], 28, 14, cap=.35, sec='box', col='dark', on='head')])      # the muzzle: bare dark hide, square and heavy
    nos = lambda P: hd(*[(2.15 + x, .34 + y, -.72 + z) for x, y, z in P]); muz += pair(big([ring(nos([(-.11 * math.sin(t) - .05 * math.cos(t), .19 * math.cos(t), .13 * math.sin(t) + .05 * math.cos(t)) for t in np.linspace(0, 2 * math.pi, 15)[:-1]]), .085, 'dark', 'head', 7)]))      # the rims of the nostrils
    muz += pair(loft([E - et * .70 + eb * .36 - en * .16, E - et * .28 + eb * .34 + en * .08, E + et * .16 + eb * .25 + en * .12, E + et * .60 + eb * .08 - en * .04], [(.16, .24), (.21, .32), (.20, .30), (.08, .12)], 12, 10, up=eb, sec='lens', col='dark', on='head'))      # the brow: a heavy dark bar over the eye
    muz += pair(big([loft(hd((.0, .72, .12), (.02, 1.25, .06), (-.08, 1.75, -.2), (-.2, 2.1, -.6)), [(.24, .30), (.22, .46), (.17, .38), (.08, .10)], 12, 12, up=X, sec='lens', on='head')]))      # ears
    # the lower jaw is one hide with the head: it grows out of the cheek at the hinge, under the jaw muscle, and parts from the muzzle only along the mouth. Both lips are rolled
    # rims of that hide, the chin is a blunt swell under it and each tusk stands in a socket of its own
    LL = ((1.08, .50, -1.06), (1.31, .53, -1.27), (1.60, .51, -1.42), (1.80, .42, -1.44), (1.89, .20, -1.44)); UL = ((1.08, .52, -.92), (1.31, .62, -1.06), (1.60, .66, -1.21), (1.88, .62, -1.22), (2.10, .36, -1.19))
    round_ = lambda L, front: list(L) + [front] + [(x, -y, z) for x, y, z in L[::-1]]
    jaw = big([loft(hd((.20, 0, -.92), (.75, 0, -1.22), (1.25, 0, -1.44), (1.60, 0, -1.58), (1.76, 0, -1.585)), [(.32, .58), (.30, .56), (.22, .54), (.18, .51), (.17, .46)], 24, 16, cap=.5, sec='box', col='dark', on='jaw'),
        ball(hd((1.60, 0, -1.69))[0], (.30, .38, .15), None, 'dark', 'jaw', 14), loft(hd(*round_(LL, (1.91, 0, -1.44))), [.06] * 11, 10, 31, cap=.6, col='dark', on='jaw')])
    jaw += pair(big([ball(hd((1.54, .57, -1.52))[0], (.22, .19, .13), None, 'dark', 'jaw', 12), ball(hd((.97, .50, -.97))[0], (.21, .15, .21), None, 'dark', 'jaw', 10)]))      # the socket a tusk stands in; the corner of the mouth
    lip = big([loft(hd(*round_(UL, (2.17, 0, -1.17))), [.06] * 11, 10, 31, cap=.6, col='dark', on='head')])
    # the muzzle, the rims of the nostrils, the brows and the ears are grown out of the head: one hide with it, not pieces set on it
    F.flesh(soft, vox=.075, smooth=7, tris=6400, marks=marks, paint=paint, soft=.2, wblur=2); F.flesh(skull + muz + lip + jaw, vox=.04, smooth=3, tris=7200, marks=lines, paint=mask, long=.5, soft=.05)
    F.kind = 'metal'                                  # what these surfaces are made of
    GK = 1.50; glove = gauntlet_tx(F, GK, (.80, .70), reach=-.46)                # the fists were far too big: 2.12 before
    with F.part('arms'):
        F.add(pair(glove)); gh = lambda *q: F.hand([A(*q) * GK])[0]; gz = unit(gh(0, 0, 1) - gh(0, 0, 0)); gx = unit(gh(1, 0, 0) - gh(0, 0, 0))      # on the back of the hand: a rib across the plate and four bolts
        F.add(pair(crisp(forged([bar([(gh(.37, -.45, .38), .15 * GK / 2.12, .12 * GK / 2.12, .07), (gh(.37, -.33, .40), .20 * GK / 2.12, .28 * GK / 2.12, .07), (gh(.37, 0, .42), .21 * GK / 2.12, .31 * GK / 2.12, .07), (gh(.37, .33, .40), .20 * GK / 2.12, .28 * GK / 2.12, .07), (gh(.37, .45, .38), .15 * GK / 2.12, .12 * GK / 2.12, .07)], -gx, .40, col='dark', on='handL')]), .05, 2) + [rivet(gh(x, y, z), gz, .08, 'acc', 'handL') for x, y, z in ((.12, -.26, .385), (.12, .26, .385), (.62, -.33, .375), (.62, .33, .375))]))
    F.kind = 'skin'                                  # what these surfaces are made of
    hand, cuts = fist(F, 1.82, on='handL', wrist=(.36, .38)); dusk = lambda P, N: [burn(np.full(len(P), .62))]
    with F.part('bare:arms'): F.flesh(hand, vox=.045, smooth=2, tris=2300, marks=cuts, paint=dusk); F.flesh([g.flip() for g in hand], vox=.045, smooth=2, tris=2300, marks=cuts, paint=dusk)
    # muzzle: bare black hide, square and heavy, with embers in the nostrils
    F.kind = 'gem'
    F.add(pair(big([ball(nos([(.05, 0, .03)])[0], (.09, .15, .10), rot(0, -40, -16), 'glow', 'head', 12)])))      # embers in the nostrils
    # lower jaw: thrust out, two tusks up over the lip and a row of small teeth between
    F.kind = 'skin'                                  # what these surfaces are made of
    F.kind = 'flesh'                                  # the gums the teeth stand in, and the tongue lying in the jaw
    F.add(big([loft(hd(*[(2.02 - .5 * y * y, y, -1.235) for y in np.linspace(-.44, .44, 7)]), [(.065, .05)] * 7, 8, 13, up=X, cap=.5, col='main', on='head'), loft(hd(*[(1.75 - .12 * y * y, y, -1.43) for y in np.linspace(-.42, .42, 7)]), [(.055, .07)] * 7, 8, 13, up=X, cap=.5, col='main', on='jaw'),
        loft(hd((1.05, 0, -1.16), (1.38, 0, -1.31), (1.64, 0, -1.42)), [(.05, .26), (.06, .28), (.04, .20)], 12, 8, cap=.6, col='main', on='jaw')]))
    F.kind = 'tusk'                                  # what these surfaces are made of
    F.add(pair(big([horn(hd((1.48, .50, -1.52), (1.72, .80, -1.24), (1.88, .92, -.84), (1.86, .86, -.42)), .175, 10, 10, col='steel', on='jaw')])))
    # teeth: square and blunt, a row hung from the upper lip over the front of the jaw, and a row in the jaw that shows when it drops
    F.kind = 'tooth'                                  # what these surfaces are made of
    tooth = lambda x, y, z0, z1, w, on: crisp(bar([(H((x, y, z0))[0], w, .08, .08), (H((x + .012, y, z0 + (z1 - z0) * .6))[0], w, .085, .085), (H((x + .012, y, z1))[0], w * .70, .05, .05)], (0, 1, 0), .3, .3, 'steel', on), .022, 1)
    F.add([tooth(2.05 - .5 * y * y, y, -1.21, -1.43, .105, 'head') for y in (-.36, -.12, .12, .36)] + [tooth(1.76 - .12 * y * y, y, -1.46, -1.29, .10, 'jaw') for y in (-.34, -.115, .115, .34)])
    # horns with a banded root, ears behind and under them, small hot eyes set deep, ring through the nose
    F.kind = 'horn'                                  # what these surfaces are made of
    HP = ((-.12, .7, .56), (-.24, 1.42, .66), (-.10, 2.0, 1.16), (.34, 2.22, 1.95), (.98, 2.0, 2.66)); F.add(pair(big([horn(hd(*HP), .56, 14, 20, sharp=2.4)])))
    F.kind = 'metal'                                  # what these surfaces are made of
    hp = spline(H(*HP), 26); hr = lambda i: .56 * 1.2 * (1 - (i / 25) ** 2.4); F.add(pair([lathe([(hr(3) - .02, -.22), (hr(3) + .12, -.19), (hr(3) + .17, -.08), (hr(4) + .16, .08), (hr(4) + .11, .19), (hr(4) - .03, .22)], hp[4], hp[5] - hp[3], 20, col='acc', on='head')]))
    F.kind = 'gem'                                  # what these surfaces are made of
    F.add(pair(ball(E - en * .06, (.34, .13, .20), np.array([et, eb, en]).T, 'glow', 'head', 14)))
    # a plate from poll to nose, bent over the forehead, with a ridge down the middle
    F.kind = 'metal'                                  # what these surfaces are made of
    def chamfron(u, v): x = -.10 + 1.42 * v; w = .46 * (1 - .52 * v) * (1 - .45 * max(0, v - .72) / .28); p = face.out(H((x - .35, 0, .10 - .42 * v))[0], unit(A(.62, (u - .5) * 2 * w * 1.15, .80)), 4); return p + unit(A(.55, 0, .83)) * (.10 + .10 * (1 - abs(u - .5) * 2))
    with F.part('head'): F.add(forged(plate(chamfron, 9, 9, .20, .12, .085, 'acc', 'dark', 'head')), big([ball(hd((.42, 0, 1.0))[0], (.20, .14, .08), rot(0, 38, 0), 'glow', 'head', 12)]))
    a = np.linspace(.0, 2 * math.pi, 21)[:-1]; F.add(big([ring(hd(*[(2.20 - .05 * math.cos(t), .22 * math.sin(t), -1.12 + .22 * math.cos(t)) for t in a]), .075, 'acc', 'head', 8)]))
    kd = KDTree(len(F.out[0]['v'])); [kd.insert(p, i) for i, p in enumerate(F.out[0]['v'])]; kd.balance()
    def worn(*gs):                                                          # what is strapped on moves exactly as the skin under it
        n = len(F.out); F.add(*gs)
        for o in F.out[n:]: o['w'] = np.array([np.average(F.out[0]['w'][[i for _, i, _ in h]], 0, [1 / (d + .05) for _, _, d in h]) for h in (kd.find_n(p, 6) for p in o['v'])])
    F.kind = 'hair'                                  # what these surfaces are made of
    CAP = 2.0                                                               # the shoulder plates turn inside this radius
    # mane: long flat creased locks, pointed, all swept back: big ones down the middle, smaller to the sides and smaller again filling between, row over row like roof tiles,
    # from the poll over the hump and well down the back and out over the tops of the shoulders; a pelt lies under them
    PV = {}; [h.update(ph=h['ph'] + 1.2, rate=h['rate'] * 1.08) for h in F.rig['hang'] if h['name'][:2] == 'ms' and h['name'][-1] == 'R']
    def loose(u, f0, C_):                                                    # the lock just laid: its root stays on the hide, its middle goes with the first joint of its chain, its tip with the second
        r = 0 if u < .27 else 1 if u < .62 else 2; g = (f'mn{r}a', f'mn{r}b') if abs(f0) < .3 else tuple(f'ms{r}{k}' + ('L' if f0 > 0 else 'R') for k in 'ab'); o = F.out[-1]; t = np.clip(np.asarray(o['u'], float), 0, 1); a_ = step(.10, .62, t); b_ = step(.45, 1., t)
        o['w'] = o['w'] * (1 - a_)[:, None]; o['w'][:, F.ix[g[0]]] += a_ * (1 - b_); o['w'][:, F.ix[g[1]]] += a_ * b_; m_ = A(1, -1 if g[0][-1] == 'R' else 1, 1); n_ = [q[:-1] + 'L' if q[-1] == 'R' else q for q in g]; PV.setdefault(n_[0], []).append(C_[0] * m_); PV.setdefault(n_[1], []).append(C_[len(C_) // 2] * m_)
    NR = 18; crest = spline([(2.55, 0, 2.4), (1.6, 0, 3.1), (.5, 0, 3.9), (-.6, 0, 4.4), (-1.6, 0, 4.0), (-2.3, 0, 3.0), (-2.5, 0, 1.9), (-2.35, 0, .9)], NR); base, bw = [], []; rng = np.random.default_rng(5)
    def root(k, y): c = crest[k]; return S.near(S.out(c + unit(A(.0, 0, 1.5) - c) * 1.9, unit(c - A(0, 0, 1.5)) + A(0, y * .62, 0), 4))
    for k in range(NR - 1, -1, -1):
        T = unit(crest[min(NR - 1, k + 1)] - crest[max(0, k - 1)]); u = k / (NR - 1); W = float(np.interp(u, [0, .2, .42, .72, 1], [.6, 1.2, 2.1, 2.0, 1.2])); end = float(np.interp(u, [0, .08, .9, 1], [.7, 1, 1, .7])); on = 'neck' if u < .27 else 'body'; low = float(step(.62, .95, u))      # low: down the back, where the mane ends. There the locks part: some long, some short, lifted off one another, so that it ends in points and not in one patch
        for f0 in ((0, -.45, .45, -.92, .92) if k % 2 == 0 else (-.22, .22, -.68, .68)):
            a = abs(f0); f = (f0 + rng.uniform(-.06, .06)) * W; q, N = root(k, f); sd = A(0, np.sign(f0) * (.18 + .5 * a), 0); d = unit(T + sd * .55); hero = a < .25
            L = ((2.6 if hero else 2.2 - .8 * a) * (end + low * rng.choice((-.12, .22, .22 if hero else .5))) * rng.uniform(.82, 1.18)); C_ = flow(q, N, d, L, .95 - .5 * a + low * rng.uniform(.0, .45), .22 - .25 * a + low * rng.uniform(-.05, .30), 8 if hero else 7, .22)
            lay(F, shard(C_, unit(N + sd * .8), (.52 if hero else .44 - .10 * a) * rng.uniform(.9, 1.1), (.30 if hero else .25 - .05 * a), on, 'dark', rng.uniform(-.35, .35), 2 if hero else 1, twist=rng.uniform(-14, 14))); loose(u, f0, C_)
            if f0 == 0: base.append(q); bw.append((2.3 * W + .5) * (1 - .6 * step(.8, 1, u)))
        for f0 in rng.uniform(-1.05, 1.05, 3):                              # the small ones between, lying flatter
            f = f0 * W; q, N = root(k, f); sd = A(0, np.sign(f0) * (.18 + .5 * abs(f0)), 0); d = unit(T + sd * .6 + rng.normal(0, .08, 3))
            C_ = flow(q + T * .12, N, d, rng.uniform(1.1, 1.6) * (end + low * rng.uniform(-.1, .6)), .55 + low * rng.uniform(0, .4), low * rng.uniform(0, .3), 6, .16); lay(F, shard(C_, unit(N + sd), rng.uniform(.24, .30), .17, on, 'dark', rng.uniform(-.4, .4), 1, twist=rng.uniform(-20, 20))); loose(u, f0, C_)
    for h in F.rig['hang']:
        l_ = h['name'][:-1] + 'L' if h['name'][-1] == 'R' else h['name']
        if l_ in PV: h['at'] = [float(x) for x in np.mean(PV[l_], 0) * A(1, -1 if l_ != h['name'] else 1, 1)]
    worn(mat(S.t, base, bw, .11, .10, 32, 13))
    fr = H((.12, 0, .98))[0]
    for y, l in ((-.36, .85), (.36, .85), (-.14, 1.15), (.16, 1.3)): lay(F, shard(spline([fr + A(-.35, y, -.15), fr + A(-.25, y * 1.1, .40), fr + A(-.75, y * 1.3, .40 + l * .34), fr + A(-1.35 - l * .3, y * 1.4, .40 + l * .42)], 7), A(.3, y, 1), .30, .20, 'head', 'dark', -y, 1))      # the forelock, behind the plate
    # pauldron: every plate is cut from a ball about the shoulder joint, each a size smaller than the one it slides under, so however the arm turns they pass
    # over one another and never through. e: degrees out and down from straight up; p: front to back
    F.kind = dict(steel='horn', acc='metal', dark='metal')                                  # what these surfaces are made of
    def lame(R, e0, e1, wide, on, point=0, nu=15, nv=6, seat=False, th=.24, rim=.13):
        def f(u, v):
            q = (u - .5) * 2; p = math.radians(wide * q * (1 - .10 * abs(2 * v - 1) ** 3)); e = math.radians(e0 + (e1 - e0) * v + point * v * (1 - abs(q)) ** 1.0 - 9 * (1 - v) * q * q * (e0 < 0)); d = A(math.sin(p), math.cos(p) * math.sin(e), math.cos(p) * math.cos(e)); r = R + .055 * (1 - abs(q)) * v
            if seat and v < .5: k = 1 - v / .5; o = np.linalg.norm(S.out(F.sh, d, 3, R) - F.sh) + .13; r = r + (max(r, min(o, R + .4)) - r) * k * k * (3 - 2 * k)
            return F.sh + d * r
        return pair(forged(plate(f, nu, nv, th, .18, rim, 'acc', 'dark', on)))
    ball_at = lambda p, e, R: (lambda d: (F.sh + d * R, d))(A(math.sin(math.radians(p)), math.cos(math.radians(p)) * math.sin(math.radians(e)), math.cos(math.radians(p)) * math.cos(math.radians(e))))
    j1, j2, j3 = 'chest:.45+halfL:.55', 'halfL:1', 'halfL:.45+upL:.55'
    with F.part('shoulders'):
        F.add(lame(CAP - .24, 50, 100, 58, 'halfL:.7+upL:.3', 14), lame(CAP, -16, 58, 68, j1, 12, nv=8, seat=True))
        for p, e, l in ((-50, 26, .62), (-14, 20, .85), (22, 26, .68)):           # three fat spikes, each in a socket on the cap
            q, d = ball_at(p, e, CAP + .06); F.add(pair([lathe([(.40, -.08), (.40, .06), (.31, .17), (.24, .19)], q, d, 12, col='acc', on=j1), horn([q, q + d * l * .55, q + unit(d + A(0, .3, .25)) * l * 1.1], .27, 10, 7, on=j1)]))
    with F.part('shoulders'):                                              # studs along the lower edge of each plate
        for p, e, R_, j in [(q, 45 + 9 * (1 - abs(q) / 46), CAP + .11, j1) for q in (-46, -16, 14, 44)] + [(q, 86 + 8 * (1 - abs(q) / 34), CAP - .13, 'halfL:.7+upL:.3') for q in (-34, 0, 34)]: q, d = ball_at(p, e, R_); F.add(pair([rivet(q, d, .12, 'acc', j)]))
    # the yoke: a heavy iron collar round the root of the neck, in front of the shoulders and over the hump behind the mane; bolted plates join its lengths
    yk = [(2.15, 0, -.75), (1.95, .85, -.35), (1.45, 1.45, .75), (.75, 1.55, 2.0), (-.2, 1.25, 3.3), (-.95, .60, 4.0), (-1.1, 0, 4.1)]; yo = [.10, .10, .09, .09, .10, .16, .18]
    with F.part('shoulders'):
        worn(pair(forged(S.strap(yk, .72, off=.17, th=.26, n=26, rim=0))))
        YC, YN = S.drape(yk, .34, 25); YT = np.gradient(YC, axis=0)
        worn(pair([rivet(YC[i] + YN[i] * .02, YN[i], .17) for i in (3, 7, 11, 16, 20)]))                                       # one strap, studded
        # the shoulder plate hangs from the yoke by a bolted tongue
        buckle = YC[14]; bn = YN[14]; t = unit(ball_at(-6, -6, CAP + .26)[0] - buckle); sd = unit(np.cross(bn, t)); worn(pair(crisp(forged([bar([(buckle - t * .1 + bn * .02, .30, .08, .08), (buckle + t * .3 + bn * .05, .36, .10, .08), (ball_at(-6, -13, CAP + .26)[0], .32, .10, .08), (ball_at(-6, -3, CAP + .16)[0], .22, .06, .08)], -sd, on='chest:.7+halfL:.3')]), .04)))
    # the medallion: a plain gold disc on a ring at the lowest point of the yoke
    mp = YC[0] + A(.14, 0, -.42); worn(lathe([(.07, -.12), (.22, -.10), (.22, .12), (.07, .17)], YC[0], (1, 0, -.35), 12, col='acc')); mx = unit(A(1, 0, -.30)); my = A(0, 1, 0); mz = np.cross(mx, my)
    F.add(ring([mp + (mz * math.cos(q) + A(1, 0, 0) * math.sin(q)) * .21 for q in np.linspace(0, 2 * math.pi, 15)[:-1]], .075, 'acc', 'medal', 8)); mc = mp - A(0, 0, .80) + A(.04, 0, 0)
    F.add(lathe([(.47, -.12), (.68, -.09), (.73, .0), (.68, .10), (.58, .12), (.53, .06), (.02, .065)], mc, (1, 0, -.12), 28, col='acc', on='medal'), lathe([(.21, .02), (.20, .12), (.13, .16), (.02, .16)], mc, (1, 0, -.12), 8, col='glow', on='medal'))
    F.kind = 'rope'                                  # what these surfaces are made of
    with F.part('bare:shoulders'): C, _ = S.drape(yk, .09, 40); worn(pair(rope(C, .15, 14, 'acc', 'body', 2)))                # without the yoke it hangs on a rope
    # cracks where the furnace shows through the hide
    F.kind = 'skin'                                  # what these surfaces are made of
    def crack(P, w=.13): C, N = S.drape(P, .014, 4 * len(P)); return loft(C, [(.045, x) for x in np.interp(np.linspace(0, 1, len(C)), [0, .25, .6, 1], [.01, w, w * .7, .01])], 6, len(C), N[0], 'lens', cap=0, col='glow')
    def cracks(*L): worn([q for P in L for q in [crack(P)]])
    for g in (1, -1): cracks(*[[A(x, y * g, z) for x, y, z in P] for P in ([(1.75, 1.1, .85), (1.85, 1.4, .45), (1.72, 1.7, .40), (1.6, 1.9, .05)], [(-1.9, 1.0, 2.3), (-2.1, 1.25, 1.7), (-2.0, 1.2, 1.2), (-2.05, 1.5, .7)], [(1.0, 1.05, -.75), (1.05, .85, -1.15), (.95, .95, -1.55)])])
    def limb_crack(fr, P): return crack(fr(np.array(P, float)))
    n0 = len(F.out); F.add(pair([limb_crack(up, [(1.2, .5, 1.7), (1.15, .78, 2.05), (1.1, .5, 2.35), (1.0, .7, 2.7)]), limb_crack(up, [(.2, 1.3, 1.85), (-.1, 1.25, 2.2), (.1, 1.2, 2.65)])]))
    for o in F.out[n0:]: o['w'] = np.array([np.average(F.out[0]['w'][[i for _, i, _ in h]], 0, [1 / (d + .05) for _, _, d in h]) for h in (kd.find_n(p, 6) for p in o['v'])])
    # bracer: a turned sleeve of flat panels, wide enough at the hand for the cuff of the gauntlet to turn in
    F.kind = dict(dark='leather', acc='metal')                                  # what these surfaces are made of
    fo0 = lambda z: fo((0, 0, z))[0]; R0 = max(np.linalg.norm(S.out(fo0(z), fo((math.cos(q), math.sin(q), z))[0] - fo0(z), 1.9, 1.0) - fo0(z)) for z in (.95, 1.15, 1.4) for q in np.linspace(0, 6.28, 24)) + .07; R1 = 1.08
    # bracer: one thick sleeve of leather, and three broad gold bands round it
    rim = lambda z, h=.2: band(fo0(z), F.dF, R0 + (R1 - R0) * (z - .92) / 1.72 - .02, 'foL', h, .09)
    with F.part('arms'): F.add(pair([lathe([(R0 - .24, .92), (R0 - .05, .92), (R0, .99), (R1, 2.57), (R1 - .05, 2.64), (R1 - .22, 2.64)], F.el, F.dF, 28, col='dark', on='foL'), rim(1.16), rim(2.40), rim(1.78, .11)]))
    with F.part('arms'): F.add(pair([rivet(fo0(z) + d * (R0 + (R1 - R0) * (z - .92) / 1.72 - .01), d, .10, 'acc', 'foL') for z, o in ((1.47, 0), (2.09, .5)) for d in [unit(fo((math.cos(q), math.sin(q), z))[0] - fo0(z)) for q in (np.arange(7) + o) / 7 * 2 * math.pi]]))      # studs in the leather between the bands
    up0 = lambda z: up((0, 0, z))[0]; F.rig['gear']['arm'] = [1.75, 2.50, round(float(max(np.linalg.norm(S.out(up0(z), up((math.cos(q), math.sin(q), z))[0] - up0(z), 1.9, 1.0) - up0(z)) for z in (1.75, 2.0, 2.25, 2.5) for q in np.linspace(0, 6.28, 20))) + .05, 3)]      # the bare stretch of the arm, for the spring a run winds round it
    # belt: one smooth hoop that clears every muscle under it. All that hangs at the waist is tucked behind its lower edge
    BA = np.linspace(0, 2 * math.pi, 73)[:-1]; br = np.array([max(np.linalg.norm((S.out((0, 0, z), (math.cos(q), math.sin(q), 0), 2.6, 1.1) - A(0, 0, z))[:2]) for z in (-2.15, -2.0, -1.85, -1.65, -1.52)) for q in BA]); br = np.max([np.roll(br, i) for i in range(-4, 5)], 0)
    for _ in range(14): br = (np.roll(br, 1) + 2 * br + np.roll(br, -1)) / 4
    waist = lambda q: np.interp(q % (2 * math.pi), np.append(BA, 2 * math.pi), np.append(br, br[0])) + .14
    F.add(shell(lambda u, v: A(math.cos(u * 2 * math.pi) * waist(u * 2 * math.pi), math.sin(u * 2 * math.pi) * waist(u * 2 * math.pi), -2.16 + .66 * v), 36, 4, .24, .09, 'acc', 'dark', 'body', closed=True))
    at = lambda q, z, o=0: A(math.cos(q) * (waist(q) + o), math.sin(q) * (waist(q) + o), z)
    F.add(crisp([bar([(at(0, -2.30, .14), .36, .12, .10), (at(0, -1.83, .14), .56, .20, .10), (at(0, -1.36, .14), .36, .12, .10)], (0, -1, 0), .4, col='acc')], .05), lathe([(.26, .0), (.26, .10), (.13, .19), (.02, .20)], at(0, -1.83, .34), X, 8, col='glow'))
    F.add([rivet(at(q, -1.83, .11), (math.cos(q), math.sin(q), 0), .10) for q in (.6, -.6, 2.3, -2.3, 2.75, -2.75)])
    # what finishes the waist: a hide in front and behind, and leather tassets at the hips, all swinging from the belt
    def flap(b0, w, l, on, col, k=.18, iron=False):
        def f(u, v): q = (u - .5) * 2; b = b0 + q * w * (1 - .22 * v); e = l * (1 - .5 * abs(q) ** 1.5 * v); r = waist(b) - .15 + (k + .10) * v - .16 * v * v; return A(math.cos(b) * r, math.sin(b) * r, -1.98 - e * v)
        g = shell(f, 9, 6, .16, .07, 'acc', col, on); return forged(g) if iron else g
    F.add(flap(0, .44, 1.35, 'flapF', 'dark'), flap(math.pi, .52, 1.35, 'flapB', 'dark'))
    # legs: short, thick at the haunch and nothing much below it; hock behind, cannon bone straight, fetlock tufted, a cloven hoof
    F.kind = 'skin'                                  # what these surfaces are made of
    hip, kn, hk, ft, ho = LEG
    leg = [loft([hip, (hip + kn) / 2 + A(-.05, .05, .02), kn], [(.88, .80), (.96, .88), .64], on='legL'), loft([hip + A(-.35, .05, -.1), A(-.02, 1.12, -2.85), kn + A(-.3, 0, -.15)], [.62, .62, .42], on='legL'), loft([kn, kn * .62 + hk * .38 + A(-.16, .02, .02), hk], [.64, .66, .40], on='legL'), loft([hk, (hk + ft) / 2, ft], [.40, .36, .42], on='legL')]
    F.flesh(leg, vox=.06, smooth=4, tris=3600, long=.34, paint=lambda P, N: [burn(step(-3.6, -4.6, P[:, 2]))]); F.flesh([g.flip() for g in leg], vox=.06, smooth=4, tris=3600, long=.34, paint=lambda P, N: [burn(step(-3.6, -4.6, P[:, 2]))])
    F.kind = dict(dark='horn', acc='metal')                                  # what these surfaces are made of
    up_ = lambda x, y, z: A(x * math.cos(LEAN) - z * math.sin(LEAN), y, x * math.sin(LEAN) + z * math.cos(LEAN))       # drawn as it stands on the floor, and tipped back by his slouch into the chest's space
    toe = [loft([ft + up_(*q) for q in ((.0, s * .13, .16), (.0, s * .16, -.04), (.10, s * .21, -.30), (.20, s * .24, -.56), (.20, s * .24, -.78))], [(.20, .16), (.33, .22), (.44, .27), (.52, .31), (.53, .31)], 14, 12, up=X, cap=.12, col='dark', on='legL') for s in (1, -1)]      # it starts inside the fetlock, and the last length goes straight down, so the sole lies flat on the floor
    F.add(pair(forged(toe) + [band(ft + A(-.02, 0, .12), ho - ft, .38, 'legL')]))
    # what he wears: breeches cut off above the knee, and wraps round the forearm
    F.kind = 'cloth'                                  # what these surfaces are made of
    F.add(pair(shell(lambda u, v: (lambda c, t, rr: c + unit(np.cross(t, A(0, 1, 0))) * math.cos(u * 2 * math.pi) * rr[0] + unit(np.cross(t, np.cross(t, A(0, 1, 0)))) * math.sin(u * 2 * math.pi) * rr[1])(*(lambda w: (hip + (kn - hip) * w + A(-.03, 0, 0), unit(kn - hip), (np.interp(w, [-.2, .5, 1], [.90, 1.0, .92]), np.interp(w, [-.2, .5, 1], [.86, .96, .90]))))(-.12 + .84 * v + 0)), 28, 6, .16, 0, 'acc', 'dark', 'legL', closed=True)))
    wz = [(1.0, 1.0), (1.55, 1.0), (2.1, .9), (2.62, .72)]; wr = lambda z: max(np.linalg.norm(S.out(fo0(z), fo((math.cos(q), math.sin(q), z))[0] - fo0(z), 1.9, .7) - fo0(z)) for q in np.linspace(0, 6.28, 16))
    with F.part('bare:arms'): F.add(pair([lathe([(wr(z) - .08, -.31), (wr(z) + .06, -.27), (wr(z) + .09, .0), (wr(z) + .05, .27), (wr(z) - .08, .31)], fo0(z), F.dF + A(.08 * (-1) ** i, .06, .05 * (-1) ** i), 22, col='dark', on='foL') for i, (z, _) in enumerate(wz)]))
    # and what he fights in: a plate on the haunch, hung from the belt, and a guard down the shin
    F.kind = 'metal'                                  # what these surfaces are made of
    with F.part('legs'):
        def haunch(k, z0, l):
            def f(u, v): q = (u - .5) * 2; b = 1.42 + q * (.62 - .10 * v); d = A(math.cos(b), math.sin(b), 0); return A(0, 0, z0 - l * v * (1 - .30 * abs(q) ** 1.6)) + d * (waist(b) + k + .52 * math.sin(min(1, v * 1.15) * 1.7))
            return shell(f, 11, 6, .18, .08, 'acc', 'dark', 'chest:.35+legL:.65')
        F.add(pair(forged(haunch(.0, -2.38, .95)) + forged(haunch(.12, -1.98, .75))), pair([rivet(at(b, -1.83, .08), (math.cos(b), math.sin(b), 0), .14) for b in (1.05, 1.8)]))
        sh = unit(hk - kn); fw = unit(A(1, .15, 0) - sh * sh[0]); sw = np.cross(sh, fw); F.add(pair(crisp(forged([bar([(kn + fw * .44 - sh * .30, .26, .13, .08), (kn + fw * .62, .42, .18, .08), (kn + fw * .52 + sh * .34, .38, .13, .08), (kn + fw * .42 + sh * .86, .24, .09, .08)], sw if np.cross(sh, sw) @ fw > 0 else -sw, .45, on='legL')]), .05) + [rivet(kn + fw * .80, fw, .14, on='legL')]))
    # tail: a whip with a burning end
    F.kind = 'skin'                                  # what these surfaces are made of
    tl = [(-.75, 0, -1.55), (-1.45, 0, -1.75), (-1.95, .10, -2.45), (-2.35, .15, -2.75), (-2.85, .10, -2.45)]; F.add(loft(tl, [.22, .19, .16, .14, .13], 10, 18, col='main', on='whip'))
    F.kind = 'none'                                  # what these surfaces are made of
    STAR = ((-1, 0, .36), (-.30, .30, .66), (0, 1, .36), (.30, .30, .66), (1, 0, .36), (.30, -.30, .66), (0, -1, .36), (-.30, -.30, .66)); e = A(*tl[-1]); rf = np.random.default_rng(4)       # a tongue of fire, cut like a four-pointed star: a ridge from every side, drawn to a point
    for dx, dy, l, r in ((0, 0, 1.75, .36), (.05, .34, 1.15, .27), (.05, -.34, 1.2, .27), (.30, .05, .9, .23), (-.28, -.08, 1.0, .24), (.12, -.16, .62, .18), (-.10, .20, .66, .18)):
        C = spline([e + A(.12, 0, -.05), e + A(-.22 + dx * .5, dy * .7, .26), e + A(-.34 + dx, dy * 1.5, .30 + l * .40), e + A(-.52 + dx * 1.6 - .1 * l, dy * 1.2, .30 + l * .78), e + A(-.74 + dx * 1.3 - .1 * l, dy * 1.5, .30 + l)], 14)
        b = blade(C, r, A(.2, 1, .1), 1., STAR, 0, 11, lambda q: np.minimum(1, .40 + 1.7 * q) * (1 - q ** 1.8) ** .85 + .03, twist=rf.uniform(-70, 70), cap=True); t = b['q'] - .13 * (b['k'] > .6); c = np.zeros((len(t), 5)); c[np.arange(len(t)), np.where(t < .50, COL.index('glow'), COL.index('acc'))] = 1; o_ = blade_out(F, b, c, 'whip')[0]; a_ = step(.05, .85, np.asarray(b['q'], float)); o_['w'] = o_['w'] * (1 - a_)[:, None]; o_['w'][:, F.ix['whip2']] += a_       # the flame bends from its root
    return F
