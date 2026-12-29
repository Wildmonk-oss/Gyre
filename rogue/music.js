// The battle theme: an original piece, 178 beats a minute, E minor. Eight bars of riff, eight of climb, sixteen of chorus.
// It is played once into memory by the browser, off to the side, and then simply looped, so it costs the fight nothing.
const BPM = 178, S16 = 60 / BPM / 4, BARS = 32, RATE = 32000, hz = m => 440 * 2 ** ((m - 69) / 12);
const CH = { Em: [52, 59, 64, 67, 71], C: [48, 55, 60, 64, 67], G: [43, 55, 59, 62, 67], D: [50, 57, 62, 66, 69], Bm: [47, 54, 59, 62, 66], B7: [47, 57, 59, 63, 66], Am: [45, 57, 60, 64, 69] };
const PLAN = ['Em', 'Em', 'C', 'D', 'Em', 'Em', 'C', 'B7', 'Am', 'Bm', 'C', 'D', 'Am', 'Bm', 'C', 'B7', 'C', 'D', 'Bm', 'Em', 'C', 'D', 'G', 'B7', 'C', 'D', 'Bm', 'Em', 'C', 'D', 'Em', 'Em'];
// melody: per bar, [sixteenth it starts on, how many it lasts, note]
const RIFF = [[0, 2, 76], [3, 2, 79], [6, 2, 78], [8, 1, 76], [10, 2, 71], [13, 3, 74]], RIFB = [[0, 2, 76], [3, 2, 79], [6, 2, 81], [8, 2, 83], [11, 2, 81], [13, 3, 78]];
const LEAD = {
  0: RIFF, 1: RIFB, 2: [[0, 2, 79], [3, 2, 76], [6, 2, 72], [8, 4, 76], [12, 4, 79]], 3: [[0, 2, 78], [3, 2, 74], [6, 2, 69], [8, 4, 74], [12, 2, 78], [14, 2, 81]], 4: RIFF, 5: RIFB, 6: [[0, 3, 84], [3, 3, 83], [6, 2, 79], [8, 4, 76], [12, 4, 79]], 7: [[0, 4, 78], [4, 4, 75], [8, 8, 71]],
  8: [[0, 4, 72], [4, 2, 76], [6, 6, 81], [12, 4, 79]], 9: [[0, 4, 78], [4, 2, 74], [6, 6, 78], [12, 4, 81]], 10: [[0, 6, 79], [6, 2, 76], [8, 4, 79], [12, 4, 84]], 11: [[0, 6, 81], [6, 2, 78], [8, 8, 86]], 12: [[0, 4, 84], [4, 2, 81], [6, 6, 84], [12, 4, 88]], 13: [[0, 4, 86], [4, 2, 83], [6, 6, 86], [12, 4, 90]], 14: [[0, 8, 88], [8, 4, 86], [12, 4, 84]], 15: [[0, 4, 83], [4, 4, 87], [8, 8, 90]],
  16: [[0, 3, 83], [3, 3, 81], [6, 2, 79], [8, 4, 83], [12, 4, 88]], 17: [[0, 3, 86], [3, 3, 84], [6, 2, 83], [8, 6, 81], [14, 2, 78]], 18: [[0, 3, 78], [3, 3, 79], [6, 2, 81], [8, 4, 83], [12, 4, 86]], 19: [[0, 6, 83], [6, 2, 79], [8, 4, 76], [12, 2, 78], [14, 2, 79]],
  20: [[0, 3, 83], [3, 3, 81], [6, 2, 79], [8, 4, 84], [12, 4, 88]], 21: [[0, 3, 90], [3, 3, 88], [6, 2, 86], [8, 6, 81], [14, 2, 83]], 22: [[0, 4, 86], [4, 4, 83], [8, 4, 79], [12, 4, 83]], 23: [[0, 6, 87], [6, 4, 83], [10, 2, 81], [12, 2, 83], [14, 2, 87]],
  24: [[0, 3, 88], [3, 3, 86], [6, 2, 83], [8, 4, 84], [12, 4, 91]], 25: [[0, 3, 90], [3, 3, 88], [6, 2, 86], [8, 6, 90], [14, 2, 86]], 26: [[0, 3, 86], [3, 3, 83], [6, 2, 78], [8, 4, 83], [12, 4, 90]], 27: [[0, 6, 91], [6, 2, 90], [8, 8, 88]],
  28: [[0, 3, 91], [3, 3, 90], [6, 2, 88], [8, 4, 86], [12, 4, 84]], 29: [[0, 3, 86], [3, 3, 84], [6, 2, 83], [8, 4, 81], [12, 4, 78]], 30: [[0, 12, 88], [12, 4, 86]], 31: [[0, 6, 83], [6, 2, 79], [8, 4, 78], [12, 4, 74]],
};
// One bar at a time, with room for its echo to ring on: a whole song in one go keeps every note alive to the end and takes minutes.
async function bar(b) {
  const c = new OfflineAudioContext(2, Math.round((16 * S16 + 1.5) * RATE), RATE), mix = c.createGain(); mix.connect(c.destination);
  const bus = (g, to = mix) => { const b = c.createGain(); b.gain.value = g; b.connect(to); return b; }, pump = bus(1), nb = c.createBuffer(1, RATE, RATE), nd = nb.getChannelData(0); for (let i = 0; i < RATE; i++) nd[i] = Math.random() * 2 - 1;
  // a short echo on the lead, in time
  const dl = c.createDelay(1), fb = c.createGain(), wet = bus(.26, pump); dl.delayTime.value = S16 * 3; fb.gain.value = .34; dl.connect(fb); fb.connect(dl); dl.connect(wet);
  const shape = c.createWaveShaper(), cv = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; cv[i] = Math.tanh(x * 5) * .8; } shape.curve = cv; const amp = c.createBiquadFilter(); amp.type = 'lowpass'; amp.frequency.value = 3400; shape.connect(amp); amp.connect(bus(.2, pump));
  const note = (t, len, m, { type = 'sawtooth', vol = .1, det = [0], cut = 6000, to = pump, a = .004, r = .06, pan = 0, vib = 0 }) => {
    const g = c.createGain(), f = c.createBiquadFilter(), p = c.createStereoPanner(); f.type = 'lowpass'; f.frequency.setValueAtTime(cut, t); f.frequency.exponentialRampToValueAtTime(Math.max(300, cut * .55), t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.setValueAtTime(vol, Math.max(t + a, t + len - r)); g.gain.linearRampToValueAtTime(0, t + len); f.connect(g); g.connect(p); p.pan.value = pan; for (const q of [].concat(to)) p.connect(q);
    let lfo; if (vib && len > .25) { lfo = c.createOscillator(); lfo.frequency.value = 6; const d = c.createGain(); d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(vib, t + .22); lfo.connect(d); lfo.start(t); lfo.stop(t + len); lfo.d = d; }
    for (const d of det) { const o = c.createOscillator(); o.type = type; o.frequency.value = hz(m); o.detune.value = d; if (lfo) lfo.d.connect(o.detune); o.connect(f); o.start(t); o.stop(t + len + .02); }
  };
  const hiss = (t, len, f, q, vol, type = 'highpass', f1, to = mix) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (f1) b.frequency.exponentialRampToValueAtTime(f1, t + len); b.Q.value = q; if (f1 > f) { g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(vol, t + len); } else { g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); } s.connect(b); b.connect(g); g.connect(to); s.start(t, Math.random() * .8); s.stop(t + len + .01); };
  const kick = t => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(44, t + .09); g.gain.setValueAtTime(.42, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(g); g.connect(mix); o.start(t); o.stop(t + .22); hiss(t, .012, 3000, 1, .25, 'bandpass'); pump.gain.setValueAtTime(.62, t); pump.gain.linearRampToValueAtTime(1, t + .12); };
  const snare = (t, v = 1) => { hiss(t, .15, 1900, .6, .5 * v, 'bandpass'); hiss(t, .09, 6000, .7, .2 * v); const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(240, t); o.frequency.exponentialRampToValueAtTime(150, t + .08); g.gain.setValueAtTime(.34 * v, t); g.gain.exponentialRampToValueAtTime(.001, t + .12); o.connect(g); g.connect(mix); o.start(t); o.stop(t + .14); };
  {
    const t0 = 0, at = s => t0 + s * S16, ch = CH[PLAN[b]], part = b < 8 ? 0 : b < 16 ? 1 : 2, last = b === 7 || b === 15 || b === 31, root = ch[0] - 12;
    // drums: a straight charge, half as busy in the climb, and flat out in the chorus
    for (let s = 0; s < 16; s++) {
      if (part === 1 ? [0, 8].includes(s) || (b > 11 && s % 4 === 0) : part === 2 ? [0, 3, 6, 8, 11, 14].includes(s) : [0, 6, 8, 10].includes(s)) if (!(last && s > 7)) kick(at(s));
      if (s % 8 === 4 && !(last && s > 7)) snare(at(s)); if (last && s > 7) snare(at(s), .45 + (s - 8) * .08); if (b === 14 && s % 2) snare(at(s), .3);
      if (s % 2 === 0) hiss(at(s), s % 4 === 2 && part ? .09 : .035, 8500, .8, part === 2 ? .15 : .11); else if (part === 2) hiss(at(s), .02, 9500, .8, .06);
    }
    if ([0, 8, 16, 20, 24, 28].includes(b)) hiss(t0, 1.5, 5200, .4, .3); if (b === 15) hiss(t0, 16 * S16, 500, 1.4, .2, 'bandpass', 7000); if (b === 16 || b === 0) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(90, t0); o.frequency.exponentialRampToValueAtTime(30, t0 + .7); g.gain.setValueAtTime(.5, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + .8); o.connect(g); g.connect(mix); o.start(t0); o.stop(t0 + .85); }
    // bass: eighths, jumping the octave
    for (let s = 0; s < 16; s += 2) note(at(s), S16 * 1.8, root + (s % 4 === 2 ? 12 : 0) + (root < 34 ? 12 : 0), { vol: .075, det: [-5, 5], cut: 1500, r: .02 });
    // guitar: fifths through a hot amp, gated in the riff, held in the chorus
    const chug = part === 0 ? [0, 1, 3, 4, 6, 8, 9, 11, 12, 14] : part === 2 ? [0, 3, 6, 8, 11, 14] : [0, 8]; for (const s of chug) for (const k of [0, 7, 12]) note(at(s), S16 * (part === 0 ? .85 : part === 2 ? 2 : 7), ch[0] + k - (ch[0] > 50 ? 12 : 0), { vol: .15, det: [k ? 4 : -4], cut: 2600, to: shape, r: .015 });
    // strings and stabs
    if (part) for (const [i, m] of ch.slice(1).entries()) note(t0, S16 * 15.6, m + 12, { vol: part === 2 ? .034 : .028, det: [-11, 0, 11], cut: part === 2 ? 5200 : 2200 + (b - 8) * 260, a: .03, r: .08, pan: (i - 1.5) * .45 });
    if (part === 2) for (let s = 0; s < 16; s++) note(at(s), S16 * .8, ch[1 + [0, 1, 2, 3, 2, 1, 3, 2][s % 8]] + 24, { type: 'square', vol: .02, cut: 5000, pan: s % 2 ? .6 : -.6 });
    // the tune: doubled an octave down in the chorus, with a third above on the long notes
    for (const [s, n, m] of LEAD[b]) { const L = n * S16 * .96, long = n >= 4; note(at(s), L, m, { vol: part === 2 ? .17 : .14, det: part === 2 ? [-14, -5, 5, 14] : [-6, 6], cut: 9500, to: [pump, dl], vib: 14, r: .03 }); if (part === 2) note(at(s), L, m - 12, { type: 'square', vol: .06, cut: 3600, r: .03 }); if (part === 2 && long) note(at(s), L, ch.map(q => q % 12).includes((m + 4) % 12) ? m + 4 : ch.map(q => q % 12).includes((m + 3) % 12) ? m + 3 : m + 12, { vol: .035, det: [-8, 8], cut: 6000, r: .04, pan: .35, vib: 12 }); }
  }
  return c.startRendering();
}
async function compose(stop = () => false) {
  const n = Math.round(BARS * 16 * S16 * RATE), one = new AudioBuffer({ numberOfChannels: 2, length: n, sampleRate: RATE }), D = [one.getChannelData(0), one.getChannelData(1)]; let sum = 0;
  for (let b = 0; b < BARS; b++) { if (stop()) return null; const B = await bar(b), at = Math.round(b * 16 * S16 * RATE); for (let k = 0; k < 2; k++) { const s = B.getChannelData(k), d = D[k]; for (let i = 0; i < s.length; i++) d[(at + i) % n] += s[i]; } await new Promise(q => setTimeout(q, 0)); }      // what rings past the end lands on the start: the loop has no seam
  for (const d of D) for (let i = 0; i < n; i++) sum += d[i] * d[i]; const g = .26 / Math.sqrt(sum / n / 2 || 1); for (const d of D) for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i] * g) * .9; return one;      // loud, and rounded off rather than clipped
}
export { compose };
export class Music {
  constructor(sound, on = true) { this.s = sound; this.on = on; this.want = ''; }
  setVol(v) { this.vol = v; this.want = ''; }
  // where: 'menu' far off and muffled, 'prep' closer, 'fight' all of it. hot: the last seconds, or a last slot
  step(where, hot = false) {
    const c = this.s.ctx; if (!c || !this.s.on || !this.on) { if (this.g && this.live) { this.live = false; this.g.gain.setTargetAtTime(0, c.currentTime, .05); } return; }
    if (!this.src) { if (this.busy) return; this.busy = true; compose().then(b => { const s = this.src = c.createBufferSource(), f = this.f = c.createBiquadFilter(), g = this.g = c.createGain(), k = c.createDynamicsCompressor(); s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0; k.threshold.value = -8; k.ratio.value = 8; s.connect(f); f.connect(g); g.connect(k); k.connect(c.destination); s.start(); this.want = ''; }).catch(e => console.warn('music', e)); return; }
    const key = where + hot; if (this.live && key === this.want) return; this.live = true; this.want = key; const [v, f] = { menu: [.13, 1100], prep: [.16, 3200], fight: [.27, 16000] }[where] || [.13, 1100], t = c.currentTime; this.g.gain.setTargetAtTime(v * (this.vol ?? 1), t, .25); this.f.frequency.setTargetAtTime(f, t, .2); if (!this.dip) this.src.playbackRate.setTargetAtTime(hot ? 1.06 : 1, t, .2);
  }
  // time stops: the record is grabbed, and let go again
  grab() { const c = this.s.ctx; if (!this.src || !this.live) return; const t = c.currentTime, r = this.src.playbackRate; r.cancelScheduledValues(t); r.setValueAtTime(1, t); r.linearRampToValueAtTime(.35, t + .16); r.linearRampToValueAtTime(1, t + .5); }
}
