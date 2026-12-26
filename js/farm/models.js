// 농장 물건들의 3D 모양. 종류마다 한 덩어리로 합쳐서, 같은 물건은 몇 개든 한 번에 그린다.
import * as T from '../../vendor/three.module.min.js';
import {add,grp,rbox,model,character} from '../chars.js';

// 보이는 것만 모아 색까지 담은 도형 하나로 합친다
export function merge(root){
  const P=[],N=[],C=[],I=[],v=new T.Vector3(),n3=new T.Matrix3();root.updateMatrixWorld(true);
  root.traverseVisible(o=>{if(!o.isMesh)return;const g=o.geometry,a=g.attributes,base=P.length/3,c=o.material.color;n3.getNormalMatrix(o.matrixWorld);
    for(let i=0;i<a.position.count;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(o.matrixWorld);P.push(v.x,v.y,v.z);v.fromBufferAttribute(a.normal,i).applyMatrix3(n3).normalize();N.push(v.x,v.y,v.z);C.push(c.r,c.g,c.b)}
    const m=g.index?g.index.count:a.position.count;for(let i=0;i<m;i++)I.push(base+(g.index?g.index.getX(i):i))});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g}

const ball=(r,a=12,b=9)=>new T.SphereGeometry(r,a,b),rod=(a,b,h,n=10)=>new T.CylinderGeometry(a,b,h,n);
const roof=(r,h)=>{const g=new T.ConeGeometry(r,h,4).toNonIndexed();g.rotateY(Math.PI/4);g.computeVertexNormals();return g};
const soil=()=>{add(rbox(1.86,.24,1.86,.07),'#8a5230',0,.08,0);for(const z of[-.66,-.22,.22,.66]){const m=add(new T.CapsuleGeometry(.12,1.35,3,8),'#a8683a',0,.17,z);m.rotation.z=Math.PI/2;m.scale.x=.7}};
const each=f=>{for(const z of[-.66,-.22,.22,.66])for(const x of[-.6,0,.6])f(x+Math.sin(x*9+z*7)*.05,z)};
const leaf=(x,y,z,s,k,a)=>{const m=add(ball(.13,8,6),k,x+Math.cos(a)*.1*s,y,z+Math.sin(a)*.1*s);m.scale.set(1.15*s,.3*s,.6*s);m.rotation.set(0,-a,.5,'YXZ')};
const windows=(d,y,x)=>{for(const s of[-1,1]){add(rbox(.44,.46,.06,.03),'#fffef8',s*x,y,d);add(rbox(.34,.36,.08,.03),'#7ccdf2',s*x,y,d)}};

