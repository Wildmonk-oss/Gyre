"""Hands. One anatomy for everybody: the wrist narrows, the back of the hand fans out over the knuckles, each finger bends at three joints that are thicker than
the bones between them, the thumb grows from its own mound at the side of the wrist, and a claw comes out from under the end of the finger.
All in the hand's own space (x along the fingers, y negative on the thumb's side, z the back of the hand), left hand; mirror with pair()."""
from kit import *

def _way(yaw, pitch): a, b = math.radians(yaw), math.radians(pitch); return A(math.cos(b) * math.cos(a), math.cos(b) * math.sin(a), math.sin(b))
def _digit(fr, at, yaw, pitch, bones, r, on, pad, claw, col, k):
    """One finger from its knuckle: pitch lists the slope of each bone. Returns soft pieces and its claw."""
    J = [A(*at)]
    for p, l in zip(pitch, bones): J.append(J[-1] + _way(yaw, p) * l)
    P, R = [J[0] - _way(yaw, pitch[0]) * r], [r * 1.05]; n = len(bones)
    for i in range(n): q = 1 - .11 * i; P += [J[i], (J[i] + J[i + 1]) / 2]; R += [r * 1.16 * q, r * .90 * q]
    P.append(J[-1]); R.append(r * (1 - .11 * n) * .92); o = [loft(fr(P), [x * k for x in R], 12, on=on, col=col)]
    if pad: o += [ball(fr([(J[i] + J[i + 1]) / 2 - A(0, 0, r * .42)])[0], r * k * .80 * (1 - .1 * i), None, col, on, 10) for i in range(n)]
    c = []
    if claw:
        d0, L, cr = _way(yaw, pitch[-1]), claw.get('L', .5), claw.get('r', .74) * r; d1, d2 = _way(yaw, pitch[-1] - 26), _way(yaw, pitch[-1] - claw.get('hook', 58)); b = J[-1] - d0 * r * 1.1 + A(0, 0, r * .10)
        c.append(talon(fr([b, J[-1] + d0 * L * .22, J[-1] + d0 * L * .22 + d1 * L * .42, J[-1] + d0 * L * .22 + d1 * L * .42 + d2 * L * .48]), cr * k, claw.get('col', 'steel'), 'hand' + on[-1] if not on[-2].isdigit() else 'hand2' + on[-1], up=fr([(0, 0, 1)])[0] - fr([(0, 0, 0)])[0]))
    return o, c
def talon(P, r, col='steel', on='head', up=(0, 0, 1), n=10, m=12, slim=.72, sharp=1.7):
    """A smooth claw or fang: deeper than it is wide, no rings, darker at the root."""
    t = np.linspace(0, 1, m); g = loft(spline(P, m), [(max(.008, r * (1 - q ** sharp)), max(.008, r * slim * (1 - q ** sharp))) for q in t], n, m, up, cap=.35, col=col, on=on); g.horn = col == 'steel'; g.claw = True; return g
def open_hand(F, k=1.0, n=4, w=.42, L=1.0, r=.125, wrist=(.22, .24), spread=11, pitch=(16, -24, -58), thumb=True, claw=None, pad=False, web=0, thick=.19, on='foreL', col='main', fr=None):
    """An open hand. k scales it all; n fingers over a palm of half-width w; L the longest finger, r how thick; pitch: the slope of each bone of a finger."""
    f0 = fr or F.hand; fr = lambda P: f0(np.atleast_2d(np.asarray(P, float)) * k); up = fr([(0, 0, 1)])[0] - fr([(0, 0, 0)])[0]; c0 = (n - 1) / 2; s = (w - r * .75) / c0
    o = [loft(fr([(-.45, 0, 0), (-.12, 0, 0), (.22, 0, .02), (.56, 0, .04), (.80, 0, .03)]), [(wrist[0] * k, wrist[1] * k), (wrist[0] * .94 * k, wrist[1] * 1.0 * k), (thick * 1.05 * k, w * .80 * k), (thick * k, w * .98 * k), (thick * .72 * k, w * .92 * k)], 18, 26, on=on, up=up, col=col)]; claws = []; tips = []
    for i in range(n):
        e = (i - c0) / c0; l = L * (1 - .15 * abs(e - .1) ** 1.6 - (.08 if i == n - 1 and n > 3 else 0)); at = (.84 - .10 * e * e, e * c0 * s, .10 - .07 * e * e)
        o.append(loft(fr([(.02, at[1] * .45, .07), (.45, at[1] * .85, .13), at]), [r * .62 * k, r * .72 * k, r * .98 * k], 10, on=on, col=col))                                        # the bone on the back of the hand
        a, b = _digit(fr, at, e * spread, pitch, [l * .44, l * .32, l * .24], r, on, pad, claw, col, k); o += a; claws += b; tips.append([at] + [at + _way(e * spread, pitch[0]) * l * .44, at + _way(e * spread, pitch[0]) * l * .44 + _way(e * spread, pitch[1]) * l * .32 * .8])
    if thumb:
        T = dict(yaw=-52, pitch=(-14, -34), at=(.34, -w * .98, -.10), L=.80) | (thumb if isinstance(thumb, dict) else {}); o.append(loft(fr([(-.12, -.04, -.06), (.12, -w * .62, -.10), T['at']]), [wrist[0] * .72 * k, r * 1.55 * k, r * 1.22 * k], 12, on=on, col=col)); a, b = _digit(fr, T['at'], T['yaw'], T['pitch'], [L * T['L'] * .48, L * T['L'] * .36], r * 1.06, on, pad, claw, col, k); o += a; claws += b
    if web:
        for a, b in zip(tips, tips[1:]):
            A1, B1 = spline(a, 9), spline(b, 9); g = lambda u, v: fr([(lambda x: A1[int(x)] * (1 - u) + B1[int(x)] * u - A(0, 0, .03))(round(8 * v * web * (1 - .40 * math.sin(math.pi * u))))])[0]; o += shell(g, 7, 9, r * .9 * k, col=col, on=on)
    return o, claws
