// The avatars, built from scratch out of lathed and extruded shapes with a toon shader and ink outlines. No model files.
// Each one is a chest, a head, two-bone arms solved by reach, and a whirl of air where legs would be: they stand on their tops.
import * as THREE from 'three';
import { animOf } from './anim.js';
import { OWN } from './own.js';
import { lower, paws, stand, track } from './legs.js';
const V3 = THREE.Vector3,
  a3 = new V3(),
  TAU = Math.PI * 2,
  C = (c) => new THREE.Color(c);
// ---- materials ----
// Every shape carries a note in `det` on what it is, so the shader can work detail into it: 1 a horn (how far along, spare), 2 a flat plate (half its depth, its
// bevel), 3 something round (its girth, spare). The hide itself follows the fighter: 1 hair, 2 scales, 3 shell, 4 armour, 5 feathers, 6 wet skin, 7 fluff, 8 frog: smooth and wet, with soft blotches.
export const SKIN = {
  bull: 1,
  raptor: 1,
  knight: 4,
  serpent: 2.25,
  scorpion: 3,
  moth: 7,
  dragon: 2,
  hellbender: 8,
  salamander: 6,
  mantis: 3,
  beetle: 3,
  wyrm: 2,
  king: 4,
  warlord: 1,
};
const VS = `attribute vec3 det; varying vec3 vN,vP,vL,vD; void main(){ vL=position; vD=det; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
export const DETAIL = `
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
// overlapping rows; x: height, y: how close to the edge of its scale
vec2 scale(vec2 q,float len){ for(int i=1;i>-2;i--){ float r=floor(q.y)+float(i), o=.5*mod(r,2.); vec2 c=vec2(floor(q.x+o)+.5-o,r), d=q-c; d.y/=len; float l=length(d); if(l<.6||i<0) return vec2(clamp(1.-l*1.25+(-d.y)*.35,0.,1.),smoothstep(.40,.58,l)); } return vec2(0.); }
// what the surface does here: x height, y tone, z gloss
vec3 hide(float k,vec2 q,float cell){                             // q: surface position in body units, round and along
  float px=max(length(dFdx(q)),length(dFdy(q)));
  if(k<.5) return vec3(0.,1.,.3);
  vec2 s0=vec2(0.); if(k>1.5&&k<2.5||k>4.5&&k<6.5){ bool a=k<2.5,b=k<5.5; s0=scale(a?q*vec2(cell,3.4):b?q*vec2(cell*.8,1.9):q*9.+n2(q*3.)*1.5,b&&!a?1.25:1.); }          // asked for once: every call is a copy the graphics card has to compile
 
  if(k>7.5){ float f=1.-smoothstep(.03,.10,px), a=n2(q*1.5+4.), b=n2(q*4.6); float g=n2(q*13.); return vec3(.012*smoothstep(.45,.85,g)*f,(1.-.24*smoothstep(.54,.66,a))*(1.-.12*smoothstep(.60,.68,b))*(1.+.07*(g-.5)*f),1.); }
  if(k<1.5){ vec2 w=q+vec2(n2(q*vec2(1.1,.8))*.55,0.); float f=1.-smoothstep(.035,.10,px), s=n2(vec2(w.x*24.,w.y*1.9)), t=n2(vec2(w.x*10.+7.,w.y*1.2)), l=n2(vec2(w.x*3.4,w.y*1.1+3.)); return vec3((s*.45+t*.55)*.045*f,.66+.30*mix(.5,s*.5+t*.5,f)+.22*l,0.); }
  if(k<2.5){ vec2 s=s0; float f=1.-smoothstep(.06,.16,px); return vec3(s.x*.05*f,mix(1.,1.08-.42*s.y,f),.55); }
  if(k<3.5){ float f=1.-smoothstep(.03,.10,px), a=n2(q*1.3); return vec3(0.,.96+.13*(a-.5)+.03*(n2(q*22.)-.5)*f,.95); }
  if(k<4.5){ float f=1.-smoothstep(.03,.09,px), b=n2(vec2(q.x*2.,q.y*34.)), a=n2(q*1.1); return vec3(0.,.97+.10*(a-.5)+.07*(b-.5)*f,.85); }
  if(k<5.5){ vec2 s=s0; float f=1.-smoothstep(.07,.18,px), v=.5+.5*sin((q.y*1.9+abs(fract(q.x*cell*.8)-.5)*1.4)*26.); return vec3(s.x*.05*f,mix(1.,1.08-.40*s.y+.05*v,f),.2); }
  if(k<6.5){ float a=n2(q*2.3), b=n2(q*5.5+9.), f=1.-smoothstep(.03,.09,px); vec2 g=s0; return vec3(b*.02+g.x*.016*f,(1.-.30*smoothstep(.56,.64,a)+.22*smoothstep(.70,.76,b))*(1.-.16*g.y*f),1.); }
  float s=n2(vec2(q.x*13.,q.y*4.)), t=n2(q*3.); return vec3((s*.6+t*.4)*.06,.84+.30*(s*.6+t*.4),.05); }
vec3 bump(vec3 n,float h){ vec3 sx=dFdx(vP), sy=dFdy(vP), r1=cross(sy,n), r2=cross(n,sx); float det=dot(sx,r1); vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); vec3 o=abs(det)*n-g; float m=dot(o,o); return m>1e-20?o*inversesqrt(m):n; }`;
// One light, many materials. ro: how rough (0 a mirror, 1 chalk). met: how much of it is bare metal. coat: a layer of clear lacquer or wet over it. fuzz: hair that catches light at the edge.
export const LIGHT = `
#ifndef vL_
#define vL_ vP
#endif
const vec3 KEY=vec3(-.3466,-.5777,.7390);
// the hall as a polished thing sees it: dark floor, a bright band at the horizon, a big lamp above and a strip light to the side
vec3 hall(vec3 r,float ro){ float w=.04+ro*.55, h=r.z; vec3 c=mix(vec3(.10,.08,.17),vec3(.40,.42,.56),smoothstep(-w,.25+w,h)); c+=vec3(.62,.60,.70)*smoothstep(.05-w,.12+w*.4,h)*(1.-smoothstep(.30-w*.3,.42+w,h)); float a=dot(normalize(r.xy+vec2(1e-4)),vec2(.88,-.47)); c+=vec3(.85,.88,1.)*smoothstep(.90-w*.5,.95+w*.12,a)*smoothstep(-.35,.1,h)*(1.-ro*.75); c+=vec3(1.5,1.42,1.3)*smoothstep(.955-w*.65,.985+w*.02,dot(r,KEY))*(1.-ro*.7); return c; }
// painted like the design sheet: soft washes from light to shade, a warm shadow that keeps the colour, a little shine only where something is truly polished
float SSS=0.,ANI=0.,ASH=0.;                                       // set before mat(): light through skin, the long highlight that runs across hair, and how far each strand shifts it
vec3 mat(vec3 base,vec3 n0,vec3 n,vec3 v,float ro,float met,float coat,float fuzz){
#ifdef OW
 // the finish: clean forms that look alive rather than moulded. Shadow leans cool and saturated, the turn from light to shade glows a little warm (light through skin, hair, cloth),
 // warm light comes back up off the floor, gloss is soft and takes the colour of what it lies on, and only metal and lacquer shine hard
 { float d=dot(n,KEY), nv=clamp(dot(n0,v),0.,1.), l=dot(base,vec3(.3,.6,.1)); vec3 b=clamp(mix(vec3(l),base,1.06)*.95,0.,1.);
  float hard=max(coat*.55,met), lit=smoothstep(.30,.66,d*.5+.5);
  vec3 sh=mix(vec3(l),b,1.25)*vec3(.40,.33,.56)+vec3(.012,.010,.030); sh=mix(sh,sh*vec3(1.18,.98,.90)+b*.04,SSS*.6); vec3 c=mix(sh,b,lit);
  c+=b*vec3(.30,.10,.03)*(1.-abs(lit*2.-1.))*(1.-met)*.55*(1.+1.6*SSS);                                    // the warm band where light turns to shade
  c=mix(c,min(b*1.12+.02,vec3(1.)),smoothstep(.72,1.,d)*(1.-fuzz*.6)*(ANI>0.?.3:1.));
  c*=mix(vec3(.70,.66,.88),vec3(1.05,1.03,1.),smoothstep(-.6,.8,n.z));
  c+=b*vec3(.16,.10,.06)*smoothstep(.1,-.8,n.z)*(1.-lit*.6);                                   // floor light from below
  vec3 r=reflect(-v,n), hv=normalize(KEY+v); float nh=max(dot(n,hv),0.), g=max(hard,(1.-ro)*.6);
  float sp=(pow(nh,mix(10.,120.,g*g))*mix(.10,.95,g*g)+pow(nh,4.)*.05)*(1.-fuzz)*(1.-ANI*.85);
  if(ANI>0.){ vec3 T=vec3(0.,0.,1.)-n*n.z; T=normalize(T+vec3(1e-4)); float th=clamp(dot(T,hv)+ASH,-1.,1.), si=sqrt(1.-th*th), on=smoothstep(-.15,.45,d); c+=(mix(b*1.7+.08,vec3(1.,.97,.9),.35)*pow(si,40.)*.30+(b*1.2+.02)*pow(si,10.)*.22)*ANI*on; }   // hair: a band of light across the strands, broken by each one
  c+=mix(b,b*vec3(1.,.42,.28),.4)*SSS*pow(1.-nv,2.2)*.26*(1.-lit*.7);                                    // skin: light comes back out red at the edge of the shade
  c+=mix(mix(b*1.5+.06,vec3(.92,.95,1.),hard),min(b*1.3+.2,vec3(1.)),met)*sp;
  if(met>.3) c=mix(c,hall(r,ro)*(b*1.5+.08),.42*met);
  c+=hall(r,ro*.6)*(.02+.26*pow(1.-nv,3.))*hard*(1.-met);                                      // the room, only in what is lacquered
  float fr=pow(1.-nv,3.0)*(.30+.70*smoothstep(-.35,.55,n0.z)); c+=mix(b,vec3(.72,.84,1.),ANI>0.?.12:.45)*fr*mix(.85,.5,fuzz)*(ANI>0.?.30:1.);
  c+=b*vec3(1.,.9,.7)*fuzz*pow(1.-nv,1.6)*.22*lit; return c; }                                 // fur and cloth catch light softly round their edge
#endif
 float d=dot(n,KEY), nv=clamp(dot(n0,v),0.,1.), l=dot(base,vec3(.3,.6,.1));
 vec3 b=mix(vec3(l),base,.86)*.90, sh=b*vec3(.40,.29,.38)+vec3(.010,.006,.018), dp=sh*vec3(.50,.42,.60), hi=min(b*1.16+.022,vec3(1.));
 float brush=(n2(vec2(dot(vL_,vec3(2.1,1.3,.4)),dot(vL_,vec3(-.5,.9,2.4))))-.5)*.16;                              // the edge of a wash is never quite straight
 float e=d+brush; vec3 c=mix(sh,b,smoothstep(-.06,.20,e)*.86+.14*smoothstep(-.5,.6,e)); c=mix(dp,c,smoothstep(-.78,-.28,e)); c=mix(c,hi,smoothstep(.55,.95,e)*(1.-fuzz*.5));
 vec3 r=reflect(-v,n), hv=normalize(KEY+v); float nh=dot(n,hv);
 if(met>.3){ float g=smoothstep(.15,.42,r.z)*(1.-smoothstep(.42,.75,r.z)); c=mix(c,min(b*1.45+.05,vec3(1.)),g*.55*met); c=mix(c,dp,(1.-smoothstep(-.6,-.1,r.z))*.45*met); }
 float gl=max(coat*.38,met*.42); if(gl>.05) c=mix(c,min(b*1.3+.32,vec3(1.)),smoothstep(.955,.992,nh)*gl);
 float f=(1.-nv)*(.35+.65*smoothstep(-.2,.5,dot(n0,vec3(.80,.35,.45)))); c=mix(c,mix(b*1.35,rim*1.2+vec3(.10,.13,.16),.45),smoothstep(.50,.86,f)*.42); return c; }
