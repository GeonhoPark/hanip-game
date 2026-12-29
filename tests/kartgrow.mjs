// 한입 레이스의 보통, 어려움 길을 짓는 도구. 쉬움 길(track.js의 MAP)을 군데군데 늘여 굽이를 만들고, 겹치지 않는지 확인한 뒤 점프대, 지름길 따위를 놓아 games/kart/roads.js에 적는다.
// 길을 새로 짓고 싶을 때만 돌린다: node kartgrow.mjs [맵] [첫 씨앗] [씨앗 수] (모든 맵이면 맵 없이). 다시 지으면 예전 기록과 견줄 수 없으니 함부로 돌리지 않는다
import fs from 'fs';import {MAP,create,wrap} from '../games/kart/track.js';
const FILE=new URL('../games/kart/roads.js',import.meta.url),rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// 맵마다 [보통, 어려움]: len 길이, big 바탕을 넓히는 정도, parts 늘일 곳의 수, 나머지는 장치의 수. box는 길이 넘지 않을 자리
const PLAN={
 picnic:[{len:1300,big:1.1,parts:5,cuts:1,jumps:1},{len:1700,big:1.2,parts:9,cuts:2,jumps:2,rollers:2}],
 ice:[{len:1400,big:1.1,parts:5,jumps:1,slick:4},{len:1850,big:1.2,parts:9,cuts:1,jumps:2,slick:6,rollers:2}],
 kitchen:[{len:1450,big:1.15,parts:5,cuts:1,rollers:4},{len:2050,big:1.3,parts:9,cuts:2,jumps:1,rollers:6}],
 volcano:[{len:1750,big:1.08,parts:5,cuts:1,jumps:2,rollers:3},{len:2300,big:1.1,parts:9,cuts:2,jumps:3,rollers:5}],
 cloud:[{len:1850,big:1.08,parts:5,cuts:1,jumps:3},{len:2400,big:1.1,parts:9,cuts:2,jumps:4,rollers:3}],
 galaxy:[{len:2150,big:1.06,parts:5,cuts:1,jumps:4,rollers:3},{len:2620,big:1.02,parts:9,cuts:2,jumps:5,rollers:5}],
 sea:[{len:2120,big:1.06,parts:5,cuts:1,jumps:3,rollers:3},{len:2480,big:1,parts:9,cuts:2,jumps:4,rollers:5}]};