def fist(F, k=1.0, on='foreL', col='main', wrist=(.27, .29), fr=None):
    """A clenched hand: four fingers folded twice under a row of knuckles, the thumb locked across them. Returns soft pieces and the marks that part the fingers."""
    f0 = fr or F.hand; h = lambda *P: f0(np.array(P, float) * k); up = h((0, 0, 1))[0] - h((0, 0, 0))[0]; q = lambda *R: [(a * k, b * k) if not np.isscalar(R[0]) else a for a, b in R]
    o = [loft(h((-.5, 0, 0), (-.15, 0, 0), (.25, 0, .03), (.65, 0, .06), (.95, 0, .04)), q(wrist, (wrist[0] * .94, wrist[1] * .98), (.27, .41), (.27, .52), (.20, .52)), 18, 28, on=on, up=up, col=col), loft(h((.35, .02, -.14), (.92, .02, -.20)), q((.26, .44), (.27, .46)), 14, on=on, up=up, col=col), ball(h((.52, -.34, -.16))[0], .22 * k, None, col, on, 14)]
    for i in range(4):
        y = (i - 1.5) * .275; l = [.96, 1.04, .98, .85][i]; x = [-.02, .03, .0, -.07][i]; r = [.150, .158, .150, .138][i] * k
        o += [loft(h((.72 + x, y, .14), (1.02 + x, y, .17), (1.19 + x, y, -.12 * l), (1.17 + x, y, -.41 * l), (.86 + x, y, -.54 * l), (.56, y, -.44 * l)), [r * .95, r * 1.12, r * .98, r * 1.08, r * .95, r * .85], 12, 26, on=on, col=col), ball(h((1.0 + x, y, .23))[0], r * .92, None, col, on, 10), loft(h((.1, y * .5, .16), (.55, y * .9, .22), (.98 + x, y, .23)), [r * .5, r * .55, r * .75], 10, on=on, col=col)]
    o += [loft(h((-.12, -.12, -.08), (.16, -.40, -.16), (.50, -.60, -.34)), [.22 * k, .235 * k, .185 * k], 14, on=on, col=col), loft(h((.34, -.58, -.25), (.58, -.72, -.44), (.86, -.66, -.55), (1.10, -.42, -.64), (1.18, -.10, -.63)), [.18 * k, .175 * k, .145 * k, .160 * k, .115 * k], 12, 22, on=on, col=col)]
    M = [both(crease(h((.78, y, .27), (1.06, y, .32), (1.33, y, .04), (1.35, y, -.30), (1.16, y, -.60), (.86, y, -.70)), .050 * k, .155 * k)) for y in (-.275, 0, .275)]
    M += [both(crease(h((.78, -.57, .00), (1.00, -.57, -.04), (1.02, -.57, -.26), (.86, -.60, -.36)), .052 * k, .17 * k)), both(crease(h((.52, -.74, -.18), (.80, -.70, -.40), (1.08, -.54, -.44), (1.26, -.22, -.47)), .055 * k, .16 * k))]
    return o, M