const SHAPE={
  house(){add(rbox(2.15,1.35,2.15,.14),'#fff0c9',0,.68,0);add(roof(2.02,1.35),'#ff5a45',0,1.98,0);add(rbox(.34,.7,.34,.05),'#c98a5a',.62,2,-.5);
    add(rbox(.56,.88,.1,.05),'#a8683a',0,.46,1.07);add(ball(.045),'#ffc93d',.16,.46,1.14);windows(1.07,.78,.7);const g=grp(0,0,0);g.rotation.y=Math.PI/2;for(const s of[-1,1]){add(rbox(.44,.46,.06,.03),'#fffef8',s*.5,.78,1.07,g);add(rbox(.34,.36,.08,.03),'#7ccdf2',s*.5,.78,1.07,g)}},
  windmill(){add(rod(.42,.66,1.75,24),'#ffdca6',0,.88,0);add(rod(.05,.56,.55,24),'#ff5a45',0,2,0);add(rbox(.36,.6,.12,.05),'#a8683a',0,.3,.6);add(ball(.13),'#8ad3f5',0,1.1,.5);add(rod(.05,.05,.3),'#8c5229',0,1.7,.5).rotation.x=Math.PI/2},
  blades(){add(ball(.1),'#ffc93d',0,0,.04);for(let i=0;i<4;i++){const g=grp(0,0,0);g.rotation.z=i*Math.PI/2;add(rbox(.05,1.05,.05,.02),'#8c5229',0,.55,0,g);add(rbox(.24,.78,.03,.01),'#fffef8',.14,.64,0,g)}},
  tree(){add(rod(.09,.13,.7),'#8c5229',0,.35,0);add(ball(.36),'#4c9124',-.18,.85,.05);add(ball(.36),'#68b038',.2,.88,.08);add(ball(.42),'#58a02c',0,1.18,-.03);for(const[x,y,z]of[[-.2,1.2,.33],[.24,1.32,.27],[.34,.85,.38],[-.36,.78,.32],[.42,1,-.18],[-.3,1.1,-.32]])add(ball(.07,8,6),'#ff4a38',x,y,z)},
  fence(){for(const y of[.2,.42])add(rbox(1,.08,.05,.02),'#fff4d8',0,y,0);for(const x of[-.36,0,.36]){add(rbox(.13,.56,.1,.04),'#fffef8',x,.29,.02);}},
  path(){for(const[x,z,r]of[[-.23,-.24,.23],[.25,-.2,.2],[-.24,.25,.2],[.23,.24,.24]]){const m=add(rod(r,r*1.06,.07,12),'#f3dcab',x,.03,z);m.rotation.y=x*9}},
  pond(){add(rod(.93,.97,.1,30),'#ecd29a',0,.04,0);add(rod(.8,.8,.02,30),'#56b6ec',0,.1,0);add(rod(.17,.17,.02,14),'#58a02c',.35,.12,.3);add(rod(.13,.13,.02,14),'#6fbb3c',-.35,.12,-.3);for(let i=0;i<5;i++)add(ball(.06,8,6),'#ff9fba',.35+Math.cos(i*1.257)*.06,.17,.3+Math.sin(i*1.257)*.06);add(ball(.045,8,6),'#ffd75c',.35,.2,.3)},
  flower(){for(const[x,z,k]of[[-.25,-.18,'#ff7a9c'],[.2,-.25,'#ffc93d'],[.27,.2,'#a78ff0'],[-.18,.26,'#ff5a45']]){add(rod(.02,.025,.26,6),'#3b7a1e',x,.13,z);leaf(x,.08,z,.7,'#58a02c',x*9);for(let i=0;i<5;i++)add(ball(.065,7,5),k,x+Math.cos(i*1.257)*.08,.29,z+Math.sin(i*1.257)*.08);add(ball(.055,7,5),'#fff0c9',x,.32,z)}},
  lamp(){add(rod(.12,.16,.1),'#5b2a10',0,.05,0);add(rod(.04,.05,1.05),'#5b2a10',0,.55,0);add(new T.ConeGeometry(.24,.2,14),'#ff5a45',0,1.42,0)},
  bulb(){add(ball(.17,14,10),'#ffffff',0,1.22,0)},
  soil(){soil()},
  sprout(){soil();each((x,z)=>{for(const a of[0,2.1,4.2])leaf(x,.33,z,.75,a?'#7cc143':'#58a02c',a+x)})},
  bean(){soil();each((x,z)=>{add(rod(.025,.035,.4,6),'#3b7a1e',x,.42,z);for(let i=0;i<5;i++)leaf(x,.42+i*.06,z,1.15,i%2?'#7cc143':'#58a02c',i*2.4+x);for(const s of[-1,1]){const p=add(new T.CapsuleGeometry(.045,.16,3,7),'#c3ea7a',x+s*.13,.38,z+.1);p.rotation.z=s*.35}})},
  young(){soil();each((x,z)=>{add(rod(.02,.03,.28,6),'#3b7a1e',x,.36,z);for(let i=0;i<4;i++)leaf(x,.38+i*.05,z,1.05,i%2?'#7cc143':'#58a02c',i*1.9+x)})},
  carrot(){soil();each((x,z)=>{add(new T.ConeGeometry(.15,.42,10),'#ff7a1c',x,.42,z).rotation.x=Math.PI;for(let i=0;i<5;i++){const a=i*1.257+x,l=add(ball(.06,6,5),i%2?'#58a02c':'#7cc143',x+Math.cos(a)*.08,.76,z+Math.sin(a)*.08);l.scale.set(.6,3.2,.6);l.rotation.set(Math.sin(a)*.45,0,-Math.cos(a)*.45)}})},
  coin(){const g=add(rod(.26,.26,.09,22),'#ffc62e');g.rotation.x=Math.PI/2;for(const s of[-1,1])add(rod(.17,.17,.03,18),'#ffe27a',0,0,s*.045).rotation.x=Math.PI/2},
  wheat(){soil();each((x,z)=>{for(const[a,b]of[[-.08,.05],[.09,.02],[0,-.09]]){add(rod(.014,.018,.5,5),'#c8962c',x+a,.44,z+b);const e=add(ball(.06,7,6),a?'#ffd35c':'#f2b93a',x+a,.74,z+b);e.scale.set(.85,2.1,.85);e.rotation.z=-a*2}})}
};
let made=null;const pals={};
export const shapes=()=>made??=Object.fromEntries(Object.entries(SHAPE).map(([k,f])=>[k,merge(model(f)[0])]));
// 만든 모양은 농장을 다시 열 때 또 쓴다. 캐릭터는 표정마다 하나씩: 보통, 눈 감음, 웃음
export function friend(id){if(pals[id])return pals[id];const[g,look]=character(id);g.scale.setScalar(.36);const at=(m,s)=>{look(m,s);return merge(g)},r=[at('idle',false),at('idle',true),at('happy',false)];let low=0;const p=r[0].attributes.position;for(let i=0;i<p.count;i++)low=Math.min(low,p.getY(i));for(const q of r)q.translate(0,-low,0);return pals[id]=r}
