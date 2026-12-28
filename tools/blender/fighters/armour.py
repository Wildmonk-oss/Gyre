"""Pieces of plate shared by the two armoured bosses. All are made for the left side; use pair()."""
from kit import *

def tube(fr, z0, z1, r, on, col='steel', rim='acc', thick=.09, bead=.05, sq=1.0, n=26, tilt=0):
    """A plate closed round a limb: r(v) its radius from z0 to z1, fr the limb's frame. tilt slants the ends, longer toward the elbow side."""
    return shell(lambda u, v: fr([(math.cos(u * 2 * math.pi) * r(v) * sq, math.sin(u * 2 * math.pi) * r(v), z0 + (z1 - z0) * v + tilt * math.cos(u * 2 * math.pi) * (v - .5))])[0], n, 6, thick, bead, rim, col, on, closed=True)
def lame(c, R, r, a0, a1, on, span=250, turn=0, col='main', rim='acc', thick=.10, bead=.05, flare=0, point=0):
    """One plate of a shoulder: a band of a dome about c. R turns it (its z is the way out of the shoulder), r = (front-back, up, out) radii, a0..a1 degrees down from the crown."""
    def f(u, v):
        b = math.radians((u - .5) * span + turn); a = math.radians(a0 + (a1 - a0) * v + point * v * max(0, math.cos(b)) ** 2); k = 1 + flare * v ** 3; return np.asarray(c, float) + R @ A(math.sin(a) * math.sin(b) * r[0] * k, math.sin(a) * math.cos(b) * r[1] * k, math.cos(a) * r[2])
    if span > 355: span = 360; return shell(f, 32, 9, thick, bead, rim, col, on, closed=True)                    # a whole cap has no seam
    return shell(f, 26, 7, thick, bead, rim, col, on)
def cloth(top, bottom, w0, w1, on, col='main', waves=2.5, deep=.14, torn=.5, thick=.07, n=34, bend=.35, seed=1):
    """A hanging panel from `top` to `bottom` (points at its middle), folded across, with a ragged hem."""
    rnd = np.random.default_rng(seed); cut = np.interp(np.linspace(0, 1, 200), np.linspace(0, 1, 9), rnd.random(9)); T, B = np.asarray(top, float), np.asarray(bottom, float)
    def f(u, v): t = v * (1 - torn * .30 * cut[min(199, int(u * 199))]); y = (u - .5) * (w0 + (w1 - w0) * t); p = T + (B - T) * t; return p + A(-bend * math.sin(t * math.pi) * .8 - abs(u - .5) ** 2 * -1.6 * (1 - t * .5) + deep * (.25 + t) * math.cos(u * waves * 2 * math.pi), y, 0)
    return shell(f, n, 16, thick, 0, col=col, on=on)
