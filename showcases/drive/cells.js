// Driving mode: how structures are drawn. One instanced box per cell, placed on the graphics card from a table of body positions, so a falling tower costs nothing extra.
// Every face knows whether it was built as an outside wall, is a wall or floor between two rooms, or has been torn open. Torn faces are left out, so you look into real rooms.
import * as THREE from 'three';
import { MAXB } from './world.js';
export const TW = 256, TH = MAXB * 2 / TW;
export const BODY = `uniform highp sampler2D uT; uniform highp sampler2D uP; uniform float uK;
vec4 btx(highp sampler2D t,int k){ return texelFetch(t,ivec2(k&${TW - 1},k>>8),0); }
void bpose(float id,out vec3 o,out vec4 q){ int k=int(id+.5)*2; o=mix(btx(uP,k).xyz,btx(uT,k).xyz,uK); vec4 a=btx(uP,k+1), b=btx(uT,k+1); if(dot(a,b)<0.) a=-a; q=normalize(mix(a,b,uK)); }
vec3 qrot(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }`;
const ROOF = `vec3 roofp(vec3 p,float st,float ms,inout vec3 n){ if(st<10.5||st>11.5||p.z<0.) return p; int m=int(ms+.5); bool a=((m>>3)&1)==1,b=((m>>2)&1)==1; if(a&&b){ p.y=0.; } else if(a&&p.y<0.) p.y=.5; else if(b&&p.y>0.) p.y=-.5; return p; }
vec3 roofn(vec3 n,float st,float ms){ if(st<10.5||st>11.5||abs(n.y)<.5) return n; int m=int(ms+.5); if(n.y<0.&&((m>>3)&1)==1) return vec3(0.,-.707,.707); if(n.y>0.&&((m>>2)&1)==1) return vec3(0.,.707,.707); return n; }`;
export const NZ = `float h1(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float h3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec2 p){ return n2(p)*.5+n2(p*2.03+7.)*.25+n2(p*4.1+3.)*.125+n2(p*8.3)*.0625; }`;
// see-through hole between the camera and the top, so a tower never hides what you are doing
export const PEEK = `uniform vec4 uEye; uniform vec3 uCamP; uniform float uDi;
bool peek(vec3 w,vec2 px){ if(uEye.w<=0.) return false; vec3 d=uEye.xyz-uCamP; float L=length(d); d/=L; float t=dot(w-uCamP,d); if(t>L-uEye.w*.32||t<0.) return false; float r=length(w-uCamP-d*t)/(uEye.w*(.55+1.25*t/L)); float a=smoothstep(.75,1.15,r); return a<fract(52.9829189*fract(dot(floor(px),vec2(.06711056,.00583715)))+uDi); }`;
const FACE = `
float line(float x,float w){ float d=abs(fract(x)-.5); float a=fwidth(x); return 1.-smoothstep(.5-w-a,.5-w+a,d)*step(a,.5) ; }
float edge(float x,float a,float b){ float f=fwidth(x)+1e-5; return smoothstep(a-f,a+f,x)*(1.-smoothstep(b-f,b+f,x)); }
float fade(float f){ return 1.-smoothstep(.25,.8,f); }
vec3 bump(vec3 n,vec3 p,float h){ vec3 dx=dFdx(p),dy=dFdy(p); float a=dFdx(h),b=dFdy(h); vec3 r1=cross(dy,n),r2=cross(n,dx); float d=dot(dx,r1); vec3 g=sign(d)*(a*r1+b*r2); return normalize(abs(d)*n-g); }
struct Sf{ vec3 c; float r; float m; float h; vec3 e; float cut; };
vec3 pal3(float s,vec3 a,vec3 b,vec3 c){ return s<.33?a:s<.66?b:c; }
// a solid stone or block face
void ashlar(vec2 p,float s,float bw,float bh,inout Sf f){ float row=floor(p.y/bh); vec2 q=vec2(p.x/bw+.5*mod(row,2.)+h1(row+s*91.)*.3,p.y/bh); vec2 id=floor(q),e=min(fract(q),1.-fract(q))*vec2(bw,bh); float d=min(e.x,e.y),aa=fade(fwidth(p.x)/bh*3.); float hh=h2(id+s*57.); f.c*=mix(1.,.74+.42*hh,aa); float j=smoothstep(.012,.05,d); f.c=mix(f.c*vec3(.55,.52,.48),f.c,mix(1.,j,aa)); f.h=(smoothstep(0.,.07,d)*.035+fb(p*3.+hh*9.)*.03)*aa; f.c*=.82+.36*fb(p*1.7+hh*20.); }
void facade(int st,vec2 p,float s,float k,float dmg,vec2 cid,bool front,inout Sf f){
  float cu=fract(p.x/4.)*4., cv=fract(p.y/3.6)*3.6; vec2 rid=vec2(floor(p.x/4.),k); float hr=h2(rid+s*77.); vec2 lp=p;
  float grime=fb(vec2(p.x*.35,p.y*.12)+s*40.);
  if(st==0){ // curtain wall: glass panes in slim aluminium, a dark band at each floor
    vec2 q=vec2(p.x/1.3333,cv); vec2 pid=vec2(floor(q.x),floor(p.y/3.6)); float mull=max(1.-smoothstep(.0,.045,min(fract(q.x),1.-fract(q.x))*1.333-.02),max(edge(cv,.0,.06),edge(cv,.92,.98))); float sp=1.-step(.95,cv); vec3 tint=pal3(s,vec3(.05,.09,.12),vec3(.06,.10,.095),vec3(.10,.085,.07));
    f.c=mix(tint*(.6+.6*h2(pid+s*9.)),tint*.55,sp); f.r=.06+.05*h2(pid); f.m=.55; f.h=n2(p*vec2(.35,.3)+pid*3.7)*.055+h2(pid+4.)*q.x*.006; float lit=step(.86,h2(rid*1.7+s)); f.e=vec3(1.,.82,.55)*.12*lit*(1.-sp); f.c=mix(f.c,vec3(.52,.54,.56),mull); f.r=mix(f.r,.38,mull); f.m=mix(f.m,.9,mull); f.h+=mull*.03;
    float br=step(1.-dmg*1.15,h2(pid+13.+s))*(1.-sp)*(1.-mull); if(br>.5&&n2(p*5.+pid)*.5+length(vec2(fract(q.x)-.5,(cv-2.3)/2.6))<1.02) f.cut=1.; }
  else if(st==1||st==4){ vec3 con=pal3(s,vec3(.56,.54,.50),vec3(.62,.60,.57),vec3(.47,.46,.45)); f.c=con*(.72+.45*grime); f.r=.88; f.h=fb(p*2.)*.012; float jx=min(cu,4.-cu);
    if(st==4){ float op=edge(cv,1.15,3.05)*smoothstep(.22,.26,jx); if(op>.5) f.cut=1.; f.c*=1.-.25*edge(cv,1.05,1.15); f.h+=.04*(1.-op); }
    else { float cc=fract(p.x/2.)*2.; float w=edge(cc,.32,1.68)*edge(cv,.95,2.95), fr=w-edge(cc,.40,1.60)*edge(cv,1.03,2.87)+w*(1.-smoothstep(.0,.035,abs(cc-1.)-.01)); vec2 pid=vec2(floor(p.x/2.),floor(p.y/3.6)); float sh=smoothstep(2.95,2.35,cv)*.6+.4; float bl=step(cv,2.95-2.*h2(pid+s*3.)*step(.55,h2(pid+s*8.))); if(w>.5){ f.c=mix(vec3(.05,.065,.075)*sh,vec3(.42,.40,.36)*sh,1.-bl); f.r=.08; f.m=.35; f.h=-.12+n2(p+pid)*.02; if(fr>.4){ f.c=vec3(.16,.16,.17); f.r=.5; f.m=.2; } else if(step(1.-dmg*1.15,h2(pid+13.+s))>.5&&n2(p*5.+pid)*.45+length(vec2((cc-1.)/.68,(cv-1.95)/1.))*.75<1.) f.cut=1.; } else { f.c*=1.-.35*smoothstep(.95,.2,cv)*edge(cc,.3,1.7)*fb(vec2(p.x*7.,p.y*.4)); } }
    if(k<.5&&st==1){ float gl=edge(cu,.3,3.7)*edge(cv,.35,2.9); if(gl>.5){ f.c=vec3(.05,.06,.07); f.r=.07; f.m=.4; f.cut=step(1.-dmg*1.2,h1(rid.x+s*9.))*step(.2,n2(p*4.)); } float aw=edge(cv,2.9,3.4); f.c=mix(f.c,pal3(h1(s*31.),vec3(.35,.06,.05),vec3(.05,.14,.22),vec3(.05,.17,.10)),aw); } }
  else if(st==2){ vec3 b0=pal3(s,vec3(.36,.13,.09),vec3(.42,.22,.13),vec3(.30,.18,.15)); vec2 q=vec2(p.x/.24,p.y/.082); float row=floor(q.y); q.x+=.5*mod(row,2.); vec2 id=floor(q); float aa=fade(fwidth(p.y)/.082*.9); vec2 e=min(fract(q),1.-fract(q))*vec2(.24,.082); float mo=smoothstep(.006,.014,min(e.x,e.y)); vec3 bc=b0*(.7+.6*h2(id+s*31.)); f.c=mix(b0*1.02,mix(vec3(.46,.43,.39),bc,mo),aa)*(.7+.5*grime); f.r=.9; f.h=mo*.01*aa; float cc=fract(p.x/2.)*2.; vec2 pid=vec2(floor(p.x/2.),floor(p.y/3.6));
    float w=edge(cc,.5,1.5)*edge(cv,.95,2.85), sill=edge(cc,.4,1.6)*edge(cv,.80,.95), lin=edge(cc,.36,1.64)*edge(cv,2.85,3.12); f.c=mix(f.c,vec3(.58,.55,.49)*(.75+.4*grime),max(sill,lin)); f.h+=max(sill,lin)*.05;
    if(k<.5){ float gl=edge(cu,.28,3.72)*edge(cv,.55,2.7); w=0.; f.c=mix(f.c,vec3(.10,.09,.08),edge(cu,.12,3.88)*edge(cv,.0,3.3)); if(gl>.5){ f.c=mix(vec3(.05,.06,.065),vec3(.30,.25,.17),.35*step(.5,h1(rid.x+s))); f.r=.06; f.m=.35; f.cut=step(1.-dmg*1.2,h1(rid.x+s*9.))*step(.2,n2(p*4.)); } float sg=edge(cv,2.72,3.25); f.c=mix(f.c,pal3(h1(rid.x*3.+s*17.),vec3(.45,.07,.05),vec3(.06,.20,.32),vec3(.55,.42,.10)),sg*edge(cu,.1,3.9)); }
    if(w>.5){ float mu=max(1.-smoothstep(.0,.03,abs(cc-1.)-.012),1.-smoothstep(.0,.03,abs(cv-1.9)-.02)); mu=max(mu,1.-edge(cc,.56,1.44)*edge(cv,1.01,2.79)); float bl=step(2.85-1.6*h2(pid+s*3.)*step(.5,h2(pid+s*8.)),cv); f.c=mix(vec3(.045,.055,.06),vec3(.5,.47,.4),bl)*(smoothstep(2.9,2.3,cv)*.65+.35); f.r=.08; f.m=.3; f.h=-.14; if(mu>.4){ f.c=vec3(.62,.60,.55); f.r=.6; f.m=0.; f.h=-.1; } else if(step(1.-dmg*1.15,h2(pid+13.+s))>.5&&n2(p*6.+pid)*.45+length(vec2((cc-1.)/.5,(cv-1.9)/.95))*.72<1.) f.cut=1.; } }
  else if(st==3){ vec3 li=pal3(s,vec3(.60,.54,.43),vec3(.66,.62,.54),vec3(.52,.49,.44)); f.c=li*(.7+.5*grime); f.r=.8; float cc=fract(p.x/2.)*2.; float pier=1.-edge(cc,.42,1.58); vec2 pid=vec2(floor(p.x/2.),floor(p.y/3.6)); f.h=pier*.12; vec2 q=vec2(p.x/.9,p.y/.6); f.c*=1.-.25*fade(fwidth(p.y)*3.)*pier*(1.-smoothstep(.0,.03,min(fract(q.y),1.-fract(q.y))*.6)); float w=(1.-pier)*edge(cv,.9,3.); if(w>.5){ f.c=vec3(.05,.06,.065)*(smoothstep(3.,2.4,cv)*.6+.4); f.r=.08; f.m=.35; float mu=max(1.-smoothstep(.0,.03,abs(cc-1.)-.015),1.-smoothstep(.0,.03,abs(cv-2.2)-.02)); if(mu>.4){ f.c=vec3(.10,.11,.10); f.r=.5; } else if(step(1.-dmg*1.15,h2(pid+13.+s))>.5&&n2(p*6.+pid)*.45+length(vec2((cc-1.)/.58,(cv-1.95)/1.05))*.72<1.) f.cut=1.; } else if(pier<.5){ f.c=mix(li*.55,vec3(.45,.34,.14),.5*step(.5,fract((cc+abs(cv-.45))*3.))); f.m=.3; f.r=.45; f.h=.02; }
    if(k<1.5){ f.c*=.8; } }
  else if(st==5){ f.c=mix(vec3(.47,.43,.36),vec3(.40,.385,.355),fb(p*.2+s*9.)); f.r=.94; ashlar(p,s,.86,.55,f); float mo=smoothstep(.55,.75,fb(p*.7+s*3.))*smoothstep(5.,.0,p.y); f.c=mix(f.c,vec3(.16,.20,.07),mo*.7); f.c*=.8+.35*fb(vec2(p.x*1.6,p.y*.22)); }
  else if(st==6){ float a=1.4,b=1.35; vec2 q=vec2(fract(p.x/a)*a,fract(p.y/b)*b); f.c=vec3(.66,.60,.49)*(.75+.4*fb(p*1.4)); f.r=.95; f.h=fb(p*4.)*.02; float t=max(1.-edge(q.x,.09,a-.09),1.-edge(q.y,.08,b-.08)); float dg=1.-smoothstep(.07,.085,abs(q.x-q.y*(a/b)*(mod(floor(p.x/a),2.)*2.-1.)-(mod(floor(p.x/a),2.)<.5?a:0.))*.72); float win=step(.62,h2(vec2(floor(p.x/a),floor(p.y/b))+s*7.))*step(b,p.y); if(win>.5){ dg=0.; float w=edge(q.x,.35,a-.35)*edge(q.y,.35,b-.25); if(w>.5){ float x=max(1.-smoothstep(.0,.02,abs(fract((q.x+q.y)*4.)-.5)*.25-.012),1.-smoothstep(.0,.02,abs(fract((q.x-q.y)*4.)-.5)*.25-.012)); f.c=mix(vec3(.10,.09,.06),vec3(.05),x); f.r=.2; f.e=vec3(1.,.55,.18)*.75*(1.-x)*step(.45,h2(vec2(floor(p.x/a),s))); t=0.; f.h=-.05; } } t=max(t,dg*step(p.y,b*2.)); if(t>.4){ f.c=vec3(.10,.065,.04)*(.7+.7*n2(p*vec2(3.,30.))); f.h=.03; } }
  else if(st==8){ f.c=vec3(.74,.73,.69); f.r=.42; f.m=.25; float hz=fract(p.y/.4); vec2 d=fract(p/vec2(.05,.05))-.5; f.c*=1.-.6*(1.-smoothstep(.12,.18,length(d)))*fade(fwidth(p.x)*24.); }
  else if(st==9){ f.c=vec3(.70,.69,.64); f.r=.85; f.c=mix(f.c,vec3(.12,.30,.22),edge(p.y,1.0,1.22)); float o=f.c.r; ashlar(p,s,.4,.2,f); f.c*=1.12; f.h*=.10; }
  else if(st==11){ f.c=mix(vec3(.38,.30,.17),vec3(.24,.20,.13),fb(p*vec2(1.,.6)+s*8.))*(.6+.8*n2(p*vec2(26.,2.))); f.r=1.; f.h=n2(p*vec2(24.,1.5))*.03; }
  else { f.c=vec3(.50,.48,.45)*(.75+.5*grime); f.r=.9; f.h=fb(p*2.)*.01; }
}
Sf cellface(vec3 L,vec3 n,int st,float s,int mask,float dmg,vec3 org,vec3 sz,bool front){
  Sf f; f.c=vec3(.5); f.r=.9; f.m=0.; f.h=0.; f.e=vec3(0.); f.cut=0.;
  int fi=n.x>.5?0:n.x<-.5?1:n.y>.5?2:n.y<-.5?3:n.z>.5?4:5; bool ext=((mask>>fi)&1)==1, gone=((mask>>(fi+6))&1)==1; bool solid=st==5||st==9||st==11||st==12; float k=floor(L.z/3.6+.001); vec2 p=abs(n.x)>.5?vec2(L.y,L.z):abs(n.y)>.5?vec2(L.x,L.z):L.xy; vec3 rel=(L-org)/sz+.5; vec2 cid=floor(org.xy/sz.xy);
  float tear=fb(p*1.3+s*30.);
  if(solid){ if(abs(n.z)>.5&&ext||st==11||st==12){ if(st==11&&abs(n.z)<.5||st==11) { facade(11,abs(n.z)>.5?vec2(L.x,L.y):p,s,k,dmg,cid,front,f); } else if(st==12){ f.c=vec3(.24,.16,.10)*(.65+.7*n2(p*vec2(2.,22.)))*(.7+.4*step(.06,fract(p.y/.24))); f.r=.85; } else { facade(st,p,s,5.,dmg,cid,front,f); f.c*=1.05; } } else if(ext) facade(st,p,s,k,dmg,cid,front,f); else { f.c=mix(vec3(.44,.40,.34),vec3(.32,.29,.25),fb(p*2.6+s*9.)); f.h=n3(L*vec3(3.1,3.1,3.7))*.16+fb(p*7.)*.05; f.r=1.; f.c*=.55+.75*n3(L*2.7); if(st==9) f.c=mix(f.c,vec3(.5),.5); } if(!front) f.c*=.4; return f; }
  if(st==8){ if(gone||!ext) { f.cut=(!ext&&!gone)?1.:0.; } facade(8,p,s,k,dmg,cid,front,f); if(abs(n.z)<.5&&sz.z<.2&&ext&&abs(n.y)>.5&&abs(abs(L.y-.45)-.45)<.02){ f.c=mix(vec3(.85,.80,.18),vec3(.95),step(.35,fract(L.x*3.))); } return f; }
  if(abs(n.z)>.5){ // floors, ceilings, roofs
    bool up=(n.z>0.)==front; if(ext&&n.z>.5&&front){ f.c=mix(vec3(.20,.20,.20),vec3(.33,.32,.30),fb(p*.6+s*9.))*(.8+.4*n2(p*14.)); f.r=.95; if(st==6){ facade(11,p,s,k,dmg,cid,front,f); } vec2 q=min(rel.xy,1.-rel.xy); f.h=n2(p*9.)*.01; return f; }
    float hq=h2(cid*3.1+k*7.+s*50.); if(up){ vec3 ca=hq<.4?vec3(.16,.19,.24):hq<.7?vec3(.30,.25,.19):vec3(.34,.33,.31); vec2 t=floor(p/.6); f.c=ca*(.8+.25*mod(t.x+t.y,2.))*(.7+.5*fb(p*2.)); f.r=.95; } else { vec2 t=fract(p/.6); f.c=vec3(.62,.61,.58)*(.8+.3*step(.04,min(t.x,t.y)))*(.75+.4*fb(p*1.1)); f.r=.95; if(st==4||st==6) f.c=st==6?vec3(.2,.13,.08):vec3(.42,.41,.39); }
    f.c=mix(f.c,vec3(.36,.34,.32),dmg*.8*smoothstep(.35,.6,tear)); return f; }
  float zr=rel.z*sz.z, ur=(abs(n.x)>.5?rel.y*sz.y:rel.x*sz.x), uw=abs(n.x)>.5?sz.y:sz.x;
  if(ext){ if(front) facade(st,p,s,k,dmg,cid,true,f); else { Sf g=f; facade(st,p,s,k,dmg,cid,true,g); f.cut=g.cut; f.c=g.m>.2&&g.r<.15?vec3(.55,.62,.68):vec3(.60,.57,.52)*(.7+.4*fb(p)); f.r=.9; f.e=g.m>.2&&g.r<.15?vec3(.16,.19,.22):vec3(0.); } return f; }
  // torn open, or an inner wall: slab edges and columns stay, the rest is air
  float ed=(st==0?.14:.24)+(gone?.35*max(0.,tear-.38):0.); float col=min(ur,uw-ur), cw=(st==2?.18:.24)+(gone?.5*max(0.,tear-.42):0.); bool slab=zr<ed||zr>sz.z-ed, post=col<cw; float hq=h2(vec2(cid.x*7.+cid.y,k+float(fi)*3.)+s*20.);
  if(!slab&&!post){ if(gone) f.cut=1.; else { bool wall=hq<(st==4?.0:st==2?.75:.5); float door=step(1.3,ur)*step(ur,2.3)*step(zr,2.35); if(!wall||door>.5) f.cut=1.; f.c=pal3(h2(cid+k*3.+s),vec3(.60,.57,.50),vec3(.45,.52,.52),vec3(.62,.60,.57))*(.75+.35*fb(p)); f.r=.95; } }
  else { f.c=(st==0&&post&&!slab)?vec3(.30,.17,.11):vec3(.50,.48,.45)*(.6+.6*fb(p*3.)); f.r=.95; f.h=fb(p*6.)*.05; if(gone&&slab){ vec2 q=vec2(fract(p.x/.32)-.5,(zr<sz.z*.5?zr-ed*.5:sz.z-zr-ed*.5)/.32); if(length(q)<.09) f.c=vec3(.20,.09,.05); } if(st==6) f.c=vec3(.12,.08,.05); }
  if(st==2&&(slab||post)) f.c=mix(f.c,vec3(.34,.15,.10),.6);
  return f;
}`;
const share = (o, u) => (s => { for (const k in u) s.uniforms[k] = u[k]; });

