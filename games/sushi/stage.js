// 한입 초밥의 가게: 카운터, 도는 벨트, 나무판, 손님과 주문판, 초밥 모형. 게임 규칙에는 닿지 않는다
import {T,cl,ease} from '../../js/kit.js';
import {st,rgb,blend} from '../../js/parts.js';
import {createLiving} from '../../js/living.js';
import {createCrowd} from '../../js/crowd.js';
import {merge} from '../../js/farm/models.js';
import {touch} from '../../js/touch.js';
import {KINDS,SEATS} from './board.js';
export const LANE=[-1.75,.35],TOP=.62,SEAT=[-2.75,0,2.75],BOARDZ=-4.15;
const CAP=90;
export function createStage(G,K){
  const V=createLiving(G,K);G.live=dt=>V.live(dt);const{S,mat,glow,rbox,box,cyl,sph,calm}=G,L=G.look,grp=(x=0,y=0,z=0,p=S)=>G.group(x,y,z,p),add=(g,m,x=0,y=0,z=0,p=S,cast=true)=>{const o=G.add(g,m,x,y,z,p,cast);if(!cast)o.receiveShadow=false;return o},feel=(m,k,o)=>L?touch(m,k,o):m;
  // ---- 가게: 나무 벽과 창살, 드리운 천, 등불, 돌 바닥
  const dark=K.M.wood('#6b3f28',.5),pale=(()=>{const m=K.M.wood('#f2cf98',.5);if(m.map){m.map=m.map.clone();m.map.repeat.set(3,2);m.map.needsUpdate=true}return m})(),steel=K.steel(.22),gold=K.steel(.24,{color:'#ffcf5a'});
  {const w=add(new T.PlaneGeometry(40,14),K.food('#fff',{roughness:.85,map:V.pic('sushiW',512,512,(u,v)=>{const n=K.n1(u*3,v*3,4);return blend(rgb('#f3dcb2'),rgb('#e2c08c'),n*.7)},3,1)}),0,5,-9.6,S,false);w.receiveShadow=true;for(let i=0;i<11;i++)add(rbox(.26,14,.3,.06),dark,(i-5)*3.1,5,-9.4,S,false);for(const y of[1.5,7.4])add(rbox(40,.3,.34,.08),dark,0,y,-9.36,S,false);
   const c=['#2a62a8','#2f6db8'].map(c=>K.food(c,{roughness:.9,bumpMap:V.cloth(),bumpScale:.5,side:2}));for(let i=0;i<8;i++){const x=(i-3.5)*2.05,a=add(rbox(1.95,2.1,.05,.02),c[i%2],x,6.1,-8.7,S,false);a.rotation.x=.05;add(new T.CircleGeometry(.44,30),glow('#fff4de'),x,6.1,-8.66,S,false).rotation.x=.05;if(!calm)V.add(t=>a.rotation.x=.05+Math.sin(t*1.1+i*.7)*.035)}const r=add(cyl(.07,.07,18,12),dark,0,7.15,-8.7,S,false);r.rotation.z=Math.PI/2;
   for(const s of[-1,1])for(const[x,z]of[[7.2,-6.6]]){const g=grp(s*x,5.2,z);add(sph(.72,24),glow('#ff7a4a'),0,0,0,g,false).scale.y=1.12;for(const y of[-.76,.76])add(cyl(.32,.32,.16,18),dark,0,y,0,g,false)}
   const fl=add(new T.PlaneGeometry(60,40),V.stoneM(16,11,'#d9c2a4','#b89a78','#8a6f54'),0,-2.4,2,S,false);fl.rotation.x=-Math.PI/2;fl.receiveShadow=true}
  // ---- 카운터와 벨트 두 줄
  add(rbox(40,2.2,1.5,.1),dark,0,-1.32,-3.35);add(rbox(40,.2,1.75,.08),pale,0,-.12,-3.35);add(rbox(40,2.4,12,.12),pale,0,-1.26,3.4);
  const beltT=(()=>{const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');g.fillStyle='#4a5560';g.fillRect(0,0,128,128);for(let i=0;i<4;i++){g.fillStyle='#5a6672';g.fillRect(i*32+2,4,27,120);g.fillStyle='#6d7a87';g.fillRect(i*32+2,4,27,6)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.repeat.set(12,1);t.anisotropy=8;return t})();
  const belts=LANE.map((z,i)=>{const t=i?beltT.clone():beltT;add(rbox(40,.5,1.66,.1),steel,0,.2,z);const b=add(new T.PlaneGeometry(40,1.34),K.food('#fff',{map:t,roughness:.45}),0,.462,z,S,false);b.receiveShadow=true;b.rotation.x=-Math.PI/2;for(const s of[-1,1]){add(rbox(40,.12,.1,.05),gold,0,.5,z+s*.74)}return t});
  for(const[x,z,k]of[[-9.6,3.2,'sauce'],[9.8,3.4,'bowls']]){const g=K.prop[k]();g.position.set(x,-.05,z);S.add(g)}
  // ---- 나무판 네 개
  let boards=[];const wood=K.M.wood('#d99a5c',.5),foot=K.M.wood('#8a5230',.5);
  function trays(at,w){for(const b of boards)b.g.removeFromParent();boards=at.map(([x,z])=>{const g=grp(x,-.06,z);add(rbox(w,.17,1.42,.07),wood,0,.3,0,g);for(const s of[-1,1])add(rbox(.24,.24,1.2,.05),foot,s*(w/2-.5),.12,0,g);const r=add(rbox(w+.12,.05,1.54,.025),glow('#ffd23a',{transparent:true,opacity:0,depthWrite:false}),0,.2,0,g,false);for(let i=0;i<3;i++){const s=add(new T.PlaneGeometry(.84,1.02),glow('#7a4522',{transparent:true,opacity:.16,depthWrite:false}),(i-1)*w*.31,.39,0,g,false);s.rotation.x=-Math.PI/2}return{g,r,w,x,z,b:0,no:0}});return boards}
  // ---- 초밥 모형: 종류마다 한 덩어리로 합쳐 한 번에 그린다
  const D=[],tmp=new T.Group(),m=c=>new T.MeshStandardMaterial({color:c}),part=(g,c,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m(c));o.position.set(x,y,z);tmp.add(o);return o},pack=f=>{tmp.clear();f();const g=merge(tmp,false,false);tmp.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});return g};
  // 밥 위를 덮는 얇은 조각. 끝이 아래로 처진다
  const drape=(w,h,d,sag,n=16)=>{const g=new T.BoxGeometry(w,h,d,n,4,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=x/w*2,v=z/d*2,e=Math.pow(Math.pow(Math.abs(u),5)+Math.pow(Math.abs(v),5),.2),q=e>.72?1-(e-.72)*.3:1;p.setXYZ(i,x*q,y*(e>.8?1-(e-.8)*2.2:1)-sag*Math.pow(Math.abs(u),2.4)-.07*Math.pow(Math.abs(v),3),z*q)}g.computeVertexNormals();return g},onTop=(x,z,w,d,sag)=>-sag*Math.pow(Math.abs(x/w*2),2.4)-.07*Math.pow(Math.abs(z/d*2),3);
  const line=(x0,lean,c,w,d,sag,y,r=.022)=>part(new T.TubeGeometry(new T.CatmullRomCurve3([-.44,-.22,0,.22,.44].map(t=>new T.Vector3(x0+lean*t,y+onTop(x0+lean*t,t*d,w,d,sag),t*d))),10,r,5),c);
  const RICE=pack(()=>{part(rbox(1.0,.36,.58,.16),'#fffdf6',0,.18,0)}),W=1.18,Z=.7,SAG=.13,Y=.45;
  const top=(c,lines,h=.17)=>pack(()=>{part(drape(W,h,Z,SAG),c,0,Y,0);lines?.()});
  const cone=(a,b,h,n=30)=>new T.CylinderGeometry(a,b,h,n);
  const MAKE={salmon:()=>top('#ff7d42',()=>{for(let i=0;i<5;i++)line(-.42+i*.21,.24,'#ffd8bf',W,Z,SAG,Y+.088)}),
    egg:()=>pack(()=>{part(rbox(1.12,.27,.64,.09),'#ffcf33',0,.48,0);part(rbox(1.0,.03,.5,.014),'#f2ae1c',0,.61,0);part(rbox(.24,.66,.68,.05),'#1b3325',0,.33,0)}),
    roll:()=>pack(()=>{for(const[x,z]of[[-.27,.02],[.29,-.02]]){part(cone(.3,.3,.42),'#1b3325',x,.21,z);part(cone(.255,.255,.44),'#fffdf6',x,.212,z);part(cone(.13,.13,.46),'#6fc53c',x,.214,z);part(cone(.07,.07,.47),'#c9f08a',x,.215,z)}}),
    roe:()=>pack(()=>{const g=cone(.5,.48,.44,36);g.scale(1.08,1,.74);part(g,'#1b3325',0,.22,0);for(let i=0;i<26;i++){const a=i*2.4,r=Math.sqrt(i/26)*.86;part(new T.SphereGeometry(.105,12,9),i%4?'#ff6a1f':'#ff8d3a',Math.cos(a)*r*.46,.47+.1*(1-r)+(i%3)*.02,Math.sin(a)*r*.32)}part(rbox(.18,.05,.16,.02),'#7fcf4a',.22,.63,.05)}),
    tuna:()=>top('#c81e36',()=>{for(let i=0;i<3;i++)line(-.32+i*.32,.2,'#e8566a',W,Z,SAG,Y+.088,.014)}),
    shrimp:()=>top('#fff1e4',()=>{for(let i=0;i<5;i++)line(-.36+i*.19,.02,'#ff7a5c',W,Z,SAG,Y+.082,.042);for(const s of[-1,1]){const f=part(new T.SphereGeometry(.15,14,10),'#f0432a',.66,.42,s*.11);f.scale.set(1.35,.35,.65);f.rotation.y=-s*.5}},.15),
    squid:()=>top('#f4f1ff',()=>{part(rbox(.2,.62,.76,.04),'#1b3325',0,.32,0);for(let i=0;i<4;i++)if(i%3==0)line(-.36+i*.24,.02,'#d9d2f2',W,Z,SAG,Y+.088,.013)}),
    eel:()=>top('#7a3512',()=>{for(let i=0;i<4;i++)line(-.33+i*.22,-.3,'#3f1a08',W,Z,SAG,Y+.088,.026);part(rbox(.2,.62,.76,.04),'#1b3325',0,.32,0);for(let i=0;i<9;i++)part(new T.SphereGeometry(.026,6,5),'#ffe6b0',-.42+i*.105+(i>3?.05:0),Y+.09-.13*Math.pow(Math.abs((-.42+i*.105)/W*2),2.4),(i%3-1)*.17)},.16)};
  const inst=(g,mt,n=CAP,cast=true)=>{const o=new T.InstancedMesh(g,mt,n);o.frustumCulled=false;o.castShadow=cast;o.receiveShadow=cast;o.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(o);D.push(o);return o};
  const fish=L?new T.MeshPhysicalMaterial({vertexColors:true,roughness:.3,clearcoat:.75,clearcoatRoughness:.25}):new T.MeshStandardMaterial({vertexColors:true,roughness:.5}),riceM=feel(new T.MeshStandardMaterial({vertexColors:true,roughness:.6}),'rice',{s:2.2});
  const rice=inst(RICE,riceM),NIGIRI=[1,0,0,0,1,1,1,1],tops=KINDS.map(([k])=>inst(MAKE[k](),fish));NIGIRI[1]=1;
  const plate=inst(K.lathe([[0,0],[.3,0],[.33,.03],[.56,.1],[.6,.14],[.55,.13],[.34,.07],[0,.06]],36),K.wet('#fff',.2,1,{side:2}));for(let i=0;i<CAP;i++)plate.setColorAt(i,new T.Color('#fff'));
  const cup=inst(pack(()=>{part(K.lathe([[0,0],[.26,0],[.3,.04],[.36,.55],[.33,.56],[.28,.1],[0,.08]],30),'#5fae5a');part(cone(.33,.32,.03),'#cfe88a',0,.47,0);part(new T.TorusGeometry(.345,.03,8,30),'#fff8e6',0,.55,0).rotation.x=Math.PI/2}),fish,3);
  const O=new T.Object3D(),col=new T.Color();let nr=0,np=0,nc=0,nt=KINDS.map(()=>0);
  function begin(){nr=np=nc=0;nt.fill(0)}
  function put(k,x,y,z,s=1,ry=0,rz=0,rx=0){if(s<=.02)return;O.position.set(x,y,z);O.rotation.set(rx,ry,rz);O.scale.setScalar(s);O.updateMatrix();if(k=='tea'){nc<3&&cup.setMatrixAt(nc++,O.matrix);return}if(nt[k]>=CAP||nr>=CAP)return;if(NIGIRI[k])rice.setMatrixAt(nr++,O.matrix);tops[k].setMatrixAt(nt[k]++,O.matrix)}
  function dish(x,y,z,c,s=1){if(np>=CAP)return;O.position.set(x,y,z);O.rotation.set(0,0,0);O.scale.setScalar(s);O.updateMatrix();plate.setMatrixAt(np,O.matrix);plate.setColorAt(np++,col.set(c))}
  function end(){rice.count=nr;plate.count=np;cup.count=nc;tops.forEach((o,i)=>o.count=nt[i]);for(const o of D)o.instanceMatrix.needsUpdate=true;plate.instanceColor.needsUpdate=true}
  // ---- 손님과 주문판
  const crowd=createCrowd(G,['tofu','egg','kimbap','mandu','fridge','pancake','pang','fruit'].map(id=>[id,0,-9,-5.35,0,1.08]));G.crowd=crowd;for(const f of crowd.all)f.g.visible=false;
  const paper=K.food('#fffaf0',{roughness:.7}),rim=K.wet('#8a4a2a',.4,.5),notes=SEAT.map(x=>{const g=grp(x,3.05,BOARDZ),b=[1,2].map(n=>{const q=grp(0,0,0,g),w=n>1?2.5:1.75;add(rbox(w+.14,1.42,.1,.09),rim,0,0,-.06,q);add(rbox(w,1.28,.1,.08),paper,0,0,0,q);const t=add(new T.ConeGeometry(.2,.34,4),rim,0,-.84,-.05,q);t.rotation.x=Math.PI;add(rbox(w-.24,.2,.05,.024),'#5b2a10',0,-.45,.05,q,false);const f=add(new T.PlaneGeometry(w-.32,.12),glow('#58c42f'),0,-.45,.085,q,false);return{q,f,w:w-.32}});g.visible=false;return{g,b}});
  const check=SEAT.map(()=>[0,1].map(()=>{const g=grp(),c=glow('#3fae2a');add(rbox(.13,.32,.06,.03),c,-.13,-.05,0,g,false).rotation.z=.75;add(rbox(.13,.58,.06,.03),c,.1,.05,0,g,false).rotation.z=-.65;g.visible=false;return g}));
  const G1=new T.Color('#58c42f'),G2=new T.Color('#ffb81f'),G3=new T.Color('#f0402a');
  // 손님 한 자리를 그린다. tilt: 카메라 쪽으로 기울이는 각도
  function seat(i,g,t,tilt){const n=notes[i];if(!g){n.g.visible=false;check[i].forEach(c=>c.visible=false);return}
    const f=crowd.all[g.who],x=SEAT[i],u=g.gone?1-cl((g.gone-.55)/.45,0,1):ease(cl(g.age/.4,0,1)),k=g.left/g.max;f.g.visible=true;f.g.position.set(x,-2.9+u*2.35,-5.35);f.g.rotation.y=-x*.03;if(g.gone&&g.happy)f.joy=.3;else if(k<.3||g.gone)f.fear=.3;
    n.g.visible=!g.gone||g.happy&&g.gone<.5;n.g.position.y=3.02+(calm?0:Math.sin(t*2+i)*.04);n.g.rotation.x=-tilt;n.g.scale.setScalar(Math.max(.01,g.gone?1-cl(g.gone/.5,0,1)**3:ease(cl((g.age-.2)/.3,0,1)))*(1+(k<.3&&!calm&&!g.gone?Math.sin(t*14)*.025:0)));const two=g.want.length>1;n.b.forEach((b,j)=>b.q.visible=two==!!j);const b=n.b[+two];b.f.scale.x=Math.max(.001,k);b.f.position.x=-b.w*(1-k)/2;b.f.material.color.copy(k>.5?G2:G3).lerp(k>.5?G1:G2,k>.5?(k-.5)*2:k*2);
    if(n.g.visible)g.want.forEach((w,j)=>{const s=n.g.scale.x,dx=two?(j-.5)*1.16:0,py=-.2,pz=.3,Y=n.g.position.y+(py*Math.cos(tilt)+pz*Math.sin(tilt))*s,Z=BOARDZ+(-py*Math.sin(tilt)*-1+pz*Math.cos(tilt))*s;put(w.k,x+dx*s,Y,Z,(two?.98:1.22)*s*(w.done?.8:1),0,0,.28);const c=check[i][j];c.visible=w.done;if(w.done){c.position.set(x+dx*s+.1,Y+.65,Z+.55);c.rotation.x=-tilt;c.scale.setScalar(s*1.15)}});else check[i].forEach(c=>c.visible=false)}
  return{trays,belts,put,dish,begin,end,seat,crowd,V,get boards(){return boards},hide(){for(const f of crowd.all)f.g.visible=false}}}
