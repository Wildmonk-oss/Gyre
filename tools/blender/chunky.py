"""Chunky pieces: the same fighters in fewer, fatter, cleaner parts. Shared by the fighters/*_ow.py trials; kit.py and hands.py are left as they are.

    from chunky import *        (after `from kit import *`)
    plate(fn, ...)              a thick bent plate with a wide soft bevel all round, in place of kit.shell
    band(p, d, r, on)           a fat gold band round a limb, flat on its face
    tuft(C, up, w, th, on)      one big sculpted clump of hair along the points C
    mat(skin_tree, P, w, ...)   a dark pelt lying on the skin under the tufts, so no hide shows between them
    gauntlet_ow(F, k, cuff)     a clenched iron fist of a few big blocks, for the left hand; pair() it
"""
from kit import *

def plate(fn, nu=14, nv=8, thick=.22, bevel=.14, rim=0, rimcol='acc', col='dark', on='body', closed=False, depth=.7):
    """A thick bent plate: fn(u, v) -> point, u and v from 0 to 1, like kit.shell. Its outer face rolls down to the edge over `bevel` (in body units), by `depth` of
    its thickness, so every edge catches a broad highlight. closed: it runs right round in u. rim > 0 adds a rolled bead of that radius on the edge. Returns a list of pieces."""
    run = lambda P: float(np.linalg.norm(np.diff(np.array(P), axis=0), axis=1).sum()); t9 = np.linspace(0, 1, 9); bu, bv = (min(.22, bevel / max(1e-6, run([fn(t, .5) for t in t9]))), min(.22, bevel / max(1e-6, run([fn(.5, t) for t in t9]))))
    ax = lambda n, b: np.concatenate([[0, .12 * b, .4 * b], np.linspace(b, 1 - b, n), [1 - .4 * b, 1 - .12 * b, 1]]); U = np.linspace(0, 1, nu + 1)[:-1] if closed else ax(nu, bu); V = ax(nv, bv); nu, nv = len(U), len(V)
    G = np.array([[fn(u, v) for v in V] for u in U]); du = (np.roll(G, -1, 0) - np.roll(G, 1, 0)) if closed else np.gradient(G, axis=0); N = np.cross(du, np.gradient(G, axis=1)); L = np.linalg.norm(N, axis=2); bad = L < 1e-6; N[bad] = 0; N /= np.maximum(L, 1e-6)[..., None]
    if bad.any(): N[bad] = unit(N[~bad].mean(0))
    if (N * (G - G.mean((0, 1)))).sum() < 0: N = -N
    near = lambda X, b: np.clip(np.minimum(X, 1 - X) / b, 0, 1); D = np.minimum.outer(np.ones(nu) if closed else near(U, bu), near(V, bv)); h = np.sqrt(1 - (1 - D) ** 2)
    O, I = G + N * (thick * (.5 - depth * (1 - h)))[..., None], G - N * (thick * .5); Vx = np.vstack([O.reshape(-1, 3), I.reshape(-1, 3)]); k = nu * nv; ix = lambda i, j, s=0: s * k + (i % nu) * nv + j; f = []
    for i in range(nu if closed else nu - 1):
        for j in range(nv - 1): f += [(ix(i, j), ix(i + 1, j), ix(i + 1, j + 1), ix(i, j + 1)), (ix(i, j, 1), ix(i, j + 1, 1), ix(i + 1, j + 1, 1), ix(i + 1, j, 1))]
        f += [(ix(i, 0, 1), ix(i + 1, 0, 1), ix(i + 1, 0), ix(i, 0)), (ix(i, nv - 1), ix(i + 1, nv - 1), ix(i + 1, nv - 1, 1), ix(i, nv - 1, 1))]
    if not closed:
        for j in range(nv - 1): f += [(ix(0, j), ix(0, j + 1), ix(0, j + 1, 1), ix(0, j, 1)), (ix(nu - 1, j, 1), ix(nu - 1, j + 1, 1), ix(nu - 1, j + 1), ix(nu - 1, j))]
    out = [Geo(Vx, f, None, col, on)]
    if rim:
        M = (O + I) / 2 + N * rim * .3
        for q in ([M[:, 0], M[:, -1]] if closed else [np.vstack([M[:, 0], M[-1, 1:], M[::-1, -1][1:], M[0, ::-1][1:-1]])]):
            if np.linalg.norm(q - q.mean(0), axis=1).max() > .08: out.append(ring(q, rim, rimcol, on, 10))
    return out
def band(p, d, r, on='body', h=.14, t=.11, col='acc', n=24):
    """A fat band round a limb at p, about the direction d: r its inner radius, h half its height, t how far it stands out. Flat on its face and soft at its edges."""
    return lathe([(r - .10, -h), (r + t * .55, -h * .94), (r + t, -h * .5), (r + t, h * .5), (r + t * .55, h * .94), (r - .10, h)], p, d, n, col=col, on=on)
def tuft(C, up, w, th, on='body', col='dark', shape=(.6, 1, .85, .5, .04)):
    """One big sculpted clump of hair along the points C: w wide, th thick, fat at the root and drawn to a point. `up` is the way its flat side faces."""
    m = len(C); s = np.interp(np.linspace(0, 1, m), np.linspace(0, 1, len(shape)), shape); return loft(C, [(th * (.3 + .7 * x), w * x) for x in s], 10, m, up, 'lens', cap=0, col=col, on=on).tress(10)