export function cellMaterial(U) {
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, envMapIntensity: 1 }); m.onBeforeCompile = s => {
    share(0, U)(s); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${BODY}\n${ROOF}\nattribute vec3 aC; attribute vec3 aS; attribute vec4 aI; attribute float aJ; flat varying vec3 vO; flat varying vec3 vSz; flat varying vec4 vI; flat varying float vJ; varying vec3 vL; flat varying vec3 vNl; varying vec3 vW; flat varying vec4 vQ;`)
      .replace('#include <beginnormal_vertex>', 'vec3 bo; vec4 bq; bpose(aI.x,bo,bq); vec3 objectNormal=qrot(bq,roofn(normal,aI.y,aI.z)); vNl=normal; vec3 rn; vec3 rp=roofp(position,aI.y,aI.z,rn);').replace('#include <begin_vertex>', 'vL=aC+rp*aS; vO=aC; vSz=aS; vI=aI; vJ=aJ; vQ=bq; vec3 transformed=bo+qrot(bq,vL); vW=transformed;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${NZ}\n${PEEK}\n${BODY.split('\n').at(-1)}\nflat varying vec3 vO; flat varying vec3 vSz; flat varying vec4 vI; flat varying float vJ; varying vec3 vL; flat varying vec3 vNl; varying vec3 vW; flat varying vec4 vQ; Sf SF;\n`.replace('Sf SF;', '') + FACE + '\nSf SF;')
      .replace('#include <map_fragment>', `if(peek(vW,gl_FragCoord.xy)) discard; SF=cellface(vL,vNl,int(vI.y+.5),vJ,int(vI.z+.5),vI.w,vO,vSz,gl_FrontFacing); if(SF.cut>.5) discard; float dst=fb(vL.xy*.7+vL.z*.9)*vI.w; diffuseColor.rgb=mix(SF.c,vec3(.46,.44,.41),clamp(dst*.75,0.,.6));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(SF.r,1.,clamp(vI.w*.5,0.,.7));').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=SF.m*(1.-.5*clamp(vI.w,0.,1.));')
      .replace('#include <normal_fragment_maps>', 'normal=bump(normal,-vViewPosition,SF.h);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=SF.e; ')
      .replace('#include <aomap_fragment>', `float aoz=mix(.62,1.,smoothstep(0.,1.,vW.z/uAo)); float ins=gl_FrontFacing?1.:.45; reflectedLight.indirectDiffuse*=aoz*ins; reflectedLight.indirectSpecular*=mix(.5,1.,aoz)*(gl_FrontFacing?1.:.25);`).replace('#include <common>', '#include <common>\nuniform float uAo;');
  }; return m;
}
export function cellDepth(U) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); m.onBeforeCompile = s => { share(0, U)(s); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${BODY}\nattribute vec3 aC; attribute vec3 aS; attribute vec4 aI; flat varying float vG;\n${ROOF}`).replace('#include <begin_vertex>', 'vec3 bo; vec4 bq; bpose(aI.x,bo,bq); int fi=normal.x>.5?0:normal.x<-.5?1:normal.y>.5?2:normal.y<-.5?3:9; vG=0.; if(fi<4&&aI.y<4.5&&((int(aI.z+.5)>>fi)&1)==0) vG=1.; vec3 rn; vec3 transformed=bo+qrot(bq,aC+roofp(position,aI.y,aI.z,rn)*aS);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nflat varying float vG;').replace('void main() {', 'void main() { if(vG>.5) discard;'); }; return m;
}

