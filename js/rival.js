// 함께 하는 상대를 화면에 그린다: 반투명한 몸, 머리 위 닉네임
import {SIGN} from './lang.js';
import * as T from '../vendor/three.module.min.js';
export function tag(p){const c=document.createElement('canvas');c.width=512;c.height=112;const g=c.getContext('2d');g.font=`54px ${SIGN},sans-serif`;const w=Math.min(496,g.measureText(p.nick).width+56);g.fillStyle=p.color;g.beginPath();g.roundRect(256-w/2,10,w,82,41);g.fill();g.lineWidth=6;g.strokeStyle='#fffaf0';g.stroke();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(p.nick,256,53,w-40);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.renderOrder=9;return s}
export function ghostify(o,color,op=.5){const k=new T.Color(color);o.traverse(m=>{if(!m.material)return;m.castShadow=false;m.material=m.material.length?m.material.map(one):one(m.material)});
  function one(m){m=m.clone();m.transparent=true;m.opacity=op;m.color?.lerp(k,.22);return m}return o}
// make(p,i)는 {g, v0, draw(v,dt), top, solid, tag}. v0은 첫 위치가 오기 전의 값
export function createRivals(scene,m,make,size=1){
  const list=m.others.map((p,i)=>{const r=make(p,i);if(!r.solid)ghostify(r.g,p.color);const s=tag(p);s.scale.set(2.9*size,.634*size,1);scene.add(s);return{p,s,...r,r}});
  return{list,of:slot=>list.find(x=>x.p.slot==slot),frame(dt,on){for(const x of list){const v=m.sample(x.p.slot)||x.v0,ok=on&&(!m.isOut(x.p.slot)||x.stay);x.g.visible=x.s.visible=ok;if(!ok){x.r.hide?.();continue}x.r.draw(v,dt);if(x.tag)x.tag(x.s);else x.s.position.set(x.g.position.x,x.g.position.y+x.top,x.g.position.z)}}};
}
