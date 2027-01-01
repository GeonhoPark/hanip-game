// 한입 레이스의 길. 맵마다 점을 이은 곡선 하나로 길의 모양, 지도, 상대의 운전, 부딪히는 자리를 모두 정한다. 화면은 모른다(tests/kart.mjs)
import {CatmullRomCurve3,CubicBezierCurve3,Vector3} from '../../vendor/three.module.min.js';
import {ROADS} from './roads.js';
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// long: 한 바퀴 길이(m)에 맞춰 넓힌다, soft: 굽이를 둥글게 하는 정도(길이 넓으면 굽이도 커야 한다), half: 길 반너비, edge: 울타리까지, start: 출발선 둘레의 자리, grip: 바퀴가 길을 붙잡는 힘(작을수록 미끄러진다. 없으면 안 미끄러짐), slick: 더 미끄러운 구간 [시작, 끝], pads: 빨라지는 판, gifts: 꾸러미 줄, rollers: 길을 가로질러 구르는 것 [자리, 빠르기]
// cuts: 지름길 [들어가는 곳, 나오는 곳, 들어가는 쪽(1이 오른쪽), 나오는 쪽, 반너비, 휘는 정도], jumps: 점프대 [자리, 날아가는 길이, 높이], warps: 빨려 들어가는 굴 [시작, 끝]. 첫 굴부터 둘째 굴까지는 다른 세상이다
export const MAP={
 picnic:{long:973,soft:12,half:14.8,edge:18.9,start:[-20,103],pads:[[.13,-3],[.36,3],[.52,0],[.71,3.4],[.9,-3]],gifts:[.09,.29,.46,.63,.82],
  pts:[[-60,0,100],[20,0,104],[95,0,92],[130,3,45],[105,7,2],[55,6,-5],[38,2,-45],[80,0,-85],[60,0,-125],[-10,0,-128],[-62,4,-100],[-64,8,-50],[-22,5,-18],[-30,0,32],[-90,0,30],[-132,0,60],[-112,0,96]]},
 ice:{long:1005,soft:14,half:14.8,edge:18.9,start:[-10,118],grip:5.5,slick:[[.2,.27],[.47,.54],[.76,.83]],pads:[[.1,3],[.31,-3],[.57,0],[.7,-3],[.93,3]],gifts:[.07,.28,.43,.6,.86],
  pts:[[-60,0,116],[20,0,120],[92,1,112],[134,5,72],[122,10,22],[78,13,2],[52,15,-36],[82,17,-76],[62,18,-118],[2,16,-126],[-38,13,-96],[-30,10,-52],[2,8,-12],[-22,5,28],[-72,3,14],[-112,1,-22],[-146,0,10],[-140,0,72],[-108,0,106]]},
 kitchen:{long:1006,soft:16,half:11.8,edge:14.9,start:[-20,104],pads:[[.11,2],[.35,-2],[.55,2],[.78,0]],gifts:[.08,.27,.44,.63,.85],rollers:[[.2,1.1],[.215,.9],[.5,.9],[.515,1.1],[.72,1.2],[.735,1]],
  pts:[[-70,1.4,104],[10,1.4,104],[74,1.4,108],[112,1.4,82],[98,1.4,46],[54,1.4,40],[36,3,8],[66,7,-14],[110,9,-22],[122,9,-66],[84,7,-92],[46,3,-62],[18,1.4,-50],[-12,1.4,-70],[-46,1.4,-104],[-92,1.4,-92],[-94,1.4,-50],[-50,1.4,-34],[-34,1.4,4],[-62,1.4,34],[-104,1.4,32],[-128,1.4,62],[-108,1.4,96]]},
 volcano:{long:1380,soft:7,half:13,edge:16.8,start:[-20,152],pads:[[.07,3],[.3,-2],[.49,0],[.7,3],[.93,-3]],gifts:[.1,.27,.42,.6,.75,.9],rollers:[[.33,1],[.345,1.2],[.8,1.1],[.815,.9]],cuts:[[.193,.337,1,1,6,.4]],jumps:[[.52,34,5]],
  pts:[[-70,0,150],[10,0,152],[90,0,150],[160,2,130],[190,6,80],[165,10,35],[110,14,30],[70,18,5],[95,22,-35],[160,25,-45],[185,28,-95],[140,32,-140],[70,34,-130],[10,34,-105],[-50,32,-130],[-120,28,-145],[-175,24,-105],[-160,19,-55],[-100,16,-40],[-60,12,0],[-95,8,40],[-160,6,45],[-190,3,95],[-150,1,145]]},
 cloud:{long:1450,soft:7,half:13,edge:16.8,start:[-20,143],pads:[[.08,3],[.24,0],[.45,-3],[.63,3],[.88,0]],gifts:[.11,.27,.42,.58,.74,.92],cuts:[[.45,.565,-1,-1,6,.35]],jumps:[[.17,30,5],[.8,34,6]],
  pts:[[-80,6,140],[0,6,145],[80,6,140],[135,8,100],[110,12,45],[50,17,10],[-10,20,-20],[-70,22,-50],[-140,20,-90],[-150,18,-150],[-95,16,-180],[-45,14,-150],[-15,13,-105],[40,12,-110],[60,11,-160],[115,10,-180],[155,9,-135],[125,8,-85],[70,6,-60],[10,5,-15],[-30,4,35],[-80,4,60],[-140,5,55],[-175,6,95],[-140,6,135]]},
 galaxy:{long:1750,soft:6,half:12.5,edge:16,start:[-20,193],pads:[[.06,3],[.21,-2],[.41,0],[.58,3],[.79,-3],[.95,0]],gifts:[.09,.18,.3,.5,.64,.8,.9],rollers:[[.24,1],[.25,1.2],[.68,1.1],[.69,.9]],slick:[[.47,.52]],cuts:[[.44,.56,1,1,5.5,.35]],jumps:[[.12,36,6],[.6,36,6],[.83,34,5]],warps:[[.345,.385],[.73,.765]],
  pts:[[-60,10,190],[20,10,195],[110,10,190],[185,12,160],[205,16,95],[160,20,50],[100,22,75],[45,24,45],[80,26,-5],[150,26,-25],[205,24,-75],[180,22,-140],[120,20,-180],[75,20,-165],[45,21,-110],[0,22,-105],[-30,22,-150],[-70,22,-190],[-130,20,-185],[-185,18,-145],[-190,15,-80],[-135,12,-55],[-80,12,-85],[-35,12,-50],[-60,11,0],[-130,10,10],[-190,10,50],[-195,10,120],[-140,10,175]]},
 sea:{long:1720,soft:6,half:12.5,edge:16,start:[-30,187],pads:[[.06,-3],[.2,2],[.43,0],[.62,-2],[.84,3],[.95,0]],gifts:[.09,.23,.4,.5,.6,.73,.9],rollers:[[.45,1],[.46,1.2],[.66,1.1],[.67,.9]],cuts:[[.46,.585,1,1,5.5,.35]],jumps:[[.13,34,5],[.87,34,5]],warps:[[.255,.295],[.755,.79]],
  pts:[[-70,14,185],[10,14,190],[95,14,185],[170,14,165],[210,13,105],[185,11,45],[125,9,30],[80,4,-5],[110,-2,-55],[175,-7,-75],[205,-12,-130],[155,-16,-180],[85,-17,-165],[40,-18,-115],[-10,-18,-75],[-55,-18,-115],[-100,-16,-170],[-170,-12,-165],[-205,-8,-110],[-175,-3,-60],[-115,1,-45],[-75,5,0],[-100,9,50],[-165,12,60],[-205,14,110],[-170,14,165]]}};
