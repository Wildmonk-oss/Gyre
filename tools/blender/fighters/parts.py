"""Fittings: the pieces that hold a fighter's armour together. fr is any frame (F.up, F.fo, F.hand, F.headf, F.tail, or ID for the body's own space)."""
from kit import *

ID = lambda P: np.atleast_2d(np.asarray(P, float))
one = lambda fr, *p: fr([p])[0]
def way(fr): o = one(fr, 0, 0, 0); return lambda *v: one(fr, *v) - o            # a direction out of a frame
def slab(fr, S, side=(0, 1, 0), col='main', on='body', ch=.38, under=.25, w=.022): return crisp(bar([(one(fr, *p), a, b, c) for p, a, b, c in S], way(fr)(*side), ch, under, col, on), w, 1)
def pin(p, d, r, l, on, shaft='dark'):
    """A shaft right through a joint, with a washer and a bolt head at each end."""
    d = unit(d); return [lathe([(r * .8, -l * .8), (r * .8, l * .8)], p, d, 10, col=shaft, on=on), *[g for s in (-1, 1) for g in (lathe([(r * .9, -.05), (r, -.03), (r, .02), (r * .8, .05)], p + d * s * l * .86, d * s, 14, col='acc', on=on), rivet(p + d * s * l, d * s, r * .45, 'steel', on))]]
def sleeve(o, d, prof, on, n=8, col='dark', thick=.10, x=(1, 0, 0), squash=(1, 1)): return crisp(lathe([(prof[0][0] - thick, prof[0][1]), *prof, (prof[-1][0] - thick, prof[-1][1])], o, d, n, squash, col, on, x), .03, 1)
def band(o, d, z, r, on, h=.06, t=.05, n=24, col='acc', squash=(1, 1), x=(1, 0, 0)): return lathe([(r - .09, z - h), (r + t * .5, z - h * .9), (r + t, z), (r + t * .5, z + h * .9), (r - .09, z + h)], o, d, n, squash, col, on, x)
def rope(P, R, twist, col='acc', on='body', strands=3, n=80, closed=False, up=(0, 0, 1)):
    """A laid rope of thickness R along P: strands wound round one another."""
    C = np.asarray(P, float) if closed else spline(P, n); m = len(C); T = (np.roll(C, -1, 0) - np.roll(C, 1, 0)) if closed else np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; B = np.cross(T, up); B /= np.linalg.norm(B, axis=1)[:, None] + 1e-9; N = np.cross(B, T); o = []
    for k in range(strands): a = np.arange(m) / (m if closed else m - 1) * twist * 2 * math.pi + k / strands * 2 * math.pi; Q = C + (N * np.cos(a)[:, None] + B * np.sin(a)[:, None]) * R * .5; o.append(ring(Q, R * .56, col, on, 5) if closed else loft(Q, [R * .56] * m, 6, m, cap=.5, col=col, on=on))
    return o
