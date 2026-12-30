// Fight and menu sounds, all synthesized. Shares the audio context the battle simulator opens.
export class Sfx {
  constructor(sound) {
    this.s = sound;
    this.last = 0;
  }
  setVol(v) {
    this.vol = v;
    if (this.out) this.out.gain.value = 0.55 * v;
  }
  get c() {
    const c = this.s.ctx;
    if (!c || !this.s.on) return null;
    if (!this.out) {
      this.out = c.createGain();
      this.out.gain.value = 0.55 * (this.vol ?? 1);
      const k = c.createDynamicsCompressor();
      k.threshold.value = -14;
      k.ratio.value = 5;
      this.out.connect(k);
      k.connect(this.s.out || c.destination);
      const n = (this.nb = c.createBuffer(1, c.sampleRate, c.sampleRate)),
        d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return c;
  }
  tone(f0, f1, len, vol = 0.4, type = 'sine', at = 0) {
    const c = this.c;
    if (!c) return;
    const t = c.currentTime + at,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g);
    g.connect(this.out);
    o.start(t);
    o.stop(t + len + 0.02);
  }
  noise(f, q, len, vol = 0.4, type = 'bandpass', at = 0, f1) {
    const c = this.c;
    if (!c) return;
    const t = c.currentTime + at,
      s = c.createBufferSource(),
      b = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = this.nb;
    s.loop = true;
    b.type = type;
    b.frequency.setValueAtTime(f, t);
    if (f1) b.frequency.exponentialRampToValueAtTime(f1, t + len);
    b.Q.value = q;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    s.connect(b);
    b.connect(g);
    g.connect(this.out);
    s.start(t, Math.random());
    s.stop(t + len + 0.02);
  }
  play(k, x = 0) {
    if (!this.c) return;
    const J = 1 + (Math.random() - 0.5) * 0.1;
    ({
      hit: () => {
        this.tone(190 * J - x * 40, 48, 0.12 + x * 0.07, 0.5 + x * 0.16);
        this.noise(1900 * J, 0.7, 0.07 + x * 0.05, 0.5 + x * 0.1, 'bandpass', 0, 500);
        if (x) this.tone(90, 34, 0.3 + x * 0.08, 0.5, 'triangle');
      },
      swing: () => this.noise(700 + (x ? 0 : 500), 1.4, 0.13 + x * 0.06, 0.16, 'bandpass', 0, 2600 - x * 1200),
      block: () => {
        this.tone(420 * J, 300, 0.09, 0.22, 'square');
        this.noise(3200, 2, 0.06, 0.25);
      },
      parry: () => {
        for (const [f, d] of [
          [1760, 0],
          [2637, 0.02],
          [3520, 0.05],
        ])
          this.tone(f, f * 0.99, 0.5, 0.16, 'sine', d);
        this.noise(6000, 1, 0.1, 0.25, 'highpass');
      },
      crush: () => {
        this.noise(1200, 0.5, 0.35, 0.6, 'bandpass', 0, 200);
        this.tone(260, 40, 0.4, 0.5, 'sawtooth');
      },
      special: () => {
        this.tone(110, 520, 0.32, 0.28, 'sawtooth');
        this.tone(165, 780, 0.32, 0.18, 'square');
        this.noise(400, 1, 0.4, 0.3, 'bandpass', 0, 5000);
      },
      quake: () => {
        this.tone(70, 26, 0.5, 0.8);
        this.noise(300, 0.6, 0.4, 0.5, 'lowpass', 0, 80);
      },
      fire: () => {
        this.noise(500, 0.6, 0.7, 0.6, 'bandpass', 0, 1400);
        this.noise(180, 0.8, 0.5, 0.5, 'lowpass', 0, 60);
        for (let i = 0; i < 5; i++) this.noise(2600, 3, 0.03, 0.2, 'bandpass', 0.08 + i * 0.09 * J);
      },
      splash: () => {
        this.noise(1400, 1.2, 0.3, 0.3, 'bandpass', 0, 420);
        this.tone(520 * J, 180, 0.14, 0.12);
      },
      gust: () => this.noise(600, 1.1, 0.5, 0.4, 'bandpass', 0, 3200),
      zap: () => {
        this.noise(5200, 0.7, 0.16, 0.45, 'highpass', 0, 1400);
        this.tone(1200 * J, 90, 0.2, 0.22, 'sawtooth');
      },
      whistle: () => {
        for (const f of [622, 784, 932]) this.tone(f, f * 1.03, 0.7, 0.1, 'square');
        this.noise(3000, 2, 0.7, 0.2);
      },
      breath: () => {
        this.noise(900, 1.6, 0.95, 0.55, 'bandpass', 0, 1500);
        this.noise(620, 2.2, 1.25, 0.7, 'bandpass', 1.05, 300);
        this.tone(58, 40, 2.2, 0.3, 'triangle');
      },
      grip: () => {
        this.tone(74, 46, 0.3, 0.5, 'sawtooth');
        this.noise(420, 3, 0.22, 0.4, 'bandpass', 0, 240);
      },
      roar: () => {
        this.tone(95, 210, 0.35, 0.4, 'sawtooth');
        this.tone(210, 52, 1.5, 0.5, 'sawtooth', 0.3);
        this.tone(318, 71, 1.4, 0.22, 'square', 0.32);
        this.noise(500, 0.6, 1.9, 0.55, 'bandpass', 0.1, 160);
        this.noise(3200, 0.5, 0.5, 0.25, 'highpass', 1.5, 900);
        this.tone(60, 26, 1.6, 0.6, 'triangle', 1.5);
      },
      ko: () => {
        this.tone(140, 24, 1.1, 0.9);
        this.noise(2200, 0.4, 0.9, 0.6, 'lowpass', 0, 90);
        this.tone(880, 110, 0.7, 0.16, 'sawtooth');
      },
      dash: () => this.noise(900, 1, 0.12, 0.14, 'bandpass', 0, 3000),
      clash: () => {
        this.noise(8000, 0.5, 0.5, 0.4, 'highpass', 0, 1500);
        this.tone(55, 30, 0.9, 0.9);
        for (const f of [523, 784, 1046, 1568]) this.tone(f, f, 0.8, 0.09, 'triangle', 0.03);
      },
      tick: () => this.tone(1300, 1300, 0.05, 0.12, 'square'),
      ui: () => this.tone(620, 880, 0.06, 0.12, 'triangle'),
      get: () => [523, 659, 784, 1046].forEach((f, i) => this.tone(f, f, 0.2, 0.16, 'triangle', i * 0.06)),
      no: () => this.tone(220, 150, 0.16, 0.2, 'square'),
      rip: () => {
        this.noise(1400, 2.5, 0.34, 0.4, 'bandpass', 0, 5200);
        for (let i = 0; i < 12; i++) this.noise(3000, 4, 0.02, 0.3, 'bandpass', i * 0.024);
      },
      win: () =>
        [392, 523, 659, 784, 1046].forEach((f, i) => {
          this.tone(f, f, 0.5, 0.16, 'triangle', i * 0.09);
          this.tone(f / 2, f / 2, 0.5, 0.1, 'square', i * 0.09);
        }),
      lose: () => [392, 349, 294, 220].forEach((f, i) => this.tone(f, f * 0.97, 0.4, 0.18, 'triangle', i * 0.16)),
    })[k]?.();
  }
  // a driving loop for the ten seconds: kick, snare, hats and a bass line that climbs near the end
  beat(on) {
    clearInterval(this.bt);
    if (!on || !this.c) return;
    const c = this.c,
      st = 60 / 164 / 4;
    let n = 0,
      at = c.currentTime + 0.05;
    const B = [0, 0, 12, 0, 3, 0, 12, 10, 0, 0, 12, 0, 5, 3, 10, 7];
    this.bt = setInterval(() => {
      while (at < c.currentTime + 0.15) {
        const d = at - c.currentTime,
          k = n % 16;
        if ([0, 6, 10].includes(k)) this.tone(150, 42, 0.13, 0.5, 'sine', d);
        if (k === 4 || k === 12) {
          this.noise(1800, 0.7, 0.12, 0.28, 'bandpass', d);
          this.tone(210, 120, 0.08, 0.2, 'triangle', d);
        }
        if (k % 2 === 0) this.noise(9000, 1, 0.03, 0.09, 'highpass', d);
        const f = 55 * 2 ** ((B[k] + (n >= 96 ? 5 : n >= 64 ? 3 : 0)) / 12);
        this.tone(f, f * 0.99, st * 0.9, 0.15, 'sawtooth', d);
        n++;
        at += st;
      }
    }, 40);
  }
}