export const CUT=1000,RAMP=9,LIP=1.5;
const loop=(l,n=800)=>{const c=new CatmullRomCurve3(l,true,'centripetal');c.arcLengthDivisions=n;return c};
// 모서리를 둥글게: 둘레 점들의 평균으로 옮긴다
const soften=(c,w)=>{let l=c.getSpacedPoints(480).slice(0,480);for(let t=0;t<2;t++)l=l.map((_,i)=>{const v=new Vector3();for(let j=-w;j<=w;j++)v.add(l[(i+j+480)%480]);return v.divideScalar(w*2+1)});return loop(l.filter((_,i)=>i%6==0))};
// 길 하나를 만든다. M.soft가 0이면 점을 그대로 잇는다(roads.js의 길은 이미 둥글다)
export function create(id,M=MAP[id],lv='easy'){const fine=M.soft?800:4000;let curve=loop(M.pts.map(p=>new Vector3(...p)),fine);if(M.soft)curve=soften(curve,M.soft);{const k=M.long/curve.getLength();curve=loop(curve.points.map(p=>new Vector3(p.x*k,p.y,p.z*k)),fine)}
  // 한 칸이 1m쯤. 0번이 출발선이다
  const N=Math.round(curve.getLength()),[sx,sz]=M.start,raw=curve.getSpacedPoints(N).slice(0,N),far=p=>Math.hypot(p.x-sx,p.z-sz),off=raw.reduce((b,p,i)=>far(p)<far(raw[b])?i:b,0);
  const P=raw.map((_,i)=>raw[(i+off)%N]),mod=i=>(i%N+N)%N,at=i=>P[mod(i)];
  const F=P.map((p,i)=>{const a=at(i-1),b=at(i+1),l=Math.hypot(b.x-a.x,b.z-a.z);return{x:(b.x-a.x)/l,z:(b.z-a.z)/l,up:(b.y-a.y)/l,h:Math.atan2(b.x-a.x,b.z-a.z)}});
  const cell=u=>Math.round(u*N),face=(a,b)=>{const l=Math.hypot(b.x-a.x,b.z-a.z);return{x:(b.x-a.x)/l,z:(b.z-a.z)/l,up:(b.y-a.y)/l,h:Math.atan2(b.x-a.x,b.z-a.z)}},side=(i,d)=>{const p=at(i),f=F[mod(i)];return new Vector3(p.x-f.z*d,p.y,p.z+f.x*d)};
  // 칸과 칸 사이는 곧게 잇는다. 그려진 길바닥과 높이가 같고, 기울기도 칸마다 튀지 않는다
  const slope=(p,f,q,g,al)=>{const k=Math.min(1,Math.abs(al));return{y:p.y+(q.y-p.y)*k,up:f.up+(g.up-f.up)*k}};
  // 지름길이 큰길과 겹치는 동안은 큰길과 같은 높이로 가고, 벗어나면 천천히 제 높이로 돌아간다. 높이가 다르면 카트가 바닥에 묻히거나 툭 튄다
  const blendIn=(Q,a,b,half)=>{const L=Q.length-1,H=L>>1;
   // 양 끝에서 큰길과 겹치는 길이(e)와 그 자리 큰길의 높이(y)
   const[A,B]=[[a,0,1],[b,L,-1]].map(([i,j0,r])=>{const y=[];let e=0;for(let n=0;n<=H;n++){const q=Q[j0+n*r],m=road(q.x,q.z,i,10,10);i=m.i;y.push(m.y);if(Math.abs(m.d)<M.half+half+1.2)e=n;else if(n>e+3)break}return{e,y}});
   // 가운데는 두 끝을 부드러운 오르막 하나로 잇는다. 너무 가파르면 겹치는 구간을 조금씩 줄여 일찍 오르기 시작한다
   for(let k=1;;k-=.06){const m=Math.max(2,Math.round(A.e*k)),n=L-Math.max(2,Math.round(B.e*k)),at=(E,t)=>E.y[Math.min(E.y.length-1,Math.max(0,t))],y0=at(A,m),y1=at(B,L-n),w=n-m,s0=(y0-at(A,m-2))/2*w,s1=(at(B,L-n-2)-y1)/2*w,Y=Q.map((_,j)=>{if(j<=m)return at(A,j);if(j>=n)return at(B,L-j);const t=(j-m)/w,t2=t*t,t3=t2*t;return y0*(2*t3-3*t2+1)+s0*(t3-2*t2+t)+y1*(3*t2-2*t3)+s1*(t3-t2)});
    if(k<.1||Y.every((y,j)=>!j||Math.abs(y-Y[j-1])<.225)){Q.forEach((q,j)=>q.y=Y[j]);return Q}}};
  // ---- 지름길: 큰길의 a칸에서 갈라져 b칸에서 만난다. 지름길 위의 옆자리는 CUT*(번호+1)을 더해 적어서, 큰길과 같은 숫자 둘(나아간 거리, 옆자리)로 어디든 나타낸다
  const CUTS=(M.cuts||[]).map(([u,v,s,e,half,k],n)=>{const a=cell(u),b=cell(v),A=side(a,s*M.half*.45),B=side(b,e*M.half*.45),l=A.distanceTo(B)*k,fa=F[mod(a)],fb=F[mod(b)],c=new CubicBezierCurve3(A,new Vector3(A.x+fa.x*l,A.y+fa.up*l,A.z+fa.z*l),new Vector3(B.x-fb.x*l,B.y-fb.up*l,B.z-fb.z*l),B),L=Math.round(c.getLength()),Q=blendIn(c.getSpacedPoints(L),a,b,half),D=Q.map((_,j)=>face(Q[Math.max(0,j-1)],Q[Math.min(L,j+1)]));
    const near=(x,z,lo=0,hi=L)=>{let j=0,m=1e9;for(let q=Math.max(0,lo);q<=Math.min(L,hi);q++){const w=(Q[q].x-x)**2+(Q[q].z-z)**2;if(w<m){m=w;j=q}}const p=Q[j],f=D[j],al=(x-p.x)*f.x+(z-p.z)*f.z,e=Math.max(0,Math.min(L,j+Math.sign(al)));return{s:j+al,d:(x-p.x)*-f.z+(z-p.z)*f.x,...slope(p,f,Q[e],D[e],al)}};
    return{n,a,b,half,L,P:Q,F:D,base:CUT*(n+1),near,at:j=>Q[Math.max(0,Math.min(L,Math.round(j)))],dir:j=>D[Math.max(0,Math.min(L,Math.round(j)))],spot(j,d,y=0){const p=this.at(j),f=this.dir(j);return new Vector3(p.x-f.z*d,p.y+y,p.z+f.x*d)}}}),on=(i,d)=>{const c=d>CUT/2&&CUTS[Math.round(d/CUT)-1];if(!c)return null;const m=i-Math.round((i-(c.a+c.b)/2)/N)*N;return m>=c.a&&m<=c.b?[c,(m-c.a)/(c.b-c.a)*c.L]:null};
  // 그 칸에서 앞쪽(x,z), 오르막(up), 바라보는 각(h)
  const dir=(i,d=0)=>{const c=d>CUT/2&&on(i,d);return c?c[0].dir(c[1]):F[mod(i)]};
  // 길 가운데에서 오른쪽으로 d만큼 떨어진 곳
  const spot=(i,d,y=0)=>{if(d>CUT/2){const c=on(i,d);if(c)return c[0].spot(c[1],d-c[0].base,y);d=0}const p=at(i),f=dir(i);return new Vector3(p.x-f.z*d,p.y+y,p.z+f.x*d)};
  // 어디쯤인지: 앞에서 찾던 칸(i) 둘레에서 가장 가까운 칸, 나아간 거리(p), 가운데에서 떨어진 거리(d), 높이(y)
 // 큰길 가장자리를 지나 갈림길로 나가면 지름길로, 큰길 안쪽으로 돌아오면 다시 큰길로 본다
  function locate(x,z,i,back=10,ahead=18,d=0){const c=d>CUT/2&&on(i,d);
    if(c){const[w,s]=c,q=w.near(x,z,Math.floor(s)-back,Math.ceil(s)+ahead),lap=Math.round((i-(w.a+w.b)/2)/N)*N,m=q.s<w.L/2?road(x,z,w.a+lap+Math.round(q.s),25,25):road(x,z,w.b+lap-Math.round(w.L-q.s),25,25),e=Math.abs(m.d);if(e<M.half-1.5||Math.abs(q.d)>w.half&&e<M.edge-.8||q.s>=w.L-.5)return m;const p=w.a+lap+Math.max(0,q.s)/w.L*(w.b-w.a);return{i:Math.round(p),p,d:w.base+q.d,y:q.y,up:q.up}}
    const m=road(x,z,i,back,ahead);if(Math.abs(m.d)>M.half)for(const w of CUTS){const j=mod(m.i);if(j<w.a||j>w.a+90)continue;const q=w.near(x,z,0,w.L>>1);if(Math.abs(q.d)<w.half-.5&&q.s>1){const p=m.i-j+w.a+q.s/w.L*(w.b-w.a);return{i:Math.round(p),p,d:w.base+q.d,y:q.y,up:q.up}}}return m}
  function road(x,z,i,back,ahead){let b=i,m=1e9;for(let j=i-back;j<=i+ahead;j++){const p=at(j),q=(p.x-x)**2+(p.z-z)**2;if(q<m){m=q;b=j}}const p=at(b),f=F[mod(b)],al=(x-p.x)*f.x+(z-p.z)*f.z,e=b+Math.sign(al);return{i:b,p:b+al,d:(x-p.x)*-f.z+(z-p.z)*f.x,...slope(p,f,at(e),F[mod(e)],al)}}
  // 지름길이 지나가서 울타리를 열어 둘 칸(open), 지름길 쪽에서 큰길과 겹치는 칸(w.skip). 쪽은 0이 왼쪽(-), 1이 오른쪽
  const open=[new Set(),new Set()];for(const w of CUTS){w.skip=[new Set(),new Set()];w.wide=[new Set(),new Set()];for(const[e,r]of[[w.a,1],[w.b,-1]])for(let j=-20;j<=95;j++){const i=e+j*r;for(const s of[0,1])for(const g of[M.half+.6,M.edge]){const q=side(i,(s*2-1)*g),n=w.near(q.x,q.z);if(Math.abs(n.d)<w.half+1.1&&n.s>0&&n.s<w.L)open[s].add(mod(i))}}for(let j=0;j<=w.L;j++)for(const s of[0,1]){const q=w.spot(j,(s*2-1)*(w.half+.5)),m=road(q.x,q.z,j<w.L/2?w.a+j:w.b-w.L+j,40,40);if(Math.abs(m.d)<M.half+.9)w.skip[s].add(j);for(const g of[2,5,8,11]){const q=w.spot(j,(s*2-1)*(w.half+g)),m=road(q.x,q.z,j<w.L/2?w.a+j:w.b-w.L+j,40,40);if(Math.abs(m.d)<M.half+1.2)w.wide[s].add(j)}}}
  // ---- 점프대: RAMP칸을 올라가 길이 끊긴 곳을 날아서 건넌다. 높이는 자리만으로 정해져서 누가 봐도 같다
  const JUMPS=(M.jumps||[]).map(([u,len,h])=>({i:cell(u),len,h})),lift=(p,d=0)=>{if(d>CUT/2)return 0;for(const j of JUMPS){const q=p-j.i-Math.round((p-j.i)/N)*N;if(q>-RAMP&&q<=0)return LIP*(q+RAMP)/RAMP;if(q>0&&q<j.len){const u=q/j.len;return LIP*(1-u)+j.h*4*u*(1-u)}}return 0},gap=i=>JUMPS.some(j=>{const q=mod(i-j.i);return q>=0&&q<j.len-3});
  const WARPS=(M.warps||[]).map(l=>l.map(cell)),k=M.half/7.4,slick=(M.slick||[]).map(s=>s.map(cell));
  // 쉬움 길의 자리(u)가 이 길의 어디인지(칸). 문처럼 길을 가로지르는 것(long칸 길이)이 다른 길, 지름길, 점프대, 굴과 부딪히지 않는 가장 가까운 곳으로 옮긴다
  const mark=(u,long=0)=>{if(!M.mark)return cell(u);const n=M.mark.findIndex(q=>q[0]>u),a=M.mark[n-1],b=M.mark[n],i0=cell(a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0])),poor=i=>{let bad=gap(i-14)||gap(i)||gap(i+14)||WARPS.some(([a,b])=>mod(i)>a-16&&mod(i)<b+16)?60:0;for(let j=-5;j<=5;j+=5)if(open[0].has(mod(i+j))||open[1].has(mod(i+j)))bad+=40;for(const s of[-1,1]){const q=side(i,s*(M.edge+6));for(let j=0;j<N;j+=3){const m=Math.abs(mod(i-j+N/2)-N/2);if(m<45)continue;const p=P[j],d=Math.hypot(p.x-q.x,p.z-q.z);if(d<M.edge+4)bad+=1}for(const c of CUTS)for(let j=0;j<=c.L;j+=4)if(Math.hypot(c.P[j].x-q.x,c.P[j].z-q.z)<c.half+4)bad+=1}return bad};
    let best=i0,m=1e9;for(let d=0;d<=110&&m>0;d+=5)for(const s of[1,-1]){const i=mod(i0+d*s);let v=0;for(let k=0;k<=long;k+=12)v+=poor(i+k);if(v<m){m=v;best=i}}return best};
  return{id,lv,mark,cuts:M.cuts||[],CUTS,open,JUMPS,lift,gap,WARPS,warp:i=>WARPS.some(([a,b])=>mod(i)>=a&&mod(i)<=b),other:i=>WARPS.length>1&&mod(i)>(WARPS[0][0]+WARPS[0][1])/2&&mod(i)<(WARPS[1][0]+WARPS[1][1])/2,HALF:M.half,EDGE:M.edge,N,P,mod,at,dir,spot,locate,grip:M.grip||0,slick,
    // 빨라지는 판과 아이템 꾸러미 [칸, 옆자리]
    PADS:[...M.pads.map(([u,d])=>({i:cell(u),d:d*k*.8,w:M.half/2})),...CUTS.filter(w=>w.b-w.a-w.L<75).map(w=>({i:Math.round((w.a+w.b)/2),d:w.base,w:w.half*.6}))],GIFTS:M.gifts.flatMap(u=>[-5.6,-3.4,-1.15,1.15,3.4,5.6].map(d=>({i:cell(u),d:d*k}))),
    ROLL:(M.rollers||[]).map(([u,v],n)=>({i:cell(u),v,n})),
    icy:i=>slick.some(([a,b])=>mod(i)>=a&&mod(i)<=b)}}
export const IDS=Object.keys(MAP),made={};
// lv: 난이도(easy, normal, hard). 난이도가 오를수록 길이 길고 복잡하다. 보통과 어려움의 길은 roads.js에 있다
export const LEVELS=['easy','normal','hard'];
export const track=(id,lv='easy')=>{if(!MAP[id])id='picnic';const M=ROADS[id]?.[lv];if(!M)lv='easy';return made[id+lv]||=create(id,M||MAP[id],lv)};
// 구르는 것이 지금 있는 옆자리와 빠르기. 시각만으로 정해진다
export const roll=(t,r,time)=>{const w=t.EDGE-2.6;return{d:Math.sin(time*r.v*.62+r.n*2.1)*w,v:Math.cos(time*r.v*.62+r.n*2.1)*w*r.v*.62}};
// 등수마다 받는 점수
export const PRIZE=[3000,2000,1400,900,500,200];
// long은 한 바퀴 길이. 긴 맵은 그만큼 시간을 넉넉히 본다
export const points=(place,time,laps,slides,long=0)=>Math.round((PRIZE[place]??0)+Math.max(0,laps*32*Math.max(1,long/1010)-time)*60+slides*30);
