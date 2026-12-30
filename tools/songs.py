#!/usr/bin/env python3
"""The four battle songs, played by arithmetic. Every string, drum and breath here is made from scratch: no samples, no borrowed tunes.
   python3 tools/songs.py [name ...]   writes rogue/songs/<name>-a.mp3 (drums and bass) and -b.mp3 (everything on top).
   Both halves are the same length and loop without a seam: the file carries a little of the end in front and a little of the start behind."""
import sys, os, json, subprocess, functools, numpy as np
from scipy.signal import lfilter, butter, sosfilt, resample_poly, iirpeak, tf2sos
SR = 44100; R = np.random.default_rng(7); hz = lambda m: 440 * 2 ** ((np.asarray(m, float) - 69) / 12)
db = lambda d: 10 ** (d / 20)
def bq(kind, f, g=0, q=.8):
    A, w = db(g / 2), 2 * np.pi * f / SR; al, c = np.sin(w) / 2 / q, np.cos(w)
    if kind == 'pk': b, a = [1 + al * A, -2 * c, 1 - al * A], [1 + al / A, -2 * c, 1 - al / A]
    elif kind == 'lp': b, a = [(1 - c) / 2, 1 - c, (1 - c) / 2], [1 + al, -2 * c, 1 - al]
    elif kind == 'hp': b, a = [(1 + c) / 2, -1 - c, (1 + c) / 2], [1 + al, -2 * c, 1 - al]
    else: b, a = [al, 0, -al], [1 + al, -2 * c, 1 - al]
    return np.array([[*b, *a]]) / a[0]
def flt(x, *F, ring=True):
    s = np.vstack(F)
    if ring and len(x) > SR * 5: y = sosfilt(s, np.concatenate([x[-SR:], x])); return y[SR:]
    return sosfilt(s, x)
def clip(x, f): u = resample_poly(np.concatenate([x[-2000:], x, x[:2000]]), 4, 1); return resample_poly(f(u), 1, 4)[2000:2000 + len(x)]
def verb(x, secs, dark=5000, seed=1, pre=.01):
    r = np.random.default_rng(seed); n = int(secs * 3 * SR); t = np.arange(n) / SR; ir = r.standard_normal(n) * 10 ** (-3 * t / secs); ir = sosfilt(np.vstack([bq('lp', dark), bq('hp', 180)]), ir); ir /= np.sqrt((ir ** 2).sum()); ir = np.concatenate([np.zeros(int(pre * SR)), ir]); N = len(x); k = np.zeros(N); 
    for i in range(0, len(ir), N): k[:len(ir[i:i + N])] += ir[i:i + N]
    return np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(k), N)
def echo(x, secs, fb=.4, n=5, dark=3000):
    y = np.zeros_like(x); e = x
    for i in range(1, n + 1): e = flt(np.roll(e, int(secs * SR)), bq('lp', dark), bq('hp', 200)) * (fb if i > 1 else 1); y += e
    return y
class Tape:
    def __init__(s, secs): s.n = int(round(secs * SR)); s.x = np.zeros(s.n)
    def put(s, t, y, g=1.):
        i = int(round(t * SR)) % s.n; y = y[:s.n]; k = min(len(y), s.n - i); s.x[i:i + k] += y[:k] * g
        if k < len(y): s.x[:len(y) - k] += y[k:] * g
fade = lambda y, a=.002, r=.012: y * np.minimum(1, np.minimum((np.arange(len(y)) + 1) / (a * SR), (len(y) - np.arange(len(y))) / (r * SR)))
# ---- strings ----
@functools.lru_cache(4000)
def pluck(m, dur, bright=.5, hold=.998, seed=0, at=.13):
    f = float(hz(m)); P = SR / f; s = .5 if bright < .5 else .28; N = int(P - s); fr = P - s - N; n = int((dur + .02) * SR); r = np.random.default_rng(int(m * 97) + seed * 7919); e = np.zeros(n); L = min(n, int(P)); e[:L] = r.uniform(-1, 1, L); e = lfilter([bright], [1, bright - 1], e); d = max(1, int(P * at)); e[d:] -= e[:-d] * .85 
    a = np.zeros(N + 3); a[0] = 1; a[N] -= hold * (1 - fr) * (1 - s); a[N + 1] -= hold * ((1 - fr) * s + fr * (1 - s)); a[N + 2] -= hold * fr * s; y = lfilter([1], a, e); y = lfilter([1, -1], [1, -.995], y); return fade(y / (np.abs(y[:int(.05 * SR)]).max() + 1e-9))
def power(tape, t, dur, m, mute=False, seed=0, v=1., notes=(0, 7, 12), cents=0):
    for k in notes: tape.put(t + R.uniform(-.004, .004) + k * .00025, pluck(round(m + k + cents / 100, 3), round(min(dur, .13) if mute else dur, 3), .34 if mute else .62, .965 if mute else .9985, seed + R.integers(3)), v * (1 if k == 0 else .8))