// Keeps the list of cells that can be seen, and what each of their six faces is now
export class Cells {
  constructor(map, U) {
    let n = 0; for (const s of map.structs) n += s.cells.length; const back = map.back || []; this.n = n; this.map = map; this.body = new Int32Array(n); this.st = new Int16Array(n); this.alive = new Uint8Array(n).fill(1); this.ijk = new Int16Array(n * 3); this.ext = new Uint8Array(n); this.dmg = new Float32Array(n); this.slot = new Int32Array(n).fill(-1); this.cap = n + back.length; this.grid = [];
    const g = this.geo = new THREE.InstancedBufferGeometry(), b = new THREE.BoxGeometry(1, 1, 1); g.index = b.index; g.attributes.position = b.attributes.position; g.attributes.normal = b.attributes.normal; const at = (k, w) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(this.cap * w), w); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }; this.aC = at('aC', 3); this.aS = at('aS', 3); this.aI = at('aI', 4); this.aJ = at('aJ', 1); this.owner = new Int32Array(this.cap).fill(-1); this.count = 0; this.nb = (map.structs.length); this.lo = 1e9; this.hi = -1;
    let c = 0; map.structs.forEach((s, si) => { const [nx, ny, nz] = s.n, G = new Int32Array(nx * ny * nz).fill(-1); this.grid.push(G); s.first = c; for (const [i, j, k] of s.cells) { this.body[c] = si; this.st[c] = si; this.ijk[c * 3] = i; this.ijk[c * 3 + 1] = j; this.ijk[c * 3 + 2] = k; G[i + nx * (j + ny * k)] = c++; } });
    for (let q = 0; q < n; q++) { let m = 0; for (let f = 0; f < 6; f++) if (this.nei(q, f) < 0) m |= 1 << f; this.ext[q] = m; } for (const o of back) { const i = this.count++; this.aC.array.set(o.c, i * 3); this.aS.array.set(o.s, i * 3); this.aI.array.set([o.b, o.st, 63, 0], i * 4); this.aJ.array[i] = o.seed; }
    for (let q = 0; q < n; q++) if (this.ext[q]) this.show(q); this.mesh = new THREE.Mesh(g, cellMaterial(U)); this.mesh.customDepthMaterial = cellDepth(U); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; g.instanceCount = this.count;
  }
  nei(c, f) { const s = this.map.structs[this.st[c]], [nx, ny, nz] = s.n, i = this.ijk[c * 3] + (f === 0) - (f === 1), j = this.ijk[c * 3 + 1] + (f === 2) - (f === 3), k = this.ijk[c * 3 + 2] + (f === 4) - (f === 5); return i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? -1 : this.grid[this.st[c]][i + nx * (j + ny * k)]; }
  put(c, i) {
    const s = this.map.structs[this.st[c]], z = s.c, u = this.ijk; let g = 0; for (let f = 0; f < 6; f++) if (!(this.ext[c] >> f & 1)) { const e = this.nei(c, f); if (e < 0 || !this.alive[e] || this.body[e] !== this.body[c]) g |= 1 << (f + 6); } const mk = s.cells[c - s.first][3] || 0; this.aC.array.set([(u[c * 3] + .5) * z[0], (u[c * 3 + 1] + .5) * z[1], (u[c * 3 + 2] + .5) * z[2]], i * 3); this.aS.array.set([z[0] * .9995, z[1] * .9995, z[2] * .9995], i * 3); this.aI.array.set([this.body[c], s.styles ? s.styles[mk] : s.style, this.ext[c] | g, this.dmg[c]], i * 4); this.aJ.array[i] = s.seed; this.lo = Math.min(this.lo, i); this.hi = Math.max(this.hi, i);
  }
  show(c) { let i = this.slot[c]; if (i < 0) { i = this.slot[c] = this.count++; this.owner[i] = c; } this.put(c, i); }
  hide(c) { const i = this.slot[c]; if (i < 0) return; const e = --this.count, q = this.owner[e]; this.slot[c] = -1; this.owner[e] = -1; if (e !== i) { this.owner[i] = q; this.slot[q] = i; this.put(q, i); } }
  // two rings of neighbours can come into view when something opens up
  around(c, d) { for (let f = 0; f < 6; f++) { const e = this.nei(c, f); if (e < 0 || !this.alive[e]) continue; this.dmg[e] = Math.min(1, this.dmg[e] + d); this.show(e); for (let h = 0; h < 6; h++) { const q = this.nei(e, h); if (q >= 0 && q !== c && this.alive[q] && this.slot[q] < 0) this.show(q); } } }
  die(c) { if (!this.alive[c]) return; this.alive[c] = 0; this.hide(c); this.around(c, .35); }
  move(c, b) { this.body[c] = b; }
  moved(list) { for (let i = 0; i < list.length; i += 2) if (this.alive[list[i]]) { this.dmg[list[i]] = Math.min(1, this.dmg[list[i]] + .12); this.show(list[i]); this.around(list[i], .05); } }
  flush() { this.geo.instanceCount = this.count; if (this.hi < 0) return; for (const a of [this.aC, this.aS, this.aI, this.aJ]) { a.clearUpdateRanges(); a.addUpdateRange(this.lo * a.itemSize, (this.hi - this.lo + 1) * a.itemSize); a.needsUpdate = true; } this.lo = 1e9; this.hi = -1; }
}
