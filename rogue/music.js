// Four songs, made for this game by tools/songs.py. Each is two halves that play together: drums and bass, and everything on top.
// The halves move with the fight: far off in the menus, close by at the launch, the drums drop away when time stops and it all comes back when it starts again.
export const SONGS = {
  engine: ['Glass Engine', 1440 / 26],
  lantern: ['Paper Lantern', 51.2],
  dust: ['Dust Choir', 1200 / 23],
  doors: ['Eleven Doors', (18 * 11 * 60) / 236],
};
const LEAD = 0.25,
  HOME = { city: 'engine', beach: 'lantern', line: 'doors', springs: 'dust', temple: 'lantern', crown: 'doors' };
export const songOf = (region) => HOME[region] || 'engine';
//            drums: level, brightness   top: level, brightness
const MIX = {
  menu: [0.1, 320, 0.3, 1500],
  prep: [0.55, 900, 0.5, 3200],
  spin: [1, 18000, 0.8, 9000],
  freeze: [0.42, 420, 1, 18000],
  fight: [1, 18000, 1, 18000],
};
export class Music {
  constructor(sound, on = true) {
    this.s = sound;
    this.on = on;
    this.want = '';
    this.name = 'lantern';
    this.pick = 'auto';
    this.kept = {};
  }
  setVol(v) {
    this.vol = v;
    this.want = '';
  }
  // auto: the song belongs to the place. Or the one chosen in settings, everywhere
  song(name) {
    this.name = SONGS[this.pick] ? this.pick : SONGS[name] ? name : this.name;
  }
  async load(name) {
    if (this.kept[name]) return this.kept[name];
    const c = this.s.ctx,
      get = async (h) => c.decodeAudioData(await (await fetch(new URL(`./songs/${name}-${h}.mp3`, import.meta.url))).arrayBuffer());
    const p = (this.kept[name] = Promise.all([get('a'), get('b')]));
    p.catch(() => {
      delete this.kept[name];
    });
    for (const k of Object.keys(this.kept)) if (k !== name && k !== this.now?.name) delete this.kept[k];
    return p;
  }
  chain() {
    const c = this.s.ctx,
      g = (this.g = c.createGain()),
      k = c.createDynamicsCompressor();
    g.gain.value = 0;
    k.threshold.value = -7;
    k.ratio.value = 12;
    k.attack.value = 0.003;
    k.release.value = 0.12;
    g.connect(k);
    k.connect(c.destination);
  }
  play(name, bufs) {
    const c = this.s.ctx,
      t = c.currentTime + 0.06,
      old = this.now,
      len = SONGS[name][1],
      out = c.createGain();
    out.gain.value = 0;
    out.gain.setTargetAtTime(1, t, old ? 0.35 : 0.1);
    out.connect(this.g);
    const part = bufs.map((b) => {
      const s = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      s.buffer = b;
      s.loop = true;
      s.loopStart = LEAD;
      s.loopEnd = LEAD + len;
      f.type = 'lowpass';
      f.Q.value = 0.4;
      f.frequency.value = 300;
      g.gain.value = 0;
      s.connect(f);
      f.connect(g);
      g.connect(out);
      s.start(t, LEAD);
      return { s, f, g };
    });
    if (old) {
      old.out.gain.cancelScheduledValues(t);
      old.out.gain.setTargetAtTime(0, t, 0.3);
      for (const p of old.part) p.s.stop(t + 2);
      setTimeout(() => old.out.disconnect(), 3000);
    }
    this.now = { name, part, out };
    this.want = '';
    this.hot = false;
  }
  // where: menu, prep, spin, freeze or fight. hot: the last of somebody's spin
  step(where, hot = false) {
    const c = this.s.ctx;
    if (!c || !this.s.on || !this.on) {
      if (this.g && this.live) {
        this.live = false;
        this.g.gain.setTargetAtTime(0, c.currentTime, 0.05);
      }
      return;
    }
    if (!this.g) this.chain();
    if (this.now?.name !== this.name && this.busy !== this.name && performance.now() > (this.wait || 0)) {
      const n = (this.busy = this.name);
      this.load(n)
        .then((b) => {
          if (this.busy === n) this.busy = null;
          if (this.name === n && this.now?.name !== n) this.play(n, b);
        })
        .catch((e) => {
          this.busy = null;
          this.wait = performance.now() + 8000;
          console.warn('music', e);
        });
    }
    if (!this.now) return;
    const key = where + hot + this.now.name;
    if (this.live && key === this.want) return;
    this.live = true;
    this.want = key;
    const t = c.currentTime,
      [a, fa, b, fb] = MIX[where] || MIX.menu,
      near = where === 'menu' ? 0.16 : where === 'prep' ? 0.26 : 0.36,
      quick = where === 'freeze' ? 0.05 : 0.14;
    this.g.gain.setTargetAtTime(near * (this.vol ?? 1), t, 0.2);
    this.now.part.forEach((p, i) => {
      p.g.gain.setTargetAtTime(i ? b : a, t, quick);
      p.f.frequency.setTargetAtTime(i ? fb : fa, t, quick);
    });
    if (hot !== this.hot && t > (this.held || 0)) {
      this.hot = hot;
      for (const p of this.now.part) p.s.playbackRate.setTargetAtTime(hot ? 1.045 : 1, t, 0.2);
    } else if (hot !== this.hot) this.want = '';
  }
  // time stops: the record is grabbed, and let go again. Both halves by the same hand, or they would drift apart
  grab() {
    const c = this.s.ctx;
    if (!this.now || !this.live) return;
    const t = c.currentTime + 0.01,
      to = this.hot ? 1.045 : 1;
    this.held = t + 0.52;
    for (const {
      s: { playbackRate: r },
    } of this.now.part) {
      r.cancelScheduledValues(t);
      r.setValueAtTime(to, t);
      r.linearRampToValueAtTime(0.4, t + 0.16);
      r.linearRampToValueAtTime(to, t + 0.5);
    }
  }
}
