// Fanfare. Every big moment is painted once, as one picture, and slammed in from the side it belongs to: yours on the left, the rival's on the right.
// tag(): a gimmick's name sprayed on the air. fan(): the same lettering on a torn diagonal band, with the avatar cut into it.
// They all land in the lower third of the picture, clear of the tops.
// Nothing is drawn per frame. The browser only moves finished pictures, so a phone can keep up.
// Shojumaru shouts; Rubik Marker Hatch is the scribbled one, for gimmicks and abilities
const SHOUT = '"Shojumaru"',
  SCRAWL = '"Rubik Marker Hatch"',
  INK = '#0d0818',
  rnd = (a, b) => a + Math.random() * (b - a),
  TAU = Math.PI * 2;
for (const f of [SHOUT, SCRAWL]) document.fonts?.load(`100px ${f}`);
document.fonts?.load('italic 800 40px "Kanit"');
let el = null,
  until = 0,
  rank = 0,
  timer = 0;
const faces = new Map();
export const faceUrl = (id) => new URL(`./cuts/${id}.webp`, import.meta.url).href;
export function readyFace(id) {
  let i = faces.get(id);
  if (!i) {
    i = new Image();
    i.src = faceUrl(id);
    faces.set(id, i);
    i.decode?.().catch(() => {});
  }
  return i;
}
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches,
  sheet = (w, h, dpr) => {
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * dpr);
    c.height = Math.ceil(h * dpr);
    const g = c.getContext('2d');
    g.scale(dpr, dpr);
    g.lineJoin = 'round';
    g.lineCap = 'round';
    return [c, g];
  };

