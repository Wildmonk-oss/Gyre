"""Night Shift: a scorpion that stands up, built like a suit of armour.
From life: a shield (the carapace) over the head end, a pair of eyes on a hump in the middle of it; two stubby pincers under its front edge; then back plates
that lap like roof tiles, and a tail of keeled barrels, each longer than the last. The arms are the feelers, each ending in one fixed finger and one hinged under it.
Nothing is told apart by paint. Under everything is one soft body (`dark`); all the rest is a separate piece, and each is held by something: barrels turn on
the balls between them, plates slide under the next, fingers sit in a socket or on a pin, spikes in cups. Armour is `main`, fittings and venom `acc`."""
from kit import *
from bull import Skin
import kit
crisp = lambda g, w=.03: kit.crisp(g, w, 1)                                    # so many parts that one cut along each edge has to do

def build():
    F = Fighter('scorpion', dict(u=2.5, f=2.45, sh=[.05, 1.62, .75], rest=[1.75, 3.05, -2.1], head=[.45, 1.75], r0=.5, r1=.42, r2=.42, tor=dict(w=1.6, d=1.2, h=2.6),
        chain=dict(kind='sting', at=[-.62, 0, -2.45], dir=[-.86, 0, -.5], up=[.5, 0, -.86], len=19, n=34),
        hang=[dict(name='cheliL', on='head', at=[1.42, .3, 1.55], jaw=.42, ax=[0, .35, .94]), dict(name='thumbL', on='handL', at=[0, 0, 0], jaw=.62, ax=[0, 1, 0]),
              *[dict(name=f'leg{i}L', on='chest', at=a, x=.05, z=.07, y=.03, drag=.25, rate=2.0 + i * .3, ph=i * 1.9) for i, a in enumerate([[.25, .95, -1.05], [-.15, 1.0, -1.55], [-.5, .85, -2.0]])]],
        gear=dict(head=dict(t=[-.35, 1.2, .1], b=[1.1, .55], c=.95, r=1.1), sh=1.05, arm=[1.12, 1.72, .56])))
    H = F.headf; one = lambda f, *p: f([p])[0]; X, Y, Z3 = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1)
    ROLL = rot(26, 0, 0); hand = lambda P: F.hand(np.atleast_2d(np.asarray(P, float)) @ ROLL.T)          # the pincer is rolled so its lower finger is also the outer one
    th = [h for h in F.rig['hang'] if h['name'].startswith('thumb')]; hinge = one(hand, 1.12, 0, -.42); ax = unit(one(hand, 0, 1, 0) - F.ha)
    for h, s in zip(th, (1, -1)): h['at'] = [float(hinge[0]), float(s * hinge[1]), float(hinge[2])]; h['ax'] = [float(s * ax[0]), float(ax[1]), float(s * ax[2])]
    W = .022
    # ---- fittings, the same few everywhere
    def way(fr): o = one(fr, 0, 0, 0); return lambda *v: one(fr, *v) - o
    def slab(fr, S, side=(0, 1, 0), col='main', on='body', ch=.38, under=.25, w=W): return crisp(bar([(one(fr, *p), a, b, c) for p, a, b, c in S], way(fr)(*side), ch, under, col, on), w)
    def spike(p, d, l, r=.13, on='body', lean=(0, 0, 0)):                   # a claw set in a cup that is bolted down
        d = unit(d); return [lathe([(r * 1.4, -.08), (r * 1.4, .02), (r * 1.05, .09)], p, d, 8, col='acc', on=on), horn([p, p + d * l * .5, p + unit(d + A(*lean)) * l], r, 8, 6, on=on)]
    def pin(p, d, r, l, on):                                                # a shaft right through, with a washer and a bolt head at each end
        d = unit(d); return [lathe([(r * .80, -l * .8), (r * .80, l * .8)], p, d, 10, col='main', on=on), *[g for s in (-1, 1) for g in (lathe([(r * .9, -.05), (r, -.03), (r, .02), (r * .8, .05)], p + d * s * l * .86, d * s, 12, col='acc', on=on), rivet(p + d * s * l, d * s, r * .45, 'steel', on))]]
    def sleeve(o, d, prof, on, n=8, col='main', thick=.10, x=X): return crisp(lathe([(prof[0][0] - thick, prof[0][1]), *prof, (prof[-1][0] - thick, prof[-1][1])], o, d, n, col=col, on=on, x=x), .03)
    def band(o, d, z, r, on, h=.07, t=.05, n=28): return lathe([(r - .09, z - h), (r + t * .5, z - h * .9), (r + t, z), (r + t * .5, z + h * .9), (r - .09, z + h)], o, d, n, col='acc', on=on)

    # ---- the soft body, all one colour: trunk swept back into the tail, neck, face, arms, and the cord of the tail
    SP = [(.05, 0, 1.75), (.02, 0, 1.0), (.10, 0, .1), (.05, 0, -.9), (-.15, 0, -1.8), (-.55, 0, -2.4), (-1.1, 0, -2.72)]; SR = [(.58, .75), (.88, 1.2), (.94, 1.2), (.78, .95), (.62, .76), (.52, .58), (.40, .42)]
    body = [loft(SP, SR, 26, 40, up=(1, 0, 0), col='dark')]
    neck = [loft([(.0, 0, 1.1), (.25, 0, 1.75), (.55, 0, 1.95)], [(.7, .8), (.6, .68), (.5, .7)], 20, up=(1, 0, 0), col='dark', on='neck')]
    skull = [loft(H([(-.5, 0, .1), (.2, 0, .12), (.8, 0, .02), (1.05, 0, -.06)]), [(.42, .8), (.44, .88), (.42, .84), (.3, .62)], 22, col='dark', on='head')]
    arm = [loft([(-.1, .95, .85), F.sh + A(0, -.1, .02), one(F.up, 0, 0, .5), one(F.up, 0, 0, 1.4), F.el], [.6, .5, .36, .34, .33], 18, col='dark', on='armL'), loft([F.el, one(F.fo, 0, 0, .5), one(F.fo, 0, 0, 1.6), F.ha], [.33, .34, .3, .28], 18, col='dark', on='armL')]
    folds = [both(crease([(.95 - .1 * i, 0, 1.0 - .5 * i), (.6, .9, 1.05 - .5 * i), (0, 1.3, 1.1 - .5 * i)], .07, .05)) for i in range(6)]
    soft = body + neck + pair(arm); S = Skin(F.flesh(soft, vox=.085, smooth=3, keep='geo'))
    F.flesh(soft + skull, vox=.075, smooth=3, tris=5200, marks=folds)
    F.flesh([loft(F.tail([(0, 0, -.9), (0, 0, .4), (0, 0, 5), (0, 0, 10), (0, 0, 14.6)]), [.40, .42, .38, .34, .28], 12, 50, col='dark', on='tail')], vox=.09, smooth=2, tris=1500)

    # ---- tail: seven barrels, short at the root where it bends most. Each is stiff, bound to one joint; between two of them sits a ball that both turn on
    n = F.rig['chain']['n']; jt = lambda z: f"chain{int(round(np.clip(z / F.rig['chain']['len'], 0, 1) * (n - 1)))}"; T = way(F.tail); td, tx, ty = T(0, 0, 1), T(1, 0, 0), T(0, 1, 0)
    seg = [.95, 1.35, 1.9, 2.25, 2.5, 2.75, 2.95]; R0 = [.70, .70, .69, .67, .63, .59, .54]; z = .05
    for i, (L, r) in enumerate(zip(seg, R0)):
        j = jt(z + L / 2); o = one(F.tail, 0, 0, z); a = z / 19 * (n - 1); k = int(a); q = a - k
        F.add(ball(o, r * (.98 if i == 0 else .80), None, 'dark', f'chain{k}:{1 - q:.3f}+chain{k + 1}:{q:.3f}', 18))
        F.add(sleeve(o, td, [(r * .45, .10), (r * .74, .17), (r * .92, .34), (r * .95, L * .60), (r * 1.17, L * .80), (r * 1.20, L - .10)], j, 10, x=tx))                       # flared at its far end, to take the ball of the next
        F.add(band(o, td, .36, r * .92, j, .045, .04, 16))
        F.add(slab(F.tail, [((r * .86, 0, z + .28), .15, .10, .08), ((r * .98, 0, z + L * .45), .22, .16, .08), ((r * 1.20, 0, z + L * .80), .20, .16, .08), ((r * 1.24, 0, z + L - .02), .11, .08, .08)], (0, -1, 0), on=j, ch=.5))       # the crest, bolted along the back
        F.add([rivet(one(F.tail, r * 1.00 + .10, s * .0, z + L * .34), tx, .06, on=j)] + spike(one(F.tail, r * 1.24 + .06, 0, z + L * .72), tx, .52 - .02 * i, .12, j, td * .7))
        for s in (-1, 1): c, e = math.cos(1.05), math.sin(1.05) * s; F.add(spike(one(F.tail, r * 1.13 * c, r * 1.13 * e, z + L * .86), tx * c + ty * e, .36, .085, j, td * .7))
        z += L
    # the sting, dead on the line of the tail: a cup, a lit bag of venom gripped by four ribs, a stepped collar, and a blade with venom running down it
    j = jt(z + 1.0); o = one(F.tail, 0, 0, z); F.add(ball(o, .42, None, 'dark', j, 16), sleeve(o, td, [(.36, .12), (.52, .26), (.66, .60), (.64, .74)], j, 10, x=tx), band(o, td, .74, .62, j, .06, .05, 24))
    F.add(lathe([(.40, .50), (.60, .72), (.68, 1.00), (.62, 1.36), (.46, 1.72), (.26, 1.98)], o, td, 24, col='glow', on=j))
    for q in (0, 90, 180, 270):
        c, e = math.cos(math.radians(q)), math.sin(math.radians(q)); F.add(slab(F.tail, [((r * c, r * e, z + h), w, .09, .09) for r, h, w in ((.62, .50, .17), (.73, 1.0, .12), (.66, 1.40, .10), (.40, 1.96, .09))], (-e, c, 0), on=j, ch=.5)); F.add(rivet(one(F.tail, .73 * c, .73 * e, z + .64), tx * c + ty * e, .06, 'steel', j))
    F.add(crisp(lathe([(.30, 1.80), (.46, 1.84), (.48, 1.98), (.38, 2.08)], o, td, 10, col='main', on=j, x=tx), .02), crisp(lathe([(.30, 2.02), (.38, 2.05), (.38, 2.16), (.28, 2.26)], o, td, 10, col='acc', on=j, x=tx), .02))
    N = [(.0, 2.10, .24, .25), (.07, 2.60, .235, .25), (.08, 3.10, .19, .21), (-.03, 3.60, .13, .15), (-.24, 4.05, .07, .085), (-.50, 4.40, .008, .008)]          # how far off the line, how far along, half-width, half-depth
    F.add(crisp(bar([(one(F.tail, x, 0, z + h), w, d, d) for x, h, w, d in N], ty, .92, .92, 'steel', j), .014))                                                  # four flats and four edges, like a stiletto
    for s in (-1, 1):
        F.add(bar([(one(F.tail, x, s * w * .55, z + h), .035 * k, d * .50, d * .50) for (x, h, w, d), k in zip(N[:5], (1, 1.2, 1.1, .9, .5))], ty, .5, .5, 'glow', j))                      # venom in the flats
        F.add(crisp(bar([(one(F.tail, 0, s * y, z + h), w, w, w) for y, h, w in ((.30, 2.00, .10), (.50, 2.30, .085), (.46, 2.72, .008))], tx, .5, .5, 'steel', j), .01))                    # a barb each side

    # ---- back: plates that lap like tiles, each sliding under the one above, with a stud where it hangs
    spine = spline([(.02, 0, 1.75), (-.02, 0, 1.0), (.04, 0, .1), (.0, 0, -.9), (-.2, 0, -1.75), (-.6, 0, -2.35), (-1.25, 0, -2.8)], 80); rad = spline([(.98, 1.22), (1.06, 1.36), (1.10, 1.38), (.94, 1.14), (.78, .94), (.66, .74), (.52, .56)], 80); tan = np.gradient(spine, axis=0)
    def at(s, a, lift=0):
        q = np.clip(s, 0, 1) * 79; i = min(int(q), 78); k = q - i; c = spine[i] * (1 - k) + spine[i + 1] * k; r = rad[i] * (1 - k) + rad[i + 1] * k; t = unit(tan[i]); b = np.cross(t, [0, 1, 0]); b = b if b[0] < 0 else -b
        return c + b * (r[0] + lift) * math.cos(a) + A(0, 1, 0) * (r[1] + lift) * math.sin(a)
    cut = np.linspace(.03, .98, 8)
    for i in range(7):
        w = math.radians([58, 74, 100, 100, 98, 98, 100][i]); s = lambda v: cut[i] - .035 + (cut[i + 1] - cut[i] + .05) * v; lift = lambda v: -.05 + .25 * v ** 1.3
        F.add(crisp(shell(lambda u, v: at(s(v) + .02 * (1 - abs(2 * u - 1)) * v, (2 * u - 1) * w, lift(v) + .05 * v * (1 - abs(2 * u - 1)) ** 2), 13, 4, .12, col='main'), .028))
        F.add(slab(lambda P: np.asarray(P, float), [(at(s(q), 0, lift(q) + o), a, b, .06) for q, o, a, b in ((.34, .02, .10, .10), (.66, .05, .17, .16), (1.04, .07, .10, .08))], (0, 1, 0) if i < 5 else (0, 1, 0), on='body', ch=.5))
        for a in (-.72, .72): p = at(s(.80), a * w, lift(.80) + .06); F.add(rivet(p, p - at(s(.80), a * w, -.5), .06))
    # ---- front: a breastbone, and rib plates that run from it round under the edges of the back
    def girdle(a0, a1, z0, z1, l0, l1, rise=0, nu=8):                        # a band on the skin, from angle to angle, top edge tucked in and lower edge standing off
        def f(u, v): a = a0 + (a1 - a0) * u; q = z0 + (z1 - z0) * v + rise * u; c = A(np.interp(-q, [-1.75, 2.4], [.05, -.45]), 0, q); d = A(math.cos(a), math.sin(a), 0); return S.out(c, d, 3) + d * (l0 + (l1 - l0) * v)
        return crisp(shell(f, nu, 4, .11, col='main'), .026)
    for i, (z0, z1) in enumerate(((1.02, .52), (.60, .06), (.14, -.42), (-.34, -.92))): F.add(pair(girdle(.20, [.80, 1.0, 1.25, 1.35][i], z0, z1, .06, .19, .14)))
    front = lambda q, o: S.out((np.interp(-q, [-1.75, 2.4], [.05, -.45]), 0, q), X, 3) + X * o
    for a, b, w in ((1.10, .30, .30), (.36, -.34, .25), (-.28, -.96, .20)): F.add(slab(lambda P: np.asarray(P, float), [(front(a, .10), w * .75, .10, .08), (front(a * .55 + b * .45, .17), w, .15, .08), (front(b, .21), w * .55, .10, .08)], (0, -1, 0), 'main', ch=.5), rivet(front(a * .5 + b * .5, .34), X, .075))
    for i, (z0, z1) in enumerate(((-.90, -1.34), (-1.26, -1.70), (-1.62, -2.06))): F.add(girdle(-1.15, 1.15, z0, z1, .05, .17, 0, 13))

    for i in range(3, 7):                                                   # and under the waist, where the body bends away into the tail
        w = math.radians([0, 0, 0, 62, 66, 70, 74][i]); F.add(crisp(shell(lambda u, v: at(cut[i] - .05 + (cut[i + 1] - cut[i] + .06) * v, math.pi + (2 * u - 1) * w, -.13 + .20 * v), 9, 3, .10, col='main'), .022))
    # ---- head: a face, and over it a shield of three: two wings, and a crown that laps them both and comes down between the eyes
    tl = spline([(1.62, 0, .10), (1.22, 0, .55), (.5, 0, .86), (-.35, 0, .86), (-1.0, 0, .62), (-1.42, 0, .22)], 40); wd = spline([1.04, 1.18, 1.34, 1.52, 1.56, 1.38], 40)[:, 0]; dr = spline([.02, .22, .50, .58, .50, .30], 40)[:, 0]
    L_ = lambda T, v: (lambda q: (lambda i: T[i] * (1 - q + i) + T[i + 1] * (q - i))(min(int(q), 38)))(np.clip(v, 0, 1) * 39)
    def wing(u, v): c = L_(tl, .10 + .84 * v); y = .30 + (L_(wd, v) - .30) * u; f = (1 - v) ** 3; return one(H, c[0] - .52 * f * u ** 1.4 + .10 * u * v, y, c[2] - .07 - L_(dr, v) * u ** 1.8 + f * (.02 + .10 * u))
    F.add(pair(crisp(shell(wing, 8, 9, .13, .045, 'acc', 'main', 'head'), 0)))
    def crown(u, v): c = L_(tl, v * .97); s = 2 * u - 1; w = np.interp(v, [0, .14, .45, .8, 1], [.10, .34, .56, .62, .34]); return one(H, c[0], s * w, c[2] + .09 + .07 * (1 - abs(s)) - .10 * abs(s) ** 2)
    F.add(crisp(shell(crown, 7, 11, .13, col='main', on='head'), .03))
    F.add(pair([rivet(crown(.5 + .40, v) + A(0, 0, .06), (0, .25, 1), .06, on='head') for v in (.34, .56, .78)]))
    F.add(crisp(lathe([(.30, -.06), (.30, .05), (.22, .13), (.1, .15)], one(H, .60, 0, .96), unit(A(.35, 0, 1)), 10, squash=(1.1, .95), col='acc', on='head'), .018), pair(ball(one(H, .74, .13, 1.08), (.11, .09, .11), None, 'glow', 'head', 10)))
    # eyes in rims under the brow, cheek plates below them, small eyes at the corners
    er = rot(27, 0, 34); ec = one(H, 1.13, .50, .17); F.add(pair([ball(ec, (.14, .33, .12), er, 'glow', 'head', 14), ring([ec + er @ A(.03, .37 * math.cos(t), .16 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 19)[:-1]], .05, 'main', 'head', 6), ball(ec + er @ A(.115, -.05, 0), (.04, .045, .10), er, 'main', 'head', 8)]))
    F.add(pair(slab(H, [((1.26, .16, -.20), .10, .10, .12), ((1.12, .52, -.17), .15, .12, .12), ((.80, .88, -.10), .17, .10, .12), ((.45, .98, .02), .12, .07, .10)], (0, 0, -1), on='head')))
    F.add(pair([rivet(one(H, 1.06, .72, -.13), (.75, .66, 0), .055, on='head')] + [ball(one(H, .90 - i * .2, .97 + i * .03, .20 - .02 * i), .07, None, 'glow', 'head', 8) for i in range(3)]))
    # chelicerae: a knuckle in the mouth, a plate on it, two fangs
    F.add(pair([loft(H([(.70, .28, -.26), (1.0, .3, -.34), (1.16, .3, -.40)]), [.17, .20, .17], 12, col='dark', on='cheliL'), slab(H, [((.92, .30, -.26), .16, .10, .16), ((1.20, .31, -.34), .19, .13, .20), ((1.44, .30, -.46), .13, .09, .14)], on='cheliL', ch=.45), horn(H([(1.36, .38, -.46), (1.62, .42, -.62), (1.58, .28, -.98)]), .11, 8, 6, on='cheliL'), horn(H([(1.36, .22, -.52), (1.52, .18, -.68), (1.48, .18, -.92)]), .085, 8, 6, on='cheliL')]))

    # ---- shoulder: three plates cut from balls about the joint, each a size smaller than the one it slides under
    CAP = 1.02
    def lame(R, e0, e1, wide, on, point=0, nu=11, nv=5):
        def f(u, v): q = (u - .5) * 2; p = math.radians(wide * q * (1 - .10 * abs(2 * v - 1) ** 3)); e = math.radians(e0 + (e1 - e0) * v + point * v * (1 - abs(q))); return F.sh + A(math.sin(p), math.cos(p) * math.sin(e), math.cos(p) * math.cos(e)) * (R + .06 * (1 - abs(q)) * v)
        return pair(shell(f, nu, nv, .10, .04, 'acc', 'main', on))
    onb = lambda p, e, R: (lambda d: (F.sh + d * R, d))(A(math.sin(math.radians(p)), math.cos(math.radians(p)) * math.sin(math.radians(e)), math.cos(math.radians(p)) * math.cos(math.radians(e))))
    j1, j2, j3 = 'chest:.45+halfL:.55', 'halfL:1', 'halfL:.45+upL:.55'; F.add(lame(CAP - .24, 74, 108, 54, j3, 16), lame(CAP - .12, 44, 82, 60, j2, 14), lame(CAP, -24, 52, 64, j1, 14, nv=7))
    for p, e, l in ((-34, 22, .42), (0, 30, .60), (34, 22, .42)): q, d = onb(p, e, CAP + .06); F.add(pair(spike(q, d, l, .13, j1, (0, .5, .1))))
    for R, e, w, j in ((CAP - .12, 70, 45, j2), (CAP - .24, 97, 38, j3)):
        for p in (-w, w): q, d = onb(p, e, R + .06); F.add(pair(rivet(q, d, .055, on=j)))
    # the strap that carries it, from the breastbone up under the first plate
    F.add(pair(S.strap([front(.85, 0) + A(0, .12, 0), (1.0, .62, 1.0), (.75, .98, 1.15), (.45, 1.2, 1.25)], .26, off=.05, th=.08, n=11, col='acc')))
    # ---- arm: faceted sleeves on the limb, a pin through the elbow, a hood over it
    ud, fd, fx, fy = F.dU, F.dF, way(F.fo)(1, 0, 0), way(F.fo)(0, 1, 0); ux = way(F.up)(1, 0, 0)
    F.add(pair([sleeve(F.sh, ud, [(.42, .72), (.48, 1.05), (.50, 1.72), (.60, 1.86), (.58, 2.06)], 'upL', 8, x=ux), band(F.sh, ud, 1.80, .54, 'upL', .06, .06)]))
    F.add(pair(pin(F.el, fy, .36, .50, 'foL') + [slab(F.fo, [((.34, 0, -.44), .20, .10, .10), ((.50, 0, -.10), .30, .15, .10), ((.60, 0, .34), .30, .14, .10), ((.60, 0, .74), .20, .08, .10)], (0, -1, 0), on='foL', ch=.45)]))
    F.add(pair([sleeve(F.el, fd, [(.40, .36), (.53, .52), (.56, 1.18), (.50, 1.30)], 'foL', 8, x=fx), sleeve(F.el, fd, [(.60, 1.00), (.72, 1.12), (.70, 1.60), (.62, 2.16)], 'foL', 8, x=fx), band(F.el, fd, 2.12, .60, 'foL', .055, .045)]))
    uo = unit(Z3 - fd * fd[2]); so = np.cross(fd, uo); fp = lambda q, r: F.el + fd * q + uo * r
    F.add(pair([crisp(bar([(fp(q, r), a, b, .06) for q, r, a, b in ((1.16, .68, .14, .08), (1.42, .69, .22, .15), (1.98, .63, .12, .08))], so, .45, on='foL'), W)] + spike(fp(1.44, .82), uo, .46, .115, 'foL', fd * -.4) + spike(fp(1.80, .74), uo, .34, .09, 'foL', fd * -.4) + spike(fp(.86, .54), uo, .36, .095, 'foL', fd * -.4)))
    # ---- pincer: a round cuff that turns in the bracer, plates round a core, one finger in a socket and one on a pin
    hd = way(hand); hx = hd(1, 0, 0); hy = hd(0, 1, 0); hs = lambda s, side, col='main', on='handL', **k: slab(hand, s, side, col, on, **k); up_, dn = (0, 1, 0), (0, -1, 0)
    G = [lathe([(.32, -.50), (.42, -.48), (.44, -.05), (.52, .08), (.40, .14)], F.ha, hx, 18, col='main', on='handL'), band(F.ha, hx, .05, .50, 'handL', .06, .05)]
    G += [crisp(bar([(one(hand, *p), a, b, c) for p, a, b, c in (((.0, 0, 0), .34, .36, .34), ((.5, 0, .02), .48, .52, .46), ((1.0, 0, .05), .48, .56, .42), ((1.5, 0, .30), .32, .32, .26))], hy, .35, .35, 'dark', 'handL'), W)]
    G += [hs([((.72, 0, .60), .48, .12, .10), ((1.05, 0, .68), .56, .16, .10), ((1.50, 0, .70), .42, .12, .10)], up_), hs([((.08, 0, .42), .34, .12, .10), ((.45, 0, .63), .50, .16, .10), ((.86, 0, .75), .50, .11, .08)], up_)]                        # over the top, rear on front
    for s in (1, -1): G += [hs([((.12, s * .40, .0), .28, .10, .10), ((.55, s * .56, .04), .40, .14, .10), ((.98, s * .54, .12), .33, .12, .10), ((1.36, s * .42, .30), .20, .08, .10)], (0, 0, -s)), rivet(one(hand, .55, s * .69, .04), hy * s, .075, 'acc', 'handL')]
    G += [hs([((.10, 0, -.40), .28, .10, .10), ((.44, 0, -.52), .42, .13, .10), ((.80, 0, -.50), .36, .10, .08)], dn)]
    G += [rivet(one(hand, .46, s * .24, .78), hd(0, 0, 1), .06, 'acc', 'handL') for s in (1, -1)]
    G += [hs([((1.40, 0, .36), .34, .32, .28), ((1.50, 0, .40), .39, .36, .31), ((1.66, 0, .46), .37, .33, .28), ((1.74, 0, .49), .31, .28, .24)], up_, 'acc')]                                            # the socket
    fin = forged([hs([((1.52, 0, .42), .27, .25, .20), ((1.95, 0, .60), .28, .26, .20), ((2.30, 0, .64), .24, .22, .17), ((2.52, 0, .60), .18, .17, .13)], up_, 'dark'), *[hs(q, up_, 'dark', 'thumbL') for q in ([((1.02, 0, -.44), .24, .24, .24), ((1.30, 0, -.64), .27, .22, .24), ((1.85, 0, -.80), .28, .19, .25), ((2.25, 0, -.74), .22, .15, .20), ((2.45, 0, -.66), .17, .12, .16)],)]])
    tips = [hs([((2.38, 0, .63), .22, .21, .16), ((2.62, 0, .55), .19, .18, .13), ((2.95, 0, .34), .11, .10, .09), ((3.16, 0, .12), .03, .03, .03)], up_, 'steel'), hs([((2.30, 0, -.72), .21, .14, .19), ((2.55, 0, -.61), .18, .12, .16), ((2.88, 0, -.36), .10, .08, .09), ((3.10, 0, -.06), .03, .03, .03)], up_, 'steel', 'thumbL')]
    G += fin + tips + pin(hinge, hy, .27, .47, 'handL') + [hs([((1.42, 0, -.90), .20, .08, .06), ((1.75, 0, -1.02), .25, .13, .06), ((2.10, 0, -.98), .16, .07, .06)], dn, 'main', 'thumbL')]
    tooth = lambda x, z0, z1, on: lathe([(.10, -.06), (.085, .02), (.012, abs(z1 - z0))], one(hand, x, 0, z0), hd(0, 0, np.sign(z1 - z0)), 6, col='acc', on=on)
    G += [tooth(x, q, q - .24, 'handL') for x, q in ((1.80, .37), (2.04, .43), (2.27, .47))] + [tooth(x, q, q + .22, 'thumbL') for x, q in ((1.62, -.55), (1.86, -.60), (2.10, -.60))]
    F.add(pair(G)); F.add(pair([g for x, l in ((.80, .34), (1.14, .46), (1.42, .34)) for g in spike(one(hand, x, .0, .84), hd(0, 0, 1), l, .10, 'handL', hx * -.6)]))

    # ---- walking legs: three stiff pieces on two pins, each rooted in a cup on the flank
    for i, K in enumerate([[(.25, .80, -1.0), (1.0, 1.60, -.92), (1.65, 2.05, -2.0), (1.7, 2.1, -3.1), (2.1, 2.25, -3.75)], [(-.15, .85, -1.5), (-.1, 1.90, -1.22), (-.15, 2.6, -2.3), (-.2, 2.7, -3.3), (-.1, 3.05, -4.0)], [(-.45, .7, -1.95), (-1.2, 1.5, -1.47), (-1.95, 2.0, -2.35), (-2.1, 2.0, -3.3), (-2.4, 2.3, -3.95)]]):
        K = np.array(K); nme = f'leg{i}L'; side = unit(np.cross(K[1] - K[0], K[2] - K[1])); idf = lambda P: np.asarray(P, float)
        def rod(a, b, w, col='main', bow=.0): d = b - a; nrm = unit(np.cross(d, side)); nrm = nrm if nrm[2] > 0 or abs(nrm[2]) < .3 and nrm @ A(*(K[1] - K[0])) > 0 else -nrm; g = bar([(a + d * t + nrm * bow * math.sin(math.pi * t), w * x, w * y, w * y) for t, x, y in ((.10, .72, .8), (.26, 1, 1.15), (.72, .92, 1.0), (.90, .66, .7))], side, .38, .38, col, nme); return crisp(g, .018)
        d0 = unit(K[1] - K[0]); F.add(pair([lathe([(.20, -.16), (.31, -.10), (.33, .10), (.24, .20)], K[0] + d0 * .22, d0, 12, col='acc', on='body'), loft([K[0], K[1], K[2], K[3]], [.12, .10, .09, .07], 7, 14, cap=.2, col='dark', on=nme), ball(K[0] + d0 * .30, .22, None, 'dark', nme, 12)]))
        F.add(pair([rod(K[0] + d0 * .25, K[1], .20, bow=.05), rod(K[1], K[2], .185), *forged([rod(K[2], K[3], .14, 'dark')]), *pin(K[1], side, .17, .19, nme), *pin(K[2], side, .14, .165, nme), lathe([(.09, -.10), (.15, -.06), (.15, .06), (.10, .10)], K[3], unit(K[4] - K[2]), 10, col='acc', on=nme), horn([K[3], (K[3] + K[4]) / 2 + A(0, .06, 0), K[4]], .105, 8, 6, 'steel', nme)]))
    # the combs a scorpion carries under its waist, hung from a bracket on the breastbone
    cr = [front(-.98, .16) + A(0, .16, 0), front(-1.25, .20) + A(0, .50, 0), front(-1.62, .12) + A(-.12, .80, 0)]; F.add(pair([crisp(bar([(p, .09, w, w) for p, w in zip(cr, (.07, .09, .05))], X, .4, .4, 'acc'), .015)] + [crisp(bar([(q, .05, .035, .035), (q + A(.05, -.06, -.30), .04, .03, .03)], X, .3, .3, 'steel'), .01) for q in spline(cr, 8)[1:7]]))
    return F
