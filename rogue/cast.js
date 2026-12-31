// The people, alive: each is one painting per pose with two small patches, eyes shut and mouth moved.
// Everything else is bent out of the painting itself: breath, a turn of the head, hair and cloth in the draught.
import { META } from './people/meta.js';
const W = 895,
  H = 1120,
  DIR = new URL('./people/', import.meta.url),
  CALM = matchMedia('(prefers-reduced-motion:reduce)');
// what moves, in the painting's own pixels: [x, y, wide, tall, how far sideways, how far up, how quick]. neck is where the head turns
const S = {
  odile: {
    neck: [450, 500],
    all: [
      [740, 330, 90, 170, 9, 2, 1.1],
      [800, 580, 90, 150, 12, 4, 0.9],
      [215, 570, 70, 110, 7, 3, 1.3],
    ],
    b: [[160, 265, 95, 95, 0, 16, 2.1]],
  },
  hale: {
    neck: [410, 420],
    all: [
      [60, 900, 130, 280, 12, 0, 0.8],
      [850, 860, 90, 300, 8, 0, 0.9],
    ],
  },
  patron: {
    neck: [440, 440],
    all: [
      [690, 170, 120, 110, 4, 6, 1],
      [840, 960, 110, 240, 8, 0, 0.8],
    ],
    a: [[160, 165, 120, 85, 0, 13, 2.4]],
    glow: {
      a: [
        [460, 236, 46],
        [160, 165, 110],
      ],
      b: [[494, 322, 46]],
      c: [[428, 245, 46]],
    },
  },
  brandt: {
    neck: [500, 400],
    a: [
      [460, 265, 45, 50, 3, 5, 1.7],
      [735, 360, 50, 45, 3, 6, 1.7],
    ],
    b: [
      [390, 285, 45, 40, 3, 5, 1.7],
      [680, 285, 45, 40, -3, 5, 1.7],
    ],
    c: [
      [325, 315, 45, 40, 3, 5, 1.7],
      [595, 315, 45, 40, -3, 5, 1.7],
    ],
  },
  juno: {
    neck: [560, 490],
    all: [
      [190, 170, 200, 130, 10, 14, 1.6],
      [430, 120, 140, 90, 4, 6, 1.6],
      [790, 330, 60, 160, 9, 2, 1.3],
      [420, 400, 40, 90, 5, 0, 1.4],
    ],
  },
  chuy: {
    neck: [520, 390],
    all: [
      [650, 250, 60, 90, 9, 4, 1.7],
      [180, 960, 110, 170, 9, 6, 1.2],
    ],
  },
  mira: {
    neck: [480, 400],
    all: [
      [330, 130, 80, 80, 6, 5, 1.3],
      [640, 230, 55, 120, 6, 0, 1.4],
      [590, 400, 35, 70, 5, 0, 1.6],
    ],
  },
  kaito: {
    neck: [450, 470],
    all: [
      [170, 410, 150, 110, 8, 15, 2.2],
      [320, 130, 90, 90, 4, 3, 1.2],
    ],
  },
  sable: {
    neck: [420, 390],
    all: [
      [110, 930, 110, 330, 14, 0, 0.8],
      [800, 930, 110, 330, 14, 0, 0.7],
    ],
    b: [[590, 610, 110, 90, 0, 9, 2]],
    glow: { b: [[590, 640, 130]] },
  },
  pip: {
    neck: [455, 590],
    all: [
      [330, 260, 80, 70, 4, 3, 1.2],
      [640, 450, 50, 70, 4, 0, 1.4],
    ],
    hop: 'b',
  },
};
// ---------- pictures ----------
const got = new Map(),
  img = (n) =>
    got.get(n) ||
    got
      .set(
        n,
        new Promise((ok, no) => {
          const i = new Image();
          i.decoding = 'async';
          i.onload = () => ok(i);
          i.onerror = () => {
            got.delete(n);
            no(Error(n));
          };
          i.src = new URL(n + '.webp', DIR);
        }),
      )
      .get(n);
