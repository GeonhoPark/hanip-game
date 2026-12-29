// 건물을 살아 있게 하는 것들: 목장의 닭과 소, 공장 굴뚝의 연기, 식당 앞에서 기다리는 손님. 규칙에는 닿지 않는다
import * as T from '../../vendor/three.module.min.js';
import {friend} from './models.js';
import {PENS} from './town.js';
export function createTownView({S,L,plan,calm,mat,spot,moving}){
  const puff=L.paint(64,64,(u,v)=>{const d=Math.max(0,1-Math.hypot(u-.5,v-.5)*2);return[255,255,255,255*d*d*(3-2*d)]}),smoke=[...Array(6)].map((_,i)=>{const o=new T.Sprite(new T.SpriteMaterial({map:puff,transparent:true,depthWrite:false}));o.k=i/6;o.visible=false;S.add(o);return o});
  // 건물 안의 자리(a: 오른쪽, b: 앞쪽)를 한입타운의 자리로 바꾼다
  const at=(o,a,b)=>{const[x,z,y]=spot(o),q=o.r*Math.PI/2;return[x+a*Math.cos(q)+b*Math.sin(q),y+.1,z-a*Math.sin(q)+b*Math.cos(q),q]};
  const guests=[],Q=new T.Object3D();let beat=0,want=[];
  // 저마다 울타리 안을 천천히 돈다. 멈춰 서서 바닥을 쪼거나 풀을 먹기도 한다
  const HOME={hen:[[.5,.42],[.95,.3],[.2,.95],[-.35,.75]],cow:[[-.62,.6],[.62,.72],[-.05,.28]]};
  const flock=k=>{const o=plan.items.find(o=>o.k=='ranch'),n=o?plan.town.pen(k).n:0;return Array.from({length:Math.min(n,HOME[k].length)},(_,i)=>({...o,id:o.id,i,o}))};
  return{guests,
    step(dt,now,night){const t=calm?0:now/1000;
      for(const k in PENS)moving(k,flock(k),({i,o})=>{const[a,b]=HOME[k][i],w=k=='hen'?1:.32,p=t*w*.6+i*2.3,go=Math.sin(p*.5)>-.1,u=p-Math.sin(p)*.6,r=k=='hen'?.17:.12,[x,y,z,q]=at(o,a+Math.cos(u)*r,b+Math.sin(u*1.3)*r);Q.position.set(x,y+(go&&k=='hen'?Math.abs(Math.sin(t*9+i))*.03:0),z);Q.rotation.set(go?0:Math.max(0,Math.sin(t*(k=='hen'?6:1.6)+i))*(k=='hen'?.5:.1),q+Math.sin(u)*1.1+i*.7,0,'YXZ');Q.scale.setScalar(k=='hen'?.95:1);return Q});
      const f=plan.items.find(o=>o.k=='mill'),busy=f&&!calm&&plan.town.state('mill').busy>0;for(const o of smoke){o.k+=dt*.2;const over=o.k>=1;if(over)o.k%=1;if(!busy)o.visible=false;else if(over)o.visible=true;if(!o.visible)continue;const[x,y,z]=at(f,.86,-1),k=o.k;o.position.set(x+k*k*.7,y+2.45+k*1.5,z);o.scale.setScalar(.2+k*.75);o.material.opacity=.6*Math.min(1,k*7)*(1-k)*(1-night*.5)}
      // 손님은 새로 온 사람만 만든다. 한 번에 한 사람씩 만들어 화면이 멈칫하지 않게 한다
      if((beat-=dt)<=0){beat=.5;const d=plan.items.some(o=>o.k=='diner');want=d?plan.town.seats.map(q=>q.st=='back'?q.who:''):[]}
      const d=plan.items.find(o=>o.k=='diner');let fresh=true;for(let i=0;i<Math.max(want.length,guests.length);i++){const w=d&&want[i]||'';let g=guests[i];if(!g&&w){g=guests[i]=new T.Mesh(new T.BufferGeometry(),mat);g.castShadow=g.receiveShadow=true;g.who='';S.add(g)}if(!g)continue;if(w&&g.who!=w&&fresh){fresh=false;g.f=friend(w);g.who=w;g.pop=0}g.visible=!!w&&g.who==w;if(!g.visible)continue;g.pop=Math.min(1,(g.pop||0)+dt*3);
        const[x,y,z,q]=at(d,[-.42,.42,0,-1.12,1.12][i],[.62,.62,1.2,.5,.5][i]),s=(.62+.38*Math.sin(g.pop*1.57))*.8,b=1+Math.sin(t*4+i*1.7)*.03;g.geometry=g.f[(t+i*1.3)%3.6<.12&&!calm?1:0];g.position.set(x,y,z);g.rotation.y=q+Math.sin(t*.7+i*2)*.35;g.scale.set(s/Math.sqrt(b),s*b,s/Math.sqrt(b))}}}}