CAB = [bq('hp', 78), bq('pk', 125, 4, 1.1), bq('pk', 480, -4.5, .9), bq('pk', 2300, 5, 1.1), bq('pk', 3600, 3, 2), bq('lp', 4700, q=.9), bq('lp', 5600, q=.6)]
def amp(x, gain=26, tight=120): y = flt(x, bq('hp', tight), bq('pk', 850, 6, .7)); y = clip(y * gain, np.tanh); y = flt(y, bq('hp', 60), bq('lp', 7000)); y = clip(y * 2.2 + .18, np.tanh); return flt(y, *CAB) * .5
def fuzz(x, gain=70): y = flt(x, bq('hp', 45), bq('lp', 3800)); y = clip(y * gain, lambda u: np.clip(u + .25 * np.abs(u) - .1, -1, 1)); y = flt(y, bq('hp', 55), bq('pk', 800, -5, .8), bq('pk', 160, 3, .9), bq('pk', 1900, 3, 1), bq('lp', 3900), bq('lp', 5200)); return y * .42
def bassy(x, drive=2.5): lo = flt(x, bq('lp', 240), bq('hp', 34)); hi = flt(clip(flt(x, bq('hp', 200)) * drive * 3, np.tanh), bq('lp', 2800), bq('pk', 900, 3)); return np.tanh(lo * 1.5) * .8 + hi * .22
def bass(tape, t, dur, m, v=1.): tape.put(t, pluck(m, round(dur, 3), .42, .9988, 5 + R.integers(3), .2), v); n = int(dur * SR); tape.put(t, fade(np.sin(2 * np.pi * hz(m) * np.arange(n) / SR), .004, .03), .42 * v)
# one voice that slides from note to note: for leads and flutes. L: (start, length, note) in seconds
def line(n, L, glide=.03, vib=.22, rate=5.6, r=.05, a=.012, delay=.18):
    f = np.zeros(n); g = np.zeros(n); vb = np.zeros(n); L = sorted(L); last = None
    for t, d, m in L:
        i, k = int(t * SR), int(d * SR); j = min(n, i + k); f[i:] = m; q = np.arange(j - i) / SR
        if last is not None and t - last[0] < .06: h = min(j - i, int(glide * SR)); f[i:i + h] = last[1] + (m - last[1]) * (.5 - .5 * np.cos(np.pi * np.arange(h) / h))
        g[i:j] = np.minimum(1, np.minimum((q + .001) / a, np.maximum(0, (d - q)) / r)); vb[i:j] = np.clip((q - delay) / .25, 0, 1); last = (t + d, m)
    if L: f[:int(L[0][0] * SR)] = L[0][2]
    f = f + vb * vib * np.sin(2 * np.pi * rate * np.arange(n) / SR); return np.cumsum(hz(f)) / SR, g, f
def saw(ph, f, H=16): return sum(np.sin(2 * np.pi * k * ph) / k * (hz(f) * k < 15000) for k in range(1, H + 1)) * .6
# ---- keys, reeds, skin ----
@functools.lru_cache(400)
def piano(m, dur, hard=.6):
    f = float(hz(m)); n = int((dur + .5) * SR); t = np.arange(n) / SR; y = np.zeros(n); B = .0004 * 2 ** ((m - 60) / 12)
    for k in range(1, 15):
        fk = k * f * np.sqrt(1 + B * k * k)
        if fk > 14000: break
        A = np.exp(-k * (1.02 - hard) * .55) * abs(np.sin(np.pi * k * .12)) * 2.2; T = 2.6 * 2 ** ((60 - m) / 18) / (1 + .35 * k); y += A * (np.sin(2 * np.pi * fk * t) + np.sin(2 * np.pi * fk * 1.0004 * t + 1)) * (.7 * np.exp(-t / T) + .3 * np.exp(-t / T / 3.5))
    h = R.standard_normal(n) * np.exp(-t / .012); y += sosfilt(bq('bp', 900, q=.7), h) * .5 * hard; y *= np.where(t < dur, 1, np.exp(-(t - dur) / .09)); return fade(y * .3, .0015, .02)
def flute(n, L):
    ph, g, f = line(n, L, .05, .28, 5.2, .09, .05, .22); w = lambda k: np.sin(2 * np.pi * k * ph); b = flt(R.standard_normal(n), bq('bp', 1500, q=.5)); e = np.zeros(n)
    for t, d, m in L: i = int(t * SR); k = min(n - i, int(.09 * SR)); e[i:i + k] += np.exp(-np.arange(k) / (.022 * SR))
    return (w(1) + .42 * w(2) + .2 * w(3) + .07 * w(4)) * g * (1 + .12 * np.sin(2 * np.pi * 5.2 * np.arange(n) / SR)) * .55 + b * (g * .16 + e * .5)