// where each letter goes: the ends swell, neighbours lean on each other, nothing sits quite on the line
function letters(g, text, size, font) {
  const L = [...text],
    n = L.length,
    out = [];
  let x = 0;
  g.font = `${size}px ${font}, "Arial Black", sans-serif`;
  L.forEach((ch, i) => {
    if (ch === ' ') {
      x += size * 0.2;
      return;
    }
    const end = i === 0 || L[i - 1] === ' ' ? 1.24 : i === n - 1 ? 1.12 : 1,
      s = end * (1 + (((i * 7 + 3) % 5) - 2) * 0.025),
      w = g.measureText(ch).width * s;
    out.push({
      ch,
      x: x + w / 2,
      y: (((i * 5 + 2) % 4) - 1.5) * size * 0.03 - (end - 1) * size * 0.1,
      r: (((i * 3 + 1) % 5) - 2) * 0.032,
      s,
      w,
    });
    x += w * 0.95;
  });
  return { L: out, w: x };
}
const each = (g, P, x, y, f) => {
  for (const q of P.L) {
    g.save();
    g.translate(x + q.x, y + q.y);
    g.rotate(q.r);
    g.scale(q.s, q.s);
    f(q.ch);
    g.restore();
  }
};
// one line of throw-up lettering: a solid block behind, an ink line, a white halo, ink again, then the colour with light caught on top
function burner(g, P, x, y, size, a, b, dpr, font = SHOUT) {
  const hatch = font === SCRAWL;
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.font = `${size}px ${font}, "Arial Black", sans-serif`;
  const st = (c, w) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    each(g, P, x, y, (ch) => g.strokeText(ch, 0, 0));
  };
  for (let k = 9; k > 0; k--) {
    g.save();
    g.translate(size * 0.012 * k, size * 0.014 * k);
    st(INK, size * 0.22);
    g.restore();
  }
  st(INK, size * 0.25);
  st('#fff', size * 0.165);
  st(INK, size * (hatch ? 0.1 : 0.075));
  if (hatch) {
    g.fillStyle = INK;
    each(g, P, x, y, (ch) => {
      g.lineWidth = size * 0.05;
      g.strokeText(ch, 0, 0);
    });
  }
  const h = size * 1.5,
    [c, f] = sheet(P.w + size, h, dpr),
    oy = size * 1.08;
  f.font = g.font;
  f.textAlign = 'center';
  const G = f.createLinearGradient(0, -size * 0.8, 0, size * 0.06);
  G.addColorStop(0, '#fff');
  G.addColorStop(0.26, a);
  G.addColorStop(0.6, a);
  G.addColorStop(1, b);
  f.fillStyle = G;
  each(f, P, size / 2, oy, (ch) => f.fillText(ch, 0, 0));
  f.globalCompositeOperation = 'source-atop';
  f.globalAlpha = 0.5;
  f.fillStyle = b;
  for (let i = 0; i < (P.w / size) * 9; i++) {
    const r = size * rnd(0.02, 0.1);
    f.beginPath();
    f.arc(rnd(size / 2, P.w + size / 2), oy - size * rnd(-0.05, 0.26), r, 0, TAU);
    f.fill();
  }
  f.globalAlpha = 0.9;
  f.strokeStyle = '#fff';
  f.lineWidth = size * 0.035;
  for (const q of P.L) {
    f.beginPath();
    f.arc(size / 2 + q.x - q.w * 0.08, oy + q.y - size * 0.42 * q.s, q.w * 0.3, 3.5, 4.5);
    f.stroke();
  }
  g.drawImage(c, x - size / 2, y - oy, P.w + size, h);
}
function splat(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i <= 26; i++) {
    const a = (i / 26) * TAU,
      q = r * (i % 2 ? rnd(0.5, 0.78) : rnd(0.9, 1.5));
    g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.66);
  }
  g.fill();
  for (let i = 0; i < 46; i++) {
    const a = rnd(0, TAU),
      q = r * rnd(1.1, 2.1);
    g.beginPath();
    g.arc(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.66, rnd(0.6, r * 0.06), 0, TAU);
    g.fill();
  }
}
const drips = (g, P, x, y, size, a, b, n) => {
  for (let k = 0; k < n; k++) {
    const q = P.L[(Math.random() * P.L.length) | 0],
      px = x + q.x + rnd(-0.2, 0.2) * q.w,
      len = size * rnd(0.16, 0.5),
      t = size * rnd(0.03, 0.055);
    g.strokeStyle = g.fillStyle = k % 2 ? a : b;
    g.lineWidth = t;
    g.beginPath();
    g.moveTo(px, y);
    g.lineTo(px, y + len);
    g.stroke();
    g.beginPath();
    g.arc(px, y + len, t * 0.9, 0, TAU);
    g.fill();
  }
};
const crown = (g, x, y, r, c) => {
  g.save();
  g.translate(x, y);
  g.rotate(-0.16);
  g.beginPath();
  g.moveTo(-r, r * 0.5);
  g.lineTo(-r * 1.1, -r * 0.5);
  g.lineTo(-r * 0.45, -r * 0.02);
  g.lineTo(0, -r * 0.8);
  g.lineTo(r * 0.45, -r * 0.02);
  g.lineTo(r * 1.1, -r * 0.5);
  g.lineTo(r, r * 0.5);
  g.closePath();
  g.strokeStyle = INK;
  g.lineWidth = r * 0.55;
  g.stroke();
  g.fillStyle = c;
  g.fill();
  g.restore();
};
const split = (t) => {
  const w = t.split(' ');
  if (w.length < 2) return [t];
  const k = Math.ceil(w.length / 2);
  return [w.slice(0, k).join(' '), w.slice(k).join(' ')];
};
function setLines(text, size, maxW, font = SHOUT) {
  const [, g] = sheet(1, 1, 1);
  let L = split(text),
    P = L.map((l) => letters(g, l, size, font));
  const w = Math.max(...P.map((p) => p.w));
  if (w > maxW) {
    size *= maxW / w;
    P = L.map((l) => letters(g, l, size, font));
  }
  return { P, size, w: Math.max(...P.map((p) => p.w)) };
}