const BOX=255,ROUND=290,KEEP={sea:[[0,-14,64]]},RISE=9.6,TALL=['picnic','ice','volcano','cloud'];
function grow(id,plan,seed){const M=MAP[id],B=create(id),R=rng(seed),E=M.edge,N0=B.N,D=E*2+7,MINR=E+7,pin=[[-60,62],...B.WARPS.map(([a,b])=>[a-28,b+28])],pinned=i=>pin.some(([a,b])=>{const m=(a+b)/2,q=i-m-Math.round((i-m)/N0)*N0;return Math.abs(q)<=(b-a)/2});
  const X=B.P.map(p=>p.x),Z=B.P.map(p=>p.z),cx=id=='sea'?0:(Math.min(...X)+Math.max(...X))/2,cz=id=='sea'?-14:(Math.min(...Z)+Math.max(...Z))/2;
  const low=Math.min(...B.P.map(p=>p.y));let Q=[];for(let i=0;i<N0-4;i+=8){const p=B.P[i];Q.push({x:cx+(p.x-cx)*plan.big,y:low+(p.y-low)*(TALL.includes(id)?plan.parts>6?1.3:1.15:1),z:cz+(p.z-cz)*plan.big,u:i/N0,f:pinned(i)})}
  const STEP=8*plan.big,rest=u=>{const d=q=>{q=Math.abs(u-q)%1;return Math.min(q,1-q)};return hot.reduce((v,[c,w])=>v+Math.exp(-((d(c)/w)**2)),0)};
  const loose=Q.filter(p=>!p.f).map(p=>p.u),hot=[];for(let t=0;hot.length<plan.parts&&t<4000;t++){const u=loose[Math.floor(R()*loose.length)];if(hot.every(([c])=>{const d=Math.abs(c-u)%1;return Math.min(d,1-d)>.55/plan.parts}))hot.push([u,.02+R()*.03])}
  const w1=R()*9,w2=R()*9;let len=0;const size=()=>{len=0;Q.forEach((p,i)=>{const q=Q[(i+1)%Q.length];p.l=Math.hypot(q.x-p.x,q.z-p.z);len+=Math.hypot(p.l,q.y-p.y)})};size();for(const p of Q)p.L=p.l;
  const steps=3600;for(let t=0;t<steps;t++){const n=Q.length,F=Q.map(()=>[0,0]),more=t<steps*.8&&len<plan.len*.94&&Q.reduce((a,p)=>a+p.L,0)<plan.len*1.2;const calm=t>steps*.8;if(calm)for(const p of Q)if(!p.f)p.L+=(p.l-p.L)*.012;
    Q.forEach((p,i)=>{const q=Q[(i+1)%n];if(more&&!p.f)p.L*=1+(plan.parts>6?.005:.0035)*Math.min(1.2,.18+rest(p.u));const dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1,k=(l-p.L)/l*.32;F[i][0]+=dx*k;F[i][1]+=dz*k;F[(i+1)%n][0]-=dx*k;F[(i+1)%n][1]-=dz*k});
    // 급한 굽이는 편다
    for(let i=0;i<n;i++)for(const s of[1,2,3]){const a=Q[(i-s+n)%n],b=Q[(i+s)%n],p=Q[i],mx=(a.x+b.x)/2-p.x,mz=(a.z+b.z)/2-p.z,sag=Math.hypot(mx,mz),h=Math.hypot(a.x-b.x,a.z-b.z)/2,r=(h*h+sag*sag)/(2*sag||1),k=r<MINR?.4:r<MINR*1.4?(calm?.16:.12):.012;F[i][0]+=mx*k;F[i][1]+=mz*k;for(const o of[(i-s+n)%n,(i+s)%n]){F[o][0]-=mx*k/2;F[o][1]-=mz*k/2}}
    // 다른 구간과는 떨어진다. 다리처럼 위아래로 지나는 곳은 괜찮다
    const A=[0];for(let i=0;i<n;i++)A.push(A[i]+Q[i].l);const T=A[n];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=Q[i],b=Q[j],dx=b.x-a.x,dz=b.z-a.z;if(Math.abs(dx)>D||Math.abs(dz)>D)continue;const d=Math.hypot(dx,dz)||.01,s=Math.min(A[j]-A[i],T-A[j]+A[i]);if(s<58||d>D||id=='cloud'&&Math.abs(a.y-b.y)>RISE)continue;const k=(D-d)/d*.16;F[i][0]-=dx*k;F[i][1]-=dz*k;F[j][0]+=dx*k;F[j][1]+=dz*k}
    Q.forEach((p,i)=>{if(p.f)return;for(const[x,z,r]of KEEP[id]||[]){const d=Math.hypot(p.x-x,p.z-z)||1;if(d<r){F[i][0]+=(p.x-x)/d*(r-d)*.2;F[i][1]+=(p.z-z)/d*(r-d)*.2}}{const d=Math.hypot(p.x,p.z);if(d>ROUND-8)for(const[k,c]of[[0,'x'],[1,'z']])F[i][k]-=p[c]/d*(d-ROUND+8)*.3}for(const[k,c]of[[0,'x'],[1,'z']])if(Math.abs(p[c])>BOX-8)F[i][k]-=Math.sign(p[c])*(Math.abs(p[c])-BOX+8)*.3;
      if(more){F[i][0]+=(plan.parts>6?.3:.18)*Math.sin(p.u*61+w1)*Math.sin(t*.01+w2);F[i][1]+=(plan.parts>6?.3:.18)*Math.cos(p.u*53+w2)*Math.cos(t*.012+w1)}const m=Math.hypot(...F[i]),k=m>1.4?1.4/m:1;p.x+=F[i][0]*k;p.z+=F[i][1]*k});
    size();if(t%4==0){for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length];if(p.L>STEP*1.5&&!(p.f&&q.f)){p.L/=2;Q.splice(i+1,0,{x:(p.x+q.x)/2,y:(p.y+q.y)/2,z:(p.z+q.z)/2,u:q.u<p.u?((p.u+q.u+1)/2)%1:(p.u+q.u)/2,L:p.L,f:false});i++}}size()}}
  return{Q,len,B}}
