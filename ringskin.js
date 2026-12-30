// What a ring is made of. The finishes are the ones the blades have (render.js, surface): this lays the place's own painted material under them,
// years of play on top, and gives the doors, posts and rail a shape that suits it.
import * as THREE from 'three';
const T = v => ({ value: v }), TAU = Math.PI * 2;
const rng = s => () => (s = Math.imul(s ^ s >>> 15, 1 | s), s ^= s + Math.imul(s ^ s >>> 7, 61 | s), ((s ^ s >>> 14) >>> 0) / 4294967296);
const canvas = (n, draw) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, n, n); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; draw(x, n); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };

// One picture of everything that has ever been spun in a bowl. red: hairlines, green: gouges and nicks, blue: where it is rubbed smooth
let bowl_ = null; export const wornBowl = () => bowl_ ||= canvas(1024, (x, n) => {
  const r = rng(77), c = n / 2, R = n / 2 / 1.04, line = (f, steps, col, w) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); for (let i = 0; i <= steps; i++) { const [a, q] = f(i / steps); x[i ? 'lineTo' : 'moveTo'](c + Math.cos(a) * q * R, c + Math.sin(a) * q * R); } x.stroke(); };
  const rub = (q, w, k) => { const g = x.createRadialGradient(c, c, Math.max(0, q - w) * R, c, c, (q + w) * R); g.addColorStop(0, '#000'); g.addColorStop(.5, `rgb(0,0,${k})`); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, n, n); }; rub(.80, .11, 150); rub(.36, .16, 60); { const g = x.createRadialGradient(c, c, 0, c, c, .2 * R); g.addColorStop(0, 'rgb(0,0,170)'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, n, n); }
  for (let i = 0; i < 90; i++) { const a = r() * TAU, q = Math.sqrt(r()) * .95, w = (.03 + r() * .1) * R, px = c + Math.cos(a) * q * R, py = c + Math.sin(a) * q * R, g = x.createRadialGradient(px, py, 0, px, py, w); g.addColorStop(0, `rgb(0,0,${30 + r() * 60 | 0})`); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(px - w, py - w, 2 * w, 2 * w); }
  for (let i = 0; i < 620; i++) { const a = r() * TAU, q = .06 + .92 * Math.pow(r(), .6), s = (.08 + r() * r() * 1.3) * (r() < .5 ? -1 : 1), d = (r() - .5) * .10, k = 50 + r() * r() * 190 | 0; line(t => [a + s * t, q + d * t], 26, `rgb(${k},0,0)`, .7 + r() * .7); }
  for (let i = 0; i < 9; i++) { const p = 3 + (r() * 4 | 0) + r() * .12, a = r() * TAU, m = .42 + r() * .2, b = .22 + r() * .18; line(t => [a + t * TAU * 2.2, Math.min(.97, m + b * Math.cos(p * t * TAU * 2.2))], 420, 'rgb(62,0,0)', .9); }      // the flower a flat tip draws
  for (let i = 0; i < 46; i++) { const a = r() * TAU, q = .2 + .76 * Math.sqrt(r()), s = (.03 + r() * .16) * (r() < .5 ? -1 : 1), d = (r() - .5) * .07; line(t => [a + s * t, q + d * t], 10, `rgb(40,${120 + r() * 130 | 0},0)`, 1.2 + r() * 1.5); }
  for (let i = 0; i < 190; i++) { const a = r() * TAU, q = .3 + .67 * Math.sqrt(r()); x.fillStyle = `rgb(0,${90 + r() * 160 | 0},0)`; x.beginPath(); x.ellipse(c + Math.cos(a) * q * R, c + Math.sin(a) * q * R, .7 + r() * 1.7, .6 + r(), a, 0, TAU); x.fill(); }
});
// and one that repeats, for walls, doors, posts and glass
let tile_ = null; export const wornTile = () => tile_ ||= (() => { const t = canvas(512, (x, n) => {
  const r = rng(9), all = f => { for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { x.save(); x.translate(dx, dy); f(); x.restore(); } };
  for (let i = 0; i < 46; i++) { const px = r() * n, py = r() * n, w = 20 + r() * 80, k = 40 + r() * 90 | 0; all(() => { const g = x.createRadialGradient(px, py, 0, px, py, w); g.addColorStop(0, `rgb(0,0,${k})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - w, py - w, 2 * w, 2 * w); }); }
  for (let i = 0; i < 130; i++) { const px = r() * n, py = r() * n, a = (r() < .7 ? (r() - .5) * .9 : r() * TAU), l = 14 + r() * r() * 190, b = (r() - .5) * l * .35, k = 60 + r() * r() * 195 | 0, w = .7 + r() * .8, ex = Math.cos(a) * l, ey = Math.sin(a) * l; all(() => { x.strokeStyle = `rgb(${k},0,0)`; x.lineWidth = w; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + ex / 2 - ey / l * b, py + ey / 2 + ex / l * b, px + ex, py + ey); x.stroke(); }); }
  for (let i = 0; i < 70; i++) { const px = r() * n, py = r() * n, a = r() * TAU, s = 1.2 + r() * r() * 7, k = 110 + r() * 145 | 0, m = 5 + (r() * 3 | 0), q = Array.from({ length: m }, () => .55 + r() * .6); all(() => { x.fillStyle = `rgb(0,${k},0)`; x.beginPath(); q.forEach((v, j) => x[j ? 'lineTo' : 'moveTo'](px + Math.cos(a + j / m * TAU) * v * s, py + Math.sin(a + j / m * TAU) * v * s * .7)); x.fill(); }); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();

// a height painted on, turned into a slope: h in centimetres
const BUMP = `vec3 rBump(vec3 n,float h){ vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), a=cross(sy,n), b=cross(n,sx); float d=dot(sx,a); vec2 g=clamp(vec2(dFdx(h),dFdy(h)),-.03,.03); return normalize(abs(d)*n-sign(d)*(g.x*a+g.y*b)); }`;
const DOORS = {
  planks: 'float w=1.2, f=fract(q.x/w), id=floor(q.x/w), e=min(f,1.-f)*w, gv=smoothstep(.075,.02,e); c*=(.80+.36*nh(vec3(id,3.,1.)))*(1.-.62*gv); rH-=gv*.05; float ny=min(abs(q.y-.34),abs(q.y-uTall+.42)), nl=smoothstep(.115,.075,length(vec2((f-.5)*w,ny))); c=mix(c,vec3(.10,.09,.09),nl); rH+=nl*.03; float br=smoothstep(.02,.05,.20-abs(abs(q.y-uTall*.5)-uTall*.5+.38)); c*=1.-.18*br;',
  shutter: 'float s=fract(q.y/.40), k=sin(s*3.1416); c*=.58+.55*k; rH+=.055*k; float j=abs(fract(q.x/5.2)-.5)*5.2, gd=smoothstep(.16,.12,abs(j-2.45)); c=mix(c,c*.55,gd); rH+=gd*.05;',
  plate: 'vec2 g=vec2(fract(q.x/2.4)*2.4,q.y); float e=min(g.x,2.4-g.x), gv=smoothstep(.06,.015,e); c*=1.-.6*gv; rH-=gv*.04; vec2 rv=vec2(min(abs(g.x-.26),abs(2.14-g.x)),min(abs(g.y-.36),abs(g.y-uTall+.42))); float b=smoothstep(.13,.07,length(rv)); c=mix(c,c*1.5+.05,b); rH+=b*.05;',
  bars: 'float f=abs(fract(q.x/.86)-.5)*.86, b=smoothstep(.25,.20,f), x=max(smoothstep(.17,.12,abs(q.y-uTall*.30)),smoothstep(.17,.12,abs(q.y-uTall*.72))), s=max(b,x); c*=mix(.10,1.05,s); rH+=.05*s; paintOn*=.25+.75*s; float rv=smoothstep(.12,.07,length(vec2(f,min(abs(q.y-uTall*.30),abs(q.y-uTall*.72))))); c=mix(c,c*1.6+.04,rv);',
  block: '',
};
// m: something that already has a blade's finish. map: the place's painting of what it is made from; mix: how much of the colour is the painting's
// uv: read the painting along the piece's own uv, times this many centimetres. round: a wall that goes round the ring. deep: darker toward the bottom of a pit
export function fitted(m, { map, mix = 1, scale = 9, uv = 0, round = false, deep = 0, wear = 1, under = '#d8d2c8', bump = .05, door = null, tall = 3, paint = '#ffffff', tint = '#ffffff', lift = 1 }) {
  const base = m.onBeforeCompile, key = m.customProgramCacheKey(), u = { uMade: T(map), uWornT: T(wornTile()), uMx: T(mix), uSc: T(scale), uUv: T(uv), uDeep: T(deep), uWr: T(wear), uUnder: T(new THREE.Color(under)), uBp: T(bump), uTall: T(tall), uPaint: T(new THREE.Color(paint)), uTint: T(new THREE.Color(tint).multiplyScalar(lift)) };
  m.onBeforeCompile = sh => {
    base(sh); Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('varying vec3 vO;', `varying vec3 vO; ${uv ? 'varying vec2 vRu;' : ''}`).replace('vO=position;', `vO=position; ${uv ? 'vRu=uv;' : ''}\n#ifdef USE_INSTANCING\n vO+=instanceMatrix[3].xyz;\n#endif\n`);
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', `uniform sampler2D uMade,uWornT; uniform float uMx,uSc,uUv,uDeep,uWr,uBp,uTall; uniform vec3 uUnder,uPaint,uTint; ${uv ? 'varying vec2 vRu;' : ''} float rH=0.,rW=0.,rGlow=1.; ${BUMP}\nvoid main() {`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 fq=normalize(cross(dFdx(vO),dFdy(vO))), c=diffuseColor.rgb; float paintOn=1.; vec2 q=${uv ? 'vRu*uUv' : `abs(fq.z)>.6?vO.xy:${round ? 'vec2(atan(vO.y,vO.x)*20.,vO.z)' : '(abs(fq.x)>abs(fq.y)?vO.yz:vO.xz)'}`}, dx=dFdx(q), dy=dFdy(q); ${round ? 'dx.x-=floor(dx.x/125.664+.5)*125.664; dy.x-=floor(dy.x/125.664+.5)*125.664;' : ''} dx=clamp(dx,-4.,4.); dy=clamp(dy,-4.,4.);
          vec3 md=textureGrad(uMade,q/uSc,dx/uSc,dy/uSc).rgb, w=textureGrad(uWornT,q/8.+.31,dx/8.,dy/8.).rgb; float lm=dot(md,vec3(.3,.55,.15)); c=mix(c*(.62+.95*sqrt(lm)),md*uTint,uMx); rH=sqrt(lm)*uBp;
          ${door ? `{ ${DOORS[door]} } float st=fract((q.x+q.y*.7)/2.3), bd=smoothstep(.0,.035,st)*smoothstep(.52,.485,st), band=smoothstep(.20,.215,q.y/uTall)*smoothstep(.80,.785,q.y/uTall), on=bd*band*paintOn*(1.-.9*smoothstep(.26,.58,w.b*.9+w.g*.8+w.r*.35)); c=mix(c,uPaint*(.50+.85*sqrt(lm)),on*.84); rGlow=.06+.94*bd*band;` : ''}
          float k=uWr*clamp(w.r*.42+w.g*.62,0.,1.); c=mix(c,uUnder*(.55+.5*lm),k); c*=1.-.16*uWr*w.b; rW=k*.22-.10*uWr*w.b; rH-=w.g*.02*uWr; c*=mix(1.,.34+.66*smoothstep(-5.2,1.6,vO.z),uDeep); diffuseColor.rgb=c; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+rW,.10,1.);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=rBump(normal,rH);');
    if (door) sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=rGlow;');
  };
  m.customProgramCacheKey = () => key + 'fit' + (uv ? 'u' : round ? 'r' : 'b') + (door || ''); return m;
}

// Glass that has been here a while: clear when you look straight through it, brighter where it turns away, hazed and scratched low down where tops strike it,
// and a line cut round it near the top. It rides on whatever the glass already did (the ripple)
export function aged(m, top, tint, k = 1) {
  const base = m.onBeforeCompile, key = m.customProgramCacheKey(), u = { uWornT: T(wornTile()), uGt: T(new THREE.Color(tint)), uGk: T(k), uGz: T(top) };
  m.onBeforeCompile = sh => {
    base(sh); Object.assign(sh.uniforms, u); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vG; uniform sampler2D uWornT; uniform vec3 uGt; uniform float uGk,uGz;').replace('#include <opaque_fragment>', `
      { float nv=abs(dot(normalize(normal),normalize(vViewPosition))), fr=pow(1.-nv,2.4), an=atan(vG.y,vG.x); vec2 q=vec2(an*20.,vG.z), dx=dFdx(q), dy=dFdy(q); dx.x-=floor(dx.x/125.664+.5)*125.664; dy.x-=floor(dy.x/125.664+.5)*125.664; vec3 w=textureGrad(uWornT,q/10.,dx/10.,dy/10.).rgb;
        float low=smoothstep(uGz-.2,uGz-3.4,vG.z), sc=(w.r*(.25+.75*low)+w.g*.55*low)*uGk, pz=fwidth(vG.z), cut=1.-smoothstep(.03,.03+pz*1.4,abs(vG.z-uGz+.55)); float tk=abs(fract(an*36./6.28319)-.5)*6.28319/36.*20.; cut=max(cut,(1.-smoothstep(.04,.04+fwidth(tk)*1.4,tk))*step(abs(vG.z-uGz+.78),.16));
        outgoingLight+=uGt*(fr*.12*uGk+cut*.10)+vec3(.80,.86,.92)*sc*.30; diffuseColor.a=clamp(diffuseColor.a+.08*uGk+fr*.18*uGk+sc*.24+w.b*low*.07*uGk+cut*.16*uGk,0.,.72); }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => key + 'aged'; return m;
}

// paint on the floor of a pocket, walked over for years
export function flaked(m) {
  m.onBeforeCompile = sh => { sh.uniforms.uWornT = T(wornTile()); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xy;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vP; uniform sampler2D uWornT;').replace('#include <map_fragment>', '#include <map_fragment>\n vec3 fw=texture2D(uWornT,vP/9.).rgb; diffuseColor.rgb*=.72+.10*fw.b; diffuseColor.a*=1.-.80*smoothstep(.22,.58,fw.b*.85+fw.g*.9+fw.r*.45);'); };
  m.customProgramCacheKey = () => 'flaked'; return m;
}

// ---- shapes ----
const lathe = (P, n = 24) => new THREE.LatheGeometry(P.map(p => new THREE.Vector2(p[0], p[1])), n).rotateX(Math.PI / 2);
// a post h tall standing on z 0: [what it is cut from, what is fixed to it]
export const POSTS = {
  log: h => [lathe([[.44, 0], [.41, h * .5], [.42, h - .12], [.36, h], [0, h + .02]], 14), [lathe([[.42, h * .74], [.49, h * .75], [.49, h * .87], [.42, h * .88]], 14), lathe([[.43, .16], [.50, .18], [.50, .40], [.43, .42]], 14)]],
  bollard: h => [lathe([[.48, 0], [.46, h - .42], [.40, h - .14], [.24, h + .02], [0, h + .06]]), [lathe([[.465, h * .52], [.49, h * .53], [.485, h * .70], [.46, h * .71]])]],
  pole: h => [lathe([[.31, 0], [.31, h - .1], [0, h - .1]]), [lathe([[.31, 0], [.47, .02], [.47, .22], [.34, .34]]), lathe([[.31, h - .42], [.42, h - .34], [.44, h - .12], [.30, h + .08], [0, h + .14]])]],
  pillar: h => { const b = new THREE.BoxGeometry(.72, .72, h).translate(0, 0, h / 2), c = new THREE.CylinderGeometry(.18, .66, .3, 4, 1).rotateX(Math.PI / 2).rotateZ(Math.PI / 4).translate(0, 0, h + .13), k = new THREE.BoxGeometry(.94, .94, .16).translate(0, 0, h - .06), f = new THREE.BoxGeometry(.90, .90, .2).translate(0, 0, .1); return [b, [k, c, f]]; },
  crystal: h => [lathe([[.40, 0], [.46, h * .55], [.0, h + .55]], 6), [lathe([[.62, 0], [.50, .22], [.40, .24]], 6)]],
};
const cyl = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n).rotateX(Math.PI / 2);
// one tooth of the rail, as big as the plain one whatever it looks like
export const TOOTH = { gear: () => new THREE.BoxGeometry(.13, .11, .44), peg: () => lathe([[.080, -.22], [.080, .17], [.045, .235], [0, .24]], 7), bolt: () => cyl(.082, .082, .42, 6), stud: () => cyl(.028, .10, .48, 4), bead: () => new THREE.SphereGeometry(.105, 8, 6).scale(1, 1, 1.9) };

// ---- the bowl: added to the floor's own shader (render.js, floorShader) when the ring has a fit ----
export const BOWL = {
  head: `uniform sampler2D uWornB,uWornT; uniform float uWornS,uGloss; uniform int uFin; uniform vec3 uUnder; float bH=0.,bR=0.,bM=0.; ${BUMP}`,
  color: `if(uFin>0){ vec3 wb=texture2D(uWornB,vW.xy*uWornS+.5).rgb, wt=texture2D(uWornT,vW.xy/13.).rgb; float lm=sqrt(dot(texture2D(uMade,vW.xy/24.).rgb,vec3(.3,.55,.15))), pw=fwidth(rr); bH=lm*.055;
        if(uFin==1){ float g=vn(vec2(vW.x*9.+vn(vW.xy*.7)*3.,vW.y*.8)); diffuseColor.rgb*=.90+.18*g; bR+=(g-.5)*.12; }
        else if(uFin==2){ float t=vn(vec2(rr*26.,2.)), t2=vn(vec2(rr*90.,7.))*(1.-smoothstep(.004,.03,pw)); diffuseColor.rgb*=.92+.14*t+.05*t2; bR+=(t-.5)*.22+(t2-.5)*.12; bM=.55; }
        else if(uFin==3){ float p=smoothstep(.70,.86,vn(vW.xy*6.5)), f=vn(vW.xy*19.); diffuseColor.rgb*=(.93+.14*f)*(1.-.22*p); bH-=p*.012; bR+=.10*p; }
        else if(uFin==5){ vec2 k=floor(vW.xy*.9+vn(vW.xy*.35)*3.); float h=h21(k); diffuseColor.rgb*=.84+.34*h; bR+=(h-.5)*.24; }
        float line=clamp(wb.r*.62+wt.r*.22,0.,1.), nick=clamp(wb.g+wt.g*.35,0.,1.); diffuseColor.rgb=mix(diffuseColor.rgb,uUnder,line*.34+nick*.42); diffuseColor.rgb*=1.-.13*wb.b*(1.-line); bR+=line*.18+nick*.12-wb.b*.16; bH-=nick*.018+line*.004; }`,
  rough: 'if(uFin>0){ roughnessFactor=clamp(uGloss+(gr.b-.5)*.16+bR-clamp(tr.a,0.,1.)*.16*uWear,.12,1.); }',
  metal: 'if(uFin>0) metalnessFactor=max(metalnessFactor,bM);',
  normal: 'if(uFin>0&&uCz<=0.) normal=rBump(normal,bH);',
};