const pose = (k) => Promise.all([img(k), img(k + '_blink'), img(k + '_mouth')]);
export const fetchCast = (id) => {
  for (const p of 'abc') pose(`${id}_${p}`).catch(() => {});
};
// ---------- one small painter for all of them ----------
const VS = 'attribute vec2 p;varying vec2 q;void main(){q=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;varying vec2 q;uniform sampler2D A,B,M,P;uniform vec4 rb,rm;uniform float blink,mouth,mix_,t,breath,turn,hop,prev;uniform vec2 neck;uniform vec4 s[6];uniform vec3 v[6];uniform vec3 g[2];uniform vec3 gc;
const vec2 Z=vec2(${W}.,${H}.);
vec4 patch_(sampler2D S,vec4 r,vec2 x){vec2 u=(x-r.xy)/r.zw;return u.x<0.||u.y<0.||u.x>1.||u.y>1.?vec4(0.):texture2D(S,u);}
void main(){vec2 x=q*vec2(${W}.,${H + 60}.)-vec2(0.,60.),o=x;
 float up=1.-smoothstep(420.,1120.,x.y);
 x.y+=breath*7.*up+hop*clamp((1120.-o.y)/300.,0.,1.);
 x.x-=(x.x-neck.x)*breath*.007*exp(-pow((x.y-neck.y-230.)/170.,2.));
 float h=1.-smoothstep(neck.y-120.,neck.y+70.,o.y);vec2 d=x-neck;x+=vec2(-d.y,d.x)*turn*h;
 for(int i=0;i<6;i++){vec2 e=(o-s[i].xy)/s[i].zw;float w=exp(-dot(e,e)),f=t*v[i].z;x+=w*vec2(v[i].x*(sin(f+o.y*.006)+.35*sin(f*2.3+o.x*.01)),v[i].y*sin(f*.93+o.x*.008+1.));}
 vec2 u=x/Z;float in_=step(0.,u.y);u=clamp(u,0.,1.);
 vec4 c=texture2D(A,u);vec4 k=patch_(B,rb,x)*blink;c.rgb=c.rgb*(1.-k.a)+k.rgb*c.a;k=patch_(M,rm,x)*mouth;c.rgb=c.rgb*(1.-k.a)+k.rgb*c.a;
 if(prev>.5)c=mix(texture2D(P,u),c,mix_);
 for(int i=0;i<2;i++){if(g[i].z>0.){vec2 e=(x-g[i].xy)/g[i].z;c.rgb+=gc*c.rgb*exp(-dot(e,e))*(1.-blink)*(.55+.45*sin(t*2.6+float(i)));}}
 gl_FragColor=c*in_;}`;
let G = null,
  dead = false;
function painter() {
  if (G || dead) return G;
  const cv = document.createElement('canvas'),
    gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) {
    dead = true;
    return null;
  }
  const sh = (k, s) => {
      const o = gl.createShader(k);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      return o;
    },
    pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
    console.warn(gl.getProgramInfoLog(pr));
    dead = true;
    return null;
  }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const u = new Proxy({}, { get: (o, n) => (o[n] ??= gl.getUniformLocation(pr, n)) }),
    tex = new Map();
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  ['A', 'B', 'M', 'P'].forEach((n, i) => gl.uniform1i(u[n], i));
  cv.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    G = null;
  });
  return (G = {
    cv,
    gl,
    u,
    use(i, im) {
      gl.activeTexture(gl.TEXTURE0 + i);
      let q = tex.get(im);
      if (!q) {
        if (tex.size > 14) {
          const [k, old] = tex.entries().next().value;
          gl.deleteTexture(old);
          tex.delete(k);
        }
        q = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, q);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
        for (const [k, v] of [
          [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
          [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
          [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        ])
          gl.texParameteri(gl.TEXTURE_2D, k, v);
      } else {
        tex.delete(im);
        gl.bindTexture(gl.TEXTURE_2D, q);
      }
      tex.set(im, q);
    },
  });
}
function paint(c, L, now) {
  const p = painter();
  if (!p) return false;
  const { gl, u, cv } = p,
    w = c.width,
    h = c.height,
    k = `${L.id}_${L.pose}`,
    m = META[k],
    P = S[L.id],
    t = CALM.matches ? 0 : now / 1000,
    still = CALM.matches ? 0 : 1;
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  gl.viewport(0, 0, w, h);
  if (L.old) p.use(3, L.old[0]);
  L.pics.forEach((im, i) => p.use(i, im));
  const f = Math.min(1, (now - L.since) / 170),
    sw = [...(P.all || []), ...(P[L.pose] || [])],
    pts = new Float32Array(24),
    vel = new Float32Array(18),
    gw = P.glow?.[L.pose] || [],
    gl_ = new Float32Array(6);
  sw.slice(0, 6).forEach((q, i) => {
    pts.set(q.slice(0, 4), i * 4);
    vel.set([q[4] * still, q[5] * still, q[6] * 1.5], i * 3);
  });
  for (let i = sw.length; i < 6; i++) pts.set([0, 0, 1, 1], i * 4);
  gw.forEach((q, i) => gl_.set(q, i * 3));
  gl.uniform4fv(u['s[0]'], pts);
  gl.uniform3fv(u['v[0]'], vel);
  gl.uniform3fv(u['g[0]'], gl_);
  gl.uniform3f(u.gc, ...(L.id === 'sable' ? [0.7, 0.35, 1] : [1.1, 0.25, 0.25]));
  gl.uniform4f(u.rb, ...m.blink);
  gl.uniform4f(u.rm, ...m.mouth);
  gl.uniform2f(u.neck, ...P.neck);
  gl.uniform1f(u.t, t);
  gl.uniform1f(u.prev, L.old && f < 1 ? 1 : 0);
  gl.uniform1f(u.mix_, f);
  gl.uniform1f(u.breath, still * (Math.sin(t * 1.75) * 0.5 + 0.12 * Math.sin(t * 0.63)));
  gl.uniform1f(u.turn, still * (0.009 * Math.sin(t * 0.71) + 0.005 * Math.sin(t * 1.33 + 1)) + L.nod * 0.01);
  const land = f < 1 ? Math.sin(f * Math.PI) * 12 * still : 0;
  gl.uniform1f(u.hop, land + (P.hop === L.pose ? still * Math.abs(Math.sin(t * 4.2)) * 13 : 0));
  gl.uniform1f(u.blink, still ? L.lid : 0);
  gl.uniform1f(u.mouth, L.jaw);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (gl.isContextLost()) return false;
  const x = c.getContext('2d');
  x.clearRect(0, 0, w, h);
  x.drawImage(cv, 0, 0);
  return true;
}
// ---------- who is on screen ----------
const now_ = new Map();
let raf = 0; // one life for each person, kept while a screen is rebuilt around them
const life = (id) =>
  now_.get(id) ||
  now_
    .set(id, {
      id,
      pose: null,
      want: 'a',
      pics: null,
      old: null,
      since: 0,
      lid: 0,
      wink: 0,
      next: performance.now() + 1500,
      jaw: 0,
      nod: 0,
      text: '',
      shown: 0,
      at: 0,
      seen: 0,
    })
    .get(id);
function say(L, text, p) {
  if (L.text !== text) {
    L.text = text;
    L.ver = (L.ver || 0) + 1;
    L.shown = CALM.matches ? text.length : 0;
    L.at = performance.now() + 260;
  }
  L.want = p;
}
function change(L) {
  const w = L.want;
  if (L.busy === w || L.pose === w || performance.now() < (L.stuck || 0)) return;
  L.busy = w;
  pose(`${L.id}_${w}`)
    .then((q) => {
      if (L.want !== w) return;
      L.old = L.pics;
      L.pics = q;
      L.pose = w;
      L.since = performance.now();
    })
    .catch(() => {
      if (!L.pics) for (const c of document.querySelectorAll(`canvas.cast[data-who=${L.id}]`)) c.closest('.npc').classList.add('plain');
      L.want = L.pose || w;
      L.stuck = performance.now() + 4000;
    })
    .finally(() => {
      L.busy = null;
    });
}
const SHUT = /[bmp.,!?;: ]/i,
  WIDE = /[aeiouy]/i;
function step(now) {
  raf = 0;
  const L_ = document.querySelectorAll('canvas.cast');
  if (!L_.length) {
    for (const q of now_.values())
      if (now - q.seen > 1500) {
        q.text = '';
        q.shown = 0;
      }
    return;
  }
  for (const c of L_) {
    const L = life(c.dataset.who);
    L.seen = now;
    change(L);
    // lids: a quick close, a short hold, and now and then twice
    if (now > L.next) {
      L.wink = now;
      L.next = now + (Math.random() < 0.2 ? 330 : 1900 + Math.random() * 3600);
    }
    const w = now - L.wink;
    L.lid = w < 45 ? w / 45 : w < 115 ? 1 : w < 175 ? 1 - (w - 115) / 60 : 0;
    // the line, letter by letter, and the mouth that goes with it
    const p = c.closest('.npc')?.querySelector('p');
    let talk = false;
    if (p && L.text) {
      if (now - L.at > 400) L.at = now - 1;
      while (L.shown < L.text.length && now > L.at) {
        const ch = L.text[L.shown++];
        L.at += /[.!?]/.test(ch) ? 300 : ch === ',' || ch === ':' ? 150 : 27;
        if (WIDE.test(ch)) L.open = now + 95;
        else if (SHUT.test(ch)) L.open = Math.min(L.open || 0, now + 25);
      }
      talk = L.shown < L.text.length;
      const s = p.firstChild;
      const v = L.ver + ':' + L.shown;
      if (p.dataset.n !== v) {
        p.dataset.n = v;
        s.textContent = L.text.slice(0, L.shown);
        p.lastChild.textContent = L.text.slice(L.shown);
        p.closest('.npc').classList.toggle('done', !talk);
      }
    }
    L.jaw = talk && now < (L.open || 0) && !CALM.matches ? 1 : 0;
    L.nod += ((talk ? Math.sin(now / 210) : 0) - L.nod) * 0.12;
    if (!L.pics) continue;
    const r = c.clientHeight * Math.min(2, devicePixelRatio || 1),
      h = Math.max(60, Math.min(1180, Math.round(r))),
      wd = Math.round((h * W) / (H + 60));
    if (c.height !== h) {
      c.width = wd;
      c.height = h;
    }
    if (paint(c, L, now)) c.closest('.npc').classList.add('drawn');
  }
  raf = requestAnimationFrame(step);
}
const wake = () => {
  if (!raf) raf = requestAnimationFrame(step);
};
// called for every person put on screen: their line and how they stand
export function enter(id, text, p) {
  const L = life(id);
  say(L, text, p);
  wake();
  setTimeout(wake, 60);
}
export const hurry = (id) => {
  const L = life(id);
  if (L.shown < L.text.length) {
    L.shown = L.text.length;
    wake();
    return true;
  }
  return false;
};
export { W, H };
