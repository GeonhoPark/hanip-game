// 한입 카트의 길. 맵마다 점을 이은 곡선 하나로 길의 모양, 지도, 상대의 운전, 부딪히는 자리를 모두 정한다. 화면은 모른다(tests/kart.mjs)
import {CatmullRomCurve3,Vector3} from '../../vendor/three.module.min.js';
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// long: 한 바퀴 길이(m)에 맞춰 넓힌다, soft: 굽이를 둥글게 하는 정도(길이 넓으면 굽이도 커야 한다), half: 길 반너비, edge: 울타리까지, start: 출발선 둘레의 자리, grip: 바퀴가 길을 붙잡는 힘(작을수록 미끄러진다. 없으면 안 미끄러짐), slick: 더 미끄러운 구간 [시작, 끝], pads: 빨라지는 판, gifts: 꾸러미 줄, rollers: 길을 가로질러 구르는 것 [자리, 빠르기]
const MAP={
 picnic:{long:973,soft:12,half:14.8,edge:18.9,start:[-20,103],pads:[[.13,-3],[.36,3],[.52,0],[.71,3.4],[.9,-3]],gifts:[.09,.29,.46,.63,.82],
  pts:[[-60,0,100],[20,0,104],[95,0,92],[130,3,45],[105,7,2],[55,6,-5],[38,2,-45],[80,0,-85],[60,0,-125],[-10,0,-128],[-62,4,-100],[-64,8,-50],[-22,5,-18],[-30,0,32],[-90,0,30],[-132,0,60],[-112,0,96]]},
 ice:{long:1005,soft:14,half:14.8,edge:18.9,start:[-10,118],grip:5.5,slick:[[.2,.27],[.47,.54],[.76,.83]],pads:[[.1,3],[.31,-3],[.57,0],[.7,-3],[.93,3]],gifts:[.07,.28,.43,.6,.86],
  pts:[[-60,0,116],[20,0,120],[92,1,112],[134,5,72],[122,10,22],[78,13,2],[52,15,-36],[82,17,-76],[62,18,-118],[2,16,-126],[-38,13,-96],[-30,10,-52],[2,8,-12],[-22,5,28],[-72,3,14],[-112,1,-22],[-146,0,10],[-140,0,72],[-108,0,106]]},
 kitchen:{long:1006,soft:16,half:11.8,edge:14.9,start:[-20,104],pads:[[.11,2],[.35,-2],[.55,2],[.78,0]],gifts:[.08,.27,.44,.63,.85],rollers:[[.2,1.1],[.215,.9],[.5,.9],[.515,1.1],[.72,1.2],[.735,1]],
  pts:[[-70,1.4,104],[10,1.4,104],[74,1.4,108],[112,1.4,82],[98,1.4,46],[54,1.4,40],[36,3,8],[66,7,-14],[110,9,-22],[122,9,-66],[84,7,-92],[46,3,-62],[18,1.4,-50],[-12,1.4,-70],[-46,1.4,-104],[-92,1.4,-92],[-94,1.4,-50],[-50,1.4,-34],[-34,1.4,4],[-62,1.4,34],[-104,1.4,32],[-128,1.4,62],[-108,1.4,96]]}};
const loop=l=>{const c=new CatmullRomCurve3(l,true,'centripetal');c.arcLengthDivisions=800;return c};
// 모서리를 둥글게: 둘레 점들의 평균으로 옮긴다
const soften=(c,w)=>{let l=c.getSpacedPoints(480).slice(0,480);for(let t=0;t<2;t++)l=l.map((_,i)=>{const v=new Vector3();for(let j=-w;j<=w;j++)v.add(l[(i+j+480)%480]);return v.divideScalar(w*2+1)});return loop(l.filter((_,i)=>i%6==0))};
function create(id){const M=MAP[id];let curve=loop(M.pts.map(p=>new Vector3(...p)));curve=soften(curve,M.soft);{const k=M.long/curve.getLength();curve=loop(curve.points.map(p=>new Vector3(p.x*k,p.y,p.z*k)))}
  // 한 칸이 1m쯤. 0번이 출발선이다
  const N=Math.round(curve.getLength()),[sx,sz]=M.start,raw=curve.getSpacedPoints(N).slice(0,N),far=p=>Math.hypot(p.x-sx,p.z-sz),off=raw.reduce((b,p,i)=>far(p)<far(raw[b])?i:b,0);
  const P=raw.map((_,i)=>raw[(i+off)%N]),mod=i=>(i%N+N)%N,at=i=>P[mod(i)];
  const F=P.map((p,i)=>{const a=at(i-1),b=at(i+1),l=Math.hypot(b.x-a.x,b.z-a.z);return{x:(b.x-a.x)/l,z:(b.z-a.z)/l,up:(b.y-a.y)/l,h:Math.atan2(b.x-a.x,b.z-a.z)}});
  // 그 칸에서 앞쪽(x,z), 오르막(up), 바라보는 각(h)
  const dir=i=>F[mod(i)];
  // 길 가운데에서 오른쪽으로 d만큼 떨어진 곳
  const spot=(i,d,y=0)=>{const p=at(i),f=dir(i);return new Vector3(p.x-f.z*d,p.y+y,p.z+f.x*d)};
  // 어디쯤인지: 앞에서 찾던 칸(i) 둘레에서 가장 가까운 칸, 나아간 거리(p), 가운데에서 떨어진 거리(d), 높이(y)
  function locate(x,z,i,back=10,ahead=18){let b=i,m=1e9;for(let j=i-back;j<=i+ahead;j++){const p=at(j),q=(p.x-x)**2+(p.z-z)**2;if(q<m){m=q;b=j}}const p=at(b),f=dir(b),al=(x-p.x)*f.x+(z-p.z)*f.z;return{i:b,p:b+al,d:(x-p.x)*-f.z+(z-p.z)*f.x,y:p.y+al*f.up,up:f.up}}
  const cell=u=>Math.round(u*N),k=M.half/7.4,slick=(M.slick||[]).map(s=>s.map(cell));
  return{id,HALF:M.half,EDGE:M.edge,N,P,mod,at,dir,spot,locate,grip:M.grip||0,slick,
    // 빨라지는 판과 아이템 꾸러미 [칸, 옆자리]
    PADS:M.pads.map(([u,d])=>({i:cell(u),d:d*k*.8})),GIFTS:M.gifts.flatMap(u=>[-5.6,-3.4,-1.15,1.15,3.4,5.6].map(d=>({i:cell(u),d:d*k}))),
    ROLL:(M.rollers||[]).map(([u,v],n)=>({i:cell(u),v,n})),
    icy:i=>slick.some(([a,b])=>mod(i)>=a&&mod(i)<=b)}}
export const IDS=Object.keys(MAP),made={};
export const track=id=>made[id]||=create(MAP[id]?id:'picnic');
// 구르는 것이 지금 있는 옆자리와 빠르기. 시각만으로 정해진다
export const roll=(t,r,time)=>{const w=t.EDGE-2.6;return{d:Math.sin(time*r.v*.62+r.n*2.1)*w,v:Math.cos(time*r.v*.62+r.n*2.1)*w*r.v*.62}};
// 등수마다 받는 점수
export const PRIZE=[3000,2000,1400,900,500,200];
export const points=(place,time,laps,slides)=>Math.round((PRIZE[place]??0)+Math.max(0,laps*32-time)*60+slides*30);