@functools.lru_cache(200)
def sham(m, dur, s=0): y = pluck(m, dur, .92, .9925, 40 + s, .07); n = len(y); t = np.arange(n) / SR; k = np.random.default_rng(s).standard_normal(n) * np.exp(-t / .008); y = np.tanh(y * 1.8 + sosfilt(bq('bp', 1100, q=1), k) * 1.3); return fade(sosfilt(np.vstack([bq('hp', 210), bq('pk', 2600, 5, 1)]), y) * .6)
# ---- drums ----
def T_(s): return np.arange(int(s * SR)) / SR
def kick(v=1, f=48, d=.2, click=1): t = T_(.42); p = np.cumsum(f + 130 * np.exp(-t / .011) + 40 * np.exp(-t / .045)) / SR; y = np.sin(2 * np.pi * p) * np.exp(-t / d); c = sosfilt(np.vstack([bq('hp', 1800), bq('pk', 3800, 8)]), R.standard_normal(len(t)) * np.exp(-t / .0035)); return fade(np.tanh((y * 1.7 + c * .55 * click) * (.5 + .5 * v))) * v
def snare(v=1, tune=1., long=.13): t = T_(.5); b = sum(a * np.sin(2 * np.pi * (f * tune * t + .02 * np.exp(-t / .01))) * np.exp(-t / d) for f, a, d in [(188, .9, .075), (322, .55, .05), (510, .2, .03)]); w = sosfilt(np.vstack([bq('hp', 900), bq('pk', 4200, 5, .7), bq('lp', 11000)]), R.standard_normal(len(t))) * (np.exp(-t / long) * .55 + np.exp(-t / .02) * .5); return fade(np.tanh((b + w) * 1.5 * (.4 + .6 * v))) * v
METAL = [205.3, 304.4, 369.6, 522.7, 540, 800, 1172, 1493]
def metal(n, k=1.): t = np.arange(n) / SR; return sum(np.sign(np.sin(2 * np.pi * f * k * t + i)) for i, f in enumerate(METAL)) / 8
def hat(v=1, d=.035, k=1.): t = T_(max(.08, d * 6)); y = metal(len(t), 1.35 * k) * .6 + R.standard_normal(len(t)) * .6; return fade(sosfilt(np.vstack([bq('hp', 7200), bq('hp', 6000), bq('lp', 14000)]), y) * np.exp(-t / d), .0008) * v
def crash(v=1, d=.75, k=1.): t = T_(2.6); r = np.random.default_rng(int(k * 100)); y = sum(np.sin(2 * np.pi * f * t + p) * np.exp(-t / (d * q)) for f, p, q in zip(r.uniform(900, 9500, 60) * k, r.uniform(0, 6, 60), r.uniform(.3, 1.1, 60))) / 9; y += sosfilt(bq('hp', 4500), R.standard_normal(len(t))) * (np.exp(-t / d) * .3 + np.exp(-t / .05) * .3); return fade(sosfilt(np.vstack([bq('hp', 650), bq('lp', 12000)]), y), .001, .3) * v * .7
def ride(v=1, bell=0): t = T_(1.1); r = np.random.default_rng(4); y = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / q) for f, q in zip(r.uniform(2400, 9000, 26), r.uniform(.15, .55, 26))) / 7 + np.sin(2 * np.pi * 3340 * t) * np.exp(-t / .05) * .7 + bell * sum(np.sin(2 * np.pi * f * t) * np.exp(-t / .35) for f in (812, 1630, 2440)) * .35; return fade(sosfilt(bq('hp', 600), y), .001, .2) * v * .35
def tom(f, v=1, d=.24): t = T_(.7); y = np.sin(2 * np.pi * np.cumsum(f * (1 + .55 * np.exp(-t / .022))) / SR) * np.exp(-t / d) + .35 * np.sin(2 * np.pi * np.cumsum(f * 1.6 * (1 + .3 * np.exp(-t / .02))) / SR) * np.exp(-t / d * 2.5); return fade(np.tanh((y + sosfilt(bq('bp', 2200, q=.6), R.standard_normal(len(t))) * np.exp(-t / .009) * .6) * 1.5)) * v
def taiko(v=1, f=62): return tom(f, v, .42) + np.pad(kick(.5 * v, f, .1, .6), (0, SR))[:int(.7 * SR)]
class Kit:
    def __init__(s, secs): s.d, s.r, s.o = Tape(secs), Tape(secs), Tape(secs)      # close, snare room, metal
    def hit(s, t, y, to='d', g=1.): getattr(s, to).put(t + R.uniform(-.0025, .0025), y, g)
    def mix(s, room=.22, size=.5): # one room for the lot, squashed hard and tucked underneath
        dry = s.d.x + s.r.x; L = verb(dry, size, 6500, 11); Q = verb(dry, size, 6500, 12); pl = verb(s.r.x, 1.1, 7000, 13); pq = verb(s.r.x, 1.1, 7000, 14); sq = lambda x: np.tanh(x * 2.2) * .5; return np.array([dry + sq(L) * room + pl * .09 + np.roll(s.o.x, 9), dry + sq(Q) * room + pq * .09 + s.o.x * .8 + np.roll(s.o.x, 200) * .2])
def pan(x, p): a = (p + 1) * np.pi / 4; return np.array([x * np.cos(a), x * np.sin(a)]) * 1.2
def wide(x, y): return pan(x, -.82) + pan(y, .82)
def seen(x): return float(np.sqrt((x ** 2).mean()) + 1e-12)
def lev(x, d): # bring a part to a level measured where it actually plays
    m = np.abs(x).max(0) if x.ndim > 1 else np.abs(x); w = m > m.max() * .05; q = np.sqrt((x[..., w] ** 2).mean()) + 1e-12; return x * db(d) / q

