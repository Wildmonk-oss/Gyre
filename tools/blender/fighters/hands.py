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
    o += [loft(h((-.12, -.12, -.08), (.16, -.40, -.16), (.50, -.60, -.34)), [.22 * k, .235 * k, .185 * k], 14, on=on, col=col), loft(h((.34, -.58, -.25), (.58, -.72, -.44), (.84, -.64, -.67), (1.05, -.38, -.79), (1.14, -.04, -.78)), [.18 * k, .175 * k, .145 * k, .160 * k, .115 * k], 12, 22, on=on, col=col)]
    M = [both(crease(h((.78, y, .27), (1.06, y, .32), (1.33, y, .04), (1.35, y, -.30), (1.16, y, -.60), (.86, y, -.70)), .050 * k, .155 * k)) for y in (-.275, 0, .275)]
    M += [both(crease(h((.78, -.57, .00), (1.00, -.57, -.04), (1.02, -.57, -.26), (.86, -.60, -.36)), .052 * k, .17 * k)), both(crease(h((.52, -.74, -.18), (.80, -.70, -.40), (1.06, -.52, -.55), (1.22, -.20, -.60)), .055 * k, .16 * k))]
    return o, M
