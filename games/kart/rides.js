// 탈것 네 가지. 도시락 카트의 바퀴와 의자를 함께 쓰고 몸통만 따로 빚는다. stat: 속도, 가속, 회전, 미끄럼(1~5). 공평하게 합은 모두 12
import * as T from '../../vendor/three.module.min.js';
import {createCars} from './cars.js';
import {put,sp,cy,tor,cap,turn,brick,loft,fuse} from './clay.js';
export const RIDES=[
 {id:'box',name:'도시락 카트',tip:'모난 데 없이 골고루 좋아요',stat:[3,3,3,3],col:'#ff4b3a'},
 {id:'pot',name:'냄비 버기',tip:'무겁지만 미끄럼이 시원해요',stat:[4,2,2,4],col:'#2f8cf0'},
 {id:'banana',name:'바나나 로켓',tip:'가장 빠른 대신 돌기 어려워요',stat:[5,3,2,2],col:'#ffd02e'},
 {id:'donut',name:'도넛 범퍼',tip:'굽은 길에서 날쌔요',stat:[2,3,4,3],col:'#ff7fae'}];
const TAU=6.28319;
export const STATS=['속도','가속','회전','미끄럼'],PAINT=['#ff4b3a','#ff9d2e','#ffd02e','#22a06b','#2f8cf0','#8a5be0','#f0579a','#fff4dc'];
export const rideOf=id=>RIDES.find(r=>r.id==id)||RIDES[0];
// 능력치 1~5를 달리기 숫자로. 3이면 1배
export const powers=r=>{const[a,b,c,d]=r.stat.map(v=>v-3);return{top:1+a*.013,go:1+b*.16,turn:1+c*.08,slip:1+d*.16}};
export function createRides(G){const cars=createCars(G),phys=o=>G.look?new T.MeshPhysicalMaterial({vertexColors:true,...o}):new T.MeshLambertMaterial({vertexColors:true}),shine=phys({roughness:.24,clearcoat:1,clearcoatRoughness:.05}),steel=phys({roughness:.18,metalness:1,envMapIntensity:1.6});
 return{pose:cars.pose,build(kind,who,color,skin){const k=cars.build(who,color,skin),b=k.body;if(kind=='box')return k;for(const i of[0,1,3])b.children[i].visible=false;const add=(l,m)=>{const o=new T.Mesh(fuse(l),m);o.castShadow=o.receiveShadow=true;b.add(o)},P=[],C=[];
  if(kind=='pot'){P.push([put(turn([[0,.3],[1.0,.3],[1.16,.42],[1.2,.7],[1.2,1.42],[1.27,1.5],[1.2,1.56],[1.12,1.5],[1.1,.95],[0,.95]],56),0,0,0,{s:[.98,1,1.5]}),(x,y)=>y>1.3&&y<1.38?'#fff4dc':color]);for(const s of[-1,1])P.push([put(tor(.36,.1,TAU,26,10),s*1.38,1.24,0,{x:Math.PI/2,s:[.8,1.25,1]}),'#3a2116']);
   P.push([put(turn([[0,.42],[.5,.36],[.9,.16],[1.04,0],[1.04,-.07],[0,-.07]],44),0,1.62,-1.72,{x:-.32,s:.86}),color],[put(sp(.17,18,12),0,1.98,-1.86),'#ff4b3a']);C.push([put(tor(1.05,.05,TAU,44,8),0,1.6,-1.71,{x:-.32+Math.PI/2,s:.86}),'#fff'],[put(cap(.09,1.6,14),0,.55,1.95,{z:Math.PI/2}),'#fff'])}
  if(kind=='banana'){P.push([loft([[-2.7,2.0,0,0,2],[-2.66,1.98,.13,.12,3],[-2.3,1.5,.24,.2,3],[-1.7,1.04,.74,.44,3],[-.7,.84,.96,.46,3.2],[.4,.82,.94,.44,3.2],[1.4,.98,.7,.38,3],[2.1,1.3,.36,.25,2.6],[2.5,1.58,.13,.11,2.4],[2.54,1.6,0,0,2]],32,54),(x,y,z)=>z>2.3||z<-2.35?'#5b3a1c':Math.abs(Math.sin(z*5.1+x*3))*Math.abs(Math.sin(x*6+z))>.93?'#c98f1a':color]);for(const s of[-1,1]){P.push([put(brick(.09,.62,.8,.045),s*.74,1.42,-1.75,{x:.5,z:-s*.3}),'#6cc247']);C.push([put(turn([[.14,-.6],[.17,-.5],[.17,.3],[.24,.6],[.2,.6],[.12,.35],[0,.3]],20),s*.44,1.0,-2.1,{x:-1.35}),'#fff'])}C.push([put(cap(.07,1.3,12),0,.5,1.9,{z:Math.PI/2}),'#fff'])}
  if(kind=='donut'){P.push([put(tor(1.22,.52,TAU,64,22),0,.82,0,{x:Math.PI/2,s:[1,1.24,.92]}),'#e8ab62'],[put(tor(1.22,.545,TAU,64,22),0,.9,0,{x:Math.PI/2,s:[1,1.24,.9]}),color]);const S=['#ffffff','#ffe04a','#59c8ff','#8de36c','#ff4d57'];for(let i=0;i<64;i++){const a=i*2.4,q=.25+(i*.618%1)*1.2,s=i%2?1:-1,R=1.22+Math.cos(q)*.55*s;P.push([put(cap(.04,.15,6),Math.cos(a)*R,.9+Math.sin(q)*.51,Math.sin(a)*R*1.24,{z:1.57,y:a*3,order:'YXZ'}),S[i%5]])}C.push([put(cap(.09,1.5,14),0,.42,2.0,{z:Math.PI/2}),'#fff'])}
  for(const s of[-1,1]){const y=kind=='donut'?.92:kind=='banana'?1.1:1.08,z=kind=='banana'?1.78:1.76,x=kind=='banana'?.5:.6;P.push([put(sp(.2,18,14),s*x,y,z,{s:[1,1,.7]}),'#fff8dc']);C.push([put(tor(.21,.05,TAU,24,8),s*x,y,z+.02),'#fff'])}
  P.push([put(brick(1.5,.2,2.9,.1),0,.42,0),'#2a2320']);add(P,shine);add(C,steel);return k}}}
