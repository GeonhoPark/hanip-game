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
const leaf=(x,y,z,s,k,a)=>{const m=add(ball(.13,12,8),k,x+Math.cos(a)*.1*s,y,z+Math.sin(a)*.1*s);m.scale.set(1.15*s,.3*s,.6*s);m.rotation.set(0,-a,.5,'YXZ')};
const windows=(d,y,x)=>{for(const s of[-1,1]){add(rbox(.44,.46,.06,.03),'#fffef8',s*x,y,d);add(rbox(.34,.36,.08,.03),'#7ccdf2',s*x,y,d)}};

// 둥근 나무. 열매 색을 주면 열매가 달린다
const round=(a,b,c,fruit,r=.07)=>{add(rod(.09,.13,.7),'#8c5229',0,.35,0);add(ball(.36),a,-.18,.85,.05);add(ball(.36),b,.2,.88,.08);add(ball(.42),c,0,1.18,-.03);if(fruit)for(const[x,y,z]of[[-.2,1.2,.33],[.24,1.32,.27],[.34,.85,.38],[-.36,.78,.32],[.42,1,-.18],[-.3,1.1,-.32]])add(ball(r,8,6),fruit,x,y,z)};

const SHAPE={
  house(){add(rbox(2.15,1.35,2.15,.14),'#fff0c9',0,.68,0);add(roof(2.02,1.35),'#ff5a45',0,1.98,0);add(rbox(.34,.7,.34,.05),'#c98a5a',.62,2,-.5);
    add(rbox(.56,.88,.1,.05),'#a8683a',0,.46,1.07);add(ball(.045),'#ffc93d',.16,.46,1.14);windows(1.07,.78,.7);const g=grp(0,0,0);g.rotation.y=Math.PI/2;for(const s of[-1,1]){add(rbox(.44,.46,.06,.03),'#fffef8',s*.5,.78,1.07,g);add(rbox(.34,.36,.08,.03),'#7ccdf2',s*.5,.78,1.07,g)}},
  windmill(){add(rod(.42,.66,1.75,24),'#ffdca6',0,.88,0);add(rod(.05,.56,.55,24),'#ff5a45',0,2,0);add(rbox(.36,.6,.12,.05),'#a8683a',0,.3,.6);add(ball(.13),'#8ad3f5',0,1.1,.5);add(rod(.05,.05,.3),'#8c5229',0,1.7,.5).rotation.x=Math.PI/2},
  blades(){add(ball(.1),'#ffc93d',0,0,.04);for(let i=0;i<4;i++){const g=grp(0,0,0);g.rotation.z=i*Math.PI/2;add(rbox(.05,1.05,.05,.02),'#8c5229',0,.55,0,g);add(rbox(.24,.78,.03,.01),'#fffef8',.14,.64,0,g)}},
  tree(){round('#4c9124','#68b038','#58a02c','#ff4a38')},
  orange(){round('#3d8433','#5aa53c','#4a9636','#ff9a1f',.085)},
  cherry(){round('#f58fb0','#ffb7cd','#ffa3bf','#fff0f5',.05)},
  maple(){round('#d9481f','#f58a2a','#e86a22')},
  pine(){add(rod(.08,.12,.5),'#8c5229',0,.25,0);for(const[r,h,y,c]of[[.48,.62,.66,'#2c7440'],[.39,.56,1,'#358549'],[.28,.5,1.34,'#419855']])add(new T.ConeGeometry(r,h,12),c,0,y,0)},
  palm(){for(let i=0;i<5;i++)add(rod(.075,.1,.3,8),i%2?'#a8743f':'#96632f',Math.sin(i*.35)*.07,.14+i*.27,0);for(let i=0;i<7;i++){const a=i*.898,m=add(ball(.3,8,6),i%2?'#4fa53a':'#3f9131',.1+Math.cos(a)*.28,1.42,Math.sin(a)*.28);m.scale.set(1.15,.16,.42);m.rotation.set(0,-a,-.42,'YXZ')}for(const a of[0,2,4])add(ball(.075,8,6),'#7a4a22',.1+Math.cos(a)*.1,1.3,Math.sin(a)*.1)},
  bush(){add(ball(.3),'#4c9124',-.15,.24,.02);add(ball(.27),'#68b038',.18,.22,.08);add(ball(.24),'#58a02c',.04,.36,-.1)},
  tulip(){for(const[x,z,k]of[[-.28,-.22,'#ff5a6e'],[.02,-.28,'#ffc93d'],[.28,-.16,'#ff8fb0'],[-.2,.18,'#ffb03a'],[.1,.12,'#e8405a'],[.3,.26,'#ffd75c'],[-.02,.36,'#ff8fb0']]){add(rod(.02,.025,.3,6),'#3b7a1e',x,.15,z);leaf(x,.1,z,.8,'#58a02c',x*7);const m=add(ball(.085,8,6),k,x,.35,z);m.scale.y=1.35;add(new T.ConeGeometry(.075,.1,6),k,x,.45,z)}},
  sunflower(){for(const[x,z,h]of[[-.24,-.12,.85],[.24,-.2,.72],[.05,.24,.6]]){add(rod(.025,.035,h,6),'#3b7a1e',x,h/2,z);for(const a of[0,3])leaf(x,h*.45,z,1.2,'#58a02c',a+x);for(let i=0;i<9;i++){const a=i*.698,m=add(ball(.07,6,5),'#ffc62e',x+Math.cos(a)*.14,h+Math.sin(a)*.14,z+.05);m.scale.z=.4}const c=add(ball(.11,10,8),'#6b3d1c',x,h,z+.07);c.scale.z=.5}},
  lavender(){for(let i=0;i<9;i++){const x=(i%3-1)*.27+Math.sin(i*5)*.05,z=(Math.floor(i/3)-1)*.27+Math.cos(i*4)*.05;add(rod(.015,.02,.3,5),'#5c8a3a',x,.15,z);add(new T.CapsuleGeometry(.05,.16,3,7),i%2?'#a78ff0':'#8a6fdc',x,.38,z)}},
  rose(){add(ball(.3),'#3f8a3a',-.1,.24,0);add(ball(.27),'#4c9a40',.16,.24,.06);for(const[x,y,z]of[[-.24,.36,.2],[.02,.46,.14],[.28,.36,.2],[.1,.26,.34],[-.12,.5,-.1],[.24,.44,-.1],[-.34,.22,.06]])add(ball(.08,8,6),'#e8324a',x,y,z)},
  wood(){for(const y of[.18,.4])add(rbox(1,.09,.06,.03),'#a8743f',0,y,0);for(const x of[-.4,.4])add(rod(.06,.07,.6,8),'#8c5229',x,.3,0)},
  hedge(){add(rbox(1,.56,.42,.12),'#4f9a34',0,.29,0);for(const[x,z]of[[-.3,.17],[.05,.18],[.34,.15],[-.15,-.17],[.22,-.18]])add(ball(.14,8,6),'#63ad42',x,.47,z)},
  stone(){for(const[x,y,w]of[[-.32,.13,.34],[.02,.13,.32],[.34,.13,.3],[-.18,.36,.34],[.17,.36,.34]])add(rbox(w,.24,.32,.07),y>.2?'#c9c3b4':'#b3ac9c',x,y,0)},
  gate(){for(const x of[-.42,.42])add(rod(.05,.06,1.2,8),'#fffef8',x,.6,0);const a=add(new T.TorusGeometry(.42,.05,8,18,Math.PI),'#fffef8',0,1.2,0);a.position.z=0;for(let i=0;i<9;i++){const q=i*Math.PI/8;add(ball(.1,7,5),i%2?'#ff8fb0':'#58a02c',Math.cos(q)*.42,1.2+Math.sin(q)*.42,.04)}},
  sand(){add(rbox(.96,.06,.96,.03),'#f0dba2',0,.02,0);for(const[x,z]of[[-.25,.2],[.2,-.28],[.3,.25],[-.15,-.2]])add(ball(.035,6,4),'#dcc07c',x,.055,z)},
  plank(){for(const z of[-.32,0,.32])add(rbox(.96,.07,.28,.03),z?'#b9834a':'#a8743f',0,.03,z)},
  brick(){add(rbox(.98,.04,.98,.02),'#e9d3b0',0,.01,0);for(let j=0;j<4;j++)for(let i=0;i<2;i++)add(rbox(.42,.06,.19,.02),(i+j)%2?'#d9694a':'#c85a3e',(i-.5)*.47+(j%2?.03:-.03),.035,(j-1.5)*.24)},
  post(){add(rod(.16,.2,.14,10),'#b3ac9c',0,.07,0);add(rod(.05,.06,.3,8),'#8f8878',0,.28,0);add(rod(.13,.1,.05,10),'#8f8878',0,.43,0);add(new T.ConeGeometry(.24,.18,8),'#7b7466',0,.86,0)},
  bench(){for(const z of[-.12,.02,.16])add(rbox(.9,.05,.12,.02),'#c98a4a',0,.32,z);for(const y of[.5,.64])add(rbox(.9,.1,.05,.02),'#b9783a',0,y,-.22);for(const x of[-.36,.36]){add(rbox(.07,.32,.36,.02),'#5b2a10',x,.16,.02);add(rbox(.07,.5,.05,.02),'#5b2a10',x,.5,-.25)}},
  scare(){add(rod(.04,.05,1.1,8),'#8c5229',0,.55,0);add(rod(.035,.035,.95,8),'#8c5229',0,.78,0).rotation.z=Math.PI/2;add(rbox(.4,.42,.24,.08),'#4f8fd0',0,.72,0);for(const s of[-1,1]){add(rbox(.26,.17,.18,.06),'#4f8fd0',s*.28,.8,0);add(ball(.06,7,5),'#ffd35c',s*.46,.8,0)}add(ball(.19,12,9),'#ffe0a8',0,1.1,0);for(const s of[-1,1])add(ball(.025,6,5),'#3a1c0c',s*.07,1.12,.175);add(rod(.32,.32,.03,16),'#e0a83a',0,1.22,0);add(new T.ConeGeometry(.2,.26,14),'#f0bc4c',0,1.36,0)},
  mail(){add(rod(.05,.06,.6,8),'#8c5229',0,.3,0);add(rbox(.34,.28,.48,.1),'#e8402c',0,.72,0);add(rbox(.22,.04,.02,.01),'#fffef8',0,.76,.245);add(rbox(.03,.2,.05,.01),'#ffc93d',.19,.84,-.04)},
  barrel(){const b=add(ball(.3,14,10),'#a8683a',0,.34,0);b.scale.y=1.12;for(const y of[.2,.48])add(rod(.3,.3,.05,16),'#6b6a70',0,y,0);add(rod(.22,.22,.04,14),'#8c5229',0,.66,0)},
  hay(){add(rbox(.8,.46,.56,.1),'#f0c552',0,.24,0);for(const x of[-.2,.2])add(rbox(.05,.48,.58,.02),'#c8862c',x,.24,0);add(rbox(.5,.28,.4,.08),'#f7d470',.05,.58,-.02)},
  sign(){add(rod(.045,.055,.7,8),'#8c5229',0,.35,0);const a=add(rbox(.62,.22,.07,.03),'#d9a05c',.06,.66,.04);a.rotation.z=.06;const b=add(rbox(.5,.18,.07,.03),'#c98a4a',-.06,.42,.04);b.rotation.z=-.08},
  picnic(){for(let i=0;i<4;i++)for(let j=0;j<4;j++)add(rbox(.43,.04,.43,.01),(i+j)%2?'#fffef8':'#ff7a6a',(i-1.5)*.43,.025,(j-1.5)*.43);add(rbox(.5,.3,.34,.08),'#c98a4a',-.35,.2,-.3);add(rbox(.52,.05,.36,.02),'#a8683a',-.35,.36,-.3);for(const[x,z,c]of[[.3,.1,'#e8324a'],[.45,.2,'#ff9a1f'],[.3,.32,'#7cc143']])add(ball(.09,9,7),c,x,.12,z);add(rod(.2,.16,.04,14),'#fffef8',-.2,.07,.4);add(rod(.13,.13,.06,12),'#ffd35c',-.2,.11,.4)},
  well(){add(rod(.62,.68,.6,18),'#b3ac9c',0,.3,0);add(rod(.5,.5,.02,18),'#3f86b8',0,.605,0);const r=add(new T.TorusGeometry(.58,.09,8,20),'#cfc9ba',0,.62,0);r.rotation.x=Math.PI/2;for(const x of[-.56,.56])add(rod(.06,.06,1.1,8),'#8c5229',x,1.1,0);add(roof(.95,.6),'#ff5a45',0,1.9,0);add(rod(.05,.05,1.1,8),'#a8743f',0,1.45,0).rotation.z=Math.PI/2;add(rod(.02,.02,.4,5),'#e9d3b0',0,1.24,0);add(rod(.14,.11,.2,10),'#a8743f',0,.98,0)},
  tent(){const g=add(new T.ConeGeometry(1.12,1.5,4).toNonIndexed(),'#ffb03a',0,.76,0);g.geometry.rotateY(Math.PI/4);g.geometry.computeVertexNormals();const d=add(new T.ConeGeometry(.42,.95,3),'#7a3a1c',0,.45,.56);d.scale.z=.35;add(rod(.03,.03,.3,6),'#8c5229',0,1.6,0);const f=add(rbox(.3,.17,.03,.01),'#e8402c',.16,1.68,0);f.rotation.z=.05},
  fountain(){add(rod(.95,.98,.26,26),'#cfc9ba',0,.13,0);add(rod(.82,.82,.02,26),'#6fc4f0',0,.265,0);add(rod(.13,.2,.6,12),'#b9b2a2',0,.5,0);add(rod(.46,.2,.14,18),'#cfc9ba',0,.84,0);add(rod(.4,.4,.02,18),'#8ad3f5',0,.915,0);add(rod(.05,.09,.3,10),'#cfe9f8',0,1.05,0);for(let i=0;i<8;i++){const a=i*.785;add(ball(.055,6,5),'#d9f1fc',Math.cos(a)*.18,1.16,Math.sin(a)*.18);add(ball(.05,6,5),'#bfe6fa',Math.cos(a+.4)*.52,.62,Math.sin(a+.4)*.52)}},
  barn(){add(rbox(1.6,1,1.5,.08),'#d9412c',0,.5,0);add(roof(1.42,.95),'#7a3a24',0,1.42,0);add(rbox(.72,.74,.08,.03),'#fffef8',0,.38,.75);add(rbox(.6,.64,.1,.02),'#b8321f',0,.36,.76);for(const s of[-1,1]){const m=add(rbox(.07,.82,.04,.01),'#fffef8',0,.36,.82);m.rotation.z=s*.76}add(rbox(.3,.24,.06,.02),'#fffef8',0,.92,.74)},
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
// 농장 둘레의 숲. 수백 그루라서 면이 적은 모양을 쓴다. 키가 1쯤 되게 맞춰서 farm.js가 크기만 바꾼다
const WOOD={
  bush(){add(ball(.42,12,8),'#5c9c38',-.12,.3,0);add(ball(.36,12,8),'#6fb044',.26,.26,.1)},
  bloom(){add(ball(.4,12,8),'#68a83e',0,.28,0);for(const[x,y,z]of[[.2,.5,.24],[-.24,.52,.12],[.02,.64,-.08],[.3,.44,-.12]])add(ball(.09,8,6),'#ffd9e4',x,y,z)},
  leafy(){add(rod(.06,.09,.4,5),'#7d4a26',0,.18,0);add(ball(.34,12,8),'#4b8f30',-.09,.56,.03);add(ball(.29,12,8),'#5ea63a',.13,.7,-.03)},
  pine(){add(rod(.05,.07,.25,5),'#7d4a26',0,.1,0);add(new T.ConeGeometry(.33,.56,11),'#2f7a45',0,.45,0);add(new T.ConeGeometry(.24,.48,11),'#3c9052',0,.77,0)},
  // 먼 곳은 나무 여러 그루를 뭉친 덩어리로 채운다
  grove(){for(const[x,y,z,r,c]of[[-.3,.3,.1,.36,'#47882f'],[.28,.34,.22,.36,'#549a37'],[.05,.42,-.28,.38,'#3e7d34']])add(ball(r,7,5),c,x,y,z)}
};
let wild=null;export const woods=()=>wild??=Object.fromEntries(Object.entries(WOOD).map(([k,f])=>[k,merge(model(f)[0])]));
let made=null;const pals={};
export const shapes=()=>made??=Object.fromEntries(Object.entries(SHAPE).map(([k,f])=>[k,merge(model(f)[0])]));
// 만든 모양은 농장을 다시 열 때 또 쓴다. 캐릭터는 표정마다 하나씩: 보통, 눈 감음, 웃음
export function friend(id){if(pals[id])return pals[id];const[g,look]=character(id);g.scale.setScalar(.36);const at=(m,s)=>{look(m,s);return merge(g)},r=[at('idle',false),at('idle',true),at('happy',false)];let low=0;const p=r[0].attributes.position;for(let i=0;i<p.count;i++)low=Math.min(low,p.getY(i));for(const q of r)q.translate(0,-low,0);return pals[id]=r}