const round=(v,n=1)=>+v.toFixed(n);
// 자리들이 시험(kart.mjs)과 같은 잣대를 넘는지. 넘으면 '', 아니면 까닭
export function sound(t,strict=1,bridge=t.id=='cloud'){const{N,P,EDGE,dir}=t;let r=1e9,m=1e9;for(let i=0;i<N;i++){const a=Math.abs(wrap(dir(i).h-dir(i+6).h));if(a)r=Math.min(r,6/a)}if(r<EDGE+2)return'급한 굽이 '+r.toFixed(1);
  for(let i=0;i<N;i+=3)for(let j=i+60;j<N;j+=3)if(N-(j-i)>60&&(!bridge||Math.abs(P[i].y-P[j].y)<9))m=Math.min(m,Math.hypot(P[i].x-P[j].x,P[i].z-P[j].z));if(m<EDGE*2+2+strict)return'겹침 '+m.toFixed(1);const u=Math.max(...P.map((_,i)=>Math.abs(dir(i).up)));return u>.19?'가파름 '+u.toFixed(2):P.some(p=>Math.max(Math.abs(p.x),Math.abs(p.z))>BOX+4||Math.hypot(p.x,p.z)>ROUND+4)?'너무 넓음':''}
function devices(id,M,plan,B,seed){const R=rng(seed+77),t=create(id,M),{N,P,dir,EDGE,HALF}=t,gapOf=(a,b)=>{const d=((a-b)%N+N)%N;return Math.min(d,N-d)},busy=[],free=(i,r)=>busy.every(([a,b])=>{const m=(a+b)/2;return gapOf(i,m)>(b-a)/2+r}),bend=(a,b)=>{let m=0;for(let i=a;i<b;i+=4)m=Math.max(m,Math.abs(wrap(dir(i).h-dir(a).h)));return m},u=i=>round(((i%N+N)%N)/N,4);
  // 쉬움 길에 있던 굴은 그 자리를 따라 옮긴다
  const move=v=>{let b=0,m=9;for(const q of M.mark){const d=Math.abs(q[0]-v);if(d<m){m=d;b=q}}let a=M.mark.filter(q=>q[0]<=v).at(-1),c=M.mark.find(q=>q[0]>v)||[1,1];return a[1]+(c[1]-a[1])*(v-a[0])/(c[0]-a[0]||1)};const O=MAP[id];
  M.warps=O.warps?.map(l=>l.map(v=>round(move(v),4)));for(const[a,b]of M.warps||[])busy.push([a*N-24,b*N+24]);
  M.jumps=[];if(M.slick0)busy.push(M.slick0.map(v=>v*N));busy.push([-50,34]);
  // 위아래로 겹치는 곳에는 아무것도 놓지 않는다
  const crossed=i=>{for(let j=0;j<N;j+=4)if(gapOf(i,j)>60&&Math.hypot(P[i].x-P[j].x,P[i].z-P[j].z)<EDGE*2+2)return true;return false},cross=P.map((_,i)=>i%6?null:crossed(i)),over=i=>cross[Math.floor(((i%N+N)%N)/6)*6];
  // 지름길: 큰길보다 짧고, 다른 길과 겹치지 않고, 너무 짧게 질러가지 않는 것
  M.cuts=[];if(plan.cuts){const l=[];for(let a=0;a<N;a+=12)for(let b=a+100;b<Math.min(N-30,a+380);b+=12){if(a<50||(M.warps||[]).some(w=>w[1]*N>a-30&&w[0]*N<b+30))continue;const d=Math.hypot(P[a].x-P[b].x,P[a].z-P[b].z);if(d<66||d>b-a-26||!free((a+b)/2,(b-a)/2+4)&&!busy.every(([x,y])=>{const m=(x+y)/2;return gapOf(a,m)>(y-x)/2+30&&gapOf(b,m)>(y-x)/2+30}))continue;for(const s of[1,-1])for(const e of[1,-1])for(const k of[.3,.42,.55])l.push([a,b,s,e,k,d])}
    const good=[];for(const[a,b,s,e,k]of l){const half=HALF>12.6?6:5.5,L=quick(t,a,b,s,e,k,half,M);if(L)good.push([[u(a),u(b),s,e,half,k],Math.abs(b-a-L-62)+R()*22,(a+b)/2,b-a])}
    good.sort((a,b)=>a[1]-b[1]);let left=60;for(const g of good){if(M.cuts.length>=plan.cuts||!left)break;if(M.cuts.some(c=>{const m=(c[0]+c[1])/2*N,w=(c[1]-c[0])*N;return gapOf(m,g[2])<(w+g[3])/2+60}))continue;left--;const T=create(id,{...M,cuts:[g[0]]});if(cutOk(T,T.CUTS[0]))M.cuts.push(g[0])}M.cuts.sort((a,b)=>a[0]-b[0]);for(const c of M.cuts){busy.push([c[0]*N-26,c[0]*N+50],[c[1]*N-50,c[1]*N+26])}}
  const inCut=i=>M.cuts.some(c=>i>c[0]*N-10&&i<c[1]*N+10);
  // 점프대는 곧고 평평한 곳에
  {const l=[];for(let i=60;i<N-90;i+=4){const len=34,b=bend(i-26,i+len+30);if(b<.42&&free(i+len/2,len/2+24)&&!over(i)&&!over(i+17)&&!over(i+34)&&Math.abs(dir(i).up)<.1&&!inCut(i)&&(id!='kitchen'||Math.min(P[i].y,P[i+len].y)>5))l.push([i,b+R()*.25])}l.sort((a,b)=>a[1]-b[1]);for(const[i]of l){if(M.jumps.length>=(plan.jumps||0))break;if(M.jumps.some(j=>gapOf(j[0]*N,i)<170))continue;M.jumps.push([u(i),34,5]);busy.push([i-20,i+48])}M.jumps.sort((a,b)=>a[0]-b[0])}
  const lay=(n,r,ok,put,w=0)=>{const l=[];for(let k=0;k<n;k++){const c=(k+.55)/n*N;let best=null,m=1e9;for(let d=0;d<N/n*.75;d+=3)for(const s of[1,-1]){const i=Math.round(((c+d*s)%N+N)%N);if(d<m&&free(i,r)&&!over(i)&&ok(i)){m=d;best=i}}if(best!=null){busy.push([best-w,best+w]);l.push(put(best,k))}}return l.sort((a,b)=>(a[0]??a)-(b[0]??b))};
  M.rollers=lay(plan.rollers||0,20,i=>bend(i-18,i+30)<.6&&i<N-40,(i,k)=>[u(i),k%2?1:1.15],16).flatMap(([a,v])=>[[a,v],[round(a+15/N,4),round(2.15-v,2)]]);
  M.slick=id=='galaxy'?[M.slick0]:lay(plan.slick||0,40,i=>true,(i,k)=>[u(i-34),u(i+34)]).filter(([a,b])=>b>a);if(id=='ice')for(let k=busy.length-1;k>=0&&busy[k][0]==busy[k][1];k--)busy.pop();delete M.slick0;
  M.gifts=lay(Math.round(N/185),14,i=>i>40&&i<N-30,i=>u(i),2);M.pads=lay(Math.round(N/215),16,i=>bend(i-6,i+34)<.55&&i>30&&i<N-30,(i,k)=>[u(i),[3,-3,0,2,-2][k%5]],5);return M}
