// 한입 카트의 카트: 김밥 바퀴를 단 도시락 통과 운전하는 캐릭터
import {character} from '../../js/chars.js';
export const CAST=[['tofu','두부','#ff4b3a'],['mandu','만두','#ff9d2e'],['shrimp','새우튀김','#2f8cf0'],['pancake','팬케이크','#8a5be0'],['kimbap','김밥','#f0579a'],['tok','주먹밥','#22a06b']];
export function createCars(G){const{T,S,add,rbox,cyl,sph,mat,glow}=G;
 return{build(id,color,skin=id){const g=G.group(),body=G.group(0,0,0,g),paint=G.look?G.look.gloss(color):mat(color),milk=mat('#fff3da',{roughness:.45});
  add(rbox(1.9,.62,2.9,.22),paint,0,.72,0,body);add(rbox(2.05,.2,3.05,.08),milk,0,1,0,body);add(rbox(1.5,.4,.7,.15),paint,0,.7,1.5,body);add(rbox(1.5,.6,.3,.12),paint,0,1.25,-1.3,body);
  for(const s of[-1,1]){add(cyl(.13,.17,.9,10),'#c98a4a',s*.5,.95,-1.6,body).rotation.x=1.2;add(sph(.17),glow('#fff8cf'),s*.52,.78,1.86,body)}
  const wheels=[[-1.08,1.02],[1.08,1.02],[-1.08,-.98],[1.08,-.98]].map(([x,z])=>{const w=G.group(x,.5,z,g);for(const[k,r,h]of[['#1d3527',.5,.42],['#fffdf5',.42,.46],['#ff8a2b',.17,.5]])add(cyl(r,r,h,20),k,0,0,0,w).rotation.z=Math.PI/2;return w});
  const[c,look]=character(skin);c.scale.setScalar(.72);c.position.set(0,1.85,-.15);c.rotation.y=.3;c.traverse(o=>{if(o.isMesh)o.castShadow=true});body.add(c);
  const lid=add(sph(2.5),mat('#9fdcff',{transparent:true,opacity:.34,roughness:.1,depthWrite:false}),0,1.6,0,g,false);lid.visible=false;look?.('idle');return{g,body,c,look,wheels,lid}}}}