def mat(T, P, w, off=.07, th=.10, n=30, nv=11, col='dark', on='body'):
    """A pelt on the skin along the line P, w wide (one number, or one per point of P), `off` above it: what stands under a mane of tufts. T: a BVHTree of the skin."""
    C = spline(P, n); Wd = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, np.size(w)), np.atleast_1d(w)); near = lambda p: (lambda h: (np.array(h[0]), np.array(h[1])))(T.find_nearest(Vector(p))); R = [near(p) for p in C]; Nn = np.array([m for _, m in R]); C = np.array([q for q, _ in R]); Tn = np.gradient(C, axis=0); B = np.cross(Tn, Nn); B /= np.linalg.norm(B, axis=1)[:, None] + 1e-9
    def f(u, v): i = u * (n - 1); a = min(int(i), n - 2); k = i - a; q = C[a] * (1 - k) + C[a + 1] * k + (B[a] * (1 - k) + B[a + 1] * k) * (v - .5) * (Wd[a] * (1 - k) + Wd[a + 1] * k); p, m = near(q); return p + m * off * (1 - (2 * v - 1) ** 4 * .8)
    g = shell(f, n, nv, th, col=col, on=on); g[0].tress(nv); return g
def gauntlet_ow(F, k=2.0, cuff=(1.0, .9), reach=-.62, on='handL', fr=None, plate='dark', knuckle='acc'):
    """A clenched fist in plate, in few and fat pieces: one plate over the back of the hand, a cap on each knuckle, every finger a block down the front and a block
    back under it, the thumb two blocks along the side, a pad under the palm, and a round cuff with one broad band. Nothing hinges: it is a fist. k scales the hand;
    cuff: its radius at the back and at the wrist, reach: how far back it goes (both in body units). Left hand; mirror with pair()."""
    f0 = fr or F.hand; h = lambda *P: f0(np.array(P, float) * k)[0] if len(P) == 1 else f0(np.array(P, float) * k); o0 = f0([(0, 0, 0)])[0]; d = lambda v: f0([v])[0] - o0; X, Y, Z = d((1, 0, 0)), d((0, 1, 0)), d((0, 0, 1)); w = .034 * k
    slab = lambda S, side=(0, 1, 0), col=plate, ch=.2, under=.16: crisp(bar([(h(p), a * k, b * k, c * k) for p, a, b, c in S], d(side), ch, under, col, on), w)
    def link(a, b, wd, th, side=(0, 1, 0), t0=.05, t1=.95, tip=False):       # one block from a to b
        a, b = A(*a), A(*b); at = lambda t: a + (b - a) * t
        return slab([(at(t0), wd * .94, th * .90, th * .72), (at(t0 + .16), wd, th * 1.06, th * .80), (at(t1 - .2), wd * .98, th, th * .78), (at(t1), wd * (.78 if tip else .9), th * (.6 if tip else .84), th * (.55 if tip else .66))], side)
    core = [bar([(h(p), a * k, b * k, c * k) for p, a, b, c in S], Y, .3, .3, plate, on) for S in ([((-.30, 0, 0), .30, .24, .24), ((.02, 0, 0), .35, .17, .22), ((.45, 0, .0), .45, .17, .24), ((.88, 0, .02), .49, .16, .22)], [((.45, 0, -.28), .48, .24, .20), ((.78, 0, -.28), .50, .28, .22), ((1.06, 0, -.28), .48, .24, .20)])]; crisp(core, w)      # the fist is solid: what the fingers close on
    iron = [slab([((-.14, 0, .17), .36, .13, .06), ((.20, 0, .215), .47, .19, .06), ((.54, 0, .22), .53, .17, .06), ((.80, 0, .19), .545, .10, .06)], ch=.32),       # back of the hand: one plate
        slab([((-.16, 0, -.30), .34, .10, .12), ((.12, 0, -.36), .44, .12, .14), ((.42, 0, -.40), .47, .10, .13)], ch=.2, under=.3)]                               # the heel of the hand
    for i in range(4):
        y = (i - 1.5) * .272; l = [.95, 1.04, 1.0, .88][i]; x = [-.03, .03, .01, -.06][i]; wd = .128; M, P, D = A(.98 + x, y, .10), A(1.04 + x + .18 * l, y, .10 - .46 * l), A(.50 + x, y, .10 - .60 * l)
        iron += [link(M, P, wd, .185, t0=-.04, t1=1.10), link(P, D, wd * .98, .175, t0=-.16, t1=1.0, tip=True)]
        iron.append(slab([(M + A(-.19, 0, .12), .112, .06, .10), (M + A(-.04, 0, .19), .136, .12, .12), (M + A(.12, 0, .12), .132, .12, .10), (M + A(.21, 0, -.04), .10, .05, .06)], col=knuckle, ch=.4))      # knuckle cap
    B, J, E = A(.02, -.38, -.10), A(.56, -.70, -.26), A(1.16, -.66, -.50); out = lambda a, b, n: np.cross(A(*n), unit(b - a))
    iron += [link(B, J, .20, .15, out(B, J, (-.1, -1, -.25)), .0, 1.05), link(J, E, .17, .15, out(J, E, (0, -1, -.2)), -.08, 1.0, True)]                              # the thumb lies along the side of the first finger
    r0, r1 = cuff; x1 = .02 * k; iron.append(lathe([(r0 - .22, reach), (r0 - .04, reach), (r0, reach + .06), (r1 + .04, x1 - .24), (r1 + .03, x1 - .06), (r1 - .16, x1 + .02)], o0, X, 28, col=plate, on=on)); iron.append(band(o0 + X * (x1 - .18), X, r1 + .06, on, .13, .09, knuckle, 28))
    for g in iron + core: g.iron = g.col == 'dark'
    return core + iron