// 지름길을 어림으로 그어 보고 쓸 만하면 길이를 준다
const quick=(t,a,b,s,e,k,half,M)=>{const{N,P,EDGE,HALF}=t,A=t.spot(a,s*M.half*.45),B=t.spot(b,e*M.half*.45),d=A.distanceTo(B),l=d*k,f=t.dir(a),g=t.dir(b),C=[[A.x,A.z],[A.x+f.x*l,A.z+f.z*l],[B.x-g.x*l,B.z-g.z*l],[B.x,B.z]];if(d>b-a-30||Math.abs(A.y-B.y)/d>.2)return 0;const Q=[];for(let i=0;i<=40;i++){const v=i/40,w=1-v,c=[w*w*w,3*w*w*v,3*w*v*v,v*v*v];Q.push([0,1].map(n=>C.reduce((q,p,j)=>q+p[n]*c[j],0)))}let L=0,h=null;for(let i=0;i<40;i++){const x=Q[i+1][0]-Q[i][0],z=Q[i+1][1]-Q[i][1],m=Math.hypot(x,z),q=Math.atan2(x,z);if(h!=null&&Math.abs(wrap(q-h))/m>1/(half+4))return 0;h=q;L+=m}if(L>b-a-30||L<64||b-a-L>120)return 0;
  for(let j=0;j<=40;j+=2)for(let i=0;i<N;i+=6){const q=Math.hypot(P[i].x-Q[j][0],P[i].z-Q[j][1]);if(i>a-50&&i<b+50?j>13&&j<27&&q<HALF+half+7:q<EDGE+half+8)return 0}return L};
