"""Palisade: a walking gate. A tall knight in broad, flat-sided plate with a door of a shield on his left arm and an arming sword in his right fist.
What holds it together: the shoulder plates hang from straps under the raised gold guards that keep a blade off the neck; the trunk is three plates, the breast lapping the belly
and the belly tucked behind the belt; the skirt is lames strung on leather, a pointed stack in front, one over each hip and one behind. No plate spans a joint: each goes whole
with one bone and laps the next, and between them shows the padded coat. Take the plate off and he is a big man in a quilted coat, a mail hood and tall boots."""
from kit import *
from hands import *
from parts import band, pin, rope

sg = lambda x, k: math.copysign(abs(x) ** k, x)
HIP, KNEE, ANK, BALL = A(.0, .98, -2.25), A(.44, 1.28, -4.72), A(-.08, 1.46, -7.10), A(.76, 1.54, -7.68); SOLE = -7.92
def build():
    F = Fighter('knight', dict(hr=2.4, feet=.21, aside=-8.4, wide=1.23, whirl=.55, panel=1.42, stoop=.58, tall=.85, u=2.45, f=2.5, sh=[-.05, 2.25, 1.15], rest=[1.5, 3.75, -2.25], head=[.10, 2.80], r0=.78, r1=.60, r2=.55, tor=dict(w=2.0, d=1.45, h=3),
        spine=[-2.10, -.60], legs=dict(zip(('hip', 'knee', 'ankle', 'ball'), [p.tolist() for p in (HIP, KNEE, ANK, BALL)])), stance=[.05, .10, 0, 7.88, [1.05, -3.95, 5.15], [2.65, 3.35, 5.95], -.03],
        hang=[dict(name='plume', on='head', at=[-.35, 0, 4.35], y=.05, z=.07, drag=.30, rate=2.3), dict(name='plume2', on='plume', at=[-1.35, 0, 5.15], y=.08, z=.10, drag=.35, rate=2.3, ph=-1.0), dict(name='plume3', on='plume2', at=[-2.65, 0, 5.0], y=.12, z=.14, drag=.45, rate=2.3, ph=-2.0),
            dict(name='tassF', on='chest', at=[1.25, 0, -2.05], y=.03, drag=.12, rate=1.9), dict(name='tassL', on='chest', at=[.1, 1.45, -2.05], x=.03, y=.02, drag=.10, rate=1.7), dict(name='tassB', on='chest', at=[-1.1, 0, -2.05], y=.03, drag=.14, rate=1.6)],
        gear=dict(head=dict(t=[-.10, .76, .50], b=[.82, .66], c=1.28, r=.84), sh=1.50)))
    X, Y, Z = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1); K = .98; hd = lambda *p: F.hd + A(*p) * K; up, fo = F.up, F.fo
    trim = lambda gs, w=.028: crisp(gs, w, 1)
    plate = lambda f, nu, nv, th=.13, on='body', w=.028, col='main', **k: [g.set(on=on) for g in trim(shell(f, nu, nv, th, 0, col=col, **k), w)]
    def border(f, n, a, b, on='body', th=.23, along=True, u=(0, 1), col='acc', closed=False):     # a flat strap of gold laid over the edge of a plate: v from a to b all along u, or the other way about
        g = (lambda s, t: f(u[0] + (u[1] - u[0]) * s, a + (b - a) * t)) if along else (lambda s, t: f(a + (b - a) * t, u[0] + (u[1] - u[0]) * s)); return [q.set(on=on) for q in trim(shell(g, n, 4, th, 0, col=col, closed=closed), .02)]
    def dull(k, *gs):                                                      # dark cloth, leather and mail: neither shiny nor in his colours
        n = len(F.out); F.add(*gs)
        for q in F.out[n:]: q['u'][:] = k; q['k'] = np.maximum(q['k'], .84)
    def shade(u=.025): F.out[-1]['u'][:] = u; F.out[-1]['k'] = np.clip(F.out[-1]['k'] + .36, 0, 1)
    def leather(gs):
        for g in gs: g.col, g.iron = ('steel', False) if g.col == 'dark' else (g.col, g.iron)
        return gs
    # ---- the man: a quilted coat to the hips, mail at the neck and under the arms, breeches, boots
    ZS = [-2.6, -1.9, -1.2, -.4, .5, 1.25, 1.9]; W = lambda z: np.interp(z, ZS, [1.46, 1.42, 1.36, 1.56, 1.84, 1.70, 1.0]); D = lambda z: np.interp(z, ZS, [1.08, 1.02, .98, 1.12, 1.34, 1.22, .78])
    coat = [loft([(-.05, 0, z) for z in ZS[::-1]], [(D(z), W(z)) for z in ZS[::-1]], 26, up=X, col='dark')]
    coat += pair([loft([(-.1, 1.0, 1.35), F.sh, up((0, 0, .9))[0], up((0, 0, 1.7))[0], F.el], [.80, .86, .72, .62, .60], 18, col='dark', on='armL'), loft([F.el, fo((0, 0, .7))[0], fo((0, 0, 1.6))[0], F.ha], [.60, .62, .50, .38], 18, col='dark', on='armL')])
    quilt = lambda P: -.045 * np.exp(-(((np.arctan2(P[:, 1], P[:, 0]) * 11 / math.pi) % 1 - .5) / .13) ** 2) * (np.abs(P[:, 1]) < 1.9) * step(1.8, 1.4, P[:, 2]) - .05 * np.exp(-(((P[:, 2] * 1.15) % 1 - .5) / .10) ** 2) * (np.abs(P[:, 1]) < 1.9)
    def puff(P): Q = P * A(1, 0, 1) + np.outer(np.abs(P[:, 1]), A(0, 1, 0)); t = (Q - F.sh) @ F.dU; k = (Q - F.el) @ F.dF; return -.05 * ((Q[:, 1] > 2.1) & (t > .3)) * np.exp(-((((np.where(k > .1, k, t - 2.45)) * 1.9) % 1 - .5) / .13) ** 2)
    F.flesh(coat, vox=.075, smooth=5, tris=6400, marks=[quilt, puff], soft=.25, long=.34, paint=lambda P, N: [('steel', np.ones(len(P)))]); shade(.025)
    mail = [loft([(-.08, 0, 1.55), (-.02, 0, 2.05), (.08, 0, 2.50), hd(0, 0, .30)], [(.92, 1.12), (.74, .84), (.62, .66), (.62, .64)], 22, up=X, col='steel', on='neck')]
    F.flesh(mail, vox=.07, smooth=4, tris=1200, long=.34); shade(.04)    # dark and dull: rings too small to draw
    td, sd = unit(KNEE - HIP), unit(ANK - KNEE)
    leg = [loft([HIP + A(-.05, -.15, .35), HIP, HIP * .5 + KNEE * .5, KNEE], [(.82, .74), (.90, .80), (.80, .74), .60], 20, up=X, col='steel', on='legL'), loft([KNEE, KNEE * .6 + ANK * .4 + A(-.10, 0, 0), ANK], [.60, .64, .46], 18, col='steel', on='legL')]
    for g in (leg, [q.flip() for q in leg]): F.flesh(g, vox=.07, smooth=4, tris=2600, soft=.2, long=.32); shade(.025)
    ft = lambda x, y, z: ANK + rot(0, 0, 7) @ A(x, y, 0) + A(0, 0, z)
    boot = [loft([ft(-.42, 0, -.46), ft(.0, .02, -.40), ft(.75, .05, -.50), ft(1.35, .06, -.62)], [(.36, .42), (.44, .48), (.34, .52), (.18, .40)], 18, 18, up=Z, cap=.5, col='steel', on='legL'), loft([KNEE * .42 + ANK * .58, ANK + A(0, 0, .3), ANK + A(0, 0, -.3)], [(.62, .62), (.56, .56), (.52, .50)], 18, col='steel', on='legL')]
    with F.part('bare:legs'):
        for g in (boot, [q.flip() for q in boot]): F.flesh(g, vox=.06, smooth=4, tris=1300, long=.32); shade(.05)
        F.add(pair([lathe([(.62, -.14), (.72, -.12), (.76, .0), (.70, .12), (.60, .13)], KNEE * .42 + ANK * .58, ANK - KNEE, 20, col='dark', on='shL')]))
    hand, cuts = fist(F, 1.42, on='handL', wrist=(.30, .32), col='steel')
    RC = rot(0, 40, 24) @ np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]], float); held = lambda P: F.hand(np.atleast_2d(np.asarray(P, float)) @ RC.T)          # the sword hand: thumb up and the wrist let down, so the blade points where he does
    fistR, cutsR = fist(F, 1.42, on='handL', wrist=(.30, .32), col='steel', fr=held)
    with F.part('bare:arms'):
        for g, cu in ((hand, cuts), ([q.flip() for q in fistR], cutsR)): F.flesh(g, vox=.05, smooth=2, tris=1700, marks=cu); shade(.06)          # leather gloves
        F.add(pair([lathe([(.46, -.16), (.56, -.14), (.60, .0), (.52, .14), (.42, .15)], fo((0, 0, 2.2))[0], F.dF, 18, col='steel', on='foL')]))
    # the head under the helm: a mail hood, a shadow, two eyes
    with F.part('bare:head'):
        F.flesh([loft([hd(-.12, 0, -.35), hd(-.06, 0, .15), hd(-.04, 0, .75), hd(-.10, 0, 1.18)], [(.60, .64), (.72, .70), (.72, .68), (.41, .41)], 22, up=X, col='steel', on='head')], vox=.06, smooth=4, tris=900); shade(.04)
        F.add(ball(hd(.42, 0, .42), (.35, .43, .49), None, 'steel', 'head', 18)); F.out[-1]['u'][:] = .012; F.out[-1]['k'][:] = .2
        a = np.linspace(0, 2 * math.pi, 23)[:-1]; F.add(ring([hd(.60 - .10 * abs(math.sin(t)), .50 * math.sin(t), .42 + .56 * math.cos(t)) for t in a], .085, 'acc', 'head', 7))
        F.add(pair(ball(hd(.70, .19, .50), (.07, .13, .055), rot(12, 0, 14), 'glow', 'head', 12)))

    # ---- the trunk in plate: breast, belly, and a plate standing up out of the belt. Each is stiff; the waist bends between them
    box = lambda a, z, k=0, n=.74: A((D(z) + .20 + k) * sg(math.cos(a), n) - .05, (W(z) + .14 + k) * sg(math.sin(a), n), z)
    def breast(u, v):                                                       # two broad swells, their undersides cut back, a low ridge between them
        t = u * 2 - 1; q = abs(t); top = 1.66 - .42 * math.exp(-(t / .30) ** 2) - .50 * step(.66, 1, q); bot = -.24 - .34 * math.sin(math.pi * min(1, q / .86)) + .10 * step(.8, 1, q); z = bot + (top - bot) * v
        k = .08 + .15 * math.exp(-((q - .40) / .36) ** 2) * math.exp(-((v - .48) / .42) ** 2) - .11 * max(0, 1 - v / .12) ** 2 + .10 * max(0, 1 - q / .12); return box(t * 1.52, z, k)
    def belly(u, v): t = u * 2 - 1; z = -1.45 + 1.35 * v; return box(t * 1.18, z, -.03 + .09 * max(0, 1 - abs(t) / .5))
    def placket(u, v): t = u * 2 - 1; q = abs(t); top = -1.06 + .36 * max(0, 1 - q / .55) + .16 * step(.6, 1, q); z = -2.02 + (top + 2.02) * v; return box(t * 1.22, z, .08 + .10 * max(0, 1 - q / .5))
    def back(u, v): t = u * 2 - 1; z = -.42 - .22 * (1 - abs(t)) + (1.98 + .22 * (1 - abs(t)) - .45 * step(.6, 1, abs(t))) * v; return box(math.pi + t * 1.52, z, .06 + .07 * max(0, 1 - abs(t) / .14) - .10 * max(0, 1 - v / .12) ** 2)
    def loin(i): return lambda u, v: (lambda t: box(math.pi + t * 1.26, [-1.30, -2.02][i] - .16 * (1 - abs(t)) * (1 - v) + [1.0, .88][i] * v, [-.02, .06][i]))(u * 2 - 1)
    F.add(plate(loin(0), 13, 4), plate(loin(1), 13, 4), plate(back, 17, 10), plate(belly, 17, 6), plate(placket, 19, 5), border(placket, 19, .80, 1.0), plate(breast, 31, 15, .15))
    for s in (1, -1): dull(.10, plate(lambda u, v: box(s * (1.02 + 1.12 * u), -1.0 + .26 * (v - .5), .10), 8, 4, .08, col='steel')); F.add(crisp(bar([(box(s * 1.5, -1.0 + z, .17), .13, .05, .04) for z in (-.17, .17)], unit(A(-1, .1 * s, 0)), .4, col='acc'), .02, 1))      # a buckled strap closes each side
    F.add(pair([rivet(breast(.5 + s, .90) + X * .06, X, .07) for s in (.15, .27, .38)]))
    # gorget: a collar that comes to a gold-bound point on the breast, and a second standing in it that turns with the neck
    def gor(u, v):
        a = u * 2 * math.pi; c, q = math.cos(a), math.sin(a); f = max(0, 1 - abs((a + math.pi) % (2 * math.pi) - math.pi) / 1.05); return A(((1.76 if c > 0 else 1.40) * (1 - v) + .98 * v) * c - .02, (1.72 * (1 - v) + 1.02 * v) * q, 1.54 - .84 * f + (.60 + .76 * f) * v)
    def gor2(u, v): a = u * 2 * math.pi; r = .98 + .10 * v; return A(r * .94 * math.cos(a) + .03, r * math.sin(a), 1.95 + .56 * v - .34 * max(0, math.cos(a)) ** 2 * v)
    F.add(plate(gor, 30, 5, closed=True), border(gor, 30, .0, .40, closed=True, th=.26), plate(gor2, 26, 4, .12, 'neck', closed=True), border(gor2, 26, .62, 1, 'neck', .20, closed=True))
    F.add([rivet(gor(u, .17) + unit(gor(u, .17) - A(0, 0, .9)) * .12, unit(gor(u, .17) - A(0, 0, .9)), .055, 'main') for u in (-.20, -.15, -.10, -.05, 0, .05, .10, .15, .20)])
    # belt and skirt of lames. Each lame goes partly with the hip and partly with the thigh under it, more the lower it hangs, so the stack bends like a skirt
    belt = lambda u, v: (lambda a: box(a, -1.92, .13 + .02 * math.cos(v * 6)) * A(1, 1, 0) + A(0, 0, -2.22 + .46 * v))(u * 2 * math.pi); F.add(plate(belt, 30, 4, .16, closed=True), [rivet(belt(u, .5) + unit(belt(u, .5) * A(1, 1, 0)) * .09, unit(belt(u, .5) * A(1, 1, 0)), .07) for u in np.linspace(.09, .91, 11)])
    def apron(i):                                                           # in front, narrowing to a point; the top one is the plate the belt is closed with
        z0 = [-1.72, -2.22, -2.62, -3.02][i]; h = [.70, .60, .60, .62][i]; w = [.86, .84, .78, .70][i]; on = ['hips', 'tassF:.7+legL:.15+legR:.15', 'tassF:.5+legL:.25+legR:.25', 'tassF:.4+legL:.3+legR:.3'][i]
        def f(u, v): t = u * 2 - 1; pt = .34 * (1 - abs(t)) * v * (1.15 if i == 3 else .55); r = 1.42 + .05 * i + (.02 if i else .14) + .10 * v; return A(r + .12 * (1 - abs(t)) - .26 * t * t, t * w * (1 - .10 * v), z0 - h * v - pt)
        return plate(f, 11, 4, .13, on) + (border(f, 11, .68, 1, on) + border(f, 5, 0, .13, on, along=False) + border(f, 5, .87, 1, on, along=False) if i == 3 else border(f, 5, 0, .13, on, along=False) + border(f, 5, .87, 1, on, along=False)) + [rivet(f(.5 + s, .5 if i else .3) + X * .06, X, .06, on=on) for s in (-.34, .34)]
    def tasset(i, c=1.44, half=.70, n=5, name='tassL', legs='legL:%.2f'):     # and a stack over each hip, and behind
        z0 = -2.05 - .36 * i; q = [.0, .22, .44, .62, .74][i]; on = 'hips' if not i else f'{name}:{1 - q:.2f}+' + (legs % q if '+' not in legs else legs % (q / 2, q / 2))
        def f(u, v): t = u * 2 - 1; a = c + t * (half - .02 * i); r = .22 + .10 * i + .10 * v; return box(a, -1.92, r) * A(1, 1, 0) + A(0, 0, z0 - .48 * v - .08 * (1 - t * t) * v)
        last = i == n - 1; nr = lambda u, v: unit(f(u, v) * A(1, 1, 0)); g = plate(f, 13, 4, .13, on) + (border(f, 13, .55, 1, on) if last else []) + (border(f, 5, 0, .09, on, along=False) if i >= n - 2 and name == 'tassL' else [])
        return g + [rivet(f(u, .5) + nr(u, .5) * .08, nr(u, .5), .06, on=on) for u in (.18, .84)]
    F.add(*[apron(i) for i in (3, 2, 1, 0)], pair([g for i in range(5) for g in tasset(i)]), [g for i in range(4) for g in tasset(i, math.pi, .74, 4, 'tassB', 'legL:%.2f+legR:%.2f')])

    # ---- shoulders: a great flat-sided cap turning about the joint, two sleeves under it, and the guard
    j1, j2, jg = 'chest:.45+halfL:.55', 'halfL:.55+upL:.45', 'chest:.65+halfL:.35'
    def tube(fr_, z0, z1, r, on, n=8, sq=(1.0, 1.0), col='main', rims=(0, 1), th=.12, m=4):
        o = fr_((0, 0, 0))[0]; ax = unit(fr_((0, 0, 1))[0] - o); xx = fr_((1, 0, 0))[0] - o; R = lambda v: np.interp(v, np.linspace(0, 1, len(r)), r); vs = np.linspace(0, 1, m)
        g = [crisp(lathe([(R(0) - th, z0), *[(R(v), z0 + (z1 - z0) * v) for v in vs], (R(1) - th, z1)], o, ax, n, sq, col, on, xx), .04, 1)]
        return g + [crisp(lathe([(R(v) - .08, z0 + (z1 - z0) * v - .13), (R(v) + .06, z0 + (z1 - z0) * v - .13), (R(v) + .06, z0 + (z1 - z0) * v + .13), (R(v) - .08, z0 + (z1 - z0) * v + .13)], o, ax, n, sq, 'acc', on, xx), .025, 1) for v in rims]
    def rim_(v, k=1.0, a=(1.72, 1.22), n=4.4): e = math.radians(-36 + 146 * v); d = A(math.sin(e), math.cos(e)); return d / (abs(d[0] / a[0]) ** n + abs(d[1] / a[1]) ** n) ** (1 / n) * k          # the cap seen from in front: (out, up)
    def inner(v): q = [A(-.98, 1.10), A(-.92, .22), A(-.50, -.46), A(.35, -.52), A(1.10, -.60), A(1.70, -.62)]; w = v * 5; i = min(4, int(w)); return q[i] * (1 - w + i) + q[i + 1] * (w - i)
    def roof(u, v): t = u * 2 - 1; o = rim_(v, 1 - .05 * abs(t) ** 4); return F.sh + A(1.46 * t, .10 + o[0], .02 + o[1] - .06 * t * t)
    def front(s): return lambda u, v: (lambda o, i: F.sh + A(s * (1.44 + .16 * math.sin(math.pi * min(1, u * 1.3)) ** .7 * math.sin(math.pi * min(1, .12 + v * .8))), .10 + o[0] * (1 - u) + i[0] * u, .02 + o[1] * (1 - u) + i[1] * u))(rim_(v, .95), inner(v))
    with F.part('shoulders'):
        cp = plate(roof, 9, 15, .16, j1, .05) + border(roof, 9, .82, 1, j1, .32)
        for s in (1, -1): fr = front(s); cp += plate(fr, 7, 13, .15, j1, .04) + border(fr, 25, .70, 1, j1, .29, along=False); cp += [rivet(fr(.40, v) + X * s * .09, X * s, .08, on=j1) for v in (.22, .62, .86)]
        nut = [rivet(roof(u, .78) + unit(roof(u, .78) - F.sh) * .09, Y, .08, on=j1) for u in (.14, .38, .62, .86)]
        gx = lambda x, z, y=0: F.sh + A(x, -.90 + y - .12 * z, z); post = [gx(1.52, .10), gx(1.52, .70), gx(1.48, 1.40), gx(1.40, 1.72), gx(1.10, 1.84), gx(.0, 1.86), gx(-.95, 1.82), gx(-1.26, 1.70), gx(-1.38, 1.36), gx(-1.44, .70), gx(-1.44, .10)]
        gd = [crisp(loft(post, [(.19, .19)] * len(post), 6, 31, up=Y, sec='box', cap=.15, col='acc', on=jg), .03, 1)] + plate(lambda u, v: gx(1.46 - 2.86 * u, .5 + 1.28 * v), 9, 5, .16, jg)
        sl = tube(up, .80, 1.40, (.88, .94), j2, 14, rims=()) + tube(up, 1.24, 1.86, (.80, .86), 'upL', 14, rims=())
        F.add(pair(sl + cp + nut + gd))
    # ---- arms
    ez = unit(F.dU + F.dF); ex = up((1, 0, 0))[0] - F.sh; side = unit(np.cross(F.dF, F.dU)); side = side if side[1] > 0 else -side
    with F.part('arms'):
        cop = lambda u, v: (lambda th, ph: F.el + ex * (.80 * math.cos(ph) * math.cos(th) + .14 * math.exp(-(th * th + ph * ph) / .10)) + np.cross(ez, ex) * .80 * math.cos(ph) * math.sin(th) + ez * .76 * math.sin(ph))((u * 2 - 1) * 1.9, v * 2.25 - 1.0)
        wing = crisp(bar([(F.el + side * .78 - ex * .05 + ez * z, w, .12, .10) for z, w in ((-.62, .26), (-.10, .50), (.10, .50), (.62, .26))], ex, .35, .3, 'main', 'foL'), .035, 1)
        F.add(pair(plate(cop, 13, 7, .12, 'foL') + [wing, lathe([(.05, .20), (.12, .18), (.17, .10), (.17, -.02)], F.el + side * .88 - ex * .05, side, 10, col='acc', on='foL')]
            + tube(fo, .55, 2.05, (.86, .98, .88, .80), 'foL', 8) + [crisp(loft([fo((.02 + r * math.cos(b), r * math.sin(b), z))[0] for z, r in ((.62, .87), (1.05, .97), (1.98, .80))], [(.07, .13)] * 3, 6, 7, up=fo((math.cos(b), math.sin(b), 0))[0] - F.el, sec='box', cap=.2, col='acc', on='foL'), .02, 1) for b in (.4, 1.95, 3.5, 5.1)]))
        gp = dict(plate='main', knuckle='main', hinge='main'); gl = gauntlet(F, 1.56, cuff=(.72, .60), reach=-.62, **gp); gr = gauntlet(F, 1.56, cuff=None, fr=held, **gp) + [g.copy() for g in gl[-2:]]          # the cuff stays square to the bracer it turns in
        for gs in (gl, gr):
            gs[0].col = 'main'                                              # the sides of the hand are plate too
            for g in gs: g.seg = 1
        gr = [g.flip() for g in gr]; soft_ = [g for g in gl + gr if g.col == 'dark']; dull(.025, leather(soft_)); F.add([g for g in gl + gr if not any(g is q for q in soft_)])
    F.rig['gear']['arm'] = [1.05, 1.5, 1.2]

    # ---- legs: a thigh plate, a great six-sided knee, a greave that flares over a lamed shoe
    with F.part('legs'):
        lf = lambda o, d: (lambda P: np.atleast_2d(np.asarray(P, float)) @ np.array([unit(X - d * d[0]), np.cross(d, unit(X - d * d[0])), d]) + o); th, sh = lf(HIP, td), lf(KNEE, sd); jk = 'thL:.5+shL:.5'
        def greave(u, v): a = u * 2 * math.pi; z = .34 + (1.72 - .24 * max(0, math.cos(a)) ** 2) * v; r = np.interp(v, [0, .3, .65, 1], [.80, .86, .90, 1.10]); return sh((r * 1.04 * sg(math.cos(a), .8) - .04, r * .96 * sg(math.sin(a), .8), z))[0]
        def knee(u, v): a = (u * 2 - 1) * 2.0; e = (v * 2 - 1) * .85; return sh((.90 * math.cos(e) * math.cos(a), .90 * math.cos(e) * math.sin(a), .90 * math.sin(e)))[0]
        G = tube(th, .98, 2.08, (.90, .93, .94), 'thL', 8, (1, .94), rims=()) + plate(greave, 12, 6, .13, 'shL', closed=True) + border(greave, 12, .84, 1, 'shL', .27, closed=True) + plate(knee, 13, 6, .12, jk)
        kf = unit(X - sd * sd[0] + A(0, .06, 0)); kc = sh((.80, 0, .0))[0]; hx = lambda prof, col: crisp(lathe(prof, kc, kf, 6, (1.05, .98), col, jk, Z), .035, 1); G += [hx([(.92, -.16), (1.0, -.02), (.98, .08), (.84, .12), (.70, .05)], 'acc'), hx([(.84, -.05), (.84, .13), (.40, .38), (.05, .42)], 'main')]
        G += [q for s in (1, -1) for q in (lathe([(.05, .20), (.26, .18), (.34, .09), (.36, -.06), (.05, -.08)], KNEE + A(-.10, s * .84, 0), (0, s, 0), 16, col='main', on=jk), rivet(KNEE + A(-.10, s * 1.04, 0), (0, s, 0), .12, on=jk), lathe([(.05, .15), (.15, .13), (.20, .05), (.20, -.05)], sh((-.02, s * 1.06, 1.80))[0], (0, s, 0), 12, col='acc', on='shL'))]
        # the shoe: a heel and three lames, each slipping under the one behind it, on a leather sole
        XS = [-.90, -.82, -.60, 0, .6, 1.1, 1.5, 1.78, 1.92]; wx, hx_ = lambda x: np.interp(x, XS, [.02, .50, .74, .86, .90, .90, .80, .56, .24]), lambda x: np.interp(x, XS, [.70, .82, 1.0, 1.10, .96, .82, .66, .44, .24])
        def lame(x0, x1, k, on, nv=4): return plate(lambda u, v: (lambda x, a: ft(x, (wx(x) + k) * sg(math.cos(a), .62), SOLE + .10 - ANK[2] + (hx_(x) + k) * max(0, math.sin(a)) ** .62))(x0 + (x1 - x0) * v, u * math.pi), 15, nv, .11, on, .025)
        G += lame(.98, 1.92, -.10, 'toeL', 8) + [ball(ft(1.88, 0, SOLE + .12 - ANK[2]), (.05, .14, .10), rot(0, 0, 7), 'main', 'toeL', 10)] + lame(.62, 1.24, .0, 'toeL') + lame(.18, .82, .10, 'ftL') + lame(-.90, .40, .20, 'ftL', 9)
        [setattr(g, 'hard', 0) for g in G if g.on == 'toeL']; G.append(crisp(bar([(ft(x, 0, SOLE + z - ANK[2]), w, .10, .10) for x, z, w in ((-.95, .06, .34), (-.97, .45, .32), (-.84, 1.06, .20))], unit(ft(0, 1, 0) - ft(0, 0, 0)), .5, .4, 'main', 'ftL'), .03, 1)); F.add(pair(G)); so = lambda x0, x1, on: crisp(loft([ft(x, 0, SOLE + .07 - ANK[2]) for x in np.linspace(x0, x1, 6)], [(.07, max(.2, wx(x) - .02)) for x in np.linspace(x0, x1, 6)], 8, 6, up=Z, sec='box', cap=.1, col='steel', on=on), .02, 1); dull(.03, pair([so(-.84, .80, 'ftL'), so(.72, 1.86, 'toeL')]))

    # ---- the helm: a round skull, a peaked brow over one long slit, a wedge of a face full of holes
    with F.part('head'):
        keel = lambda a, w: max(0, 1 - abs(a) / w)
        def skull(u, v): a = (u * 2 - 1) * math.pi; ph = -1.0 + 2.57 * v; f = max(0, math.cos(a)); low = .56 + .06 * f - .10 * keel(a, .6); r = math.cos(max(0, ph)) ** .80; z = .60 + 1.0 * math.sin(ph) if ph > 0 else .60 + (.62 if f <= 0 else .62 * (1 - step(0, .55, f)) + .02) * ph; return hd(-.06 + .94 * r * math.cos(a) + .12 * keel(a, .7) * r, .80 * r * math.sin(a), z)
        F.add(plate(skull, 32, 12, .12, 'head', closed=True)); F.add(loft([hd(-.05, 0, -.5), hd(-.02, 0, .2), hd(0, 0, .75)], [(.62, .58), (.74, .66), (.66, .58)], 18, up=X, col='steel', on='head')); shade(.012)
        def face(u, v): t = u * 2 - 1; a = t * 1.66; z = -.80 + 1.10 * v; r = np.interp(v, [0, .35, 1], [.66, .86, .92]); return hd(-.05 + r * sg(math.cos(a), .72) + .24 * keel(t, .62) * np.interp(v, [0, .4, 1], [.45, 1, .75]), .83 * (r / .9) * sg(math.sin(a), .85), z + .16 * abs(t) * v - .14 * (1 - abs(t)) * (1 - v))
        F.add(plate(face, 21, 9, .13, 'head'))
        def brow(u, v): t = u * 2 - 1; a = t * 1.62; return hd(-.04 + (1.02 - .10 * v) * sg(math.cos(a), .8) + .18 * keel(t, .6), .89 * (1 - .06 * v) * sg(math.sin(a), .9), .62 + .12 * abs(t) - .10 * keel(t, .5) + (.30 + .34 * keel(t, .7)) * v)
        F.add(plate(brow, 21, 5, .14, 'head'), border(brow, 21, 0, .20, 'head', .20))
        def slit(u, v): t = (u * 2 - 1) * .80; a = t * 1.64; h = .085 * (1 - abs(u * 2 - 1) ** 3) + .01; return hd(-.04 + .93 * sg(math.cos(a), .74) + .20 * keel(t, .6), .85 * sg(math.sin(a), .88), .43 + .13 * abs(t) + h * (v * 2 - 1))
        F.add(shell(slit, 21, 4, .05, 0, col='glow', on='head'))
        F.add(pair([lathe([(.04, .20), (.15, .18), (.21, .09), (.24, .05), (.24, -.10)], hd(-.06, .84, .50), Y, 14, col='main', on='head'), rivet(hd(-.06, 1.03, .50), Y, .07, on='head')]))
        dots = []
        for i in range(4):
            for j in range(4): u, v = .5 + .072 + i * .054, .20 + j * .155; p = face(u, v); n = np.cross(face(u + .01, v) - p, face(u, v + .01) - p); n = unit(n if n[0] > 0 else -n); dots.append(lathe([(.066, .02), (.058, .055), (.03, .062)], p + n * .03, n, 8, col='steel', on='head'))
        m0 = len(F.out); F.add(pair(dots))
        for q in F.out[m0:]: q['u'][:] = .008; q['k'][:] = .9
        comb = [hd(.62, 0, 1.36), hd(.30, 0, 1.56), hd(-.10, 0, 1.64), hd(-.45, 0, 1.52)]; F.add(crisp(loft(comb, [(.05, .07), (.12, .12), (.14, .15), (.10, .12)], 6, 12, sec='box', cap=.2, col='acc', on='head'), .03, 1))
        # the plume: a tail of yellow hair out of a gold socket, up, over and streaming away behind. It bends at three places
        r0 = hd(-.36, 0, 1.54); ax = unit(A(-.50, 0, 1)); F.add(lathe([(.10, -.22), (.26, -.18), (.30, .0), (.22, .14), (.30, .28), (.10, .32)], r0, ax, 14, col='acc', on='head')); rng = np.random.default_rng(5); hair = []
        for i in range(19):
            a = i * 2.39996; q = math.sqrt((i + .3) / 18); y, w = q * math.sin(a), q * math.cos(a); L = 1 - .22 * rng.random(); s = rng.uniform(-1, 1)
            P = [r0 + ax * .12 + A(0, y * .12, w * .10), r0 + ax * .62 + A(.02, y * .34, w * .28), r0 + A(-.80, y * .60, 1.10 + w * .42), r0 + A(-1.75, y * .66, 1.12 + w * .52), r0 + A(-2.55 * L, y * .60, .72 + w * .56), r0 + A(-3.35 * L, y * .70 + .10 * s, .48 + w * .62), r0 + A(-4.25 * L, y * .85 + .22 * s, .62 + w * .78 + .22 * s)]
            hair.append(loft(P, [(.12, .14), (.20, .25), (.23, .31), (.21, .29), (.17, .23), (.11, .14), (.012, .015)], 7, 19, up=(0, y, w + .3), sec='lens', cap=0, col='acc', on='plume'))
        n0 = len(F.out); F.add(hair); I = [F.ix[k] for k in ('plume', 'plume2', 'plume3')]
        for o in F.out[n0:]: x = -o['v'][:, 0]; a, b = step(.75, 1.85, x), step(2.1, 3.3, x); o['w'][:] = 0; o['w'][:, I[0]] = 1 - a; o['w'][:, I[1]] = a * (1 - b); o['w'][:, I[2]] = a * b

    # ---- the shield: a tower of planks behind plate, taller than his chest, quartered, with a gold cross and a boss
    HW, TOP, BOT = 1.95, 3.05, -4.05; hw = lambda z: HW * np.interp(z, [BOT, -1.6, 1.4, TOP], [.72, .93, 1.0, .97]); c0 = 2.20
    T_ = math.radians(-17)                                                    # hung a little forward, so it stands straight when he holds it low
    def at(y, z, h=0): x = -.085 * y * y - .010 * z * z + h; return F.hand([(c0 + x * math.cos(T_) + z * math.sin(T_), y + .4, z * math.cos(T_) - x * math.sin(T_) + .40)])[0]
    top = lambda y: TOP + .40 * (1 - (y / HW) ** 2); bot = lambda y: BOT - .22 * (1 - (y / HW) ** 2); FN = unit(at(0, .75, 1) - at(0, .75, 0))
    def field(u, v): t = u * 2 - 1; y0 = t * HW; z = bot(y0) + (top(y0) - bot(y0)) * v; return at(t * hw(z), z)
    def quarter(y0, y1, z0, z1, col, h=.10, nu=5, nv=7, th=.07):
        def f(u, v): z = z0 + (z1 - z0) * v; lim = hw(z) - .28; a, b = np.clip(y0, -lim, lim), np.clip(y1, -lim, lim); y = a + (b - a) * u; z = min(max(z, bot(y) + .28), top(y) - .28); return at(y, z, h)
        return trim(shell(f, nu, nv, th, 0, col=col), .02)
    cz, cw = .75, .27; S = trim(shell(field, 13, 15, .20, 0, col='main'), .03)
    B = [(t * hw(z), z) for t, z in [(-1, z) for z in np.linspace(BOT, TOP, 9)] + [(t, top(t * HW)) for t in np.linspace(-1, 1, 7)[1:-1]] + [(1, z) for z in np.linspace(TOP, BOT, 9)] + [(t, bot(t * HW)) for t in np.linspace(1, -1, 7)[1:-1]]]
    rm = [at(y * .955, z * .985, .05) for y, z in B]; S.append(crisp(loft(rm + [rm[0]], [(.18, .17)] * (len(rm) + 1), 6, len(rm) * 2, up=FN, sec='box', cap=0, col='steel'), .035, 1))
    S += quarter(cw, 9, cz + cw, 9, 'dark') + quarter(-9, -cw, cz + cw, 9, 'main') + quarter(cw, 9, BOT, cz - cw, 'main', nv=9) + quarter(-9, -cw, BOT, cz - cw, 'dark', nv=9)
    def arm_(P, w0, w1, sd): n = len(P); return crisp(bar([(at(y, z, .15), np.interp(i / (n - 1), [0, .72, .86, 1], [w0, w0, w1, w1]), .09, .06) for i, (y, z) in enumerate(P)], sd, .45, .2, 'acc'), .03, 1)
    hy, hz = F.hand((0, 1, 0))[0] - F.ha, F.hand((0, 0, 1))[0] - F.ha
    S += [arm_([(0, cz + (top(0) - .24 - cz) * t) for t in np.linspace(0, 1, 7)], .25, .40, hy), arm_([(0, cz + (bot(0) + .24 - cz) * t) for t in np.linspace(0, 1, 10)], .25, .42, hy)] + [arm_([(s * (hw(cz) - .26) * t, cz) for t in np.linspace(0, 1, 6)], .25, .40, hz) for s in (1, -1)]
    S += [crisp(lathe([(.84, -.04), (.84, .10), (.74, .16), (.60, .12), (.54, .14), (.44, .32), (.22, .44), (.03, .47)], at(0, cz, .18), FN, 20, col='acc'), .02, 1)] + [rivet(at(0, cz, .32) + (at(.68 * math.cos(b), cz + .68 * math.sin(b)) - at(0, cz)) * A(1, 1, 1), FN, .055, 'steel') for b in np.arange(8) * math.pi / 4 + .39]
    S += [rivet(at(y * .955, z * .985, .22), FN, .085, 'steel') for y, z in [(s * hw(z), z) for s in (1, -1) for z in (-3.5, -2.2, -.9, .4, 1.6, 2.7)]] + [rivet(at(y, top(y) - .06, .22), FN, .085, 'steel') for y in (-1.0, 0, 1.0)] + [rivet(at(0, z, .27), FN, .075) for z in (2.75, -3.5)] + [rivet(at(s * 1.4, cz, .22), FN, .075) for s in (1, -1)]
    S.append(loft([at(-1.35, -.2, -.06), F.hand([(1.70, -1.0, -.34)])[0], F.hand([(1.45, -.62, -.34)])[0], F.hand([(1.45, .62, -.34)])[0], F.hand([(1.70, 1.0, -.34)])[0], at(.55, -.2, -.06)], [.10] * 6, 8, 20, col='acc'))      # the bar his fist closes on
    F.add([g.set(on='handL') for g in S])

    # ---- the sword: a knight's arming sword, straight and two-edged. It is one with the fist: nothing in it turns by itself
    gc, tl = A(1.23, 0, -.37), math.radians(14); bd, wd, nd = A(math.sin(tl), -math.cos(tl), 0), A(math.cos(tl), math.sin(tl), 0), A(0, 0, 1); sw = lambda w, t, z: held(gc + wd * w + nd * t + bd * z)[0]; ax, wx_, nx = (sw(*q) - sw(0, 0, 0) for q in ((0, 0, 1), (1, 0, 0), (0, 1, 0)))
    z0, LB = 1.02, 4.55; bw = lambda q: np.interp(q, [0, .55, .86, .95, 1], [.47, .39, .30, .18, .015]); bt = lambda q: np.interp(q, [0, .6, .9, 1], [.15, .125, .09, .012]); ful = lambda q: np.interp(q, [0, .62, .72, 1], [.42, .42, 1, 1])      # its width, its thickness, and the groove down the middle, gone before the point
    sec = lambda q: (lambda w, t, g: [(w, 0), (w * .56, t), (w * .20, t), (0, t * g), (-w * .20, t), (-w * .56, t), (-w, 0), (-w * .56, -t), (-w * .20, -t), (0, -t * g), (w * .20, -t), (w * .56, -t)])(bw(q), bt(q), ful(q)); QS = [0, .3, .62, .72, .86, .95, 1]
    V = [sw(w, t, z0 + LB * q) for q in QS for w, t in sec(q)]; m = len(QS); blade = Geo(V, [(i * 12 + j, i * 12 + (j + 1) % 12, (i + 1) * 12 + (j + 1) % 12, (i + 1) * 12 + j) for i in range(m - 1) for j in range(12)] + [tuple(range(12))[::-1], tuple((m - 1) * 12 + j for j in range(12))], None, 'steel', 'handL')
    fit = [crisp(blade, .018, 1), crisp(loft([sw(w, 0, z) for w, z in ((-1.02, 1.12), (-.80, 1.02), (-.35, .94), (.35, .94), (.80, 1.02), (1.02, 1.12))], [(.19, .17), (.14, .14), (.15, .17), (.15, .17), (.14, .14), (.19, .17)], 8, 11, up=ax, sec='box', cap=.15, col='acc'), .025, 1),
        crisp(bar([(sw(0, 0, z), w, .20, .20) for z, w in ((.74, .22), (.96, .30), (1.20, .22), (1.42, .06))], wx_, .4, .4, 'main'), .025, 1), lathe([(.17, -.10), (.23, -.07), (.23, .07), (.17, .10)], sw(0, 0, -.84), ax, 14, col='acc'),
        crisp(lathe([(.20, -.15), (.34, -.13), (.38, -.05), (.38, .05), (.34, .13), (.20, .15)], sw(0, 0, -1.18), nx, 16, col='acc'), .02, 1), *[rivet(sw(0, .14 * k, -1.18), nx * k, .13, 'main') for k in (1, -1)]]
    F.add([g.set(on='handL').flip() for g in fit]); dull(.03, [g.set(on='handL').flip() for g in [loft([sw(0, 0, -.90), sw(0, 0, 0), sw(0, 0, .82)], [.155, .175, .16], 10, 8, col='steel')] + rope([sw(0, 0, -.76), sw(0, 0, 0), sw(0, 0, .74)], .27, 6, 'steel', 'handL', 1, 60, up=nx)])
    tip = sw(0, 0, z0 + LB); mid = held(A(.80, 0, -.2) * 1.56)[0]; print(f'sword: tip {np.linalg.norm(tip - F.ha):.2f} from the wrist joint, {np.linalg.norm(tip - mid):.2f} from the middle of the fist, {(tip - F.ha) @ F.dF:.2f} of it along the forearm')
    return F
