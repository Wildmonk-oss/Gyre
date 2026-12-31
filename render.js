import * as THREE from 'three';
import { Rim, pack, unpack } from './scars.js';
import { trimPatches, trimOn } from './trim.js';
import { CORES, TIPS, build, N, METALS, RIMS, bore } from './parts.js';
import { coverGeometry } from './cover.js';
import { plan, drawPlates } from './plates.js';
import { fitted, aged, wornBowl, wornTile, POSTS, TOOTH, BOWL } from './ringskin.js';
import { drawBody, drawBase, drawAssist, drawBit, TEETH } from './body.js';
const S = 100, TAU = Math.PI * 2, V3 = THREE.Vector3;           // scene unit = 1 cm
const MAXT = 6;

// ---------- shared shader bits ----------
const FS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false;
const qScene = new THREE.Scene(); qScene.add(quad); const qCam = new THREE.Camera();
const fsm = (u, f, o = {}) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: FS, fragmentShader: f, depthTest: false, depthWrite: false, ...o });
const T = v => ({ value: v });

function studio(renderer, mood, sky, size) {
  // a small photographic studio: strip lights and soft boxes around a dark room, or around a photograph of a real one
  const sc = new THREE.Scene(), box = new THREE.BoxGeometry(1, 1, 1);
  const add = (c, i, sx, sy, sz, x, y, z) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.scale.set(sx, sy, sz); m.position.set(x, y, z); sc.add(m); return m; };
  const room = add(mood.room, 1, 40, 40, 24, 0, 0, 6); room.material.side = THREE.BackSide; if (sky) { room.visible = false; const s = new THREE.Mesh(new THREE.SphereGeometry(30, 48, 24), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, color: new THREE.Color(mood.room).lerp(new THREE.Color('#ffffff'), .8).multiplyScalar(mood.sky ?? .3) })); s.rotation.x = Math.PI / 2; s.position.z = 4; sc.add(s); }
  add('#ffffff', 11, 9, 5, .2, 2, 3, 13); add('#ffffff', 5, .3, 14, 2.4, -16, 0, 7); add(mood.rim, 9, 12, .3, 1.2, 4, 17, 8); add('#ffffff', 6, .3, 9, 6, 17, -6, 6); add('#dfe8f5', .9, 26, 26, .2, 0, 0, 16);
  add('#ffffff', 16, .8, 8, .2, -6, -2, 13); add(mood.fill, 3, 14, .3, 3, -3, -18, 5); add(mood.floor, .42, 30, 30, .2, 0, 0, -3);
  const p = new THREE.PMREMGenerator(renderer), rt = p.fromScene(sc, size > 256 ? .006 : .015, .1, 100, { size }); p.dispose(); sc.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); rt.texture.userData.of = rt; return rt.texture;      // the light belongs to a render target, and only that can give its memory back
}

// ---------- meshes for one top ----------
// ---- surfaces ----
// Every solid gets a real-world finish computed in its own space, so it stays put while the part turns: moulding grain on plastic, casting skin,
// lathe rings, brushing or oxide on metal. uAge (0 new, 1 veteran) adds scratches, rubbed high spots and grime in the low ones.
const FIN = { plastic: 0, cast: 1, turned: 2, brushed: 3, oxide: 4, crystal: 5, rubber: 6, frosted: 7, wood: 8, marble: 9, stone: 10, weave: 11, jewel: 12, plated: 13 }, OF = { magnesium: 'cast', aluminium: 'brushed', titanium: 'turned', zinc: 'cast', steel: 'turned', brass: 'turned', copper: 'oxide', lead: 'cast', carbide: 'brushed', tungsten: 'cast', uranium: 'oxide', gold: 'turned', osmium: 'crystal', silver: 'turned', platinum: 'turned', nickel: 'brushed', castiron: 'cast', tin: 'cast', bell: 'turned', bismuth: 'crystal', magnet: 'plastic', gallium: 'plastic', nitinol: 'brushed', glassy: 'plastic', tempered: 'plastic', porcelain: 'plastic', marble: 'marble', concrete: 'stone', emery: 'stone', graphite: 'cast', sugar: 'plastic', amber: 'plastic', bone: 'cast', wax: 'plastic', aerogel: 'frosted', cork: 'stone', carbonf: 'weave', superball: 'plastic', sorbo: 'rubber', cobalt: 'turned', chromium: 'plastic', blued: 'brushed', damascus: 'brushed', rosegold: 'turned', verdigris: 'oxide', shakudo: 'turned', niobium: 'brushed', redbrass: 'turned', tantalum: 'crystal', ruby: 'plastic', jade: 'marble', obsidian: 'plastic', zirconium: 'turned', ferro: 'cast', rust: 'oxide', glass: 'plastic', ceramic: 'plastic', flint: 'crystal', diamond: 'plastic', ice: 'frosted', chocolate: 'plastic', acrylic: 'plastic', oak: 'wood', abs: 'plastic' };
const NOISE = `float nh(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
  float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(nh(i),nh(i+vec3(1,0,0)),f.x),mix(nh(i+vec3(0,1,0)),nh(i+vec3(1,1,0)),f.x),f.y),mix(mix(nh(i+vec3(0,0,1)),nh(i+vec3(1,0,1)),f.x),mix(nh(i+vec3(0,1,1)),nh(i+vec3(1,1,1)),f.x),f.y),f.z); }
  // the far side of a cut stone: a sheet of flat facets, each tipped its own way. xyz: which way this one faces, w: how near its edge
  vec4 cut(vec2 p,float sd){ vec2 c=floor(p),f=p-c,id=c; float a=9.,b=9.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 g=vec2(float(x),float(y)); vec2 h=vec2(nh(vec3(c+g,sd)),nh(vec3(c+g,sd+5.))); float d=length(g+h-f); if(d<a){ b=a; a=d; id=c+g; } else b=min(b,d); }
    float t=nh(vec3(id,sd+11.))*6.2831853, k=.25+.55*nh(vec3(id,sd+17.)); return vec4(normalize(vec3(cos(t)*k,sin(t)*k,1.)),1.-smoothstep(.0,.10,b-a)); }
  // thin random scratches: cells of rotated lines, more of them as wear grows
  float scr(vec2 p,float amt,float sd){ float s=0.; for(int k=0;k<4;k++){ float a=float(k)*1.27+sd; vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*p*(1.1+.5*float(k)); vec2 c=floor(q); float h=nh(vec3(c,sd+float(k)*7.)); if(h<amt){ vec2 f=fract(q); float bend=(h*13.-floor(h*13.)-.5)*.5; float d=abs(f.y-(.2+.6*fract(h*37.))-bend*f.x*(1.-f.x)); s=max(s,(1.-smoothstep(.006,.026,d))*smoothstep(0.,.18,f.x)*smoothstep(1.,.7,f.x)*(.4+.6*fract(h*91.))); } } return s; }`;
