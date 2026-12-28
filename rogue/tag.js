// Graffiti call-outs: the name sprayed up as a big tag, with paint splats, drips and a burst of streaks in the top's colours.
// The tag is painted once to its own canvas; each frame only places it and moves the streaks.
const FONT = '"Sedgwick Ave Display"', INK = '#120a24', rnd = (a, b) => a + Math.random() * (b - a);
document.fonts?.load(`100px ${FONT}`);
let cv, raf = 0, until = 0, bigUntil = 0;

function splat(g, x, y, r, color) {
  g.fillStyle = color; g.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * 6.2832, q = r * (i % 2 ? rnd(.55, .8) : rnd(.9, 1.35)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * .7); } g.fill();
  for (let i = 0; i < 70; i++) { const a = rnd(0, 6.2832), q = r * rnd(1.1, 2.3); g.beginPath(); g.arc(x + Math.cos(a) * q, y + Math.sin(a) * q * .7, rnd(.6, r * .055), 0, 6.2832); g.fill(); }
}

function paint(text, sub, a, b, size, maxW) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), font = s => `${s}px ${FONT}, cursive`; g.font = font(size);
  let lines = [text]; const words = text.split(' ');
  if (words.length > 1) { const k = Math.ceil(words.length / 2); lines = [words.slice(0, k).join(' '), words.slice(k).join(' ')]; }
  const widest = () => Math.max(...lines.map(l => g.measureText(l).width)); if (widest() > maxW) size *= maxW / widest(); g.font = font(size);
  const w = widest() + size * 1.6, h = size * (lines.length * .98 + 1.6), dpr = Math.min(2, devicePixelRatio || 1);
  c.width = w * dpr; c.height = h * dpr; g.scale(dpr, dpr); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const cx = w / 2, y0 = size * .85;
  g.globalAlpha = .85; splat(g, cx - w * .2, h * .46, size * .62, a); splat(g, cx + w * .22, h * .4, size * .5, b); g.globalAlpha = 1;
  lines.forEach((l, i) => {
    const y = y0 + i * size * .98, half = g.measureText(l).width / 2; g.font = font(size);
    const stroke = (s, width, dx = 0, dy = 0) => { g.strokeStyle = s; g.lineWidth = width; g.strokeText(l, cx + dx, y + dy); };
    stroke(INK, size * .26, size * .07, size * .09);          // drop block
    stroke(INK, size * .24); stroke('#fff', size * .14); stroke(INK, size * .06);
    const f = g.createLinearGradient(0, y - size * .4, 0, y + size * .4); f.addColorStop(0, '#fff'); f.addColorStop(.38, a); f.addColorStop(1, b); g.fillStyle = f; g.fillText(l, cx, y);
    if (i === lines.length - 1) for (let k = 0; k < 6; k++) { const x = cx + rnd(-half, half) * .9, top = y + size * .3, len = size * rnd(.18, .62), t = size * rnd(.028, .055); g.strokeStyle = k % 2 ? a : b; g.fillStyle = g.strokeStyle; g.lineCap = 'round'; g.lineWidth = t; g.beginPath(); g.moveTo(x, top); g.lineTo(x, top + len); g.stroke(); g.beginPath(); g.arc(x, top + len, t * .85, 0, 6.2832); g.fill(); }
  });
  if (sub) { const s = Math.max(20, size * .4), y = y0 + lines.length * size * .98 + s * .25; g.font = font(s); g.lineWidth = s * .34; g.strokeStyle = INK; g.strokeText(sub, cx, y); g.fillStyle = '#fff'; g.fillText(sub, cx, y); }
  return { c, w, h, tw: w - size * 1.6 };
}

export function clearTag() { cancelAnimationFrame(raf); cv?.remove(); cv = null; until = bigUntil = 0; }

export function tag(text, sub, a, b, big = true, side = 0) {
  const now = performance.now(); if (!big && now < bigUntil) return;
  clearTag(); const W = innerWidth, H = innerHeight, tall = W < H, dpr = Math.min(1.5, devicePixelRatio || 1), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  cv = document.createElement('canvas'); cv.id = 'tag'; cv.width = W * dpr; cv.height = H * dpr; document.querySelector('#call').before(cv); const g = cv.getContext('2d');
  const size = Math.min(tall ? W * .19 : W * .1, H * .18) * (big ? 1 : .74), art = paint(text, sub, a, b, size, W * (tall ? .58 : .34)), dur = big ? 1400 : 1000;
  const edge = Math.max(14, W * .03) + art.tw / 2, x = side ? W - edge : edge, y = H * (tall ? .6 : .5), tilt = (side ? 1 : -1) * rnd(.05, .12), /* yours on the left, the rival's on the right */ cols = [a, b, '#fff', '#ffe25a'];
  const P = calm ? [] : Array.from({ length: big ? 150 : 70 }, () => { const q = rnd(0, 6.2832), v = rnd(.35, 1.25) * Math.max(W, H) * (big ? 1 : .7); return { x: Math.cos(q) * art.w * .22, y: Math.sin(q) * size * .45, vx: Math.cos(q) * v, vy: Math.sin(q) * v * .7, life: rnd(.3, .85), t: rnd(2.5, big ? 10 : 6), c: cols[Math.random() * cols.length | 0] }; });
  const t0 = now; until = now + dur; if (big) bigUntil = now + dur * .8;
  const step = () => {
    const ms = performance.now() - t0; if (performance.now() >= until) return clearTag();
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); const s = ms / 1000;
    // the tag slams in from oversize, settles, then lifts away
    const k = Math.min(1, ms / 170), pop = calm ? 1 : k < 1 ? 1.9 - .98 * k : 1 - .08 * Math.max(0, 1 - (ms - 170) / 120), out = Math.max(0, (ms - dur + 260) / 260), j = calm || ms > 420 ? 0 : (1 - ms / 420) * size * .09;
    g.globalAlpha = Math.min(1, ms / 70) * (1 - out);
    g.save(); g.translate(x + rnd(-j, j), y + rnd(-j, j) - out * size * .35); g.rotate(tilt); g.scale(pop, pop); g.drawImage(art.c, -art.w / 2, -art.h / 2, art.w, art.h); g.restore();
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const p of P) { const f = 1 - s / p.life; if (f <= 0) continue; const d = (1 - Math.exp(-3.2 * s)) / 3.2, v = Math.exp(-3.2 * s), px = x + p.x + p.vx * d, py = y + p.y + p.vy * d + 420 * s * s; g.globalAlpha = f; g.strokeStyle = p.c; g.lineWidth = p.t * f; g.beginPath(); g.moveTo(px, py); g.lineTo(px - p.vx * v * .045, py - p.vy * v * .045 - 840 * s * .02); g.stroke(); }
    g.globalCompositeOperation = 'source-over'; raf = requestAnimationFrame(step);
  };
  step();
}