export function clearTag() {
  clearTimeout(timer);
  el?.remove();
  el = null;
  until = rank = 0;
}
// put a finished picture on the screen for `ms`, unless something bigger is already there
function show(c, w, h, o) {
  const now = performance.now();
  if (now < until && o.rank < rank) return false;
  clearTag();
  rank = o.rank;
  until = now + o.ms * 0.82;
  el = document.createElement('div');
  el.id = 'tag';
  el.setAttribute('aria-hidden', 'true');
  const W = innerWidth,
    x = o.side ? W - w - o.x : o.x;
  el.style.cssText = `left:${x}px;top:${o.y - h / 2}px;width:${w}px;height:${h}px`;
  c.style.cssText = 'width:100%;height:100%;display:block';
  el.append(c);
  if (o.wipe) {
    const s = document.createElement('i');
    el.append(s);
    s.animate([{ transform: 'translateX(-130%) skewX(-24deg)' }, { transform: `translateX(${w * 1.3}px) skewX(-24deg)` }], {
      duration: 420,
      delay: 90,
      easing: 'cubic-bezier(.3,0,.2,1)',
      fill: 'both',
    });
  }
  document.querySelector('#call').before(el);
  const d = o.side ? 1 : -1,
    off = `translateX(${d * (w + o.x)}px)`,
    r = o.tilt || 0,
    T = o.ms,
    E = calm()
      ? [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }]
      : o.wipe
        ? [
            { transform: off, easing: 'cubic-bezier(.1,.9,.2,1)' },
            { transform: `translateX(${-d * 16}px)`, offset: 130 / T },
            { transform: 'none', offset: 210 / T, easing: 'linear' },
            { transform: `translateX(${-d * 10}px)`, offset: 1 - 170 / T, easing: 'cubic-bezier(.7,0,1,.6)' },
            { transform: off },
          ]
        : [
            { transform: `rotate(${r}rad) scale(2)`, opacity: 0, easing: 'cubic-bezier(.2,.8,.2,1)' },
            { transform: `rotate(${r}rad) scale(.92)`, opacity: 1, offset: 130 / T },
            { transform: `rotate(${r}rad) scale(1)`, offset: 220 / T },
            { transform: `rotate(${r}rad) scale(1.03)`, opacity: 1, offset: 1 - 200 / T },
            { transform: `rotate(${r}rad) translateY(-14px) scale(1.06)`, opacity: 0 },
          ];
  el.animate(E, { duration: T, fill: 'both' });
  timer = setTimeout(clearTag, T);
  return true;
}
const place = () => {
  const W = innerWidth,
    H = innerHeight,
    tall = W < H;
  return { W, H, tall, dpr: Math.min(tall ? 1.5 : 2, devicePixelRatio || 1) };
};