export function surface(m, kind, age, seed = 0, gain = 1, rim = null) {
  const k = FIN[kind]; m.userData.age = age; m.onBeforeCompile = sh => {
    sh.uniforms.uAge = age; sh.uniforms.uSeed = { value: seed }; sh.uniforms.uGain = { value: gain }; sh.uniforms.uBurn = m.userData.burn || { value: 0 }; if (rim) Object.assign(sh.uniforms, rim.u); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;' + (rim ? ' vNo=normal;' : '')); if (rim) sh.vertexShader = sh.vertexShader.replace('varying vec3 vO;', 'varying vec3 vO,vNo;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO; uniform float uAge,uSeed,uGain,uBurn; uniform mat3 normalMatrix; ${rim ? 'varying vec3 vNo; uniform sampler2D uRn,uRc; uniform vec2 uZ; uniform vec4 uHot; uniform vec3 uFresh,uBase; uniform float uRb;' : ''} ${NOISE}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 sp=vO+uSeed*3.7; float rad=length(vO.xy), ang=atan(vO.y,vO.x), big=n3(sp*2.3), mid=n3(sp*9.), fin=n3(sp*46.), px=length(fwidth(vO)); float near=1.-smoothstep(.004,.03,px); float sc=scr(vO.xy+vO.z*.7,.10+.75*uAge,uSeed)*uAge; float dRough=0.; vec3 dN=vec3(0.);
        vec3 fn=cross(dFdx(vO),dFdy(vO)); float cv=length(fn.xy)>.8*length(fn)?0.:rad;      // tool marks run round the side at one height, and round the top at one radius
        ${k === 0 || k === 7 ? `dRough=(fin-.5)*.10+(mid-.5)*.08; dN=(vec3(n3(sp*60.),n3(sp*60.+9.),n3(sp*60.+21.))-.5)*.10*near;
          diffuseColor.rgb*=.97+.06*big; float hi=smoothstep(.5,.95,n3(sp*5.)+.25*n3(sp*21.)-.12)*uAge; diffuseColor.rgb=mix(diffuseColor.rgb,min(diffuseColor.rgb*1.2+.22,vec3(.95)),clamp(sc*.95+hi*.22,0.,1.)); dRough+=sc*.25+uAge*.12;
          float grime=smoothstep(.45,.85,big*.6+mid*.55)*uAge; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.34,.31,.28),grime*.72);` : ''}
        ${k === 12 ? `vec3 gem=diffuseColor.rgb; float gl=dot(gem,vec3(.3,.6,.1)), veil=smoothstep(.50,.78,n3(vec3(sp.x*1.7+sp.z,sp.y*1.7,sp.z*3.)+mid*.35)); gem=max(mix(vec3(gl),gem,1.35),vec3(.010)); diffuseColor.rgb=gem*mix(.50,.60,veil)+sc*.06; dRough=sc*.12+(mid-.5)*.05;` : ''}
        ${k === 9 ? `float v1=abs(n3(vO*2.1+uSeed+n3(vO*5.)*1.4)-.5), v2=abs(n3(vO*4.6+uSeed*2.+n3(vO*9.))-.5); float ve=smoothstep(.07,.0,v1)+.5*smoothstep(.04,.0,v2); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.25,.28),clamp(ve,0.,1.)*.62); dRough=ve*.08;` : ''}
        ${k === 10 ? `float nf=1.-smoothstep(.001,.008,px); float g1=n3(vO*22.+uSeed), g2=n3(vO*64.+uSeed), pt=smoothstep(.74,.86,n3(vO*15.+3.)); diffuseColor.rgb*=.72+.42*g1; diffuseColor.rgb*=mix(1.,.55+.9*g2,near); diffuseColor.rgb*=1.-.5*pt; dRough=(g2-.5)*.1; dN=(vec3(g2,n3(vO*64.+9.),0.)-.5)*.5*nf;` : ''}
        ${k === 11 ? `vec2 wv=vec2(ang*rad*9.,vO.z*9.); if(length(cross(dFdx(vO),dFdy(vO)).xy)<.8*length(cross(dFdx(vO),dFdy(vO)))) wv=vO.xy*9.; vec2 ce=floor(wv), fr=fract(wv); float tw=mod(ce.x+ce.y,4.)<2.?1.:0.; float th=tw>.5?fr.x:fr.y; float sh=.55+.75*sin(th*3.1416); diffuseColor.rgb*=mix(1.,sh*(tw>.5?1.35:.8),mid); dRough=(tw-.5)*.10; dN=(tw>.5?vec3(cos(th*3.1416),0.,0.):vec3(0.,cos(th*3.1416),0.))*.12*mid;` : ''}
        ${k === 8 ? `float gr=vO.x*7.+n3(vO*vec3(.8,.5,.6)+uSeed)*3.2, rg=fract(gr); float ln=smoothstep(.0,.55,rg)*smoothstep(1.,.8,rg), po=smoothstep(.72,.9,n3(vec3(vO.x*60.,vO.y*3.,vO.z*3.))); diffuseColor.rgb*=.72+.36*ln; diffuseColor.rgb*=1.-.45*po*near; dRough=(ln-.5)*.1+po*.12; dN=vec3((ln-.5)*.12,0.,0.)*near; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.55,.5,.46),uAge*.5*mid);` : ''}
        ${k === 6 ? `dRough=(fin-.5)*.08; diffuseColor.rgb*=.9+.2*mid; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.33,.32),uAge*.35*smoothstep(.4,.8,mid));` : ''}
        ${k === 1 ? `float flow=n3(vec3(sp.x*3.,sp.y*3.,sp.z*14.)+mid*.8), ff=n3(sp*150.), nf=1.-smoothstep(.001,.008,px); dRough=(mid-.5)*.08+(flow-.5)*.08+(fin-.5)*.07+(ff-.5)*.12*nf; dN=((vec3(n3(sp*30.),n3(sp*30.+9.),n3(sp*30.+21.))-.5)*.045+(vec3(ff,n3(sp*150.+9.),n3(sp*150.+21.))-.5)*.06*nf)*uGain; diffuseColor.rgb*=.95+.05*mid+.03*fin; float pit=smoothstep(.87,.93,n3(sp*46.+3.))*nf; diffuseColor.rgb*=1.-.28*pit; dRough+=.22*pit;` : ''}
        ${k === 2 ? `float nf=1.-smoothstep(.001,.008,px), ring=n3(vec3(cv*95.,uSeed,vO.z*95.)), r2=n3(vec3(cv*420.,uSeed+4.,vO.z*420.+ang*.6)); dRough=(ring-.5)*.12+(big-.5)*.06+(r2-.5)*.07*nf; vec3 ax=normalize(vec3(vO.xy/max(rad,.01)*.6,.8)); dN=ax*((ring-.5)*.05*near+(r2-.5)*.045*nf); diffuseColor.rgb*=.96+.05*ring+.03*r2*nf;` : ''}
        ${k === 3 ? `float nf=1.-smoothstep(.001,.008,px), br=n3(vec3(ang*5.,cv*110.,vO.z*110.)), b2=n3(vec3(ang*9.,cv*380.,vO.z*380.)); dRough=(br-.5)*.14+(b2-.5)*.12*nf; dN=vec3(vO.xy/max(rad,.01)*.5,.8)*((br-.5)*.06*near+(b2-.5)*.09*nf); diffuseColor.rgb*=.95+.08*br;` : ''}
        ${k === 4 ? `float ox=smoothstep(.35,.75,big*.55+mid*.5+uAge*.15); dRough=ox*.24+(fin-.5)*.10; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.55,.46,.42)+vec3(.0,.01,.02)*big,ox*.75); dN=(vec3(fin)-.5)*.08*near;` : ''}
        ${k === 5 ? `vec3 cc=floor(sp*7.); float cr=nh(cc); dRough=(cr-.5)*.20; dN=(vec3(nh(cc+3.),nh(cc+5.),nh(cc+7.))-.5)*.14; diffuseColor.rgb*=.86+.26*cr;` : ''}
        ${k > 0 && k < 6 ? `diffuseColor.rgb=mix(diffuseColor.rgb,min(diffuseColor.rgb*1.35+.05,vec3(1.)),sc*.8); dRough+=sc*.12; float dull=smoothstep(.4,.8,big*.7+fin*.35)*uAge; diffuseColor.rgb*=1.-.28*dull; dRough+=dull*.16; dRough*=1.5; dN*=1.9;` : ''}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+dRough,.06,1.);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+normalMatrix*dN+normalMatrix*vec3(sc*.12,-sc*.1,0.));');
    if (rim) sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', `
        // the unrolled side: relief, freshly cut metal, heat colours and metal smeared off the other top
        vec2 rv=vec2(ang/6.2831853,(vO.z-uZ.x)/(uZ.y-uZ.x)); vec2 gx=vec2(dFdx(rv.x),dFdy(rv.x)); gx-=floor(gx+.5); vec2 dx1=vec2(gx.x,dFdx(rv.y)), dy1=vec2(gx.y,dFdy(rv.y)); float sideW=smoothstep(.25,.6,length(vNo.xy)); float bw=smoothstep(.45,.75,length(vNo.xy)); diffuseColor.rgb*=mix(vec3(1.),uBase/max(texture2D(map,vMapUv).rgb,vec3(.02)),bw);
        vec4 rn=textureGrad(uRn,rv,dx1,dy1), rc=textureGrad(uRc,rv,dx1,dy1); vec2 sl=(rn.xy*255.-128.)/170.*sideW; vec3 tg=vec3(-vO.y,vO.x,0.)/max(rad,.01); dN*=1.-.85*rn.a*sideW; dN-=(tg*sl.x+vec3(0.,0.,1.)*sl.y)*1.35;
        diffuseColor.rgb=mix(diffuseColor.rgb,uFresh*(.9+.2*rn.b),rn.a*sideW*.85); diffuseColor.rgb=mix(diffuseColor.rgb,pow(rc.rgb,vec3(2.2)),rc.a*sideW); dRough+=(rn.b*255.-128.)/255.*.62*sideW; dRough+=rc.a*sideW*.18;
      #include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,uRb,bw);`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if(uHot.w>.001){ float da=ang-uHot.x; da-=floor(da/6.2831853+.5)*6.2831853; vec2 hd=vec2(da*rad,vO.z-uHot.y)/uHot.z; float g=exp(-dot(hd,hd))*uHot.w; totalEmissiveRadiance+=vec3(9.,2.6,.45)*g*g; }`);
    // coloured plastic, cut like a stone but moulded and a little milky. Most of what you see is its own colour; uMilk is how much still comes from inside: light goes in, bends, bounces twice off the facets underneath and comes back out dyed, split a little into its colours
    if (k === 12) {
      sh.vertexShader = sh.vertexShader.replace('varying vec3 vO;', 'varying vec3 vO; attribute vec3 gA,gE; attribute vec2 gB; varying vec3 vGA,vGE; varying vec2 vGB;').replace('vO=position;', 'vO=position; vGA=gA; vGB=gB; vGE=gE;');
      sh.fragmentShader = sh.fragmentShader.replace('uniform float uAge', 'uniform float uGem,uMilk; varying vec3 vGA,vGE; varying vec2 vGB; uniform float uAge').replace('#include <emissivemap_fragment>', `
        { mat3 toO=transpose(normalMatrix); vec3 oN=normalize(toO*normal), oV=normalize(toO*normalize(vViewPosition)), rd=refract(-oV,oN,.60); float nv=clamp(dot(oN,oV),0.,1.);
          vec3 n1,n2; float id, rim=0.;
          if(vGB.x>0.){ float ca=cos(vGA.z), sa=sin(vGA.z); vec3 h=vO+rd*(.55*min(vGB.x,vGB.y)/max(.35,abs(rd.z))); vec2 q=h.xy-vGA.xy; q=vec2(q.x*ca+q.y*sa,q.y*ca-q.x*sa)/vGB; float R=length(q), th=atan(q.y,q.x);
            float m=R>.52?16.:8., sec=floor(th*m/6.2831853+(R>.52?0.:.5)), am=(sec+(R>.52?.5:0.))*6.2831853/m; vec2 d=normalize(vec2(cos(am),sin(am))/vGB); d=vec2(d.x*ca-d.y*sa,d.x*sa+d.y*ca); float t=R>.52?.72:.64;
            if(R<.17){ n1=vec3(d*.12,-.99); n2=n1; } else { n1=vec3(d*t,-sqrt(1.-t*t)); n2=vec3(-d*t,-sqrt(1.-t*t)); } id=nh(vec3(sec,m,floor(vGA.x*9.)+uSeed)); rim=smoothstep(.6,1.1,R); }
          else { vec4 c1=cut((vO+rd*.4).xy*2.6+uSeed,1.); n1=vec3(c1.xy,-c1.z); n2=vec3(-c1.xy*.8,-c1.z); id=nh(floor(c1.xyz*97.)); }
          vec3 b=reflect(reflect(rd,normalize(n1)),normalize(n2)); b.z=abs(b.z); vec3 lit=vec3(.35);
          #if defined(USE_ENVMAP) && defined(ENVMAP_TYPE_CUBE_UV)
            vec3 w=envMapRotation*inverseTransformDirection(normalize(normalMatrix*b),viewMatrix), sp3=envMapRotation*inverseTransformDirection(normalize(normalMatrix*vec3(b.y,-b.x,b.z*.4)),viewMatrix)*.07;
            lit=vec3(textureCubeUV(envMap,normalize(w+sp3),.05).r,textureCubeUV(envMap,w,.05).g,textureCubeUV(envMap,normalize(w-sp3),.05).b);
          #endif
          float lm=dot(lit,vec3(.33)); lit*=smoothstep(.15,2.2,lm)*1.25/(1.+.20*lm); float on=.12+1.5*id*id;
          float top=max(gem.r,max(gem.g,gem.b)); vec3 hue=gem/max(top,.02), deep=gem*mix(hue,hue*hue,.4)*.62, clear=gem*mix(hue,vec3(1.),.35);
          vec3 inside=deep*(.12+.75*id+.45*rim)+clear*lit*on*uGem+mix(gem,vec3(1.),.35)*smoothstep(2.,5.5,lm)*id*id*.6;
          float e=0.; if(vGB.x>0.){ vec3 g=vGE/max(fwidth(vGE),vec3(1e-4)); e=(1.-smoothstep(.2,1.3,min(g.x,min(g.y,g.z))))*(1.-smoothstep(.05,.22,px)); }
          totalEmissiveRadiance+=(inside*(.55+.45*nv)+gem*.22*pow(max(0.,1.-nv),2.))*uMilk+mix(gem,vec3(1.),.22)*e*.07; }
      #include <emissivemap_fragment>`);
    }
    if (k === 12) { sh.uniforms.uGem = { value: m.userData.gem ?? .5 }; sh.uniforms.uMilk = { value: m.userData.milk ?? .3 }; }
    if (!rim) sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if(uBurn>.001){ float nb=n3(vO*vec3(.9,.9,.5)), q=uBurn*clamp(smoothstep(3.2,-5.2,vO.z)*1.15+nb*.95-.62,0.,1.); totalEmissiveRadiance+=mix(vec3(1.1,.07,.008),vec3(2.6,1.05,.26),q)*q*q*1.7; }`);
  }; m.customProgramCacheKey = () => (rim ? 'rim' : 'surf') + k; return m;
}
function ringMesh(profile, R, seg, mat, crisp = true) {        // profile: [inset, z] or [{r}, z] swept round the contour
  const pos = [], idx = [], uv = []; let base = 0;
  const pt = (p, i) => { const a = i / seg * TAU, j = Math.round(i / seg * N) % N, r = p.r != null ? p.r - (p.f ? p.f(a) : 0) : Math.max(p.min || .2, R[j] * S - p.d - (p.f ? p.f(a) : 0)); return [r * Math.cos(a), r * Math.sin(a), p.z]; };
  for (let k = 0; k < profile.length - 1; k++) {
    for (const p of [profile[k], profile[k + 1]]) for (let i = 0; i <= seg; i++) { const q = pt(p, i); pos.push(...q); uv.push(q[0] / 5.6 + .5, q[1] / 5.6 + .5); }
    for (let i = 0; i < seg; i++) { const a = base + i, b = a + 1, c = a + seg + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
    base += 2 * (seg + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  // weld normals across the seam
  const n = g.attributes.normal, row = seg + 1; for (let r = 0; r < pos.length / 3 / row; r++) { const a = r * row, b = a + seg, v = new V3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  const m = new THREE.Mesh(g, mat); let tab = null; m.userData.reshape = R2 => {                 // follow a dented outline: same sums as computeVertexNormals, straight on the arrays and only for the strips that can move
    const P = g.attributes.position.array, V = g.attributes.normal.array, row = seg + 1; if (!tab) { tab = { c: new Float64Array(row), s: new Float64Array(row), j: new Int32Array(row) }; for (let i = 0; i <= seg; i++) { const a = i / seg * TAU; tab.c[i] = Math.cos(a); tab.s[i] = Math.sin(a); tab.j[i] = Math.round(i / seg * N) % N; } } const { c, s, j } = tab; let q = 0;
    for (let k = 0; k < profile.length - 1; k++) { const a0 = q; let mv = false; for (const p of [profile[k], profile[k + 1]]) { if (p.r == null) { mv = true; for (let i = 0, o = q * 3; i <= seg; i++, o += 3) { const r = Math.max(p.min || .2, R2[j[i]] * S - p.d - (p.f ? p.f(i / seg * TAU) : 0)); P[o] = r * c[i]; P[o + 1] = r * s[i]; } } q += row; }
      if (!mv) continue; const A = a0 * 3, B = A + row * 3; V.fill(0, A, B + row * 3);
      for (let i = 0; i < seg; i++) { const a = A + i * 3, b = a + 3, e = B + i * 3, d = e + 3; for (let t = 0; t < 2; t++) { const u = t ? d : b, w = t ? e : d, x1 = P[w] - P[u], y1 = P[w + 1] - P[u + 1], z1 = P[w + 2] - P[u + 2], x2 = P[a] - P[u], y2 = P[a + 1] - P[u + 1], z2 = P[a + 2] - P[u + 2], nx = y1 * z2 - z1 * y2, ny = z1 * x2 - x1 * z2, nz = x1 * y2 - y1 * x2; V[a] += nx; V[a + 1] += ny; V[a + 2] += nz; V[u] += nx; V[u + 1] += ny; V[u + 2] += nz; V[w] += nx; V[w + 1] += ny; V[w + 2] += nz; } }
      for (const o of [A, B]) { const e = o + seg * 3; for (let t = 0; t < 3; t++) V[o + t] = V[e + t] = V[o + t] + V[e + t]; for (let i = 0; i <= seg; i++) { const n = o + i * 3, l = 1 / (Math.sqrt(V[n] * V[n] + V[n + 1] * V[n + 1] + V[n + 2] * V[n + 2]) || 1); V[n] *= l; V[n + 1] *= l; V[n + 2] *= l; } } }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  };
  return m;
}
// Painting a blade takes a tenth of a second in some browsers, so the last few are kept.
const SKINS = new Map();
// How rough a metal is drawn: satin at best, never a mirror, and still in the order the table has them
const satin = m => m.solid || m.plastic ? m.rough : .44 + .5 * m.rough;
function skin(spec, c) {                                        // planar textures painted from the real contour
  const Z = innerWidth * devicePixelRatio > 1500 && innerWidth > 900 ? 2048 : 1024, mk = () => { const e = document.createElement('canvas'); e.width = e.height = Z; const x = e.getContext('2d'); x.translate(Z / 2, Z / 2); x.scale(Z / 5.6, Z / 5.6); return [e, x]; };
  const tex = (e, srgb) => { const t = new THREE.CanvasTexture(e); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }, key = Z + JSON.stringify([spec.blade, spec.spin, spec.colors, trimOn(spec.trim), !!spec.look?.wings]), old = SKINS.get(key); if (old) { SKINS.delete(key); SKINS.set(key, old); return [tex(old[0], true), tex(old[1], false)]; }
  const [ce, C] = mk(), [me, M] = mk(), b = spec.blade, metal = METALS[b.metal], n = Math.max(1, Math.round(b.lobes)), dir = spec.spin;
  const inner = b.body && b.body !== b.metal && b.split > 0 ? METALS[b.body] : null; const hex = v => '#' + new THREE.Color(v).getHexString(), mc = hex(metal.color);
  C.fillStyle = mc; C.fillRect(-3, -3, 6, 6); M.fillStyle = `rgb(0,${satin(metal) * 255 | 0},${metal.plastic || metal.solid ? 0 : 255})`; M.fillRect(-3, -3, 6, 6); if (inner) { const r = Math.max(b.inner + .8, b.R - b.depth - b.split) / 10; C.fillStyle = hex(inner.color); C.beginPath(); C.arc(0, 0, r, 0, TAU); C.fill(); C.strokeStyle = 'rgba(0,0,0,.5)'; C.lineWidth = .02; C.stroke(); M.fillStyle = `rgb(0,${satin(inner) * 255 | 0},255)`; M.beginPath(); M.arc(0, 0, r, 0, TAU); M.fill(); }
  // turned finish: fine concentric tool marks
  for (let r = 1.2; r < 2.7; r += 0.011) { const v = Math.random(); M.strokeStyle = `rgba(0,${(satin(metal) * 255 + (v - .5) * 60) | 0},${metal.plastic || metal.solid ? 0 : 255},.55)`; M.lineWidth = .012; M.beginPath(); M.arc(0, 0, r, 0, TAU); M.stroke(); C.strokeStyle = v > .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.05)'; C.lineWidth = .012; C.beginPath(); C.arc(0, 0, r, 0, TAU); C.stroke(); }
  const path = (x, f) => { x.beginPath(); for (let i = 0; i <= N; i += 2) { const [r, a] = f(i % N, i / N * TAU); i ? x.lineTo(r * Math.cos(a), r * Math.sin(a)) : x.moveTo(r * Math.cos(a), r * Math.sin(a)); } x.closePath(); };
  const [c0, c1, c2] = spec.colors, ri = spec.look?.wings ? .95 : bore(b) / 10, Rm = b.R / 10;
  // painted panels, one per lobe, swept with the spin
  for (let k = 0; k < (trimOn(spec.trim) ? 0 : n); k++) {
    const w = TAU / n, a0 = dir * (k + .16) * w, a1 = dir * (k + .80) * w, ac = !dir || dir < 0; const seg = (x, r0, r1, sk) => { x.beginPath(); x.arc(0, 0, r1, a0 + dir * sk, a1 + dir * sk * .4, ac); x.arc(0, 0, r0, a1, a0, !ac); x.closePath(); };
    seg(C, ri + .16, (ri + Rm) / 2 + .02, .16); C.fillStyle = c0; C.fill(); C.lineWidth = .03; C.strokeStyle = 'rgba(0,0,0,.55)'; C.stroke();
    seg(M, ri + .16, (ri + Rm) / 2 + .02, .16); M.fillStyle = 'rgb(0,70,0)'; M.fill();
    // milled slot
    const am = dir * (k + .5) * w, rs = (ri + Rm) / 2 + .24; for (const x of [C, M]) { x.beginPath(); x.arc(0, 0, rs, am - w * .2, am + w * .2); x.lineWidth = .07; x.lineCap = 'round'; x.strokeStyle = x === C ? 'rgba(12,13,16,.85)' : 'rgb(0,200,0)'; x.stroke(); }
  }
  // cap: colour disc with a simple emblem built from the lobe count
  C.fillStyle = c1; C.beginPath(); C.arc(0, 0, ri + .05, 0, TAU); C.fill(); M.fillStyle = 'rgb(0,80,0)'; M.beginPath(); M.arc(0, 0, ri + .05, 0, TAU); M.fill();
  C.strokeStyle = c0; C.lineWidth = .07; C.beginPath(); C.arc(0, 0, ri - .12, 0, TAU); C.stroke();
  const m = n < 3 ? n * 2 : n > 6 ? 6 : n; C.fillStyle = c0; for (let k = 0; k < m; k++) { const a = k / m * TAU, d = dir; C.beginPath(); C.moveTo(.34 * Math.cos(a), .34 * Math.sin(a)); C.quadraticCurveTo((ri - .2) * Math.cos(a + d * .12), (ri - .2) * Math.sin(a + d * .12), (ri - .22) * Math.cos(a + d * 1.9 / m * 1.5), (ri - .22) * Math.sin(a + d * 1.9 / m * 1.5)); C.quadraticCurveTo(.6 * Math.cos(a + d * 1.2 / m), .6 * Math.sin(a + d * 1.2 / m), .34 * Math.cos(a), .34 * Math.sin(a)); C.fill(); }
  C.fillStyle = c2; C.beginPath(); C.arc(0, 0, .34, 0, TAU); C.fill(); C.strokeStyle = 'rgba(0,0,0,.6)'; C.lineWidth = .03; C.stroke();
  if (RIMS[b.rim].E) { const rub = b.rim === 'rubber'; for (const [x, f] of [[C, rub ? '#1b1c1f' : c2], [M, rub ? 'rgb(0,215,0)' : 'rgb(0,110,0)']]) { x.save(); path(x, i => [c.R[i] * S + .2, i / N * TAU]); x.lineWidth = .62; x.strokeStyle = f; x.stroke(); x.restore(); } }
  SKINS.set(key, [ce, me]); if (SKINS.size > 4) SKINS.delete(SKINS.keys().next().value);
  return [tex(ce, true), tex(me, false)];
}
// moulded plastic: the physics' own surface with side walls, as one geometry per colour
// Drawn looks are cut like stones. Each lobe of the plastic becomes one gem: a straight-sided outline, a flat table on top, and between them the crown of a
// brilliant. The stones themselves are laid out in cover.js. gA and gB tell the shader where the stone sits, so the cut on its underside lines up with the one you see on top.
const facet = o => { const q = o.toNonIndexed(); q.computeVertexNormals(); return q; };
const seat = (o, x, y, ang, lx, ly) => { const n = o.attributes.position.count, A = new Float32Array(n * 3), B = new Float32Array(n * 2), E = new Float32Array(n * 3).fill(1); for (let i = 0; i < n; i++) { A.set([x, y, ang], i * 3); B.set([lx, ly], i * 2); } o.setAttribute('gA', new THREE.BufferAttribute(A, 3)); o.setAttribute('gB', new THREE.BufferAttribute(B, 2)); o.setAttribute('gE', new THREE.BufferAttribute(E, 3)); return o; };
function trimMesh(spec, d, z1, plas) {
  const t = spec.trim, n = Math.min(12, t.n || 3), pat = trimPatches(spec.blade, t, d.c.R, spec.spin, n * (t.layers > 1 ? 2 : 1) > 6 ? 12 : 18, n * (t.layers > 1 ? 2 : 1) > 6 ? 10 : 16), g = new THREE.Group(), fin = t.finish || 'satin';
  for (let L = 0; L < 2; L++) {
    const pos = [], idx = [], uv = [], put = (x, y, z) => { pos.push(x * S, y * S, z); uv.push(x * S / 5.6 + .5, y * S / 5.6 + .5); return pos.length / 3 - 1; };
    for (const { layer, nu, nv, P } of pat) {
      if (layer !== L) continue; const w = nv + 1, base = pos.length / 3; for (let i = 0; i < P.length; i += 3) put(P[i], P[i + 1], z1 + P[i + 2] * S);
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = base + i * w + j, b = a + 1, c = a + w, e = c + 1; idx.push(a, c, e, a, e, b); }
      const loop = []; for (let j = 0; j < nv; j++) loop.push(j); for (let i = 0; i < nu; i++) loop.push(i * w + nv); for (let j = nv; j > 0; j--) loop.push(nu * w + j); for (let i = nu; i > 0; i--) loop.push(i * w);
      const hi = [], bot = []; for (const k of [...loop, loop[0]]) { const x = P[k * 3], y = P[k * 3 + 1]; hi.push(put(x, y, z1 + P[k * 3 + 2] * S)); bot.push(put(x, y, z1 - .05)); } for (let i = 0; i < loop.length; i++) idx.push(hi[i], bot[i + 1], bot[i], hi[i], hi[i + 1], bot[i + 1]);
    }
    if (!idx.length) continue; const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); o.setIndex(idx); o.computeVertexNormals();
    const col = spec.colors[L ? 2 : 0], m = plas(col, .5, { satin: { roughness: .5 }, matte: { roughness: .8, specularIntensity: .5 }, frosted: { roughness: .62, transparent: true, opacity: .74, kind: 'frosted' }, clear: { roughness: .16, transparent: true, opacity: .56, envMapIntensity: 1.1, kind: 'frosted' }, glossy: { roughness: .3, clearcoat: .35, clearcoatRoughness: .25 }, pearl: { roughness: .42, clearcoat: .3, clearcoatRoughness: .3, iridescence: .7, iridescenceIOR: 1.5, iridescenceThicknessRange: [180, 420] }, chrome: { roughness: .2, metalness: .95, envMapIntensity: 1.2 } }[fin] || {});
    m.side = THREE.DoubleSide; g.add(new THREE.Mesh(o, m));
  }
  return g;
}
// eight abstract badges, drawn in a unit disc
function emblem(k) {
  const s = new THREE.Shape(), pg = p => p.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)), star = (n, a, b, o = Math.PI / 2) => pg(Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? b : a, t = o + i * Math.PI / n; return [r * Math.cos(t), r * Math.sin(t)]; }));
  if (k === 0) star(3, 1, .3); else if (k === 1) pg([[.18, 1], [-.62, -.12], [-.08, -.12], [-.2, -1], [.62, .2], [.08, .2]]);
  else if (k === 2) { s.moveTo(-1, 0); s.quadraticCurveTo(0, 1.05, 1, 0); s.quadraticCurveTo(0, -1.05, -1, 0); const h = new THREE.Path(); h.absarc(0, 0, .26, 0, TAU, true); s.holes.push(h); }
  else if (k === 3) { s.absarc(0, 0, .95, 0, TAU, false); const h = new THREE.Path(); h.absarc(0, 0, .58, 0, TAU, true); s.holes.push(h); }
  else if (k === 4) { pg(Array.from({ length: 6 }, (_, i) => [Math.cos(i * Math.PI / 3), Math.sin(i * Math.PI / 3)])); const h = new THREE.Path(); h.absarc(0, 0, .42, 0, TAU, true); s.holes.push(h); }
  else if (k === 5) star(8, 1, .62); else if (k === 6) { s.absarc(0, 0, .95, .75, TAU - .75, false); s.absarc(.42, 0, .70, TAU - 1.17, 1.17, true); }
  else { s.moveTo(0, 1); s.bezierCurveTo(.25, .35, .85, .15, .6, -.45); s.bezierCurveTo(.4, -1.05, -.4, -1.05, -.6, -.45); s.bezierCurveTo(-.7, 0, -.2, .3, 0, 1); }
  return s;
}
function badge(spec, z, plas, gem = false) {
  const g = new THREE.Group(), c = spec.colors, r = .60, disc = new THREE.Mesh(new THREE.LatheGeometry([...(gem ? [[r + .24, z - .2], [r + .07, z - .02]] : [[r + .07, z - .22], [r + .07, z - .03]]), [r + .02, z + .02], [r - .04, z + .03], [r - .08, z], [0, z - (gem ? .07 : .005)]].map(q => new THREE.Vector2(...q)), gem ? 6 : 56), plas(c[1], .5, { side: THREE.DoubleSide })); disc.geometry.rotateX(Math.PI / 2); if (gem) disc.geometry = seat(facet(disc.geometry), 0, 0, 0, r, r);
  const e = new THREE.ExtrudeGeometry(emblem(((spec.emblem | 0) % 8 + 8) % 8), { depth: gem ? .2 : .11, bevelEnabled: true, bevelThickness: .06, bevelSize: .05, bevelOffset: -.05, bevelSegments: 2, curveSegments: 10 }); e.scale(r * .74, r * .74, r * .74); e.translate(0, 0, z - (gem ? .045 : .005));
  const l = new THREE.Color(c[1]), lum = v => { const q = new THREE.Color(v); return q.r * .3 + q.g * .6 + q.b * .1; }, face = Math.abs(lum(c[2]) - lum(c[1])) > Math.abs(lum(c[0]) - lum(c[1])) ? c[2] : c[0]; g.add(disc, new THREE.Mesh(e, plas(face, .38, gem ? { side: THREE.DoubleSide } : { roughness: .34, clearcoat: .25, clearcoatRoughness: .35 }))); return g;
}
// spec.look { body, h (mm), tall (how thick the cover is), cover, reach }: draw the blade with a shaped body from body.js, taller than the simulator has it. The outline and the tip stay true.
let blank_ = null; const blank = () => { if (!blank_) { blank_ = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); blank_.needsUpdate = true; } return blank_; };      // paint covers whatever was stamped in the metal
export const lookTop = (spec, d) => spec.look ? d.zlo + (d.zhi - d.zlo) * .5 + spec.look.h / 1000 : d.zhi;
export function makeTopMesh(spec) {
  const d = build(spec), g = new THREE.Group(), [map, orm] = skin(spec, d.c), b = spec.blade, seg = N;                                             // drawn at the physics' own resolution, so dents, burrs and missing teeth are real geometry
  const age = { value: 0 }; let h = 0; for (const c of spec.name || '') h = (h * 31 + c.charCodeAt(0)) % 997; const seed = h / 100 + (spec.serial || 1) * .37;
  const bare = b.rim === 'bare', rim = bare ? new Rim(d, b.metal, METALS[b.metal].color) : null; if (rim) rim.u = { uRn: { value: rim.tn }, uRc: { value: rim.tc }, uZ: { value: new THREE.Vector2(d.zlo * S, lookTop(spec, d) * S) }, uHot: { value: new THREE.Vector4(0, 0, .1, 0) }, uFresh: { value: new THREE.Color(METALS[b.metal].color).lerp(new THREE.Color('#ffffff'), b.metal === 'lead' ? .45 : .34) }, uBase: { value: new THREE.Color(METALS[b.metal].color) }, uRb: { value: satin(METALS[b.metal]) } };
  const mt = METALS[b.metal], metal = surface(mt.irid ? new THREE.MeshPhysicalMaterial({ map, metalnessMap: orm, roughnessMap: orm, metalness: 1, roughness: 1, envMapIntensity: 1.2, iridescence: 1, iridescenceIOR: 2.1, iridescenceThicknessRange: [180, 620] }) : mt.solid ? new THREE.MeshPhysicalMaterial({ map, roughnessMap: orm, metalness: 0, roughness: 1, envMapIntensity: mt.clear ? 1.9 : 1, specularIntensity: 1, ...(mt.clear ? { transparent: true, opacity: mt.clear, side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: mt.rough } : {}) }) : new THREE.MeshStandardMaterial({ map, metalnessMap: orm, roughnessMap: orm, metalness: 1, roughness: 1, envMapIntensity: 1.0 }), spec.look ? 'turned' : OF[b.metal] || 'cast', age, seed, b.metal === 'lead' ? 1.6 : 1, rim);
  // Gyromancer: polished, not as it comes out of the mould; and a coat of paint from the lowrider shop goes on like plating (COATS in rogue/coats.js hands it over in the look)
  if (spec.look) { metal.roughness = .5; metal.envMapIntensity = 1.35; const k = spec.look.coat; if (k) { metal.map = metal.roughnessMap = metal.metalnessMap = blank(); metal.color.set(k.color); metal.roughness = k.rough ?? .07; metal.envMapIntensity = k.env ?? 1.7; if (rim) { rim.u.uFresh.value.set(k.color); rim.u.uBase.value.set(k.color); rim.u.uRb.value = k.rough ?? .07; } } }
  metal.rimMap = rim; g.userData.mat = metal;
  const plas = (c, r = .52, o = {}) => { const { kind = 'plastic', ...k } = o; return surface(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c).lerp(new THREE.Color('#8b8780'), .02), roughness: Math.max(r * .72, .27), specularIntensity: 1, envMapIntensity: 1.05, ...k }), kind, age, seed); };
  // the coloured parts of a drawn blade: dyed plastic cut like a gemstone, half clear at most
  const jewel = (c, r = .5, o = {}) => { const m = surface(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c), roughness: .4, specularIntensity: .7, ior: 1.45, envMapIntensity: .7, ...o }), 'jewel', age, seed); return m; };
  // moulded plastic: one flat color under a clear shine, so it never passes for the metal beside it
  const gloss = (c, o = {}) => surface(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c), roughness: .42, metalness: 0, specularIntensity: .8, clearcoat: .9, clearcoatRoughness: .1, envMapIntensity: .75, ...o }), 'plastic', age, seed);
  const z0 = d.zlo * S, z1 = lookTop(spec, d) * S, look = spec.look, tall = look?.tall || 1, trim = spec.trim, bv = -Math.sin(b.bevel * Math.PI / 180) * (d.zhi - d.zlo) * S, ri = look?.wings ? .95 : bore(b) / 10, lo = Math.max(0, bv), hi = Math.max(0, -bv);
  const blade = new THREE.Group(), tr = look || trimOn(trim), ring = (p, n, m) => ringMesh(p, d.c.R, n, m);
  const dir = spec.spin < 0 ? -1 : 1, wings = look?.wings && plan(look.wings, d.c.R, dir, bore(b) / 1000), base = wings ? wings.base : d.c.R, shape = look && drawBody(look.body, { R: d.c.R, base, build: look.build, ri, z0, z1, lo, hi, n: d.lobes, dir: spec.spin < 0 ? -1 : 1, ring, metal }); if (shape) blade.add(shape.rim);
  else blade.add(ringMesh([{ r: ri, z: z0 + .05 }, { d: .26 + lo, z: z0 }, { d: .05 + lo, z: z0 + .09 }, { d: .0 + lo * .8, z: z0 + .16 }, { d: 0 + hi * .8, z: z1 - .14 }, { d: .07 + hi, z: z1 - .05 }, { d: .22 + hi, z: z1 }, { d: .5 + hi, z: z1 - .015 }, { r: ri + .42, z: z1 - .07 }, { r: ri + .1, z: z1 + .03 }, { r: ri + .02, z: z1 - .1 }], d.c.R, seg, metal));
  const cap = new THREE.Mesh(new THREE.LatheGeometry([...(tr ? [[ri + .03, z1 - .12], [ri + .01, z1 + .005], [ri - .16, z1 + .015], [0, z1 + .015]] : [[ri + .03, z1 - .12], [ri + .01, z1 + .02], [ri - .16, z1 + .1], [ri - .42, z1 + .09], [.62, z1 + .16], [0, z1 + .16]])].map(p => new THREE.Vector2(...p)), 96), surface(new THREE.MeshPhysicalMaterial({ map, roughness: .5, envMapIntensity: .8 }), 'plastic', age, seed));
  if (!wings) { const hub = new THREE.Mesh(new THREE.LatheGeometry([...(look ? [[ri + .01, z1 - .1]] : []), [ri + .02, z0 + .1], [ri - .08, z0 + .2], [1.0, z0 + .24], [.2, z0 + .24]].map(q => new THREE.Vector2(...q)), 72), (look ? jewel : plas)(spec.colors[1], .5, { side: THREE.DoubleSide })); hub.geometry.rotateX(Math.PI / 2); blade.add(hub); }
  cap.geometry.rotateX(Math.PI / 2); { const q = cap.geometry.attributes, u = q.uv, p = q.position; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 5.6 + .5, p.getY(i) / 5.6 + .5); } cap.material.side = THREE.DoubleSide; blade.add(cap);
  if (look) {                                                  // the character's own cover, over as much of this blade as its kind of top has plastic
    const h = (wings ? .15 + .04 * tall : .2 + .07 * tall) * .52;   /* the plastic is a thin plate on a thick ring of metal */ coverGeometry(look.cover, { R: base, r0: .78, reach: look.reach, h, dir: spec.spin < 0 ? -1 : 1, at: (a, r) => r < ri + .05 ? z1 : Math.min(z1, shape.top(a, r)) }).forEach((o, i) => { if (o) blade.add(new THREE.Mesh(o, jewel(spec.colors[i], .5, { side: THREE.DoubleSide }))); });
    if (wings) {                                               // the plates, part of the metal: they go where it goes and dent when it does
      const o = { side: THREE.DoubleSide }, w = drawPlates({ P: wings, g: look.wings, R: d.c.R, dir, zc: shape.belly, hh: (.13 + (z1 - z0) * .09) * (look.build?.thick || 1), tilt: look.build?.tilt || 0, metal: b.rim === 'rubber' ? plas('#26282c', .85, { kind: 'rubber' }) : metal, main: gloss(spec.colors[0], o), dark: gloss(spec.colors[1], o), acc: gloss(spec.colors[2], o) }), bend = shape.rim.userData.reshape;
      shape.rim.add(w); shape.rim.userData.reshape = R => { bend(R); w.userData.reshape(R); };
    }
    const zb = z1 + h + .05, post = new THREE.Mesh(new THREE.LatheGeometry([[.98, z1 - .05], [.8, z1 + h * .9], [.6, zb + .02]].map(q => new THREE.Vector2(...q)), 56), jewel(spec.colors[1], .5, { side: THREE.DoubleSide })); post.geometry.rotateX(Math.PI / 2); blade.add(post, badge(spec, zb, jewel, true));
  } else { if (tr) blade.add(trimMesh(spec, d, z1, plas)); blade.add(badge(spec, z1 + (tr ? .16 + Math.min(.26, (trim.h || 3) * .05) : .24), plas)); }
  const low = new THREE.Group(), cz = d.pieces[1].zlo * S, ch = d.pieces[1].zhi * S;
  if (!wings) low.add(ringMesh([{ r: .3, z: cz }, { d: .1, z: cz }, { d: 0, z: cz + .08 }, { d: 0, z: ch - .3 }, { d: .12, z: ch - .2 }, { r: .7, z: ch }, { r: .62, z: ch }, { r: .58, z: ch - .12 }, { r: .02, z: ch - .12 }], d.pieces[1].c.R, 180, (look ? jewel : plas)(spec.colors[1], .36)));
  const tp = [[0, 0]], rg = d.tipRings.map(q => ({ rd: q.rd * S, rf: q.rf * S, z: q.z * S })), prof = [];
  for (const q of rg) for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI * .42; prof.push([q.rd + q.rf * Math.cos(a), q.z + q.rf * Math.sin(a)]); }
  prof.sort((a, c) => a[1] - c[1]); let mr = -1; const clean = [[0, prof[0][1]]]; for (const p of prof) if (p[0] > mr) { mr = p[0]; clean.push(p); } const gz = Math.min(cz - .05, Math.max(clean.at(-1)[1] + .06, .28)), gr = d.gear * S;
  clean.push(...(look ? [[gr * .74, gz], [gr, gz + .2], [gr * .84, gz + .26], [gr * .86, cz + .02]] : [[gr * .82, gz], [gr, gz + .05], [gr, gz + .2], [gr * .8, gz + .26], [gr * .8, cz + .02]]));
  const soft = spec.tip === 'rubber', tip = new THREE.Mesh(new THREE.LatheGeometry(clean.map(p => new THREE.Vector2(p[0], p[1])), 64), (look && !soft ? jewel : plas)(soft ? '#26282c' : spec.colors[2], soft ? .85 : .5, soft ? { kind: 'rubber' } : {})); tip.geometry.rotateX(Math.PI / 2); tip.material.side = THREE.DoubleSide; low.add(tip);
  // the bit is solid too: a flat deck, and the six-sided shank that plugs into the ratchet
  if (look) { const zt = cz + .02, r = gr * .8, dk = new THREE.Mesh(new THREE.LatheGeometry([[r, zt - .02], [r * .96, zt + .05], [r * .5, zt + .06], [r * .46, zt + .02], [0, zt + .02]].map(q => new THREE.Vector2(...q)), 56), jewel(spec.colors[2], .5, { side: THREE.DoubleSide })), sh = new THREE.Mesh(new THREE.CylinderGeometry(r * .44, r * .47, .34, 6), jewel(spec.colors[1], .5)); dk.geometry.rotateX(Math.PI / 2); sh.rotation.x = Math.PI / 2; sh.position.z = zt + .2; dk.userData.bit = sh.userData.bit = true; low.add(dk, sh); }
  if (look) low.add(drawBase(spec.core, { rb: shape.foot, zb: z0 + .05, cz, gr, gz, ring, plas: jewel, metal, colors: spec.colors }, CORES[spec.core]));
  if (look && TIPS[spec.tip].deco) low.add(drawBit(TIPS[spec.tip].deco, { gr, gz, fr: clean.findLast(p => p[1] < gz - .02)?.[0] || .24, plas: jewel, metal, colors: spec.colors }));
  if (look && spec.assist) low.add(drawAssist(spec.assist, { r: Math.min(2.34, d.c.max * S * .93), z: z0 + .04, ring, plas: jewel, metal, colors: spec.colors }));
  { const [nt, tw, tl, th] = look ? TEETH[spec.tip] || [TIPS[spec.tip].teeth || 12, .13, .07, .16] : [16, .07, .11, .17], t = new THREE.InstancedMesh(new THREE.BoxGeometry(tl, tw, th), tip.material, nt), o = new THREE.Object3D(); if (look) { const q = t.geometry.attributes.position; for (let i = 0; i < q.count; i++) if (q.getZ(i) < 0) q.setX(i, q.getX(i) - gr * .24); t.geometry.computeVertexNormals(); } for (let i = 0; i < nt; i++) { const a = i / nt * TAU; o.position.set(Math.cos(a) * gr, Math.sin(a) * gr, gz + .125); o.rotation.z = a; o.updateMatrix(); t.setMatrixAt(i, o.matrix); } low.add(t); }
  g.add(blade, low); g.traverse(o => { o.layers.set(1); o.castShadow = o.receiveShadow = true; });
  g.userData = { ...g.userData, def: d, blade, low, spec, rim: blade.children[0], tex: map, orm, age, scars: rim }; return g;
}
export function disposeTree(o) { o.userData?.scars?.dispose(); o.traverse(m => { if (m.isInstancedMesh) m.dispose(); if (m.geometry) m.geometry.dispose(); const k = m.material; if (k) for (const q of Array.isArray(k) ? k : [k]) { for (const t of ['map', 'metalnessMap']) q[t]?.dispose?.(); q.dispose(); } }); }

const fragMat = metal => { const mt = METALS[metal]; return new THREE.MeshPhysicalMaterial({ color: new THREE.Color(mt.color), metalness: mt.solid ? 0 : 1, roughness: Math.min(1, satin(mt) + .08), envMapIntensity: mt.solid ? 1.4 : 1.05, flatShading: true, ...(mt.clear ? { transparent: true, opacity: Math.min(.85, mt.clear + .12), side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: .06 } : {}) }); };

// ---------- stage ----------
export class Stage {
  constructor(canvas, quality) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    r.autoClear = false; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = THREE.NoToneMapping; r.localClippingEnabled = true; r.debug.checkShaderErrors = /^(localhost|127\.)/.test(location.hostname); this.nearPlane = new THREE.Plane(new V3(0, -1, 0), 0); this.farPlane = new THREE.Plane(new V3(0, 1, 0), 0);
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(32, 1, 4, 400); this.cam.up.set(0, 0, 1);
    this.mood = { room: '#0b0c0e', rim: '#ffd9b8', fill: '#a9c4e8' }; this.scene.environmentIntensity = .62;
    const key = this.key = new THREE.SpotLight('#fff4e6', 12500, 0, .36, .6, 2); key.position.set(-16, -22, 52); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 25; key.shadow.camera.far = 90; key.shadow.bias = -.0004; key.shadow.normalBias = .04; key.shadow.radius = 5;
    const rim = new THREE.DirectionalLight('#bcd4ff', .7); rim.position.set(20, 34, 18); this.flash = [new THREE.PointLight('#ffd6a0', 0, 30, 2), new THREE.PointLight('#ffd6a0', 0, 30, 2)];
    this.scene.add(key, key.target, rim, ...this.flash); key.shadow.camera.layers.enableAll(); for (const l of [key, rim, ...this.flash]) l.layers.enableAll();
    this.u = { uN: T(0), uP: T(Array.from({ length: MAXT }, () => new THREE.Vector4())), uAx: T(Array.from({ length: MAXT }, () => new V3(0, 0, 1))), uC: T(Array.from({ length: MAXT }, () => new THREE.Color())), uTrail: T(null), uHalf: T(20), uWear: T(1), uShowPath: T(1), uCz: T(0), uCt: T(0), uCw: T(0), uCh: T(0), uCb: T(new THREE.Color()), uCp: T(0), uCe: T(0), uWv: T(Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 9))), uWc: T(Array.from({ length: 6 }, () => new THREE.Color())) };
    this.tops = []; this.sparks = new Sparks(this.scene); this.debris = new Debris(this.scene); this.dust = new Debris(this.scene, 320); this.dust.m.castShadow = false; this.shards = new Debris(this.scene, 700); this.arena = null; this.blobs = [];
    this.trail = new Trail(r); this.u.uTrail.value = this.trail.rt.texture;
    this.buildDeck(); this.setQuality(quality); this.shake = 0; this.time = 0;
  }
  // The menus, the VS screen and the clashes are light to draw, so they get a picture of their own at the screen's full sharpness, whatever the arena can afford.
  eye() {
    const L = [{ k: 1.5, top: 2, ms: 4, ao: 1 }, { k: 1, top: 2, ms: 4, ao: 1 }, { k: 1, top: 1.5, ms: 4, ao: 0 }, { k: 1, top: 1, ms: 2, ao: 0 }][Math.min(3, (this.eyeLv || 0) + (this.hot ? 1 : 0))], w = this.w, h = this.h, p = this.chunky ? Math.min(.9, 660 / Math.max(1, Math.min(w, h))) : Math.min(Math.min((devicePixelRatio || 1) * L.k, L.top), Math.sqrt(4.2e6 / (w * h))), W = Math.round(w * p), H = Math.round(h * p); let E = this.E; if (E && E.width === W && E.height === H && E.samples === L.ms && !!E.ao === !!L.ao) return E;
    E?.ao?.dispose(); E?.depthTexture?.dispose(); E?.dispose(); const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }; E = this.E = new THREE.WebGLRenderTarget(W, H, { ...o, samples: L.ms }); if (L.ao) { E.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); E.ao = new THREE.WebGLRenderTarget(W >> 1, H >> 1, { ...o, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }); } return E;
  }
  // soft shade where surfaces meet, worked out from the depth of the picture
  shade(E, cam, rad = 1.7) { if (!E.ao) return; const f = this.m.ao.uniforms; f.t.value = E.depthTexture; f.px.value.set(1 / E.width, 1 / E.height); f.pi.value.copy(cam.projectionMatrixInverse); f.rr.value.set(rad, cam.projectionMatrix.elements[5] * .5, E.width / E.height); this.pass(this.m.ao, E.ao, true); }
  setSky(t) { this.sky = t; if (this.pal) this.relight(); }
  relight() { const was = this.lit; this.scene.environment = this.lit = studio(this.r, { ...this.mood, floor: this.pal.floor }, this.sky, this.full && innerWidth > 900 ? 512 : 256); was?.userData.of.dispose(); }
  setQuality(q) { this.q = { least: { k: 3, ms: 0, px: .8, dof: 0, sh: 512 }, low: { k: 4, ms: 0, px: 1, dof: 0, sh: 1024 }, phone: { k: 4, ms: 2, px: 1.3, dof: 0, sh: 1024 }, mid: { k: 6, ms: 2, px: 1.35, dof: 0, sh: 2048 }, desk: { k: 8, ms: 4, px: 1.5, dof: 0, sh: 2048 }, high: { k: 16, ms: 4, px: 1.6, dof: 1, sh: 2048 }, ultra: { k: 40, ms: 8, px: 2, dof: 1, sh: 4096 } }[q]; this.key.shadow.mapSize.set(this.q.sh, this.q.sh); this.key.shadow.map?.dispose(); this.key.shadow.map = null; this.qn = q; this.stale = true; }      // resize() makes the pictures again; until then the old size still stands, so nothing is ever drawn into a picture of no size
  resize(w, h) {
    const rough = this.chunky ? Math.min(.9, 660 / Math.max(1, Math.min(w, h))) : 0, p = rough || Math.min(devicePixelRatio || 1, this.q.px); if (w === this.w && h === this.h && !this.stale) return; this.stale = false; this.w = w; this.h = h; const c = this.full && !rough ? Math.min(devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(5e6 / (w * h)))) : p, cw = Math.round(w * c), ch = Math.round(h * c), el = this.r.domElement; this.up = c / p; if (el.width !== cw || el.height !== ch || !this.m) { this.r.setPixelRatio(1); this.r.setSize(cw, ch, false); }
    const W = Math.round(w * p), H = Math.round(h * p); for (const t of this.rts || []) t.dispose(); const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    const A = this.A = new THREE.WebGLRenderTarget(W, H, { ...o, samples: p > 1.2 && this.q.ms > 2 ? 2 : this.q.ms }); A.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
    this.K = new THREE.WebGLRenderTarget(W, H, o); this.KD = new THREE.WebGLRenderTarget(W, H, o); this.Acc = new THREE.WebGLRenderTarget(W, H, { ...o, depthBuffer: false }); this.Mix = new THREE.WebGLRenderTarget(W, H, o); this.Dof = new THREE.WebGLRenderTarget(W, H, { ...o, depthBuffer: false });
    this.B = []; let bw = W, bh = H; for (let i = 0; i < 6; i++) { bw = Math.max(2, bw >> 1); bh = Math.max(2, bh >> 1); this.B.push(new THREE.WebGLRenderTarget(bw, bh, { ...o, depthBuffer: false })); }
    this.rts = [A, this.K, this.KD, this.Acc, this.Mix, this.Dof, ...this.B]; this.W = W; this.H = H; this.cam.aspect = W / H; this.cam.updateProjectionMatrix();
    if (!this.m) this.materials();
  }
  materials() {
    const nd = `precision highp float; varying vec2 vUv; uniform sampler2D t; uniform sampler2D t2; uniform sampler2D t3; uniform vec2 px; uniform float k;`;
    this.m = {
      add: fsm({ t: T(null), k: T(1) }, nd + `void main(){ vec4 c=texture2D(t,vUv); gl_FragColor=vec4(min(c.rgb,vec3(60.))*k,c.a*k); }`, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, transparent: true }),
      mix: fsm({ t: T(null), t2: T(null) }, nd + `void main(){ vec4 a=texture2D(t,vUv), b=texture2D(t2,vUv); if(isnan(a.r+a.g+a.b)) a=vec4(0.); if(isnan(b.r+b.g+b.b+b.a)) b=vec4(0.); float c=clamp(b.a,0.,1.); gl_FragColor=vec4(a.rgb*(1.-c)+b.rgb, c); }`),
      dof: fsm({ t: T(null), t2: T(null), t3: T(null), px: T(new THREE.Vector2()), foc: T(50), ap: T(1), nf: T(new THREE.Vector2()), k: T(0) }, nd + `uniform float foc,ap; uniform vec2 nf;
        float z(vec2 u){ float d=texture2D(t2,u).x*2.-1.; return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x)); }
        float coc(vec2 u){ float c=clamp(ap*abs(1./foc-1./z(u))*foc,0.,1.); return c*(1.-texture2D(t3,u).a); }
        void main(){ float c0=coc(vUv); vec3 s=texture2D(t,vUv).rgb; float w=1.; float R=11.; float a=k;
          for(int i=1;i<34;i++){ float f=sqrt(float(i)/34.); a+=2.39996; vec2 u=vUv+vec2(cos(a),sin(a))*f*R*px*max(c0,.001)*1.; float c=coc(u); float q=smoothstep(f*c0-.15,f*c0+.05,c+.1); s+=min(texture2D(t,u).rgb,vec3(8.))*q; w+=q; }
          gl_FragColor=vec4(s/w,1.); }`),
      ao: fsm({ t: T(null), px: T(new THREE.Vector2()), pi: T(new THREE.Matrix4()), rr: T(new V3()) }, `precision highp float; varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform mat4 pi; uniform vec3 rr;
        vec3 vp(vec2 u){ vec4 q=pi*vec4(vec3(u,texture2D(t,u).x)*2.-1.,1.); return q.xyz/q.w; }
        void main(){ if(texture2D(t,vUv).x>.99999){ gl_FragColor=vec4(1.,900.,0.,1.); return; } vec3 p=vp(vUv), a=vp(vUv+vec2(px.x,0.))-p, b=p-vp(vUv-vec2(px.x,0.)), c=vp(vUv+vec2(0.,px.y))-p, d=p-vp(vUv-vec2(0.,px.y)); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
          float s=rr.x*rr.y/-p.z, o=0., q=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))*6.2832;
          for(int i=0;i<12;i++){ float f=(float(i)+.6)/12.; q+=2.39996; vec3 v=vp(vUv+vec2(cos(q)/rr.z,sin(q))*s*f)-p; float l=length(v)+1e-4; o+=max(0.,dot(n,v)/l-.14)*(1.-smoothstep(rr.x*.5,rr.x*1.3,l)); }
          gl_FragColor=vec4(clamp(1.-o/12.*2.9,0.,1.),-p.z,0.,1.); }`),
      down: fsm({ t: T(null), px: T(new THREE.Vector2()), k: T(0) }, nd + `void main(){ vec3 c=vec3(0.); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ float w=(x==0?2.:1.)*(y==0?2.:1.); vec3 s=min(texture2D(t,vUv+vec2(x,y)*px).rgb,vec3(40.)); if(k>0.){ float l=max(s.r,max(s.g,s.b)); s*=max(0.,l-k)/(l+1e-4);} c+=s*w; } gl_FragColor=vec4(c/16.,1.); }`),
      up: fsm({ t: T(null), px: T(new THREE.Vector2()), k: T(1) }, nd + `void main(){ vec3 c=vec3(0.); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ float w=(x==0?2.:1.)*(y==0?2.:1.); c+=texture2D(t,vUv+vec2(x,y)*px).rgb*w; } gl_FragColor=vec4(c/16.*k,1.); }`, { blending: THREE.AdditiveBlending, transparent: true }),
      out: fsm({ t: T(null), t2: T(null), k: T(0), asp: T(1), exp: T(1), px: T(new THREE.Vector2()), fade: T(0), bl: T(.085), t3: T(null), ao: T(0), shp: T(0) }, nd + `uniform float asp,exp,fade;
        vec3 agx(vec3 v){ const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);
          v=A*v; v=clamp(log2(max(v,1e-10)),-12.47393,4.026069); v=(v+12.47393)/16.5; vec3 x2=v*v,x4=x2*x2; v=15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232;
          float l=dot(v,vec3(.2126,.7152,.0722)); v=pow(max(v,0.),vec3(1.18)); v=l*0.+mix(vec3(dot(v,vec3(.2126,.7152,.0722))),v,1.22);
          const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116); return B*v; }
        float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+k)*43758.5453); }
        void main(){ vec2 d=vUv-.5; float r=dot(d*vec2(asp,1.),d*vec2(asp,1.)); vec2 o=d*r*.0004; vec3 c=vec3(texture2D(t,vUv+o).r,texture2D(t,vUv).g,texture2D(t,vUv-o).b); if(shp>0.){ vec3 a=texture2D(t,vUv+vec2(px.x,0.)).rgb,b=texture2D(t,vUv-vec2(px.x,0.)).rgb,e=texture2D(t,vUv+vec2(0.,px.y)).rgb,g=texture2D(t,vUv-vec2(0.,px.y)).rgb; c=clamp(c+(c-(a+b+e+g)*.25)*shp,min(c,min(min(a,b),min(e,g))),max(c,max(max(a,b),max(e,g)))); }
          if(ao>0.){ float z=texture2D(t3,vUv).y, s=0., w=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 q=texture2D(t3,vUv+vec2(x,y)*px).xy; float e=1./(1.+60.*(q.y-z)*(q.y-z)); s+=q.x*e; w+=e; } float v=mix(1.,s/w,ao*(1.-smoothstep(.9,1.8,max(c.r,max(c.g,c.b))))); c*=mix(vec3(v),pow(vec3(v),vec3(1.05,1.12,.85)),.8); }
          c+=texture2D(t2,vUv).rgb*.085; c*=exp*(1.-.2*smoothstep(.2,.95,r)); c=agx(c); c+= (h(gl_FragCoord.xy)-.5)*.007; gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1.))*(1.-fade),1.); }`.replace('.rgb*.085', '.rgb*bl').replace('uniform float asp,exp,fade;', 'uniform float asp,exp,fade,bl,ao,shp;')),
      depth: new THREE.MeshBasicMaterial({ colorWrite: false }),
    };
  }
  pass(mat, target, clear) { quad.material = mat; this.r.setRenderTarget(target); if (clear) { this.r.setClearColor(0, 0); this.r.clear(true, false, false); } this.r.render(qScene, qCam); }

  buildDeck() {
    // the bench the stadium sits on: dark oiled steel with a faint scribed grid
    const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.fillStyle = '#6a6a6a'; x.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 5200; i++) { const v = 85 + Math.random() * 60 | 0; x.strokeStyle = `rgba(${v},${v},${v},.22)`; x.lineWidth = .6 + Math.random(); const y = Math.random() * 1024, a = Math.random() * 1024, l = 60 + Math.random() * 400; x.beginPath(); x.moveTo(a, y); x.lineTo(a + l, y + (Math.random() - .5) * 3); x.stroke(); }
    x.strokeStyle = 'rgba(30,30,30,.9)'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { const p = i * 256; x.beginPath(); x.moveTo(p, 0); x.lineTo(p, 1024); x.moveTo(0, p); x.lineTo(1024, p); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 9); t.anisotropy = 8;
    this.deck = new THREE.Mesh(new THREE.CircleGeometry(180, 64), new THREE.MeshStandardMaterial({ color: '#15171a', metalness: .75, roughness: .9, roughnessMap: t })); this.deck.position.z = -4.75; this.deck.receiveShadow = true; this.scene.add(this.deck);
  }
  // the Double Line's centre ring lights up and sinks while the floor is down
  pit(down) { const m = this.pitRing; if (!m) return; m.material.emissiveIntensity = down ? 1.6 : .12; m.scale.z = down ? .45 : 1; }
  // a panel of the fading wall: v is what is left of it. It thins and reddens, flashes when struck, and is gone at nothing
  fade_(k, v, hit = true) { const F = this.fades?.[k]; if (!F) return; F.v = v; if (hit) F.fl = 1; this.fadeDraw(F); }
  fadeDraw(F) { const hot = this.hotC ||= new THREE.Color('#ff2a1a'), base = this.lineC ||= new THREE.Color(), f = F.fl || 0; base.set(this.pal.line); for (const [m, o, g] of F.L) { m.visible = F.v > 0 || f > .02; m.material.opacity = F.v > 0 ? o * (.25 + .75 * F.v) + f * .5 : f * .8; m.material.emissive.copy(base).lerp(hot, (1 - F.v) * .85); m.material.color.copy(m.material.emissive); m.material.emissiveIntensity = g * (.5 + .5 * F.v) + f * 2.5; } }
  fadeStep(dt) { if (this.fades) for (const F of this.fades) if (F.fl > .01) { F.fl *= Math.exp(-dt * 7); this.fadeDraw(F); if (F.fl <= .01) { F.fl = 0; this.fadeDraw(F); } } }
  fadeReset() { if (this.fades) for (const F of this.fades) { F.v = 1; F.fl = 0; this.fadeDraw(F); } }
  setArena(ar, pal) {
    this.pal = pal; this.bg = pal.sky || '#0a0b0d'; { const m = this.deck.material; m.color.set(pal.mat || '#15171a'); m.metalness = 0; m.roughness = .97; m.roughnessMap = null; m.envMapIntensity = .5; if (!m.userData.felt) { m.userData.felt = 1; m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO; ${NOISE}`).replace('#include <map_fragment>', `#include <map_fragment>\n float px=length(fwidth(vO.xy)); float wv=(sin(vO.x*52.)*sin(vO.y*52.))*.5+.5; vec2 g=abs(fract(vO.xy/12.)-.5)*12.; float ln=1.-smoothstep(.05,.05+px*1.3,6.-max(g.x,g.y)); float bl=n3(vec3(vO.xy*.22,1.)), fz=n3(vec3(vO.xy*7.,4.)); diffuseColor.rgb*=(.80+.22*bl+.12*fz)*mix(1.,.80+.28*wv,1.-smoothstep(.02,.07,px)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),ln*.20*(.6+.4*fz)); float lint=step(.9965,nh(vec3(floor(vO.xy*4.5),2.))); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86),lint*.35*(1.-smoothstep(.03,.12,px)));`); }; m.needsUpdate = true; } }
    if (this.arena) { this.scene.remove(this.arena); disposeTree(this.arena); for (const o of this.occ) o.geometry.dispose(); } const g = this.arena = new THREE.Group(), R = ar.R, u = this.u; this.ar = ar; this.occ = [];
    const o = [0, 0, 0], P = (a, rho) => { const q = ar.polar(a, rho); return [Math.cos(a) * q, Math.sin(a) * q]; };
    const inGap = a => ar.gap && ar.gap.some(k => { let d = a - k[0]; d -= Math.floor(d / TAU) * TAU; return d < k[1]; });
    // floor
    const nr = 112, na = 224, pos = [], nor = [], idx = []; for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const rho = R * Math.pow(i / nr, .85) * .99995 + 1e-6, a = j / na * TAU, [x, y] = P(a, rho); ar.floor(x, y, o); const l = Math.hypot(o[1], o[2], 1); pos.push(x * S, y * S, o[0] * S); nor.push(-o[1] / l, -o[2] / l, 1 / l); }
    for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + 1, c = a + na + 1, d = c + 1; idx.push(a, c, d, a, d, b); }
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); fg.setIndex(idx);
    const noInk = this.noInk ||= new THREE.DataTexture(new Uint8Array(4), 1, 1); noInk.needsUpdate = true; const ink = this.ink = T(noInk), inkS = this.inkS = T(0), madeT = this.madeT = T(noInk), madeK = this.madeK = T(0);
    const F = pal.fit; const fm = new THREE.MeshPhysicalMaterial({ color: pal.floor, roughness: .56, specularIntensity: .7, envMapIntensity: .8 }); fm.onBeforeCompile = sh => { Object.assign(sh.uniforms, u, { uGrain: T(this.grain()), uInk: ink, uInkS: inkS, uMade: madeT, uMadeK: madeK, uWornB: T(F ? wornBowl() : noInk), uWornT: T(F ? wornTile() : noInk), uWornS: T(1 / (2 * R * S * 1.04)), uGloss: T(F?.gloss ?? .5), uFin: T(F?.fin || 0), uUnder: T(new THREE.Color(F?.under || '#ffffff')), uLine: T(new THREE.Color(pal.line)), uR: T(ar.rail ? ar.rail.R * S : R * S * .7) }); u.uHalf.value = this.half = (ar.cfg.shape === 'round' ? R : R * 1.35) * S * 1.02; floorShader(sh); }; fm.customProgramCacheKey = () => 'floor';
    const floor = new THREE.Mesh(fg, fm); floor.receiveShadow = true; g.add(floor); this.floorMesh = floor; this.occ.push(floor);
    this.trail.half = (ar.cfg.shape === 'round' ? R : R * 1.35) * S * 1.02; u.uHalf.value = this.trail.half;
    // generic strip builder along the outline
    const strip = (rows, a0, a1, mat, cast = true, n = 288) => { const p = [], ix = [], m = Math.max(4, Math.round(n * (a1 - a0) / TAU)); rows.forEach(([rho, z]) => { for (let j = 0; j <= m; j++) { const [x, y] = P(a0 + (a1 - a0) * j / m, rho); p.push(x * S, y * S, z * S); } }); for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + 1, c = a + m + 1, d = c + 1; ix.push(a, b, d, a, d, c); } const k = new THREE.BufferGeometry(); k.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); k.setIndex(ix); k.computeVertexNormals(); const q = new THREE.Mesh(k, mat); q.castShadow = cast; q.receiveShadow = true; g.add(q); return q; };
    const sAge = { value: .45 }, body = surface(new THREE.MeshPhysicalMaterial({ color: pal.body, roughness: .62, side: THREE.DoubleSide }), 'plastic', sAge, 3), trim = surface(new THREE.MeshPhysicalMaterial({ color: pal.line, roughness: .5, side: THREE.DoubleSide }), 'plastic', sAge, 5); const made = (kind, o = {}, w = {}, s = 3) => fitted(surface(new THREE.MeshPhysicalMaterial({ roughness: .62, side: THREE.DoubleSide, ...o }), kind, sAge, s), { map: F.map, under: F.under, lift: F.lift, ...w }), shell = F ? made(F.shell, { color: '#ffffff', metalness: F.metal || 0 }, { round: true, deep: 1, tint: F.tint || '#d8d4d0', scale: 14 }) : body, rib = F ? made(F.shell, { color: '#ffffff', metalness: F.metal || 0 }, { deep: 1, tint: F.tint || '#d8d4d0', scale: 14 }, 5) : body; this.burn ||= T(0); shell.userData.burn = rib.userData.burn = body.userData.burn = trim.userData.burn = this.burn;
    const hR = ar.open ? ar.hR - .0012 : ar.hR, arcs = []; if (ar.gap) { const s = [...ar.gap].sort((a, b) => a[0] - b[0]); s.forEach((k, i) => { const n = s[(i + 1) % s.length]; arcs.push([k[0] + k[1], n[0] + (i === s.length - 1 ? TAU : 0)]); }); } else if (ar.cfg.fade) for (let i = 0; i < ar.cfg.fade; i++) arcs.push([(i + .02) * TAU / ar.cfg.fade, (i + .98) * TAU / ar.cfg.fade]); else arcs.push([0, TAU]);
    this.fades = ar.cfg.fade ? arcs.map(() => ({ v: 1, to: 1, L: [] })) : null; if (this.fades) { this.occ.push(strip([[R * .9999, hR], [R + .0032, hR + .0004], [R + .0040, hR - .002], [R + .0040, -.052]], 0, TAU, shell)); strip([[R + .0041, hR - .004], [R + .0044, hR - .0045], [R + .0044, hR - .0095], [R + .0041, hR - .010]], 0, TAU, trim); }
    if (ar.open) { this.occ.push(strip([[R * .9999, hR], ...(ar.kerb ? [[R, ar.kerb - .0006], [R + .0005, ar.kerb], [R + .0012, ar.kerb], [R + .0015, ar.kerb - .0006]] : []), [R + .0015, hR - .002], [R + .0015, hR - .012], [R - .006, hR - .016], [R - .01, -.052]], 0, TAU, shell)); strip([[R + .0016, hR - .004], [R + .0019, hR - .0045], [R + .0019, hR - .0075], [R + .0016, hR - .008]], 0, TAU, trim); }
    else for (const [a0, a1] of arcs) {
      const top = ar.wall.top, w = .0032;
      if (!this.fades) this.occ.push(strip([[R + .0002, hR], [R + .0002, hR + .003], [R + w + .002, hR + .003], [R + w + .010, hR - .004], [R + w + .016, -.052]], a0, a1, shell));
      if (!this.fades) strip([[R + w + .0035, hR + .0022], [R + w + .0062, hR + .0004]], a0, a1, trim, false);
      const rip = this.uRip ||= { uWa: T(new Float32Array(12)), uWb: T(new Float32Array(12)), uTop: T(1) }; rip.uTop.value = top * S;
      const glass = o => { const m = new THREE.MeshPhysicalMaterial({ color: F && !o.emissive ? '#7f97a8' : pal.glass, metalness: 0, roughness: .06, transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6, ...o }); m.onBeforeCompile = sh => { Object.assign(sh.uniforms, rip); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWa[12],uWb[12],uTop;').replace('#include <begin_vertex>', `#include <begin_vertex>
        { float a=atan(position.y,position.x), z=clamp((position.z-uTop+4.)/4.,0.,1.), y=0.; for(int n=0;n<12;n++) y+=uWa[n]*cos(float(n)*a)+uWb[n]*sin(float(n)*a); transformed.xy+=normalize(position.xy)*y*100.*z*z*(3.-z)*.5; }`); }; m.customProgramCacheKey = () => 'wall'; return F ? aged(m, top * S, F.glass, o.depthTest ? 1 : .6) : m; };
      const mk = (l, sd) => { const m = strip([[R + .0002, hR + .003], [R + .0002, top], [R + w, top], [R + w, hR + .003]], a0, a1, glass({ clippingPlanes: [sd], depthTest: l === 0 }), false); m.receiveShadow = false; m.layers.set(l); m.renderOrder = 5; const e = strip([[R, top - .0004], [R + .0003, top + .0003], [R + w - .0003, top + .0003], [R + w, top - .0004]], a0, a1, glass({ opacity: .55, clippingPlanes: [sd], depthTest: l === 0, emissive: pal.glass, emissiveIntensity: .12 }), false); e.receiveShadow = false; e.layers.set(l); e.renderOrder = 6; if (this.fades) { const F = this.fades[arcs.findIndex(q => q[0] === a0)]; m.material.color.set(pal.line); m.material.emissive.set(pal.line); F.L.push([m, .34, .22], [e, .9, 1.1]); for (const [q, o, g] of F.L) { q.material.opacity = o; q.material.emissiveIntensity = g; } } };
      mk(0, this.farPlane); mk(2, this.nearPlane);
    }
    if (ar.lid) { // clear dome with a launch opening
      this.lidG = new THREE.Group(); const back = []; const L = ar.lid, rows = [], n = 14; for (let i = 0; i <= n; i++) { const r = L.ro + (R + .0032 - L.ro) * i / n; rows.push([r, L.z(Math.min(r, R)) + .0004]); }
      const dome = o => { const m = new THREE.MeshPhysicalMaterial({ color: F ? '#1c232a' : pal.glass, metalness: 0, roughness: .05, transparent: true, opacity: F ? .045 : .07, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.5, ...o }); return F ? aged(m, 99, F.glass, o.depthTest ? .5 : .3) : m; }, ring = [[L.ro + .0002, L.zo - .0022], [L.ro - .0012, L.zo - .0004], [L.ro - .0008, L.zo + .0016], [L.ro + .0014, L.zo + .0022], [L.ro + .0040, L.zo + .0008], [L.ro + .0036, L.zo - .0008]];
      { const cm = surface(new THREE.MeshPhysicalMaterial({ color: '#23262b', roughness: .55 }), 'plastic', sAge, 11); for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + TAU / 8, p = P(a, R + .0036), m = new THREE.Mesh(new THREE.BoxGeometry(.42, 1.5, .9), cm); m.position.set(p[0] * S, p[1] * S, L.zt * S - .22); m.rotation.z = Math.atan2(p[1], p[0]); m.castShadow = m.receiveShadow = true; const h = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, 1.56, 12), cm); h.position.set(.12, 0, .4); m.add(h); g.add(m); } }
      for (const [l, sd] of [[0, this.farPlane], [2, this.nearPlane]]) { const m = strip(rows, 0, TAU, dome({ clippingPlanes: [sd], depthTest: l === 0 }), false); m.receiveShadow = false; m.layers.set(l); m.renderOrder = 7; back.push(m); m.userData.pane = true; const e = strip(ring, 0, TAU, new THREE.MeshPhysicalMaterial({ color: pal.line, roughness: .3, clearcoat: .7, side: THREE.DoubleSide, transparent: true, opacity: l ? .5 : 1, clippingPlanes: [sd], depthTest: l === 0 }), false); e.receiveShadow = false; e.layers.set(l); e.renderOrder = 8; back.push(e); }
      // the band the dome sits in: it goes all the way round, over the pockets too, so wall and dome are one thing
      if (F) for (const [l, sd] of [[0, this.farPlane], [2, this.nearPlane]]) { const zt = L.zt, b = strip([[R - .0010, zt - .0030], [R - .0016, zt - .0012], [R - .0008, zt + .0010], [R + .0016, zt + .0018], [R + .0040, zt + .0008], [R + .0046, zt - .0012], [R + .0038, zt - .0030], [R - .0010, zt - .0030]], 0, TAU, surface(new THREE.MeshPhysicalMaterial({ color: '#c3c9d2', metalness: .85, roughness: .34, clearcoat: .4, side: THREE.DoubleSide, clippingPlanes: [sd], depthTest: l === 0 }), 'brushed', { value: .4 }, 3), false); b.receiveShadow = false; b.layers.set(l); b.renderOrder = 8; back.push(b); }
      g.remove(...back); this.lidG.add(...back); this.lidG.position.z = 0; g.add(this.lidG);
    } else this.lidG = null;
    if (!ar.open && !this.fades) { const sm = surface(new THREE.MeshStandardMaterial({ color: '#8c9097', metalness: 1, roughness: .42 }), 'brushed', { value: .5 }, 2), sg = new THREE.CylinderGeometry(.17, .17, .08, 20), sl = new THREE.BoxGeometry(.25, .05, .03), dk = new THREE.MeshStandardMaterial({ color: '#101114', roughness: 1 }), f = [0, 0, 0]; sg.rotateX(Math.PI / 2);
      for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + .2; if (inGap(a) || inGap(a + .05) || inGap(a - .05)) continue; const p = P(a, R + .0098), m = new THREE.Mesh(sg, sm), s = new THREE.Mesh(sl, dk), s2 = new THREE.Mesh(sl, dk); m.position.set(p[0] * S, p[1] * S, hR * S - .0); s.position.z = s2.position.z = .035; s.rotation.z = k * 1.9; s2.rotation.z = s.rotation.z + Math.PI / 2; m.add(s, s2); m.receiveShadow = true; g.add(m); } }
    let sq = null; if (ar.cfg.frame) { // the square tray the round floor is moulded into, set back so the exits have room at the front
      const F = ar.cfg.frame * 1e-3, off = ar.cfg.back * 1e-3; sq = a => { const c = Math.cos(a), s = Math.sin(a); let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const r = (lo + hi) / 2, x = r * c / F, y = (r * s + off) / F; x ** 10 + y ** 10 < 1 ? lo = r : hi = r; } return lo; }; const A = [...arcs.map(q => [...q, 0]), ...(ar.gap || []).map(([a, w]) => [a, a + w, 1])];
      for (const [a0, a1, pk] of A) { const p = [], ix = [], m = Math.max(8, Math.round(260 * (a1 - a0) / TAU)), top = pk ? (ar.tub ? hR : hR - .010) : hR + .003, rows = [...(pk ? [[0, -.045]] : []), [0, top], [.12, top + .0002], [.93, top + .0002], [.985, top - .001], [1, top - .005], [1.004, -.02], [1.012, null]]; rows.forEach(([k, z]) => { for (let j = 0; j <= m; j++) { const a = a0 + (a1 - a0) * j / m, r0 = pk ? R + ar.tray - .002 : R + .0054, ro = Math.max(sq(a), r0 + .005), r = k <= 1 ? r0 + (ro - r0) * k : ro * k; p.push(Math.cos(a) * r * S, Math.sin(a) * r * S, (z == null ? -.0475 : z) * S); } }); for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + 1, c = a + m + 1, d = c + 1; ix.push(a, b, d, a, d, c); }
        const k = new THREE.BufferGeometry(); k.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); k.setIndex(ix); k.computeVertexNormals(); const q = new THREE.Mesh(k, shell); q.castShadow = q.receiveShadow = true; g.add(q); this.occ.push(q); }
    }
    if (ar.gap) { // pocket trays and posts
      if (ar.tub) for (const [a0, w] of ar.gap) { // a shallow tray, and clear walls round it as high as the ring's own
        const t = ar.tub, n = 10, rows = [[R - .0002, hR]]; for (let i = 0; i <= n; i++) { const v = i / n; rows.push([R + .002 + t.r * v, hR - t.D * v * v * (3 - 2 * v)]); } rows.push([t.back, hR - t.D], [t.back, hR + .001], [t.back + .0038, hR + .001]); this.occ.push(strip(rows, a0, a0 + w, shell));
        const pane = (l, sd, o = {}) => new THREE.MeshPhysicalMaterial({ color: '#9fb6c6', metalness: 0, roughness: .06, transparent: true, opacity: .14, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6, clippingPlanes: [sd], depthTest: l === 0, ...o }), z1 = hR + t.h;
        for (const [l, sd] of [[0, this.farPlane], [2, this.nearPlane]]) { const add = (m, k) => { m.castShadow = m.receiveShadow = false; m.layers.set(l); m.renderOrder = k; if (!m.parent) g.add(m); }; add(strip([[t.back, hR], [t.back, z1]], a0, a0 + w, pane(l, sd), false), 5); add(strip([[R + .003, z1], [t.back, z1]], a0, a0 + w, pane(l, sd, { opacity: .07 }), false), 5); add(strip([[t.back - .0004, z1], [t.back + .0008, z1 + .0005], [t.back + .002, z1]], a0, a0 + w, pane(l, sd, { opacity: .5, emissive: pal.glass, emissiveIntensity: .12 }), false), 6);
          for (const e of [0, 1]) { const [p, q] = [P(a0 + e * w, R + .004), P(a0 + e * w, t.back)], k = new THREE.BufferGeometry(); k.setAttribute('position', new THREE.Float32BufferAttribute([p[0], p[1], hR - t.D, q[0], q[1], hR - t.D, q[0], q[1], z1, p[0], p[1], z1].map(v => v * S), 3)); k.setIndex([0, 1, 2, 0, 2, 3]); k.computeVertexNormals(); add(new THREE.Mesh(k, pane(l, sd)), 5); } }
      } else for (const [a0, w] of ar.gap) { this.occ.push(strip([[R, hR], [R + .0012, hR + .002], [R + .0014, hR + .007], [R + .003, hR + .0076], [R + .0044, hR + .006], [R + .005, -.045], ...(ar.cfg.frame ? [[R + ar.tray, -.045]] : [[R + .07, -.045], [R + .072, -.03], [R + .075, -.03], [R + .077, -.052]])], a0, a0 + w, shell)); strip([[R + .0016, hR + .0071], [R + .0028, hR + .0078], [R + .0040, hR + .0068]], a0, a0 + w, trim, false);
        for (const e of [0, 1]) { const a = a0 + e * w, q = [[R + .001, .0], [sq ? Math.max(sq(a) - .0015, R + .01) : R + ar.tray - .001, 0]].map(k => P(a, k[0])), m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), rib), dx = (q[1][0] - q[0][0]) * S, dy = (q[1][1] - q[0][1]) * S; { const hh = ar.cfg.frame ? (hR + .045 + .002) * S : 3.4; m.scale.set(Math.hypot(dx, dy), .22, hh); m.position.set((q[0][0] + q[1][0]) * S / 2, (q[0][1] + q[1][1]) * S / 2, ar.cfg.frame ? hh / 2 - 4.5 : -3.5); } m.rotation.z = Math.atan2(dy, dx); if (F) { m.scale.y = .42; m.updateMatrix(); m.geometry.applyMatrix4(m.matrix); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.setScalar(1); } m.receiveShadow = m.castShadow = true; g.add(m); } }
      if (F) { const q = F.post, pm = made(q.kind, { color: q.color, metalness: q.metal || 0, roughness: q.rough ?? .5 }, { mix: 0, wear: .8 }, 6), bm = made(q.trim?.kind || 'cast', { color: q.trim?.color || pal.line, metalness: q.trim?.metal ?? .7, roughness: .42 }, { mix: 0, wear: .8 }, 8), h = (ar.wall.top - hR + .012) * S; for (const p of ar.posts) { const [main, more] = POSTS[q.shape](h), a = Math.atan2(p[1], p[0]); for (const [ge, mt] of [[main, pm], ...more.map(k => [k, bm])]) { const m = new THREE.Mesh(ge.rotateZ(a).translate(p[0] * S, p[1] * S, (hR - .008) * S), mt); m.castShadow = m.receiveShadow = true; g.add(m); if (mt === pm) this.occ.push(m); } } }
      else for (const p of ar.posts) { const h = (ar.wall.top - hR + .012) * S, m = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, h, 28), trim); m.rotation.x = Math.PI / 2; m.position.set(p[0] * S, p[1] * S, (hR - .008) * S + h / 2); m.castShadow = m.receiveShadow = true; g.add(m); this.occ.push(m); }
    }
    const railN = g.children.length;
    if (ar.rail) { // toothed rail: base plus instanced teeth, following the outline
      const rr = ar.rail.R, runs = []; if (ar.rail.gap) { const s = [...ar.rail.gap].sort((a, b) => a[0] - b[0]); s.forEach((k, i) => { const n = s[(i + 1) % s.length]; runs.push([k[0] + k[1], n[0] + (i === s.length - 1 ? TAU : 0)]); }); } else runs.push([0, TAU]); const z = r => { ar.prof(r, o); return o[0]; }, rm = F ? made(F.rail.kind, { color: F.rail.color, metalness: (F.rail.metal || 0) * .7, roughness: F.rail.rough ?? .42, envMapIntensity: 1.5, emissive: F.rail.color, emissiveIntensity: .13 }, { mix: 0, wear: .7, scale: 5 }, 7) : surface(new THREE.MeshPhysicalMaterial({ color: pal.rail, roughness: .46, side: THREE.DoubleSide }), 'plastic', { value: .7 }, 7), rb = F ? made(F.shell, { color: '#ffffff', metalness: F.metal || 0 }, { tint: F.tint || '#d8d4d0', scale: 14 }, 9) : rm;
      // the rail may leave the outline and kick in toward the middle: the wall of it is laid along its own line, point by point
      const bend = a => ar.rail.bend ? ar.rail.bend(a) : 1, bent = (sec, a0, a1) => { const n = Math.max(24, Math.ceil((a1 - a0) * 80)), p = [], ix = [], f = [0, 0, 0]; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, c = Math.cos(a), s = Math.sin(a), r0 = ar.polar(a, rr) * bend(a); for (const [dr, h] of sec) { const r = r0 + dr; ar.prof(rr * bend(a) + dr, o); p.push(c * r * S, s * r * S, (o[0] + h) * S); } } const m = sec.length; for (let i = 0; i < n; i++) for (let k = 0; k < m - 1; k++) { const a = i * m + k, b = a + 1, c = a + m, d = c + 1; ix.push(a, c, b, b, c, d); } const k = new THREE.BufferGeometry(); k.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); k.setIndex(ix); k.computeVertexNormals(); const q = new THREE.Mesh(k, rb); q.castShadow = q.receiveShadow = true; g.add(q); };
      for (const [a0, a1] of runs) if (a1 - a0 > .02) bent([[.0004, 0], [.0004, .0046], [.0022, .0050], [.0040, .0002]], a0, a1);
      for (const [x0, y0, x1, y1] of ar.rail.guides) { const n = 24, p = [], ix = [], l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l * .001, ny = (x1 - x0) / l * .001, f = [0, 0, 0]; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; ar.floor(x, y, f); for (const [s, h] of [[1, -.001], [1, .0046], [.6, .005], [-.6, .005], [-1, .0046], [-1, -.001]]) p.push((x + nx * s) * S, (y + ny * s) * S, (f[0] + h) * S); } for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) { const a = i * 6 + k, b = a + 1, c = a + 6, d = c + 1; ix.push(a, b, d, a, d, c); } const k = new THREE.BufferGeometry(); k.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); k.setIndex(ix); k.computeVertexNormals(); const m = new THREE.Mesh(k, rm); m.castShadow = m.receiveShadow = true; g.add(m); }
      for (const [a0, a1] of runs) { if (a1 - a0 < .02) continue; const pts = []; let L = 0, pr = null; for (let i = 0; i <= 4000; i++) { const a = a0 + (a1 - a0) * i / 4000, p = P(a, rr).map(v => v * bend(a)); if (pr) L += Math.hypot(p[0] - pr[0], p[1] - pr[1]); pr = p; pts.push([p[0], p[1], L, z(rr * bend(a))]); } const n = Math.floor(L / .0024), im = new THREE.InstancedMesh(TOOTH[F?.rail.tooth || 'gear'](), rm, n), ob = new THREE.Object3D(), plain = a => ar.rail.smooth?.some(g => { let q = a - g[0]; q -= Math.floor(q / TAU) * TAU; return q < g[1]; }); let q = 0; for (let i = 0; i < n; i++) { const w = i * L / n; while (pts[q + 1][2] < w) q++; const p = pts[q], e = pts[q + 1]; ob.position.set(p[0] * S, p[1] * S, (p[3] + .0024) * S); ob.rotation.z = Math.atan2(e[1] - p[1], e[0] - p[0]) + Math.PI / 2; ob.scale.setScalar(plain(Math.atan2(p[1], p[0])) ? 0 : 1); ob.updateMatrix(); im.setMatrixAt(i, ob.matrix); } im.castShadow = im.receiveShadow = true; g.add(im); }
    }
    this.railing = g.children.slice(railN);
    this.pitRing = null; if (ar.cfg.pit) { const q = ar.cfg.pit.R, f = [0, 0, 0]; ar.floor(q, 0, f); const m = new THREE.Mesh(new THREE.TorusGeometry(q * S, .17, 10, 96), new THREE.MeshStandardMaterial({ color: pal.rail, emissive: pal.rail, emissiveIntensity: .15, roughness: .45 })); m.position.z = f[0] * S + .1; m.receiveShadow = true; g.add(m); this.pitRing = m;
      const teeth = new THREE.InstancedMesh(new THREE.BoxGeometry(.3, .1, .2), m.material, 72), ob = new THREE.Object3D(); for (let i = 0; i < 72; i++) { const a = i * TAU / 72; ob.position.set(Math.cos(a) * (q * S - .22), Math.sin(a) * (q * S - .22), 0); ob.rotation.z = a; ob.updateMatrix(); teeth.setMatrixAt(i, ob.matrix); } m.add(teeth); }
    if (ar.cfg.hop && ar.rail) { // the drop ramps: the rail climbs to a lip, four times round
      const rr = ar.rail.R, z = r => { ar.prof(r, o); return o[0]; }, mat = new THREE.MeshStandardMaterial({ color: pal.line, roughness: .4, side: THREE.DoubleSide });
      for (let k = 0; k < 4; k++) { const a0 = k * TAU / 4 + TAU / 16, n = 24, p = [], ix = []; for (let j = 0; j <= n; j++) { const t = j / n, a = a0 + t * TAU / 8; for (const r of [rr + .0006, rr + .012]) { const [x, y] = P(a, r); p.push(x * S, y * S, (z(r) + .0052 + .016 * t * t) * S); } } for (let j = 0; j < n; j++) { const a = j * 2; ix.push(a, a + 1, a + 3, a, a + 3, a + 2); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setIndex(ix); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; g.add(m); } }
    this.pal = pal; this.relight();
    this.scene.add(g); this.trail.clear(); this.key.target.position.set(0, 0, 0); this.key.angle = Math.atan((ar.outR * 1.35 * S) / 58);
    // depth-only copies used while the tops are drawn
    for (const c of this.occScene?.children || []) c.geometry.dispose(); this.occScene?.clear(); const os = this.occScene = this.occScene || new THREE.Scene(), op = [], ox = [], ov = new V3(); for (const m of this.occ) { m.updateMatrix(); const p = m.geometry.attributes.position, b = op.length / 3; for (let i = 0; i < p.count; i++) { ov.fromBufferAttribute(p, i).applyMatrix4(m.matrix); op.push(ov.x, ov.y, ov.z); } const x = m.geometry.index; for (let i = 0; i < x.count; i++) ox.push(b + x.getX(i)); }
    const og = new THREE.BufferGeometry(); og.setAttribute('position', new THREE.Float32BufferAttribute(op, 3)); og.setIndex(ox); const oc = new THREE.Mesh(og, this.depthMat ??= new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide })); oc.frustumCulled = false; os.add(oc); os.matrixWorldAutoUpdate = false; os.updateMatrixWorld(true);
  }
  // broken pieces: the real outline of each, with rough fresh faces where it cracked
  frags(B) {
    const M = this.fr ||= new Map(), on = new Set(); for (const b of B) { if (!b.frag) continue; const t = this.tops[b.owner]; if (!t) continue; let m = M.get(b.id); if (m && m.userData.src !== b.frag) { this.scene.remove(m); m.geometry.dispose(); m = null; }
      if (!m) { const h = (b.frag.zhi - b.frag.zlo) * S, bv = Math.min(.05, h * .08), g = new THREE.ExtrudeGeometry(new THREE.Shape(b.frag.pts.map(p => new THREE.Vector2(p[0] * S, p[1] * S))), { depth: h - 2 * bv, bevelEnabled: true, bevelThickness: bv, bevelSize: bv * .8, bevelOffset: -bv * .8, bevelSegments: 1, steps: 1, curveSegments: 1 }); g.translate(0, 0, (b.frag.zlo - b.frag.zc) * S + bv);
        const k = fragMat(t.spec.blade.metal);
        m = new THREE.Mesh(g, k); m.userData.src = b.frag; m.castShadow = m.receiveShadow = true; m.layers.set(1); this.scene.add(m); M.set(b.id, m); }
      m.visible = b.active; if (b.active) { const s = b.s; m.position.set(s[0] * S, s[1] * S, s[2] * S); m.quaternion.set(s[10], s[11], s[12], s[9]); } on.add(b.id); }
    for (const [id, m] of M) if (!on.has(id)) { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); M.delete(id); }
  }
  // what past battles did to this top: outline, scars in the metal, scratched and grubby plastic, paint worn off the high spots
  age(i, w) {
    const u = this.tops[i]?.main.userData; if (!u || !w) return; u.age.value = 1 - Math.exp(-w.n / 7); if (w.w?.dR) { const R = u.def.c.R; u.rim.userData.reshape(R.map((r, k) => r + (w.w.dR[k] || 0) * 1e-6)); }
    this.tops[i].old = w; this.tops[i].fresh = false;
    for (const [k, q] of SKINS) if (q[0] === u.tex.image) SKINS.delete(k);      // about to be scratched: no longer a clean one
    const x = u.tex.image.getContext('2d'), y = u.orm.image.getContext('2d'), b = u.spec.blade, col = '#' + new THREE.Color(METALS[b.metal].color).getHexString(); let s = 7 + w.n; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, k = Math.min(140, w.n * 9);
    for (let q = 0; q < k; q++) { const a = rnd() * TAU, r = (b.R - b.depth * rnd() - rnd() ** 2 * 5) / 10, l = .03 + rnd() * .10; for (const [c, st] of [[x, col], [y, 'rgb(0,70,255)']]) { c.strokeStyle = st; c.globalAlpha = .35 + .5 * rnd(); c.lineWidth = .012 + .03 * rnd(); c.beginPath(); c.arc(0, 0, r, a, a + l); c.stroke(); c.globalAlpha = 1; } }
    u.tex.needsUpdate = u.orm.needsUpdate = true; this.past(this.tops[i]); this.mk = null;
  }
  envOf(mood) { return studio(this.r, mood); }
  // a battle passes reuse: tops just built for its match-up screen, and not yet played with, are used as they are
  setTops(specs, reuse) { const key = JSON.stringify(specs), had = this.unused; this.unused = reuse ? null : key; if (reuse && key === had) return; for (const t of this.tops) { this.scene.remove(t.main, t.spare); disposeTree(t.main); } this.tops = specs.map(s => { const main = makeTopMesh(s), spare = new THREE.Group(); this.scene.add(main, spare); return { main, spare, spec: s, col: new THREE.Color(s.colors[0]) }; }); }

  // Shaders are compiled before a battle starts, in the background where the browser can, and then kept for good. three.js drops a program as soon as
  // the last material using it goes, so every rematch used to compile them all again in the middle of the fight.
  hold() { const H = this.held ||= new Set(); for (const p of this.r.info.programs) if (!H.has(p)) { H.add(p); p.usedTimes++; } }
  // ask the driver to build every shader these objects need, on its own threads, and wait without blocking the page
  // Start building every shader these need, in the background; returns a count of those still to come. three.js builds with however many clipping planes the
  // last thing drawn had, so whatever is cut by a plane has to be asked for separately, or its real shader is built in the middle of a frame.
  issue(objs, scene = this.scene, cam = this.cam) {
    const { r } = this, t = r.getRenderTarget(), had = new Set(r.info.programs), ms = new Set(), cut = [], L = [objs].flat(); if (!this.K) return () => 0; const dot = planes => new THREE.Mesh(new THREE.PlaneGeometry(.01, .01), new THREE.MeshBasicMaterial({ clippingPlanes: planes })), go = o => { for (const m of r.compile(o, cam, scene)) ms.add(m); };
    for (const o of L) o.traverse(q => { if (q.material?.clippingPlanes?.length) cut.push([q, q.material]); });
    this.sip(this.dot ||= dot(null)); r.setRenderTarget(this.K); for (const c of cut) c[0].material = null; try { L.forEach(go); } finally { for (const [q, m] of cut) q.material = m; }
    if (cut.length) { this.sip(this.dotCut ||= dot([this.farPlane])); r.setRenderTarget(this.K); for (const [q] of cut) go(q); this.sip(this.dot); } r.setRenderTarget(t); this.hold();
    // A top can be swapped out meanwhile, and then its materials have no program any more: skip those.
    // Firefox cannot say whether a shader is done, and asking anything about it blocks the page. There, wait for the card to work through its queue.
    if (!r.extensions.has('KHR_parallel_shader_compile')) { let n = r.info.programs.some(p => !had.has(p)) ? 1 : 0; if (n) this.settled().finally(() => { n = 0; }); return () => n; }
    return () => [...ms].filter(m => { const p = r.properties.get(m).currentProgram; return p && !p.isReady(); }).length;
  }
  async compile(objs, show) {
    const left = this.issue(objs), all = left();
    for (let n; (n = left());) { show?.(1 - n / all); await new Promise(q => setTimeout(q, 15)); }
  }
  sip(q) { const { r, scene } = this, t = r.getRenderTarget(), V = scene.children.filter(o => !o.isLight && o.visible && !o.target), m = this.cam.layers.mask; for (const o of V) o.visible = false; scene.add(q); this.cam.layers.set(0); r.setRenderTarget(this.tiny ||= new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType })); r.render(scene, this.cam); scene.remove(q); for (const o of V) o.visible = true; this.cam.layers.mask = m; r.setRenderTarget(t); }
  async prime() { const left = this.occScene ? this.issue(this.occScene, this.occScene) : () => 0; await this.compile(this.scene); while (left()) await new Promise(q => setTimeout(q, 15)); }
  // wait until the card has caught up, one screen refresh at a time, so whatever else is on the page keeps moving
  async settled() {
    const gl = this.r.getContext(), f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), beat = () => new Promise(q => { const t = setTimeout(q, 60); requestAnimationFrame(() => { clearTimeout(t); q(); }); }); gl.flush();
    for (let i = 0; i < 200; i++) { await beat(); const s = gl.clientWaitSync(f, 0, 0); if (s !== gl.TIMEOUT_EXPIRED) break; } gl.deleteSync(f);
  }
  // Drivers finish a shader only when it is first drawn, and doing that for a whole arena at once freezes the page. Draw every new kind of thing once, out of
  // sight, one at a time with a breather after each. Kinds already met are skipped. stop() ends it early, and may take its time over the answer to make it wait.
  async warm(stop = () => false) {
    const { r, scene, cam, m } = this, met = this.warmed ||= new Set(), L = [], seen = new Set(); if (!this.K) return; scene.traverse(o => { if (o.isMesh && !o.isLight) L.push(o); });
    const tiny = this.tiny ||= new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }), draw = (o, sh) => { const k = o.layers.mask, f = o.frustumCulled, c = cam.layers.mask, t = r.getRenderTarget(), on = []; for (let p = o; p; p = p.parent) if (!p.visible) { p.visible = true; on.push(p); }
      o.layers.set(31); o.frustumCulled = false; cam.layers.set(31); r.shadowMap.needsUpdate = sh; r.setRenderTarget(tiny); r.render(scene, cam); r.shadowMap.needsUpdate = false; o.layers.mask = k; o.frustumCulled = f; cam.layers.mask = c; for (const p of on) p.visible = false; r.setRenderTarget(t); };
    for (const o of L) { const a = o.material, id = [r.properties.get(a).currentProgram?.id ?? a.uuid, o.isInstancedMesh, a.side, a.transparent, o.castShadow].join(); if (met.has(id) || seen.has(id)) continue; seen.add(id); draw(o, false); await this.settled(); if (await stop()) return; if (o.castShadow) { draw(o, true); await this.settled(); if (await stop()) return; } met.add(id); }
    if (!met.has('trail')) { const t = r.getRenderTarget(); this.trail.line(0, 0, 0, 0, 0, { r: 0, g: 0, b: 0 }, 0); this.trail.flush(); r.setRenderTarget(t); met.add('trail'); await this.settled(); if (await stop()) return; }     // the paths the tops draw on the floor
    for (const k of ['down', 'up', 'add', 'mix', 'out', ...(this.q.dof ? ['dof'] : [])]) { if (met.has(k)) continue; const t = r.getRenderTarget(); for (const u of ['t', 't2', 't3']) if (m[k].uniforms[u] && !m[k].uniforms[u].value) m[k].uniforms[u].value = this.B[5].texture; this.pass(m[k], k === 'out' ? this.B[4] : this.Dof); r.setRenderTarget(t); met.add(k); await this.settled(); if (await stop()) return; }
    this.hold();
  }
  // Everything a battle could need on the graphics card, made before the first one starts: one of every kind of surface, then a hidden rehearsal
  // with sparks, chips and shards, so nothing is built for the first time in the middle of a fight.
  async ready(base, pl, show) {
    const seen = new Set(), g = new THREE.Group(), fins = ['satin', 'matte', 'frosted', 'clear', 'glossy', 'pearl', 'chrome'], trash = []; let n = 0;
    for (const [k, m] of Object.entries(METALS)) { if (k === 'abs') continue; const id = [OF[k] || 'cast', !!m.irid, !!m.solid, !!m.clear].join(); if (seen.has(id)) continue; seen.add(id);
      for (const rim of ['bare', n % 4 ? 'rubber' : 'nylon']) { const s = structuredClone(base); s.blade.metal = k; s.blade.rim = rim; if (s.trim) s.trim.finish = fins[n % 7]; if (n % 3 === 1) s.tip = 'rubber'; n++; const t = makeTopMesh(s); g.add(t); trash.push(t); await new Promise(q => setTimeout(q, 0)); } }
    const box = new THREE.BoxGeometry(1, 1, 1); for (const k of ['steel', 'glass', 'marble']) { const q = new THREE.Mesh(box, fragMat(k)); q.receiveShadow = q.castShadow = true; g.add(q); }
    for (const clear of [false, true]) { const q = new THREE.InstancedMesh(box, new THREE.MeshStandardMaterial({ metalness: 0, roughness: .3, transparent: clear, opacity: clear ? .6 : 1 }), 1); q.setColorAt(0, new THREE.Color(1, 1, 1)); g.add(q); }
    await this.compile([this.scene, g], show);
    // some drivers only finish a shader when it is first drawn, so draw each one once, out of sight and a few at a time
    const L = []; g.traverse(q => { if (q.isMesh) { q.layers.set(0); q.frustumCulled = false; L.push(q); } }); for (const q of L) q.removeFromParent();
    const done = new Set(); for (const q of L) { const id = q.material.type + q.material.customProgramCacheKey() + q.material.transparent + q.material.side + !!q.isInstancedMesh + !!q.material.iridescence + !!q.material.clearcoat + !!q.material.map + !!q.material.flatShading + q.receiveShadow + !!q.material.metalnessMap + !!q.instanceColor; if (done.has(id)) continue; done.add(id); this.sip(q); await new Promise(z => setTimeout(z, 0)); }
    while (!pl.ch.length) await new Promise(q => setTimeout(q, 15)); pl.sample(); const p = [0, 0, .02], v = [.3, 0, .5], o = { shutter: 1e-4, dt: 0, simDt: 1e-5 };
    this.sparks.emit(p, v, 20, 1, 2500, .6, .3); this.debris.emit(p, v, 2e-4, '#888888'); this.dust.flecks(p, v, 3, .1, '#888888'); this.shards.splinters(p, v, 3, '#888888'); this.trail.line(0, 0, .001, .001, .05, { r: 0, g: 0, b: 0 }, 0);
    this.trail.settle(); const cast = new THREE.Group(); for (const q of L) if (q.castShadow) cast.add(q); this.scene.add(cast);      // their shadows need shaders too
    this.marks(pl, pl.cfg.specs); this.frame(pl, o); await new Promise(q => setTimeout(q, 0)); this.scene.remove(cast); this.frame(pl, o); this.hold();
    for (const q of L) { q.geometry.dispose(); q.material.dispose(); } for (const t of trash) { t.userData.scars?.dispose(); for (const k of ['tex', 'orm']) t.userData[k]?.dispose?.(); } for (const k of ['sparks', 'debris', 'dust', 'shards']) this[k].clear(); this.mk = null; this.stocked = true;
  }

  // Damage shown always matches the moment shown: going back in time takes the later marks off again.
  marks(pl, specs) {
    if (this.mk !== pl || pl.t < this.mt - 1e-6) { this.mk = pl; this.mi = 0; for (const t of this.tops) { const q = t.main.userData.scars; if (q) { q.reset(); this.past(t, specs); } } } this.mt = pl.t; const E = pl.ev, t0 = performance.now(); let n = 0;
    for (; this.mi < E.length && E[this.mi].t <= pl.t && n < 40 && performance.now() - t0 < 2; this.mi++) { const e = E[this.mi]; if (e.type === 'hit' && !e.part && e.peak > 25) { n++; this.mark(pl, e, e.a, specs); this.mark(pl, e, e.b, specs); } else if (e.type === 'chip') { const o = pl.bodies[e.a]?.owner ?? e.a, q = this.tops[o]?.main.userData.scars; if (q) q.chip(e.ia, true, Math.max(.25, e.h * 1e3)); } }
    for (const t of this.tops) { const q = t.main.userData.scars; if (!q) continue; q.flush(this.r); const h = t.hot, u = q.u.uHot.value; if (h && pl.t >= h.t && pl.t - h.t < .02) u.set(h.a, h.z, h.r, h.g * Math.exp(-(pl.t - h.t) / h.tau)); else u.w = 0; }
  }
  mark(pl, e, id, specs) {
    const o = id < this.tops.length ? id : pl.bodies[id]?.owner; if (o == null || (pl.bodies[id]?.piece ?? 0) === 1) return; const T = this.tops[o], q = T?.main.userData.scars; if (!q) return; const other = specs[(id === e.a ? e.b : e.a) % 100] || specs[pl.bodies[id === e.a ? e.b : e.a]?.owner], p = pack(id === e.a ? e : { ...e, a: -1 }, id === e.a ? id : -2);
    const c = other ? new THREE.Color(METALS[other.blade.metal].color).toArray().map(v => Math.min(255, v ** .4545 * 245)) : null; q.cut(unpack(p, c)); if (e.T > 900) T.hot = { t: e.t - e.ms * 1e-3, a: p[0] * TAU, z: q.u.uZ.value.x + p[1] / 10, r: Math.max(.03, p[3] / 10), g: Math.min(1, (e.T - 850) / 800), tau: 4e-4 + p[3] * p[3] * 2e-3 };
  }
  past(t) { const q = t.main.userData.scars, w = t.old; if (!q || !w) return; (w.m || []).forEach((m, i, l) => { if (m.length >= 9) q.cut(unpack(m, m[9] ? m[9].split(',').map(Number) : null), Math.min(1, (l.length - i) / 90)); }); q.flush(this.r); }
  // The wall's ripples: the same twelve strip modes as the physics, rung by the last few impacts
  ripple(pl) {
    const w = this.ar.wall; if (!w || !this.uRip) return; const A = this.uRip.uWa.value, B = this.uRip.uWb.value; A.fill(0); B.fill(0); const H = Math.max(.012, w.top - (w.top - .04)), h = .002, D = 2.3e9 * h ** 3 / 10.4, rh = 1200 * h, m0 = rh * H * TAU * w.R / 4; let k = pl.evi;
    for (let q = 0; k-- > 0 && q < 24; q++) { const e = pl.ev[k], dt = pl.t - e.t; if (dt > .12) break; if (e.type !== 'wall' || !e.p || dt < 0) continue; const a = Math.atan2(e.p[1], e.p[0]), z = clamp01((e.p[2] - w.top + H) / H), f = z * z * (3 - z) / 2; for (let n = 0; n < 12; n++) { const kk = n / w.R, w0 = Math.sqrt(D / rh * ((1.875 / H) ** 4 + kk ** 4 + 1.4 * kk * kk / (H * H))), y = e.J * f / ((n ? m0 / 2 : m0) * w0) * Math.exp(-.025 * w0 * dt) * Math.sin(w0 * dt); A[n] += y * Math.cos(n * a); B[n] += y * Math.sin(n * a); } }
  }
  // The bench the physics knows is flat and always at the same height. Where the ring is sunk or stands on something, whatever has left it lands on the ground you can see
  fall(s) {
    const g = this.ground; if (!g) return 0; const z = s[2] * S, out = this.edge?.(Math.atan2(s[1], s[0])); if (!out || Math.hypot(s[0], s[1]) * S < out - .4) return 0;
    if (g > 0) return Math.max(0, g - 4.75 + 1.9 - z);                  // sunk: it comes to rest on ground as high as the rim
    const k = Math.min(1, Math.max(0, (-z - .2) / 1.8)); return g * k * k;      // raised: it has further to drop
  }
  // Pose every mesh for the instant (now - back) seconds of simulated time
  pose(sim, back) {
    const B = sim.bodies, place = (o, b, zc, def) => {
      const s = b.s, t = b.active ? back : 0; o.position.set((s[0] - s[3] * t) * S, (s[1] - s[4] * t) * S, (s[2] - s[5] * t) * S + this.fall(s)); Q.set(s[10], s[11], s[12], s[9]); const a = -b.spin * t; Q2.set(0, 0, Math.sin(a / 2), Math.cos(a / 2)); o.quaternion.copy(Q).multiply(Q2); };
    for (let i = 0; i < this.tops.length; i++) {
      const t = this.tops[i], b = B[i], u = t.main.userData, d = u.def; if (!b) continue; const pc = B.filter(p => p.owner === i && p.piece != null);
      if (!pc.length) { if (u.low.parent !== t.main) t.main.add(u.low); u.blade.position.set(-d.cx * S, -d.cy * S, -d.zc * S); u.low.position.copy(u.blade.position); { const j = b.j; if (j) { const zp = d.pieces[0].zlo * S; u.low.position.x += j[0] * S - j[4] * zp; u.low.position.y += j[1] * S + j[3] * zp; u.low.position.z += (j[2] - .0001) * S; u.low.rotation.set(j[3], j[4], j[5]); } else u.low.rotation.set(0, 0, 0); } place(t.main, b); t.main.visible = b.active; t.spare.visible = false; u.rim.visible = true; }
      else { const [p0, p1] = pc, e0 = p0.def, e1 = p1.def; if (u.low.parent !== t.spare) t.spare.add(u.low); u.blade.position.set(-e0.cx * S, -e0.cy * S, -e0.zc * S); u.low.position.set(0, 0, -e1.zc * S); u.low.rotation.set(0, 0, 0); place(t.main, p0); place(t.spare, p1); u.rim.visible = !p0.hub; t.main.visible = p0.active; t.spare.visible = p1.active; }
    }
  }
  shapes(pl) { this.tops.forEach((t, i) => { const w = pl.worn(i), id = w ? w.t : 0; if (id !== (t.wt || 0)) { t.wt = id; t.main.userData.rim.userData.reshape(w ? w.R : t.main.userData.def.c.R); } }); }
  // the lid rides on its recorded lift and tip; once off, it sails away under gravity
  lidPose(pl) {
    const G = this.lidG; if (!G) return; const e = pl.ev.find(q => q.type === 'lid'), l = pl.lid || [0, 0, 0]; G.visible = true;
    if (!e || pl.t < e.t) { G.position.set(0, 0, l[0] * S); G.rotation.set(Math.atan(l[2]), -Math.atan(l[1]), 0); return; }
    const t = pl.t - e.t, v = e.v, q = e.q, al = Math.hypot(v[1], v[2]) || 1, ux = -v[1] / al, uy = -v[2] / al; G.position.set(ux * t * 60, uy * t * 60, Math.max(-9, (q[0] + v[0] * t - 4.905 * t * t) * S)); const sp = Math.min(t, .6); G.rotation.set(Math.atan(q[2]) + Math.max(-4, Math.min(4, v[2])) * sp, -Math.atan(q[1]) - Math.max(-4, Math.min(4, v[1])) * sp, 0); if (t > 1.6) G.visible = false;
  }
  slide(u) { if (u) this.deck.position.set(-u[0] * S, -u[1] * S, this.deck.position.z); }
  frame(sim, o) {                                               // o: {shutter (sim seconds), dt (real), simDt}
    const { r, cam, m, q } = this; if (!this.A) return; this.time += o.dt; this.frags(sim.bodies); const u = this.u; let n = 0;
    for (const b of sim.bodies) if (b.active && n < MAXT) { const s = b.s, d = b.def, h = (d.zlo + d.zhi) / 2 - d.zc; u.uP.value[n].set((s[0] + s[19] * h) * S, (s[1] + s[20] * h) * S, (s[2] + s[21] * h) * S, d.Rm * S); u.uAx.value[n].set(s[19], s[20], s[21]); u.uC.value[n].copy(this.tops[b.owner].col); n++; } u.uN.value = n;
    if (this.floorMesh && sim.spinFloor) this.floorMesh.rotation.z = 0;
    for (const f of this.flash) f.intensity *= Math.exp(-(o.simDt || .001) * 90); this.sparks.step(o.simDt, this.ar, sim.g, cam, o.shutter); this.debris.step(o.simDt, this.ar, sim.g); this.dust.step(o.simDt, this.ar, sim.g); this.shards.step(o.simDt, this.ar, sim.g);
    const shift = !!cam.view?.enabled, ox = shift ? cam.view.offsetX : 0, oy = shift ? cam.view.offsetY : 0;      // a picture moved up or across on the screen: everything drawn later, the near glass above all, has to be moved with it
    { const v = cam.position, l = Math.hypot(v.x, v.y) + 1e-6; this.nearPlane.normal.set(v.x / l, v.y / l, 0); this.farPlane.normal.set(-v.x / l, -v.y / l, 0); }
    const cz = this.cz?.on && sim.cfg ? this.cz : null; this.cz?.apply(!!cz); this.lastDt = o.simDt || (sim.done && sim.t >= sim.len - 1e-6 ? o.dt : 0); if (cz) cz.frame(sim, o);
    this.pose(sim, o.shutter * .5); this.trail.flush();
    // three.js only lets objects the camera can see cast shadows, so refresh the map with every layer on, into a throwaway target
    cam.layers.set(0); cam.layers.enable(1); r.shadowMap.needsUpdate = true; r.setRenderTarget(this.tiny ||= new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }));
    // the shadows are all that is wanted from this one. Once they are down the camera is blinded, so the picture itself is never drawn
    if (!this.shSkip) { const go = r.shadowMap.render; this.shSkip = 1; r.shadowMap.render = (...a) => { go.apply(r.shadowMap, a); if (this.shOnly) cam.layers.mask = 0; }; } this.shOnly = true; r.render(this.scene, cam); this.shOnly = false; r.shadowMap.needsUpdate = false;
    // 1. everything that isn't a top
    cam.layers.set(0); r.setRenderTarget(this.A); r.setClearColor(this.bg || '#0a0b0d', 1); r.clear(); if (cz) { cam.updateMatrixWorld(); cz.world(cam); } r.render(this.scene, cam);
    // 2. tops, K times inside the shutter, each with its own sub-pixel jitter: motion blur and antialiasing in one go
    r.setRenderTarget(this.Acc); r.setClearColor(0, 0); r.clear(); let sweep = 0; for (const b of sim.bodies) if (b.active) sweep = Math.max(sweep, Math.abs(b.spin) * o.shutter); const K = Math.max(Math.min(8, q.k), Math.min(q.k, Math.ceil(sweep / .05))), _ = 0; m.add.uniforms.t.value = this.K.texture; m.add.uniforms.k.value = 1 / K; const j0 = Math.random();
    cam.layers.set(1);
    // only the tops move inside the shutter, so nothing else is walked or updated for each of these passes
    const hid = [this.arena, this.deck, this.sparks.mesh].filter(x => x?.visible); for (const x of hid) x.visible = false; this.scene.matrixWorldAutoUpdate = false;
    // everything below happens in the one part of the picture that has tops in it
    const box = this.reach(sim, cam); for (const t of [this.K, this.Acc]) { t.scissorTest = true; t.scissor.copy(box); } const gl = r.getContext(), G = t => r.properties.get(t).__webglFramebuffer;
    // a top that has gone thin is left out of most of these passes, so it blurs into the floor behind it
    const any = this.tops.some(t => t.main.visible || t.spare.visible) || sim.bodies.some(b => b.active);
    for (let k = 0; any && k < K; k++) {
      const thin = this.thin ? this.tops.filter((t, i) => this.thin & (1 << i) && k % 3 && (t.main.visible || t.spare.visible)).map(t => [t, t.main.visible, t.spare.visible]) : null;
      this.pose(sim, o.shutter * (k + j0) / K); for (const t of this.tops) { if (t.main.visible) t.main.updateMatrixWorld(true); if (t.spare.visible) t.spare.updateMatrixWorld(true); } const jx = ((k + .5) / K - .5), jy = ((k * .618034 + j0) % 1 - .5); cam.setViewOffset(this.W, this.H, jx + ox, jy + oy, this.W, this.H);
      // what the ring hides is drawn twice and copied for the rest: it is the same every time but for a sliver of a pixel
      if (k % 5 === 0 || !this.occScene.children.length) { r.setRenderTarget(this.KD); r.setClearColor(0, 0); this.KD.scissorTest = true; this.KD.scissor.copy(box); r.clear(); cam.layers.enableAll(); r.render(this.occScene, cam); }
      r.setRenderTarget(this.K); r.setClearColor(0, 0); r.clear(true, false, false); /* by hand: three remembers the last thing it bound for reading, and is wrong about it after every change of target */ gl.bindFramebuffer(gl.READ_FRAMEBUFFER, G(this.KD)); gl.blitFramebuffer(box.x, box.y, box.x + box.z, box.y + box.w, box.x, box.y, box.x + box.z, box.y + box.w, gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, G(this.K)); cam.layers.set(1); if (thin) for (const [t] of thin) t.main.visible = t.spare.visible = false; r.render(this.scene, cam); if (thin) for (const [t, a, b] of thin) { t.main.visible = a; t.spare.visible = b; } this.pass(m.add, this.Acc);
    }
    this.K.scissorTest = this.Acc.scissorTest = false; if (shift) cam.setViewOffset(this.W, this.H, ox, oy, this.W, this.H); else cam.clearViewOffset(); for (const x of hid) x.visible = true; this.scene.matrixWorldAutoUpdate = true;
    // 3. composite, near glass, sparks
    m.mix.uniforms.t.value = this.A.texture; m.mix.uniforms.t2.value = this.Acc.texture; let src = this.Mix; this.pass(m.mix, this.Mix, true);
    if (q.dof) { const f = m.dof.uniforms; f.t.value = this.Mix.texture; f.t2.value = this.A.depthTexture; f.t3.value = this.Acc.texture; f.px.value.set(this.H / 900 / this.W, this.H / 900 / this.H); f.foc.value = this.focus || 50; f.ap.value = this.aperture ?? 1.5; f.nf.value.set(cam.near, cam.far); f.k.value = Math.random() * 6; this.pass(m.dof, this.Dof, true); src = this.Dof; }
    r.setRenderTarget(src); cam.layers.set(2); const keep = this.scene.background; r.render(this.scene, cam); cam.layers.set(3); r.render(this.scene, cam); this.scene.background = keep;
    if (cz) { cz.over(cam, src); src = cz.warp(src); }
    if (this.over) { const q = this.over(src); if (q === null) return; src = q || src; } this.finish(src);
  }
  // the scratches, dust and speckle of the floor never change, so they are painted once and looked up, not worked out for every dot of every frame
  grain() {
    if (this.grain_) return this.grain_.texture; const N = 2048, t = this.grain_ = new THREE.WebGLRenderTarget(N, N, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); t.texture.anisotropy = 8;
    const q = fsm({}, `varying vec2 vUv; float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec3 vW=vec3((vUv-.5)*52.,0.); float w=1.; { float arc=0.; for(int k=0;k<5;k++){ float fk=float(k); vec2 c=vec2(h21(vec2(fk,1.7))-.5,h21(vec2(fk,4.1))-.5)*14.; float rr2=length(vW.xy-c), id=floor(rr2*2.2), a2=atan(vW.y-c.y,vW.x-c.x)*.1592+.5, st2=h21(vec2(id,fk)), on=step(.62,h21(vec2(id,fk+9.)))*smoothstep(0.,.05,fract(a2+st2))*smoothstep(.22+.3*st2,.10,fract(a2+st2)); arc=max(arc,on*(1.-smoothstep(.008,.008+fwidth(rr2)*1.1,abs(fract(rr2*2.2)-.5)/2.2))); } w*=1.-.16*arc; float dirt=smoothstep(9.,17.5,length(vW.xy))*vn(vW.xy*.9+3.); w*=1.-.13*dirt; } gl_FragColor=vec4(.93+.07*vn(vW.xy*1.7)+.05*vn(vW.xy*30.)-.05,w,.5+(.10*(vn(vW.xy*3.)-.5)+.12*(vn(vW.xy*34.)-.5))/.3,1.); }`), was = this.r.getRenderTarget(); this.pass(q, t); this.r.setRenderTarget(was); q.dispose(); return t.texture;
  }
  // the box on the screen that holds every top, wherever it gets to while the shutter is open
  reach(sim, cam) {
    const v = this.rv ||= new THREE.Vector3(), out = this.rb ||= new THREE.Vector4(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; cam.updateMatrixWorld(); const f = cam.projectionMatrix.elements[5] * .5 * this.H;
    for (const b of sim.bodies) { if (!b.active) continue; const s = b.s, d = b.def, R = (Math.hypot(d.Rm, Math.max(d.zhi - d.zc, d.zc - d.zlo)) * 1.25 + .004) * S; v.set(s[0] * S, s[1] * S, s[2] * S).applyMatrix4(cam.matrixWorldInverse); const near = -v.z - R; if (near < cam.near * 2) { x0 = y0 = 0; x1 = this.W; y1 = this.H; break; } v.applyMatrix4(cam.projectionMatrix); const px = (v.x * .5 + .5) * this.W, py = (v.y * .5 + .5) * this.H, q = R * f / near + 6; x0 = Math.min(x0, px - q); x1 = Math.max(x1, px + q); y0 = Math.min(y0, py - q); y1 = Math.max(y1, py + q); }
    x0 = Math.floor(Math.max(0, Math.min(this.W - 1, x0))); y0 = Math.floor(Math.max(0, Math.min(this.H - 1, y0))); x1 = Math.ceil(Math.max(x0 + 1, Math.min(this.W, x1))); y1 = Math.ceil(Math.max(y0 + 1, Math.min(this.H, y1))); return x1 > x0 && y1 > y0 && x1 < 1e8 ? out.set(x0, y0, x1 - x0, y1 - y0) : out.set(0, 0, 1, 1);
  }
  finish(src) {                                               // bloom, tone map, to screen
    const { m } = this; let p = src, d = m.down.uniforms; for (let i = 0; i < 6; i++) { d.t.value = p.texture; d.px.value.set(1 / p.width, 1 / p.height); d.k.value = i ? 0 : 1.1; this.pass(m.down, this.B[i], true); p = this.B[i]; }
    for (let i = 5; i > 0; i--) { const f = m.up.uniforms; f.t.value = this.B[i].texture; f.px.value.set(1 / this.B[i].width, 1 / this.B[i].height); f.k.value = 1; this.pass(m.up, this.B[i - 1]); }
    const f = m.out.uniforms; f.t.value = src.texture; f.t2.value = this.B[0].texture; f.asp.value = this.W / this.H; f.k.value = this.time % 10; f.exp.value = this.exposure ?? 1; f.fade.value = this.fade || 0; f.ao.value = src.ao ? .9 : 0; f.t3.value = src.ao ? src.ao.texture : null; f.shp.value = !src.ao && src !== this.E && this.up > 1.1 ? .55 : 0; if (src.ao) f.px.value.set(1 / src.ao.width, 1 / src.ao.height); else f.px.value.set(1 / src.width, 1 / src.height); this.pass(m.out, null);
  }
  hit(e, hue) { const f = this.flash[this.fi = (this.fi | 0) ^ 1]; f.position.set(e.p[0] * S, e.p[1] * S, e.p[2] * S + 1); f.color.set(hue || '#ffd6a0'); f.intensity = Math.min(480, e.E * 420 + e.peak * .12); }
}
const clamp01 = v => Math.max(0, Math.min(1, v)), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion();

function floorShader(sh) {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vW; uniform int uN; uniform vec4 uP[${MAXT}]; uniform vec3 uAx[${MAXT}]; uniform vec3 uC[${MAXT}]; uniform sampler2D uTrail; uniform float uHalf,uWear,uShowPath,uR,uCz,uCt,uCh,uCp,uCe; uniform vec3 uCb; uniform int uCw; uniform vec4 uWv[6]; uniform vec3 uWc[6]; uniform vec3 uLine; uniform sampler2D uGrain,uInk,uMade; uniform float uInkS,uMadeK; ${BOWL.head}
    float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
      vec4 tr=texture2D(uTrail,vW.xy/(2.*uHalf)+.5); float rr=length(vW.xy);
      float ln=0.; for(int i=1;i<5;i++){ float d=abs(rr-float(i)*2.5); ln=max(ln,1.-smoothstep(.02,.02+fwidth(rr)*1.2,d)); }
      float cr=min(abs(vW.x),abs(vW.y)); ln=max(ln,(1.-smoothstep(.015,.015+fwidth(cr)*1.2,cr))*step(rr,10.));
      diffuseColor.rgb=mix(diffuseColor.rgb,uLine,ln*.32); float disc=1.-smoothstep(1.45,1.45+fwidth(rr)*1.5,rr); diffuseColor.rgb=mix(diffuseColor.rgb,uLine,disc*.55*(1.-ln));
      vec4 gr=texture2D(uGrain,vW.xy/52.+.5); if(uMadeK>0.){ vec3 md=texture2D(uMade,vW.xy/24.).rgb; diffuseColor.rgb*=mix(vec3(1.),md*(.62/max(.16,dot(texture2D(uMade,vec2(.5),7.).rgb,vec3(.34)))),uMadeK); } diffuseColor.rgb*=(gr.r+.05)*mix(1.,gr.g,uWear); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.62,clamp(tr.a,0.,1.)*uWear*.8); diffuseColor.rgb=mix(diffuseColor.rgb,tr.rgb/max(max(tr.r,max(tr.g,tr.b)),.001),clamp(max(tr.r,max(tr.g,tr.b)),0.,1.)*uShowPath*.6); ${BOWL.color} if(uCz>0.) diffuseColor.rgb*=uCw==1?.13:.07;`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor+(gr.b-.5)*.3-clamp(tr.a,0.,1.)*.22*uWear,.1,1.); ${BOWL.rough} if(uCz>0.) roughnessFactor=uCw==1?.10+.25*vn(vW.xy*2.+uCt):.22;`)
    .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + BOWL.metal).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + BOWL.normal)
    .replace('#include <opaque_fragment>', `
      // analytic occlusion and blurred reflection of each spinning disc: a top at speed is a surface of revolution, so both have closed forms
      vec3 Nw=normalize((vec4(normal,0.)*viewMatrix).xyz), Vw=normalize(cameraPosition-vW), Rw=reflect(-Vw,Nw); float fr=.04+.96*pow(max(0.,1.-max(dot(Nw,Vw),0.)),5.);
      for(int i=0;i<${MAXT};i++){ if(i>=uN) break; vec3 dv=uP[i].xyz-vW; float a=uP[i].w, h2=max(dv.z,.05); float d2=dot(dv.xy,dv.xy); float occ=a*a/(a*a+h2*h2*1.2+max(0.,d2-a*a*.55)*2.2); outgoingLight*=1.-.80*occ*occ;
        float dn=dot(Rw,uAx[i]); if(abs(dn)>.02){ float t=dot(dv,uAx[i])/dn; if(t>0.){ vec3 q=vW+Rw*t-uP[i].xyz; float rho=length(q), bl=.12+t*.10; float cv=1.-smoothstep(a-bl,a+bl*.5,rho); float rim=smoothstep(a*.55,a*.98,rho); vec3 cc=mix(uC[i]*.22,vec3(.55),rim); outgoingLight=mix(outgoingLight,cc,cv*fr*1.5*(1.-.5*float(uN>4))); } } }
      // crazy mode: the floor is dark glass that carries the shock of every hit as light
      if(uCz>0.){ float rr=length(vW.xy), an=atan(vW.y,vW.x), px=fwidth(rr)+.004; vec3 e=vec3(0.); vec2 hs=vec2(1.,1.732), hp=vW.xy*.62, ha=mod(hp,hs)-hs*.5, hb=mod(hp-hs*.5,hs)-hs*.5, hg=abs(dot(ha,ha)<dot(hb,hb)?ha:hb); float hd=max(dot(hg,normalize(hs)),hg.x), hx=smoothstep(.5-px*.9-.025,.5,hd); vec3 bc=uCb; if(uCw==5||uCw==7||uCw==10) hx*=.25; e+=bc*hx*(.10+.10*sin(rr*.9-uCt*3.))*.8;
        for(int i=0;i<6;i++){ float t=uWv[i].w; if(t>1.4) continue; float d=distance(vW.xy,uWv[i].xy), w=(d-t*24.)*.75; float g=exp(-w*w)+.35*exp(-(w+2.6)*(w+2.6)); e+=uWc[i]*uWv[i].z*exp(-t*3.4)*(g*(.55+2.6*hx)+exp(-d*.55)*exp(-t*6.)*1.4); }
        for(int i=0;i<uN;i++){ float d=distance(vW.xy,uP[i].xy); vec3 c=uC[i]; e+=c*exp(-d*.42)*(.22+1.1*hx)*.9; }
        if(uCw==5){ vec2 q=abs(fract((vW.xy+vec2(0.,uCt*7.))/2.4)-.5); float l=smoothstep(.5-px*.35-.02,.5,max(q.x,q.y)); e+=(bc*.55+vec3(.0,.35,.6)*(.5+.5*sin(rr*.6-uCt*4.)))*l*(.35+.6*uCp+uCe); }
        if(uCw==7){ vec2 c=floor(vW.xy/2.3), q=abs(fract(vW.xy/2.3)-.5); float h=h21(c+floor(uCt*2.1333)*.37); vec3 k=.5+.5*cos(6.2832*(h+vec3(0.,.33,.67))); e+=k*step(.45,h21(c+floor(uCt*2.1333)*1.7+3.))*smoothstep(.47,.40,max(q.x,q.y))*(.10+.42*uCp+.5*uCe); }
        if(uCw==10){ vec2 c=floor(vW.xy/.9), q=fract(vW.xy/.9); vec2 b=floor(q*vec2(4.,5.)); float on=step(.55,h21(c*7.3+b+floor(uCt*(1.+4.*h21(c)))))*step(.12,q.x)*step(.12,q.y), r2=fract(h21(vec2(c.x,2.))+c.y*.045+uCt*(.25+.4*h21(vec2(c.x,5.)))); e+=bc*on*pow(r2,5.)*(.8+1.5*uCe); }
        if(uCw==4){ float cs=pow(1.-abs(2.*vn(vW.xy*.5+vn(vW.xy*.32+uCt*.25)*2.+uCt*.15)-1.),7.); e+=vec3(.08,.5,.5)*cs*.8; }
        if(uCw==9){ float c1=pow(1.-abs(2.*vn(vW.xy*.42+7.)-1.),22.)+.6*pow(1.-abs(2.*vn(vW.xy*1.1+3.)-1.),20.); e+=mix(vec3(.1,.75,.85),vec3(.2,1.,.55),vn(vW.xy*.2+uCt*.2))*c1*(.35+1.6*uCe); }
        if(uCw==8){ float tk=abs(fract(an*60./6.28318)-.5), ta=abs(fract(an*12./6.28318)-.5), r0=uR*1.12; e+=bc*(smoothstep(.40,.46,tk)*smoothstep(.45,.3,abs(rr-r0)-.15)+smoothstep(.455,.475,ta)*smoothstep(.45,.3,abs(rr-r0+.7)-.5))*.8; float a0=-floor(uCt*2.)*.105, da=an-a0; da-=floor(da/6.28318+.5)*6.28318; e+=vec3(1.,.55,.15)*smoothstep(.09,.0,abs(da)*rr)*step(rr,r0)*.9; }
        if(uCw==6){ e+=(.5+.5*cos(6.2832*(rr*.12-uCt*.25+an*.3183*2.+vec3(0.,.33,.67))))*pow(vn(vec2(an*3.+rr*.5,rr*.9-uCt)),2.)*.35*(1.+uCe); }
        if(uCw==0||uCw==3){ float c1=vn(vW.xy*.55+3.), c2=vn(vW.xy*1.3), cr=1.-smoothstep(.0,.075,abs(c1*.65+c2*.35-.5)); e+=vec3(1.,.25,.03)*cr*(uCw==3?.75+uCe:uCh)*(.9+.5*sin(uCt*4.+rr))*1.7*smoothstep(1.5,9.,rr); }
        if(uCw==2){ float sw=vn(vec2(an*2.5+log(rr+.6)*3.2-uCt*.9,log(rr+.6)*4.)); e+=mix(vec3(.25,.06,.9),vec3(1.,.42,.1),smoothstep(9.,1.,rr))*pow(sw,3.)*.7; }
        e+=tr.rgb*uShowPath*2.2; outgoingLight+=e; }
      // the emblem is paint on top of all of it, in the same stroke as the floor
      if(uInkS>0.){ vec4 ik=texture2D(uInk,vW.xy*uInkS+.5); outgoingLight=mix(outgoingLight,ik.rgb,ik.a*.85); }
      #include <opaque_fragment>`);
}