function cutOk(t,c){const{N,P,EDGE,HALF,at,locate,spot}=t;if(!(c.L<c.b-c.a-30&&c.L>64&&c.b-c.a-c.L<120))return false;if(!c.F.every(f=>Math.abs(f.up)<.22)||!c.F.every((f,j)=>j+6>c.L||Math.abs(wrap(f.h-c.F[j+6].h))<6/(c.half+4)))return false;
  for(let j=0;j<=c.L;j+=3)for(let i=0;i<N;i+=4){const q=c.at(j),p=P[i],d=Math.hypot(p.x-q.x,p.z-q.z),mine=i>c.a-50&&i<c.b+50;if(mine?(j>c.L*.32&&j<c.L*.68&&d<HALF+c.half+7):(d<EDGE+c.half+8))return false}
  // 시험과 똑같이 달려 본다
  let l=locate(...(p=>[p.x,p.z])(spot(c.a-3,0)),c.a-3),n=0,was=l.p;for(let j=0;j<=c.L+30;j++){const q=j<=c.L?c.at(j):spot(c.b+j-c.L,0);l=locate(q.x,q.z,l.i,10,18,l.d);if(l.d>500)n++;if(l.p<was-2)return false;was=l.p}if(!(n>c.L*.34&&l.d<500&&Math.abs(l.p-c.b-30)<11))return false;l={i:c.a-20,d:0};for(let i=c.a-20;i<c.b+20;i++){const q=spot(i,0);l=locate(q.x,q.z,l.i,10,18,l.d);if(l.d>500)return false}
  const m=Math.round((c.a+c.b)/2),q=spot(m,c.base+2),r=locate(q.x,q.z,m,10,18,c.base);return Math.abs(r.d-c.base-2)<.3&&Math.abs(r.i-m)<=2}