export function tag(text, sub, a, b, big = true, side = 0) {
  if (performance.now() < until && (big ? 2 : 1) < rank) return;
  const { W, H, tall, dpr } = place(),
    S = Math.min(tall ? W * 0.15 : W * 0.075, H * 0.14) * (big ? 1 : 0.74),
    { P, size, w: tw } = setLines(text, S, W * (tall ? 0.5 : 0.27), SCRAWL),
    pad = size * 0.8,
    w = tw + pad * 2,
    h = size * (P.length * 0.98 + 1.7),
    [c, g] = sheet(w, h, dpr);
  g.globalAlpha = 0.9;
  splat(g, w * 0.34, h * 0.45, size * 0.7, a);
  splat(g, w * 0.7, h * 0.4, size * 0.55, b);
  g.globalAlpha = 1;
  P.forEach((p, i) => {
    const x = pad + (tw - p.w) / 2,
      y = size * (1.15 + i * 0.98);
    if (i === P.length - 1) drips(g, p, x, y, size, a, b, 5);
    burner(g, p, x, y, size, a, b, dpr, SCRAWL);
  });
  show(c, w, h, {
    side,
    rank: big ? 2 : 1,
    ms: big ? 1200 : 850,
    x: tall ? 0 : W * 0.008,
    y: H * (tall ? 0.7 : 0.76),
    tilt: (side ? 1 : -1) * rnd(0.05, 0.11),
  });
}
// kind: 'hit' short and small, 'big' the usual, 'max' the one that stops the room
const KIND = { hit: [0.62, 760, 3], big: [0.86, 1100, 4], max: [1.12, 1200, 5] };
export function fan(kind, { word, sub = '', a, b, side = 0, face = null, y = 0, ms: long = 0 }) {
  const [k, ms, rk] = KIND[kind];
  if (performance.now() < until && rk < rank) return;
  const { W, H, tall, dpr } = place(),
    max = kind === 'max',
    S = Math.min(tall ? W * 0.15 : W * 0.08, H * 0.15) * k * (tall && max ? 0.8 : 1),
    { P, size, w: tw } = setLines(word, S, W * (tall ? (kind === 'hit' ? 0.5 : 0.42) : max ? 0.36 : 0.27)),
    bh = size * (P.length * 0.94 + (sub ? 1.02 : 0.62)),
    fw = face && kind !== 'hit' ? bh * 0.98 : 0,
    sl = bh * 0.36,
    pad = size * 0.55,
    edge = Math.max(10, W * 0.02),
    w = edge + fw + tw + pad * 2 + sl * 1.4,
    h = bh * 1.5,
    [c, g] = sheet(w, h, dpr),
    y0 = (h - bh) / 2;
  // drawn as if it came from the left; a rival's is the same band turned round, with the words kept the right way
  if (side) {
    g.translate(w, 0);
    g.scale(-1, 1);
  }
  const band = (x0, x1, t, b_) => {
      g.beginPath();
      g.moveTo(x0, t);
      g.lineTo(x1 + sl, t);
      g.lineTo(x1, b_);
      g.lineTo(x0, b_);
      g.closePath();
    },
    right = w - sl * 1.35;
  g.save();
  g.fillStyle = b;
  band(-4, right + size * 0.16, y0 - size * 0.1, y0 + bh * 0.7);
  g.fill();
  g.fillStyle = INK;
  band(-4, right + size * 0.02, y0 + bh * 0.2, y0 + bh + size * 0.12);
  g.fill();
  const G = g.createLinearGradient(0, 0, right, 0);
  G.addColorStop(0, a);
  G.addColorStop(0.72, INK);
  band(-4, right - size * 0.06, y0, y0 + bh);
  g.fillStyle = INK;
  g.fill();
  g.globalAlpha = 0.82;
  g.fillStyle = G;
  g.fill();
  g.globalAlpha = 1;
  g.clip();
  g.fillStyle = INK;
  g.globalAlpha = 0.34;
  for (let x = 0, i = 0; x < right + sl; x += size * 0.17, i++)
    for (let y = y0 + (i % 2) * size * 0.085; y < y0 + bh; y += size * 0.17) {
      const r = size * 0.07 * (1 - ((y - y0) / bh) * 0.8);
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    }
  g.globalAlpha = 0.13;
  g.fillStyle = '#fff';
  for (const q of [0.52, 0.6]) {
    g.beginPath();
    g.moveTo(w * q + sl, y0);
    g.lineTo(w * q + sl + size * (q > 0.55 ? 0.12 : 0.4), y0);
    g.lineTo(w * q + size * (q > 0.55 ? 0.12 : 0.4), y0 + bh);
    g.lineTo(w * q, y0 + bh);
    g.fill();
  }
  g.globalAlpha = 1;
  g.restore();
  if (fw) {
    const im = readyFace(face),
      x1 = edge + fw * 0.82;
    g.save();
    band(-4, x1, y0 - size * 0.16, y0 + bh + size * 0.05);
    const R = g.createRadialGradient(x1 * 0.5, y0 + bh * 0.4, 0, x1 * 0.5, y0 + bh * 0.4, bh * 0.9);
    R.addColorStop(0, b);
    R.addColorStop(1, a);
    g.fillStyle = R;
    g.fill();
    g.clip();
    g.globalAlpha = 0.3;
    g.fillStyle = '#fff';
    for (let i = 0; i < 14; i++) {
      const q = (i / 14) * TAU;
      g.beginPath();
      g.moveTo(x1 * 0.5, y0 + bh * 0.45);
      g.arc(x1 * 0.5, y0 + bh * 0.45, bh * 1.4, q, q + 0.13);
      g.fill();
    }
    g.globalAlpha = 1;
    g.restore();
    g.strokeStyle = '#fff';
    g.lineWidth = size * 0.07;
    g.beginPath();
    g.moveTo(x1 + sl, y0 - size * 0.16);
    g.lineTo(x1, y0 + bh + size * 0.05);
    g.stroke();
    if (im.complete && im.naturalWidth) {
      const q = bh * 1.38;
      g.save();
      g.beginPath();
      g.rect(-4, 0, w, y0 + bh + size * 0.05);
      g.clip();
      g.drawImage(im, x1 * 0.56 - q * 0.5, y0 + bh + size * 0.05 - q * 0.94, q, q);
      g.restore();
    }
  }
  if (side) g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const x = side ? sl * 1.05 + pad * 0.8 : edge + fw + pad + sl * 0.15;
  P.forEach((p, i) => {
    const lx = side ? x + (tw - p.w) * (i ? 0.85 : 0.3) : x + (tw - p.w) * (i ? 0.6 : 0) + (i ? 0 : sl * 0.1),
      y = y0 + size * (0.9 + i * 0.94);
    if (i === P.length - 1) drips(g, p, lx, y, size, a, b, max ? 7 : 3);
    burner(g, p, lx, y, size, a, b, dpr);
    if (max && !i) crown(g, lx + p.L[0].x, y - size * 1.06, size * 0.24, '#ffd23c');
  });
  if (sub) {
    const s = Math.max(14, size * 0.27),
      y = y0 + bh - s * 0.42;
    g.font = `italic 800 ${s}px "Kanit","Arial Black",sans-serif`;
    g.textAlign = side ? 'right' : 'left';
    const sx = side ? x + tw : x;
    g.strokeStyle = INK;
    g.lineWidth = s * 0.34;
    g.strokeText(sub, sx, y);
    g.fillStyle = '#fff';
    g.fillText(sub, sx, y);
  }
  show(c, w, h, { side, rank: rk, ms: long || ms, x: 0, y: H * (y || (tall ? 0.7 : 0.75)), wipe: 1 });
}