// ---------- wear and path map, drawn on the GPU ----------
class Trail {
  constructor(r) {
    this.r = r; this.rt = new THREE.WebGLRenderTarget(2048, 2048, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.rt.texture.anisotropy = 4; this.half = 20; this.max = 4000; this.n = 0;
    const g = this.g = new THREE.BufferGeometry(); this.p = new Float32Array(this.max * 18); this.c = new Float32Array(this.max * 24); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('c4', new THREE.BufferAttribute(this.c, 4).setUsage(THREE.DynamicDrawUsage));
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: 'attribute vec4 c4; varying vec4 v; void main(){ v=c4; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec4 v; void main(){ gl_FragColor=v; }', depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor })); this.mesh.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.mesh); this.cam = new THREE.Camera(); this.dirty = true;
  }
  clear() { this.r.setRenderTarget(this.rt); this.r.setClearColor(0, 0); this.r.clear(); this.r.setRenderTarget(null); this.n = 0; }
  // a new battle wipes the coloured paths but keeps the scuffs on the plastic
  settle() { this.fade ||= fsm({}, 'void main(){ gl_FragColor=vec4(0.,0.,0.,.93); }', { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.SrcAlphaFactor }); this.n = 0; quad.material = this.fade; const a = this.r.autoClear; this.r.autoClear = false; this.r.setRenderTarget(this.rt); this.r.render(qScene, qCam); this.r.setRenderTarget(null); this.r.autoClear = a; }
  line(x0, y0, x1, y1, w, col, wear) { if (this.n >= this.max) return; const k = S / this.half; x0 *= k; y0 *= k; x1 *= k; y1 *= k; w /= this.half; const l = Math.hypot(x1 - x0, y1 - y0) + 1e-9, nx = -(y1 - y0) / l * w, ny = (x1 - x0) / l * w, P = this.p, C = this.c; let i = this.n * 18, j = this.n * 24; for (const [x, y] of [[x0 + nx, y0 + ny], [x0 - nx, y0 - ny], [x1 + nx, y1 + ny], [x1 + nx, y1 + ny], [x0 - nx, y0 - ny], [x1 - nx, y1 - ny]]) { P[i++] = x; P[i++] = y; P[i++] = 0; C[j++] = col.r; C[j++] = col.g; C[j++] = col.b; C[j++] = wear; } this.n++; }
  flush() { if (!this.n) return; const g = this.g; g.attributes.position.needsUpdate = g.attributes.c4.needsUpdate = true; g.setDrawRange(0, this.n * 6); this.r.setRenderTarget(this.rt); this.r.render(this.s, this.cam); this.n = 0; }
}