vec3 lit(vec3 base,vec3 n0,vec3 n,vec3 v,float gloss,float metal){ return mat(base,n0,n,v,metal>.5?.26:mix(.78,.30,gloss),metal,metal>.5?0.:gloss*.4,0.); }`;
const FS = `precision highp float; varying vec3 vN,vP,vL,vD; uniform vec3 base,rim; uniform float metal,flash,glow,ghost,skin; uniform vec3 eye; uniform vec4 tone;
${DETAIL} ${LIGHT}
void main(){ vec3 n0=normalize(vN), v=normalize(eye-vP); if(!gl_FrontFacing) n0=-n0; float K=floor(vD.x+.5); vec3 t=vec3(0.,1.,metal>.5?.8:.3), B=base;
 if(glow<.01){
  if(K==1.){ float u=vD.y, w=u*u*.35+u*.65, g=abs(fract(w*13.)-.5), f=1.-smoothstep(.10,.35,fwidth(w*13.)); t=vec3(smoothstep(.0,.3,g)*.035*f*(1.-u),1.-.30*(1.-smoothstep(.02,.20,g))*f*(1.-u*.8),.7); B=mix(B*.62,min(B*1.18+.05,vec3(1.)),smoothstep(.0,.85,u)); }
  else if(K==2.){ float z=(abs(vL.z)-vD.y)/max(vD.z,.001), e=smoothstep(.05,.35,z)*(1.-smoothstep(.80,.99,z)); t.y=1.+.30*e; if(skin>4.5&&skin<5.5&&metal<.5){ float q=(vL.x*.8+abs(vL.y)*1.1)*9., f=1.-smoothstep(.2,.6,fwidth(q)); t.y-=(.16*smoothstep(.3,.5,abs(fract(q)-.5)))*f; t.x=abs(fract(q)-.5)*.02*f; } else { float s=n2(vL.xy*vec2(1.3,9.)); t.y+=(s-.5)*.12; if(skin>5.5&&skin<6.5) t.y-=.16*smoothstep(.55,.62,n2(vL.xy*2.6)); } }
  else if(K==3.){ float a=atan(vL.y,vL.x), g=max(vD.y,.2), N=max(5.,floor(6.2832*g*2.6)); vec2 q=vec2(a*g,vL.z); t=hide(metal>.5?0.:skin,q,N/(6.2832*g)); if(metal>.5){ float s=n2(vec2(q.x*2.5,q.y*26.)); t=vec3(0.,.92+.16*s,.8); } }
 }
 vec3 n=n0, c=lit(B*mix(1.,t.y,.55),n0,n,v,t.z,min(metal,1.));
 if(metal>1.5&&n0.z>.3){ vec3 h=normalize(KEY+v); vec3 q=normalize(vec3(-vP.y,vP.x,0.)+1e-4); float d=dot(q,h), s=1.-d*d, e=max(fwidth(s),.004); float a=.5+.5*sin(length(vP.xy)*34.); c*=.80; c=mix(c,base*1.35+.16,smoothstep(.93-e,.93+e,s)*.8); c=mix(c,vec3(1.12),smoothstep(.985-e,.985+e,s-.006*a)); c=mix(c,base*.42,smoothstep(.62+e,.62-e,s)*.55); } c+=base*glow; c=mix(c,tone.rgb*(.35+1.5*pow(1.-clamp(dot(n0,v),0.,1.),1.4)+.5*dot(c,vec3(.3,.6,.1))),tone.a*.62); c=mix(c,vec3(3.2,3.,2.7),flash); if(ghost>0.){ float q=fract(sin(dot(floor(gl_FragCoord.xy/2.),vec2(12.99,78.23)))*43758.5); if(q<ghost) discard; } gl_FragColor=vec4(c,1.); }`;
// A sculpted fighter (tools/blender): one skin over all the joints, painted by the same five colours, with the light that reaches each fold worked out beforehand.
const VM = `#include <common>
#include <skinning_pars_vertex>
attribute vec4 color,_det,_mat; varying vec3 vN,vP,vL,vR; varying vec4 vC,vD,vM; void main(){ vL=position; vR=normal; vC=color; vD=_det; vM=_mat; vec3 P=position,N=normal;
#ifdef USE_SKINNING
 mat4 sm=skinWeight.x*getBoneMatrix(skinIndex.x)+skinWeight.y*getBoneMatrix(skinIndex.y)+skinWeight.z*getBoneMatrix(skinIndex.z)+skinWeight.w*getBoneMatrix(skinIndex.w); sm=bindMatrixInverse*sm*bindMatrix; P=(sm*vec4(P,1.)).xyz; N=mat3(sm)*N;
#endif
 vec4 w=modelMatrix*vec4(P,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*N); gl_Position=projectionMatrix*viewMatrix*w; }`;
const FM = `#define vL_ vL
precision highp float; varying vec3 vN,vP,vL,vR; varying vec4 vC,vD,vM; uniform vec3 cM,cD,cA,cS,rim,eye; uniform float flash,ghost,skin; uniform vec4 tone;
${DETAIL} ${LIGHT}
// the hide laid on from three sides at rest, so it runs unbroken over every joint; w says whether it runs down the body or along it
vec3 wrap(float K,vec3 p,vec3 n,float w){ vec3 a=pow(abs(n),vec3(5.)); a/=a.x+a.y+a.z; vec3 o=vec3(0.); float s=0.; for(int i=0;i<3;i++){ float m=i==0?a.x:i==1?a.y:a.z; if(m>.12){ o+=hide(K,i==0?p.yz:i==1?(w>.5?p.zx:p.xz):p.yx,3.)*m; s+=m; } } return o/s; }
void main(){ vec3 n0=normalize(vN), v=normalize(eye-vP); vec4 k=vC; float dk=clamp(1.-k.x-k.y-k.z-k.w,0.,1.), top=max(max(max(k.x,k.y),max(k.z,k.w)),dk); vec3 rn=abs(normalize(vR)); vec2 q=rn.x>max(rn.y,rn.z)?vL.yz:rn.y>rn.z?vL.xz:vL.yx;
 vec3 t, B; float g=0., ao=vD.x, ed=(.5-vD.z)*2., ro=.6, met=0., coat=0., fuzz=0., K=skin, nv=clamp(dot(n0,v),0.,1.); vec3 R=normalize(vR), hd=vec3(0.,1.,.3); bool gl=k.w>=top, st=!gl&&k.z>=top, ac=!gl&&!st&&k.y>=top, mn=!gl&&!st&&!ac&&k.x>=top; if(mn||K==5.&&!gl&&!st&&vD.w<.5||ac&&K==7.) hd=wrap(K,vL,R,mn?vD.w:0.); float px=max(length(dFdx(vL)),length(dFdy(vL))), near=1.-smoothstep(.02,.07,px);
 if(k.w>=top){ B=cA; t=vec3(0.,1.,.3); g=2.6; }
 else if(k.z>=top){ B=cS; if(vD.y>.004){ B=mix(vec3(dot(B,vec3(.3,.6,.1)))*vec3(1.10,1.0,.86),B,.30); if(vD.w>.5){ t=vec3(0.,1.,.9); B*=mix(.34,1.22,smoothstep(.0,.62,vD.y)); ro=.22; coat=.5; } else { float u=vD.y, w=u*u*.35+u*.65, e=abs(fract(w*15.)-.5), f=1.-smoothstep(.10,.35,fwidth(w*15.)); float s=n2(vec2(q.x*14.,u*9.)); t=vec3(smoothstep(.0,.3,e)*.03*f*(1.-u)+s*.012*near,1.-.30*(1.-smoothstep(.02,.20,e))*f*(1.-u*.8)-.16*s*(1.-u),.4); B=mix(vec3(.30,.19,.10),vec3(.66,.52,.32),smoothstep(.02,.55,u)); B=mix(B,vec3(.13,.09,.08),smoothstep(.74,.97,u)); ro=.6; } } else { float s=mix(.5,n2(vec2(q.x*3.,q.y*46.)),1.-smoothstep(.004,.014,px)); t=vec3(s*.002*near,.92+.14*s,.8); met=1.; ro=.24+.14*n2(q*3.); } }
 else if(k.y>=top){ B=cA; if(K==1.||K==4.){ float s=n2(q*5.); met=1.; ro=.20+.16*s; t=vec3(0.,.90+.16*s,1.); B=min(B*1.12+.03,vec3(1.)); } else if(K==3.){ t=vec3(0.,1.,.9); ro=.28; coat=.8; } else if(K==5.||K==7.){ t=hd; ro=.8; fuzz=.5; } else { float s=n2(vec2(q.x*3.,q.y*22.)); t=vec3(s*.012*near,.90+.18*s,.6); ro=K==8.?.32:K==2.25?.58:.42; coat=K>5.5?.7:K==2.25?0.:.15; } }
 else if(k.x>=top){ B=cM; t=hd; B=mix(B,B*vec3(1.12,1.02,.86)+.02,smoothstep(.2,.9,n0.x)*.35);
  if(K==1.){ float bu=smoothstep(.04,.46,dk); B=mix(B,cD*1.05+B*.035,bu); ro=.85; fuzz=.55-.35*bu; } else if(K==2.){ ro=.34; coat=.25; } else if(K==2.25){ ro=.62; } else if(K==3.){ B*=mix(vec3(1.),.62+.62*cos(6.2832*(nv*.9+vec3(.02,.30,.62))),.30); met=.35; ro=.30; coat=1.; } else if(K==4.){ met=.55; ro=.30; coat=.55; } else if(K==5.){ ro=.62; fuzz=.35; } else if(K==6.){ ro=.36; coat=.9; } else if(K==8.){ ro=.38; coat=.85; } else { ro=.9; fuzz=.8; } }
 else { B=cD;
  if(vD.w>.5){ ed=0.; float s=n2(vec2(vD.z*17.,vD.y*2.5)), w=n2(vec2(vD.z*6.+3.,vD.y*1.4)); t=vec3((s*.5+w*.5)*.05*near,.55+.75*mix(.5,s*.5+w*.5,near)+.35*vD.y,.2); if(K==1.) B*=vec3(.62,.55,.52); ro=.50; fuzz=.30; }
  else if(K==4.||vD.y>.5){ float s=n2(q*1.3); t=vec3(0.,.94+.12*s,.8); met=.75; ro=.30+.12*s; B=B*1.35+.03; }
  else if(K==3.){ t=vec3(0.,1.,.9); ro=.32; coat=.7; }
  else if(K==5.){ t=hd; ro=.55; fuzz=.2; }
  else { float s=n2(q*2.2), w=n2(q*9.), h=n2(q*24.); t=vec3((h*.004+w*.009)*near,.80+.20*s-.10*(1.-w)*near-.08*(1.-h)*near,.45); ro=.46+.16*s; coat=K==6.?.6:0.; if(K==1.) B=mix(B,vec3(.16,.075,.038)*(.8+.5*s),.62); } }
 
#ifdef OW
 // what it is made of (tools/blender/kit.py KIND): each kind has its own grain and its own way of taking the light, so hair reads as hair, hide as hide, iron as iron
 { float a=floor(vM.x+.5), b=floor(vM.y+.5), M=gl?0.:st?mod(b,16.):ac?floor(a/16.):mn?mod(a,16.):floor(b/16.);
  if(M>.5){ t=vec3(0.,1.,.5); met=0.; coat=0.; fuzz=0.; ro=.6; bool fl=vM.z>.5; float fu=(vM.z-1.)/254., fa=(vM.w-1.)/254.;
   #define FADE(F) (1.-smoothstep(.22,.55,px*(F)))
   if(M==1.||M==13.||M==15.){ float s=n2(q*1.3), f=n2(q*5.+3.), p=n2(q*24.); B*=.93+.12*s; B=mix(B,mix(vec3(dot(B,vec3(.3,.6,.1))),B,1.25)*.86,.26*smoothstep(.48,.82,f)*FADE(5.)); B*=1.-(M==13.?.035:.10)*smoothstep(.55,.9,p)*FADE(24.); ro=.56; SSS=1.; if(M==13.){ coat=.75; ro=.28; } if(M==15.){ coat=.6; ro=.3; B*=vec3(1.1,.8,.8); } }
   else if(M==2.){ ed=0.; float al=fl?fu:vL.z*.30, ax=fl?fa:q.x*.55, s1=n2(vec2(ax*(fl?7.:13.),al*1.5)), s2=n2(vec2(ax*(fl?22.:40.)+7.,al*3.1)), s=mix(s1,s1*.55+s2*.45,FADE(fl?5.:40.)); B*=mix(.66,1.10,s); if(fl) B*=mix(.74,1.06,smoothstep(.0,.85,fu)); ro=.92; fuzz=.55; ANI=.22; ASH=(s-.5)*.7; }
   else if(M==3.){ float s=n2(vec2(q.x*3.,q.y*44.)), k2=n2(vec2(q.x*52.,q.y*3.)); B*=.95+.08*s*FADE(44.)+.01; B+=.018*smoothstep(.78,.92,k2)*FADE(52.); met=1.; ro=.18+.14*n2(q*2.4); }
   else if(M==4.){ if(fl){ float e=abs(fract(fu*13.)-.5), g=n2(vec2(fa*26.,fu*3.)); B*=1.-.24*(1.-smoothstep(.03,.22,e))*(1.-fu*.75)*FADE(.6); B*=mix(.58,1.10,smoothstep(.0,.5,fu))*(.94+.10*g); ed=0.; } else { float g=n2(vec2(q.x*24.,q.y*2.4)); B*=.90+.16*g*FADE(24.); } ro=.38; coat=.32; SSS=.35; }
   else if(M==5.){ float w=sin(q.x*64.)*sin(q.y*64.), s=n2(q*2.6); B*=.95+.05*w*FADE(10.)+.10*(s-.5); ro=.95; fuzz=.75; }
   else if(M==6.){ float c1=n2(q*10.), d1=n2(q*2.6); B*=.80+.24*d1; B*=1.-.16*smoothstep(.52,.74,c1)*FADE(10.); ro=.46; coat=.22; }
   else if(M==7.){ float s=n2(q*4.); B*=.90+.16*s; if(fl) B*=mix(.62,1.10,smoothstep(.0,.7,fu)); ro=.36; coat=.5; }
   else if(M==8.){ B*=mix(vec3(1.),.72+.5*cos(6.2832*(nv*.8+vec3(.0,.33,.67))),.12); ro=.2; coat=1.; }
   else if(M==9.){ ed=0.; if(fl){ float x=abs(fa-.5)*2., bz=abs(fract((fu*1.-x*.22)*26.)-.5); B*=1.-.18*smoothstep(.30,.48,bz)*FADE(1.2); B=mix(B*1.25+.04,B,smoothstep(.0,.10,x)); B*=mix(.74,1.08,smoothstep(.0,.6,fu)); } else B*=.9+.18*n2(vec2(q.x*9.,q.y*2.)); ro=.6; fuzz=.25; ANI=.35; }
   else if(M==10.){ float g=n2(vec2(q.x*20.,q.y*1.5)), r=n2(vec2(q.x*5.,q.y*.6)); B*=.74+.30*mix(r,g,.5*FADE(20.)+.2); ro=.78; }
   else if(M==11.){ float dg=abs(fract((q.x+q.y)*7.)-.5)*2.; B*=.74+.34*smoothstep(.0,.6,dg)*FADE(7.)+.1; ro=.92; fuzz=.5; }
   else if(M==12.){ B*=1.12; ro=.08; coat=1.; met=.2; }
   else { float s=n2(q*3.), p=n2(q*14.); B*=.84+.2*s+.08*(p-.5)*FADE(14.); ro=.88; }
  } }
#endif
 vec3 n=n0; if(met>.0&&ed>.0){ B=mix(B,mix(vec3(.74,.75,.80),B,.45),smoothstep(.2,.7,ed)*.6); }

#ifdef OW
 vec3 c=mat(B*mix(1.,t.y,.22),n0,n,v,ro,met,coat,fuzz); // the drawn pattern of hide, scale and feather only whispers: here the detail is modelled
#else
 vec3 c=mat(B*mix(1.,t.y,.5),n0,n,v,ro,met,coat,fuzz);
#endif


#ifdef OW
 c*=mix(vec3(.26,.21,.36),vec3(1.),smoothstep(.12,.74,ao)); c*=1.-.62*smoothstep(.12,.50,-ed); c+=min(B*1.2+.10,vec3(1.))*.16*smoothstep(.12,.55,ed)*max(coat,met); c+=B*g;
#else
 { c*=mix(vec3(.46,.38,.50),vec3(1.),smoothstep(.10,.62,ao)); } c*=1.-.42*smoothstep(.20,.55,-ed); c+=B*g;
#endif

 c=mix(c,tone.rgb*(.35+1.5*pow(1.-clamp(dot(n0,v),0.,1.),1.4)+.5*dot(c,vec3(.3,.6,.1))),tone.a*.62); c=mix(c,vec3(3.2,3.,2.7),flash); if(ghost>0.){ float z=fract(sin(dot(floor(gl_FragCoord.xy/2.),vec2(12.99,78.23)))*43758.5); if(z<ghost) discard; } gl_FragColor=vec4(c,1.); }`;
// STYLE.ow: the cleaner, glossier finish with no drawn outline and springier movement, and the chunkier models made for it (rogue/models/<look>_ow.glb).
// false gives the painted finish with its ink line and the models it was made for. Set before a fighter is made
export const STYLE = { ow: true };
// the looks whose chunkier model is in the game so far; the others still wear the model they had
export const OW_LOOKS = ['bull', 'scorpion', 'mantis', 'beetle', 'warlord', 'moth'];
export const modelOf = (look) => look + (STYLE.ow && OW_LOOKS.includes(look) ? '_ow' : '');
const Z3 = [0, 0, 0];
export const SCULPT = {}; // look -> its meshes by limb, once fetched; until then (or if it never comes) the built fighter stands in
// the models are stored gzipped, which makes them well under half the size to fetch
const unzip = async (b) =>
  new Uint8Array(b, 0, 2)[0] === 31 ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b;
export async function fetchSculpt(look, url, Loader) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(r.status + ' ' + url);
  const g = await new Loader().parseAsync(await unzip(await r.arrayBuffer()), ''),
    o = {};
  g.scene.traverse((m) => {
    if (m.isMesh) {
      o[m.name] = m.geometry;
      if (m.userData.rig) o.rig = m.userData.rig;
    }
  });
  SCULPT[look] = o;
}
// Armour comes off in pieces. The model file lists where each piece's triangles are (rig.parts), so a fighter in half its armour is the same points with a
// shorter list of triangles: nothing is loaded or copied. 'bare:arms' is what shows only when that piece is off (bare hands under the gauntlets).
export const ARMOUR = ['head', 'shoulders', 'arms', 'legs'];
const dressed = (geo, rig, on) => {
  const P = rig.parts;
  if (!P) return geo;
  const key = ARMOUR.filter((n) => on.has(n)).join(),
    C = (geo.userData.cuts ||= {});
  if (C[key]) return C[key];
  const I = geo.index.array,
    L = Object.entries(P)
      .filter(([n]) => n === 'body' || (n.startsWith('bare:') ? !on.has(n.slice(5)) : on.has(n)))
      .map(([, [a, n]]) => I.subarray(a, a + n)),
    out = new I.constructor(L.reduce((n, l) => n + l.length, 0));
  let at = 0;
  for (const l of L) {
    out.set(l, at);
    at += l.length;
  }
  const g = new THREE.BufferGeometry();
  for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
  g.setIndex(new THREE.BufferAttribute(out, 1));
  g.boundingSphere = geo.boundingSphere;
  g.boundingBox = geo.boundingBox;
  g.userData.kept = true;
  return (C[key] = g);
};
const OV = `#include <common>
#include <skinning_pars_vertex>
uniform float w;
#ifdef TINT
attribute vec4 color; varying vec4 vC;
#endif
void main(){ vec3 P=position,N=normal;
#ifdef TINT
 vC=color;
#endif
#ifdef USE_SKINNING
 mat4 sm=skinWeight.x*getBoneMatrix(skinIndex.x)+skinWeight.y*getBoneMatrix(skinIndex.y)+skinWeight.z*getBoneMatrix(skinIndex.z)+skinWeight.w*getBoneMatrix(skinIndex.w); sm=bindMatrixInverse*sm*bindMatrix; P=(sm*vec4(P,1.)).xyz; N=mat3(sm)*N;
#endif
 vec4 p=modelViewMatrix*vec4(P,1.); vec3 n=normalize(normalMatrix*N); p.xyz+=n*w*clamp(-p.z/34.,.5,1.6); gl_Position=projectionMatrix*p; }`;
export class Kit {
  constructor(colors, metal, skin = 0) {
    this.skin = { value: skin };
    this.eye = { value: new V3(0, -40, 8) };
    this.flash = { value: 0 };
    this.ghost = { value: 0 };
    this.tone = { value: new THREE.Vector4(1, 1, 1, 0) }; // the colour of what they are right now, and how strongly
    this.rim = { value: C(colors[2]).multiplyScalar(0.55) };
    const m = (c, o = {}) =>
      new THREE.ShaderMaterial({
        uniforms: {
          base: { value: C(c) },
          rim: this.rim,
          metal: { value: o.metal || 0 },
          glow: { value: o.glow || 0 },
          flash: this.flash,
          eye: this.eye,
          ghost: this.ghost,
          tone: this.tone,
          skin: this.skin,
        },
        vertexShader: VS,
        fragmentShader: (STYLE.ow ? '#define OW\n' : '') + FS,
        side: o.two ? THREE.DoubleSide : THREE.FrontSide,
      });
    this.make = m;
    const dk = C(colors[1]),
      lum = dk.r * 0.3 + dk.g * 0.6 + dk.b * 0.1;
    if (lum < 0.02) dk.lerp(C('#5a6490'), 0.16);
    this.main = m(colors[0]);
    this.dark = m(dk);
    this.acc = m(colors[2]);
    this.steel = m(metal || '#b8bfca', { metal: 1 });
    this.glow = m(colors[2], { glow: 2.6 });
    this.main2 = m(colors[0], { two: 1 });
    this.dark2 = m(dk, { two: 1 });
    this.acc2 = m(colors[2], { two: 1 });
    this.ink = new THREE.ShaderMaterial({
      uniforms: { w: { value: 0.1 }, tone: this.tone },
      vertexShader: OV,
      fragmentShader: 'uniform vec4 tone; void main(){ gl_FragColor=vec4(mix(vec3(.010,.008,.022),tone.rgb*1.5,tone.a),1.); }',
      side: THREE.BackSide,
    });
    this.C = colors;
  }
  // the line round a sculpted fighter: thin, and a dark shade of whatever it goes round
  get line() {
    return (this.line_ ||= new THREE.ShaderMaterial({
      defines: { TINT: 1 },
      uniforms: {
        w: { value: 0.052 },
        tone: this.tone,
        cM: this.main.uniforms.base,
        cA: this.acc.uniforms.base,
        cS: this.steel.uniforms.base,
      },
      vertexShader: OV,
      fragmentShader:
        'varying vec4 vC; uniform vec4 tone; uniform vec3 cM,cA,cS; void main(){ vec3 c=(cM*vC.x+cA*(vC.y+vC.w)+cS*vC.z)*.10+vec3(.010,.008,.016); gl_FragColor=vec4(mix(c,tone.rgb*1.5,tone.a),1.); }',
      side: THREE.BackSide,
    }));
  }
  get clay() {
    return (this.clay_ ||= new THREE.ShaderMaterial({
      uniforms: {
        cM: this.main.uniforms.base,
        cD: this.dark.uniforms.base,
        cA: this.acc.uniforms.base,
        cS: this.steel.uniforms.base,
        rim: this.rim,
        eye: this.eye,
        flash: this.flash,
        ghost: this.ghost,
        tone: this.tone,
        skin: this.skin,
      },
      vertexShader: VM,
      fragmentShader: (STYLE.ow ? '#define OW\n' : '') + FM,
    }));
  }
}
// ---- shapes ----
// The same shape is asked for many times over (scales, teeth, tail joints), so each is made once.
const MADE = new Map(),
  once =
    (f) =>
    (...a) => {
      const k = f.name + JSON.stringify(a);
      let g = MADE.get(k);
      if (!g) {
        if (MADE.size > 900) MADE.clear();
        MADE.set(k, (g = f(...a)));
      }
      return g;
    };
const note = (g, f) => {
  const n = g.attributes.position.count,
    d = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) d.set(f(i), i * 3);
  g.setAttribute('det', new THREE.BufferAttribute(d, 3));
  return g;
};
// round off a profile: a curve through its points, eased into tight corners so lips and rims survive
const flow = (pts) => {
  const P = pts.map((p) => new THREE.Vector2(Math.max(p[0], 0.0001), p[1])),
    o = [],
    n = P.length;
  for (let i = 0; i < n - 1; i++) {
    const a = P[Math.max(0, i - 1)],
      b = P[i],
      c = P[i + 1],
      d = P[Math.min(n - 1, i + 2)],
      l = b.distanceTo(c),
      m = l > 0.9 ? 5 : l > 0.4 ? 4 : l > 0.15 ? 3 : 1,
      t = (p, q, r) => {
        const w = Math.min(1, l / Math.max(0.001, p.distanceTo(q)), l / Math.max(0.001, q.distanceTo(r)));
        return new THREE.Vector2().subVectors(r, p).multiplyScalar(0.42 * w);
      },
      u = t(a, b, c),
      v = t(b, c, d);
    if (!i) u.set(l * 0.9, 0);
    if (i === n - 2 && c.x < 0.01) v.set(-l * 0.9, 0);
    for (let j = 0; j < m; j++) {
      const q = j / m,
        q2 = q * q,
        q3 = q2 * q;
      o.push(
        new THREE.Vector2(
          Math.max(0.0001, (2 * q3 - 3 * q2 + 1) * b.x + (q3 - 2 * q2 + q) * u.x + (3 * q2 - 2 * q3) * c.x + (q3 - q2) * v.x),
          (2 * q3 - 3 * q2 + 1) * b.y + (q3 - 2 * q2 + q) * u.y + (3 * q2 - 2 * q3) * c.y + (q3 - q2) * v.y,
        ),
      );
    }
  }
  o.push(P[n - 1]);
  return o;
};
const sides = (r) => Math.round(Math.min(38, 13 + r * 13));
export const lathe = once(function lathe(pts, n = 20) {
  if (pts.at(-1)[1] < pts[0][1]) pts = [...pts].reverse();
  const g = new THREE.LatheGeometry(flow(pts), sides(Math.max(...pts.map((p) => p[0]))));
  g.rotateX(Math.PI / 2);
  const R = Math.max(...pts.map((p) => p[0]));
  return note(g, () => [3, R, 0]);
}); // [radius, height], along +z
export const limb = (r0, r1, l, bulge = 0) =>
  lathe(
    [
      [0, -r0 * 0.7],
      [r0 * 0.75, -r0 * 0.5],
      [r0, 0],
      [Math.max(r0, r1) * 0.5 + (r0 + r1) * 0.27 + bulge, l * 0.36],
      [(r0 + r1 * 2) / 3, l * 0.7],
      [r1, l * 0.92],
      [r1 * 0.7, l + r1 * 0.4],
      [0, l + r1 * 0.55],
    ],
    14,
  );
export const ball = once(function ball(r, n = 18) {
  n = sides(r) - 4;
  const g = new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7));
  g.rotateX(Math.PI / 2);
  return note(g, () => [3, r, 0]);
});
export const cone = once(function cone(r, l, n = 12) {
  const m = 4,
    k = 9,
    g = new THREE.ConeGeometry(r, l, k, m);
  g.rotateX(Math.PI / 2);
  g.translate(0, 0, l / 2);
  const p = g.attributes.position;
  return note(g, (i) => [1, Math.max(0, p.getZ(i) / l), 0]);
});
// a flat piece with its corners eased and its bevel shaded round
export const plate = once(function plate(pts, d, bev = 0.1) {
  const n = pts.length,
    s = new THREE.Shape(),
    ease = n > 24 ? 0 : 0.22;
  pts.forEach((p, i) => {
    const a = pts[(i + n - 1) % n],
      b = pts[(i + 1) % n],
      la = Math.hypot(a[0] - p[0], a[1] - p[1]),
      lb = Math.hypot(b[0] - p[0], b[1] - p[1]),
      t = Math.min(0.24, la * ease, lb * ease),
      q = (z, l) => [p[0] + ((z[0] - p[0]) * t) / (l || 1), p[1] + ((z[1] - p[1]) * t) / (l || 1)],
      u = q(a, la),
      v = q(b, lb);
    i ? s.lineTo(...u) : s.moveTo(...u);
    if (t > 0.01) s.quadraticCurveTo(...p, ...v);
  });
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: d,
    curveSegments: 3,
    bevelEnabled: true,
    bevelSize: bev,
    bevelThickness: bev,
    bevelSegments: bev < 0.07 ? 1 : 2,
  });
  g.translate(0, 0, -d / 2);
  const P = g.attributes.position,
    N = g.attributes.normal,
    m = new Map(),
    key = (i) => `${Math.round(P.getX(i) * 500)},${Math.round(P.getY(i) * 500)},${Math.round(P.getZ(i) * 500)}`,
    v = new V3(),
    w = new V3();
  for (let i = 0; i < P.count; i++) {
    const k = key(i);
    (m.get(k) || m.set(k, []).get(k)).push([N.getX(i), N.getY(i), N.getZ(i)]);
  }
  const out = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) {
    v.set(N.getX(i), N.getY(i), N.getZ(i));
    w.set(0, 0, 0);
    for (const q of m.get(key(i))) if (q[0] * v.x + q[1] * v.y + q[2] * v.z > 0.45) w.add(a3.fromArray(q));
    w.normalize().toArray(out, i * 3);
  }
  N.array.set(out);
  return note(g, () => [2, d / 2, bev]);
});
export const horn = once(function horn(pts, r, n = 20) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p))),
    J = r > 0.3 ? 14 : r > 0.15 ? 10 : 7,
    g = new THREE.TubeGeometry(c, n, r, J, false),
    P = g.attributes.position,
    q = new V3();
  for (let i = 0; i <= n; i++) {
    c.getPointAt(i / n, q);
    const k = Math.max(0.02, 1 - (i / n) ** 1.6);
    for (let j = 0; j <= J; j++) {
      const o = i * (J + 1) + j;
      P.setXYZ(o, q.x + (P.getX(o) - q.x) * k, q.y + (P.getY(o) - q.y) * k, q.z + (P.getZ(o) - q.z) * k);
    }
  }
  g.computeVertexNormals();
  const N = g.attributes.normal;
  for (let i = 0; i <= n; i++) {
    const a = i * (J + 1),
      b = a + J;
    q.set(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize();
    N.setXYZ(a, q.x, q.y, q.z);
    N.setXYZ(b, q.x, q.y, q.z);
  }
  return note(g, (i) => [1, Math.floor(i / (J + 1)) / n, 0]);
});
const ember = once(function ember() {
  const g = lathe(
      [
        [0, -0.24],
        [0.11, -0.17],
        [0.165, -0.02],
        [0.13, 0.16],
        [0.06, 0.38],
        [0, 0.62],
      ],
      14,
    ).clone(),
    P = g.attributes.position;
  for (let i = 0; i < P.count; i++) P.setX(i, P.getX(i) + 0.07 * Math.sin((P.getZ(i) + 0.24) * 7));
  g.computeVertexNormals();
  return g;
}); // a lick of flame
const put = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => {
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s);
  return o;
};

// ---- poses: lean, twist, chest x, chest z, right hand xyz, left hand xyz, head pitch ----
const P = (lean, twist, cx, cz, r, l, head = 0) => [lean, twist, cx, cz, ...r, ...l, head];
const POSE = {
  idle: P(0.1, 0.25, 0.1, 6.3, [2.6, -2.1, 5.4], [3.3, 1.8, 6.0], -0.08),
  walkF: P(0.34, 0.2, 0.7, 6.1, [2.9, -1.6, 6.2], [3.5, 1.3, 6.9], -0.1),
  walkB: P(-0.12, 0.3, -0.4, 6.4, [2.1, -1.4, 6.9], [2.6, 1.2, 7.5]),
  guard: P(-0.05, 0.1, -0.3, 5.9, [2.3, -0.7, 7.9], [2.5, 0.8, 7.0], 0.15),
  hurt: P(-0.62, -0.2, -1.2, 6.1, [1.2, -2.8, 7.4], [0.4, 2.9, 8.2], -0.55),
  stun: P(0.35, 0, 0.2, 5.2, [1.1, -1.9, 3.6], [1.2, 1.9, 3.5], 0.55),
  ko: P(-1.25, -0.4, -2.2, 3.9, [-2.6, -3, 5.6], [-3.4, 2.6, 5], -0.7),
  dashF: P(0.75, 0.1, 1.6, 5.3, [0.2, -2.3, 5.2], [0.4, 2.2, 5.6], -0.4),
  dashB: P(-0.45, 0.2, -1.6, 5.7, [1.9, -1.5, 6.4], [2.4, 1.4, 6.9], 0.2),
  win: P(-0.12, 0.2, 0, 6.8, [0.9, -1.9, 11.6], [1.1, 1.7, 5.2], -0.35),
  l1w: P(0.05, -0.35, 0, 6.3, [0.4, -1.9, 6.3], [3, 1.1, 7.3]),
  l1: P(0.32, 0.95, 1.1, 6.2, [6.9, -0.1, 7.1], [1.3, 1.6, 6.8]),
  l2w: P(0.15, 0.7, 0.5, 6.2, [2.6, -1.4, 6.8], [0.5, 1.9, 6.5]),
  l2: P(0.36, -0.75, 1.3, 6.2, [1.5, -1.8, 6.6], [7.1, 0.1, 7.5]),
  l3w: P(0.55, -0.7, 0.5, 5.2, [0.6, -2, 3], [2.6, 1.2, 6.6]),
  l3: P(-0.1, 0.95, 1.7, 7.2, [5.7, -0.2, 11.4], [0.6, 2, 5.4], -0.3),
  hw: P(-0.36, -1.15, -0.9, 6.7, [-2.9, -2.6, 9.9], [3.5, 0.8, 7.4]),
  h: P(0.72, 1.05, 2.4, 5.5, [7.2, 0.3, 4.9], [-0.6, 2.4, 6.6], -0.35),
  charge: P(1.12, 0, 2.2, 4.9, [-0.8, -2.6, 5.4], [-0.8, 2.6, 5.4], -0.5),
  spread: P(-0.15, 0, 0, 7, [0.6, -4.4, 9.2], [0.6, 4.4, 9.2], -0.2),
  sweep: P(0.35, 0.2, 1.1, 6.7, [5.2, -2.8, 7.8], [5.2, 2.8, 8.2]),
  grip: P(-0.04, -0.62, 0.3, 6.5, [0.4, -2.7, 4.6], [6.4, 0.9, 9.0], 0.06),
  raise: P(-0.4, 0, -0.4, 7.2, [1.2, -1.1, 12], [1.2, 1.1, 12], -0.35),
  slam: P(0.85, 0, 1.8, 4.7, [4.4, -0.8, 2.2], [4.4, 0.8, 2.2], 0.2),
  claw: P(0.42, 0, 1.2, 6.2, [5.6, -1.6, 7.9], [5.6, 1.6, 6.4], -0.2),
  crouch: P(0.62, 0.3, 0.6, 5.1, [2.2, -2, 4.4], [2.4, 1.9, 4.6], -0.35),
};
const SWING = [0.5, 1.3, -0.55, 1.9]; // how far what is in the right hand tips forward: at rest, striking, on guard, in the special
const REST = {
  wyrm: P(0.06, 0.16, 0.1, 7.3, [2.9, -2.9, 6.4], [3.5, 2.4, 7.2], -0.04),
  king: P(0.03, 0.06, 0.0, 7.75, [2.35, -0.45, 6.75], [2.55, 0.55, 6.95], -0.03),
  warlord: P(0.34, 0.2, -0.3, 6.7, [2.6, -3.8, 5.1], [2.4, 3.1, 3.7], -0.1),
  serpent: P(0.06, 0.1, 0.0, 8.0, [2.6, -2.1, 5.4], [3.3, 1.8, 6.0], -0.02),
  dragon: P(0.02, 0.14, 0.0, 7.9, [2.6, -2.9, 6.3], [3.8, 2.7, 7.9], 0.02),
  moth: P(0.02, 0.12, 0.0, 7.8, [2.4, -3.3, 7.6], [2.8, 3.0, 8.6], 0.02),
  scorpion: P(0.1, 0.14, 0.0, 5.45, [3.2, -3.0, 3.5], [3.9, 2.5, 3.9], -0.05),
  mantis: P(0.02, 0.18, 0.0, 7.3, [3.1, -3.1, 4.6], [2.4, 2.0, 8.2], 0.0),
  beetle: P(0.2, 0.2, -0.2, 6.6, [2.0, -4.3, 3.0], [3.1, 4.3, 3.3], -0.1),
  knight: P(0.05, 0.16, 0.0, 7.15, [1.5, -3.55, 4.9], [3.0, 3.0, 5.7], -0.04),
  raptor: P(0.1, 0.2, 0.0, 6.4, [0.8, -3.7, 5.6], [1.5, 3.6, 5.9], -0.06),
  bull: P(0.42, 0.22, -0.5, 6.9, [1.7, -4.0, 2.75], [2.9, 3.9, 2.95], -0.16),
}; // who stands their own way
const KEY = {
  l1: [
    ['l1w', 3],
    ['l1', 9],
    ['idle', 99],
  ],
  l2: [
    ['l2w', 3],
    ['l2', 9],
    ['idle', 99],
  ],
  l3: [
    ['l3w', 6],
    ['l3', 18],
    ['idle', 99],
  ],
  h: [
    ['hw', 16],
    ['h', 30],
    ['idle', 99],
  ],
};
const SPK = {
  vorhelm: [
    ['grip', 60],
    ['sweep', 74],
    ['idle', 99],
  ],
  cinderhorn: [
    ['crouch', 14],
    ['charge', 46],
    ['idle', 99],
  ],
  galewing: [
    ['spread', 14],
    ['sweep', 40],
    ['idle', 99],
  ],
  palisade: [
    ['raise', 22],
    ['slam', 44],
    ['idle', 99],
  ],
  tidecoil: [
    ['spread', 14],
    ['claw', 48],
    ['idle', 99],
  ],
  stingshade: [
    ['crouch', 22],
    ['idle', 99],
  ],
  duskmoth: [
    ['raise', 12],
    ['spread', 34],
    ['idle', 99],
  ],
  hollowking: [
    ['raise', 26],
    ['spread', 98],
    ['idle', 200],
  ],
  zephyrax: [
    ['spread', 22],
    ['claw', 38],
    ['spread', 60],
    ['idle', 99],
  ],
  longwei: [
    ['raise', 18],
    ['claw', 62],
    ['idle', 99],
  ],
  riverjaw: [
    ['raise', 22],
    ['slam', 48],
    ['idle', 99],
  ],
  emberskink: [
    ['crouch', 13],
    ['claw', 52],
    ['idle', 99],
  ],
  orchid: [
    ['crouch', 9],
    ['l1', 16],
    ['l2', 23],
    ['l3', 30],
    ['l1', 40],
    ['idle', 99],
  ],
  kabuto: [
    ['crouch', 15],
    ['charge', 34],
    ['l3', 56],
    ['idle', 99],
  ],
};

const q = new THREE.Quaternion(),
  m4 = new THREE.Matrix4(),
  a1 = new V3(),
  a2 = new V3(),
  dir = new V3(),
  el = new V3();
const BASE = { l1: 16, l2: 17, l3: 29, h: 43 }; // length in frames of the moves the poses were drawn for
// three.js forgets a shader when the last material using it goes, and the next fighter would have to build it again. Keep one of each kind.
const KEPT = new Map(),
  shed = (m, r) => {
    const k = [m.vertexShader, m.fragmentShader, m.side, m.transparent, m.blending].join('|');
    if (!KEPT.has(k) && r.properties.get(m).currentProgram) KEPT.set(k, m);
    if (KEPT.get(k) !== m) m.dispose();
  };
const e1 = new THREE.Euler(),
  a4 = new V3(),
  a5 = new V3(),
  q2 = new THREE.Quaternion(),
  a5q = new THREE.Quaternion(),
  clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
  soft = (v, m) => m * Math.tanh(v / m);
// Every part of the pose rides a spring of its own, so nothing starts, moves and stops together: the hips and chest go first, the shoulders turn after them, the hands
// are thrown out behind and swing a little past, and the head settles last. [how quick, against the pose's own pace; how damped: 1 stops dead, less swings past]
//             lean        twist       chest x     chest z      right hand x y z                       left hand x y z                        head
const SPRING = [
  [1.12, 0.74],
  [1.18, 0.72],
  [1.05, 0.86],
  [1.0, 0.74],
  [0.9, 0.8],
  [0.8, 0.74],
  [0.84, 0.72],
  [0.84, 0.8],
  [0.76, 0.74],
  [0.79, 0.72],
  [0.7, 0.62],
];
// A spring remembers, so one bad number would stay in it for good and take the whole fighter with it: it starts again from rest instead.
function spring(o, i, to, w, z, dt) {
  if (!Number.isFinite(to)) to = 0;
  if (!Number.isFinite(o.p[i] + o.v[i])) {
    o.p[i] = to;
    o.v[i] = 0;
  }
  const n = Math.max(1, Math.ceil(dt * 240)),
    h = dt / n;
  let x = o.p[i],
    v = o.v[i];
  for (let j = 0; j < n; j++) {
    v = (v + h * w * w * (to - x)) / (1 + 2 * z * w * h + h * h * w * w);
    x += h * v;
  }
  o.p[i] = x;
  o.v[i] = v;
}
// where a tail or a snake's body goes, from the waist out: control points in body space. t the clock, p the pose, h how hard it is lashing (0 to 1)
// the way out of the trunk: points on a smooth bend from the end of it, the way it is pointing now, to `to`, which it reaches heading `by`. side: how far it swings to
// the left first. A body that goes down and then sideways rolls its belly under on the way; one that goes straight down and forward would end up on its back
const lead = (A, to, by, side = 0, n = 3) => {
  const K = A.rig.chain,
    a = new V3(...K.at).applyMatrix4(A.low ? A.low.hm : A.chest.matrix),
    u = new V3(...K.dir).normalize().applyQuaternion(A.low ? A.low.hips.quaternion : A.chest.quaternion);
  a.addScaledVector(u, 0.8);
  const L = Math.hypot(to[0] - a.x, to[1] - a.y, to[2] - a.z);
  return Array.from({ length: n }, (_, i) => {
    const s = (i + 1) / (n + 1),
      c = [1 - 3 * s * s + 2 * s ** 3, s - 2 * s * s + s ** 3, 3 * s * s - 2 * s ** 3, s ** 3 - s * s];
    return [0, 1, 2].map(
      (k) =>
        a.getComponent(k) * c[0] + (u.getComponent(k) * Math.min(L, 3) + (k === 1 ? side : 0)) * c[1] + to[k] * c[2] + by[k] * L * c[3],
    );
  });
};
const SPINE = {
  // down off the waist into a coil and a half that floats clear of the top, so the blade under it is always seen; tail tip up at the back.
  // Lashing, the tail runs out straight behind; the body's own turn brings it round, the tip late on the way in and past on the way out
  coil: (t, p, h, f, A) => {
    const o = [[p[2] * 0.4 - 0.5, 0.1, 4.7]];
    for (let i = 0; i < 10; i++) {
      const u = i / 9,
        a = Math.PI + u * 7.1 - Math.sin(t * 1.1) * 0.1,
        r = (1.15 + 1.25 * Math.min(1, u * 2.8)) * (1 + h * u * 0.25);
      o.push([
        Math.cos(a) * r,
        Math.sin(a) * r,
        4.4 - Math.min(1, u * 2.2) * 0.4 + Math.max(0, u - 0.7) * 3.2 + Math.sin(t * 2.2 - i * 0.7) * 0.09 + h * u * 0.5,
      ]);
    }
    const late = 2.6 * h * Math.cos((A?.an?.u ?? 0.5) * Math.PI);
    o.push(
      [-3.3 - h * 3.0, -1.9 + h * 1.0 + late * 0.35 + Math.sin(t * 1.9) * 0.3, 5.9 + h * 0.1],
      [-4.3 - h * 6.2, -1.2 + h * 1.2 + late + Math.sin(t * 1.9 - 0.8) * 0.5, 7.9 + Math.sin(t * 2.6) * 0.2 - h * 1.6],
    );
    return o;
  },
  // Tidecoil: down and forward out of the trunk, then round and round, each turn wider and lower than the one above, and the tip of the tail free behind. A slow
  // swell runs round it, as breath does. Lashing, the loose end comes round
  pile: (t, p, h, f, A) => {
    // lashing (h), the pile comes undone from the tail end: all but the first loop under her opens out into one long sweep along the floor, and the turn of her body carries it round
    const late = 2.6 * h * Math.cos((A?.an?.u ?? 0.5) * Math.PI),
      ring = (i) => {
        const u = i / 18,
          k = h * clamp((u - 0.08) / 0.22, 0, 1),
          a0 = 0.45 + u * 15.05 - Math.sin(t * 1.0) * 0.05,
          a1 = 0.45 + 15.05 * 0.2 + (u - 0.2) * 1.9 - late * 0.45 * u,
          a = a0 + (a1 - a0) * k,
          r0 = (1.75 + 1.85 * u ** 0.9) * (1 + Math.sin(t * 1.9 - i * 0.6) * 0.012),
          r1 = 2.2 + 13 * Math.max(0, u - 0.2) ** 0.9,
          r = r0 + (r1 - r0) * k,
          z0 = 4.3 - 3.1 * u ** 0.92 + Math.sin(t * 1.9 - i * 0.6) * 0.05,
          z1 = 0.75 + 2.6 * Math.max(0, 0.42 - u) ** 1.3 + 1.6 * Math.max(0, u - 0.8) + Math.sin(u * 9 - t * 9) * 0.25 * u;
        return [Math.cos(a) * r - 0.4 + Math.max(0, p[2]) * 0.5 * Math.max(0, 1 - i / 5), Math.sin(a) * r, z0 + (z1 - z0) * k];
      },
      o = [];
    for (let i = 0; i < 19; i++) o.push(ring(i));
    o.unshift(...lead(A, o[0], [-0.43, 0.9, -0.1], 1.2, 2));
    const w = Math.sin(t * 1.7) * 0.3,
      e = o[o.length - 1],
      d = o[o.length - 2],
      mix = (x, y) => x + (y - x) * h;
    o.push(
      [mix(-4.9, e[0] + (e[0] - d[0]) * 0.8), mix(-1.6 + w, e[1] + (e[1] - d[1]) * 0.8), mix(1.5, e[2] + 0.5)],
      [mix(-6.0, e[0] + (e[0] - d[0]) * 1.6), mix(-2.9 + w * 1.6, e[1] + (e[1] - d[1]) * 1.6), mix(2.7, e[2] + 1.3)],
    );
    return o;
  },
  // a heavy tail behind, swaying, that comes round when it is swung
  tail: (t, p, h) =>
    [0, 1, 2, 3, 4].map((i) => {
      const u = (i + 1) / 5,
        w = Math.sin(t * 2.1 - i * 0.8) * u;
      return [-1.2 - 5.2 * u + h * u * u * 11, w * (0.9 + 1.2 * u) + h * Math.sin(u * 3) * 4, 3.5 - Math.sin(u * 2.5) * 1.1 + u * u * 2.6];
    }),
  // the same, but the end stands up like a flame
  brand: (t, p, h) =>
    [0, 1, 2, 3, 4].map((i) => {
      const u = (i + 1) / 5,
        w = Math.sin(t * 2.6 - i * 0.9) * u;
      return [
        -1.0 - 4.4 * u + u * u * 0.5 + h * u * u * 11,
        w * (0.8 + 0.8 * u) + h * Math.sin(u * 3) * 4,
        3.6 - Math.sin(u * 2.6) * 1.0 + u * u * 5.6,
      ];
    }),
  // over the shoulder and aimed; the last point goes where the sting goes
  sting: (t, p, h, f, A) => {
    const T = A.tt || [2.8, 11.6],
      b = A.rig.chain.back || 0,
      out = A.limp || 0,
      // knocked out, the tail lets go: it comes down behind and lies along the floor
      down = [
        [-4.6 - b, 0.3, 3.6],
        [-7.4 - b, 0.9, 1.7],
        [-10.0 - b, 1.5, 1.0],
        [-12.4 - b, 1.9, 0.8],
        [-14.4 - b, 2.1, 0.7],
      ],
      up = [
        ...(b ? [] : [[p[2] - 2.6, 0.1, 3.9]]),
        [-4.9 - b, 0.1 + Math.sin(t * 1.4) * 0.15, 6.0 + b * 0.2],
        [-5.2 - b * 0.9, Math.sin(t * 1.4) * 0.3, 9.0],
        [-3.4 - b * 0.5 + (T[0] - 2.8) * 0.18, Math.sin(t * 1.4) * 0.3, 11.9 + (T[1] - 11.6) * 0.25],
        [T[0] * 0.5 - 1.2, Math.sin(t * 1.4) * 0.15, 12.7 + (T[1] - 11.6) * 0.55],
        [T[0], 0, T[1]],
      ],
      n = up.length - 5; // the last five points are the tail proper
    return out < 0.001 ? up : up.map((v, i) => (i < n ? v : v.map((q, j) => q + (down[i - n][j] - q) * out)));
  },
  // Zephyrax: one long ribbon. Forward under its own chin, round at the front, back along the near side over the hind legs, round behind, and the tail out low.
  // A slow wave runs down all of it, and the first stretch goes where the chest goes
  sky: (t, p, h, f, A) => {
    const d = p[2] + 1.9,
      e = Math.min(0, p[3] + (A.rig.lift || 0) - 8.2),
      w = (i, k) => Math.sin(t * 1.5 - i * 0.7) * k,
      g = [2.2 + d * 0.7, 1.55, 4.75 + e * 0.5 + w(1, 0.1)];
    return [
      ...lead(A, g, [1, -0.25, 0], 5),
      g,
      [4.0 + d * 0.5, 0.6 + w(2, 0.15), 4.55 + e * 0.35 + w(2, 0.14)],
      [4.9 + d * 0.35 + w(3, 0.12), -0.8, 3.2 + e * 0.2 + w(3, 0.12)],
      [3.9 + d * 0.2 + w(4, 0.12), -1.95, 2.7 + w(4, 0.12)],
      [1.7 + d * 0.1, -2.2 + w(5, 0.15), 2.5 + w(5, 0.16)],
      [-0.8, -2.05 + w(6, 0.18), 3.15 + w(6, 0.18)],
      [-3.1, -1.7 + w(7, 0.2), 3.05 + w(7, 0.18)],
      [-4.7 + w(8, 0.15), -0.5, 4.2 + w(8, 0.2)],
      [-4.6 + w(9, 0.15), 1.0, 5.0 + w(9, 0.2)],
      [-2.9, 1.95 + w(10, 0.2), 5.0 + w(10, 0.22)],
      [-0.8, 2.0 + w(11, 0.2), 3.3 + w(11, 0.2)],
      [1.0 + w(12, 0.15), 1.7, 2.35 + w(12, 0.15)],
      [1.3 + w(13, 0.15), 0.75, 1.5 + w(13, 0.12)],
      [-0.5 - h, 0.1 + w(14, 0.3) + h * 2, 1.05 + w(14, 0.12)],
      [-3.0 - h * 2, 0.2 + w(15, 0.55) + h * 4, 1.3 + w(15, 0.25)],
      [-5.0 - h * 3, 0.1 + w(16, 0.8) + h * 6, 2.5 + w(16, 0.4)],
    ];
  },
  // Longwei: down out of the coat and back, one wide loop behind and one in front, and the tail trailing out low under both. A slow wave runs down all of it.
  // Lashing, the loose end is flung from side to side
  lung: (t, p, h, f, A) => {
    const e = Math.min(0, p[3] + (A.rig.lift || 0) - 6.5),
      d = p[2],
      w = (i, k) => Math.sin(t * 1.4 - i * 0.7) * k,
      late = 3.4 * h * Math.cos((A.an?.u ?? 0.5) * Math.PI),
      g = [-2.9 + d * 0.25, -1.75, 2.75 + e * 0.15 + w(1, 0.1)];
    return [
      ...lead(A, g, [-1, 0.1, 0.05], -1.5, 2),
      g,
      [-4.7 + d * 0.1 + w(2, 0.12), -0.8, 3.35 + w(2, 0.15)],
      [-4.8 + w(3, 0.15), 0.8, 4.2 + w(3, 0.18)],
      [-3.1, 1.9 + w(4, 0.15), 4.3 + e * 0.2 + w(4, 0.18)],
      [-0.4, 2.2 + w(5, 0.18), 3.7 + e * 0.2 + w(5, 0.16)],
      [2.3, 1.9 + w(6, 0.18), 3.35 + w(6, 0.18)],
      [4.2 + w(7, 0.15), 0.8, 3.45 + w(7, 0.2)],
      [4.3 + w(8, 0.15), -0.9, 3.0 + w(8, 0.18)],
      [2.8, -1.8 + w(9, 0.15), 2.1 + w(9, 0.15)],
      [0.7, -1.4 + w(10, 0.2) + late * 0.2, 1.4 + w(10, 0.12)],
      [-1.4, -0.6 + w(11, 0.3) + late * 0.5, 1.15 + w(11, 0.12) + h * 0.3],
      [-3.3, 0.0 + w(12, 0.45) + late * 0.85, 1.35 + w(12, 0.2) + h * 0.9],
      [-5.0, 0.2 + w(13, 0.65) + late * 1.25, 2.2 + w(13, 0.3) + h * 1.8],
    ];
  },
};
const RIG = { bull: { u: 2.35, f: 2.4, sy: 2.75, sz: 1.0, hx: 0.95, hz: 2.15, r0: 0.95, r1: 0.8, r2: 1.1, tor: { w: 2.4, d: 1.8, h: 3 } } };
export class Avatar {
  constructor(look, colors, metal, size = 1) {
    this.look = look;
    this.k = new Kit(colors, metal, SKIN[look]);
    this.root = new THREE.Group();
    this.body = new THREE.Group();
    this.root.add(this.body);
    this.size = size;
    this.rest = REST[look] || POSE.idle;
    this.pose = [...this.rest];
    this.vel = this.pose.map(() => 0);
    this.sway = { p: [0, 0, 0], v: [0, 0, 0] };
    this.t = Math.random() * 9;
    this.chest = new THREE.Group();
    this.head = new THREE.Group();
    this.body.add(this.chest);
    this.chest.add(this.head);
    this.arms = [];
    this.parts = [];
    this.fl = 0;
    this.build();
    this.whirl(colors);
    this.root.traverse((o) => {
      o.frustumCulled = false;
      o.layers.set(0);
    });
  }
  add(p, g, m, ...x) {
    const o = put(new THREE.Mesh(g, m), ...x),
      e = new THREE.Mesh(g, this.k.ink);
    o.add(e);
    p.add(o);
    return o;
  }
  arm(side, o = {}) {
    const { u = 2.5, f = 2.5, r0 = 0.72, r1 = 0.55, r2 = 0.82, up = 'dark', fore = 'main' } = o,
      A = {
        side,
        u,
        f,
        up: new THREE.Group(),
        fo: new THREE.Group(),
        hand: new THREE.Group(),
        sh: new V3(o.sx || 0, side * (o.sy || 2), o.sz ?? 1.3),
        lag: o.lag || 0,
        off: o.off || [0, 0, 0],
        r0,
        r1,
        r2,
      };
    this.body.add(A.up, A.fo, A.hand);
    this.add(A.up, limb(r0, r1, u, 0.06), this.k[up]);
    this.add(A.fo, limb(r1, r2, f * 0.92, 0.12), this.k[fore]);
    this.add(A.fo, ball(r1 * 1.12), this.k.steel);
    this.add(A.up, ball(r0 * 1.16), this.k[up], 0, 0, 0.05, 0, 0, 0, [1, 1, 1.25]);
    this.add(
      A.fo,
      lathe(
        [
          [r1 * 0.9, -0.16],
          [r1 * 1.22, -0.08],
          [r1 * 1.24, 0.14],
          [r1 * 1.02, 0.3],
        ],
        18,
      ),
      this.k.acc,
      0,
      0,
      0.12,
    );
    this.add(
      A.fo,
      lathe(
        [
          [r2 * 0.8, -0.2],
          [r2 * 1.08, -0.12],
          [r2 * 1.1, 0.1],
          [r2 * 0.84, 0.2],
        ],
        18,
      ),
      this.k.steel,
      0,
      0,
      f * 0.86,
    );
    this.arms.push(A);
    return A;
  }
  fist(A, s = 1, spikes = 0) {
    const k = this.k;
    this.add(A.hand, ball(0.78 * s), k.dark, 0.25 * s, 0, 0, 0, 0, 0, [1.05, 1, 0.95]);
    for (let i = 0; i < 4; i++)
      this.add(A.hand, limb(0.23 * s, 0.2 * s, 0.42 * s), k.steel, 0.62 * s, (i - 1.5) * 0.37 * s, 0.22 * s, 0, Math.PI / 2 + 0.5, 0);
    this.add(A.hand, limb(0.24 * s, 0.2 * s, 0.5 * s), k.steel, 0.3 * s, -A.side * 0.72 * s, 0.1 * s, 0, 1.2, 0);
    this.add(
      A.hand,
      lathe(
        [
          [0.62 * s, -0.35 * s],
          [0.95 * s, -0.28 * s],
          [1.0 * s, 0.1 * s],
          [0.8 * s, 0.28 * s],
        ],
        16,
      ),
      k.acc,
      -0.55 * s,
      0,
      0,
      0,
      Math.PI / 2,
      0,
    );
    for (let i = 0; i < spikes; i++)
      this.add(A.hand, cone(0.2 * s, 0.75 * s, 6), k.steel, 0.75 * s, (i - (spikes - 1) / 2) * 0.5 * s, 0.35 * s, 0, 1.1, 0);
  }
  claws(A, s = 1, n = 3, l = 1.8) {
    const k = this.k;
    this.add(A.hand, ball(0.58 * s), k.dark, 0.1, 0, 0);
    for (let i = 0; i < n; i++) {
      const y = (i - (n - 1) / 2) * 0.42 * s;
      this.add(
        A.hand,
        horn(
          [
            [0, 0, 0],
            [l * 0.5 * s, y * 0.35, 0.32 * s],
            [l * s, y * 0.5, -0.12 * s],
          ],
          0.19 * s,
        ),
        k.steel,
        0.3 * s,
        y,
        0.05,
      );
    }
    this.add(
      A.hand,
      horn(
        [
          [0, 0, 0],
          [0.5 * s, -A.side * 0.35 * s, -0.1],
          [1 * s, -A.side * 0.25 * s, -0.35],
        ],
        0.17 * s,
      ),
      k.steel,
      0.1,
      -A.side * 0.4 * s,
      -0.15,
    );
  }
  torso(w, d, h, o = {}) {
    // V-shaped chest, belly plates, collar
    this.tor = { w, d, h };
    const k = this.k,
      c = this.chest;
    this.add(
      c,
      lathe(
        [
          [0, -h * 0.62],
          [w * 0.46, -h * 0.6],
          [w * 0.55, -h * 0.35],
          [w * 0.86, h * 0.05],
          [w, h * 0.32],
          [w * 0.82, h * 0.55],
          [w * 0.36, h * 0.68],
          [0, h * 0.7],
        ],
        24,
      ),
      k.dark,
      0,
      0,
      0,
      0,
      0,
      0,
      [d / w, 1, 1],
    );
    for (const s of [-1, 1])
      this.add(
        c,
        plate(
          [
            [0, -0.75],
            [0.95, -0.55],
            [1.35, 0.1],
            [1.15, 0.72],
            [0.1, 0.85],
          ].map((p) => [p[0] * w * 0.6, p[1] * h * 0.52]),
          0.28,
          0.14,
        ),
        k[o.plate || 'main'],
        d * 0.8,
        s * 0.1,
        h * 0.22,
        Math.PI / 2,
        Math.PI / 2 + s * 0.26,
        0,
        [s, 1, 1],
      );
    this.add(
      c,
      lathe(
        [
          [w * 0.62, -0.3],
          [w * 0.44, 0.1],
          [w * 0.34, 0.45],
          [w * 0.3, 0.95],
        ],
        20,
      ),
      k.dark,
      d * 0.12,
      0,
      h * 0.56,
      0,
      0.22,
      0,
      [(d / w) * 1.1, 1, 1],
    ); // neck and the slope of the shoulders
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++)
        this.add(
          c,
          ball(w * (0.2 - i * 0.02), 12),
          k.dark,
          d * (0.62 - i * 0.1),
          s * w * (0.44 - i * 0.03),
          -h * (0.1 + i * 0.15),
          0,
          0,
          s * 0.3,
          [0.75, 1, 0.62],
        ); // ribs
    for (let i = 0; i < 3; i++)
      this.add(
        c,
        lathe(
          [
            [0.1, -0.16],
            [w * (0.5 - i * 0.05), -0.12],
            [w * (0.54 - i * 0.05), 0.06],
            [w * (0.44 - i * 0.05), 0.2],
          ],
          20,
        ),
        k[i % 2 ? 'main' : 'steel'],
        0.1,
        0,
        -h * 0.58 - i * 0.42,
        0,
        0.08,
        0,
        [(d / w) * 1.05, 1, 1],
      );
    this.gem = this.add(c, new THREE.OctahedronGeometry(0.42), k.glow, d * 1.03, 0, h * 0.24, 0, 0, 0, [0.6, 1, 1.25]);
  }
  shoulder(side, y, z, kind, s = 1) {
    const k = this.k,
      g = put(new THREE.Group(), 0, side * y, z);
    this.chest.add(g);
    if (kind === 'dome') {
      for (let i = 0; i < 3; i++)
        this.add(
          g,
          lathe(
            [
              [0, 1.05],
              [0.6, 0.95],
              [1.05, 0.5],
              [1.22, 0],
              [1.1, -0.12],
            ],
            20,
          ),
          k[['main', 'acc', 'dark'][i]],
          0,
          side * i * 0.3,
          -i * 0.42 + 0.1,
          -side * (0.45 + i * 0.22),
          0,
          0,
          s * (1.05 - i * 0.1),
        );
    }
    if (kind === 'spike') {
      this.add(g, ball(1.15 * s), k.main, 0, 0, 0.1, 0, 0, 0, [1.05, 1, 0.85]);
      for (const a of [-0.5, 0.3, 1.1])
        this.add(g, cone(0.3 * s, 1.3 * s, 8), k.steel, 0, side * Math.sin(a) * 0.8 * s, Math.cos(a) * 0.8 * s, -side * a, 0, 0);
    }
    if (kind === 'fin')
      for (let i = 0; i < 3; i++)
        this.add(
          g,
          plate(
            [
              [-0.5, -0.2],
              [0.9, -0.35],
              [1.0, 0.15],
              [-1.3 - i * 0.35, 1.25 - i * 0.3],
            ],
            0.16,
            0.08,
          ),
          k[i % 2 ? 'acc' : 'main'],
          0,
          side * (0.1 + i * 0.34),
          0.35 - i * 0.36,
          Math.PI / 2,
          0,
          0,
          s * 1.05,
        );
    return g;
  }
  eyes(x, y, z, w = 0.5, h = 0.16, tilt = 0.3) {
    for (const s of [-1, 1])
      this.add(
        this.head,
        plate(
          [
            [-w / 2, -h],
            [w / 2, -h * 0.4],
            [w / 2, h * 0.6],
            [-w / 2, h],
          ],
          0.08,
          0.03,
        ),
        this.k.glow,
        x,
        s * y,
        z,
        Math.PI / 2,
        0,
        Math.PI / 2 - s * 0.45,
        [s, 1, 1],
      ).rotation.set(Math.PI / 2 + 0, s * tilt * 0 + Math.PI / 2 - s * 0.5, 0);
  }
  // a sculpted fighter hangs on the same joints as a built one, so every move still fits
  clay(o) {
    const { u, f, sy, sz, hx, hz, fist = 1, r0, r1, r2, tor } = o.rig,
      G = o.geo,
      m = this.k.clay;
    this.tor = tor;
    put(this.head, hx, 0, hz);
    this.add(this.chest, G.chest, m);
    this.add(this.head, G.head, m);
    for (const s of [-1, 1]) {
      const A = {
        side: s,
        u,
        f,
        up: new THREE.Group(),
        fo: new THREE.Group(),
        hand: new THREE.Group(),
        sh: new V3(0, s * sy, sz),
        lag: 0,
        off: [0, 0, 0],
        r0,
        r1,
        r2,
      };
      this.body.add(A.up, A.fo, A.hand);
      for (const [p, g] of [
        [A.up, G.upper],
        [A.fo, G.fore],
        [A.hand, G.hand],
      ])
        this.add(p, g, m, 0, 0, 0, 0, 0, 0, p === A.hand ? [fist, fist * s, fist] : [1, s, 1]);
      this.arms.push(A);
    }
  }
  // One continuous skin (tools/blender), bound to the very joints the poses already drive, with helpers that take half the turn at the neck and shoulders so
  // nothing pinches there. Then whatever else the rig lists: a spine of joints for a tail or a snake's body, wings, and things that dangle.
  flesh(geo, rig) {
    this.rig = rig;
    this.tor = rig.tor;
    if (rig.stance) {
      const [lean, twist, cx, cz, r, l, head] = rig.stance;
      this.rest = P(lean, twist, cx, cz, r, l, head);
      this.pose = [...this.rest];
    }
    const [hx, hz] = rig.head;
    put(this.head, hx, 0, hz);
    const J = () => {
        const o = new THREE.Group();
        this.body.add(o);
        return o;
      },
      B = [],
      I = [],
      bone = (o, m) => {
        B.push(o);
        I.push(m.clone().invert());
      },
      T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z),
      one = new THREE.Matrix4();
    bone(this.chest, one);
    this.neck = J();
    bone(this.neck, T(hx, 0, hz));
    bone(this.head, T(hx, 0, hz));
    for (const R of [rig, rig.arms2])
      if (R && !R.armless)
        for (const s of [-1, 1]) {
          const A = {
            side: s,
            u: R.u,
            f: R.f,
            up: new THREE.Group(),
            fo: new THREE.Group(),
            hand: new THREE.Group(),
            sh: new V3(R.sh[0], s * R.sh[1], R.sh[2]),
            lag: R.lag || 0,
            off: R.off ? [R.off[0], s * R.off[1], R.off[2]] : [0, 0, 0],
            r0: R.r0,
            r1: R.r1,
            r2: R.r2,
            half: J(),
          };
          this.body.add(A.up, A.fo, A.hand);
          this.arms.push(A);
          this.solve(A, A.sh.clone(), new V3(R.rest[0], s * R.rest[1], R.rest[2]));
          for (const g of [A.up, A.fo, A.hand]) g.updateMatrix();
          A.q0 = A.up.quaternion.clone().invert();
          bone(A.half, T(A.sh.x, A.sh.y, A.sh.z));
          for (const g of [A.up, A.fo, A.hand]) bone(g, g.matrix);
        }
    if (rig.spine) this.low = lower(rig, J, bone);
    this.own = OWN[this.look] || {};
    if (this.low && this.own.fall) this.low.tuck = this.own.fall.tuck || 0; // lying knocked out, the feet may draw in toward the hips
    if (this.low && this.own.fall) this.low.over = this.own.fall.over ?? 0.34; // thrown onto its back, the legs stay as they were under it
    // a long neck: joints from its root up to the head
    if (rig.neck)
      this.nk = rig.neck.map((p) => {
        const o = J();
        bone(o, T(...p));
        o.at = new V3(...p);
        return o;
      });
    if (rig.chain) {
      this.chain = rig.chain.m.map((m) => {
        const o = J();
        bone(o, new THREE.Matrix4().fromArray(m));
        return o;
      });
      this.wp = { c: new THREE.CatmullRomCurve3([], false, 'centripetal'), n: new V3(), b: new V3(), t: new V3(), m: new THREE.Matrix4() };
    }
    // no arms: what a run would bolt to them goes round the tail instead. armless: the joints of the tail that stand in for [upper arm, forearm], right then left, and how thick it is there
    if (rig.armless)
      this.wear = [-1, 1].map((s, i) => {
        const [a, b, r0, r2] = rig.armless[i],
          g = (n) => {
            const o = new THREE.Group();
            this.chain[n].add(o);
            return o;
          };
        return {
          side: s,
          u: 1.5,
          f: 1.5,
          up: g(a),
          fo: g(b),
          hand: g(b),
          sh: new V3(rig.sh[0], s * rig.sh[1], rig.sh[2]),
          lag: 0,
          r0,
          r1: r2,
          r2,
        };
      });
    if (rig.wing)
      this.fan = [-1, 1].map((s) => {
        const [h, e] = [rig.wing.hinge, rig.wing.tip].map((p) => new V3(p[0], s * p[1], p[2])),
          a = new THREE.Group(),
          b = new THREE.Group();
        a.position.copy(h);
        b.position.copy(e).sub(h);
        a.add(b);
        this.chest.add(a);
        bone(a, T(...h));
        bone(b, T(...e));
        return { s, a, b };
      });
    if (rig.sword) {
      const g = new THREE.Group(),
        i = 6,
        w = (this.sword = new THREE.Group()),
        at = new V3(...rig.sword);
      g.position.copy(at).applyMatrix4(I[i]);
      B[i].add(g);
      g.add(w);
      bone(w, new THREE.Matrix4().copy(I[i]).invert().setPosition(at));
    } // in the right hand; it turns about its grip
    // hung on the chest, the head, a hand or on one another: x, y and z say how far each may swing
    this.hung = (rig.hang || []).map((h) => {
      const o = new THREE.Group(),
        on = B[h.on],
        m = new THREE.Matrix4().makeTranslation(...h.at);
      new V3(...h.at).applyMatrix4(I[h.on]).toArray((h.p = []));
      o.position.fromArray(h.p);
      o.q0 = new THREE.Quaternion().setFromRotationMatrix(I[h.on]);
      o.quaternion.copy(o.q0);
      on.add(o);
      bone(o, m);
      return { ...h, o };
    });
    this.geo = geo;
    geo = dressed(geo, rig, (this.worn = new Set(rig.start || ARMOUR)));
    const m = (this.sk = new THREE.SkinnedMesh(geo, this.k.clay)),
      e = new THREE.SkinnedMesh(geo, this.k.line);
    this.ek = e;
    e.visible = !STYLE.ow;
    this.body.add(m, e);
    const S = new THREE.Skeleton(B, I);
    for (const q of [m, e]) q.bind(S, one);
    if (rig.motes) {
      this.motes = [];
      for (let i = 0; i < 9; i++)
        this.motes.push(rig.motes === 'fire' ? this.add(this.body, ember(), this.k.glow) : this.add(this.body, ball(0.2, 10), this.k.glow));
      this.rise = rig.motes === 'fire';
    }
    if (rig.pearl) this.pearl = this.add(this.body, ball(0.62, 18), this.k.glow, 2.6, 0, 9.5);
  }
  // which pieces of armour are on: any of ARMOUR. armour([]) is the fighter in plain clothes. Models without pieces take no notice
  armour(list = ARMOUR) {
    if (!this.sk || !this.rig?.parts) return this;
    this.worn = new Set(list);
    this.sk.geometry = this.ek.geometry = dressed(this.geo, this.rig, this.worn);
    return this;
  }
  // the parts of a skinned fighter that move by themselves. Runs after the arms are solved
  drift(t, dt, f, p) {
    const R = this.rig,
      c = this.chest,
      lh = this.lash || 0,
      act = f && f.st === 'sp',
      wild = this.an?.live || act;
    c.updateMatrix();
    this.neck.position.copy(this.head.position).applyMatrix4(c.matrix);
    this.neck.quaternion.identity().slerp(this.head.quaternion, 0.5).premultiply(c.quaternion);
    for (const A of this.arms) {
      A.half.position.copy(A.up.position);
      q.copy(A.up.quaternion).multiply(A.q0);
      A.half.quaternion.copy(c.quaternion).slerp(q, 0.5);
    }
    if (this.low) {
      const T = this.rest;
      this.rm ||= new THREE.Matrix4().compose(
        new V3(T[2], 0, T[3] + (R.lift || 0)),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, T[0], T[1], 'ZYX')),
        new V3(1, 1, 1),
      );
      stand(this.low, { chest: c, rest: this.rm, f, p, dt, t, ease: this.ease, air: this.hop > 0.25 || !!this.an?.x?.turn });
    }
    if (this.fan)
      for (const { s, a, b } of this.fan) {
        const W = R.wing,
          w = Math.sin(t * (W.rate || 3.2) * (act ? 3 : 1)),
          w2 = Math.sin(t * (W.rate || 3.2) * (act ? 3 : 1) - 0.9),
          g = (W.amp || 0.18) * (act ? 1.8 : 1);
        a.rotation.set(s * w * g * 0.35, 0, s * (w * g + (act ? W.open || 0 : 0)));
        b.rotation.set(s * w2 * g * 0.3, 0, s * w2 * g * 0.8);
      }
    for (const h of this.hung) {
      const w = Math.sin(t * (h.rate || 2.2) + (h.ph || 0)),
        drag = f ? Math.min(0.7, Math.abs(f.v || 0) * 1.1) : 0;
      if (h.jaw) {
        const bite = this.an?.x?.bite;
        h.j =
          (h.j || 0) +
          ((bite ? this.an.jaw : wild ? 1 : f?.st === 'hurt' ? 0.7 : 0.08 + 0.06 * w) - (h.j || 0)) *
            (1 - Math.exp(-dt * (bite ? 32 : 16)));
        e1.set(0, h.jaw * h.j, 0);
        if (h.ax) {
          q.setFromAxisAngle(a1.set(...h.ax), h.jaw * h.j);
          h.o.quaternion.copy(h.o.q0).multiply(q);
          continue;
        }
      } else if (h.grip) {
        // fingers: loose at ease, shut for a blow or a guard, thrown open when hurt
        const s = f?.st,
          to =
            s === 'hurt' || s === 'ko' || s === 'stun'
              ? -0.35
              : s === 'guard' || s === 'blocked' || wild || (s && f.M?.[s])
                ? 1
                : 0.12 + 0.12 * w;
        h.j = (h.j || 0) + (to - (h.j || 0)) * (1 - Math.exp(-dt * 17));
        q.setFromAxisAngle(a1.set(...h.ax), h.grip * h.j);
        h.o.quaternion.copy(h.o.q0).multiply(q);
        continue;
      } else {
        h.s ||= { p: [0, 0], v: [0, 0] };
        const g = h.drag || 0,
          V = this.vel,
          loose = STYLE.ow ? 1.7 : 1;
        spring(
          h.s,
          0,
          g * (drag + Math.max(0, p[0]) * 0.6 + (this.hop || 0) * 0.08 + soft(V[2] * 0.035 - V[0] * 0.05 + V[3] * 0.02, 0.5) * loose),
          STYLE.ow ? 9.5 - 4.5 * Math.min(1, g * 2.2) : 9.5, // the more a thing drags, the slower and looser it swings: hair lags, swings past and settles
          STYLE.ow ? 0.32 - 0.14 * Math.min(1, g * 2.2) : 0.32,
          dt,
        );
        spring(
          h.s,
          1,
          soft(V[1] * 0.05 * g * loose, 0.5),
          STYLE.ow ? 8.5 - 4 * Math.min(1, g * 2.2) : 8.5,
          STYLE.ow ? 0.32 - 0.14 * Math.min(1, g * 2.2) : 0.32,
          dt,
        );
        e1.set((h.x || 0) * w + h.s.p[1], (h.y || 0) * w + h.s.p[0], (h.z || 0) * Math.sin(t * (h.rate || 2.2) * 0.8 + (h.ph || 0) + 1));
        // lying knocked out, something that streams behind may be turned so it lies along the floor: own.fall.hang = { name: turn about y }
        const lie = this.own?.fall?.hang?.[h.name];
        if (lie && f?.st === 'ko') e1.y += lie * (this.flat || 0);
        // and in any state a hanging part may be held turned: own.hang = { guard: { hoodL: 0.25 } } opens a hood, lifts a crest, spreads a fan (a number turns it about z, [x, y, z] about all three)
        const set = this.own?.hang?.[f?.st]?.[h.name],
          want = set == null ? Z3 : typeof set === 'number' ? [0, 0, set] : set;
        h.held ||= [0, 0, 0];
        for (let i = 0; i < 3; i++) h.held[i] += (want[i] - h.held[i]) * (1 - Math.exp(-dt * 12));
        e1.x += h.held[0];
        e1.y += h.held[1];
        e1.z += h.held[2];
      }
      q.setFromEuler(e1);
      h.o.quaternion.copy(h.o.q0).multiply(q);
    }
    if (!this.chain) return;
    const W = this.wp,
      K = R.chain,
      hip = this.low ? this.low.hm : c.matrix,
      base = (v) => v.set(...K.at).applyMatrix4(hip),
      n = this.chain.length,
      P = W.c.points;
    W.l ||= K.len / (n - 1);
    // knocked out, whatever trails goes slack: the waves die down, a tail drops to the floor, the loops of a long body slump and spread
    const limp = (this.limp = (this.limp || 0) + ((f?.st === 'ko' ? 1 : 0) - (this.limp || 0)) * (1 - Math.exp(-dt * 4)));
    this.ct = (this.ct ?? t) + dt * (1 - limp);
    const pts = SPINE[K.kind](this.ct, p, lh, f, this);
    if (limp > 0.001 && K.kind !== 'sting')
      pts.forEach((v, i) => {
        const u = i / Math.max(1, pts.length - 1),
          w = limp * clamp(u * 4, 0, 1);
        if (K.kind === 'tail' || K.kind === 'brand') v[2] += (0.7 - v[2]) * limp * Math.min(1, u * 1.6);
        else {
          v[0] *= 1 + 0.12 * w;
          v[1] *= 1 + 0.12 * w;
          v[2] = Math.max(Math.min(v[2], 0.9), v[2] - 0.5 * w);
        }
      });
    while (P.length < pts.length + 2) P.push(new V3());
    P.length = pts.length + 2;
    base(P[0]);
    P[1]
      .set(...K.dir)
      .multiplyScalar(Math.min(0.8, K.len * 0.1))
      .applyQuaternion(this.low ? this.low.hips.quaternion : c.quaternion)
      .add(P[0]);
    // every stretch of it answers later than the one before, and hangs back from where the body is going
    pts.forEach((v, i) => {
      const u = i / Math.max(1, pts.length - 1),
        g = P[i + 2],
        o = K.drag ?? 1,
        sp = this.low?.speed || 0, // no speed yet before the first step is worked out
        far = clamp(sp * 0.05, 0, 1.8) * u * o,
        vx = sp > 0.01 ? this.low.v.x / sp : 0;
      a1.set(v[0] - vx * far, v[1], v[2]);
      if (!g.live || !Number.isFinite(g.x + g.y + g.z)) {
        g.copy(a1);
        g.live = true;
      } else g.lerp(a1, 1 - Math.exp(-dt * (K.kind === 'sting' ? 46 - 37 * limp : 30 - 20 * u)));
    });
    W.c.updateArcLengths();
    const len = W.c.getLength(),
      st = len / K.len;
    W.n.set(...K.up).applyQuaternion(this.low ? this.low.hips.quaternion : c.quaternion);
    this.chain.forEach((g, i) => {
      const u = i / (n - 1);
      W.c.getPointAt(u, g.position);
      W.c.getTangentAt(u, W.t);
      if (K.kind !== 'sting') W.n.z += 0.3 * Math.min(1, u * 8);
      else {
        const k = Math.min(1, u * 2.5);
        W.n.multiplyScalar(1 - k);
        W.n.x -= W.t.z * k;
        W.n.z += W.t.x * k;
      }
      /* the sting's tail unrolls as it goes, so its back is always up and the needle hangs true */ W.n
        .addScaledVector(W.t, -W.n.dot(W.t))
        .normalize();
      // the way its back faces catches up instead of jumping: a body that has to roll over does so
      const r = (g.r ||= W.n.clone());
      r.lerp(W.n, 1 - Math.exp(-dt * 16));
      r.addScaledVector(W.t, -r.dot(W.t));
      if (r.lengthSq() < 0.02) r.copy(W.n);
      r.normalize();
      W.b.crossVectors(W.t, r);
      W.m.makeBasis(r, W.b, W.t);
      g.quaternion.setFromRotationMatrix(W.m);
      g.scale.set(1, 1, st);
    });
  }
  build() {
    const k = this.k,
      H = this.head,
      L = this.look;
    if (SCULPT[L]?.rig) {
      this.flesh(SCULPT[L].skin, SCULPT[L].rig);
      return;
    }
    if (SCULPT[L]) {
      this.clay({ geo: SCULPT[L], rig: RIG[L] });
      return;
    }
    if (L === 'bull') {
      this.torso(2.35, 1.75, 3);
      put(H, 0.95, 0, 2.15);
      this.add(
        H,
        lathe(
          [
            [0, -0.9],
            [0.6, -0.85],
            [0.82, -0.3],
            [0.95, 0.45],
            [0.6, 1.0],
            [0, 1.1],
          ],
          16,
        ),
        k.main,
        0,
        0,
        0.1,
        0,
        0.25,
        0,
        [1.1, 0.92, 1],
      );
      this.add(
        H,
        lathe(
          [
            [0, 0],
            [0.62, 0.05],
            [0.66, 0.5],
            [0.5, 0.95],
            [0, 1],
          ],
          14,
        ),
        k.dark,
        0.5,
        0,
        -0.35,
        0,
        Math.PI / 2 + 0.35,
        0,
        [0.85, 1, 1],
      );
      this.add(H, new THREE.TorusGeometry(0.3, 0.08, 8, 18), k.steel, 1.42, 0, -0.95, 0.2, Math.PI / 2, 0);
      for (const s of [-1, 1]) {
        this.add(
          H,
          horn(
            [
              [0, 0, 0],
              [0.1, s * 1.3, 0.1],
              [0.5, s * 2.0, 0.9],
              [1.3, s * 1.9, 1.9],
            ],
            0.42,
          ),
          k.steel,
          -0.05,
          s * 0.6,
          0.72,
        );
        this.add(
          H,
          lathe(
            [
              [0.4, 0],
              [0.52, 0.1],
              [0.5, 0.35],
              [0.4, 0.45],
            ],
            14,
          ),
          k.acc,
          0,
          s * 0.85,
          0.74,
          -s * 1.5,
          0,
          0,
        );
        this.shoulder(s, 2.75, 1.35, 'dome', 1.28);
        const A = this.arm(s, { sy: 2.75, sz: 1.0, r0: 0.92, r1: 0.75, r2: 1.18, u: 2.35, f: 2.4 });
        this.fist(A, 1.5);
      }
      this.eyes(0.86, 0.42, 0.32, 0.55, 0.15);
      this.add(
        H,
        plate(
          [
            [-0.5, 0],
            [0.4, -0.1],
            [0.1, 1.2],
            [-1.3, 1.1],
          ],
          0.22,
          0.1,
        ),
        k.acc,
        -0.25,
        0,
        0.95,
        Math.PI / 2,
        0,
        0,
      );
      this.mantle(2.2, 6, 'dark2', 1.6);
    }
    if (L === 'raptor') {
      this.torso(1.6, 1.25, 2.7);
      put(H, 0.55, 0, 2.15);
      this.add(H, ball(0.78), k.main, 0, 0, 0.25, 0, 0, 0, [1.15, 0.9, 1]);
      this.add(
        H,
        horn(
          [
            [0, 0, 0],
            [0.75, 0, 0.08],
            [1.35, 0, -0.35],
            [1.45, 0, -0.8],
          ],
          0.42,
        ),
        k.acc,
        0.45,
        0,
        0.2,
      );
      this.add(
        H,
        plate(
          [
            [-0.1, -0.2],
            [0.85, 0.15],
            [0.4, 0.55],
            [-2.3, 1.7],
            [-1.0, 0.55],
            [-2.0, 0.75],
            [-0.7, 0.1],
          ],
          0.2,
          0.08,
        ),
        k.dark,
        -0.05,
        0,
        0.55,
        Math.PI / 2,
        0,
        0,
      );
      this.eyes(0.62, 0.46, 0.42, 0.5, 0.13);
      this.wings = [];
      for (const s of [-1, 1]) {
        this.shoulder(s, 1.75, 1.1, 'fin', 0.95);
        const A = this.arm(s, { sy: 1.8, sz: 0.95, r0: 0.52, r1: 0.42, r2: 0.6, u: 2.6, f: 2.6 });
        this.claws(A, 1, 3, 1.7);
        for (let i = 0; i < 4; i++)
          this.add(
            A.fo,
            plate(
              [
                [0, 0],
                [0.42, 0.3],
                [0.3, 1.9 - i * 0.25],
                [-0.05, 2.4 - i * 0.3],
              ],
              0.1,
              0.05,
            ),
            k[i % 2 ? 'acc' : 'main'],
            -0.35,
            0,
            0.5 + i * 0.55,
            0,
            -2.2,
            0,
          );
        const W = put(new THREE.Group(), -0.9, s * 0.8, 1.1);
        this.chest.add(W);
        for (let i = 0; i < 6; i++)
          this.add(
            W,
            plate(
              [
                [0, -0.16],
                [2.2, -0.42],
                [5.2 - i * 0.45, 0],
                [2.4, 0.34],
                [0, 0.2],
              ],
              0.1,
              0.05,
            ),
            k[['main', 'dark', 'main', 'acc', 'main', 'dark'][i]],
            0,
            s * i * 0.06,
            -i * 0.22,
            Math.PI / 2,
            Math.PI + (0.95 - i * 0.32),
            0,
          );
        this.wings.push({ W, s });
      }
    }
    if (L === 'knight') {
      this.torso(2.05, 1.6, 2.9, { plate: 'main' });
      put(H, 0.35, 0, 2.2);
      this.add(
        H,
        lathe(
          [
            [0, -0.6],
            [0.78, -0.55],
            [0.88, 0.1],
            [0.82, 0.75],
            [0.5, 1.15],
            [0, 1.25],
          ],
          20,
        ),
        k.steel,
        0,
        0,
        0.2,
      );
      this.add(
        H,
        plate(
          [
            [-0.95, -0.75],
            [0, -1.0],
            [0.95, -0.75],
            [0.95, 0.1],
            [0.35, 0.3],
            [0, 0.75],
            [-0.35, 0.3],
            [-0.95, 0.1],
          ],
          0.3,
          0.1,
        ),
        k.main,
        0.72,
        0,
        0.12,
        Math.PI / 2,
        Math.PI / 2,
        0,
        0.82,
      );
      this.add(
        H,
        plate(
          [
            [-0.62, -0.07],
            [0.62, -0.07],
            [0.62, 0.09],
            [-0.62, 0.09],
          ],
          0.12,
          0.03,
        ),
        k.glow,
        0.96,
        0,
        0.42,
        Math.PI / 2,
        Math.PI / 2,
        0,
      );
      this.plume = this.add(
        H,
        plate(
          [
            [0, 0],
            [0.7, 0.75],
            [0.1, 1.5],
            [-1.6, 1.7],
            [-3.1, 0.5],
            [-1.9, 0.75],
            [-0.7, 0.55],
          ],
          0.26,
          0.1,
        ),
        k.acc,
        0.15,
        0,
        1.15,
        Math.PI / 2,
        0,
        0,
      );
      for (const s of [-1, 1]) {
        this.shoulder(s, 2.35, 1.25, 'dome', 1.12);
        const A = this.arm(s, { sy: 2.35, sz: 1.0, r0: 0.7, r1: 0.6, r2: 0.88, fore: 'steel', u: 2.4, f: 2.4 });
        if (s < 0) {
          this.fist(A, 1.1);
          this.add(
            A.fo,
            plate(
              [
                [-0.2, 0],
                [0.5, 0.4],
                [0.2, 3.1],
                [-0.3, 2.5],
              ],
              0.3,
              0.1,
            ),
            k.acc,
            -0.8,
            0,
            0.1,
          );
        } else {
          this.fist(A, 0.9);
          const S = put(new THREE.Group(), 0.9, 0.15, 0, 0, 0, -0.22);
          A.hand.add(S);
          this.shield = S;
          const sh = [
            [-1.75, 1.9],
            [0, 2.4],
            [1.75, 1.9],
            [1.7, -0.4],
            [0, -3.0],
            [-1.7, -0.4],
          ];
          this.add(S, plate(sh, 0.3, 0.2), k.steel, 0, 0, 0, Math.PI / 2, Math.PI / 2, 0, 1.08);
          this.add(S, plate(sh, 0.3, 0.12), k.main, 0.26, 0, 0, Math.PI / 2, Math.PI / 2, 0, 0.86);
          this.add(
            S,
            plate(
              [
                [-0.22, 1.9],
                [0.22, 1.9],
                [0.22, 0.5],
                [1.2, 0.5],
                [1.2, 0.08],
                [0.22, 0.08],
                [0.22, -2.1],
                [-0.22, -2.1],
                [-0.22, 0.08],
                [-1.2, 0.08],
                [-1.2, 0.5],
                [-0.22, 0.5],
              ],
              0.2,
              0.06,
            ),
            k.acc,
            0.48,
            0,
            0,
            Math.PI / 2,
            Math.PI / 2,
            0,
          );
        }
      }
      this.mantle(2.0, 6, 'acc2', 2.4);
    }
    if (L === 'serpent') {
      this.torso(1.6, 1.3, 2.8);
      put(H, 0.7, 0, 2.2);
      this.add(
        H,
        lathe(
          [
            [0, 0],
            [0.55, 0.1],
            [0.85, 0.7],
            [0.7, 1.5],
            [0.35, 2.1],
            [0, 2.2],
          ],
          16,
        ),
        k.main,
        -0.7,
        0,
        0.15,
        0,
        Math.PI / 2 + 0.12,
        0,
        [0.62, 1, 1],
      );
      this.add(
        H,
        lathe(
          [
            [0, 0],
            [0.6, 0.2],
            [0.5, 1.1],
            [0, 1.6],
          ],
          14,
        ),
        k.dark,
        -0.3,
        0,
        -0.28,
        0,
        Math.PI / 2 + 0.35,
        0,
        [0.4, 1, 1],
      );
      for (const s of [-1, 1]) {
        this.add(H, cone(0.09, 0.55, 8), k.steel, 1.05, s * 0.3, -0.08, Math.PI, 0, 0);
        this.add(
          H,
          plate(
            [
              [0, -1.6],
              [1.5, -0.9],
              [2.0, 0.7],
              [1.1, 2.0],
              [0, 1.4],
            ],
            0.16,
            0.1,
          ),
          k.main,
          -0.75,
          s * 0.15,
          -0.25,
          Math.PI / 2,
          Math.PI / 2 - 0.25 * s,
          0,
          [s, 1, 1],
        );
        this.add(
          H,
          plate(
            [
              [0.2, -1.1],
              [1.1, -0.6],
              [1.45, 0.6],
              [0.8, 1.4],
              [0.2, 0.9],
            ],
            0.12,
            0.05,
          ),
          k.acc,
          -0.62,
          s * 0.15,
          -0.25,
          Math.PI / 2,
          Math.PI / 2 - 0.25 * s,
          0,
          [s, 1, 1],
        );
      }
      this.eyes(0.55, 0.52, 0.34, 0.55, 0.14);
      for (const s of [-1, 1]) {
        this.shoulder(s, 1.75, 1.05, 'fin', 0.85);
        const A = this.arm(s, { sy: 1.75, sz: 0.9, r0: 0.5, r1: 0.42, r2: 0.55, u: 2.7, f: 2.8, up: 'main', fore: 'dark' });
        this.claws(A, 1.05, 4, 1.5);
      }
      this.coil = [];
      for (let i = 0; i < 40; i++) {
        const o = this.add(this.body, ball(0.88 - i * 0.016, 14), i % 5 === 2 ? k.acc : i % 5 === 4 ? k.dark : k.main);
        this.coil.push(o);
      }
    }
    if (L === 'scorpion') {
      this.torso(1.75, 1.4, 2.6);
      put(H, 0.8, 0, 1.75);
      this.add(
        H,
        lathe(
          [
            [0, -0.5],
            [0.7, -0.4],
            [1.0, 0.1],
            [0.75, 0.6],
            [0, 0.8],
          ],
          14,
        ),
        k.main,
        0,
        0,
        0.15,
        0,
        0.3,
        0,
        [1.15, 1, 1],
      );
      for (const s of [-1, 1]) {
        this.add(
          H,
          horn(
            [
              [0, 0, 0],
              [0.6, s * 0.5, -0.1],
              [1.15, s * 0.15, -0.45],
            ],
            0.2,
          ),
          k.steel,
          0.55,
          s * 0.35,
          -0.25,
        );
        this.add(H, ball(0.12, 8), k.glow, 0.72, s * 0.62, 0.5);
      }
      this.eyes(0.88, 0.36, 0.3, 0.5, 0.14);
      for (const s of [-1, 1]) {
        this.shoulder(s, 1.95, 0.95, 'spike', 0.92);
        const A = this.arm(s, { sy: 2, sz: 0.85, r0: 0.55, r1: 0.48, r2: 0.72, u: 2.5, f: 2.5 });
        this.add(
          A.hand,
          lathe(
            [
              [0, -0.5],
              [0.7, -0.3],
              [0.95, 0.5],
              [0.6, 1.2],
              [0, 1.3],
            ],
            14,
          ),
          k.main,
          -0.2,
          0,
          0,
          0,
          Math.PI / 2,
          0,
          [0.75, 1, 1],
        );
        this.add(
          A.hand,
          horn(
            [
              [0, 0, 0],
              [0.9, s * 0.75, 0.1],
              [1.9, s * 0.15, 0],
            ],
            0.42,
          ),
          k.steel,
          0.6,
          s * 0.35,
          0.05,
        );
        this.add(
          A.hand,
          horn(
            [
              [0, 0, 0],
              [0.8, -s * 0.55, 0],
              [1.6, -s * 0.05, 0],
            ],
            0.3,
          ),
          k.steel,
          0.6,
          -s * 0.35,
          0,
        );
      }
      this.tail = [];
      for (let i = 0; i < 13; i++) {
        const g = new THREE.Group();
        this.add(
          g,
          lathe(
            [
              [0, -0.95],
              [0.6, -0.8],
              [0.78, -0.1],
              [0.62, 0.75],
              [0, 0.95],
            ],
            14,
          ),
          i % 2 ? k.dark : k.main,
          0,
          0,
          0,
          0,
          0,
          0,
          1.08 - i * 0.032,
        );
        if (i < 12) this.add(g, cone(0.16, 0.6, 6), k.acc, -0.5, 0, 0.1, 0, -1.4, 0);
        this.body.add(g);
        this.tail.push(g);
      }
      const st = this.tail[12];
      this.add(st, ball(0.72, 14), k.acc, 0, 0, 0.3);
      this.add(
        st,
        horn(
          [
            [0, 0, 0],
            [0.35, 0, 1],
            [1.15, 0, 1.55],
          ],
          0.34,
        ),
        k.steel,
        0,
        0,
        0.7,
      );
    }
    if (L === 'moth') {
      this.torso(1.45, 1.2, 2.6);
      put(H, 0.5, 0, 2.1);
      this.add(H, ball(0.82), k.main, 0, 0, 0.15, 0, 0, 0, [1, 0.95, 1]);
      for (const s of [-1, 1]) {
        this.add(H, ball(0.4, 14), k.glow, 0.5, s * 0.42, 0.25, 0, 0, 0, [0.7, 0.9, 1.2]);
        this.add(
          H,
          horn(
            [
              [0, 0, 0],
              [0.2, s * 0.5, 1],
              [-0.2, s * 1.2, 1.9],
              [0.2, s * 1.9, 2.3],
            ],
            0.11,
          ),
          k.dark,
          0.1,
          s * 0.3,
          0.8,
        );
        for (let i = 0; i < 5; i++)
          this.add(
            H,
            plate(
              [
                [0, -0.05],
                [0.75 - i * 0.1, 0.12],
                [0, 0.1],
              ],
              0.05,
              0.02,
            ),
            k.acc,
            0.1 - i * 0.06,
            s * (0.62 + i * 0.24),
            1.35 + i * 0.32,
            Math.PI / 2,
            -0.3,
            0,
          );
      }
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * TAU;
        this.add(this.chest, ball(0.52, 10), k.acc, Math.cos(a) * 0.82 + 0.1, Math.sin(a) * 1.05, 1.55 + 0.1 * Math.cos(a * 3));
      }
      for (const s of [-1, 1]) {
        const A = this.arm(s, { sy: 1.55, sz: 0.75, r0: 0.42, r1: 0.36, r2: 0.46, u: 2.6, f: 2.7, up: 'dark', fore: 'main' });
        this.claws(A, 0.85, 3, 1.3);
      }
      this.wings = [];
      const W1 = [
          [0, 0],
          [1.2, 1.8],
          [3.4, 3.6],
          [5.6, 4.1],
          [6.0, 3.0],
          [5.0, 1.2],
          [3.0, -0.4],
          [0.8, -0.5],
        ],
        W2 = [
          [0, 0],
          [2.6, -0.3],
          [3.9, -1.6],
          [3.6, -3.2],
          [2.4, -3.9],
          [1.2, -2.6],
        ];
      const sm = (l) =>
        new THREE.CatmullRomCurve3(
          l.map((p) => new V3(p[0], p[1], 0)),
          true,
          'centripetal',
        )
          .getPoints(40)
          .map((p) => [p.x, p.y]);
      for (const s of [-1, 1]) {
        const W = put(new THREE.Group(), -0.8, s * 0.5, 0.8);
        this.chest.add(W);
        for (const [pp, c, z] of [
          [W1, 'main2', 0],
          [W2, 'dark2', -0.05],
        ])
          this.add(W, plate(sm(pp), 0.06, 0.05), k[c], 0, 0, 0, Math.PI / 2, 0, 0).position.y = z * s;
        const sp = (x, z, r) => {
          for (const y of [-0.12, 0.12]) {
            this.add(W, new THREE.CylinderGeometry(r, r, 0.05, 24), k.acc, x, y, z);
            this.add(W, new THREE.CylinderGeometry(r * 0.5, r * 0.5, 0.06, 20), k.dark, x, y * 1.4, z);
          }
        };
        sp(4.0, 2.5, 0.8);
        sp(2.6, -2.2, 0.55);
        this.wings.push({ W, s, moth: 1 });
      }
    }
    if (L === 'dragon') {
      this.torso(1.7, 1.35, 2.8, { plate: 'acc' });
      put(H, 0.75, 0, 2.3);
      this.add(
        H,
        lathe(
          [
            [0, -0.8],
            [0.7, -0.65],
            [0.95, 0],
            [0.8, 0.7],
            [0.3, 1.05],
            [0, 1.1],
          ],
          18,
        ),
        k.main,
        0,
        0,
        0.15,
        0,
        0,
        0,
        [1.05, 0.95, 0.95],
      );
      this.add(
        H,
        lathe(
          [
            [0, 0],
            [0.55, 0.1],
            [0.58, 0.7],
            [0.46, 1.35],
            [0.28, 1.6],
            [0, 1.65],
          ],
          14,
        ),
        k.main,
        0.3,
        0,
        0.0,
        0,
        Math.PI / 2 + 0.1,
        0,
        [0.62, 1.05, 1],
      );
      this.add(
        H,
        lathe(
          [
            [0, 0],
            [0.45, 0.1],
            [0.4, 1.0],
            [0.15, 1.35],
            [0, 1.38],
          ],
          12,
        ),
        k.acc,
        0.2,
        0,
        -0.55,
        0,
        Math.PI / 2 + 0.42,
        0,
        [0.42, 0.95, 1],
      );
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++)
          this.add(H, cone(0.09, 0.34 - i * 0.05, 6), k.steel, 1.0 + i * 0.3, s * (0.42 - i * 0.07), -0.28, Math.PI, 0, 0);
        this.add(H, ball(0.11, 8), k.dark, 1.9, s * 0.24, 0.22);
        this.add(
          H,
          horn(
            [
              [0, 0, 0],
              [-0.5, s * 0.35, 0.9],
              [-1.5, s * 0.7, 1.45],
              [-2.4, s * 0.65, 1.5],
            ],
            0.24,
          ),
          k.acc,
          -0.1,
          s * 0.42,
          0.7,
        );
        this.add(
          H,
          horn(
            [
              [0, 0, 0],
              [0.05, s * 0.45, 0.5],
              [-0.3, s * 0.7, 1.0],
            ],
            0.14,
          ),
          k.acc,
          -0.75,
          s * 0.72,
          1.55,
        );
        this.add(
          H,
          horn(
            [
              [0, 0, 0],
              [0.7, s * 0.7, -0.1],
              [0.45, s * 1.6, 0.25],
              [-0.5, s * 2.3, -0.15],
            ],
            0.085,
          ),
          k.acc,
          1.55,
          s * 0.3,
          -0.05,
        );
        for (let i = 0; i < 4; i++)
          this.add(
            H,
            horn(
              [
                [0, 0, 0],
                [-0.7, s * 0.4, 0.1],
                [-1.4 + i * 0.12, s * 0.5, -0.35 - i * 0.1],
              ],
              0.3 - i * 0.03,
            ),
            k[i % 2 ? 'acc' : 'dark'],
            -0.35,
            s * (0.55 + i * 0.06),
            0.55 - i * 0.4,
          );
      }
      for (let i = 0; i < 6; i++)
        this.add(
          H,
          horn(
            [
              [0, 0, 0],
              [-0.5, 0, 0.55],
              [-1.25, 0, 0.5],
            ],
            0.24 - i * 0.02,
          ),
          k.acc,
          0.25 - i * 0.26,
          0,
          1.0 - i * 0.1,
        );
      this.eyes(0.95, 0.48, 0.45, 0.52, 0.14);
      for (const s of [-1, 1]) {
        this.shoulder(s, 1.9, 1.1, 'fin', 0.9);
        const A = this.arm(s, { sy: 1.95, sz: 0.9, r0: 0.6, r1: 0.5, r2: 0.68, u: 2.55, f: 2.6, up: 'main', fore: 'main' });
        this.claws(A, 1.15, 4, 1.45);
        for (let i = 0; i < 3; i++)
          this.add(
            A.fo,
            horn(
              [
                [0, 0, 0],
                [-0.45, 0, 0.35],
                [-0.8, 0, 1.0],
              ],
              0.16,
            ),
            k.acc,
            -0.4,
            0,
            0.6 + i * 0.55,
          );
      }
      this.coil = [];
      this.coilShape = 'dragon';
      for (let i = 0; i < 34; i++) {
        const g = new THREE.Group(),
          r = 1.0 - i * 0.02;
        this.add(g, ball(r, 14), k.main);
        this.add(g, ball(r * 0.72, 10), k.acc, r * 0.42, 0, -r * 0.12);
        if (i % 2 === 0)
          this.add(
            g,
            horn(
              [
                [0, 0, 0],
                [-0.35, 0, 0.5],
                [-0.9, 0, 0.75],
              ],
              0.24 * r,
            ),
            k.dark,
            -r * 0.45,
            0,
            r * 0.6,
          );
        this.body.add(g);
        this.coil.push(g);
      }
      const tip = this.coil.at(-1);
      for (let i = -2; i <= 2; i++)
        this.add(
          tip,
          horn(
            [
              [0, 0, 0],
              [-0.6, i * 0.3, 0.25],
              [-1.6, i * 0.55, 0.1],
            ],
            0.2,
          ),
          k.acc,
          -0.1,
          0,
          0,
        );
      this.pearl = this.add(this.body, ball(0.62, 18), k.glow, 2.6, 0, 9.5);
    }
    if (L === 'hellbender' || L === 'salamander') {
      const fire = L === 'salamander';
      this.torso(fire ? 1.5 : 1.95, fire ? 1.25 : 1.6, 2.6, { plate: fire ? 'dark' : 'main' });
      put(H, 0.85, 0, 1.95);
      this.add(
        H,
        lathe(
          [
            [0, -0.55],
            [1.0, -0.42],
            [1.35, 0.05],
            [1.05, 0.5],
            [0.4, 0.72],
            [0, 0.75],
          ],
          22,
        ),
        k.main,
        0.1,
        0,
        0.15,
        0,
        0,
        0,
        fire ? [1.02, 0.86, 1] : [1.1, 1.14, 0.82],
      );
      this.add(
        H,
        lathe(
          [
            [0, -0.3],
            [0.95, -0.2],
            [1.18, 0.05],
            [0.9, 0.2],
            [0, 0.22],
          ],
          20,
        ),
        k[fire ? 'acc' : 'dark'],
        0.28,
        0,
        -0.32,
        0,
        0.12,
        0,
        fire ? [1.0, 0.8, 1] : [1.1, 1.08, 1],
      );
      for (const s of [-1, 1])
        this.add(
          H,
          horn(
            [
              [fire ? 1.3 : 1.42, 0, -0.2],
              [fire ? 1.2 : 1.32, s * 0.5, -0.17],
              [fire ? 0.9 : 1.0, s * (fire ? 0.82 : 1.05), 0.06],
            ],
            0.085,
          ),
          k.dark,
        );
      this.eyes(0.95, fire ? 0.55 : 0.72, 0.52, fire ? 0.55 : 0.46, 0.14);
      for (const s of [-1, 1]) {
        if (fire) {
          for (let i = 0; i < 3; i++)
            this.add(
              H,
              horn(
                [
                  [0, 0, 0],
                  [-0.4, s * 0.35, 0.5],
                  [-0.55 - i * 0.1, s * 0.5, 1.5 - i * 0.2],
                ],
                0.26 - i * 0.04,
              ),
              k[i % 2 ? 'main' : 'acc'],
              -0.45 - i * 0.25,
              s * (0.55 + i * 0.1),
              0.45 - i * 0.12,
            );
          this.add(H, ball(0.3, 10), k.acc, -0.2, s * 0.78, 0.42, 0, 0, 0, [1.2, 0.9, 0.6]);
        } else
          for (let i = 0; i < 4; i++)
            this.add(
              H,
              horn(
                [
                  [0, 0, 0],
                  [-0.35, s * 0.65, 0.28 - i * 0.2],
                  [-1.0, s * 0.95, 0.15 - i * 0.35],
                ],
                0.2,
              ),
              k[i % 2 ? 'acc' : 'main'],
              -0.35 - i * 0.2,
              s * 1.15,
              0.1 - i * 0.08,
            );
        this.shoulder(s, fire ? 1.75 : 2.15, 0.95, fire ? 'spike' : 'dome', fire ? 0.78 : 0.92);
        const A = this.arm(s, {
          sy: fire ? 1.8 : 2.2,
          sz: 0.8,
          r0: fire ? 0.52 : 0.74,
          r1: fire ? 0.45 : 0.6,
          r2: fire ? 0.6 : 0.9,
          u: 2.4,
          f: 2.4,
          up: 'main',
          fore: fire ? 'dark' : 'main',
        });
        this.add(A.hand, ball(fire ? 0.6 : 0.82), k.main, 0.1, 0, 0, 0, 0, 0, [1.1, 1, 0.6]);
        for (let i = 0; i < 4; i++) {
          const y = (i - 1.5) * (fire ? 0.42 : 0.55);
          this.add(A.hand, limb(0.17, 0.12, 0.85), k.main, 0.45, y * 0.7, 0, -y * 0.5, Math.PI / 2, 0);
          this.add(A.hand, ball(fire ? 0.2 : 0.25, 10), k.acc, 1.4, y * 1.1, 0);
        }
      }
      for (let i = 0; i < 9; i++) {
        const a = i * 2.39996,
          z = 1.0 - (i / 9) * 2.3;
        this.add(
          this.chest,
          ball(0.34 - (i % 3) * 0.06, 10),
          k[fire ? 'acc' : 'dark'],
          Math.cos(a) * 0.35 - (fire ? 0.9 : 1.15),
          Math.sin(a) * (fire ? 1.15 : 1.5),
          z + 0.2,
          0,
          0,
          0,
          [0.55, 1, 1.15],
        );
      }
      this.coil = [];
      this.coilShape = fire ? 'fire' : 'water';
      for (let i = 0; i < 22; i++) {
        const g = new THREE.Group(),
          r = (fire ? 0.92 : 1.08) - i * (fire ? 0.027 : 0.031);
        this.add(g, ball(r, 14), k.main, 0, 0, 0, 0, 0, 0, [1.45, 1, 1]);
        if (fire && i % 3 === 1) this.add(g, ball(r * 0.55, 10), k.acc, 0, 0, r * 0.62);
        if (i > 3 && i % 2 === 0)
          this.add(
            g,
            fire
              ? horn(
                  [
                    [0, 0, 0],
                    [-0.2, 0, 0.7],
                    [-0.55, 0, 1.3],
                  ],
                  0.26 * r + 0.06,
                )
              : plate(
                  [
                    [-0.55, 0],
                    [0.55, 0],
                    [0.25, 0.95 * r + 0.2],
                    [-0.45, 0.75 * r + 0.2],
                  ],
                  0.12,
                  0.05,
                ),
            fire ? k.glow : k.acc,
            0,
            0,
            r * 0.55,
            fire ? 0 : Math.PI / 2,
            0,
            0,
          );
        this.body.add(g);
        this.coil.push(g);
      }
      this.motes = [];
      for (let i = 0; i < 9; i++) {
        const o = fire ? this.add(this.body, cone(0.24, 0.85, 6), k.glow) : this.add(this.body, ball(0.26, 10), k.glow);
        this.motes.push(o);
      }
      this.rise = fire;
    }
    if (L === 'mantis') {
      this.torso(1.15, 0.95, 2.8);
      put(H, 0.65, 0, 2.55);
      this.add(
        H,
        lathe(
          [
            [0, -0.95],
            [0.3, -0.7],
            [0.75, -0.1],
            [1.0, 0.42],
            [0.55, 0.72],
            [0, 0.8],
          ],
          16,
        ),
        k.dark,
        0,
        0,
        0.1,
        0,
        0,
        0,
        [0.72, 1.05, 1],
      );
      for (const s of [-1, 1]) {
        this.add(H, ball(0.5, 16), k.main, 0.02, s * 0.92, 0.55, 0, 0, 0, [0.85, 0.85, 1.15]);
        this.add(
          H,
          horn(
            [
              [0, 0, 0],
              [0.35, s * 0.3, 1.0],
              [-0.1, s * 0.9, 1.9],
              [-0.9, s * 1.2, 2.1],
            ],
            0.065,
          ),
          k.acc,
          0.2,
          s * 0.25,
          0.75,
        );
        for (let i = 0; i < 5; i++)
          this.add(
            H,
            plate(
              [
                [-0.2, 0],
                [0.2, 0],
                [0.34, 0.65],
                [0, 1.1],
                [-0.34, 0.65],
              ],
              0.07,
              0.04,
            ),
            k[i % 2 ? 'main' : 'acc'],
            -0.55,
            s * (0.35 + i * 0.06),
            0.5 - i * 0.1,
            Math.PI / 2,
            -Math.PI / 2 + s * (0.2 + i * 0.42),
            0,
          );
      }
      this.eyes(0.64, 0.42, 0.28, 0.48, 0.15);
      for (const s of [-1, 1]) {
        this.shoulder(s, 1.35, 1.05, 'fin', 0.72);
        const A = this.arm(s, { sy: 1.45, sz: 0.85, r0: 0.36, r1: 0.34, r2: 0.5, u: 2.7, f: 2.9, up: 'dark', fore: 'main' });
        this.add(
          A.hand,
          horn(
            [
              [0, 0, 0],
              [1.2, 0, 1.0],
              [2.9, 0, 0.75],
              [4.0, 0, -0.65],
            ],
            0.34,
          ),
          k.main,
          -0.1,
          0,
          0,
        );
        this.add(
          A.hand,
          horn(
            [
              [0, 0, 0],
              [1.15, 0, 0.82],
              [2.65, 0, 0.52],
              [3.55, 0, -0.62],
            ],
            0.2,
          ),
          k.acc,
          0,
          0,
          -0.16,
        );
        for (let i = 0; i < 4; i++) this.add(A.hand, cone(0.09, 0.42, 6), k.steel, 0.9 + i * 0.55, 0, 0.55 - i * 0.05, Math.PI, 0, 0);
        for (let i = 0; i < 3; i++)
          this.add(
            A.fo,
            plate(
              [
                [0, 0],
                [0.42, 0.35],
                [0.5, 1.2],
                [0.1, 1.9],
                [-0.35, 1.0],
              ],
              0.09,
              0.05,
            ),
            k[i % 2 ? 'acc' : 'main'],
            -0.25,
            s * 0.25,
            0.35 + i * 0.65,
            0,
            -1.9,
            s * 0.5,
          );
      }
      this.petals = [];
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU,
          g = put(new THREE.Group(), Math.cos(a) * 0.5, Math.sin(a) * 0.5, 5.0, 0, 0, a);
        this.add(
          g,
          plate(
            [
              [0, -0.3],
              [1.0, -0.85],
              [2.3, -0.6],
              [3.1, 0],
              [2.3, 0.6],
              [1.0, 0.85],
              [0, 0.3],
            ],
            0.09,
            0.05,
          ),
          k[i % 3 === 0 ? 'acc2' : i % 3 === 1 ? 'main2' : 'dark2'],
        );
        this.body.add(g);
        this.petals.push(g);
      }
      this.wings = [];
      for (const s of [-1, 1]) {
        const W = put(new THREE.Group(), -0.8, s * 0.4, 0.9);
        this.chest.add(W);
        for (let i = 0; i < 3; i++)
          this.add(
            W,
            plate(
              [
                [0, -0.2],
                [1.8, -0.75],
                [4.4 - i * 0.7, -0.35],
                [4.8 - i * 0.8, 0.25],
                [2.0, 0.65],
                [0, 0.25],
              ],
              0.06,
              0.04,
            ),
            k[['main2', 'acc2', 'dark2'][i]],
            0,
            s * i * 0.1,
            -i * 0.5,
            Math.PI / 2,
            Math.PI + (0.85 - i * 0.42),
            0,
          );
        this.wings.push({ W, s });
      }
    }
    if (L === 'beetle') {
      this.torso(2.4, 1.85, 3.0, { plate: 'main' });
      put(H, 1.2, 0, 1.95);
      this.add(
        H,
        lathe(
          [
            [0, -0.65],
            [0.75, -0.55],
            [1.02, 0],
            [0.85, 0.55],
            [0.4, 0.85],
            [0, 0.9],
          ],
          18,
        ),
        k.dark,
        0,
        0,
        0.1,
        0,
        0,
        0,
        [1.05, 1.1, 0.9],
      );
      this.add(
        H,
        horn(
          [
            [0, 0, 0],
            [1.4, 0, 0.15],
            [2.2, 0, 1.5],
            [1.85, 0, 3.3],
          ],
          0.62,
        ),
        k.main,
        0.5,
        0,
        0.15,
      );
      for (const s of [-1, 1]) {
        this.add(
          H,
          horn(
            [
              [0, 0, 0],
              [0.25, s * 0.55, 0.5],
              [0.05, s * 0.75, 1.05],
            ],
            0.27,
          ),
          k.acc,
          2.15,
          0,
          2.7,
        );
        this.add(
          H,
          horn(
            [
              [0, 0, 0],
              [0.65, s * 0.4, -0.25],
              [1.15, s * 0.05, -0.15],
            ],
            0.2,
          ),
          k.steel,
          0.55,
          s * 0.55,
          -0.45,
        );
      }
      this.add(
        this.chest,
        horn(
          [
            [0, 0, 0],
            [0.9, 0, 0.7],
            [1.7, 0, 0.6],
          ],
          0.42,
        ),
        k.acc,
        0.9,
        0,
        1.6,
      );
      this.eyes(1.0, 0.5, 0.25, 0.46, 0.13);
      for (const s of [-1, 1]) {
        const shell = plate(
          [
            [0, 1.9],
            [1.2, 1.4],
            [1.7, 0.1],
            [1.3, -2.1],
            [0, -3.4],
            [0, 1.9],
          ],
          0.5,
          0.28,
        );
        this.add(this.chest, shell, k.main, -1.6, s * 0.2, 0.4, Math.PI / 2, -0.12, Math.PI / 2 + s * 0.28, [s, 1, 1]);
        this.add(
          this.chest,
          plate(
            [
              [0.35, 1.2],
              [0.6, 1.0],
              [0.75, -1.4],
              [0.45, -2.2],
            ],
            0.7,
            0.05,
          ),
          k.acc,
          -1.66,
          s * 0.24,
          0.4,
          Math.PI / 2,
          -0.12,
          Math.PI / 2 + s * 0.28,
          [s, 1, 1],
        );
        this.shoulder(s, 2.75, 1.25, 'dome', 1.3);
        const A = this.arm(s, { sy: 2.8, sz: 0.95, r0: 0.82, r1: 0.7, r2: 1.05, u: 2.4, f: 2.45, up: 'dark', fore: 'main' });
        this.fist(A, 1.3, 2);
        this.add(
          A.hand,
          horn(
            [
              [0, 0, 0],
              [0.9, s * 0.5, 0.1],
              [1.7, s * 0.1, -0.3],
            ],
            0.3,
          ),
          k.acc,
          0.55,
          0,
          0.25,
        );
        for (let i = 0; i < 3; i++) this.add(A.fo, cone(0.2, 0.7, 6), k.steel, -0.75, 0, 0.6 + i * 0.65, 0, -1.2, 0);
      }
    }
    if (L === 'wyrm') {
      // a storm dragon: a long banded body that winds round its top and climbs up behind, a horned head on a tall neck
      this.torso(1.5, 1.25, 2.5);
      const at = [
          [-0.2, 0, 1.1],
          [-0.95, 0, 1.9],
          [-0.75, 0, 2.9],
          [0.25, 0, 3.6],
        ],
        nk = new THREE.CatmullRomCurve3(at.map((p) => new V3(...p))),
        n0 = new V3(),
        n1 = new V3(),
        seg = lathe(
          [
            [0, -0.55],
            [0.8, -0.5],
            [1, -0.05],
            [0.92, 0.38],
            [0.6, 0.6],
            [0, 0.64],
          ],
          16,
        ),
        ring = new THREE.TorusGeometry(1, 0.11, 8, 22);
      this.nk = [];
      put(H, 0.55, 0, 3.75);
      for (let i = 0; i < 7; i++) {
        const u = i / 6;
        nk.getPointAt(u, n0);
        nk.getTangentAt(u, n1);
        const g = put(new THREE.Group(), n0.x, 0, n0.z, 0, Math.atan2(n1.x, n1.z), 0);
        this.chest.add(g);
        const w = 0.92 - u * 0.2;
        this.add(g, seg, i % 3 === 1 ? k.dark : k.main, 0, 0, 0, 0, 0, 0, [w, w, 0.85]);
        if (i % 3 === 1) this.add(g, ring, k.glow, 0, 0, 0, 0, 0, 0, w * 1.02);
        this.add(
          g,
          plate(
            [
              [0, -0.3],
              [1.0, 0.55],
              [0.2, 0.4],
            ],
            0.1,
            0.05,
          ),
          k.acc,
          -w * 0.85,
          0,
          0,
          Math.PI / 2,
          0,
          Math.PI,
        );
      }
      this.add(
        H,
        lathe(
          [
            [0, -1],
            [0.6, -0.8],
            [0.86, -0.15],
            [0.7, 0.45],
            [0.46, 1.2],
            [0.38, 1.9],
            [0.2, 2.2],
            [0, 2.25],
          ],
          18,
        ),
        k.main,
        0,
        0,
        0.12,
        0,
        Math.PI / 2 + 0.06,
        0,
        [0.7, 1, 1],
      );
      this.jaw = put(new THREE.Group(), -0.1, 0, -0.28, 0, 0.34, 0);
      H.add(this.jaw);
      this.add(
        this.jaw,
        lathe(
          [
            [0, -0.2],
            [0.55, 0],
            [0.42, 0.9],
            [0.3, 1.6],
            [0, 1.8],
          ],
          16,
        ),
        k.dark,
        0,
        0,
        0,
        0,
        Math.PI / 2,
        0,
        [0.36, 1, 1],
      );
      this.add(H, ball(0.34, 12), k.glow, 0.75, 0, -0.22, 0, 0, 0, [1.7, 0.8, 0.5]);
      for (const s of [-1, 1]) {
        for (const [x, y, l] of [
          [1.85, 0.2, 0.5],
          [1.35, 0.32, 0.32],
          [0.95, 0.42, 0.26],
        ]) {
          this.add(H, cone(0.09, l, 7), k.steel, x, s * y, -0.1, Math.PI, 0, 0);
        }
        this.add(this.jaw, cone(0.08, 0.4, 7), k.steel, 1.45, s * 0.2, 0.08);
        this.add(H, ball(0.09, 8), k.glow, 2.02, s * 0.2, 0.2);
        this.add(
          H,
          horn(
            [
              [0, 0, 0],
              [-1.1, s * 0.45, 0.55],
              [-2.4, s * 1.05, 0.9],
              [-3.5, s * 1.0, 2.2],
            ],
            0.3,
          ),
          k.acc,
          -0.2,
          s * 0.48,
          0.5,
        );
        this.add(
          H,
          horn(
            [
              [0, 0, 0],
              [-0.25, s * 0.5, 0.8],
              [0.1, s * 0.8, 1.6],
            ],
            0.17,
            12,
          ),
          k.acc,
          -1.35,
          s * 0.98,
          1.0,
        );
        this.add(
          H,
          horn(
            [
              [0, 0, 0],
              [-0.7, s * 0.45, 0.35],
              [-1.2, s * 0.8, 1.2],
            ],
            0.14,
            12,
          ),
          k.acc,
          -2.1,
          s * 1.4,
          1.3,
        );
        this.add(
          H,
          horn(
            [
              [0, 0, 0],
              [-0.5, s * 0.12, 0.28],
              [-1.3, s * 0.3, 0.3],
            ],
            0.2,
            10,
          ),
          k.dark,
          1.05,
          s * 0.36,
          0.42,
        );
        for (let i = 0; i < 3; i++)
          this.add(
            H,
            plate(
              [
                [0.3, -0.18],
                [-1.5 + i * 0.25, -0.35],
                [-2.2 + i * 0.35, 0.15],
                [-0.9, 0.3],
                [0.2, 0.28],
              ],
              0.1,
              0.06,
            ),
            k[i % 2 ? 'acc' : 'main'],
            -0.35,
            s * (0.66 + i * 0.05),
            0.05 - i * 0.34,
            Math.PI / 2,
            i * 0.22,
            -s * (0.55 + i * 0.12),
          );
        const w = put(new THREE.Group(), 1.7, s * 0.32, 0.02);
        H.add(w);
        this.add(
          w,
          horn(
            [
              [0, 0, 0],
              [0.5, s * 0.8, 0.1],
              [-0.2, s * 1.8, -0.7],
              [-1.5, s * 2.1, -0.5],
              [-2.7, s * 2.9, -1.5],
            ],
            0.085,
            26,
          ),
          k.acc,
        );
        (this.whisk ||= []).push({ w, s });
        this.shoulder(s, 1.6, 0.95, 'fin', 0.85);
        const A = this.arm(s, { sy: 1.65, sz: 0.8, r0: 0.5, r1: 0.4, r2: 0.56, u: 2.6, f: 2.7, up: 'main', fore: 'dark' });
        this.claws(A, 1.1, 3, 1.9);
        this.add(
          A.fo,
          plate(
            [
              [0, 0],
              [0.55, 0.5],
              [0.2, 2.1],
              [-0.05, 1.6],
            ],
            0.1,
            0.05,
          ),
          k.acc,
          -0.4,
          0,
          0.4,
          0,
          -2.2,
          0,
        );
      }
      this.eyes(0.66, 0.5, 0.36, 0.62, 0.15);
      for (let i = 0; i < 4; i++)
        this.add(
          H,
          plate(
            [
              [0.35, -0.1],
              [-0.9, 0.75 - i * 0.08],
              [-0.35, -0.1],
            ],
            0.1,
            0.05,
          ),
          k.acc,
          0.25 - i * 0.42,
          0,
          0.62 - i * 0.06,
          Math.PI / 2,
          0,
          0,
        );
      // the long body, tail last: rings of scales, every sixth one a glowing band, sails down the spine
      this.wyrm = [];
      const NW = 50;
      for (let i = 0; i < NW; i++) {
        const u = i / (NW - 1),
          g = new THREE.Group(),
          w = u < 0.55 ? 0.98 - 0.1 * u : Math.max(0.16, 0.925 * Math.pow((1 - u) / 0.45, 0.75)),
          b = i % 6 === 3;
        this.body.add(g);
        this.add(g, seg, b ? k.dark : k.main, 0, 0, 0, 0, 0, 0, [w, w, 0.8]);
        if (b && i < NW - 3) this.add(g, ring, k.glow, 0, 0, 0.02, 0, 0, 0, w * 1.03);
        else if (i % 3 === 1)
          this.add(
            g,
            plate(
              [
                [0, -0.35],
                [0.75, -0.75],
                [1.25, -1.0],
                [0.55, 0.1],
                [0, 0.4],
              ],
              0.1,
              0.05,
            ),
            k.acc,
            w * 0.82,
            0,
            0,
            Math.PI / 2,
            0,
            0,
            0.55 + w * 0.65,
          );
        this.wyrm.push(g);
      }
      const end = this.wyrm[NW - 1];
      for (const a of [-0.75, -0.25, 0.25, 0.75])
        this.add(
          end,
          plate(
            [
              [-0.18, 0],
              [0.18, 0],
              [0.34, 1.3],
              [0, 2.5 - Math.abs(a) * 0.9],
              [-0.3, 1.3],
            ],
            0.08,
            0.05,
          ),
          Math.abs(a) > 0.5 ? k.acc : k.main,
          0,
          0,
          0.1,
          Math.PI / 2,
          a,
          0,
        );
    }
    if (L === 'warlord') {
      // a tyrant in black plate: flared helm, breathing mask, long cape, a blade that glows
      this.torso(2.15, 1.6, 3.1, { plate: 'main' });
      put(H, 0.5, 0, 3.0, 0, 0, 0, 1.14);
      this.chest.remove(this.gem);
      this.gem = null;
      const fl = [
          [0.98, 0.28],
          [1.05, -0.15],
          [1.24, -0.55],
          [1.66, -1.02],
          [1.8, -1.1],
          [1.74, -1.2],
          [1.54, -1.12],
          [1.12, -0.65],
          [0.9, -0.15],
          [0.86, 0.28],
          [0.98, 0.28],
        ].map((p) => new THREE.Vector2(...p)),
        gap = 0.8,
        sk = new THREE.LatheGeometry(fl, 40, Math.PI / 2 + gap, TAU - gap * 2);
      sk.rotateX(Math.PI / 2);
      this.add(H, sk, k.main2, 0, 0, 0.3, 0, 0, 0, [1.06, 1, 1]); // the skirt of the helm, open at the face
      this.add(
        H,
        lathe(
          [
            [0.86, -0.2],
            [1.0, -0.12],
            [1.04, 0.12],
            [0.98, 0.5],
            [0.76, 0.9],
            [0.4, 1.14],
            [0, 1.22],
          ],
          28,
        ),
        k.main,
        0,
        0,
        0.42,
        0,
        0,
        0,
        [1.08, 1, 1],
      );
      this.add(
        H,
        lathe(
          [
            [0, -1.0],
            [0.5, -0.95],
            [0.72, -0.4],
            [0.8, 0.3],
            [0, 0.5],
          ],
          20,
        ),
        k.dark,
        0.1,
        0,
        0.1,
      );
      this.add(
        H,
        plate(
          [
            [0.95, 0],
            [0.98, 0.5],
            [0.7, 0.98],
            [0.2, 1.26],
            [-0.6, 1.12],
            [-0.6, 1.0],
            [0.2, 1.1],
            [0.62, 0.86],
            [0.86, 0.46],
            [0.84, 0],
          ],
          0.16,
          0.05,
        ),
        k.dark,
        0.1,
        0,
        0.42,
        Math.PI / 2,
        0,
        0,
      ); // ridge over the crown
      for (const s of [-1, 1]) {
        this.add(
          H,
          plate(
            [
              [-0.08, -0.14],
              [0.86, 0.1],
              [0.98, 0.34],
              [0.1, 0.22],
              [-0.08, 0.1],
            ],
            0.34,
            0.08,
          ),
          k.main,
          0.84,
          s * 0.04,
          0.36,
          Math.PI / 2,
          Math.PI / 2 + s * 0.34,
          0,
          [s, 1, 1],
        ); // brow
        this.add(
          H,
          plate(
            [
              [0.12, -0.2],
              [0.62, -0.12],
              [0.66, 0.16],
              [0.2, 0.08],
            ],
            0.1,
            0.05,
          ),
          k.glow,
          0.98,
          s * 0.02,
          0.16,
          Math.PI / 2,
          Math.PI / 2 + s * 0.34,
          0,
          [s, 1, 1],
        );
        this.add(
          H,
          plate(
            [
              [0.1, 0.1],
              [0.74, 0.1],
              [0.72, -0.36],
              [0.36, -0.92],
              [0.2, -0.8],
            ],
            0.26,
            0.1,
          ),
          k.main,
          0.86,
          s * 0.02,
          0.0,
          Math.PI / 2,
          Math.PI / 2 + s * 0.4,
          0,
          [s, 1, 1],
        );
        this.add(H, limb(0.11, 0.11, 0.5), k.steel, 0.86, s * 0.5, -0.78, 0, 0.9, -s * 0.5); // cheeks, breathing tubes
      }
      this.add(
        H,
        plate(
          [
            [0, 0.26],
            [0.42, -0.62],
            [0.26, -0.78],
            [-0.26, -0.78],
            [-0.42, -0.62],
          ],
          0.3,
          0.07,
        ),
        k.dark,
        1.1,
        0,
        -0.12,
        Math.PI / 2,
        Math.PI / 2 - 0,
        0,
      );
      for (let i = 0; i < 4; i++) {
        const w = 0.1 + i * 0.075;
        this.add(
          H,
          plate(
            [
              [-w, 0],
              [w, 0],
              [w + 0.03, -0.07],
              [-w - 0.03, -0.07],
            ],
            0.08,
            0.02,
          ),
          k.steel,
          1.36,
          0,
          -0.24 - i * 0.15,
          Math.PI / 2,
          Math.PI / 2,
          0,
        );
      }
      const bx = put(new THREE.Group(), 1.62, 0, -0.12, 0, 0.1, 0);
      this.chest.add(bx);
      this.add(
        bx,
        plate(
          [
            [-0.85, -0.5],
            [0.85, -0.5],
            [0.85, 0.5],
            [-0.85, 0.5],
          ],
          0.3,
          0.1,
        ),
        k.dark,
        0,
        0,
        0,
        Math.PI / 2,
        Math.PI / 2,
        0,
      );
      for (let i = 0; i < 3; i++)
        this.add(
          bx,
          plate(
            [
              [-0.16, -0.13],
              [0.16, -0.13],
              [0.16, 0.13],
              [-0.16, 0.13],
            ],
            0.1,
            0.03,
          ),
          i === 1 ? k.steel : k.glow,
          0.26,
          (i - 1) * 0.5,
          0.18,
          Math.PI / 2,
          Math.PI / 2,
          0,
        );
      this.add(
        bx,
        plate(
          [
            [-0.62, -0.07],
            [0.62, -0.07],
            [0.62, 0.07],
            [-0.62, 0.07],
          ],
          0.1,
          0.03,
        ),
        k.steel,
        0.26,
        0,
        -0.2,
        Math.PI / 2,
        Math.PI / 2,
        0,
      );
      this.add(
        this.chest,
        lathe(
          [
            [1.2, -0.24],
            [1.32, -0.18],
            [1.32, 0.18],
            [1.2, 0.24],
          ],
          28,
        ),
        k.main,
        0.08,
        0,
        -1.9,
        0,
        0.06,
        0,
        [0.8, 1, 1],
      );
      this.add(
        this.chest,
        plate(
          [
            [-0.34, -0.3],
            [0.34, -0.3],
            [0.34, 0.3],
            [-0.34, 0.3],
          ],
          0.2,
          0.07,
        ),
        k.steel,
        1.16,
        0,
        -1.96,
        Math.PI / 2,
        Math.PI / 2,
        0,
      );
      for (const s of [-1, 1])
        this.add(
          this.chest,
          plate(
            [
              [-0.2, -0.24],
              [0.2, -0.24],
              [0.2, 0.24],
              [-0.2, 0.24],
            ],
            0.18,
            0.06,
          ),
          k.dark,
          1.0,
          s * 0.72,
          -1.94,
          Math.PI / 2,
          Math.PI / 2 - s * 0.5,
          0,
        );
      this.add(
        this.chest,
        lathe(
          [
            [1.12, -0.16],
            [1.3, -0.1],
            [1.2, 0.2],
            [0.96, 0.3],
          ],
          24,
        ),
        k.dark,
        0,
        0,
        1.72,
        0,
        0.16,
        0,
        [0.86, 1, 1],
      ); // collar
      const red = k.acc;
      k.acc = k.dark; // no trim on the arms
      for (const s of [-1, 1]) {
        const g = put(new THREE.Group(), 0, s * 2.35, 1.35);
        this.chest.add(g);
        for (let i = 0; i < 3; i++)
          this.add(
            g,
            lathe(
              [
                [0, 0.9],
                [0.6, 0.8],
                [1.05, 0.42],
                [1.24, 0],
                [1.12, -0.14],
              ],
              20,
            ),
            i === 1 ? k.dark : k.main,
            0,
            s * i * 0.3,
            -i * 0.4 + 0.1,
            -s * (0.45 + i * 0.22),
            0,
            0,
            1.14 - i * 0.1,
          );
        const A = this.arm(s, { sy: 2.35, sz: 1.05, r0: 0.7, r1: 0.58, r2: 0.84, up: 'dark', fore: 'main', u: 2.45, f: 2.5 });
        if (s < 0) {
          this.fist(A, 1.05);
          const S = (this.sword = put(new THREE.Group(), 0.3, 0, 0.1));
          A.hand.add(S);
          this.add(S, limb(0.22, 0.22, 1.5), k.steel, 0, 0, -0.95);
          for (const z of [-0.6, -0.3, 0.55])
            this.add(
              S,
              lathe(
                [
                  [0.22, -0.08],
                  [0.33, -0.05],
                  [0.33, 0.05],
                  [0.22, 0.08],
                ],
                14,
              ),
              k.dark,
              0,
              0,
              z,
            );
          this.add(
            S,
            lathe(
              [
                [0, 0],
                [0.2, 0.02],
                [0.21, 0.5],
                [0.2, 4.7],
                [0.12, 5.05],
                [0, 5.15],
              ],
              14,
            ),
            k.glow,
            0,
            0,
            0.7,
          );
          this.lamp = this.add(
            S,
            lathe(
              [
                [0, 0],
                [0.09, 0.05],
                [0.09, 4.8],
                [0, 4.95],
              ],
              10,
            ),
            k.glow,
            0,
            0,
            0.75,
          );
        } else {
          this.add(A.hand, ball(0.7), k.dark, 0.2, 0, 0, 0, 0, 0, [1.1, 1.05, 0.75]);
          for (let i = 0; i < 4; i++) {
            const y = (i - 1.5) * 0.36;
            this.add(
              A.hand,
              horn(
                [
                  [0, 0, 0],
                  [0.55, y * 0.35, 0.2],
                  [1.15 - Math.abs(i - 1.4) * 0.1, y * 0.5, -0.12],
                ],
                0.2,
              ),
              k.dark,
              0.55,
              y,
              0.06,
            );
          }
          this.add(
            A.hand,
            horn(
              [
                [0, 0, 0],
                [0.4, -0.4, 0.02],
                [0.85, -0.45, -0.25],
              ],
              0.22,
            ),
            k.dark,
            0.1,
            -0.5,
            -0.05,
          );
          this.add(
            A.hand,
            lathe(
              [
                [0.66, -0.4],
                [0.98, -0.32],
                [1.02, 0.1],
                [0.84, 0.3],
              ],
              16,
            ),
            k.main,
            -0.55,
            0,
            0,
            0,
            Math.PI / 2,
            0,
          );
        }
      }
      k.acc = red;
      this.mantle(2.5, 9, 'main2', 4.6);
    }
    if (L === 'king') {
      this.torso(2.15, 1.6, 3.1, { plate: 'dark' });
      put(H, 0.45, 0, 2.35);
      this.add(
        H,
        lathe(
          [
            [0, -0.75],
            [0.5, -0.7],
            [0.78, -0.1],
            [0.82, 0.6],
            [0.5, 1.05],
            [0, 1.1],
          ],
          18,
        ),
        k.dark,
        0,
        0,
        0.2,
      );
      this.add(
        H,
        plate(
          [
            [-0.55, -0.9],
            [0, -1.25],
            [0.55, -0.9],
            [0.75, 0.2],
            [0.6, 0.75],
            [-0.6, 0.75],
            [-0.75, 0.2],
          ],
          0.2,
          0.08,
        ),
        k.main,
        0.66,
        0,
        0.2,
        Math.PI / 2,
        Math.PI / 2,
        0,
      );
      this.eyes(0.88, 0.3, 0.32, 0.42, 0.11);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU,
          l = i % 2 ? 1.1 : 1.9;
        this.add(
          H,
          plate(
            [
              [-0.3, 0],
              [0.3, 0],
              [0, l],
            ],
            0.12,
            0.05,
          ),
          k.acc,
          Math.cos(a) * 0.86,
          Math.sin(a) * 0.86,
          1.0,
          Math.PI / 2,
          a + Math.PI / 2,
          0,
        );
      }
      this.add(
        H,
        lathe(
          [
            [0.84, 0],
            [0.98, 0.05],
            [0.98, 0.35],
            [0.84, 0.4],
          ],
          24,
        ),
        k.acc,
        0,
        0,
        0.8,
      );
      for (const s of [-1, 1]) {
        this.shoulder(s, 2.5, 1.45, 'spike', 1.15);
        const A = this.arm(s, { sy: 2.5, sz: 1.2, r0: 0.66, r1: 0.55, r2: 0.82, fore: 'acc', u: 2.5, f: 2.6 });
        this.fist(A, 1.15, 3);
        const B2 = this.arm(s, { sy: 1.9, sz: -0.2, r0: 0.5, r1: 0.42, r2: 0.6, u: 2.4, f: 2.4, lag: 9, off: [-0.6, s * 1.5, -2.1] });
        this.claws(B2, 0.95, 3, 1.5);
      }
      this.mantle(2.4, 8, 'main2', 3.4);
    }
  }
  mantle(w, n, m, len) {
    this.cape = [];
    for (let i = 0; i < n; i++) {
      const y = (i / (n - 1) - 0.5) * w * 1.9,
        g = put(new THREE.Group(), -0.9 - 0.25 * Math.cos(y) - (i % 2) * 0.1, y, 1.2);
      this.add(
        g,
        plate(
          [
            [-0.36, 0],
            [0.36, 0],
            [0.46, -len],
            [0, -len - 0.8],
            [-0.46, -len],
          ],
          0.06,
          0.04,
        ),
        this.k[m],
        0,
        0,
        0,
        Math.PI / 2,
        -Math.PI / 2,
        0,
      );
      this.chest.add(g);
      this.cape.push(g);
    }
  }
  whirl(c) {
    const g = lathe(
      [
        [0.35, 0],
        [1.75, 0.25],
        [1.5, 0.9],
        [0.85, 1.9],
        [0.75, 2.7],
        [1.1, 3.6],
      ],
      40,
    );
    this.wh = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { t: { value: 0 }, a: { value: C(c[2]) }, b: { value: C(c[0]) }, k: { value: 1 } },
      vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 p; uniform float t,k; uniform vec3 a,b; void main(){ float an=atan(p.y,p.x), h=p.z/3.6; float s=sin(an*3.+h*9.-t*17.), q=sin(an*5.-h*14.-t*23.); float al=smoothstep(.1,.35,s)*.85+smoothstep(.55,.7,q)*.6; al*=smoothstep(0.,.08,h)*(1.-smoothstep(.72,1.,h)); vec3 c=mix(b,a,smoothstep(.3,.8,s))*1.15+a*.9*step(.85,s); gl_FragColor=vec4(c,min(al,1.)*k); }`,
    });
    this.vortex = new THREE.Mesh(g, this.wh);
    this.vortex.position.z = 1.7;
    if (this.rig?.feet != null) this.vortex.visible = false;
    if (this.rig?.whirl) this.vortex.scale.set(1.12, 1.12, this.rig.whirl);
    this.vortex.renderOrder = 3;
    this.body.add(this.vortex);
  }
  // which pose a fighter's state calls for right now
  target(f) {
    const s = f.st === 'held' ? 'hurt' : f.st,
      mv = f.M?.[s],
      pose = mv?.pose,
      an = (this.an = mv ? animOf(f, mv) : null);
    if (an) return [an.pose || this.rest, an.pose ? an.k : 15];
    if (s === 'tw') return [f.f < 38 ? POSE.crouch : f.f < 72 ? POSE.charge : this.rest, 24];
    if (pose || s === 'sp') {
      const K = s === 'sp' ? SPK[f.spk || f.o.avatar] : KEY[pose],
        B = BASE[pose],
        at = B ? f.f * (B / (mv.s + mv.a + mv.r)) : f.f;
      for (const [n, t] of K) if (at <= t) return [n === 'idle' ? this.rest : this.own?.special?.[n] || POSE[n], n === 'idle' ? 16 : 40];
    }
    const own = this.own || {},
      fall = own.fall;
    if (s === 'move' && own[f.mv === f.dir ? 'walkF' : 'walkB']) return [own[f.mv === f.dir ? 'walkF' : 'walkB'], 13];
    if (s === 'move' && this.low) return [this.stride(f.mv === f.dir), 13];
    if (s === 'move') return [f.mv === f.dir ? POSE.walkF : POSE.walkB, 13];
    if (s === 'dash') return [own[f.dd === f.dir ? 'dashF' : 'dashB'] || (f.dd === f.dir ? POSE.dashF : POSE.dashB), 26];
    if (s === 'blocked') return [own.guard || POSE.guard, 30];
    if (s === 'ko' && fall) return [(this.kt || 0) < (fall.time || 0.52) ? fall.flung || this.rest : own.ko || this.rest, 9];
    return [
      own[s === 'crush' ? 'stun' : s] || POSE[{ hurt: 'hurt', stun: 'stun', crush: 'stun', ko: 'ko', guard: 'guard' }[s]] || this.rest,
      s === 'hurt' ? 38 : s === 'ko' ? 9 : 20,
    ];
  }
  update(dt, f, eye) {
    this.t += dt;
    const t = this.t,
      p = this.pose,
      [T0, k] = f ? this.target(f) : ((this.an = null), [this.show || this.rest, 10]),
      T =
        this.rig?.stoop && T0[0] > this.rig.stoop
          ? [this.rig.stoop, ...T0.slice(1)]
          : this.rig?.tall && T0 !== this.rest && !Object.values(this.gaits || {}).includes(T0)
            ? this.raised(T0)
            : T0,
      br = Math.sin(t * 2.6),
      live = !!this.an?.live,
      S = { p, v: this.vel };
    // a pose that has lost its numbers would hide the fighter for good: start it again from rest
    if (![...p, ...this.vel, ...this.sway.p, ...this.sway.v].every(Number.isFinite)) {
      for (let i = 0; i < p.length; i++) {
        p[i] = this.rest[i] ?? 0;
        this.vel[i] = 0;
      }
      this.sway.p.fill(0);
      this.sway.v.fill(0);
    }
    for (let i = 0; i < 11; i++) {
      const [w, z] = SPRING[i];
      spring(
        S,
        i,
        T[i],
        k * 1.75 * (live ? Math.max(1, w) : w) * (STYLE.ow ? 1.25 : 1),
        STYLE.ow ? (live ? 0.62 : z * 0.72) : live ? 0.9 : z,
        dt,
      );
    }
    // at ease nobody stands still: the weight rolls from side to side, the shoulders follow it and the hands follow the shoulders, each a little later. A move takes over from it
    const V = this.vel,
      ease = (this.ease =
        (this.ease ?? 1) +
        ((!f || (!this.an && !['sp', 'ko', 'hurt'].includes(f.st)) ? 1 : 0.15) - (this.ease ?? 1)) * (1 - Math.exp(-dt * 7))),
      roll = Math.sin(t * 1.25) * ease,
      roll2 = Math.sin(t * 1.25 - 0.7) * ease,
      gv = f ? (f.v || 0) * f.dir + (f.st === 'move' ? (f.mv || 0) * f.dir * 0.22 : 0) : 0;
    spring(this.sway, 0, soft(gv * 0.32, 0.24), 8, 0.5, dt);
    spring(this.sway, 1, soft(V[1] * 0.035, 0.16), 11, 0.5, dt);
    spring(this.sway, 2, soft((V[7] - V[4]) * 0.006, 0.14), 13, 0.55, dt);
    this.k.eye.value.copy(eye);
    this.k.flash.value = this.fl = Math.max(0, this.fl - dt * 9);
    // the whole body goes with the move: a turn, a leap, a dip of the horns, a lash of the tail
    const mx = this.an?.x,
      mu = this.an?.u || 0,
      up = Math.sin(mu * Math.PI);
    this.hop = (this.hop || 0) + ((mx?.hop || 0) * up - (this.hop || 0)) * (1 - Math.exp(-dt * 30));
    this.lash = (this.lash || 0) + (Math.min(1, up * (mx?.lash || 0)) - (this.lash || 0)) * (1 - Math.exp(-dt * 18));
    const spin = mx?.turn ? mx.turn * TAU * (mu * mu * (3 - 2 * mu)) : 0;
    this.body.rotation.z = spin;
    // knocked out, some are thrown: the blow lifts it off its feet, it turns over backwards in the air, lands on its back, bounces once and lies still
    const fall = this.own?.fall,
      kt = (this.kt = fall && f?.st === 'ko' ? (this.kt || 0) + dt : 0),
      air = Math.min(1, kt / (fall?.time || 0.52)),
      bump = clamp((kt - (fall?.time || 0.52)) / 0.3, 0, 1);
    this.flat = kt ? 1 - (1 - air) ** 2.2 : (this.flat || 0) * Math.exp(-dt * 6);
    this.body.rotation.y =
      (mx?.dip || 0) * up - (this.flat * (fall?.turn ?? 1) + (kt ? 0.1 * Math.sin(bump * Math.PI) : 0)) * (Math.PI / 2);
    this.body.position.z =
      this.hop +
      (fall?.lift || 0) * this.flat +
      (kt ? (fall.high ?? 3.4) * Math.sin(air * Math.PI) * (1 - air * 0.35) + (fall.bounce ?? 0.7) * Math.sin(bump * Math.PI) : 0);
    this.body.scale.setScalar(this.size);
    if (STYLE.ow) {
      // squash and stretch: long when it is going up or lunging, short and wide when it lands or is hit, and always the same amount of body
      const to = clamp(1 + this.vel[3] * 0.016 + Math.abs(this.vel[2]) * 0.006 - (f?.st === 'hurt' ? 0.1 : 0), 0.86, 1.16);
      this.long = (this.long ?? 1) + (to - (this.long ?? 1)) * (1 - Math.exp(-dt * 26)); // not .sq: the arena keeps its own squash under that name
      const w = 1 / Math.sqrt(this.long);
      this.body.scale.set(this.size * w, this.size * w, this.size * this.long);
    }
    // left foot ahead, right hand ahead
    const gait = (this.low?.gait || 0) * this.ease,
      c = this.chest;
    c.position.set(
      (f && f.D ? Math.min(p[2], f.D * (this.wear ? 0.35 : 0.32)) : p[2]) + Math.sin(t * 2.5) * 0.05 * ease,
      roll * 0.2,
      p[3] + (this.rig?.lift || 0) + br * 0.13 - Math.abs(roll) * 0.1 + (this.low?.bob || 0),
    );
    c.rotation.set(
      roll * 0.055 + this.sway.p[1],
      p[0] + this.sway.p[0] + br * 0.018,
      p[1] + roll2 * 0.07 + this.sway.p[2] + gait * 0.13,
      'ZYX',
    );
    this.head.rotation.set(
      Math.sin(t * 1.3) * 0.03 - roll2 * 0.05 - this.sway.p[1] * 0.8,
      p[10] - p[0] * 0.55 - this.sway.p[0] * 0.5 + Math.sin(t * 2.6 - 0.8) * 0.03,
      soft(-p[1] * 0.75 - soft(V[1] * 0.03, 0.2), 0.85) - roll2 * 0.05,
    );
    c.updateMatrix();
    if (this.low) track(this.low, this.body, this.root, dt);
    if (this.nk) this.crane(t, c);
    for (const A of this.arms) {
      const o = A.side < 0 ? 4 : 7,
        lag = A.side * 0.9,
        sp = Math.hypot(V[o], V[o + 1], V[o + 2]);
      a1.copy(A.sh).applyMatrix4(c.matrix);
      a2.set(
        p[o] + A.off[0] + Math.sin(t * 1.25 - 1.1 + lag) * 0.16 * ease - A.side * gait * 1.25,
        p[o + 1] + A.off[1] + roll2 * 0.16 + A.side * Math.min(0.9, sp * 0.012) * (live ? 0.4 : 1),
        p[o + 2] + A.off[2] + Math.sin(t * 2.6 - 0.9 + lag) * 0.17 * ease + Math.max(0, -A.side * gait) * 0.55,
      );
      /* a hand in flight swings wide: an arc, not a line */ if (A.lag) {
        A.at ||= a2.clone();
        A.at.lerp(a2, 1 - Math.exp(-A.lag * dt));
        a2.copy(A.at);
      }
      if (f && f.D && (f.M?.[f.st] || f.st === 'sp')) a2.x = Math.min(a2.x, (f.D - 0.2) / this.size);
      A.S ||= new V3();
      A.H ||= new V3();
      A.S.copy(a1);
      A.H.copy(a2);
    }
    this.part(c);
    if (this.rig?.paws && this.low) paws(this.low, this.arms.slice(0, 2), f, dt, this.rest);
    for (const A of this.arms) {
      a1.copy(A.S);
      a4.subVectors(A.H, A.S);
      const d = a4.length();
      a1.addScaledVector(a4, (0.22 * clamp(d / (A.u + A.f) - 0.55, 0, 0.5)) / Math.max(d, 0.01));
      a2.copy(A.H);
      this.solve(A, a1, a2); // the shoulder goes out after the reach
      // the wrist trails the hand and flicks through when it stops. Small: the cuff has to turn inside the bracer
      const o = A.side < 0 ? 4 : 7,
        W = (A.w ||= { p: [0, 0], v: [0, 0] });
      q.copy(A.hand.quaternion).invert();
      a4.set(V[o], V[o + 1], V[o + 2]).applyQuaternion(q);
      spring(W, 0, soft(a4.z * 0.016, 0.15), 17, 0.42, dt);
      spring(W, 1, soft(-a4.y * 0.016, 0.13), 17, 0.42, dt);
      q.setFromEuler(e1.set(0, W.p[0], W.p[1]));
      A.hand.quaternion.multiply(q);
      // knocked out and down, a wrist may go limp and let what the hand holds lie on the floor: own.fall.wrist = [right, left], each [x, y, z] in radians or null
      const lw = kt && fall?.wrist?.[A.side < 0 ? 0 : 1];
      if (lw) A.hand.quaternion.multiply(q.setFromEuler(e1.set(lw[0] * bump, lw[1] * bump, lw[2] * bump)));
      // a hand that is walked on lies as it does when standing at ease, however the forearm leans over it
      const paw = this.low?.paws?.[A.side < 0 ? 0 : 1];
      if (paw && this.rm && !A.lag) {
        if (!A.flat) {
          const T = this.rest,
            B = { side: A.side, u: A.u, f: A.f, up: new THREE.Group(), fo: new THREE.Group(), hand: new THREE.Group() };
          this.solve(B, A.sh.clone().applyMatrix4(this.rm), new V3(T[o], T[o + 1], T[o + 2]));
          A.flat = B.hand.quaternion;
        }
        A.hand.quaternion.slerp(A.flat, paw.k);
      }
    }
    if (this.rig) {
      this.drift(t, dt, f, p);
    }
    if (this.wings)
      for (const { W, s, moth } of this.wings) {
        const act = f && f.st === 'sp' ? 1 : 0,
          fl = Math.sin(t * (moth ? 5.5 : 3.2) + act * t * 9) * (moth ? 0.24 : 0.1);
        W.rotation.set(0, moth ? 0.1 : 0, moth ? Math.PI - s * (1.02 + fl) : -s * (0.75 + fl + act * 0.5));
        if (!moth) W.rotation.x = s * 0.25;
      }
    if (this.sword) {
      const s = f?.st,
        hot = s && f.M?.[s] && s !== 'sk',
        W = this.rig?.swing || SWING,
        g = hot ? W[1] : s === 'guard' || s === 'blocked' ? W[2] : s === 'sp' ? W[3] : W[0];
      this.sword.rotation.y += (g - this.sword.rotation.y) * (1 - Math.exp(-dt * (hot ? 26 : 12)));
      this.sword.rotation.x += ((s === 'guard' || s === 'blocked' ? -0.7 : 0) - this.sword.rotation.x) * (1 - Math.exp(-dt * 16));
    }
    if (this.cape)
      this.cape.forEach((g, i) => {
        g.rotation.y = 0.35 + p[0] * -0.7 + Math.sin(t * 3.4 + i * 0.8) * 0.1 + (f ? Math.min(0.8, Math.abs(f.v || 0) * 1.2) : 0);
      });
    if (this.gem) this.gem.rotation.x = t * 1.5;
    if (this.pearl)
      this.pearl.position.set(
        p[7] + 1.0,
        p[8] + Math.sin(t * 1.3) * 0.22 * (1 - (this.limp || 0)),
        p[9] + 2.0 + Math.sin(t * 2.2) * 0.22 * (1 - (this.limp || 0)),
      ); // it hangs over his open left hand
    if (this.petals)
      this.petals.forEach((g, i) => {
        g.rotation.y = 0.5 + Math.sin(t * 2.4 + i * 0.7) * 0.09 - (i % 3) * 0.18;
      });
    if (this.motes)
      this.motes.forEach((o, i) => {
        const u = (i / this.motes.length + t * (this.rise ? 0.35 : 0.12)) % 1,
          a = i * 2.39996 + t * (this.rise ? 0.5 : 1.1),
          r = 2.9 + (i % 3) * 0.5;
        o.position.set(Math.cos(a) * r, Math.sin(a) * r, this.rise ? 2.6 + u * 8 : 4.5 + Math.sin(u * TAU + i) * 2.6);
        o.scale.setScalar(this.rise ? Math.sin(u * Math.PI) + 0.05 : 0.7 + 0.3 * Math.sin(t * 4 + i));
      });
    if (this.coil && this.coilShape) {
      const n = this.coil.length,
        D = this.coilShape === 'dragon',
        pt = (u) =>
          D
            ? new V3(
                p[2] * (1 - u) * 0.6 - 0.7 - Math.sin(u * Math.PI) * 4.6 + Math.sin(u * 9 - t * 2.2) * 0.9 * u,
                Math.sin(u * 8.5 - t * 2) * (1.0 + u * 2.4),
                4.6 + Math.sin(u * Math.PI * 1.35) * 8.4 - u * 2.2,
              )
            : new V3(
                -0.9 - u * 4.6 + Math.sin(u * 5 - t * 3) * 0.5 * u,
                Math.sin(u * 4.2 - t * 2.6) * (0.3 + u * 2.2),
                4.3 - Math.sin(u * Math.PI) * 1.4 + u * u * (this.coilShape === 'fire' ? 5.5 : 2.4),
              );
      const lh = this.lash || 0,
        p0 = pt,
        pl = (u) => {
          const v = p0(u);
          v.x += lh * u * u * 8;
          v.y += lh * Math.sin(u * 3) * 3.4;
          return v;
        };
      this.coil.forEach((o, i) => {
        const u = i / (n - 1),
          a = pl(u),
          b = pl(u + 0.02);
        o.position.copy(a);
        o.rotation.set(0, -Math.atan2(b.z - a.z, Math.hypot(b.x - a.x, b.y - a.y)), Math.atan2(a.y - b.y, a.x - b.x), 'ZYX');
      });
    } else if (this.coil)
      this.coil.forEach((o, i) => {
        const u = i / 39,
          an = -t * 1.6 - u * 10.5,
          r = (0.8 + u * 1.9) * (1 + (this.lash || 0) * u * 1.3);
        o.position.set(Math.cos(an) * r * 0.9 + p[2] * (1 - u) * 0.6, Math.sin(an) * r * 0.9, 5.0 - u * 3.0 + Math.sin(t * 3 + i) * 0.08);
      });
    if (this.wyrm || this.rig?.chain?.kind === 'sky') {
      const F0 = f && f.st === 'sp' && f.spk === 'zephyrax' ? f.f : 0,
        up = F0 ? (F0 < 22 ? Math.sin((Math.min(1, F0 / 20) * Math.PI) / 2) : F0 < 32 ? 1 - ((F0 - 22) / 10) ** 2 : 0) : 0;
      this.air = (this.air || 0) + (up - (this.air || 0)) * (1 - Math.exp(-dt * 40));
      this.body.position.z = this.air * 5 + this.hop;
      if (this.wyrm) this.jaw.rotation.y = 0.3 + 0.1 * Math.sin(t * 1.9) + (F0 ? 0.35 : 0);
      for (const { w, s } of this.whisk || [])
        w.rotation.set(Math.sin(t * 2.3 + s) * 0.14, Math.sin(t * 1.7) * 0.1, s * Math.sin(t * 2.0 + s * 0.6) * 0.16);
      // chest, one and a half slow turns round the vortex, then out behind and up over its own shoulder
      if (!this.wyrm) {
        this.wh.uniforms.t.value = t;
        this.fx?.(t);
        return;
      }
      const W = (this.wp ||= {
          c: new THREE.CatmullRomCurve3(
            Array.from({ length: 13 }, () => new V3()),
            false,
            'centripetal',
          ),
          n: new V3(),
          b: new V3(),
          t: new V3(),
          m: new THREE.Matrix4(),
        }),
        P = W.c.points,
        sw = (i, k) => Math.sin(t * 1.5 - i * 0.75) * k;
      P[0].set(p[2] - 0.15, 0, p[3] - 1.0 + br * 0.12);
      P[1].set(p[2] * 0.6 - 0.35, 0.35, p[3] - 2.2);
      for (let i = 0; i < 7; i++) {
        const a = 2.5 + i * 1.32,
          R = 1.5 + i * 0.17;
        P[2 + i].set(Math.cos(a) * R + p[2] * 0.3 * (1 - i / 7), Math.sin(a) * R, 4.0 - i * 0.3 + sw(i, 0.07));
      }
      P[9].set(-4.1, 1.0 + sw(9, 0.25), 2.9);
      P[10].set(-5.3 + sw(10, 0.25), 0.4 + sw(10, 0.5), 5.6);
      P[11].set(-4.2 + sw(11, 0.5), -0.3 + sw(11, 0.7), 8.6);
      P[12].set(-5.0 + sw(12, 0.9), sw(12, 1), 11.2 + sw(12, 0.3));
      W.c.updateArcLengths();
      W.n.set(-1, 0, 0);
      this.wyrm.forEach((g, i) => {
        const u = i / (this.wyrm.length - 1);
        W.c.getPointAt(u, g.position);
        W.c.getTangentAt(u, W.t);
        W.n.addScaledVector(W.t, -W.n.dot(W.t)).normalize();
        W.b.crossVectors(W.t, W.n);
        W.m.makeBasis(W.n, W.b, W.t);
        g.quaternion.setFromRotationMatrix(W.m);
      });
    }
    if (this.tail || this.rig?.chain?.kind === 'sting') {
      const sting = this.an?.x?.tail,
        st = f && (f.st === 'sp' || sting),
        hit = st && (sting ? this.an.live : f.f > 10 && f.f < 26),
        tx = hit ? Math.min(13.2, (f.D || 12) + 0.4) : st ? -2.2 : 2.8 + Math.sin(t * 1.7) * 0.4,
        tz = hit ? 6.4 : 11.6 + br * 0.3;
      this.tt ||= [3, 11];
      const g = 1 - Math.exp(-(hit ? 46 : 9) * dt);
      this.tt[0] += (tx - this.tt[0]) * g;
      this.tt[1] += (tz - this.tt[1]) * g;
      const B = [[p[2] - 0.6, 4.4], [-5.2, 5.2], [-3.8, 14.2], this.tt],
        bz = (u, j) => (1 - u) ** 3 * B[0][j] + 3 * (1 - u) ** 2 * u * B[1][j] + 3 * (1 - u) * u * u * B[2][j] + u ** 3 * B[3][j];
      this.tail?.forEach((o, i) => {
        const u = (i + 0.6) / 12.6,
          e = 0.02;
        o.position.set(bz(u, 0), Math.sin(t * 2 + i * 0.4) * 0.12, bz(u, 1));
        const dx = bz(Math.min(1, u + e), 0) - bz(u - e, 0),
          dz = bz(Math.min(1, u + e), 1) - bz(u - e, 1);
        o.rotation.set(0, Math.atan2(dx, dz), 0);
      });
    }
    this.wh.uniforms.t.value = t;
    this.vortex.position.x = p[2] * 0.3;
    if (this.plume) this.plume.rotation.y = Math.sin(t * 4) * 0.06;
    this.fx?.(t);
  }
  // a long neck: each joint takes a share of the turn of the head, and a slow wave runs up it. The head rides on the end
  crane(t, c) {
    const n = this.nk.length,
      V = this.vel,
      end = (this.nkEnd ||= new V3(this.rig.head[0], 0, this.rig.head[1])),
      w = this.rig.sway ?? 1,
      at = a4.copy(this.nk[0].at);
    q2.copy(this.head.quaternion);
    this.nk.forEach((g, i) => {
      const k = (i + 1) / (n + 1);
      q.identity().slerp(q2, k * 0.8);
      e1.set(
        Math.sin(t * 1.1 - i * 0.7) * 0.035 * w,
        Math.sin(t * 1.6 - i * 0.8) * 0.03 * w - soft(V[2] * 0.012, 0.16) * (1 - k),
        Math.sin(t * 0.9 - i * 0.6) * 0.04 * w - soft(V[1] * 0.02, 0.14) * (1 - k),
      );
      q.multiply(a5q.setFromEuler(e1));
      g.position.copy(at).applyMatrix4(c.matrix);
      g.quaternion.copy(c.quaternion).multiply(q);
      a5.subVectors(i < n - 1 ? this.nk[i + 1].at : end, g.at).applyQuaternion(q);
      at.add(a5);
    });
    this.head.position.copy(at);
  }
  // hands keep out of each other, and out of the face
  part(c) {
    const [A, B] = this.arms;
    if (!A || !B || !this.rig) return;
    const R = this.rig,
      r = R.hr || R.r2 * 0.8,
      face = R.face || [[0.2, 0, 0.2, (R.gear?.head?.r || 0.9) * 0.9]];
    this.head.updateMatrix();
    for (const Q of this.arms)
      if (!Q.lag)
        for (const [x, y, z, s] of face) {
          a4.set(x, y, z).applyMatrix4(this.head.matrix).applyMatrix4(c.matrix);
          a5.subVectors(Q.H, a4);
          const d = a5.length(),
            n = s + r;
          if (d < n) {
            a5.y += Q.side * 0.35 * n;
            a5.normalize();
            Q.H.addScaledVector(a5, n - d);
          }
        }
    a5.subVectors(B.H, A.H);
    const d = a5.length(),
      n = r * 2;
    if (d < n) {
      a5.y += 0.3 * n;
      a5.normalize().multiplyScalar((n - d) / 2);
      B.H.add(a5);
      A.H.sub(a5);
    }
  }
  solve(A, S, H) {
    dir.subVectors(H, S);
    let d = dir.length();
    const mx = (A.u + A.f) * 1.32,
      st = Math.max(1, (d / (A.u + A.f)) * 1.002);
    if (d > mx) {
      dir.multiplyScalar(mx / d);
      d = mx;
    }
    const u = A.u * st,
      f = A.f * st,
      c = Math.min(1, Math.max(-1, (u * u + d * d - f * f) / (2 * u * d))),
      h = Math.sqrt(1 - c * c) * u;
    dir.normalize();
    a3.set(-0.55, A.side * 0.75, -0.65);
    a3.addScaledVector(dir, -a3.dot(dir)).normalize();
    el.copy(S)
      .addScaledVector(dir, u * c)
      .addScaledVector(a3, h); // elbows down, out and back
    this.aim(A.up, S, el, a3, st);
    A.hand.position.copy(S).addScaledVector(dir, d);
    this.aim(A.fo, el, A.hand.position, a3, st);
    const z = m4.elements;
    dir.subVectors(A.hand.position, el).normalize();
    a2.set(0, 0, 1);
    a2.addScaledVector(dir, -a2.dot(dir));
    if (a2.lengthSq() < 0.02) a2.set(-1, 0, 0);
    a2.normalize();
    a1.crossVectors(a2, dir);
    m4.makeBasis(dir, a1, a2);
    A.hand.quaternion.setFromRotationMatrix(m4);
  }
  aim(g, a, b, pole, st) {
    const z = new V3().subVectors(b, a).normalize(),
      x = new V3().copy(pole).addScaledVector(z, -pole.dot(z)).normalize(),
      y = new V3().crossVectors(z, x);
    m4.makeBasis(x, y, z);
    g.quaternion.setFromRotationMatrix(m4);
    g.position.copy(a);
    g.scale.set(1, 1, st);
  }
  // walking for those with real legs: their own stance, leaning into it, hands a little up. The arms swing from the legs, in update()
  stride(on) {
    const k = on ? 'on' : 'off',
      S = (this.gaits ||= {});
    if (S[k]) return S[k];
    const r = this.rest,
      w = on ? POSE.walkF : POSE.walkB,
      o = r.map((v, i) => (i > 3 && i < 10 ? v * 0.72 + w[i] * 0.28 : v));
    o[0] += on ? 0.12 : -0.14;
    o[2] += on ? 0.3 : -0.3;
    o[3] -= 0.12;
    return (S[k] = o);
  }
  // long legs: every shared pose, stood that much higher so the feet stay out of the floor
  raised(T) {
    const o = (this.high_ ||= []),
      h = this.rig.tall;
    for (let i = 0; i < T.length; i++) o[i] = T[i] + (i === 3 || i === 6 || i === 9 ? h : 0);
    return o;
  }
  pose_(n) {
    this.show = n === 'idle' ? this.rest : POSE[n] || this.rest;
  }
  dispose(r) {
    const own = Object.values(SCULPT).flatMap((o) => Object.values(o));
    this.root.traverse((o) => {
      if (o.geometry && !o.geometry.userData.kept && !own.includes(o.geometry)) o.geometry.dispose();
    });
    this.sk?.skeleton.dispose();
    for (const m of [...new Set([...Object.values(this.k), this.wh])]) if (m?.isMaterial) shed(m, r);
  }
}
export { put, POSE };
