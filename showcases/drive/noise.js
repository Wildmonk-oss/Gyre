// Noise for the driving mode's surfaces. Smooth noise comes from a small texture made once: far quicker to compile than arithmetic, above all on Windows.
import * as THREE from 'three';
let tex = null;
// r: one value per texel, for value noise. g: four layers of it added up, repeating every 16 units.
export function noiseTex() {
  if (tex) return tex; const S = 256, D = new Float32Array(S * S * 4); let s = 77; const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; const L = new Float32Array(S * S); for (let i = 0; i < L.length; i++) L[i] = r();
  const v = (x, y, n, o) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, w = y - j, a = u * u * (3 - 2 * u), b = w * w * (3 - 2 * w), h = (p, q) => L[((q % n + n) % n + o) * S + (p % n + n) % n + o]; return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const p = x / 16, q = y / 16, k = (y * S + x) * 4; D[k] = L[y * S + x]; D[k + 1] = v(p, q, 16, 0) * .5 + v(p * 2, q * 2, 32, 40) * .25 + v(p * 4, q * 4, 64, 90) * .125 + v(p * 8, q * 8, 100, 128) * .0625; }
  tex = new THREE.DataTexture(D, S, S, THREE.RGBAFormat, THREE.FloatType); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true; return tex;
}
export const NZ = `uniform highp sampler2D tNz;
float h1(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n2(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return textureLod(tNz,(i+f+.5)/256.,0.).r; }
float n3(vec3 p){ float i=floor(p.z),f=p.z-i; f=f*f*(3.-2.*f); return mix(n2(p.xy+i*vec2(37.,17.)),n2(p.xy+(i+1.)*vec2(37.,17.)),f); }
float fb(vec2 p){ return textureLod(tNz,p/16.,0.).g; }`;
