// 게임 속 캐릭터에 스킨을 입힌다. 모습만 바뀌고 크기, 부딪히는 자리, 점수는 그대로다.
// 게임마다 캐릭터를 따로 만들어서, chars.js 캐릭터의 크기에 맞춘 옷(dress.js)을 떼어 내어 게임 캐릭터의 크기로 맞춘다
import * as T from '../vendor/three.module.min.js';
import {dressInto} from './chars.js';
import {bake} from './bake.js';
export {dressed} from './skins.js';
const TOP=.75;
// 스킨이 아니면 null. root: 캐릭터 가운데에 붙일 묶음(body: 몸에 두른 것, head: 머리 위의 것), dye(색, 없을 때): 스킨이 바꾼 색
export function outfit(id,fine=true){
  const g=new T.Group();if(!id||!dressInto(id,g,fine))return null;const root=new T.Group();root.name='suit-'+id;const body=new T.Group(),head=new T.Group(),map=g.userData.dye||{};
  // 몸이 납작해져도 모자는 찌그러지지 않게 따로 둔다. one: 몸 전체를 감싸는 옷은 나누지 않는다
  for(const c of[...g.children]){const up=c.position.y>=.7&&!g.userData.one;if(up)c.position.y-=TOP;(up?head:body).add(c)}
  head.position.y=TOP;for(const x of[body,head]){if(x.children.length)bake(x);x.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.transparent;o.receiveShadow=true}});root.add(x)}
  return{id,root,body,head,dye:(c,no)=>map[c]||no,
    // 네모난 두부의 지금 크기에 맞춘다
    box(w,h,d){const a=w/1.7,b=h/1.5,c=d/1.6;body.scale.set(a,b,c);head.scale.setScalar(Math.cbrt(a*b*c));head.position.y=h/2}}}