# ======== 1. Paper Lantern: shinobi rock. 150, D minor with a flat sixth and no fourth. ========
def lantern():
    S = .1; bars = 32; secs = bars * 16 * S; K = Kit(secs); A = [Tape(secs), Tape(secs)]; B = Tape(secs); H = [Tape(secs), Tape(secs)]; n = B.n; at = lambda b, s: (b * 16 + s) * S
    X = [(0, 62), (2, 62), (3, 65), (5, 64), (6, 62), (8, 57), (10, 58), (11, 57), (13, 53), (14, 57)]; Y = [(0, 69), (2, 70), (3, 69), (5, 65), (6, 64), (8, 65), (10, 64), (11, 62), (13, 57), (14, 58)]
    CH = [34, 36, 38, 38, 34, 36, 41, 33, 34, 36, 38, 41, 43, 33, 38, 38]
    for b in range(bars):
        p = 0 if b < 4 else 1 if b < 12 else 2 if b < 16 else 3
        if p < 2 or b in (30, 31):
            for i, (s, m) in enumerate(X if b % 2 == 0 else Y): H[i % 2].put(at(b, s), sham(m, .34, i % 3), 1 if s % 8 == 0 else .75); p == 0 and b > 1 and s % 4 == 0 and H[1].put(at(b, s), sham(m - 12, .4, 2), .5)
        if p == 0:
            for s, v in [(0, 1), (6, .55), (8, .8), (11, .5), (14, .6)]: K.hit(at(b, s), taiko(v))
            if b == 3: [K.hit(at(b, s), taiko(.4 + s * .035, 70)) for s in range(8, 16)]
            if b > 1: [K.hit(at(b, s), hat(.35), 'o') for s in range(0, 16, 4)]
        if p == 1:
            alt = b % 4; c = [38, 38, 41, 36][alt]
            for s in range(16):
                if s % 4 == 1 or (s > 11 and alt in (1, 3)): continue
                for i in (0, 1): power(A[i], at(b, s), .1, 38, True, 10 * i, 1 if s % 4 == 0 else .8, (0, 7), (-3, 4)[i])
            if alt in (1, 3):
                for s, m in ([(12, 41), (14, 43)] if alt == 1 else [(12, 46), (14, 45)]): [power(A[i], at(b, s), .19, m, False, 10 * i, 1.1, (0, 7, 12), (-3, 4)[i]) for i in (0, 1)]
            for s in range(0, 16, 2): bass(B, at(b, s), S * 1.9, 38 if s < 12 or alt % 2 == 0 else (41 if s == 12 else 43) if alt == 1 else (34 if s == 12 else 33))
            [K.hit(at(b, s), kick()) for s in (0, 3, 6, 8, 10, 14)]; [K.hit(at(b, s), snare(), 'r') for s in (4, 12)]; [K.hit(at(b, s), hat(.7 if s % 4 == 0 else .45), 'o') for s in range(0, 16, 2)]
            if b in (7, 11): [K.hit(at(b, 12 + i), tom([150, 125, 100, 80][i], .9)) for i in range(4)]
        if p == 2:
            c = [34, 36, 41, 33][b - 12]
            for i in (0, 1): power(A[i], at(b, 0), 1.55, c, False, 10 * i, 1, (0, 7, 12), (-3, 4)[i])
            for s in range(0, 16, 2): bass(B, at(b, s), S * 1.8, c + (0 if c > 33 else 0))
            [K.hit(at(b, s), taiko(.9 if s % 8 == 0 else .5)) for s in (0, 3, 6, 8, 11, 14)]
            if b >= 14: [K.hit(at(b, s), snare(.25 + (b - 14) * .3 + s * .02), 'r') for s in range(0, 16, 2 if b == 14 else 1)]
        if p == 3:
            q = b - 16; c = CH[q]; nx = CH[(q + 1) % 16]
            for i in (0, 1):
                for s, d in ((0, 3), (3, 3), (6, 2), (8, 3), (11, 3), (14, 2)): power(A[i], at(b, s), d * S * .97, c if s < 14 or q % 2 == 0 else c, False, 10 * i, 1 if s in (0, 8) else .85, (0, 7, 12), (-3, 4)[i])
            for s in range(16): s % 2 == 0 and bass(B, at(b, s), S * 1.9, c + (12 if s in (6, 14) else 0))
            if b < 31: [K.hit(at(b, s), kick()) for s in (0, 2, 6, 8, 10, 11, 14)]; [K.hit(at(b, s), snare(), 'r') for s in (4, 12)]; [K.hit(at(b, s), crash(.34, .3, 1.1) if s % 4 == 0 else hat(.4), 'o') for s in range(0, 16, 2)]
            else: [K.hit(at(b, s), taiko(.6 + s * .025)) for s in (0, 4, 6, 8, 10, 12, 13, 14, 15)]
            if q in (3, 11): [K.hit(at(b, 13 + i), snare(.5 + i * .15), 'r') for i in range(3)]
        if b in (4, 8, 16, 20, 24, 28, 12): K.hit(at(b, 0), crash(1), 'o'); 
    M = [[(0, 6, 74), (6, 2, 77), (8, 6, 81), (14, 2, 82)], [(0, 8, 79), (8, 4, 76), (12, 4, 79)], [(0, 12, 81), (12, 2, 79), (14, 2, 77)], [(0, 10, 74), (12, 4, 72)], [(0, 4, 74), (4, 4, 77), (8, 6, 82), (14, 2, 81)], [(0, 6, 79), (6, 6, 84), (12, 4, 82)], [(0, 10, 81), (10, 2, 77), (12, 4, 84)], [(0, 8, 85), (8, 8, 81)], [(0, 6, 86), (6, 2, 84), (8, 6, 82), (14, 2, 81)], [(0, 6, 84), (6, 2, 82), (8, 8, 79)], [(0, 6, 81), (6, 2, 77), (8, 8, 86)], [(0, 8, 84), (8, 8, 81)], [(0, 4, 82), (4, 4, 81), (8, 4, 79), (12, 4, 82)], [(0, 4, 81), (4, 4, 85), (8, 8, 88)], [(0, 14, 86)], [(0, 4, 81), (4, 4, 77), (8, 8, 76)]]
    N = [(at(16 + b, s), d * S * .98, m) for b, L in enumerate(M) for s, d, m in L]; U = [(at(12, 0), 1.5, 74), (at(13, 0), 1.1, 76), (at(13, 12), .38, 72), (at(14, 0), 1.5, 77), (at(15, 0), .75, 76), (at(15, 8), .75, 73)]; I = [(at(2, 0), .7, 69), (at(2, 8), .7, 70), (at(3, 0), 1.2, 69)]
    fl = flute(n, I + U + [(t, d, m) for t, d, m in N]); ph, g, f = line(n, [(t, d, m - 12) for t, d, m in N], .035, .3); ld = amp(saw(ph, f) * g * .5, 9, 200); ld = ld + echo(ld, 3 * S, .35) * .28; fx = fl + verb(fl, 1.8, 5000, 21) * .3 + echo(fl, 3 * S, .3) * .2
    g2 = wide(amp(A[0].x), amp(A[1].x, 24)); hh = np.array([H[0].x + verb(H[1].x, .7, 6000, 5) * .3, H[1].x + verb(H[0].x, .7, 6000, 6) * .3]) * 1.1
    return secs, lev(K.mix(.3, .6), -15) + lev(pan(bassy(B.x), 0), -17.5), lev(g2, -17) + lev(pan(fx, .12), -17) + lev(pan(ld, -.18), -20) + lev(hh, -18.5)