// ---------- sparks and chips ----------
class Sparks {
  constructor(scene, max = 4200) {
    this.max = max; this.i = 0; this.d = new Float32Array(max * 10); const b = new THREE.PlaneGeometry(1, 1), g = this.g = new THREE.InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', b.attributes.position); this.a = new Float32Array(max * 4); this.v = new Float32Array(max * 4); g.setAttribute('ip', new THREE.InstancedBufferAttribute(this.a, 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('iv', new THREE.InstancedBufferAttribute(this.v, 4).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0;
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { sh: T(.004) }, vertexShader: `attribute vec4 ip,iv; uniform float sh; varying vec2 q; varying vec3 c;
      vec3 bb(float t){ float x=t/1000.; return vec3(1., clamp(.39*log(x*10.)-.63,0.,1.), clamp(x<1.9?0.:.543*log(x*10.-10.)-1.2,0.,1.)); }
      void main(){ vec4 a=modelViewMatrix*vec4(ip.xyz,1.), b=modelViewMatrix*vec4(ip.xyz-iv.xyz*sh,1.); vec2 d=a.xy/-a.z-b.xy/-b.z; float l=length(d); vec2 n=l>1e-5?d/l:vec2(1.,0.); vec4 m=mix(b,a,position.x+.5); float w=.035+.00045*-a.z; m.xy+=(n*(position.x*2.)*w*.5+vec2(-n.y,n.x)*position.y*w); q=position.xy*2.; float T=ip.w; c=bb(T)*pow(T/2400.,4.)*iv.w*9.; gl_Position=projectionMatrix*m; }`, fragmentShader: `varying vec2 q; varying vec3 c; void main(){ float f=(1.-q.y*q.y)*(1.-smoothstep(.75,1.,abs(q.x))); gl_FragColor=vec4(c*f,1.); }` });
    this.mesh = new THREE.Mesh(g, this.m); this.mesh.frustumCulled = false; this.mesh.layers.set(3); scene.add(this.mesh); this.life = 0;
  }
  // p, v in metres; temperature sets colour and brightness
  emit(p, v, n, spread, T0, up = .6, fork = 0) { for (let k = 0; k < n; k++) { const o = (this.i = (this.i + 1) % this.max) * 10, D = this.d, f = .25 + Math.random() * .9; D[o] = p[0]; D[o + 1] = p[1]; D[o + 2] = p[2]; D[o + 3] = v[0] * f + (Math.random() - .5) * spread; D[o + 4] = v[1] * f + (Math.random() - .5) * spread; D[o + 5] = v[2] * f + (Math.random() - .25) * spread * up; D[o + 6] = T0 * (.85 + Math.random() * .2); D[o + 7] = .3 + Math.random() * .7; D[o + 8] = 6 + Math.random() * 12; D[o + 9] = Math.random() < fork ? 1 : 0; } this.life = 1; }
  step(dt, ar, g, cam, sh) {
    const D = this.d, A = this.a, V = this.v; let n = 0; if (this.life > 0) { const o = [0, 0, 0]; for (let i = 0; i < this.max; i++) { const k = i * 10; if (D[k + 6] < 900) continue; if (D[k + 9] && Math.random() < dt * 26) { D[k + 9] = 0; const p = [D[k], D[k + 1], D[k + 2]], v = [D[k + 3] * .8, D[k + 4] * .8, D[k + 5] * .8], T = D[k + 6]; D[k + 6] = 0; this.emit(p, v, 4, 1.5, Math.min(3300, T * 1.06), 1, 0); } const dr = Math.exp(-2.2 * dt); D[k + 3] *= dr; D[k + 4] *= dr; D[k + 5] = D[k + 5] * dr - g * dt; D[k] += D[k + 3] * dt; D[k + 1] += D[k + 4] * dt; D[k + 2] += D[k + 5] * dt; D[k + 6] *= Math.exp(-D[k + 8] * dt * .22);
      if (ar) { ar.floor(D[k], D[k + 1], o); if (D[k + 2] < o[0] && o[0] > -.02) { D[k + 2] = o[0] + 1e-4; D[k + 5] = Math.abs(D[k + 5]) * .45; D[k + 3] *= .7; D[k + 4] *= .7; D[k + 6] *= .97; } }
      const a = n * 4; A[a] = D[k] * S; A[a + 1] = D[k + 1] * S; A[a + 2] = D[k + 2] * S; A[a + 3] = D[k + 6]; V[a] = D[k + 3] * S; V[a + 1] = D[k + 4] * S; V[a + 2] = D[k + 5] * S; V[a + 3] = D[k + 7]; n++; } if (!n) this.life = 0; }
    this.g.instanceCount = n; this.mesh.visible = n > 0; this.m.uniforms.sh.value = Math.max(.0004, sh); if (n) { this.g.attributes.ip.needsUpdate = this.g.attributes.iv.needsUpdate = true; }
  }
  clear() { for (let i = 0; i < this.max; i++) this.d[i * 10 + 6] = 0; }
}