function build(id,plan,seed){const{Q,len,B}=grow(id,plan,seed),M0=MAP[id],pts=[];
  // 점은 셋에 하나씩만 적는다
  for(let i=0;i<Q.length;i+=2)pts.push([round(Q[i].x),round(Q[i].y),round(Q[i].z)]);const M={soft:0,pads:[],gifts:[],half:M0.half,edge:M0.edge,start:[pts[0][0],pts[0][2]],...M0.grip?{grip:M0.grip}:{},pts};M.long=1;{const c=create(id,{...M,long:len,pads:[],gifts:[]});M.long=c.N;}
  const t=create(id,{...M,pads:[],gifts:[]}),why=sound(t);if(t.N<plan.len*.93)return['짧음 '+t.N];if(t.N>plan.len*1.1)return['긺 '+t.N];if(why)return[why];
  // mark: 쉬움 길의 자리(u)가 이 길의 어디인지. 풍경이 문 따위를 놓을 때 쓴다
  M.mark=[];let at=0;for(let k=0;k<=24;k++){const u=k/24;if(k==0||k==24){M.mark.push([u,u]);continue}let j=Q.findIndex(q=>q.u>=u&&q.u>.001);const a=Q[j-1],b=Q[j]||Q[0],f=(u-a.u)/((b.u||1)-a.u||1),x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f;let m=1e9,w=at;for(let i=at;i<Math.min(t.N,at+500);i++){const p=t.P[i],d=Math.hypot(p.x-x,p.z-z);if(d<m-1e-6){m=d;w=i}if(m<4&&d>30)break}at=w;M.mark.push([round(u,4),round(w/t.N,4)])}
  if(M.mark.some((m,i)=>i&&m[1]<=M.mark[i-1][1]))return['표시가 거꾸로'];
  if(id=='galaxy'){const f=v=>{const i=M.mark.findIndex(q=>q[0]>v),a=M.mark[i-1],c=M.mark[i];return round(a[1]+(c[1]-a[1])*(v-a[0])/(c[0]-a[0]),4)};M.slick0=M0.slick[0].map(f)}
  devices(id,M,plan,B,seed);const T=create(id,M);if(M.cuts.length<(plan.cuts||0))return['지름길 '+M.cuts.length,M];if(M.jumps.length<(plan.jumps||0))return['점프대 '+M.jumps.length,M];if(M.rollers.length<(plan.rollers||0)*2)return['구르는 것 '+M.rollers.length,M];
  return['',M,T]}
// 풍경을 놓을 넓은 자리와 굽이 수로 좋은 길을 고른다
const score=t=>{let turn=0;for(let i=0;i<t.N;i+=10)turn+=Math.abs(wrap(t.dir(i).h-t.dir(i+10).h));let room=0;for(let x=-210;x<=210;x+=21)for(let z=-210;z<=210;z+=21){let m=1e9;for(let i=0;i<t.N;i+=8)m=Math.min(m,Math.hypot(t.P[i].x-x,t.P[i].z-z));if(m>t.EDGE+22)room++}return turn+Math.min(room,26)*.4};
if(process.argv[1]?.endsWith('kartgrow.mjs')){const only=process.argv[2],from=+process.argv[3]||1,tries=+process.argv[4]||24;const old=fs.existsSync(FILE)?(await import(FILE)).ROADS:{},out={...old};
  for(const id of Object.keys(PLAN)){if(only&&id!=only)continue;out[id]={...out[id]};PLAN[id].forEach((plan,n)=>{const lv=['normal','hard'][n];let best=null,why={};for(let s=from;s<from+tries;s++){const[w,M,t]=build(id,plan,s*31+n*7);if(w){const k=w.split(' ')[0];why[k]=(why[k]||0)+1;continue}const v=score(t);if(!best||v>best[0])best=[v,M,s]}console.log(id,lv,best?`${best[1].long}m 씨앗 ${best[2]} 점수 ${best[0].toFixed(1)}`:'못 찾음',JSON.stringify(why));if(best)out[id][lv]=best[1]})}
  const dest=process.env.OUT||FILE,j=v=>JSON.stringify(v).replace(/"(\w+)":/g,'$1:').replace(/([\[,])0\./g,'$1.').replace(/-0\./g,'-.');
  fs.writeFileSync(dest,'// 보통과 어려움의 길. tests/kartgrow.mjs가 적은 것이라 손으로 고치지 않는다. 쉬움은 track.js의 MAP. 뜻은 track.js 첫머리에, mark는 쉬움 길의 자리가 이 길의 어디인지\nexport const ROADS={\n'+Object.entries(out).map(([id,l])=>` ${id}:{\n`+Object.entries(l).map(([k,M])=>`  ${k}:${j(M)}`).join(',\n')+'}').join(',\n')+'};\n')}
