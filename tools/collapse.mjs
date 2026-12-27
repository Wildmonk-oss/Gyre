// Cuts away part of a building's base and logs how it comes down. Run: node tools/collapse.mjs
import {World} from '../showcases/drive/world.js';import {makeMap} from '../showcases/drive/maps.js';import {PRESETS,clone} from '../engine/parts.js';
const run=(id,pick,cut,label,T=14)=>{const m=makeMap(id);const w=new World(m,clone(PRESETS[0]));w.T.x[0]=w.T.x[1]=-m.L*.45;const si=pick(m,w),b=w.bodies.find(b=>b.fixed&&b.st===si),n0=b.list.length;let k=0;for(const c of [...b.list]){const i=w.cI[c*3],j=w.cI[c*3+1],z=w.cI[c*3+2];if(cut(i,j,z,b)){w.crush(c,b,0,0,0);k++}}
let out=`${label}: ${m.structs[si].mat} ${m.structs[si].n} cells ${n0} cut ${k}\n`;const big=[];let mx=0;const N=Math.round(T/m.dt);for(let i=0;i<N;i++){w.step({x:0,y:0});mx=Math.max(mx,w.awake.length);if((i+1)%Math.round(1/m.dt)===0){const L=w.awake.map(b=>b.list.length).sort((a,b)=>b-a).slice(0,5);const t=w.awake.filter(b=>b.g).sort((a,b)=>b.list.length-a.list.length)[0];out+=`${((i+1)*m.dt).toFixed(0)}s stand ${b.used?b.list.length:0} awake ${w.awake.length} big ${L} ${t?'lean '+(Math.acos(t.R[8])*57.3).toFixed(0)+'° z '+t.x[2].toFixed(0)+' vz '+t.v[2].toFixed(0):''} rub ${w.live} pile ${w.hmax.toFixed(1)}\n`}w.ev.length=w.moved.length=w.rNew.length=0}
let bn=0;for(const q of w.bodies)if(q.used&&!q.fixed&&q.g)bn++;console.log(out+'chunks left '+bn+' maxawake '+mx)};
const tall=(st)=>(m)=>m.structs.map((s,i)=>[s,i]).filter(([s])=>s.mat===st).sort((a,b)=>b[0].n[2]-a[0].n[2])[0][1];
run('city',tall('rc'),(i,j,k)=>k<1&&i<2,'two columns of bays out');
run('city',tall('rc'),(i,j,k,b)=>k<2&&i<b.nx*.6,'60% of two floors out');
run('city',tall('steel'),(i,j,k,b)=>k<2&&i<b.nx*.6,'steel 60%');
run('city',tall('brick'),(i,j,k,b)=>k<1&&i<b.nx*.5,'brick half');
run('castle',(m)=>m.structs.map((s,i)=>[s,i]).filter(([s])=>s.n[0]===9&&s.n[1]===9)[0][1],(i,j,k,b)=>k<3&&i<5,'round tower half');