// ---------- chips broken off brittle blades; they bounce, then lie where they fall ----------
class Debris {
  constructor(scene, max = 120) { this.max = max; this.i = 0; this.p = []; this.m = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), new THREE.MeshStandardMaterial({ metalness: 1, roughness: .35 }), max); this.m.setColorAt(0, new THREE.Color(1, 1, 1)); /* coloured from the start, or the first chip of a battle builds a new shader */ this.m.count = 0; this.m.frustumCulled = false; this.m.castShadow = true; this.m.layers.set(1); scene.add(this.m); this.o = new THREE.Object3D(); this.c = new THREE.Color(); }
  emit(p, v, h, color) { const n = 2 + Math.floor(Math.random() * 3), k = Math.min(1, 6 / (Math.hypot(...v) + .01)); for (let q = 0; q < n; q++) { const d = { x: [...p], v: [v[0] * k * .3 + Math.random() - .5, v[1] * k * .3 + Math.random() - .5, .4 + Math.random() * .8], r: [Math.random() * 6, Math.random() * 6, Math.random() * 6], w: 40 + Math.random() * 80, s: Math.max(.035, h * 100 * (.5 + Math.random() * .7)), c: color }; this.p[this.i++ % this.max] = d; } this.live = true; this.m.count = Math.min(this.max, this.p.length); }
  // flecks scraped off by one hit, 0.05-0.25 mm, thrown along the slide and left lying in the dish
  flecks(p, v, n, mm, color) { const k = Math.min(1, 4 / (Math.hypot(...v) + .01)); for (let q = 0; q < n; q++) this.p[this.i++ % this.max] = { x: [...p], v: [v[0] * k * (.2 + Math.random() * .4) + (Math.random() - .5) * .7, v[1] * k * (.2 + Math.random() * .4) + (Math.random() - .5) * .7, .1 + Math.random() * .6], r: [Math.random() * 6, Math.random() * 6, Math.random() * 6], w: 60 + Math.random() * 90, s: mm * .1 * (.4 + Math.random() * .9), c: color }; if (n) { this.live = true; this.m.count = Math.min(this.max, this.p.length); } }
  // a whole blade in pieces: every piece starts where it was in the ring, moving as fast as that part of the ring was
  shatter(e, spec, d) {
    const m = METALS[spec.blade.metal], k = this.m.material; k.metalness = 0; k.roughness = Math.max(.05, m.rough * .6); k.transparent = !!m.clear; k.opacity = m.clear ? Math.min(.8, m.clear + .28) : 1; k.needsUpdate = true;
const A = e.ax, u = e.e1, v = [A[1] * u[2] - A[2] * u[1], A[2] * u[0] - A[0] * u[2], A[0] * u[1] - A[1] * u[0]];
    const ri = bore(spec.blade) * 1e-3, base = new THREE.Color(m.color), dice = m.dice, n = dice ? 560 : 150; for (let i = 0; i < n; i++) { const trim = false, cu = e.cuts, a = dice || Math.random() < .15 ? Math.random() * 6.2832 : (cu[Math.random() * cu.length | 0] + (Math.random() + Math.random() - 1) * .018) * 6.2832, r = trim ? Math.random() * ri : Math.sqrt(ri * ri + Math.random() * (d.Rm * d.Rm - ri * ri)), z = d.zlo - d.zc + Math.random() * d.thick, x = [0, 1, 2].map(j => (u[j] * Math.cos(a) + v[j] * Math.sin(a)) * r + A[j] * z), w = e.w, y = [w[1] * x[2] - w[2] * x[1], w[2] * x[0] - w[0] * x[2], w[0] * x[1] - w[1] * x[0]], f = .35 + Math.random() * .6;
      this.p[this.i++ % this.max] = { x: x.map((c, j) => c + e.p[j]), v: y.map((c, j) => e.v[j] + c * f + (Math.random() - .5) * 2.5), r: [Math.random() * 6, Math.random() * 6, Math.random() * 6], w: 80 + Math.random() * 200, s: dice ? .13 + Math.random() * .12 : i < 14 ? .14 + Math.random() * .14 : i < 60 ? .05 + Math.random() * .08 : .015 + Math.random() * .035, c: trim ? spec.colors[i % 2] : base.clone().multiplyScalar(.75 + Math.random() * .5) }; } this.live = true; this.m.count = Math.min(this.max, this.p.length);
  }
  splinters(p, v, n, color) { const b = new THREE.Color(color); for (let q = 0; q < n; q++) this.p[this.i++ % this.max] = { x: [...p], v: [v[0] * .3 + (Math.random() - .5) * 3, v[1] * .3 + (Math.random() - .5) * 3, Math.random() * 1.6], r: [Math.random() * 6, Math.random() * 6, 0], w: 90 + Math.random() * 160, s: .02 + Math.random() ** 2 * .12, c: b.clone().multiplyScalar(.75 + Math.random() * .5) }; this.live = true; this.m.count = Math.min(this.max, this.p.length); }
  step(dt, ar, g) {
    if (!this.live || !ar) return; let mv = false; const f = [0, 0, 0], h4 = [0, 0, 0, 0], f0 = -.02; this.p.forEach((d, i) => { if (d.w > 0) { mv = true; for (let q = 0; q < 3; q++) d.x[q] += d.v[q] * dt; d.v[2] -= g * dt; d.r[0] += d.w * dt; d.r[1] += d.w * .7 * dt; if (ar.wall && d.x[2] > f0) { ar.rho(d.x[0], d.x[1], h4); if (h4[0] > ar.R) { const g1 = 1 / h4[3], ux = h4[1] * g1, uy = h4[2] * g1, o = d.v[0] * ux + d.v[1] * uy; if (d.x[2] < ar.wall.top && h4[0] < ar.R + .03 && !d.out) { const p = (h4[0] - ar.R) * g1; d.x[0] -= ux * p; d.x[1] -= uy * p; if (o > 0) { d.v[0] = (d.v[0] - 1.35 * o * ux) * .6; d.v[1] = (d.v[1] - 1.35 * o * uy) * .6; } } else d.out = true; } else if (ar.lid && !d.out && d.v[2] > 0 && h4[0] > ar.lid.ro && d.x[2] > ar.lid.z(h4[0])) d.v[2] *= -.3; } ar.floor(d.x[0], d.x[1], f); if (d.x[2] < f[0] + 2e-4) { d.x[2] = f[0] + 2e-4; d.v[2] = Math.abs(d.v[2]) * .35; d.v[0] *= .55; d.v[1] *= .55; d.w *= .5; if (Math.hypot(...d.v) < .06) d.w = 0; } } this.o.position.set(d.x[0] * S, d.x[1] * S, d.x[2] * S); this.o.rotation.set(...d.r); this.o.scale.set(d.s, d.s * .7, d.s * .35); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix); this.m.setColorAt(i, this.c.set(d.c)); }); this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true; if (!mv) this.live = false;
  }
  clear() { this.p = []; this.i = 0; this.m.count = 0; this.live = false; }
}