def gauntlet(F, k=1.0, on='handL', fr=None, plate='dark', knuckle='acc', hinge='steel', cuff=(.80, .66), reach=-.62, spike=0):
    """A clenched hand in plate. Nothing is melted together: each finger is three flat-sided plates on a leather core, turning on a pin at every joint; two lames
    cover the back of the hand and stop where the knuckle caps begin; the thumb is hinged at the side of the palm and locks under the fingers. The cuff is round, so it
    can turn inside the bracer it is tucked into. cuff: its radius at the back and at the wrist, reach: how far back it goes (both in body units)."""
    f0 = fr or F.hand; h = lambda *P: f0(np.array(P, float) * k)[0] if len(P) == 1 else f0(np.array(P, float) * k); o0 = f0([(0, 0, 0)])[0]; d = lambda v: f0([v])[0] - o0; X, Y, Z = d((1, 0, 0)), d((0, 1, 0)), d((0, 0, 1)); w = .017 * k
    slab = lambda S, side=(0, 1, 0), col=plate, ch=.38, under=.25: crisp(bar([(h(p), a * k, b * k, c * k) for p, a, b, c in S], d(side), ch, under, col, on), w)
    pin = lambda p, r, l, side=(0, 1, 0), col=hinge: crisp(lathe([(r * .72 * k, -l * k), (r * k, -l * .82 * k), (r * k, l * .82 * k), (r * .72 * k, l * k)], h(p), d(side), 10, col=col, on=on), w * .7)
    def link(a, b, wd, th, side=(0, 1, 0), t0=.17, t1=.83, tip=False):       # one plate of a finger, waisted, from joint to joint
        a, b = A(*a), A(*b); at = lambda t: a + (b - a) * t
        return slab([(at(t0), wd * .90, th * .86, th * .70), (at(t0 + .14), wd, th * 1.06, th * .80), (at(t1 - .16), wd * .97, th * .98, th * .78), (at(1.22 if tip else t1), wd * (.66 if tip else .88), th * (.42 if tip else .82), th * (.45 if tip else .66))], side)
    iron, soft = [], [bar([(h(p), a * k, b * k, c * k) for p, a, b, c in [((-.30, 0, 0), .30, .24, .24), ((.02, 0, 0), .35, .17, .22), ((.45, 0, .0), .45, .17, .24), ((.88, 0, .02), .49, .16, .22)]], Y, .3, .3, 'dark', on)]
    crisp(soft, w)
    for i in range(4):
        y = (i - 1.5) * .264; l = [.95, 1.04, 1.0, .88][i]; x = [-.03, .03, .01, -.06][i]; wd = [.119, .122, .119, .112][i]; M, P, D, T = A(.98 + x, y, .12), A(1.0 + x + .20 * l, y * 1.01, .12 - .50 * l), A(.79 + x, y * 1.0, .10 - .72 * l), A(.60 + x, y * .98, .10 - .48 * l)
        soft.append(loft(h(M - A(.2, 0, .02), M, (M + P) / 2, P, (P + D) / 2, D, T), [.088 * k] * 7, 8, 22, up=Y, cap=0, col='dark', on=on))
        iron += [link(M, P, wd, .125), link(P, D, wd * .97, .115, t0=.2, t1=.8), link(D, T, wd * .93, .10, t0=.24, t1=.9), pin(P, .118, wd * .9), pin(D, .104, wd * .88)]
        iron.append(slab([(M + A(-.15, 0, .115), .098, .045, .10), (M + A(-.03, 0, .165), .122, .085, .12), (M + A(.10, 0, .10), .118, .085, .10), (M + A(.175, 0, -.03), .080, .035, .06)], col=knuckle, ch=.55))      # knuckle cap
        if spike: iron.append(horn(h(M + A(-.02, 0, .20), M + A(.05, 0, .20 + spike * .5), M + A(.16, 0, .20 + spike)), .075 * k, 7, 6, on=on))
    iron += [slab([((.30, 0, .165), .44, .085, .05), ((.55, 0, .185), .485, .100, .05), ((.80, 0, .175), .505, .075, .05)], ch=.30), slab([((-.10, 0, .17), .34, .10, .05), ((.16, 0, .205), .405, .135, .05), ((.38, 0, .235), .455, .100, .04)], ch=.34)]       # back of the hand, the rear lame over the front one
    iron += [rivet(h((.27, s * .30, .315)), Z, .042 * k, knuckle, on) for s in (-1, 1)]
    B, J, I, E = A(.06, -.34, -.08), A(.52, -.645, -.30), A(1.00, -.67, -.64), A(1.13, -.17, -.70); out = lambda a, b, n: np.cross(A(*n), unit(b - a))
    soft.append(loft(h(B, J, I, E), [.13 * k, .10 * k, .092 * k, .07 * k], 8, 18, col='dark', on=on)); n1, n2, n3 = A(-.1, -1, -.25), A(0, -1, -.25), A(.5, -.1, -.86)
    iron += [link(B, J, .185, .125, out(B, J, n1), .10, .86), link(J, I, .135, .118, out(J, I, n2)), link(I, E, .122, .108, out(I, E, n3), .2, .9, True), pin(J, .125, .13, out(J, I, n2)), pin(I, .112, .118, out(I, E, n3))]
    if cuff:
        r0, r1 = cuff; x1 = .02 * k; iron.append(crisp(lathe([(r0 - .12, reach), (r0, reach), (r1 + .03, x1 - .20), (r1 + .02, x1 - .06), (r1 - .14, x1 + .02)], o0, X, 14, col=plate, on=on), .03)); iron.append(lathe([(r1 - .02, -.05), (r1 + .075, -.045), (r1 + .09, 0), (r1 + .075, .045), (r1 - .02, .05)], o0 + X * (x1 - .13), X, 28, col=knuckle, on=on))
    for g in iron: g.iron = g.col == 'dark'
    return soft + iron
