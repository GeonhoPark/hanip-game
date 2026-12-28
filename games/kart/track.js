// 한입 카트의 길. 점을 이은 곡선 하나로 길의 모양, 지도, 상대의 운전, 부딪히는 자리를 모두 정한다. 화면은 모른다(tests/kart.mjs)
import {CatmullRomCurve3,Vector3} from '../../vendor/three.module.min.js';
export const HALF=7.4,EDGE=11.5,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const PTS=[[-60,0,100],[20,0,104],[95,0,92],[130,3,45],[105,7,2],[55,6,-5],[38,2,-45],[80,0,-85],[60,0,-125],[-10,0,-128],[-62,4,-100],[-64,8,-50],[-22,5,-18],[-30,0,32],[-90,0,30],[-132,0,60],[-112,0,96]];
const curve=new CatmullRomCurve3(PTS.map(p=>new Vector3(...p)),true,'centripetal');curve.arcLengthDivisions=800;
// 한 칸이 1m쯤. 0번이 출발선이다
export const N=Math.round(curve.getLength());
const raw=curve.getSpacedPoints(N).slice(0,N),off=raw.reduce((b,p,i)=>Math.hypot(p.x+20,p.z-103)<Math.hypot(raw[b].x+20,raw[b].z-103)?i:b,0);
export const P=raw.map((_,i)=>raw[(i+off)%N]),mod=i=>(i%N+N)%N,at=i=>P[mod(i)];
const F=P.map((p,i)=>{const a=at(i-1),b=at(i+1),l=Math.hypot(b.x-a.x,b.z-a.z);return{x:(b.x-a.x)/l,z:(b.z-a.z)/l,up:(b.y-a.y)/l,h:Math.atan2(b.x-a.x,b.z-a.z)}});
// 그 칸에서 앞쪽(x,z), 오르막(up), 바라보는 각(h)
export const dir=i=>F[mod(i)];
// 길 가운데에서 오른쪽으로 d만큼 떨어진 곳
export const spot=(i,d,y=0)=>{const p=at(i),f=dir(i);return new Vector3(p.x-f.z*d,p.y+y,p.z+f.x*d)};
// 어디쯤인지: 앞에서 찾던 칸(i) 둘레에서 가장 가까운 칸, 나아간 거리(p), 가운데에서 떨어진 거리(d), 높이(y)
export function locate(x,z,i,back=6,ahead=9){let b=i,m=1e9;for(let j=i-back;j<=i+ahead;j++){const p=at(j),q=(p.x-x)**2+(p.z-z)**2;if(q<m){m=q;b=j}}const p=at(b),f=dir(b),al=(x-p.x)*f.x+(z-p.z)*f.z;return{i:b,p:b+al,d:(x-p.x)*-f.z+(z-p.z)*f.x,y:p.y+al*f.up,up:f.up}}
// 빨라지는 판 [칸, 옆자리]과 아이템 꾸러미
export const PADS=[[.13,-3],[.36,3],[.52,0],[.71,3.4],[.9,-3]].map(([u,d])=>({i:Math.round(u*N),d}));
export const GIFTS=[.09,.29,.46,.63,.82].flatMap(u=>[-4.8,-1.6,1.6,4.8].map(d=>({i:Math.round(u*N),d})));
// 등수마다 받는 점수
export const PRIZE=[3000,2000,1400,900,500,200];
export const points=(place,time,laps,slides)=>Math.round((PRIZE[place]??0)+Math.max(0,laps*32-time)*60+slides*30);