# ---- hair in locks: long, flat, creased, pointed (appended for the hair pass; nothing above is changed) ----
def shard(C, up, w, th, on='body', col='dark', ridge=0., grooves=1, m=None, shape=(.55, .95, 1, .94, .78, .48, .0), belly=.3, twist=0.):
    """One lock of hair along the points C: w is half its width, th the height of its ridge; `up` is the way its flat side faces. It is flat-faced: a hard crease down
    its length (set `ridge` -1..1 to push it off centre), with grooves > 0 a smaller ridge and a cut on each side of it (strands), and a sharp tip. Lay it with lay(F, ...):
    its faces keep their own direction, so every plane catches the light on its own. twist: degrees it turns from root to tip."""
    C = np.asarray(C, float); m = m or max(5, len(C)); C = spline(C, m) if len(C) != m else C; t = np.linspace(0, 1, m); s = np.maximum(np.interp(t, np.linspace(0, 1, len(shape)), shape), .02); hgt = np.minimum(1, s * 1.25) * np.interp(t, [0, .12, 1], [.7, 1, .55])
    prof = {0: [(-1, 0), (ridge, 1), (1, 0), (ridge * .5, -belly)], 1: [(-1, 0), (-.58 + ridge * .3, .62), (-.36 + ridge * .5, .40), (ridge, 1), (.40 + ridge * .5, .40), (.60 + ridge * .3, .62), (1, 0), (ridge * .5, -belly)],
        2: [(-1, 0), (-.72, .46), (-.58, .30), (-.34 + ridge * .5, .74), (-.20 + ridge * .6, .52), (ridge, 1), (.22 + ridge * .6, .52), (.36 + ridge * .5, .74), (.60, .30), (.74, .46), (1, 0), (ridge * .5, -belly)]}[grooves]
    T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12; N = np.asarray(up, float); R = []
    for i in range(m):
        N = N - T[i] * N.dot(T[i]); N = unit(N if np.linalg.norm(N) > 1e-3 else np.cross(T[i], [0, 1, 0])); B = np.cross(T[i], N); a = math.radians(twist) * t[i]; n1, b1 = N * math.cos(a) + B * math.sin(a), B * math.cos(a) - N * math.sin(a); R.append([C[i] + b1 * x * w * s[i] + n1 * h * th * hgt[i] for x, h in prof])
    R = np.array(R); P = len(prof); V, Nn, U, K, f, tr = [], [], [], [], [], []; out = 0
    for j in range(P):
        a, b = R[:, j], R[:, (j + 1) % P]; fn = np.cross(np.gradient(a + b, axis=0), b - a); fn /= np.linalg.norm(fn, axis=1)[:, None] + 1e-12; out += (fn * ((a + b) / 2 - R.mean(1))).sum() * (1 if j in (0, P - 1, P - 2, P - 3) else 0)
        V += [a, b]; Nn += [fn, fn]; U += [t, t]; K += [np.full(m, (prof[j][0] + 1) / 2), np.full(m, (prof[(j + 1) % P][0] + 1) / 2)]
    flip = out < 0
    for j in range(P):
        o = j * 2 * m
        for i in range(m - 1): q = (o + i, o + m + i, o + m + i + 1, o + i + 1); q = q if flip else q[::-1]; f.append(q); tr += [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
    g = Geo(np.vstack(V), f, np.concatenate(U), col, on); g.hair = True; g.k = np.concatenate(K); g.fn = np.vstack(Nn) * (-1 if flip else 1); g.ft = np.array(tr); return g
def flow(p, N, d, L, lift=.5, droop=.1, m=6, sink=.12):
    """The middle line of a lock rooted at p on a skin whose normal there is N: it leaves along d lifted by `lift` of N, and ends along d with `droop` of N (less than 0: it falls back to the skin). L long."""
    N, d = unit(N), unit(d); C = [np.asarray(p, float) - N * sink]; [C.append(C[-1] + unit(d + N * (lift + (droop - lift) * j / (m - 2))) * L / (m - 1)) for j in range(m - 1)]; return np.array(C)
def lay(F, *gs, mirror=False):
    """Add shard()s (lists of them too) to the fighter F so that each face keeps its own flat direction. mirror: add its image on the right as well. Returns what was added to F.out."""
    n0 = len(F.out)
    for g in [q for x in gs for q in (x if isinstance(x, list) else [x])]:
        for s in ((1, -1) if mirror else (1,)):
            h = g if s > 0 else g.flip(); F.add(h); o = F.out[-1]
            if hasattr(g, 'fn') and len(o['v']) == len(g.v): o['n'] = g.fn * A(1, s, 1); o['t'] = g.ft if s > 0 else g.ft[:, ::-1]; o['v'] = h.v.copy()
    return F.out[n0:]
# ---- the second level of detail: cut lines, ridges and studs on big clean forms ----
def rib_ow(P, N, w=.06, h=.05, col='dark', on='body', ends=.2, sink=.03, hard=.012):
    """A crisp raised line along the points P on a surface whose normals there are N (one, or one per point): a ridge of triangular section, w half as wide and h high,
    run out to nothing over `ends` of its length at either end. A seam, the shaft of a feather, the vein of a leaf, a line cut in plate (in a darker colour)."""
    P = np.asarray(P, float); m = len(P); N = np.broadcast_to(np.asarray(N, float), P.shape); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12; t = np.linspace(0, 1, m)
    s = np.clip(np.minimum(t, 1 - t) / max(ends, 1e-6), .06, 1) if ends else np.ones(m); V = []
    for p, n, d, k in zip(P, N, T, s): n = unit(n - d * n.dot(d)); b = np.cross(d, n); V += [p + n * h * k, p + b * w * k, p - n * sink, p - b * w * k]
    g = Geo(V, [(i * 4 + j, i * 4 + (j + 1) % 4, (i + 1) * 4 + (j + 1) % 4, (i + 1) * 4 + j) for i in range(m - 1) for j in range(4)] + [(3, 2, 1, 0), tuple((m - 1) * 4 + j for j in range(4))], None, col, on); return crisp(g, hard, 1) if hard else g
def stud_ow(p, d, r=.08, col='acc', on='body', n=8, hard=None):
    """A rivet with a washer under it: a flat collar and a faceted dome, standing along d at p. hard=0: not planed, a third of the triangles."""
    g = lathe([(r * 1.3, -r * .7), (r * 1.3, r * .10), (r * .86, r * .22), (r * .82, r * .55), (r * .48, r * .92), (.012, r * 1.0)], p, d, n, col=col, on=on); return g if hard == 0 else crisp(g, hard or r * .12, 1)
def face_ow(fn, lift=0., e=.004, wrap=False):
    """The face of a bent sheet fn(u, v) (as given to plate or shell): at(u, v) -> (the point, `lift` off the sheet, and the way it faces there, away from the sheet's middle)."""
    G = np.array([[fn(u, v) for v in np.linspace(.04, .96, 6)] for u in np.linspace(.04, .96, 6)], float); c = G.mean((0, 1)); cl = (lambda x: x) if wrap else (lambda x: min(1., max(0., x)))
    raw = lambda u, v: np.cross(np.asarray(fn(cl(u + e), v), float) - fn(cl(u - e), v), np.asarray(fn(u, min(1., v + e)), float) - fn(u, max(0., v - e)))
    sgn = 1 if sum(unit(raw(u, v)).dot(np.asarray(fn(u, v), float) - c) for u in np.linspace(.1, .9, 5) for v in np.linspace(.1, .9, 5)) >= 0 else -1
    def at(u, v): n = unit(raw(u, v)) * sgn; return np.asarray(fn(u, v), float) + n * lift, n
    return at
def line_ow(fn, uv, lift=0., w=.05, h=.04, col='dark', on='body', n=None, wrap=False, **k):
    """A rib_ow drawn on the face of the sheet fn through the (u, v) points uv (splined to n points). lift: how far the face stands off the sheet (half a plate's thickness)."""
    at = face_ow(fn, lift, wrap=wrap); Q = spline(np.asarray(uv, float), n) if n else np.asarray(uv, float); R = [at(u, v) for u, v in Q]; return rib_ow([p for p, _ in R], [m for _, m in R], w, h, col, on, **k)
def studs_ow(fn, uv, lift=0., r=.08, col='acc', on='body', n=8, wrap=False, hard=None):
    """stud_ow()s set in the face of the sheet fn at the (u, v) points uv."""
    at = face_ow(fn, lift, wrap=wrap); return [stud_ow(p - m * r * .2, m, r, col, on, n, hard) for p, m in (at(u, v) for u, v in uv)]
# ---- blades: feathers, fur, fire and cloud cut in flat planes (appended for the hair pass on raptor, moth, wyrm, salamander; nothing above is changed) ----
QUILL = ((-1, 0, .62), (-.84, .52, .5), (-.10, .60, .52), (0, 1, .30), (.10, .60, .52), (.84, .52, .5), (1, 0, .62))       # a feather: bevelled edge, flat vane, raised shaft
LOCK = ((-1, 0, .60), (-.22, 1, .36), (1, 0, .60))                                                                       # a lock of fur: two planes and a ridge off centre
LOCK3 = ((-1, 0, .62), (-.46, .80, .42), (.02, .52, .60), (.40, 1, .36), (1, 0, .62))                                      # a broader one: two ridges with a cut between
def blade(P, w, up, th=.3, prof=LOCK, under=.35, m=7, taper=(.6, 1, .85, .5, .03), hpow=1., cuts=(), sides=(1, 1), twist=0., cap=False):
    """A flat-planed blade along the points P: a lock of fur, a feather, a tongue of fire. w: half its width; `up`: the way its face looks; th: how high its ridge
    stands, as a share of w. prof: its face from one edge to the other as (across -1..1, height 0..1, edge note: under .5 a bright worn edge, over .5 a dark cut);
    every point of prof is a hard crease, so each plane between two of them catches the light on its own. under: how deep the back is (0: flat).
    taper: its width along its length (numbers evenly spaced, or a function of 0..1). hpow: 1 = it thins as it narrows, less = it keeps its thickness (feathers).
    cuts: (where 0..1, side -1|1, depth 0..1, length) splits in the edge, as between the barbs of a feather. sides: width of the left and right half.
    Returns a dict: v, n (its own flat directions), t (triangles), q (0 root to 1 tip), s (across, -1..1), k (the edge note). blade_out() lays it on a fighter."""
    P = np.asarray(P, float); Q = np.linspace(0, 1, m)
    for q0, sd, dp, ln in cuts: Q = np.concatenate([Q[np.abs(Q - q0) > .02], [q0 - .008, q0, min(.99, q0 + ln)]])
    Q = np.unique(np.clip(Q, 0, 1)); n = len(Q); D = spline(P, 160); C = np.array([np.interp(Q * 159, np.arange(160), D[:, i]) for i in range(3)]).T
    T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12; W = w * np.maximum(.012, taper(Q) if callable(taper) else np.interp(Q, np.linspace(0, 1, len(taper)), taper)); H = th * w * (W / w) ** hpow; M = np.ones((2, n))
    for q0, sd, dp, ln in cuts: M[0 if sd < 0 else 1] *= 1 - dp * (Q >= q0 - 1e-6) * np.clip(1 - (Q - q0) / ln, 0, 1)
    M *= np.asarray(sides, float)[:, None]; N = np.asarray(up, float); loop = [tuple(p) for p in prof] + ([(0, -under, .5)] if under else []); R = []
    for i in range(n):
        N = N - T[i] * N.dot(T[i]); N = unit(N if np.linalg.norm(N) > 1e-3 else np.cross(T[i], [0, 1, 0])); B = np.cross(T[i], N); a = math.radians(twist) * Q[i]; n1, b1 = N * math.cos(a) + B * math.sin(a), B * math.cos(a) - N * math.sin(a)
        R.append([C[i] + b1 * s * W[i] * M[0 if s < 0 else 1, i] + n1 * z * H[i] for s, z, _ in loop])
    R = np.array(R); L = len(loop); V, Nn, q_, s_, k_, tr = [], [], [], [], [], []; mid = R.mean(1)
    for j in range(L):
        a, b = R[:, j], R[:, (j + 1) % L]; fn = np.cross(b - a, np.gradient((a + b) / 2, axis=0)); fn /= np.linalg.norm(fn, axis=1)[:, None] + 1e-12; o = len(V) * n
        V += [a, b]; Nn += [fn, fn]; q_ += [Q, Q]; s_ += [np.full(n, loop[j][0]), np.full(n, loop[(j + 1) % L][0])]; k_ += [np.full(n, loop[j][2]), np.full(n, loop[(j + 1) % L][2])]
        for i in range(n - 1): tr += [(o + i, o + n + i, o + i + 1), (o + n + i, o + n + i + 1, o + i + 1)]
    V, Nn, tr = np.vstack(V), np.vstack(Nn), np.array(tr)
    if cap:                                                                 # close the root, for one that stands free
        o = len(V); V = np.vstack([V, R[0]]); Nn = np.vstack([Nn, np.repeat(-T[:1], L, 0)]); q_.append(np.zeros(L)); s_.append(np.array([p[0] for p in loop])); k_.append(np.full(L, .5)); tr = np.vstack([tr, [(o, o + j + 1, o + j) for j in range(1, L - 1)]])
    return dict(v=V, n=Nn, t=tr, q=np.concatenate(q_), s=np.concatenate(s_), k=np.concatenate(k_))
def blade_out(F, b, col, on, u=0., z=0., k=None, mirror=None):
    """Lay a blade() on the fighter F. col: one of the five colours, or a row of five strengths for every point. on: a joint or region, or the weights themselves.
    u, z, k: the notes the shader reads (k: the blade's own edge note unless given). mirror: also its image on the right; for weights, pass the joints' mirror order."""
    n = len(b['v']); C = np.asarray(col, float) if not isinstance(col, str) else np.tile(np.eye(5)[COL.index(col)], (n, 1)); full = lambda x: np.full(n, float(x)) if np.isscalar(x) else np.asarray(x, float)
    w = F.bind(b['v'], on, True) if isinstance(on, str) else on; o = [dict(v=b['v'], n=b['n'], t=b['t'], c=C, u=full(u), k=full(b['k'] if k is None else k), z=full(z), w=w, soft=False, m=F.kinds(), fl=F.flow_(b['q'], np.asarray(b['s'], float) * .5 + .5))]
    if mirror is not None and mirror is not False: v = b['v'] * A(1, -1, 1); o.append(dict(o[0], v=v, n=b['n'] * A(1, -1, 1), t=b['t'][:, ::-1], w=F.bind(v, SWAP(on), True) if isinstance(on, str) else on[:, mirror]))
    F.out += o; return o
# ---- relief: the detail is in the plate, not on it (appended for the finishing pass; nothing above is changed) ----
def relief_ow(fn, border=.12, rise=.03, field=0., ridge=0., rw=.07, rv=(.08, .92), cuts=(), cd=.02, cw=.035, sides=(1, 1, 1, 1), e=.004):
    """A sheet fn(u, v) with its design worked into it, to give to plate() or shell() in place of fn: a raised border `rise` high over `border` of its width along the
    edges (sides: u=0, u=1, v=0, v=1; 0 leaves that edge plain), the field inside sunk by `field`, a ridge `ridge` high down the middle (u=.5, between rv, rw wide), and
    panel cuts `cd` deep across it at the v's in cuts (a pair (v, bow) bends the cut forward in the middle)."""
    G = np.array([[fn(u, v) for v in np.linspace(.04, .96, 5)] for u in np.linspace(.04, .96, 5)], float); c = G.mean((0, 1)); cl = lambda x: min(1., max(0., x))
    raw = lambda u, v: np.cross(np.asarray(fn(cl(u + e), v), float) - fn(cl(u - e), v), np.asarray(fn(u, cl(v + e)), float) - fn(u, cl(v - e)))
    sgn = 1 if sum(unit(raw(u, v)).dot(np.asarray(fn(u, v), float) - c) for u in (.2, .5, .8) for v in (.2, .5, .8)) >= 0 else -1; sm = lambda x: (lambda t: t * t * (3 - 2 * t))(min(1., max(0., x)))
    def f(u, v):
        d = min([x for x, s in ((u, sides[0]), (1 - u, sides[1]), (v, sides[2]), (1 - v, sides[3])) if s] or [1.]); h = rise * (1 - sm((d - border) / (border * .45))) - field * sm((d - border) / (border * .45))
        if ridge: h += ridge * math.exp(-((u - .5) / rw) ** 2) * sm((v - rv[0]) / .08) * sm((rv[1] - v) / .08)
        for q in cuts: v0, bow = q if isinstance(q, tuple) else (q, 0.); h -= cd * math.exp(-((v - v0 - bow * (1 - (2 * u - 1) ** 2)) / cw) ** 2) * sm((d - border * .6) / (border * .4))
        n = raw(u, v); L = np.linalg.norm(n); return np.asarray(fn(u, v), float) + (n / L * sgn * h if L > 1e-9 else 0)
    return f
# ---- carved plates: the detail is in the piece (appended for the finishing pass on beetle, hellbender, salamander; nothing above is changed) ----
def cuts_ow(n, at=(), w=.012):
    """Grid lines from 0 to 1 for carved_ow: n even ones, and a close pair either side of every value in `at`, so that a step in height or colour there comes out sharp."""
    x = np.unique(np.round(np.concatenate([np.linspace(0, 1, n)] + [[a - w, a + w] for a in at]), 5)); x = x[(x >= 0) & (x <= 1)]; return x[np.r_[True, np.diff(x) > w * .7]]
def carved_ow(fn, U, V, thick=.2, h=None, col=None, base='main', under=None, on='body', closed=False, roll=.5, flip=False):
    """A plate with its detail in it and not on it: the sheet fn(u, v) (as for plate), `thick` through, its outer face raised by h(u, v, p) in body units (a border, a ridge,
    a flute, a boss; p is the point of the sheet there) and coloured face by face by col(u, v, p) -> a colour name. U, V: the grid lines (see cuts_ow). closed: u runs right
    round (U then stops short of 1). At its open edges the outer face rolls down by `roll` of the thickness. under: the colour of the inside. Returns one piece to a colour."""
    U, V = np.asarray(U, float), np.asarray(V, float); U = U[U < 1 - 1e-6] if closed else U; nu, nv = len(U), len(V); G = np.array([[fn(u, v) for v in V] for u in U], float)
    du = (np.roll(G, -1, 0) - np.roll(G, 1, 0)) if closed else np.gradient(G, axis=0); N = np.cross(du, np.gradient(G, axis=1)); L = np.linalg.norm(N, axis=2); bad = L < 1e-7; N[bad] = 0; N /= np.maximum(L, 1e-7)[..., None]
    if bad.any(): N[bad] = unit(N[~bad].mean(0))
    if ((N * (G - G.mean((0, 1)))).sum() < 0) != flip: N = -N
    H = np.array([[h(u, v, G[i, j]) if h else 0. for j, v in enumerate(V)] for i, u in enumerate(U)], float); E = np.zeros((nu, nv)); E[:, 0] = E[:, -1] = 1
    if not closed: E[0] = E[-1] = 1
    pole = [j for j in (0, nv - 1) if np.ptp(G[:, j], 0).max() < 1e-5]
    for j in pole: E[:, j] = 0; H[:, j] = H[:, j].mean()
    O, I = G + N * (thick * .5 + H * (1 - E) - thick * roll * E)[..., None], G - N * (thick * .5); W = nu if closed else nu - 1; mid = lambda X, i: (X[i] + (X[i + 1] if i + 1 < len(X) else 1.)) / 2
    Vx = np.vstack([O.reshape(-1, 3), I.reshape(-1, 3)]); k = nu * nv; ix = lambda i, j, s=0: s * k + (i % nu) * nv + j; F = {}; un = under or base
    for i in range(W):
        for j in range(nv - 1):
            c = col(mid(U, i), (V[j] + V[j + 1]) / 2, (G[i, j] + G[(i + 1) % nu, j + 1]) / 2) if col else base
            F.setdefault(c or base, []).append((ix(i, j), ix(i + 1, j), ix(i + 1, j + 1), ix(i, j + 1))); F.setdefault(un, []).append((ix(i, j, 1), ix(i, j + 1, 1), ix(i + 1, j + 1, 1), ix(i + 1, j, 1)))
        F.setdefault(un, []).extend([(ix(i, 0, 1), ix(i + 1, 0, 1), ix(i + 1, 0), ix(i, 0)), (ix(i, nv - 1), ix(i + 1, nv - 1), ix(i + 1, nv - 1, 1), ix(i, nv - 1, 1))])
    if not closed:
        for j in range(nv - 1): F.setdefault(un, []).extend([(ix(0, j), ix(0, j + 1), ix(0, j + 1, 1), ix(0, j, 1)), (ix(nu - 1, j, 1), ix(nu - 1, j + 1, 1), ix(nu - 1, j + 1), ix(nu - 1, j))])
    out = []
    for c, f in F.items(): used = np.unique(np.array(f).ravel()); m = {int(a): b for b, a in enumerate(used)}; out.append(Geo(Vx[used], [tuple(m[a] for a in q) for q in f], None, c, on))
    return out
def sleeve_ow(fr, P, R, x, tuck=.12, r_in=.6):
    """The sheet of a shell right round a limb, for carved_ow(closed=True): fr puts the limb's own points P (splined) into the body, R are (a, b) half-widths there, a along
    x (a direction in the body: u = 0 faces that way). Over `tuck` of its length at each end it turns in to r_in of its width, as an egg does."""
    C = spline([fr([p])[0] for p in P], 24); R = np.array([(r, r) if np.isscalar(r) else r for r in R], float); t = np.linspace(0, 1, 24); tr = np.linspace(0, 1, len(R)); T = np.gradient(C, axis=0)
    def fn(u, v):
        c = np.array([np.interp(v, t, C[:, i]) for i in range(3)]); d = unit(np.array([np.interp(v, t, T[:, i]) for i in range(3)])); X = unit(np.asarray(x, float) - d * np.dot(x, d)); Y = np.cross(d, X); e = min(v, 1 - v) / tuck
        k = r_in + (1 - r_in) * (math.sqrt(1 - (1 - e) ** 2) if e < 1 else 1); a = 2 * math.pi * u; return c + (X * math.cos(a) * np.interp(v, tr, R[:, 0]) + Y * math.sin(a) * np.interp(v, tr, R[:, 1])) * k
    return fn

# ---- worked plates: a designed plate in one piece, with its own normals and line work (appended for the finishing pass on knight and king; nothing above is changed) ----
def worked_ow(fn, nu=12, nv=8, thick=.2, border=.12, rise=.05, sides=('main', 'main', 'main', 'main'), col='main', on='body', groove=.02, field=0., ridges=(), extra=None, paint=None,
        closed=False, inner=True, roll=.5, ucuts=(), vcuts=(), under=None, out=None, gw=.035, iron=False):
    """The sheet fn(u, v) made into a finished plate: along each edge named in sides (u=0, u=1, v=0, v=1: a colour, or None to leave it plain) a border `border` wide (body units)
    stands `rise` proud in that colour, a groove `groove` deep is cut just inside it, and the field within lies `field` lower. ridges: (u0, v0, u1, v1, half-width, height[, colour])
    creases raised across the field (height < 0: cut in). extra(u, v, p) -> more height; paint(u, v, p) -> a colour for that face, or None. closed: u runs right round.
    inner=False leaves out the inside face (for plates that lie on the body). out: a direction the face looks in, for flat sheets. Lay the result with lay(F, ...): it carries its own
    normals, and notes for the shader that darken the cuts and brighten the crests."""
    sides = ((None, None) + tuple(sides[2:])) if closed else tuple(sides); S = np.array([[fn(u, v) for v in np.linspace(0, 1, 9)] for u in np.linspace(0, 1, 9)], float)
    Lu = float(np.linalg.norm(np.diff(S, axis=0), axis=2).sum(0).mean()) * (9 / 8 if closed else 1); Lv = float(np.linalg.norm(np.diff(S, axis=1), axis=2).sum(1).mean()); eb = min(.03, border * .25); SD = ((0, sides[0], Lu), (1, sides[1], Lu), (2, sides[2], Lv), (3, sides[3], Lv))
    def edge(u, v):
        b = (1e9, None)
        for (i, s, l), x in zip(SD, (u, 1 - u, v, 1 - v)):
            if s and x * l < b[0]: b = (x * l, s)
        return b
    lines = [[], []]
    for i, s, l in SD:
        if s: lines[i // 2] += [(x / l if i % 2 == 0 else 1 - x / l) for x in (.3 * border, border - eb / 2, border + eb / 2, border + eb / 2 + gw)]
    for r in ridges:
        if abs(r[0] - r[2]) < 1e-6: lines[0] += [r[0] - r[4] / Lu, r[0], r[0] + r[4] / Lu]
        if abs(r[1] - r[3]) < 1e-6: lines[1] += [r[1] - r[4] / Lv, r[1], r[1] + r[4] / Lv]
    def grid(n, more, shut):
        x = np.unique(np.round(np.concatenate([np.linspace(0, 1, n), [q for q in more if 0 < q < 1]]), 5)); keep = [x[0]]
        for q in x[1:]:
            if q - keep[-1] > 2e-3: keep.append(q)
        x = np.array(keep); return x[x < 1 - 1e-6] if shut else x
    U, V = grid(nu, lines[0] + list(ucuts), closed), grid(nv, lines[1] + list(vcuts), False); nu, nv = len(U), len(V); G = np.array([[fn(u, v) for v in V] for u in U], float)
    du = (np.roll(G, -1, 0) - np.roll(G, 1, 0)) if closed else np.gradient(G, axis=0); N = np.cross(du, np.gradient(G, axis=1)); L = np.linalg.norm(N, axis=2); bad = L < 1e-7; N[bad] = 0; N /= np.maximum(L, 1e-7)[..., None]
    if bad.any(): N[bad] = unit(N[~bad].mean(0))
    if (N.reshape(-1, 3).mean(0) @ np.asarray(out, float) < 0) if out is not None else ((N * (G - G.mean((0, 1)))).sum() < 0): N = -N
    pole = [j for j in (0, nv - 1) if np.ptp(G[:, j], 0).max() < 1e-5]                  # it closes to a point there
    for j in pole: N[:, j] = unit(N[:, 1 if j == 0 else nv - 2].mean(0))
    def seg(u, v, r): a = A((u - r[0]) * Lu, (v - r[1]) * Lv); d = A((r[2] - r[0]) * Lu, (r[3] - r[1]) * Lv); t = min(1., max(0., a @ d / max(1e-9, d @ d))); return float(np.linalg.norm(a - d * t))
    H = np.zeros((nu, nv)); K = np.full((nu, nv), .5)
    for i, u in enumerate(U):
        for j, v in enumerate(V):
            d, s = edge(u, v); h = float(np.interp(d, [border - eb / 2, border + eb / 2, border + eb / 2 + gw], [rise, -groove, -field])) if s else -field; k = .5
            if s and groove and abs(d - border - eb / 2) < eb * .4: k = .74
            elif s and d < border + eb * .4: k = .40
            inl = min(1., max(0., (d - border - eb / 2) / max(gw, 1e-6))) if s else 1.
            for r in ridges:
                t = max(0., 1 - seg(u, v, r) / r[4]) * inl
                if t > 0: h += r[5] * t; k = k - .08 * t if r[5] > 0 else k + .30 * t
            if extra: h += extra(u, v, G[i, j])
            H[i, j] = h; K[i, j] = k
    E = np.zeros((nu, nv)); E[:, 0] = E[:, -1] = 1
    if not closed: E[0] = E[-1] = 1
    for j in pole: E[:, j] = 0; H[:, j] = H[:, j].mean()
    O, I = G + N * (thick * .5 + H * (1 - E) - thick * roll * E)[..., None], G - N * (thick * .5); Vx = np.vstack([O.reshape(-1, 3), I.reshape(-1, 3)]); Kx = np.concatenate([K.ravel(), np.full(nu * nv, .62)]); n0 = nu * nv; ix = lambda i, j, s=0: s * n0 + (i % nu) * nv + j
    W = nu if closed else nu - 1; q0 = (O[0, 0], O[1, 0], O[1, 1]); cw = np.cross(q0[1] - q0[0], q0[2] - q0[0]) @ N[0, 0] > 0; quad = lambda a, b, c, d, f=False: [(a, b, c), (a, c, d)] if cw != f else [(a, c, b), (a, d, c)]; T = {}; un = under or col
    mid = lambda X, i: (X[i] + (X[i + 1] if i + 1 < len(X) else 1.)) / 2
    def wall(a, b, c, d, ref): n = np.cross(Vx[b] - Vx[a], Vx[c] - Vx[a]) + np.cross(Vx[c] - Vx[a], Vx[d] - Vx[a]); return [(a, b, c), (a, c, d)] if n @ (Vx[a] + Vx[d] - 2 * Vx[ref]) >= 0 else [(a, c, b), (a, d, c)]      # the edge of the plate faces away from the plate
    for i in range(W):
        for j in range(nv - 1):
            uc, vc = mid(U, i), (V[j] + V[j + 1]) / 2; d, s = edge(uc, vc); c = s if s and d < border + eb * .25 else ((paint(uc, vc, (G[i, j] + G[(i + 1) % nu, j + 1]) / 2) if paint else None) or col)
            T.setdefault(c, []).extend(quad(ix(i, j), ix(i + 1, j), ix(i + 1, j + 1), ix(i, j + 1)))
            if inner: T.setdefault(un, []).extend(quad(ix(i, j, 1), ix(i + 1, j, 1), ix(i + 1, j + 1, 1), ix(i, j + 1, 1), True))
        T.setdefault(un, []).extend(wall(ix(i, 0), ix(i, 0, 1), ix(i + 1, 0, 1), ix(i + 1, 0), ix(i, 1)) + wall(ix(i, nv - 1), ix(i + 1, nv - 1), ix(i + 1, nv - 1, 1), ix(i, nv - 1, 1), ix(i, nv - 2)))
    if not closed:
        for j in range(nv - 1): T.setdefault(un, []).extend(wall(ix(0, j), ix(0, j + 1), ix(0, j + 1, 1), ix(0, j, 1), ix(1, j)) + wall(ix(nu - 1, j), ix(nu - 1, j, 1), ix(nu - 1, j + 1, 1), ix(nu - 1, j + 1), ix(nu - 2, j)))
    allt = np.array([t for f in T.values() for t in f]); fnm = np.cross(Vx[allt[:, 1]] - Vx[allt[:, 0]], Vx[allt[:, 2]] - Vx[allt[:, 0]]); Nx = np.zeros_like(Vx)
    for c in range(3): np.add.at(Nx, allt[:, c], fnm)
    Nx /= np.linalg.norm(Nx, axis=1)[:, None] + 1e-12; res = []
    for c, f in T.items():
        f = np.array(f); used = np.unique(f.ravel()); m = np.zeros(len(Vx), int); m[used] = np.arange(len(used)); t = m[f]; g = Geo(Vx[used], [tuple(q) for q in t.tolist()], None, c, on); g.fn = Nx[used]; g.ft = t; g.k = Kx[used]; g.iron = iron and c == 'dark'; res.append(g)
    return res
def tube_ow(fr, P, R, x=(1, 0, 0), a0=0., a1=2 * math.pi, pw=1.):
    """A sheet round (or part of the way round) a limb, for worked_ow: fr puts the limb's own points P (splined, any number) into the body; R their radii there, (toward x, across) or one number;
    u runs from angle a0 to a1 about the limb starting toward x (a direction in the body), v along it. pw < 1 squares the section off."""
    Cn = spline([fr([p])[0] for p in P], 24); R = np.array([(r, r) if np.isscalar(r) else r for r in R], float); t = np.linspace(0, 1, 24); tr = np.linspace(0, 1, len(R)); Tn = np.gradient(Cn, axis=0); sp = lambda q: math.copysign(abs(q) ** pw, q)
    def fn(u, v):
        c = np.array([np.interp(v, t, Cn[:, i]) for i in range(3)]); d = unit(np.array([np.interp(v, t, Tn[:, i]) for i in range(3)])); X = unit(np.asarray(x, float) - d * np.dot(x, d)); Y = np.cross(d, X); a = a0 + (a1 - a0) * u
        return c + X * sp(math.cos(a)) * np.interp(v, tr, R[:, 0]) + Y * sp(math.sin(a)) * np.interp(v, tr, R[:, 1])
    return fn
