// 별 네 개, 다섯 개 맵이 함께 쓰는 것: 하늘에 뜬 길의 몸통, 가장 넓은 빈자리 찾기, 솜사탕 뭉치, 별사탕, 떠다니는 풍선
import * as T from '../../vendor/three.module.min.js';
import {put,sp,cy,tor,cap,brick,turn,lump,fuse,cl,seeded} from './clay.js';
import * as X from './props.js';
export const TAU=6.28319;
export const mixer=(a,b)=>{const A=new T.Color(a),B=new T.Color(b),c=new T.Color();return k=>c.copy(A).lerp(B,cl(k,0,1))};
// 떠 있는 길: 윗면 가장자리와 배처럼 둥근 아랫면. top과 low는 색
export function slab({strip,M,EDGE,HALF,CUTS,gap},top,low){const m=M({side:2},true),t=new T.Color(top),l=new T.Color(low),draw=(H,E,o)=>{const W=E+1.7;for(const s of[-1,1]){const A=[[s*H,.03],[s*W,.03]];strip(s<0?A.reverse():A,m,{color:(q,c)=>c.copy(t),...o})}strip([[-W,.03],[-W-.5,-.8],[-W+.6,-2.4],[-W*.5,-3.6],[0,-4],[W*.5,-3.6],[W-.6,-2.4],[W+.5,-.8],[W,.03]].reverse(),m,{color:(q,c,j)=>c.copy(t).lerp(l,[0,.35,.8,1,1,1,.8,.35,0][j]),...o})};
  draw(HALF+.8,EDGE,{skip:gap});for(const c of CUTS)draw(c.half+.5,c.half+1,{on:c})}
// 길에서 멀리 떨어진 빈자리를 넓은 곳부터 n개. [x, z, 반지름, 가까운 길의 높이]
export function roomy({near,used},n,min,max,box=250){const l=[],out=[];for(let x=-box;x<=box;x+=11)for(let z=-box;z<=box;z+=11){const[d,y]=near(x,z);if(d>min)l.push([x,z,d,y])}l.sort((a,b)=>Math.min(b[2],max+20)-Math.hypot(b[0],b[1])*.12-Math.min(a[2],max+20)+Math.hypot(a[0],a[1])*.12);
  for(const[x,z,d,y]of l){if(out.length>=n)break;const r=Math.min(max,d,...out.map(p=>Math.hypot(p.x-x,p.z-z)-p.r),...used.map(p=>Math.hypot(p.x-x,p.z-z)-p.w));if(r<min*.72)continue;out.push({x,z,r,y});used.push({x,z,w:r*.8})}return out}
// 솜사탕 뭉치. 크기 1이 반지름 1쯤
export function fluff(a,b,seed=1,fine=3){const r=seeded(seed*97+3),c=mixer(b,a),L=[];for(let i=0;i<7;i++){const t=i/6*TAU,R=i==6?0:.62;L.push([put(lump(.55+r()*.22,fine,.13,3.1,r()*9),Math.cos(t)*R,(i==6?.28:0)+(r()-.5)*.2,Math.sin(t)*R*.85),(x,y,z,n)=>c(.42+.5*n+.18*Math.sin(x*9)*Math.sin(y*8)*Math.sin(z*9))])}return fuse(L)}
// 별사탕: 둥근 몸에 뿔이 돋은 사탕
export function sugar(col,r=1){const c=mixer(col,'#ffffff'),d=[];for(let i=0;i<20;i++){const y=1-(i+.5)/10,a=i*2.4,q=Math.sqrt(1-y*y);d.push([Math.cos(a)*q,y,Math.sin(a)*q])}const g=new T.IcosahedronGeometry(1,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let k=0;for(const[a,b,e]of d)k=Math.max(k,(a*x+b*y+e*z-.84)/.16);k=Math.max(0,k);k=.76+.3*k*k*(3-2*k);p.setXYZ(i,x*k*r,y*k*r,z*k*r)}g.computeVertexNormals();return fuse([[g,(x,y,z)=>c((Math.hypot(x,y,z)/r-.76)*2.2)]])}
// 다섯 갈래 별
export function star(R=1,t=.35){const s=new T.Shape();for(let i=0;i<10;i++){const a=i/10*TAU+Math.PI/2,q=i%2?R*.52:R;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}s.closePath();return new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:true,bevelThickness:.16*R,bevelSize:.14*R,bevelSegments:4}).translate(0,0,-t/2)}
// 하늘을 떠다니는 풍선. step(시각)을 부르면 둥실거린다
export function balloons({S,glossy,matte,near},l){const a=l.map(([c,d,x,y,z,s],i)=>{const g=new T.Group(),[q,w]=X.balloon(c,d);g.add(new T.Mesh(q,glossy),new T.Mesh(w,matte));g.position.set(x,y,z);g.scale.setScalar(s);S.add(g);/* 바구니가 달리는 사람의 눈앞에 걸리지 않게 */w.computeBoundingBox();const[far,road]=near(x,z);if(far<45)y=Math.max(y,road+25-w.boundingBox.min.y*s);return{g,y,i}});return t=>{for(const b of a){b.g.position.y=b.y+Math.sin(t*.4+b.i*2)*3;b.g.rotation.y=t*.08+b.i}}}
// 나를 따라다니며 떠도는 알갱이(눈, 거품, 불티). rise는 1초에 오르는 높이
export function drift({S,rich,calm,O},geo,m,n,{rise=1,box=60,high=20,low=-2,sway=1,s0=.6,s1=1.3}={}){if(calm)return()=>{};n=rich?n:n/3|0;const o=new T.InstancedMesh(geo,m,n),f=Array.from({length:n},(_,i)=>[i*37.7%box,i*13.31%high,i*23.9%box,i*1.7%6.28]);o.frustumCulled=false;S.add(o);
  return(dt,t,me,on=true)=>{o.visible=on;if(!on||!me)return;f.forEach((p,i)=>{p[1]=((p[1]+rise*dt*(.7+p[3]*.1))%high+high)%high;const x=p[0]+Math.sin(t*.8+p[3])*sway,z=p[2]+Math.cos(t*.6+p[3])*sway,w=(a,b)=>b+((a-b)%box+box*1.5)%box-box/2;O.position.set(w(x,me.x),me.y+low+p[1],w(z,me.z));O.rotation.set(t+p[3],p[3],0);O.scale.setScalar(s0+(s1-s0)*(i%7)/6);O.updateMatrix();o.setMatrixAt(i,O.matrix)});o.instanceMatrix.needsUpdate=true}}
