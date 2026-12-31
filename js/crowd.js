// 구경하는 친구들. 게임 뒤쪽에 서서 평소에는 까딱거리고, 잘하면 폴짝폴짝 응원하고, 다치면 깜짝 놀란다. 보이는 것만 만들고 규칙에는 닿지 않는다
import * as T from '../vendor/three.module.min.js';
import {character} from './chars.js';
import {dressed} from './skins.js';
import {bake} from './bake.js';
// list: [누구, x, y, z, 바라보는 쪽, 크기, 몸 색, 가로 화면의 자리]. 몸 색이 없으면 내가 고른 스킨을 입고 나온다. 몸은 하나로 합쳐서 가볍게 그린다
export function createCrowd(G,list,{p=G.S,shadow=true}={}){
  const all=list.map(([id,x,y,z,ry=0,s=1,dye,wide],i)=>{const g=new T.Group(),b=new T.Group(),[c,look]=character(dye?id:dressed(id),false),faces=[];c.traverse(o=>{if(o.name=='face')faces.push(o)});if(dye){let k=null;c.traverse(o=>{if(!o.isMesh||o.parent.name=='face')return;k??=o.material.color.getHex();if(o.material.color.getHex()==k)o.material.color.set(dye)})}bake(c,faces);const box=new T.Box3().setFromObject(c);c.position.y-=box.min.y;
    c.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=false;if(o.parent==c)o.castShadow=shadow}});b.add(c);g.add(b);g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);p.add(g);look('idle',false);return{g,b,look,i,ry,tall:wide&&[x,y,z,ry,s],wide,h:-1,big:1,joy:0,fear:0,wait:1+i*.73%2,face:''}});
  let t=0;
  return{all,cheer(k=1){for(const f of all){f.joy=Math.max(f.joy,1.1*k);f.fear=0;f.wait=f.i*.09%.4}},gasp(){for(const f of all){f.fear=1.1;f.joy=0;f.h=0;f.big=.35}},
    show(v){for(const f of all)f.g.visible=v},
    // at: 바라볼 곳 [x,z]. 없으면 처음 보던 쪽
    live(dt,at){t+=dt;const calm=G.calm;for(const f of all){if(!f.g.visible)continue;if(f.wide&&f.side!==G.tall){f.side=G.tall;const[x,y,z,r=0,s=1]=G.tall?f.tall:f.wide;f.g.position.set(x,y,z);f.g.rotation.y=r;f.g.scale.setScalar(s)}f.joy-=dt;f.fear-=dt;f.wait-=dt;const happy=f.joy>0,sad=f.fear>0;
      if(f.h<0&&f.wait<=0&&!calm){f.h=0;f.big=happy?1:.3;f.wait=happy?.12+f.i*.37%.2:2.4+f.i*1.31%2.2}
      let up=0,sq=calm?0:Math.sin(t*3.6+f.i*1.9)*.022;if(f.h>=0){f.h+=dt/(happy?.42:.55);up=Math.sin(Math.min(1,f.h)*Math.PI)*.85*f.big;if(f.h>=1){f.h=-1;f.sq=.16*f.big}sq+=up*.09}f.sq=(f.sq||0)*Math.exp(-dt*9);sq-=f.sq;if(sad)sq-=.09;
      const y=1+sq;f.b.position.y=up;f.b.scale.set(1/Math.sqrt(y),y,1/Math.sqrt(y));f.b.rotation.z=calm?0:happy?Math.sin(t*11+f.i)*.1:Math.sin(t*1.7+f.i)*.035;f.b.rotation.x=sad?-.13:0;
      if(at){let d=Math.atan2(at[0]-f.g.position.x,at[1]-f.g.position.z)-f.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));f.g.rotation.y+=d*Math.min(1,dt*3)}
      const shut=!calm&&(t+f.i*.83)%3.5<.11,m=happy?'happy':sad?'sad':'idle',k=m+shut;if(k!=f.face){f.look(m,shut);f.face=k}}}}}