# ======== 2. Glass Engine: heavy hip-hop drums, a cold piano, a wall of guitar. 104, C sharp minor. ========
def engine():
    S = 60 / 104 / 4; bars = 24; secs = bars * 16 * S; K = Kit(secs); A = [Tape(secs), Tape(secs)]; B = Tape(secs); P = [Tape(secs), Tape(secs)]; n = B.n; at = lambda b, s: (b * 16 + s) * S; pad = np.zeros(n)
    CH = [(37, [61, 64, 68]), (33, [61, 64, 69]), (40, [59, 64, 68]), (35, [59, 63, 66])]; C2 = [(37, [61, 64, 68]), (33, [61, 64, 69]), (42, [61, 66, 69]), (32, [60, 63, 68])]
    ph = [[(0, 73), (3, 76), (6, 75), (8, 68), (11, 73), (14, 71)], [(0, 73), (3, 76), (6, 78), (8, 76), (11, 69), (14, 71)], [(0, 71), (3, 76), (6, 75), (8, 68), (11, 71), (14, 73)], [(0, 71), (3, 75), (6, 78), (8, 75), (11, 66), (14, 68)]]
    for b in range(bars):
        p = 0 if b < 4 else 1 if b < 12 else 2 if b < 16 else 3; r, tri = (CH if (b // 4) % 2 == 0 else C2)[b % 4]
        for i, (s, m) in enumerate(ph[b % 4]):
            if p == 2 and s % 8: continue
            m2 = m if (m % 12) in [q % 12 for q in tri] or s % 8 else m; P[i % 2].put(at(b, s), piano(m2 + (0 if p < 3 else 12), round(S * 4, 3), .62 if p < 3 else .8), 1 if s == 0 else .78)
        if p in (0, 2, 3): [P[k % 2].put(at(b, 0), piano(m - 12, round(S * 14, 3), .4 if p < 3 else .7), .6) for k, m in enumerate([r + 12 if r > 35 else r + 12] + tri)]
        t = np.arange(int(16 * S * SR)) / SR; i0 = int(at(b, 0) * SR); y = sum(np.sin(2 * np.pi * hz(m + d) * h * t + h + d * 9) / h for m in tri for d in (-.06, .05) for h in range(1, 9)); y = sosfilt(bq('lp', [700, 600, 900 + (b - 12) * 500, 3000][p]), y) * np.minimum(1, np.minimum(t / .06, (t[-1] - t) / .06)); pad[i0:i0 + len(y)] += y * [.7, .35, .8, 1][p]
        if p == 0:
            if b > 1: [K.hit(at(b, s), sosfilt(bq('lp', 900), kick(.8))) for s in (0, 7, 10)]; [K.hit(at(b, s), sosfilt(bq('bp', 1400, q=.6), snare(.8))) for s in (4, 12)]
        if p == 1:
            [K.hit(at(b, s), kick(1 if s != 9 else .8, 50)) for s in ((0, 3, 7, 10) if b % 2 == 0 else (0, 6, 7, 10, 13))]; [K.hit(at(b, s), snare(1, 1.12, .1), 'r') for s in (4, 12)]; [K.hit(at(b, s), snare(.2, 1.12, .05), 'r') for s in ((9, 15) if b % 2 else (6, 14))]
            [K.hit(at(b, s) + (S * .16 if s % 2 else 0), hat(.7 if s % 4 == 2 else .4, .12 if s == 14 and b % 2 else .03), 'o') for s in range(16) if s % 2 == 0 or s in (7, 11)]
            for s, d, m in [(0, 3, r), (3, 1, r), (7, 3, r), (10, 2, r), (13, 3, r + (3 if b % 2 else 0))]: bass(B, at(b, s), d * S * .95, m if m > 34 else m + 0)
            if b > 7:
                for s in (0, 3, 6, 7, 10, 13): [power(A[i], at(b, s), .12, 37 if r > 36 else r + 0, True, 10 * i, 1, (0, 7), (-4, 5)[i]) for i in (0, 1)]
            if b in (7, 11): # hands on a record: a chirp of noise pushed and pulled
                for s, d, w in [(12, 1, 1), (13, 1, -1), (14, .5, 1), (14.5, .5, -1), (15, 1, 1)]: q = np.arange(int(d * S * SR)) / SR; f = 500 + 1900 * (q / q[-1] if w > 0 else 1 - q / q[-1]); K.hit(at(b, s), fade((np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .3 + R.standard_normal(len(q)) * .35), .004, .01) * .4, 'o')
        if p == 2:
            for i in (0, 1): power(A[i], at(b, 0), 15 * S, r if r > 34 else r, False, 10 * i, .9, (0, 7, 12), (-4, 5)[i])
            bass(B, at(b, 0), 15 * S, r); [K.hit(at(b, s), tom([82, 82, 110, 82, 140, 110][k], .6 + (b - 12) * .12)) for k, s in enumerate((0, 3, 6, 8, 11, 14))]
            if b == 15: [K.hit(at(b, s), snare(.35 + s * .04), 'r') for s in range(8, 14)]
        if p == 3:
            last = b == 23
            for i in (0, 1):
                for s, d in ([(0, 6), (6, 2), (8, 5), (13, 3)] if not last else [(0, 6), (6, 2)]): power(A[i], at(b, s), d * S * .96, r, False, 10 * i, 1, (0, 7, 12), (-4, 5)[i])
            for s, d in ([(0, 6), (6, 2), (8, 5), (13, 3)] if not last else [(0, 6), (6, 2)]): bass(B, at(b, s), d * S * .96, r)
            [K.hit(at(b, s), kick(1, 50)) for s in ((0, 6, 7, 10) if not last else (0, 6))]; 
            if not last: [K.hit(at(b, s), snare(1, .95, .2), 'r', 1.1) for s in (4, 12)]
            [K.hit(at(b, s), crash(.42, .35, 1.), 'o') for s in ((0, 4, 8, 12) if not last else (0,))]
        if b in (4, 8, 16, 20): K.hit(at(b, 0), crash(1.05, 1.), 'o')
    M = [[(0, 6, 80), (6, 2, 76), (8, 8, 78)], [(0, 10, 76), (10, 2, 73), (12, 4, 76)], [(0, 6, 80), (6, 2, 83), (8, 8, 80)], [(0, 10, 78), (10, 6, 75)], [(0, 6, 85), (6, 2, 83), (8, 8, 80)], [(0, 6, 81), (6, 2, 80), (8, 8, 76)], [(0, 6, 78), (6, 2, 80), (8, 8, 81)], [(0, 8, 80)]]
    N = [(at(16 + b, s), d * S * .98, m) for b, L in enumerate(M) for s, d, m in L]; w, g, f = line(n, N, .04, .2); w2, _, f2 = line(n, [(t, d, m - 12.07) for t, d, m in N], .04, .15); st = flt(saw(w, f) * g + saw(w2, f2) * g * .8, bq('lp', 4200)); st = st + echo(st, 3 * S, .35) * .22 + verb(st, 2.2, 5000, 31) * .3
    pp = np.array([P[0].x * .8 + P[1].x * .45, P[1].x * .8 + P[0].x * .45]); pp += np.array([verb(P[0].x + P[1].x, 1.9, 4500, 32), verb(P[0].x + P[1].x, 1.9, 4500, 33)]) * .22; g2 = wide(amp(A[0].x, 30), amp(A[1].x, 27))
    pd = np.array([pad, np.roll(pad, 700)]); return secs, lev(K.mix(.26, .45), -15) + lev(pan(bassy(B.x, 1.8), 0), -17), lev(g2, -15.5) + lev(pp, -18.5) + lev(pd, -27) + lev(pan(st, 0), -19.5)

# ======== 3. Dust Choir: low, slow and swung, through a box that is about to catch fire. 92, A. ========
def dust():
    Q = 60 / 92; S = Q / 3; bars = 20; secs = bars * 12 * S; K = Kit(secs); A = [Tape(secs), Tape(secs)]; B = Tape(secs); n = B.n; at = lambda b, s: (b * 12 + s) * S; org = np.zeros(n)
    R1 = [[(0, 3, 33), (3, 2, 33), (5, 1, 36), (6, 2, 38), (8, 1, 39), (9, 2, 38), (11, 1, 36)], [(0, 3, 33), (3, 2, 31), (5, 1, 33), (6, 3, 36), (9, 3, 34)], [(0, 3, 33), (3, 2, 33), (5, 1, 36), (6, 2, 38), (8, 1, 39), (9, 2, 43), (11, 1, 41)], [(0, 2, 38), (2, 1, 36), (3, 3, 33), (6, 2, 31), (8, 1, 33), (9, 3, 33)]]
    SL = [(0, 41), (0, 43), (0, 38), (0, 40)]
    for b in range(bars):
        p = 0 if b < 4 else 1 if b < 8 else 2 if b < 12 else 3
        if p != 2:
            for s, d, m in R1[b % 4]:
                for i in (0, 1):
                    if p == 0 and b < 2 and i == 1: continue
                    power(A[i], at(b, s) + .008 * (s % 3 == 2), d * S * (.84 if d > 1 else .72), m + 12 if m < 0 else m, False, 20 * i, 1 if s % 6 == 0 else .85, (0, 7), (-6, 7)[i])
                if not (p == 0 and b < 2): bass(B, at(b, s), d * S * .95, m)
            if p == 0 and b < 2: [K.hit(at(b, s), hat(.6, .05), 'o') for s in (0, 3, 6, 9)]
            else:
                [K.hit(at(b, s), kick(1, 52, .24, .6)) for s in ((0, 5, 6, 11) if b % 2 == 0 else (0, 2, 6, 8))]; [K.hit(at(b, s), snare(1, .86, .17), 'r') for s in (3, 9)]; [K.hit(at(b, s) + .006, snare(.18, .86, .06), 'r') for s in (5, 8) if b % 2]
                for s in (0, 2, 3, 5, 6, 8, 9, 11): K.hit(at(b, s), ride(.8 if s % 3 == 0 else .5, s % 6 == 0) if p == 3 else hat(.75 if s % 3 == 0 else .4, .09 if s % 3 == 0 else .05), 'o', 1.3 if p == 3 else 1)
            if b in (3, 7, 15): [K.hit(at(b, 6 + i), tom([150, 150, 120, 120, 88, 88][i], .95, .3)) for i in range(6)]
        else:
            c = SL[b % 4][1] - 0
            for i in (0, 1):
                for s, d in ((0, 8), (8, 4)): power(A[i], at(b, s), d * S * .98, c if s == 0 else c + (0 if b % 4 < 3 else -2), False, 20 * i, 1, (0, 7, 12), (-6, 7)[i])
            for s, d in ((0, 5), (5, 1), (6, 5), (11, 1)): bass(B, at(b, s), d * S * .95, c - 12 if c - 12 > 27 else c)
            [K.hit(at(b, s), kick(1, 50, .26, .6)) for s in (0, 5, 8)]; K.hit(at(b, 6), snare(1.05, .82, .22), 'r'); [K.hit(at(b, s), crash(.4, .5, .9), 'o') for s in (0, 3, 6, 9)]
            t = np.arange(int(12 * S * SR)) / SR; i0 = int(at(b, 0) * SR); y = sum(np.sin(2 * np.pi * hz(m) * h * t * (1 + 0)) * v for m in (c + 12, c + 19, c + 24, c + (28 if c in (41, 43) else 27)) for h, v in ((1, 1), (2, .6), (3, .35), (4, .3), (8, .12))) * (1 + .18 * np.sin(2 * np.pi * 6.4 * t)); y *= np.minimum(1, np.minimum(t / .03, (t[-1] - t) / .03)); org[i0:i0 + len(y)] += y[:n - i0]
        if b in (2, 4, 8, 12, 16): K.hit(at(b, 0), crash(1, 1.1, .85), 'o')
    M = {12: [(0, 3, 69), (3, 2, 72), (5, 1, 74), (6, 6, 76)], 13: [(0, 2, 74), (2, 1, 75), (3, 3, 74), (6, 2, 72), (8, 4, 69)], 14: [(0, 3, 72), (3, 2, 74), (5, 1, 76), (6, 3, 79), (9, 3, 81)], 15: [(0, 9, 81)], 16: [(0, 2, 84), (2, 1, 81), (3, 2, 79), (5, 1, 81), (6, 3, 76), (9, 2, 74), (11, 1, 75)], 17: [(0, 5, 76), (5, 1, 74), (6, 2, 72), (8, 1, 74), (9, 3, 69)], 18: [(0, 2, 67), (2, 1, 69), (3, 2, 72), (5, 1, 74), (6, 2, 76), (8, 1, 79), (9, 2, 81), (11, 1, 84)], 19: [(0, 8, 81), (8, 1, 79), (9, 3, 76)], 8: [(0, 8, 72), (8, 4, 69)], 9: [(0, 8, 71), (8, 4, 74)], 10: [(0, 12, 69)], 11: [(0, 6, 71), (6, 6, 68)]}
    w, g, f = line(n, [(at(b, s), d * S * .97, m) for b, L in M.items() for s, d, m in L], .045, .4, 5.0, .05, .01, .12); ld = fuzz(saw(w, f) * g * .5, 40) * np.clip(g * 3, 0, 1); q = .5 - .5 * np.cos(2 * np.pi * np.arange(n) / SR / (Q * 2)); F = [450, 700, 1050, 1550, 2300]; wah = sum(flt(ld, bq('pk', c, 13, 2.2), bq('lp', c * 2)) * np.clip(1 - np.abs(q * 4 - i), 0, 1) for i, c in enumerate(F)); ld = wah + echo(wah, S * 2, .4) * .3 + verb(wah, 2, 4000, 41) * .2
    g2 = wide(fuzz(A[0].x, 42), fuzz(A[1].x, 34)); o = np.tanh(flt(org, bq('lp', 2600)) * .25); oo = np.array([o, np.roll(o, 500)])
    return secs, lev(K.mix(.42, .8), -15) + lev(pan(bassy(B.x, 4), 0), -16.5), lev(g2, -15) + lev(pan(ld, .1), -18) + lev(oo, -24)

# ======== 4. Eleven Doors: eleven eighths to the bar, counted 4, 4, 3. The guitars count in threes over the top. B, with a flat second. ========
def doors():
    S = 60 / 236 / 2; W = 22; bars = 18; secs = bars * W * S; K = Kit(secs); A = [Tape(secs), Tape(secs)]; B = Tape(secs); C = Tape(secs); n = B.n; at = lambda b, s: (b * W + s) * S
    BL = [[(0, 3, 47), (3, 3, 54), (6, 2, 47), (8, 2, 48), (10, 2, 50), (12, 2, 54), (14, 2, 52), (16, 2, 50), (18, 2, 48), (20, 2, 45)], [(0, 3, 47), (3, 3, 54), (6, 2, 55), (8, 2, 54), (10, 2, 50), (12, 2, 52), (14, 2, 50), (16, 3, 48), (19, 3, 47)]]
    for b in range(bars):
        p = 0 if b < 4 else 1 if b < 10 else 2 if b < 14 else 3
        for s, d, m in BL[b % 2]: bass(B, at(b, s), d * S * (.98 if p in (0, 2) else .9), m if p != 3 else m, 1 if s in (0, 8, 16) else .8); (p in (0, 2)) and C.put(at(b, s), pluck(m + 12, .9, .7, .998, 60), .5)
        if p == 0:
            for k, s in enumerate((0, 3, 6, 8, 11, 14, 16, 19)): b > 0 and K.hit(at(b, s), tom([72, 96, 128, 72, 96, 128, 72, 160][k], .55 + .08 * b))
            if b == 3: [K.hit(at(b, 16 + i), snare(.4 + i * .1), 'r') for i in range(6)]
        if p in (1, 3):
            H = [0, 3, 6, 9, 12, 15, 18, 20] if b % 2 == 0 else [0, 3, 6, 8, 11, 14, 16, 19]; L = [35, 35, 36, 35, 38, 35, 36, 33] if b % 2 == 0 else [35, 42, 41, 35, 38, 36, 35, 36]
            for i in (0, 1):
                for k, s in enumerate(H):
                    e = (H + [W])[k + 1]; power(A[i], at(b, s), min(2, e - s) * S * .92, L[k] if L[k] > 34 else L[k] + 0, False, 30 * i, 1 if k == 0 else .9, (0, 7), (-3, 4)[i])
                    for q in range(s + 2, e): power(A[i], at(b, q), .09, 35, True, 30 * i, .75, (0, 7), (-3, 4)[i])
            for s in H: K.hit(at(b, s), kick(1, 50, .17))
            [K.hit(at(b, s), snare(1, 1.05, .12), 'r') for s in (4, 12, 18)]; [K.hit(at(b, s), snare(.17, 1.05, .05), 'r') for s in (7, 10, 15)]
            if p == 1: [K.hit(at(b, s), hat(.7 if s in (0, 8, 16) else .42, .03), 'o') for s in range(0, W, 2)]
            else: [K.hit(at(b, s), ride(1 if q == 0 else .6, q == 0), 'o', 1.5) for s in range(W) for q in [(s + b * W) % 6] if q % 3 == 0]
            if b in (9, 17): [K.hit(at(b, 14 + i), tom([170, 170, 130, 130, 98, 98, 74, 74][i], .95)) for i in range(8)]
        if p == 2:
            c = [35, 36, 38, 36][b - 10]
            for i in (0, 1): power(A[i], at(b, 0), W * S * .97, c, False, 30 * i, .9, (0, 7, 12), (-3, 4)[i])
            K.hit(at(b, 0), kick(1, 48)); K.hit(at(b, 6), kick(.8, 48)); K.hit(at(b, 8), snare(1, .92, .2), 'r'); [K.hit(at(b, s), tom([96, 72, 128, 96, 72][k], .7)) for k, s in enumerate((11, 14, 16, 18, 20))]; [K.hit(at(b, s), ride(.9, s == 0), 'o', 1.4) for s in (0, 4, 8, 12, 16, 20)]
        if b in (4, 7, 10, 12, 14, 16): K.hit(at(b, 0), crash(1, .95, .92), 'o')
    M = {2: [(0, 16, 66), (16, 6, 67)], 3: [(0, 14, 66), (16, 6, 64)], 10: [(0, 8, 71), (8, 8, 72), (16, 6, 74)], 11: [(0, 16, 72), (16, 6, 67)], 12: [(0, 8, 74), (8, 8, 78), (16, 6, 76)], 13: [(0, 16, 72), (16, 3, 71), (19, 3, 69)], 14: [(0, 12, 71), (12, 4, 74), (16, 6, 78)], 15: [(0, 8, 79), (8, 14, 78)], 16: [(0, 6, 76), (6, 6, 78), (12, 6, 79), (18, 4, 81)], 17: [(0, 14, 83)]}
    w, g, f = line(n, [(at(b, s), d * S * .99, m) for b, L in M.items() for s, d, m in L], .09, .22, 4.6, .12, .09, .3); ld = amp(saw(w, f) * g * .5, 7, 160); ld = ld + echo(ld, 6 * S, .5, 6) * .45 + verb(ld, 2.6, 3800, 51) * .3
    cl = flt(C.x, bq('hp', 250)); sw = np.arange(n); dl = (.0032 + .0024 * np.sin(2 * np.pi * sw / n * 9)) * SR; cl = cl + .7 * np.interp(sw - dl, sw, cl, period=n); c2 = np.array([cl + echo(cl, 6 * S, .4) * .3, cl * .8 + echo(cl, 4 * S, .4) * .4]); g2 = wide(amp(A[0].x, 22, 95), amp(A[1].x, 20, 95))
    return secs, lev(K.mix(.3, .55), -15) + lev(pan(bassy(B.x, 5), 0), -15.5), lev(g2, -16) + lev(pan(ld, .05), -18.5) + lev(c2, -22)

SONGS = {'lantern': lantern, 'engine': engine, 'dust': dust, 'doors': doors}; LEAD, TAIL = .25, .5
def press(name, out):
    global R; R = np.random.default_rng(7); secs, a, b = SONGS[name](); a = np.array([flt(q, bq('pk', 58, -4.5, .8), bq('pk', 135, 2, .9)) for q in a]); x = a + b
    # one hand on both halves: glue the whole, then share the same gain back out, so together they are exactly the mastered song
    e = np.abs(x).max(0); w = int(.006 * SR); pk = np.concatenate([e[-w:], e, e[:w]]); from scipy.ndimage import maximum_filter1d, uniform_filter1d
    rms = seen(x); up = db(-13.5) / rms; top = maximum_filter1d(e * up, w * 2 + 1, mode='wrap'); g = np.minimum(1, .78 / np.maximum(top, 1e-9)); g = uniform_filter1d(g, w * 2 + 1, mode='wrap'); g = np.minimum(g, 1) * up
    for tag, y in (('a', a * g), ('b', b * g)):
        L = np.concatenate([y[:, -int(LEAD * SR):], y, y[:, :int(TAIL * SR)]], 1); p = subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '112k', f'{out}/{name}-{tag}.mp3'], input=L.T.astype(np.float32).tobytes()); assert p.returncode == 0
    m = (a + b) * g; print(name, 'secs %.4f' % secs, 'rms %.1f' % (20 * np.log10(seen(m))), 'peak %.3f' % np.abs(m).max(), 'limited %.1f%%' % ((g < up * .97).mean() * 100)); return {'secs': secs}, m, a * g, b * g
if __name__ == '__main__':
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'rogue', 'songs')
    for k in sys.argv[1:] or SONGS: press(k, out)
