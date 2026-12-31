import {tr,SIGN} from '../../js/lang.js';
import * as T from '../../vendor/three.module.min.js';
import {tutorial,firstTime} from '../../js/tutorial.js';
import {open as openSound} from '../../js/sound.js';
import {createRivals} from '../../js/rival.js';
import {multiUI} from '../../js/kit.js';
import {cheer} from '../../js/cheer.js';
import {rules,soloRules,climb,bestKey,titleOf} from '../../js/rules.js';
import {createLook,createQuality,wants} from '../../js/look.js';
import {bake} from '../../js/bake.js';
import {createFilm} from '../../js/film.js';
import {createCrowd} from '../../js/crowd.js';
import {finery,crease,visage} from '../../js/chef.js';
import {toque} from '../../js/chars.js';
import {touch as skinned} from '../../js/touch.js';
import {outfit,dressed} from '../../js/suit.js';
import {createBadges,createCount} from '../../js/badge.js';
import {createItems} from '../../js/items.js';
import {itemUI,attachGuide} from '../../js/guide.js';
import {calm as still,gameSharp} from '../../js/prefs.js';
import {createPace} from '../../js/pace.js';
import {music as bgm} from '../../js/music.js';
import {createBreak} from '../../js/break.js';
import {feel} from '../../js/buzz.js';
const $=i=>document.getElementById(i);
const HTML=`<canvas id="cv" aria-label="${tr('두부 살려 게임 화면')}"></canvas>
<div id="hud" hidden>
  <div id="top">
    <div><div id="score">0</div><div id="clock">0:00</div>
      <div id="lives" role="img"></div></div>
    <div id="btns">
      <button id="mute" aria-label="${tr('소리 켜고 끄기')}"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path id="wave" d="M17 9q2 3 0 6"/></svg></button>
      <button id="pause" aria-label="${tr('일시정지')}"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button>
    </div>
  </div>
  <div id="stick" hidden><div id="knob"></div></div>
  <button id="jump">${tr('점프')}</button>
</div>
<div id="msg" role="status"></div>
<section class="panel" id="start">
  <button id="back">${tr('나가기')}</button>
  <h1>${tr('두부 살려!')}</h1>
  <div class="card">
    <div class="how">
      <p>${tr('빨간 선에 칼이 떨어져요. 얼른 비키세요.')}</p>
      <p>${tr('가로로 베러 오면 점프!')}</p>
      <p>${tr('목숨은 5개예요.')}</p>
      <p id="keys"></p>
    </div>
    <div id="diff" role="group" aria-label="${tr('난이도')}"></div>
    <p id="dtext"></p>
    <button class="go" id="play">${tr('시작하기')}</button><div class="sub"><button id="lesson">${tr('조작 연습하기')}</button></div>
  </div>
</section>
<section class="panel mid" id="pausebox" hidden><div class="card"><h2>${tr('잠깐 쉬는 중')}</h2><button class="go" id="resume">${tr('계속하기')}</button><div class="sub"><button data-menu>${tr('처음으로')}</button><button data-home>${tr('나가기')}</button></div></div></section>
<section class="panel" id="over" hidden><div class="card">
  <p class="eyebrow">${tr('오늘의 요리')}</p><h2 id="dish"></h2><div id="final">0</div><p id="stats"></p><div id="rank" aria-live="polite"></div><button class="go" id="again">${tr('한 그릇 더!')}</button><div class="sub"><button data-menu>${tr('난이도 바꾸기')}</button><button data-home>${tr('나가기')}</button></div></div></section>`;

export function mount(root,{home,store,data,rank,match,back,leave}){
root.innerHTML=HTML;
// 함께 하기: 난수와 시각을 방 전체가 공유하고, 상대는 유령으로 그린다
const MP=match?.({limit:180,byTime:true});let out=false,rivals=null;
const off=new AbortController();let dead=false;
const on=(n,f)=>window.addEventListener(n,f,{signal:off.signal});
const touch=matchMedia('(pointer:coarse)').matches,calm=still.matches;
$('keys').textContent=touch?tr('화면을 끌어 이동, 버튼으로 점프'):tr('방향키나 WASD로 이동, 스페이스로 점프');
// ---------- 장면 ----------
const R=new T.WebGLRenderer({canvas:$('cv'),antialias:true});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene();S.background=new T.Color('#c9331f');
const cam=new T.PerspectiveCamera(45,1,.1,100);
S.add(new T.HemisphereLight('#fff3e0','#a8553a',1.7));
const amb=S.children.at(-1),sun=new T.DirectionalLight('#fff1d6',2.6);sun.position.set(-5,13,7);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,far:34});sun.shadow.normalBias=.04;S.add(sun);
// 고화질(js/look.js). 느린 휴대폰에서는 L이 없고, 모양은 같은 채 단순한 재질로 그린다
const L=wants(store)?createLook(R,S,sun,amb,'tofu'):null;let sharp=gameSharp();if(L){sun.position.set(-6,14.5,8);sun.color.set('#fff8ee');L.reach(1.25)}
const DAY=sun.color.clone(),EVE=new T.Color('#ffb878'),SUN=sun.intensity,AMB=amb.intensity,ENV=S.environmentIntensity;

const mat=(c,o)=>L?L.food({color:c,roughness:.62,...o}):new T.MeshStandardMaterial({color:c,roughness:.75,...o});
const wet=(c,r=.25,coat=1,o)=>L?L.gloss(c,{roughness:r,clearcoat:coat,...o}):mat(c,{roughness:r,...o}),steel=(r=.25)=>mat('#d3dae2',L?{color:'#c9d6e6',metalness:.55,roughness:r,envMap:S.environment,envMapIntensity:.8}:{metalness:.25,roughness:r});
const add=(geo,m,x=0,y=0,z=0,p=S,cast=true)=>{const o=new T.Mesh(geo,typeof m=='string'?mat(m):m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;p.add(o);return o};
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n=24)=>new T.CylinderGeometry(a,b,h,n),sph=(r,n=24)=>new T.SphereGeometry(r,n,Math.ceil(n*.66)),lathe=(q,n=40,a=0,l=6.2832)=>new T.LatheGeometry(q.map(p=>new T.Vector2(...p)),n,a,l);
const tex=(w,h,f,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t};

// 모서리가 둥근 상자
function rbox(w,h,d,r){r=Math.min(r,w/2.01,h/2.01,d/2.01);const g=new T.BoxGeometry(1,1,1,7,7,7),p=g.attributes.position,n=g.attributes.normal,H=[w/2,h/2,d/2],v=[0,0,0],e=[0,0,0];
 for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)];
  for(let k=0;k<3;k++){const j=Math.round((a[k]+.5)*7),c=H[k]-r;v[k]=j<4?-H[k]+r*j/3:H[k]-r*(7-j)/3;e[k]=v[k]-Math.max(-c,Math.min(c,v[k]));v[k]-=e[k]}
  const l=Math.hypot(...e)||1;p.setXYZ(i,v[0]+e[0]/l*r,v[1]+e[1]/l*r,v[2]+e[2]/l*r);n.setXYZ(i,e[0]/l,e[1]/l,e[2]/l)}
 // 무늬가 모서리에 몰리지 않게 실제 위치대로 다시 편다
 const uv=g.attributes.uv;for(let i=0;i<p.count;i++){const f=i>>7,x=p.getX(i)/w+.5,y=p.getY(i)/h+.5,z=p.getZ(i)/d+.5;uv.setXY(i,f==0?z:x,f==1?z:y)}
 return g}

const BX=5,BZ=3.2; // 도마 절반 크기
const G3=L&&(()=>{const{noise,st,blend,rgb,paint}=L,n1=noise(11,3,40),n2=noise(23,5,150),n3=noise(37,4),n4=noise(51,48),c1=rgb('#eec389'),c2=rgb('#c98d4c'),c3=rgb('#8f5526'),W=BX*2+.6,H=BZ*2+.6;
 const groove=(u,v)=>{const e=Math.min(u*W,(1-u)*W,v*H,(1-v)*H);return 1-st(.05,.13,Math.abs(e-.4))};
 const wood=(u,v)=>{const i=Math.floor(v*6),f=v*6%1,g=n1(u+i*.37,v,3),l=n2(u+i*.61,v,2);let c=blend(c1,c2,st(.3,.72,g)*.75+(i*7%5)*.05);c=blend(c,c3,st(.58,.8,l)*.3+(1-st(.0,.025,Math.min(f,1-f)))*.55);return c};
 // 붉은 타일: 유약 때문에 살짝 울퉁불퉁하고 줄눈이 들어가 있다
 const cell=(u,v)=>{const r=Math.floor(v*4),x=(u*2+(r%2)*.5)%1,y=v*4%1,e=Math.min(x*2,(1-x)*2,y,1-y);return[e,(r*3+Math.floor(u*2+(r%2)*.5)%2*2)%5]},T1=rgb('#c2412d'),T2=rgb('#ab3423'),gr=rgb('#8f2f20');
 const s1=rgb('#f6ecdc'),s2=rgb('#d9c4a6'),s3=rgb('#a78d70');
 return{wood:paint(768,480,(u,v)=>blend(wood(u,v),c3,groove(u,v)*.6)),woodB:paint(384,240,(u,v)=>.7-st(.55,.8,n2(u+Math.floor(v*6)*.61,v,2))*.25-groove(u,v)*.6,1,1,false),
  tile:paint(256,256,(u,v)=>{const[e,k]=cell(u,v);return blend(gr,blend(T1,T2,k*.2+(n3(u,v)-.5)*.2),st(.035,.065,e))},9,5),tileB:paint(256,256,(u,v)=>st(.02,.13,cell(u,v)[0])*.92+n3(u,v)*.08,9,5,false),
  stone:paint(256,256,(u,v)=>{const a=n4(u,v,2),b=n3(u,v);return blend(blend(s1,s2,st(.35,.75,b)*.4),s3,st(.72,.84,a)*.35)},9,4),
  cloth:paint(128,128,(u,v)=>.5+Math.sin(u*201)*.25+Math.sin(v*201)*.25,6,6,false),pore:paint(128,128,(u,v)=>.7-st(.6,.78,n4(u,v,2))*.5+(n3(u,v)-.5)*.35,1,1,false)}})();
const wood=G3?.wood||tex(1024,640,g=>{for(let i=0;i<8;i++){g.fillStyle=['#e9b872','#e2ad64','#edc181','#dfa75e'][i%4];g.fillRect(0,i*80,1024,80);
  for(let k=0;k<9;k++){g.strokeStyle='rgba(150,86,34,.16)';g.lineWidth=1+Math.random()*2;g.beginPath();const y=i*80+Math.random()*80;g.moveTo(0,y);g.bezierCurveTo(300,y+Math.random()*16-8,700,y+Math.random()*16-8,1024,y);g.stroke()}
  g.fillStyle='rgba(120,64,22,.3)';g.fillRect(0,i*80,1024,2)}});
const tile=G3?.tile||tex(256,256,g=>{g.fillStyle='#b92c1a';g.fillRect(0,0,256,256);for(let y=0;y<2;y++)for(let x=-1;x<2;x++){g.fillStyle=(x+y)%2?'#dd4630':'#d63f2a';g.fillRect(x*128+y*64+3,y*128+3,122,122);g.fillStyle='rgba(255,255,255,.13)';g.fillRect(x*128+y*64+10,y*128+10,108,8)}},9,5);
add(box(44,32,.5),L?L.gloss('#fff',{map:tile,bumpMap:G3.tileB,bumpScale:1.6,roughness:.45,clearcoat:.35}):mat('#fff',{map:tile,roughness:.4}),0,4,-11,S,false);tile.repeat.set(9,6.6);if(G3)G3.tileB.repeat.set(9,6.6);
// 앞 조리대. 뒤쪽 끝(z=-4.2)에서 끊겨 있어서 셰프는 그 뒤 바닥에 서 있다
const top0=add(rbox(44,.55,17.4,.16),L?L.gloss('#fff',{map:G3.stone,roughness:.4,clearcoat:.35}):mat('#f3e3cf'),0,-.975,4.5,S,false);if(L){const p=top0.geometry.attributes.position,u=top0.geometry.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/44+.5,p.getZ(i)/17.4+.5)}
add(box(43.6,8,16.6),'#7c3b22',0,-5.2,4.5,S,false);const fl0=add(new T.PlaneGeometry(60,12),'#6d3a26',0,-7.4,-7,S,false);fl0.rotation.x=-Math.PI/2;
// 뒤 조리대와 그 위의 냄비, 그릇, 벽에 걸린 도구
add(box(44,8,2.6),'#8a4428',0,-4.1,-9.6,S,false);add(rbox(44,.4,3,.12),L?L.gloss('#fff',{map:G3.stone,roughness:.4,clearcoat:.35}):mat('#ecd9c0'),0,.05,-9.5,S,false);
const soups=[],flames=[];
function burn(t){const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),p=new T.Vector3(),z=new T.Vector3();for(const f of flames){const k=f.userData.k;for(let i=0;i<18;i++){const a=i/18*6.283;f.setMatrixAt(i,m.compose(p.set(Math.cos(a)*.86,.36,Math.sin(a)*.86),q.setFromEuler(e.set(Math.sin(a)*.75,0,-Math.cos(a)*.75)),z.set(k,k*(.85+Math.sin(t*21+i*2.3)*.16+Math.sin(t*13+i)*.1),k)))}f.instanceMatrix.needsUpdate=true}}
// 요리 재료. 무늬는 고화질일 때만 입힌다
const FD=G3&&(()=>{const{noise,st,blend,rgb,paint}=L,a=noise(61,6),b=noise(73,20),pic=(n,f)=>paint(n,n,(u,v)=>{const x=u-.5,y=v-.5;return f(Math.hypot(x,y)*2,Math.atan2(y,x),u,v)});
 const broth=(c,d,o)=>pic(256,(q,t,u,v)=>{let k=blend(rgb(c),rgb(d),st(.35,.7,a(u,v,4)));k=blend(k,rgb(o),st(.62,.74,b(u,v,2))*.55);return blend(k,rgb(d),st(.82,1,q)*.6)});
 return{doen:broth('#cf8f34','#a0641f','#eebb55'),red:broth('#e0532a','#a82a12','#ff9a4a'),brothB:paint(128,128,(u,v)=>a(u,v,4),1,1,false),
  carrot:pic(128,(q,t)=>blend(blend(rgb('#ffa53a'),rgb('#fb7412'),st(.3,.42,q)),rgb('#d95a08'),st(.86,.97,q)*.8+Math.max(0,Math.sin(t*14))*.16*st(.42,.6,q))),
  zuc:pic(128,(q,t)=>{const seed=st(.75,1,Math.cos(t*9))*st(.28,.36,q)*(1-st(.5,.58,q));return blend(blend(rgb('#f3f3c4'),rgb('#dcE89a'),st(.5,.95,q)),rgb('#c9b765'),seed*.8)}),
  chop:paint(64,64,(u,v)=>.5+(b(u,v,2)-.5)*.8,1,1,false)}})();
const green=mat('#4f9f35',{roughness:.45}),pale=mat('#d9ecA0',{roughness:.45}),tofuM=mat('#fffaf0',{roughness:.5}),RG=[[.2,.155,.13],[.125,.085,.14]].map(([a,b,h])=>lathe([[b,0],[a,0],[a+.008,h/2],[a,h],[b,h],[b,0]],14));
// 송송 썬 파 여러 개를 한 번에 그린다. at은 [x,y,z,크기,기울기x,기울기z]
function rings(at,p){const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();RG.forEach((g,k)=>{const im=new T.InstancedMesh(g,k?pale:green,at.length);at.forEach((a,i)=>im.setMatrixAt(i,m.compose(new T.Vector3(a[0],a[1],a[2]),q.setFromEuler(e.set(a[4],i,a[5])),new T.Vector3(a[3],a[3],a[3]))));im.castShadow=!k;im.receiveShadow=true;p.add(im)})}
const chiliR=(x,y,z,p,k=1,c='#e02a1c')=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.set(.25,x*9,.2);g.scale.setScalar(k);p.add(g);add(lathe([[.1,0],[.16,0],[.165,.05],[.16,.1],[.1,.1],[.1,0]],18),wet(c,.25),0,0,0,g);for(let i=0;i<3;i++)add(sph(.025,8),'#fff0b0',Math.cos(i*2.1)*.05,.07,Math.sin(i*2.1)*.05,g,false)};
const zucc=(x,y,z,ry,p,tilt=.2)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.set(tilt,ry,.1);p.add(g);const a=new T.CylinderGeometry(.42,.42,.13,26,1,false,0,Math.PI);add(a,L?[wet('#4d8f33',.35),L.food({map:FD.zuc,roughness:.45}),L.food({map:FD.zuc,roughness:.45})]:'#a9cf6a',0,0,0,g);add(box(.02,.128,.83),'#eef0b8',.0,0,0,g,false)};
const mush=(x,y,z,ry,p)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.set(-1.15,ry,0,'YXZ');p.add(g);const q=new T.Shape();q.moveTo(-.1,-.3);q.lineTo(.1,-.3);q.lineTo(.08,0);q.quadraticCurveTo(.34,-.06,.33,.08);q.quadraticCurveTo(.2,.33,0,.33);q.quadraticCurveTo(-.2,.33,-.33,.08);q.quadraticCurveTo(-.34,-.06,-.08,0);q.lineTo(-.1,-.3);add(new T.ExtrudeGeometry(q,{depth:.07,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2}),'#e9d3ad',0,0,0,g);const e=add(new T.TorusGeometry(.3,.05,8,20,Math.PI),'#9a6a3f',0,.05,.035,g,false);e.scale.y=.95};
// 국물 한 그릇: 반지름 r, 높이 y. 기포가 오르고 재료가 흔들린다
function soup(p,r,y,kind,n){const g=new T.Group();g.position.y=y;p.add(g);const c=kind=='red'?'#d9482a':'#c98a2e';
 add(cyl(r,r*.98,.06,48),L?L.gloss('#fff',{map:FD[kind],bumpMap:FD.brothB,bumpScale:1.2,roughness:.18,clearcoatRoughness:.05}):mat(c,{roughness:.3}),0,0,0,g,false);
 const items=new T.Group();g.add(items);const tofu=(a,q,ry,h=.12)=>{const m=add(rbox(.5,.4,.5,.07),tofuM,Math.cos(a)*q*r,h,Math.sin(a)*q*r,items);m.rotation.set(.14,ry,.1)};
 const bub=new T.InstancedMesh(sph(.11,14),L?L.gloss(kind=='red'?'#f0743f':'#e8b656',{roughness:.12,transparent:true,opacity:.8}):mat(kind=='red'?'#f0743f':'#e2ab52',{roughness:.2}),n);bub.frustumCulled=false;bub.receiveShadow=true;g.add(bub);bub.userData.at=[...Array(n)].map((_,i)=>{const a=i*2.4,q=Math.sqrt((i+.5)/n)*r*.92;return[Math.cos(a)*q,Math.sin(a)*q,i*.37%1]});bub.userData.at.forEach((p,i)=>bub.setMatrixAt(i,new T.Matrix4().makeScale(.7,.7,.7).setPosition(p[0],.02,p[1])));
 // 건더기는 세 무리로 나눠 따로 흔들린다
 const settle=()=>{const c=[...items.children];for(let k=0;k<3;k++){const h=new T.Group();items.add(h);c.filter((_,i)=>i%3==k).forEach(m=>h.add(m));bake(h)}};soups.push({items,bub,g});return{items,tofu,settle}}
{const g=new T.Group();g.position.set(-4.35,.25,-9.35);S.add(g);
 // 가스레인지: 검은 상판, 삼발이, 손잡이, 파란 불꽃
 add(rbox(4,.26,2.7,.08),wet('#23262b',.22),0,.13,0,g);add(rbox(4.05,.3,.2,.06),steel(.3),0,.1,1.36,g);[-1.2,1.2].forEach(x=>{const k=add(cyl(.17,.19,.16,22),'#1c1e22',x,.12,1.5,g);k.rotation.x=Math.PI/2;add(box(.04,.2,.03),'#ff6a3c',x,.12,1.6,g,false)});
 add(cyl(.62,.7,.12,32),mat('#4a4e55',{roughness:.5}),0,.31,0,g);add(cyl(.42,.46,.1,28),mat('#8b9098',{roughness:.4}),0,.4,0,g);
 const iron=mat('#17191c',{roughness:.6});const gr=add(new T.TorusGeometry(1.18,.055,8,40),iron,0,.42,0,g);gr.rotation.x=Math.PI/2;for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,b=add(rbox(.95,.09,.1,.03),iron,Math.cos(a)*.95,.62,Math.sin(a)*.95,g);b.rotation.y=-a;add(rbox(.09,.32,.1,.03),iron,Math.cos(a)*1.38,.48,Math.sin(a)*1.38,g)}
 const fm=new T.MeshBasicMaterial({color:'#4aa8ff',transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),fi=new T.MeshBasicMaterial({color:'#d6f1ff',transparent:true,opacity:.9,depthWrite:false,toneMapped:false}),fg=new T.ConeGeometry(.1,.42,10);fg.translate(0,.21,0);
 for(const[m,k]of[[fm,1],[fi,.48]]){const f=new T.InstancedMesh(fg,m,18);f.frustumCulled=false;f.userData.k=k;f.renderOrder=k<1?1:0;g.add(f);flames.push(f)}burn(0);
 // 냄비 속 된장찌개
 const pt=new T.Group();pt.position.y=.67;g.add(pt);add(lathe([[0,0],[1.18,0],[1.3,.1],[1.36,.4],[1.38,1.12],[1.46,1.18],[1.44,1.25],[1.34,1.24],[1.3,1.1],[1.28,.3]],52),L?mat('#d8dde4',{metalness:.55,roughness:.3,side:2,envMap:S.environment,envMapIntensity:.8}):mat('#c4c9d0',{side:2}),0,0,0,pt);
 [-1,1].forEach(q=>{const h=add(new T.TorusGeometry(.26,.075,10,22),wet('#2b1512',.4),q*1.52,.92,0,pt);h.rotation.x=Math.PI/2;h.scale.x=.8});
 const{items:o,tofu,settle}=soup(pt,1.33,1.1,'doen',18);[[.35,.7,.3],[1.75,.62,1],[3.05,.68,.5],[4.5,.66,1.4]].forEach(a=>tofu(...a,.02));
 zucc(.62,.03,.72,.5,o,.1);zucc(-.55,.03,-.62,2.4,o,.1);zucc(.72,.03,-.6,3.9,o,.12);mush(-.2,.06,.42,.4,o);
 rings([[.12,.05,.02,.8,.15,.1],[-.95,.05,.42,.75,-.1,.2],[.28,.05,-.42,.8,.1,-.2],[.5,.05,.2,.7,.1,.2],[-.45,.05,.02,.75,.2,0],[.05,.05,1.05,.7,0,.2]],o);chiliR(-.2,.08,-.25,o,1.1);chiliR(.3,.08,.55,o);chiliR(-.62,.08,.98,o,.9,'#3f9b3f');
 settle();
 // 국자
 const ld=new T.Group();ld.position.set(.72,1.12,-.35);ld.rotation.set(-.35,0,-.72);pt.add(ld);add(cyl(.05,.06,1.9,12),mat('#a9673c',{roughness:.5}),0,.95,0,ld);
 pt.userData.steam=[...Array(7)].map((_,i)=>{const m=add(sph(.42,16),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.2,depthWrite:false}),0,1.2,0,pt,false);m.receiveShadow=false;m.userData.k=i/7;return m});soups[0].steam=pt.userData.steam;soups[0].hard=1}
[0,1,2,3].forEach(i=>add(lathe([[0,0],[.5,0],[.55,.06],[.95,.34],[1,.42],[.9,.38],[.5,.12],[0,.1]]),wet(i%2?'#2f5fe0':'#fffaf2',.2,1,{side:2}),4.5,.25+i*.2,-9.3));
{const r=add(cyl(.06,.06,30,12),steel(.3),0,6.2,-10.5);r.rotation.z=Math.PI/2;const hang=(x,f)=>{const g=new T.Group();g.position.set(x,6.1,-10.4);S.add(g);add(cyl(.05,.07,1.7,10),steel(.3),0,-.9,0,g);f(g)};
 hang(3.4,g=>add(rbox(.62,.95,.07,.05),steel(.25),0,-2.1,0,g));hang(4.6,g=>{const p=add(cyl(.72,.62,.18,32),mat('#2f2a2a',{roughness:.4}),0,-2.2,0,g);p.rotation.x=Math.PI/2})}
const board=add(rbox(BX*2+1,.7,BZ*2+1,.2),L?L.food({color:'#c98f52',roughness:.55}):'#c98a45',0,-.36,0);
const topm=add(new T.PlaneGeometry(BX*2+.6,BZ*2+.6),L?L.food({map:wood,bumpMap:G3.woodB,bumpScale:1.6,roughness:.55}):mat('#fff',{map:wood}),0,.003,0,S,false);topm.rotation.x=-Math.PI/2;
if(L){L.shade(0,-.69,0,1,.75).scale.set(8,5.6,1);L.shade(0,-.694,-3.4,1,.4).scale.set(3.4,1.6,1)}
// 앞쪽에 접어 둔 행주
{const g=new T.Group();g.position.set(-3.3,-.66,6.3);g.rotation.y=.35;S.add(g);const st=tex(128,128,c=>{c.fillStyle='#fffaf0';c.fillRect(0,0,128,128);c.fillStyle='#e0523d';[14,30,98,114].forEach(y=>c.fillRect(0,y-3,128,6))});[0,1].forEach(i=>add(rbox(2.9-i*.12,.13,1.7-i*.12,.06),L?L.food({map:st,bumpMap:G3.cloth,bumpScale:.8,roughness:.95}):mat('#fff',{map:st}),i*.05,.05+i*.13,i*.06,g));if(L)L.shade(-3.3,-.69,6.3,1,.55).scale.set(2.3,1.6,1)}
// 선반과 주방 소품
add(box(15,.35,1.6),'#8a4a26',0,9.1,-10);
[[-6,'#fffaf0'],[-4.5,'#1f4fd8'],[4.4,'#fffaf0'],[6,'#f2b632']].forEach(([x,c])=>{add(cyl(.6,.5,1.3),c,x,9.95,-10);add(cyl(.64,.64,.18),'#8a4a26',x,10.65,-10)});
const pot=new T.Group();pot.position.set(8.2,-.7,-3.2);S.add(pot);
// 뚝배기 김치찌개: 나무 받침, 유약 바른 뚝배기, 달걀과 고명, 숟가락
add(lathe([[0,0],[2.05,0],[2.12,.08],[2.05,.18],[0,.18]],44),mat('#b9793f',{roughness:.6}),0,0,0,pot);add(lathe([[0,.18],[1.3,.18],[1.42,.24],[1.68,.7],[1.82,1.25],[1.95,1.4],[1.93,1.55],[1.8,1.6],[1.68,1.5],[1.62,1.2]],56),wet('#3b2620',.3,1,{side:2}),0,0,0,pot);
{const t=add(new T.TorusGeometry(1.75,.035,8,56),wet('#6b4636',.4),0,.98,0,pot,false);t.rotation.x=Math.PI/2;[-1,1].forEach(q=>add(rbox(.5,.24,.75,.11),wet('#3b2620',.3),q*2.02,1.28,0,pot));
 const{items:o,tofu,settle}=soup(pot,1.67,1.36,'red',12);[[.5,.68,.3],[1.5,.7,1.1],[2.6,.66,.5],[4.6,.68,1.3],[5.6,.7,.2]].forEach(a=>tofu(...a));
 const w=add(sph(.62,28),L?L.gloss('#fff8ea',{roughness:.35,clearcoat:.6}):'#fff8ea',-.12,.06,-.05,o);w.scale.set(1.12,.2,.95);const y=add(sph(.3,24),wet('#ffae1c',.15),-.05,.16,-.02,o);y.scale.y=.62;
 [[-1.05,.1,-.35,.3],[-.75,.12,-.85,1.3],[.95,.1,.1,2.2]].forEach(([x,yy,z,a],i)=>{const k=add(new T.PlaneGeometry(.75,.5,8,5),mat(i%2?'#e8603a':'#f3b06a',{side:2,roughness:.4}),x,yy+.06,z,o),q=k.geometry.attributes.position;for(let n=0;n<q.count;n++)q.setZ(n,Math.sin(q.getX(n)*9+i)*.07+Math.cos(q.getY(n)*8)*.05);k.geometry.computeVertexNormals();k.rotation.set(-1.35,0,a)});
 mush(.5,.14,-.85,1,o);rings([[.35,.14,.62,.85,.3,.1],[-.6,.13,.85,.8,-.2,.3],[.75,.14,-.35,.8,.2,-.3],[.1,.14,1.02,.75,.1,.3],[-.35,.15,-.75,.8,.3,0],[-1.1,.13,.3,.75,0,.3],[.62,.14,.95,.7,.2,.2]],o);chiliR(.55,.17,.25,o);chiliR(-.65,.17,.45,o,.95,'#3f9b3f');chiliR(.15,.17,-.68,o,.9);settle();
 const sp=new T.Group();sp.position.set(-1.35,.02,2.35);sp.rotation.y=1.15;pot.add(sp);const b=add(sph(.36,24),steel(.2),0,.1,.9,sp);b.scale.set(.85,.22,1.15);const h=add(rbox(.13,.06,1.9,.03),steel(.2),0,.1,-.35,sp)}
if(L){L.shade(8.2,-.69,-3.2,3,.65);L.shade(-7.6,-.69,-3.4,1.6,.6)}
const steam=[...Array(6)].map((_,i)=>{const m=add(sph(.4),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.3,depthWrite:false}),0,2,0,pot,false);m.receiveShadow=false;m.userData.k=i/6;return m});
const bottle=new T.Group();bottle.position.set(-7.6,-.7,-3.4);bottle.rotation.y=-.85;S.add(bottle);
add(cyl(.75,.75,2.3),wet('#3b1a12'),0,1.15,0,bottle);add(cyl(.3,.7,.7),wet('#3b1a12'),0,2.6,0,bottle);add(cyl(.33,.33,.45),'#1f4fd8',0,3.1,0,bottle);
add(cyl(.77,.77,1),mat('#fffaf0',{map:tex(512,128,g=>{g.fillStyle='#fffaf0';g.fillRect(0,0,512,128);g.fillStyle='#d93a26';g.font=`76px ${SIGN},sans-serif`;g.textAlign='center';g.fillText(tr('간장'),128,92);g.fillText(tr('간장'),384,92)})}),0,1.1,0,bottle);
// 송송 썬 파 접시와 대파 한 단
{const g=new T.Group();g.position.set(-7.05,-.7,1.0);S.add(g);add(lathe([[0,0],[.8,0],[.9,.05],[1.35,.22],[1.42,.3],[1.32,.27],[.85,.13],[0,.12]],48),wet('#fffaf2',.2,1,{side:2}),0,0,0,g);const rg=add(new T.TorusGeometry(1.24,.022,6,60),wet('#2f5fe0'),0,.262,0,g,false);rg.rotation.x=Math.PI/2;
 const at=[];for(let i=0;i<46;i++){const a=i*2.4,q=Math.sqrt(i/46)*.98,h=.16+(1-q)*.42+((i*7)%5)*.03;at.push([Math.cos(a)*q,h,Math.sin(a)*q,.8+((i*13)%7)*.06,Math.sin(i*3.1)*.75,Math.cos(i*2.3)*.75])}[[1.7,.02,.5],[1.55,.02,-.65],[-.4,.02,1.62],[.7,.02,1.6]].forEach(p=>at.push([...p,.95,0,0]));rings(at,g);if(L)L.shade(-7.05,-.69,1.0,2,.65);
 const b=new T.Group();b.position.set(-7.6,-.55,3.5);b.rotation.y=.22;S.add(b);const leaf=mat('#3f8f34',{roughness:.5,side:2}),stem=L?(()=>{const{paint,st,blend,rgb}=L;return L.gloss('#fff',{roughness:.4,clearcoat:.5,map:paint(16,128,(u,v)=>blend(blend(rgb('#fffdf0'),rgb('#cfe59a'),st(.3,.62,v)),rgb('#5aa83e'),st(.62,1,v)))})})():mat('#cfe59a');
 [[0,0,0],[.02,.0,.36],[-.05,.0,-.34],[.05,.27,.17]].forEach(([x,y,z],i)=>{const k=add(cyl(.15,.17,2.3,18),stem,x-.9,y+.03,z,b);k.rotation.z=-Math.PI/2;add(sph(.19,16),'#fffbe8',x-2.05,y+.03,z,b).scale.set(.8,1,1);for(let n=0;n<5;n++){const t=add(cyl(.012,.006,.34,5),'#e8d9b0',x-2.3,y+.03+Math.sin(n*1.3)*.08,z+Math.cos(n*1.3)*.1,b,false);t.rotation.set(Math.cos(n)*.4,0,1.45+Math.sin(n*2)*.35)}
  for(let n=0;n<3;n++){const l=add(cyl(.045,.14,1.7-n*.2,12),n%2?green:leaf,x+.95,y+.06+n*.05,z+(n-1)*.12,b);l.rotation.set(0,-(n-1)*.16,-Math.PI/2+.05+n*.05);l.scale.x=.6}});
 const tie=add(new T.TorusGeometry(.4,.045,8,28),'#e0523d',-.3,.12,0,b);tie.rotation.y=Math.PI/2;tie.scale.y=.8;if(L)L.shade(-7.6,-.69,3.5,1,.55).scale.set(3,1.1,1)}
// 당근: 심이 보이는 동글 썰기와 잎이 달린 반 토막
{const side=wet('#ef7a1f',.45,.5),cut=L?L.food({map:FD.carrot,roughness:.55}):mat('#ff9838');[[6.9,.35,0,0],[7.75,.75,0,0],[7.0,1.45,0,0],[7.35,.95,.17,.13],[8.05,1.65,0,0],[6.95,2.4,0,0]].forEach(([x,z,y,t],i)=>{const r=.5-(i%3)*.04,m=add(new T.CylinderGeometry(r,r*.97,.17,34),[side,cut,cut],x,-.61+y,z);m.rotation.set(t,i*1.7,t)});
 const g=new T.Group();g.position.set(8.4,-.27,3.3);g.rotation.y=-.35;S.add(g);const c=add(new T.CylinderGeometry(.47,.36,1.7,34,5),[side,cut,cut],0,0,0,g);c.rotation.z=Math.PI/2;const ps=c.geometry.attributes.position;for(let i=0;i<ps.count;i++){const y=ps.getY(i);if(Math.abs(y)<.8){const k=1+Math.sin(y*17)*.02;ps.setX(i,ps.getX(i)*k);ps.setZ(i,ps.getZ(i)*k)}}c.geometry.computeVertexNormals();
 for(let i=0;i<7;i++){const l=add(cyl(.02,.04,.95,6),'#5fae3c',1.25,.05+Math.sin(i)*.16,Math.cos(i*1.9)*.2,g);l.rotation.set(Math.cos(i*1.9)*.35,0,-1.45+Math.sin(i*2.2)*.3);for(let n=0;n<4;n++)add(sph(.1,8),green,1.4+n*.13,.08+Math.sin(i)*.2+Math.sin(n*2+i)*.09,Math.cos(i*1.9)*(.25+n*.06),g,false).scale.set(1.3,.5,.8)}
 if(L){L.shade(7.35,-.692,1.3,1.6,.5);L.shade(8.4,-.692,3.3,1.5,.6)}}

// 도마 앞: 고춧가루와 소금 종지, 마늘, 애호박, 버섯, 다진 파
{const bowl=(x,z,r,c,f,m)=>{const g=new T.Group();g.position.set(x,-.7,z);S.add(g);add(lathe([[0,0],[r*.6,0],[r*.68,.06],[r*.95,r*.5],[r,r*.6],[r*.9,r*.56],[r*.6,r*.16],[0,r*.12]],40),wet(c,.2,1,{side:2}),0,0,0,g);const h=add(new T.SphereGeometry(r*.84,28,10,0,6.3,0,1.15),mat(f,{roughness:.95,...m}),0,r*.12,0,g);h.scale.y=.62;if(L)L.shade(x,-.688,z,r*1.5,.6);return g};
 bowl(2.1,5.35,.72,'#fffaf2','#d23a1c',L?{bumpMap:FD.chop,bumpScale:2.5}:{});bowl(3.55,5.9,.56,'#2f5fe0','#ffffff',L?{bumpMap:FD.chop,bumpScale:1.5}:{});const s=bowl(.55,6.15,.62,'#e8573f','#5fae45');rings([...Array(16)].map((_,i)=>[Math.cos(i*2.4)*.1*(i%5),.42-(i%5)*.03,Math.sin(i*2.4)*.1*(i%5),.7,i*.5,i*.3]),s);
 const gl=mat('#fff6e4',{roughness:.45});for(const[x,z,k]of[[-1.15,5.2,1],[-.55,5.55,.8],[-1.5,5.75,.7]]){const g=new T.Group();g.position.set(x,-.7,z);g.scale.setScalar(k);S.add(g);for(let i=0;i<6;i++){const a=i*1.047,m=add(sph(.24,16),gl,Math.cos(a)*.17,.24,Math.sin(a)*.17,g);m.scale.set(.8,1.1,.8)}add(cyl(.05,.13,.34,10),gl,0,.55,0,g);if(L)L.shade(x,-.688,z,.65*k,.6)}
 const zg=new T.Group();zg.position.set(4.6,-.62,4.75);S.add(zg);for(let i=0;i<5;i++)zucc(i*.24-.5,.06+i*.05,Math.sin(i)*.12,.3+i*.35,zg,.1+i*.05);mush(3,-.42,4.75,.5,S);mush(2.9,-.42,6.9,-.4,S);chiliR(1.35,-.66,6.75,S,1.2);chiliR(-.1,-.66,5.05,S,1.1,'#3f9b3f')}
// 여기까지 놓은 주방은 움직이지 않으니 한 덩어리로 합친다
bake(S,[...steam,...soups.flatMap(o=>[o.items,o.bub,...(o.steam||[])])],p=>p.z<-5?0:p.x<-5.5?1:p.x>5.5?2:0);

// 찬장과 조리대에서 마음 졸이며 구경하는 친구들
const fans=createCrowd({S,calm},[['egg',-2.15,.26,-9.2,.2,.8],['mandu',2.5,.26,-9.1,-.25,.85],['kimbap',6.6,.26,-9.1,-.4,.85],['shrimp',-6.9,.26,-9.1,.4,.85],['tteok',5.9,-.68,5.1,-.9,.8],['tok',-5.4,-.68,5,.9,.75]],{shadow:!!L});
// ---------- 셰프 ----------
const chef=new T.Group();chef.position.set(0,-1,-6.3);S.add(chef);
const cloth=(c,o)=>L?L.food({color:c,roughness:.92,bumpMap:G3.cloth,bumpScale:.5,...o}):mat(c,o),tc=(m,k,o)=>L?skinned(m,k,o):m,two=(c,s)=>{const m=tc(cloth(c),'cloth',{s});m.side=2;return m},skinOf=s=>tc(L?L.gloss('#f3b98c',{roughness:.5,clearcoat:.2,clearcoatRoughness:.5}):mat('#f3b98c'),'skin',{s}),white=tc(cloth('#fff8ec'),'cloth'),skin=skinOf(1),cheek=skinOf(1.01),blue=tc(cloth('#2450d6'),'cloth'),hair=tc(mat('#4a2214',{roughness:.5}),'hair');
// 몸통: 어깨가 둥글고 배가 살짝 나온 조리복. 아래쪽은 조리대 뒤로 이어진다
const BODY=[[1.5,-6.4],[1.6,-1],[1.74,.4],[1.78,1.4],[1.66,2.5],[1.46,3.3],[1.12,3.85],[.7,4.15],[0,4.25]],girth=y=>{for(let i=1;i<BODY.length;i++){const[a,b]=[BODY[i-1],BODY[i]];if(y<=b[1])return a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])}return 0},FZ=.86;
const smooth=q=>new T.SplineCurve(q.map(p=>new T.Vector2(...p))).getPoints(40).map(p=>[Math.max(0,p.x),p.y]);
const body=add(crease(lathe(smooth(BODY),96)),white,0,0,0,chef);body.scale.z=FZ;
const onBelly=(x,y,k=1)=>Math.sqrt(Math.max(0,(girth(y)*k)**2-x*x))*FZ;
// 겹쳐 여민 앞섶과 단추, 앞치마
const flap=add(crease(lathe(smooth(BODY.map(p=>[p[0]+.035,p[1]]).slice(1,7)),16,-.36,.72),.6),two('#fff8ec',1.02),0,0,0,chef);flap.scale.z=FZ;
{const g=new T.Group();chef.add(g);finery({add,sph,cyl,rbox:(w,h,d,r)=>rbox(w,h,d,r)},{wet,lathe,steel},g,girth,FZ,{white,blue,dark:two('#1f49c4',1.03),pocket:two('#fff8ec',1.03),stitch:mat('#cfe0ff'),red:tc(cloth('#e2523c'),'cloth')});bake(g)}
[-.42,.42].forEach(x=>[1.95,2.6,3.2].forEach(y=>{const b=add(sph(.105),wet('#1f4fd8'),x,y,onBelly(x,y,1.02)+.03,chef);b.scale.z=.6}));
const ap=two('#2450d6',1.02);const apron=add(lathe([[1.68,-6],[1.7,-1],[1.83,.4],[1.86,1.25],[1.85,1.4]],28,-1.15,2.3),ap,0,0,0,chef);apron.scale.z=FZ+.02;
const belt=add(new T.TorusGeometry(1.84,.09,10,48),cloth('#1b3fae'),0,1.42,0,chef);belt.rotation.x=Math.PI/2;belt.scale.y=FZ+.02;
[-1,1].forEach(s=>{const k=add(new T.TorusGeometry(.17,.06,8,18),cloth('#1b3fae'),s*.2,1.42,1.62,chef,false);k.scale.y=.7;k.rotation.z=s*.35});add(sph(.11),cloth('#1b3fae'),0,1.42,1.68,chef,false);
const scarf=add(new T.TorusGeometry(.78,.25,14,36),blue,0,4.12,.02,chef);scarf.rotation.x=Math.PI/2-.12;
add(sph(.2),blue,0,3.95,.98,chef);[-1,1].forEach(s=>{const t=add(new T.ConeGeometry(.2,.62,14),blue,s*.17,3.62,1.12,chef);t.scale.z=.45;t.rotation.z=s*.32;t.rotation.x=-.15});
const head=new T.Group();head.position.set(0,5.4,.1);chef.add(head);
add(sph(1.15,40),cheek,0,0,0,head).scale.set(1,.98,.98);add(sph(.72,28),cheek,0,-.52,.3,head).scale.set(1.12,.8,1);
add(sph(.27),L?L.gloss('#e8946b',{roughness:.45,clearcoat:.3}):'#e8946b',0,-.1,1.2,head).scale.set(1.1,.95,1);
const pupils=[],brows=[];
[-1,1].forEach(s=>{const e=add(sph(.27),wet('#fff',.2),s*.41,.25,.9,head,false);e.scale.z=.6;const lid=add(new T.SphereGeometry(.29,24,10,0,6.3,0,1.05),cheek,s*.41,.25,.9,head,false);lid.scale.z=.62;lid.rotation.x=.25;const p=add(sph(.145),wet('#7a4526',.08),s*.41,.22,1.065,head,false);p.userData.x=s*.41;pupils.push(p);add(sph(.098),new T.MeshBasicMaterial({color:'#2b1512'}),0,0,.058,p,false);add(sph(.038),new T.MeshBasicMaterial({color:'#fff'}),-.042,.052,.14,p,false);
 const bg=new T.CapsuleGeometry(.085,.42,6,14);bg.rotateZ(Math.PI/2);const b=add(bg,hair,s*.45,.62,1.0,head,false);b.rotation.z=s*.35;brows.push(b);
 [[.16,-.36,1.13,.2],[.36,-.4,1.08,.19],[.54,-.38,.98,.15],[.68,-.29,.87,.1],[.75,-.18,.8,.065]].forEach(([x,y,z,r])=>add(sph(r,16),hair,s*x,y,z,head,false).scale.set(1.2,.85,.8));
 add(sph(.25),cheek,s*1.13,0,0,head).scale.set(.6,1.1,.9);add(sph(.13),'#e09a72',s*1.25,0,.08,head,false).scale.set(.5,1.1,.8);
 });
const mouth=add(sph(.2),'#7c1c14',0,-.66,.9,head,false);mouth.scale.set(1.2,.6,.5);
// 모자: 주름 잡힌 띠와 봉긋한 윗부분
add(lathe([[1.0,0],[1.07,.06],[1.05,.7],[1.0,.78],[0,.78]],40),white,0,.68,-.05,head);
for(let i=0;i<18;i++){const a=i/18*6.283;add(cyl(.035,.035,.62,6),white,Math.sin(a)*1.055,1.05,Math.cos(a)*1.055-.05,head,false)}
add(toque(1.04,1.56,1.72,144,36,17),white,0,1.36,-.05,head);{const r=add(new T.TorusGeometry(1.07,.055,10,56),blue,0,.76,-.05,head);r.rotation.x=Math.PI/2}visage({add,sph,glow:c=>new T.MeshBasicMaterial({color:c})},head,skin,hair);
// 화난 표정: 이빨, 핏줄 표시, 귀에서 나오는 김
const teeth=add(box(.4,.11,.06),'#fff',0,-.66,1.03,head,false);
const vein=new T.Mesh(new T.PlaneGeometry(.62,.62),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(128,128,g=>{g.strokeStyle='#8f0f06';g.lineWidth=13;g.lineCap='round';g.translate(64,64);for(let i=0;i<4;i++){g.rotate(Math.PI/2);g.beginPath();g.moveTo(14,50);g.quadraticCurveTo(14,14,50,14);g.stroke()}})}));vein.position.set(.72,.62,1.02);vein.rotation.set(-.35,.55,0);head.add(vein);
const puffs=[...Array(10)].map((_,i)=>{const m=add(sph(.24),new T.MeshBasicMaterial({color:'#fff',transparent:true,depthWrite:false}),0,0,0,head,false);m.receiveShadow=false;return m});
const CALM=new T.Color('#f3b98c'),MAD=new T.Color('#e0341f');let anger=0,rage=0;
function mood(dt,happy){const goal=mode=='play'||mode=='pause'?Math.min(1,(level-D.from)/5):0;anger+=(goal-anger)*Math.min(1,dt*3);rage=Math.max(0,rage-dt);const a=anger,atk=K.ph!='rest'&&mode=='play',boil=Math.max(rage>0?.8:0,cl((a-.5)*2,0,1));
 cheek.color.lerpColors(CALM,MAD,a*.85);cheek.emissive.set('#ff2a10');cheek.emissiveIntensity=a*.22;
 brows.forEach((b,i)=>{b.rotation.z=(i?1:-1)*(happy?-.06:-.04+a*.6+(atk?.14:0));b.position.y=happy?.78:.76-a*.21;b.scale.set(1+a*.15,1+a*.7,1)});
 pupils.forEach((p,i)=>{p.scale.setScalar(1-a*.38);const d=stun>0&&!calm?.09:0;p.position.set(p.userData.x+Math.cos(clock*11+i*3)*d,.22+Math.sin(clock*11+i*3)*d,1.075)});
 mouth.position.set(0,-.66-a*.1,.9+a*.03);mouth.scale.set(happy?1.8:1.2+a*.5,happy?1.3:.45+a*1.1+(atk?.2:0),.5);if(stun>0)mouth.scale.set(.9,1.1,.5);teeth.visible=a>.5&&!happy&&stun<=0;teeth.position.set(0,-.67-a*.03,.99+a*.03);
 vein.visible=a>.3;vein.scale.setScalar(.6+a*.6+(calm?0:Math.sin(clock*9)*.08));
 puffs.forEach((m,i)=>{const s=i%2?1:-1,k=(clock*1.5+(i>>1)/5)%1;m.visible=boil>.05;m.position.set(s*(1.3+k*1.3),.1+k*.7,0);m.scale.setScalar(.4+k*1.3);m.material.opacity=boil*.75*(1-k)});
 daze(dt);
 head.rotation.z=stun>0?Math.sin(clock*8)*.3:calm?0:Math.sin(clock*34)*(rage*.13+cl(a-.7,0,1)*.05)}
// 표정이 바뀌는 부분만 남기고 머리를 합친다
bake(head,[...pupils,...brows,mouth,teeth,vein,...puffs]);
// 팔
const up=new T.Vector3(0,1,0),va=new T.Vector3(),vb=new T.Vector3();
const limb=(a,b,m)=>add(cyl(a,b,1,24),m);
const span=(o,a,b)=>{va.subVectors(b,a);const l=va.length();o.position.copy(a).addScaledVector(va,.5);o.scale.y=l;o.quaternion.setFromUnitVectors(up,va.normalize())};
// 주먹: 손잡이를 감싼 손가락 네 개와 엄지
function fist(){const g=new T.Group();S.add(g);add(sph(.36),skin,0,.02,0,g).scale.set(1.2,.95,.95);[-.33,-.11,.11,.33].forEach((x,i)=>{const f=add(new T.TorusGeometry(.27,.115,10,20),skin,x,-.02,0,g);f.rotation.y=Math.PI/2;f.scale.setScalar(i==0||i==3?.93:1)});const t=add(new T.CapsuleGeometry(.1,.3,6,12),skin,.16,.24,.2,g);t.rotation.set(.5,0,1.1);bake(g);return g}
const arms=[0,1].map(()=>({s:add(sph(.6,28),white),a:limb(.57,.44,white),e:add(sph(.44),white),c:add(new T.TorusGeometry(.36,.1,10,24),white),b:limb(.33,.25,skin),h:fist()}));
// 어깨와 손 사이에서 팔꿈치를 자연스럽게 굽힌다
const el=new T.Vector3(),bend=new T.Vector3();
function pull(A,s,sh,w){const d=sh.distanceTo(w),h=Math.min(1.15,Math.sqrt(Math.max(0,2.35*2.35-d*d/4)));el.copy(sh).lerp(w,.5).addScaledVector(bend.set(s*.75,-.62,.12).normalize(),h);A.s.position.copy(sh);A.e.position.copy(el);span(A.a,el,sh);span(A.b,w,el);A.c.position.copy(el).lerp(w,.2);A.c.quaternion.copy(A.b.quaternion).multiply(RX)}
const RX=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2);
// 얼음에 튕기면 머리 위로 별이 돈다
const starG=new T.Group();S.add(starG);starG.visible=false;{const q=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.15:.34,a=i*Math.PI/5+Math.PI/2;q[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const sg=new T.ExtrudeGeometry(q,{depth:.08,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2});sg.translate(0,0,-.04);const sm=mat('#ffcf2e',{roughness:.35,emissive:'#ff9d00',emissiveIntensity:.55});for(let i=0;i<5;i++)add(sg,sm,0,0,0,starG,false).receiveShadow=false}
let dizzy=0,dz=0;function daze(dt){dizzy=Math.max(0,dizzy-dt);const on=mode=='play'&&dizzy>0;dz+=((on?cl(dizzy*4,0,1):0)-dz)*Math.min(1,dt*12);starG.visible=dz>.02;if(!starG.visible)return;
 head.updateWorldMatrix(true,false);starG.position.set(0,1.45,-.05).applyMatrix4(head.matrixWorld);starG.rotation.set(.16,0,Math.sin(clock*2)*.07);starG.children.forEach((m,i)=>{const a=(calm?0:clock*3.6)+i*1.2566;m.position.set(Math.cos(a)*1.85,Math.sin(clock*5+i*2)*.1,Math.sin(a)*1.85);m.rotation.set(0,calm?0:Math.sin(clock*3+i)*.5,clock*2+i);m.scale.setScalar(dz*(i%2?.8:1.1))})}

// ---------- 칼 (길이는 X축, 날은 y=0) ----------
const KL=6.8;
function makeKnife(){const knife=new T.Group();S.add(knife);const s=new T.Shape();s.moveTo(-KL/2,0);s.lineTo(KL/2-.5,0);s.quadraticCurveTo(KL/2,.1,KL/2,.7);s.lineTo(KL/2,1.35);s.quadraticCurveTo(KL/2,1.6,KL/2-.3,1.6);s.lineTo(-KL/2,1.6);
 const hole=new T.Path();hole.absarc(KL/2-.55,1.2,.16,0,7);s.holes.push(hole);
 const g=new T.ExtrudeGeometry(s,{depth:.1,bevelEnabled:false});g.translate(0,0,-.05);
 add(g,steel(.28),0,0,0,knife);add(box(KL-.6,.22,.115),L?steel(.12):mat('#fff',{roughness:.2}),-.25,.12,0,knife,false);
 const h=add(cyl(.2,.24,1.7,14),'#2b1512',-KL/2-.8,1.15,0,knife);h.rotation.z=Math.PI/2;
 [-.4,.1].forEach(x=>{const r=add(cyl(.07,.07,.5),'#f2b632',-KL/2-.8+x,1.15,0,knife,false);r.rotation.x=Math.PI/2});return knife}
const grip=new T.Vector3(-KL/2-.9,1.15,0);
const Q=(rx,ry)=>new T.Quaternion().setFromEuler(new T.Euler(rx,ry,0,'YXZ'));
const QZ=Q(0,-Math.PI/2),QX=[Q(0,Math.PI),Q(0,0)],QS={1:Q(Math.PI/2,-Math.PI/2),'-1':Q(-Math.PI/2,-Math.PI/2)};

// 경고 표시와 칼자국
const flat=(w,d,c,o)=>{const g=new T.PlaneGeometry(w,d);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,toneMapped:false}));m.visible=false;S.add(m);return m};
const marks=[...Array(10)].map(()=>{const g=new T.Group(),a=flat(KL,.62,'#5a1c10',.3),b=flat(KL,.15,'#ff1f0f',.95);a.visible=b.visible=true;a.position.y=.012;b.position.y=.02;g.add(a,b);g.userData={a,b};g.visible=false;S.add(g);return g});
const sheet=flat(BX*2+.6,BZ*2+.6,'#ff1f0f',.25),SY=.5;sheet.position.y=SY;
const arrows=[...Array(5)].map(()=>{const s=new T.Shape([[-.35,-.6],[.35,0],[-.35,.6],[-.75,.6],[-.05,0],[-.75,-.6]].map(p=>new T.Vector2(...p)));const m=new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:'#ff1f0f',transparent:true,opacity:.9,side:2,toneMapped:false}));m.rotation.x=-Math.PI/2;m.visible=false;S.add(m);return m});
const scars=[...Array(26)].map(()=>flat(KL-.4,.05,'#8a5222',.6));let scarI=0;

// ---------- 두부 ----------
const FULL=[1.5,1.3,1.5],V0=FULL[0]*FULL[1]*FULL[2];
const milk=L?skinned(L.gloss('#fffefb',{roughness:.5,clearcoat:.3,clearcoatRoughness:.35,bumpMap:G3.pore,bumpScale:.35}),'tofu'):mat('#fffdf6',{roughness:.45}),suit=outfit(dressed('tofu'));if(suit)milk.color.set(suit.dye('#fffdf6','#fffefb'));const plain=milk.clone(),MILK=milk.color.clone(),MR=milk.roughness,P={x:0,y:0,z:0,vx:0,vy:0,vz:0,w:1.5,h:1.3,d:1.5,sq:0,sv:0,lx:0,lz:0,lvx:0,lvz:0,ground:true,coyote:0,buf:0};
const tofu=new T.Group();tofu.matrixAutoUpdate=false;S.add(tofu);
const flesh=add(new T.BufferGeometry(),milk,0,0,0,tofu);if(suit)flesh.add(suit.root);
const face=new T.Group();tofu.add(face);
const ink=new T.MeshBasicMaterial({color:'#2b1512'});
const eyes=[-1,1].map(s=>{const e=add(sph(.1),ink,s*.27,0,0,face,false);e.scale.z=.4;const g=add(sph(.035),new T.MeshBasicMaterial({color:'#fff'}),.03,.04,.09,e,false);g.scale.z=.5;return e});
const lips=add(sph(.08),mat('#a8261a'),0,-.2,0,face,false);lips.scale.set(1,.6,.4);
[-1,1].forEach(s=>{const c=add(sph(.1),new T.MeshBasicMaterial({color:'#ffb3a3'}),s*.45,-.14,-.01,face,false);c.scale.set(1.1,.6,.2)});
const feet=[-1,1].map(()=>{const f=add(sph(.17),milk);f.scale.y=.7;return f});
function reshape(){flesh.geometry.dispose();flesh.geometry=rbox(P.w,P.h,P.d,.16);flesh.position.y=P.h/2;const k=Math.min(1.1,P.w/1.15,P.h/.75);face.scale.setScalar(k);face.position.set(0,Math.max(P.h*.58,.25*k),P.d/2+.005);suit?.box(P.w,P.h,P.d)}
const vol=()=>P.w*P.h*P.d/V0;
// 남은 목숨에 맞는 최소 몸집. 잘린 뒤 이 크기까지 말랑하게 다시 부푼다
const FLOOR=[0,.22,.34,.5,.7,1],G={on:false,w:1.5,h:1.3,d:1.5};
function regrow(){Object.assign(G,{w:P.w,h:P.h,d:P.d});for(let n=0;n<6;n++){const f=Math.cbrt(Math.max(1,FLOOR[lives]/(G.w*G.h*G.d/V0)));G.w=Math.min(FULL[0],G.w*f);G.h=Math.min(FULL[1],G.h*f);G.d=Math.min(FULL[2],G.d*f)}G.on=true}
function grow(dt){if(!G.on)return;const k=Math.min(1,dt*7);let m=0;for(const a of['w','h','d']){m=Math.max(m,Math.abs(G[a]-P[a]));P[a]+=(G[a]-P[a])*k}if(m<.004){P.w=G.w;P.h=G.h;P.d=G.d;G.on=false}reshape()}

// 조각과 부스러기
const bits=[];
function debris(w,h,d,x,y,z,vx,vy,vz){const m=add(rbox(w,h,d,.08),milk,x,y,z);bits.push({m,vx,vy,vz,h,rx:Math.random()*8-4,rz:-vx*1.2,life:2.6})}
const NC=90,crumbs=new T.InstancedMesh(box(.12,.12,.12),new T.MeshStandardMaterial({color:'#fff'}),NC),cs=[...Array(NC)].map(()=>({l:0}));crumbs.frustumCulled=false;S.add(crumbs);let ci=0;
const col=new T.Color(),M=new T.Matrix4();
function spray(x,y,z,n,c,p=4){for(let i=0;i<n;i++){const o=cs[ci],a=Math.random()*6.3,s=Math.random()*p;Object.assign(o,{x,y:y+.1,z,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:2+Math.random()*p,l:.5+Math.random()*.5});crumbs.setColorAt(ci,col.set(c));ci=(ci+1)%NC}crumbs.instanceColor.needsUpdate=true}
for(let i=0;i<NC;i++){crumbs.setColorAt(i,col.set('#fff'));crumbs.setMatrixAt(i,M.makeScale(0,0,0))}
// 콩
const bean=new T.Group();S.add(bean);bean.visible=false;
{const a=add(sph(.32),mat('#f2c53d',{roughness:.35,emissive:'#7a5200',emissiveIntensity:.5}),0,0,0,bean);a.scale.set(1.25,1,1);add(box(.2,.06,.05),'#7a4a12',0,0,.32,bean,false)}
const halo=flat(1.1,1.1,'#fff2a8',.7);

// ---------- 된장찌개 엔딩 ----------
const stew=new T.Group();S.add(stew);stew.visible=false;
const clay=wet('#3a2723',.35,1,{side:2}),BY=1.32;
add(new T.LatheGeometry([[0,0],[1.35,0],[1.75,.5],[1.95,1.2],[2.05,1.7],[1.9,1.78],[1.78,1.65],[1.7,1.1]].map(p=>new T.Vector2(...p)),44),clay,0,0,0,stew);
[-1,1].forEach(s=>add(rbox(.6,.28,.8,.12),clay,s*2.15,1.4,0,stew));
add(cyl(1.76,1.7,.06,44),wet('#c98a2e',.22),0,BY,0,stew);
const spot=(i,n,r)=>[Math.cos(i/n*6.283+.4)*r,Math.sin(i/n*6.283+.4)*r];
const dice=[...Array(12)].map((_,i)=>{const g=new T.Group();S.add(g);add(rbox(.56,.5,.56,.09),milk,0,0,0,g);
 if(i%3!=1)[-1,1].forEach(s=>[-1,1].forEach(k=>{const e=add(box(.075,.026,.02),ink,s*.12+k*.026,.05,.285,g,false);e.rotation.z=-k*.7}));
 const[a,b]=i<4?spot(i,4,.5):spot(i-4,8,1.28);return{g,a,b,ix:(i%3)-1,iy:Math.floor(i/6),iz:Math.floor(i/3)%2-.5,t0:1.3+i*.11}});
const herbs=[...Array(13)].map((_,i)=>{let g;if(i<6){g=add(new T.TorusGeometry(.13,.055,8,14),i%2?'#5fae3c':'#a5d15f',0,0,0,S);g.rotation.x=Math.PI/2}
 else if(i<10){g=new T.Group();S.add(g);add(new T.CylinderGeometry(.33,.33,.1,18,1,false,0,Math.PI),'#4f9438',0,0,0,g);add(new T.CylinderGeometry(.28,.28,.112,18,1,false,0,Math.PI),'#e6efb0',0,0,0,g);g.rotation.y=i*1.7}
 else{g=add(cyl(.13,.13,.08,14),'#d3271a',0,0,0,S);g.rotation.x=.3}
 const[a,b]=i<6?spot(i+.5,6,.92):i<10?spot(i+.3,4,.98):spot(i,3,.12+.5*(i%2));return{g,a,b,t0:2.75+i*.06}});
const bubs=[...Array(12)].map((_,i)=>{const m=add(sph(.13),mat('#e2ab52',{roughness:.2}),0,BY,0,stew,false),[a,b]=spot(i*5,12,.35+(i%4)*.38);m.position.set(a,BY+.02,b);return m});
const steam2=[...Array(9)].map((_,i)=>{const m=add(sph(.42),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.3,depthWrite:false}),0,0,0,stew,false);m.receiveShadow=false;m.userData.k=i/9;return m});
const C={t:0,x:0,px:0,py:0,pz:0,land:false,done:false},END=5.6;
function hideStew(){stew.visible=false;[...dice,...herbs].forEach(o=>o.g.visible=false)}
hideStew();
function cook(){show('cook');C.t=0;C.land=C.done=false;C.px=P.x;C.py=P.y;C.pz=cl(P.z,-1.8,1.8);C.x=cl(P.x>0?P.x-3.7:P.x+3.7,-3.2,3.2);[...dice,...herbs].forEach(o=>o.in=false);
 tofu.visible=false;feet.forEach(f=>f.visible=false);bean.visible=halo.visible=false;clearDrops();hideMarks();spray(P.x,P.y+.4,P.z,30,'#fffdf6',5);slow=.5;sfx.cut();say(tr('으악!'))}
function plop(o,big){o.in=true;tone(big?300:520,big?120:300,.13,.28);spray(C.x+o.a,BY,.2+o.b,big?4:2,'#d9a04a',2.4)}
function cooking(dt){C.t+=dt;const q=C.t,Z=.2;
 stew.visible=q>.55;const f=cl((q-.55)/.42,0,1);stew.position.set(C.x,q<.97?10*(1-f*f):Math.abs(Math.sin((q-.97)*9))*.35*Math.exp(-(q-.97)*6),Z);
 if(f==1&&!C.land){C.land=true;shake=.5;tone(120,40,.3,.9);spray(C.x,.1,Z,12,'#d9a35a',5)}
 for(const o of dice){o.g.visible=true;const u=cl((q-o.t0)/.62,0,1),e=cl(q/.4,0,1),sp=.4+e*.38,sx=C.px+o.ix*sp,sy=.27+o.iy*.52*(1-e*.02)+C.py*(1-e),sz=C.pz+o.iz*sp*1.25;
  if(u<1){o.g.position.set(sx+(C.x+o.a-sx)*u,sy+(BY-sy)*u+4*u*(1-u)*2.7,sz+(Z+o.b-sz)*u);o.g.rotation.set(-6.283*u-.55*u,0,0)}
  else{if(!o.in)plop(o,true);const v=q*2.6+o.t0*9;o.g.position.set(C.x+o.a,BY+.1+Math.sin(v)*.045,Z+o.b);o.g.rotation.set(-.55+Math.sin(v*.8)*.07,0,Math.cos(v*.7)*.07)}}
 for(const o of herbs){const u=cl((q-o.t0)/.45,0,1);o.g.visible=u>0;if(u==1&&!o.in)plop(o,false);o.g.position.set(C.x+o.a,BY+.1+6*(1-u*u)+(u==1?Math.sin(q*3+o.t0*20)*.03:0),Z+o.b)}
 const boil=cl(q-2.6,0,1);bubs.forEach((b,i)=>{const k=(q*(1.1+i%3*.3)+i*.37)%1;b.scale.setScalar(Math.max(.001,boil*Math.sin(k*3.14)*(.6+i%3*.4)))});
 steam2.forEach((s,i)=>{const k=(s.userData.k+q*.3)%1;s.position.set(Math.cos(i*2.4)*.9+Math.sin(k*5+i)*.3,BY+.3+k*3.4,Math.sin(i*2.4)*.7-.4);s.scale.setScalar(.4+k*1.5);s.material.opacity=.26*boil*(1-k)});
 if(q>3.7&&!C.done){C.done=true;say(tr('된장찌개 완성!'));[523,659,784,1047].forEach((n,i)=>tone(n,n,.25,.3,'triangle',i*.11))}
 if(q>END&&mode=='cook')finish()}
// ---------- 소리 ----------
let AC,master,noise,muted=false;
muted=store.get('tofu-mute')=='1';
function audio(){if(AC){AC.resume?.().catch(()=>{});return}try{AC=openSound();master=AC.createGain();master.gain.value=muted?0:.5;master.connect(AC.destination);noise=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch{AC=null}}
function tone(f,f2,d,v,type='sine',at=0){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d)}
function hiss(f,f2,d,v,type='bandpass'){if(!AC)return;const t=AC.currentTime,s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noise;q.type=type;q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(q).connect(g).connect(master);s.start(t);s.stop(t+d)}
const sfx={chop(){tone(170,45,.18,.9);hiss(2600,500,.09,.7)},cut(){hiss(900,200,.25,.9,'lowpass');tone(420,110,.25,.4,'triangle')},rage(){hiss(3000,5200,.5,.35);tone(90,190,.35,.35,'sawtooth')},jump(){tone(260,620,.16,.3)},land(){tone(130,70,.1,.35)},bean(){tone(660,660,.1,.3,'triangle');tone(990,990,.18,.3,'triangle',.08)},near(){tone(880,1320,.12,.22,'triangle')},whoosh(){hiss(400,2400,.45,.8)}};
// 아이템 소리. 다른 게임처럼 필살 아이템을 먹으면 울린다
const cue={power(){[660,990,1320].forEach((n,i)=>tone(n,n,.16,.3,'triangle',i*.06))},warn(){sfx.rage()},hit(){sfx.rage()},prank(){tone(520,240,.22,.3,'square')}};
for(const[l,m]of[[sfx,{cut:'hurt',near:'light',bean:'item'}],[cue,{power:'item'}]])feel(l,m,()=>mode!='menu'&&!out);
const music=()=>bgm.drive(1+Math.min(.22,level*.045));

// ---------- 게임 상태 ----------
const MODES=MP?rules('tofu'):soloRules('tofu');
let dk=MODES[store.get('tofu-mode')]?store.get('tofu-mode'):Object.keys(MODES)[0],D=MODES[dk],lives=5;
const bestOf=()=>+store.get(bestKey('tofu',dk))||0,crowd=MP&&MP.roster.length>4,twoK=()=>dual()||crowd||ult>0||items.active('dark'),dual=()=>mode!='menu'?level>=D.dual:dk=='hard';
let mode='menu',t=0,score=0,combo=0,nears=0,level=0,shake=0,slow=0,beanLife=0,clock=0;
const K={ph:'rest',tm:1.2,q:[],s:null,dir:1,x:0,hit:false,sweeps:0};
let msgT=0;
function say(s){const m=$('msg');m.textContent=s;m.classList.remove('on');void m.offsetWidth;m.classList.add('on')}
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);
// 도마 위에 놓이는 아이템 방울. 콩과 달리 items.js의 그림을 쓴다
const badge=createBadges('tofu'),counter=createCount(),beanN=counter(),drops=[];S.add(beanN);let stun=0,ult=0,hunt=null,dim=0;
function putDrop(k){const b=badge(k,1.5);const[x,z]=place2();b.position.set(x,.95,z);const n=counter();S.add(b,n);drops.push({k,b,n,l:items.life(k)})}
const clearDrops=()=>{drops.splice(0).forEach(d=>S.remove(d.b,d.n));beanN.visible=false};
function dropsStep(dt){for(let i=drops.length;i--;){const d=drops[i],p=d.b.position;d.l-=dt;p.y=.95+Math.sin(clock*4)*.1;d.b.material.opacity=cl(.35+d.l*.45,.35,1);d.n.show(d.l);d.n.position.set(p.x,p.y+1.05,p.z);const hit=!out&&Math.abs(p.x-P.x)<P.w/2+.4&&Math.abs(p.z-P.z)<P.d/2+.4&&P.y<1.2;
  if(hit){P.sv+=5;spray(p.x,.8,p.z,14,d.k=='ice'?'#8fdcff':'#ff5a3d');items.take(d.k)}if(hit||d.l<=0){S.remove(d.b,d.n);drops.splice(i,1)}}}
// 고추: at부터 8초 동안 셰프의 지목이 그 사람에게 간다. 공격의 종류와 순서는 그대로라서 기기끼리 어긋나지 않는다
const hunted=a=>hunt&&t>=hunt.at&&t<hunt.at+hunt.len&&MP.alive().includes(hunt.to)?hunt.to:a;
const items=createItems({id:'tofu',mp:MP,hooks:{bean:{spawn:putBean},
  ice:{spawn:()=>putDrop('ice'),start(){milk.color.set('#a9e6ff');milk.emissive.set('#1f7fb8');milk.emissiveIntensity=.35;milk.roughness=.12;if(L)milk.clearcoat=1;spray(P.x,P.h,P.z,18,'#c9f1ff')},end(){milk.color.copy(MILK);milk.emissive.set('#000');milk.roughness=MR;if(L)milk.clearcoat=.3}},
  dark:{start(){ult=3},end(){ult=0}},
  chili:{spawn:()=>putDrop('chili'),start(){rage=1;sfx.rage()},aim(to,at){hunt={to,at,len:D.chili.last}}}},
  ui:itemUI(root,store,'tofu',{say:s=>say(s),sound:k=>cue[k]?.()})});
const home0=s=>[(s%4-1.5)*2.2,s<4?.8:-1.5];
function reset(){items.reset(D);clearDrops();stun=ult=dizzy=0;hunt=null;Object.assign(P,{x:MP?home0(MP.slot)[0]:0,y:0,z:MP?home0(MP.slot)[1]:.8,vx:0,vy:0,vz:0,w:1.5,h:1.3,d:1.5,sq:0,sv:0,lx:0,lz:0,lvx:0,lvz:0,ground:true,buf:0});reshape();
 t=score=combo=nears=0;if(D.k=='one')D=climb('tofu',0);level=D.from;anger=rage=0;lives=5;P.inv=0;G.on=false;hideStew();slow=shake=0;bean.visible=halo.visible=false;Object.assign(K,{ph:'rest',tm:1.3,q:[],s:null,sweeps:0});hideMarks();
 bits.splice(0).forEach(b=>{S.remove(b.m);b.m.geometry.dispose()});scars.forEach(s=>s.visible=false);tofu.visible=true;feet.forEach(f=>f.visible=true)}
function hideMarks(){marks.forEach(m=>m.visible=false);sheet.visible=false;arrows.forEach(a=>a.visible=false)}
function show(m){rest3?.stop();mode=m;if(m=='pause')rest3?.note(...tut?[]:[Math.floor(score),bestOf()]);bgm.level(m=='play'?1:m=='pause'?.3:.7);if(m!='play')bgm.drive(1);if(!MP)$('start').hidden=m!='menu';$('hud').hidden=m=='menu'||m=='over'||m=='cook';$('pausebox').hidden=m!='pause';$('over').hidden=m!='over';if($('tut'))$('tut').hidden=m!='play';dropInput()}
let tut=null,failed=false;
function stopTut(){tut?.close();tut=null}
let intro=0,met=false;
function play(){audio();stopTut();reset();if(!met&&!calm&&!MP){met=true;intro=1.5}show('play');hud();say(D.dual?tr('도망쳐!'):tr('쌍칼 등장!'));document.activeElement?.blur()}
const go=()=>firstTime(store,'tofu')?learn():play();
function learn(){audio();stopTut();reset();level=0;show('play');hud();document.activeElement?.blur();
 const again=()=>K.ph=='rest'&&!K.q.length?(failed?'retry':true):false,hit=q=>{failed=false;P.inv=0;K.q=[q];next()};
 tut=tutorial(root,store,'tofu',[
  {text:touch?tr('화면을 끌어서 두부를 움직여 보세요.'):tr('방향키나 WASD로 두부를 움직여 보세요.'),hand:'drag',begin(){this.d=0},done(dt){this.d+=Math.hypot(P.vx,P.vz)*dt;return this.d>4}},
  {text:tr('빨간 선에 칼이 떨어져요. 선 밖으로 비키세요!'),hand:'drag',begin(){hit(chop('z',{h:0,aim:1.9}))},done:again},
  {text:touch?tr('가로로 베러 와요. 칼이 닿기 직전에 점프 버튼!'):tr('가로로 베러 와요. 칼이 닿기 직전에 스페이스로 점프!'),hand:'',begin(){hit(sweep(1,0,1.8))},done:again}],play)}
const dishes=[[0,tr('심심한 된장찌개')],[300,tr('구수한 된장찌개')],[700,tr('차돌 된장찌개')],[1300,tr('해물 된장찌개')],[2200,tr('장인의 된장찌개')],[4000,tr('전설의 된장찌개')]];
// 결과를 보기 전에 그만두어도 최고 기록은 남긴다
function bank(){if(MP||tut||!['play','pause','cook'].includes(mode))return;const s=Math.floor(score);if(s<=bestOf())return;store.set(bestKey('tofu',dk),s);dispatchEvent(new CustomEvent('record',{detail:{id:'tofu',mode:dk}}));rank.bank?.('tofu',dk,s)}
function finish(){if(MP){show('over');cheer(root,'tofu',MP.results(root));$('again').focus({preventScroll:true});return}const s=Math.floor(score),b=bestOf(),rec=s>b;if(rec){store.set(bestKey('tofu',dk),s);dispatchEvent(new CustomEvent('record',{detail:{id:'tofu',mode:dk}}))}
 $('dish').textContent=titleOf('tofu',dk,dishes,s);$('final').textContent=s.toLocaleString();$('stats').textContent=(D.n?D.n+', ':'')+tr`${mmss(t)} 버팀, 아슬아슬 ${nears}번. ${rec?tr('최고 기록!'):tr`최고 ${b.toLocaleString()}점`}`;rank.show($('rank'),'tofu',dk,s);root.classList.toggle('record',rec);show('over');cheer(root,'tofu',{party:rec});$('again').focus({preventScroll:true})}
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');

// 실제로 자르기: 칼이 지나간 면에서 둘로 나누고 큰 쪽이 살아남는다
function slice(ax,c){if(out||P.inv>0)return false;const dim={x:'w',y:'h',z:'d'}[ax],size=P[dim],lo=ax=='y'?P.y:P[ax]-size/2,a=c-lo,b=size-a;if(a<=.04||b<=.04)return false;
 // 언두부: 칼을 튕겨낸다. 혼자 할 때는 셰프도 잠깐 어질어질하다
 if(!tut&&items.use('ice')){P.inv=1.2;shake=.5;P.sv-=5;spray(P.x,P.y+P.h/2,P.z,26,'#c9f1ff',7);dizzy=MP?1.5:2.4;[0,.16,.32].forEach((q,i)=>tone(1500+i*180,2100+i*180,.1,.12,'sine',.25+q));tone(1800,900,.35,.5,'triangle');tone(2600,2300,.25,.3);score+=30;say(tr('깡! +30'));hud();if(!MP){stun=2.4;K.q=[];K.s=null;K.ph='rest';K.tm=2.6}return true}
 const keepLow=a>=b,small=Math.min(a,b),big=size-small,o={w:P.w,h:P.h,d:P.d,x:P.x,y:P.y+P.h/2,z:P.z};
 o[dim]=small;o[ax]=keepLow?c+small/2:c-small/2;const s=keepLow?1:-1;
 debris(o.w,o.h,o.d,o.x,o.y,o.z,ax=='x'?s*4:ax=='y'?K.dir*5:rnd(-1,1),ax=='y'&&!keepLow?1:4.5,ax=='z'?s*4:rnd(-1,1));
 P[dim]=big;if(ax=='y'){if(!keepLow)P.y=c}else{P[ax]=keepLow?c-big/2-.06:c+big/2+.06;P[ax=='x'?'vx':'vz']=-s*5}
 reshape();P.sv-=7;P['lv'+(ax=='z'?'z':'x')]+=-s*5;spray(P.x,P.y+P.h/2,P.z,16,'#fffdf6');sfx.cut();combo=0;shake=.5;slow=.22;fans.gasp();if(tut){failed=true;P.inv=1.1;say(tr('싹둑!'));regrow();return true}lives--;P.inv=1.1;hud();const l=$('lives');l.classList.remove('hit');void l.offsetWidth;l.classList.add('hit');if(lives<=0){if(MP)bow(tr('탈락!'));else{items.out();cook()}}else{say(tr('싹둑!'));regrow()}return true}
// 함께 하기에서 내 판이 끝났다. 카메라는 살아 있는 친구를 따라간다
function bow(msg){if(out)return;out=true;items.out();MP.finish(score,t);say(msg)}
function near(txt){combo++;nears++;score+=20*Math.min(combo,5);say(txt+(combo>1?' x'+combo:''));fans.cheer(.7);sfx.near()}

// ---------- 셰프의 공격 ----------
const aimT=()=>Math.max(.68,1.25-level*.07)*D.aim,lockT=()=>Math.max(.38,.6-level*.025)*D.lock;
const chop=(ax,o)=>({ty:'chop',ax,c:0,o:0,h:dual()&&Math.random()<.5?1:0,aim:aimT(),track:true,...o});
const sweep=(dir,h,aim)=>({ty:'sweep',dir,h,aim});
// 함께 하기 공격: 지목 50%, 전체 35%, 무작위 15%. 누가 살아 있는지는 기기마다 잠깐 다를 수 있어서,
// 공격의 종류와 횟수는 공유 난수로만 정하고 지목된 사람이 자기 자리를 lock으로 알린다
let strikes=0,turn=0;
const who=k=>{const r=MP.roster.map(p=>p.slot),al=MP.alive();for(let i=0;i<r.length;i++){const s=r[(k+i)%r.length];if(al.includes(s))return s}return r[0]};
const other=(k,a)=>{const n=MP.roster.length;for(let i=1;i<n;i++){const s=who(k+i);if(s!=a)return s}return a};
const mchop=(ax,o)=>chop(ax,{h:0,n:++strikes,...o}),wild=(ax,o)=>mchop(ax,{track:false,c:ax=='z'?MP.rand()*8.6-4.3:MP.rand()*5-2.5,o:ax=='z'?0:MP.rand()*3.6-1.8,...o});
// 셰프 필살기: 도마를 줄지어 내리친다. 줄 사이 한 칸은 늘 안전하고, 번갈아 옆 칸으로 옮겨야 한다
function barrage(){const w=ult--,mk=MP?mchop:chop,L=w%2?[-2.6,0,2.6]:[-3.9,-1.3,1.3,3.9],q=[];if((MP?MP.rand():Math.random())<.5)L.reverse();for(let i=0;i<L.length;i+=2)q.push(mk('z',{track:false,h:0,c:L[i],o:0,aim:i?.16:Math.max(.95,1.25*D.aim),...L[i+1]!=null&&{b:mk('z',{track:false,h:1,c:L[i+1],o:0})}}));return q}
function together(){const r=MP.rand(),u=MP.rand(),w=MP.rand(),lv=level,two=dual(),dir=w<.5?1:-1;
 if(r<.5){const k=turn++,a=hunted(who(k));if((two||crowd)&&(MP.roster.length>2||u<.5))return[mchop('z',{who:a,b:mchop('x',{h:1,who:other(k,a)})})];
  const ax=w<.65?'z':'x',q=[];if(lv>=3&&u<.35)q.push(mchop('z',{who:a,fake:true}));q.push(mchop(ax,{who:a,aim:aimT()*(q.length?.75:1)}));if(lv>=4&&u>.65)q.push(mchop(ax=='z'?'x':'z',{who:a,aim:.72*D.aim}));return q}
 if(r<.85){const a=Math.max(.75,1.3-lv*.06)*D.aim;if(two&&u<.25){K.sweeps++;return[sweep(dir,0,a),sweep(-dir,1,.4)]}
  if(u<.55){K.sweeps++;return[sweep(dir,0,a)]}
  if(two&&u<.75)return[wild('z',{c:-2.6*dir,b:wild('z',{h:1,c:2.6*dir})}),wild('z',{c:0,aim:.75*D.aim,b:wild('x',{h:1,c:0,o:0})})];
  const n=Math.min(6,4+Math.floor(lv/3)),off=MP.rand()*1.2-.6;return[...Array(n)].map((_,i)=>wild('z',{h:two?i%2:0,c:cl(dir*(i-(n-1)/2)*8.4/(n-1)+off,-BX,BX),aim:i?Math.max(.2,.42-lv*.02):aimT()*.9}))}
 return[wild(w<.6?'z':'x')]}
const spotOf=s=>{if(s==MP.slot)return P;const v=MP.sample(s);return v?{x:v[0],z:v[2]}:{x:0,z:0}};
function pattern(){if(ult>0)return barrage();if(MP)return together();const r=Math.random(),q=[],lv=level,dir=P.x>0?-1:1;
 if(dual()){const u=Math.random();
  if(u<.26){const h=dir<0?0:1;return[chop('z',{h,b:chop('z',{h:1-h,off:dir*2.6})})]}
  if(u<.44)return[chop('z',{h:0,b:chop('x',{h:1})})];
  if(u<.58){K.sweeps++;const d=Math.random()<.5?1:-1,a=Math.max(.75,1.3-lv*.06)*D.aim;return[sweep(d,0,a),sweep(-d,1,.4)]}}
 if(lv>=1&&(K.sweeps==0||r<.22)){K.sweeps++;return[sweep(Math.random()<.5?1:-1,dual()&&r<.11?1:0,Math.max(.75,1.3-lv*.06)*D.aim)]}
 if(lv>=2&&r<.45){const n=Math.min(6,3+Math.floor(lv/3));for(let i=0;i<n;i++)q.push(chop('z',{h:dual()?i%2:0,track:false,c:cl(P.x+dir*(i-1)*1.2,-BX,BX),aim:i?Math.max(.16,.3-lv*.012):aimT()*.8}));return q}
 if(lv>=3&&r<.62)return[chop('z',{fake:true}),chop(Math.random()<.5?'z':'x',{aim:.72*D.aim})];
 if(lv>=4&&r<.82)return[chop('z'),chop('x',{aim:.72*D.aim}),chop('z',{aim:.68*D.aim})];
 return[chop(Math.random()<.65?'z':'x')]}
function track(s){if(MP){const l=MP.locked(s.n);if(l)[s.c,s.o]=l;else{const p=spotOf(s.who);s.c=s.ax=='z'?cl(p.x,-BX,BX):cl(p.z,-BZ,BZ);s.o=s.ax=='z'?0:cl(p.x,-1.8,1.8)}if(s.b)track(s.b);return}
 if(s.ax=='z'){s.c=cl(P.x,-BX,BX);s.o=0}else{s.c=cl(P.z,-BZ,BZ);s.o=cl(P.x,-1.8,1.8)}
 const b=s.b;if(b){if(b.off){b.c=s.c+b.off;b.o=0}else track(b)}}
const knives=[0,1].map(()=>({g:makeKnife(),kp:new T.Vector3(0,4,-1),kt:new T.Vector3(),kq:QZ.clone(),kqt:QZ.clone(),y0:4,snap:false}));
const both=s=>!s?[]:s.b?[s,s.b]:[s];
const place=(s,y)=>{const kt=knives[s.h].kt;s.ax=='z'?kt.set(s.c,y,s.o):kt.set(s.o,y,s.c)};
const lock=s=>{const k=knives[s.h];k.snap=true;k.kp.copy(k.kt);k.kq.copy(k.kqt)};
let mk=0;
function putMark(s,a,locked){const m=marks[mk++];if(!m)return;m.visible=true;m.position.set(s.ax=='z'?s.c:s.o,0,s.ax=='z'?s.o:s.c);m.rotation.y=s.ax=='z'?Math.PI/2:0;m.userData.a.material.opacity=.14+a*.3;m.userData.b.material.opacity=locked?1:.3+a*.3;m.userData.b.scale.z=locked?1.5:1}
const queued=()=>K.q.forEach(n=>{if(!n.track&&n.ty=='chop')both(n).forEach(x=>putMark(x,.3,true))});
function next(){K.s=K.q.shift();if(!K.s){K.ph='rest';K.tm=Math.max(.22,.85-level*.07)*D.aim;return}K.tm=K.s.aim;K.ph=K.s.ty=='sweep'?'saim':'aim';if(K.s.ty=='sweep'){K.dir=K.s.dir;if(K.sweeps<4)say(tr('점프!'))}}
function impact(){let hit=false,close=false;const safe=P.inv>0;
 for(const s of both(K.s)){const z=s.ax=='z',p=z?'x':'z',o=z?'z':'x',half=(z?P.w:P.d)/2,oh=(z?P.d:P.w)/2,gap=Math.abs(P[p]-s.c)-half,along=Math.abs(P[o]-s.o)<KL/2+oh;
  spray(z?s.c:cl(P.x,-4,4),0,z?cl(P.z,-3,3):s.c,7,'#d9a35a',3);
  const m=scars[scarI++%scars.length];m.visible=true;m.position.set(z?s.c:s.o,.006+scarI%26*.0002,z?s.o:s.c);m.rotation.y=z?Math.PI/2:0;
  if(mode=='play'&&!out&&along&&!safe){if(gap<-.04)hit=slice(p,s.c)||hit;else if(gap<.45)close=true}}
 shake=Math.max(shake,.28);sfx.chop();if(P.ground)P.sv+=3;if(close&&!hit&&!out&&mode=='play')near(tr('아슬아슬!'))}
function chefAI(dt){stun-=dt;K.tm-=dt;const s=K.s,all=both(s),rest=K.ph=='rest';hideMarks();mk=0;
 knives.forEach((k,i)=>{k.snap=false;k.kqt.copy(QZ);k.kt.set(P.x*.4+(i?-2:2),rest?3.6:4.7,rest?-1.3:-2.8);if(stun>0){k.kt.x+=Math.sin(clock*9+i)*.8;k.kt.y=2.6}});
 if(s?.ty=='chop')all.forEach(a=>knives[a.h].kqt.copy(a.ax=='z'?QZ:QX[a.h]));
 switch(K.ph){
 case'rest':if(K.tm<=0&&!tut){K.q=pattern();next()}break;
 case'aim':{const lk=lockT()+(s.b?.1:0),locked=!s.track||K.tm<lk;if(MP){if(s.track){track(s);if(locked&&!s.set){s.set=1;for(const x of all)if(x.who==MP.slot&&!out)MP.lock(x.n,x.c,x.o)}}}else if(!locked)track(s);else if(s.track&&!s.set){track(s);s.set=1}
  const a=1-cl(K.tm/s.aim,0,1);all.forEach(x=>{putMark(x,a,locked);place(x,3+a*1.1)});queued();
  if(K.tm<=0){K.ph=s.fake?'feint':'drop';K.tm=s.fake?.34:.085;all.forEach(x=>{const k=knives[x.h];k.kq.copy(k.kqt);k.y0=k.kp.y});if(s.fake)say(tr('페이크!'))}break}
 case'feint':place(s,1.9+Math.abs(K.tm-.17)*10);if(K.tm<=0)next();break;
 case'drop':all.forEach(x=>{putMark(x,1,true);place(x,Math.max(0,K.tm/.085)*knives[x.h].y0);lock(x)});queued();
  if(K.tm<=0){all.forEach(x=>{place(x,-.04);lock(x)});K.ph='stuck';K.tm=K.q.length?.07:.2;impact()}break;
 case'stuck':all.forEach(x=>{place(x,-.04);lock(x);if(out)return;const z=x.ax=='z',p=z?'x':'z',half=(z?P.w:P.d)/2+.06,g=P[p]-x.c;if(Math.abs(g)<half&&Math.abs(P[z?'z':'x']-x.o)<KL/2)P[p]=x.c+(g<0?-half:half)});
  queued();if(K.tm<=0)next();break;
 case'saim':{const k=knives[s.h];k.kqt.copy(QS[s.dir]);k.kt.set(-s.dir*(BX+2.2),SY,0);sheet.visible=true;sheet.material.opacity=.16+.12*Math.sin(clock*16);arrows.forEach((a,i)=>{a.visible=true;a.position.set(((i/5+clock*.5)%1*2-1)*BX*s.dir,SY+.02,0);a.rotation.z=s.dir>0?0:Math.PI});
  if(K.tm<=0){K.x=-s.dir*(BX+2.2);K.ph='sweep';K.hit=false;K.tm=9;sfx.whoosh()}break}
 case'sweep':{const old=K.x,k=knives[s.h];K.x+=s.dir*Math.min(15,9.5+level*.45)*D.sweep*dt;k.kqt.copy(QS[s.dir]);k.kt.set(K.x,SY,0);lock(s);
  const e0=(old-P.x)*s.dir,e1=(K.x-P.x)*s.dir;
  if(mode=='play'&&!out&&!K.hit&&P.inv<=0&&e1>-P.w/2&&e0<P.w/2+.9&&P.y<SY-.04&&P.y+P.h>SY+.04){K.hit=true;slice('y',SY)}
  if(!out&&!K.hit&&P.inv<=0&&e0<P.w/2+.9&&e1>=P.w/2+.9&&mode=='play'){K.hit=true;near(P.y>=SY-.04?tr('폴짝!'):tr('밑으로 쏙!'))}
  if(K.x*s.dir>BX+3)next();break}}
}

// ---------- 입력 ----------
const keys=new Set();let jx=0,jz=0,jid=null,ox=0,oy=0;
function dropInput(){keys.clear();jx=jz=0;jid=null;$('stick').hidden=true}
const jump=()=>{if(!MP||MP.time()>0&&!out)P.buf=.13};
on('keydown',e=>{if(/^(Arrow|Space)/.test(e.code)&&mode=='play')e.preventDefault();if(e.repeat)return;keys.add(e.code);
 if(mode=='play'&&e.code=='Space')jump();if(MP)return;if(e.code=='KeyP'||e.code=='Escape')mode=='play'||rest3.on?show('pause'):mode=='pause'&&resume();
 if(e.code=='Enter'&&e.target.tagName!='BUTTON'&&(mode=='menu'||mode=='over'))go()});
root.addEventListener('pointerdown',()=>{if(mode=='cook'&&C.t>1)C.t=Math.max(C.t,END)});
on('keyup',e=>keys.delete(e.code));
on('blur',()=>{dropInput();if(!MP&&(mode=='play'||rest3.on))show('pause')});
document.addEventListener('visibilitychange',()=>{if(MP)dropInput();else if(document.hidden&&(mode=='play'||rest3.on))show('pause')},{signal:off.signal});
// 멈춤에서 돌아올 때. 세는 동안 미리 누르고 있던 손가락(early)과 키를 이어받는다
let early=null;const rest3=MP?null:createBreak(root,()=>{const k=[...keys],e=early;early=null;show('play');k.forEach(c=>keys.add(c));if(e)press(e)},()=>tone(440,440,.09,.2,'triangle'));
const resume=()=>{audio();early=null;tut?show('play'):rest3.count()};
$('cv').addEventListener('pointerdown',e=>{if(rest3?.on){early??={pointerId:e.pointerId,pointerType:e.pointerType,clientX:e.clientX,clientY:e.clientY};return}press(e)});
function press(e){if(mode!='play'||out)return;audio();if(e.pointerType=='mouse')return;if(jid!==null){jump();return}jid=e.pointerId;ox=e.clientX;oy=e.clientY;const s=$('stick');s.hidden=false;s.style.left=ox+'px';s.style.top=oy+'px';$('knob').style.transform=''}
on('pointermove',e=>{if(early?.pointerId===e.pointerId){early.clientX=e.clientX;early.clientY=e.clientY}if(e.pointerId!==jid)return;let x=e.clientX-ox,y=e.clientY-oy;const l=Math.hypot(x,y),k=l>48?48/l:1;x*=k;y*=k;jx=l<7?0:x/48;jz=l<7?0:y/48;$('knob').style.transform=`translate(${x}px,${y}px)`});
for(const n of['pointerup','pointercancel'])on(n,e=>{if(early?.pointerId===e.pointerId)early=null;if(e.pointerId===jid){jid=null;jx=jz=0;$('stick').hidden=true}});
$('jump').addEventListener('pointerdown',e=>{e.preventDefault();jump()});
$('jump').addEventListener('click',e=>{if(e.detail==0)jump()});
function toMenu(){bank();stopTut();reset();P.z=1;show('menu');pick(dk)}
function pick(k){if(!MODES[k])k='one';dk=k;D=MODES[k];store.set('tofu-mode',k);for(const b of $('diff').children)b.setAttribute('aria-pressed',b.dataset.k==k);const b=bestOf();$('dtext').textContent=D.d+(b?tr` 최고 ${b.toLocaleString()}점`:'')}
if(MP)multiUI(root,back,leave);attachGuide(root,'tofu',!!MP);if(!MP){$('play').onclick=$('again').onclick=go;$('lesson').onclick=learn;$('pause').onclick=()=>(mode=='play'||rest3.on)&&show('pause');$('resume').onclick=resume;
const paintMute=()=>$('wave').setAttribute('d',muted?'M17 9l5 6M22 9l-5 6':'M17 9q2 3 0 6M20 7q3 5 0 10');paintMute();
$('mute').onclick=()=>{muted=!muted;store.set('tofu-mute',muted?1:0);bgm.refresh();if(master)master.gain.value=muted?0:.5;paintMute();$('mute').blur()};
$('diff').innerHTML=Object.entries(MODES).map(([k,m])=>`<button data-k="${k}">${m.n}</button>`).join('');if(MODES.one&&!MP){$('diff').hidden=true;$('over').querySelector('[data-menu]').textContent=tr('처음으로')}
$('diff').onclick=e=>{const k=e.target.dataset.k;if(k)pick(k)};
root.querySelectorAll('[data-menu]').forEach(b=>b.onclick=toMenu);root.querySelectorAll('[data-home],#back').forEach(b=>b.onclick=home)}

// ---------- 갱신 ----------
function player(dt){let ix=jx,iz=jz;const k=(...c)=>c.some(x=>keys.has(x))?1:0;
 ix+=k('ArrowRight','KeyD')-k('ArrowLeft','KeyA');iz+=k('ArrowDown','KeyS')-k('ArrowUp','KeyW');const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}if(mode!='play')ix=iz=0;
 const ac=1-Math.exp(-dt*(P.ground?14:8)),sp=5.7,pvx=P.vx,pvz=P.vz;P.vx+=(ix*sp-P.vx)*ac;P.vz+=(iz*sp-P.vz)*ac;P.x+=P.vx*dt;P.z+=P.vz*dt;
 P.x=cl(P.x,-BX+P.w/2-.1,BX-P.w/2+.1);P.z=cl(P.z,-BZ+P.d/2-.1,BZ-P.d/2+.1);
 P.buf-=dt;P.coyote=P.ground?.08:P.coyote-dt;if(P.buf>0&&P.coyote>0&&mode=='play'){P.vy=10.4;P.ground=false;P.buf=P.coyote=0;P.sv+=5;sfx.jump()}
 if(!P.ground||P.y>0){P.vy-=26*dt;P.y+=P.vy*dt;if(P.y<=0){P.y=0;P.sv+=P.vy*.55;P.vy=0;P.ground=true;sfx.land()}else P.ground=false}
 // 말랑말랑 스프링
 P.sv+=(-190*P.sq-9*P.sv)*dt;P.sq=cl(P.sq+P.sv*dt,-.42,.42);
 for(const[a,v,q]of[['lx','lvx',P.vx-pvx],['lz','lvz',P.vz-pvz]]){P[v]+=(-170*P[a]-8*P[v])*dt-q*.9;P[a]=cl(P[a]+P[v]*dt,-.5,.5)}
}
function drawTofu(){const mv=Math.hypot(P.vx,P.vz),walk=P.ground?Math.abs(Math.sin(clock*13))*Math.min(1,mv/4)*.1:0,sy=1+P.sq+Math.sin(clock*3)*.012,k=1/Math.sqrt(sy),fy=.1;
 tofu.matrix.set(k,P.lx*.5,0,P.x, 0,sy,0,P.y+fy+walk, 0,Math.min(.1,P.lz*.5),k,P.z, 0,0,0,1);tofu.matrixWorldNeedsUpdate=true;
 feet.forEach((f,i)=>{if(mode=='play'&&!out)f.visible=flesh.visible;const s=i?1:-1,c=clock*13+i*Math.PI,m=P.ground?Math.min(1,mv/4):0;f.position.set(P.x+s*P.w*.25+Math.cos(c)*m*P.vx*.03,P.y+.1+Math.max(0,Math.sin(c))*m*.16,P.z+P.d*.28+Math.cos(c)*m*P.vz*.03);f.scale.set(1,.7,1).multiplyScalar(Math.min(1,P.w/.9))});
 const fear=K.ph!='rest'&&mode=='play',bl=clock%3.1<.11;eyes.forEach(e=>e.scale.set(fear?1.25:1,bl?.1:fear?1.35:1,.4));lips.scale.set(fear?1.2:1,fear?1.3:.5,.4);scare(fear)}
// 칼이 노리면 오들오들 떨며 식은땀을 흘리고, 다치면 눈을 질끈 감는다. 셰프 쪽이 궁금해 힐끔 돌아보기도 한다
const sweat=[-1,1,-1].map((s,i)=>{const m=add(sph(.07,12),wet('#8fd8ff',.1),0,0,0,face,false);m.userData={s,k:i/3};return m});
function scare(on){const q=calm?0:on?Math.sin(clock*46)*.022:0,peek=!on&&!calm&&mode=='play'&&clock%5<1.1?Math.sin(clock%5/1.1*Math.PI)*.16*(clock%10<5?1:-1):0,ow=P.inv>.75&&mode=='play';face.position.x=q+peek;face.position.y+=0;if(ow)eyes.forEach(e=>e.scale.set(1.5,.18,.4));sweat.forEach(m=>{const k=(clock*1.5+m.userData.k)%1;m.visible=on&&!calm;m.position.set(m.userData.s*(.42+k*.3),.28+k*.35-k*k*.5,.02);m.scale.set(1-k*.5,1.35-k*.6,1-k*.5)})}
function beans(dt){if(bean.visible){beanLife-=dt;bean.position.y=.65+Math.sin(clock*4)*.12;bean.rotation.y+=dt*2;halo.position.set(bean.position.x,.03,bean.position.z);halo.rotation.y+=dt;bean.scale.setScalar(bean.got?0:cl(.5+beanLife*.5,.5,1));
  if(!out&&!bean.got&&Math.abs(bean.position.x-P.x)<P.w/2+.35&&Math.abs(bean.position.z-P.z)<P.d/2+.35&&P.y<1){score+=50;P.sv+=5;spray(bean.position.x,.6,bean.position.z,10,'#f2c53d');sfx.bean();say(tr('+50점'));items.take('bean');if(MP){bean.got=true;bean.scale.setScalar(0)}else beanLife=0}
  if(beanLife<=0){bean.visible=halo.visible=false}halo.visible=bean.visible&&!bean.got;beanN.show(halo.visible?beanLife:0);beanN.position.set(bean.position.x,bean.position.y+.8,bean.position.z)}}
function place2(){let x,z,n=0;const r=items.rand;do{x=r()*8.4-4.2;z=r()*5-2.4}while(!MP&&Math.hypot(x-P.x,z-P.z)<2.5&&n++<20);return[x,z]}
function putBean(){const[x,z]=place2();bean.got=false;bean.position.set(x,.65,z);bean.visible=halo.visible=true;beanLife=items.life('bean')}
function fx(dt){for(let i=bits.length;i--;){const b=bits[i],p=b.m.position;b.life-=dt;b.vy-=22*dt;p.x+=b.vx*dt;p.y+=b.vy*dt;p.z+=b.vz*dt;b.m.rotation.x+=b.rx*dt;b.m.rotation.z+=b.rz*dt;
  const fl=(Math.abs(p.x)<5.5&&Math.abs(p.z)<3.7?0:-.7)+b.h/2;if(p.y<fl){p.y=fl;b.vy*=-.35;b.vx*=.6;b.vz*=.6;b.rx*=.5;b.rz*=.5}
  if(b.life<.4)b.m.scale.setScalar(Math.max(.01,b.life/.4));if(b.life<=0){S.remove(b.m);b.m.geometry.dispose();bits.splice(i,1)}}
 cs.forEach((o,i)=>{if(o.l<=0)return;o.l-=dt;o.vy-=18*dt;o.x+=o.vx*dt;o.z+=o.vz*dt;o.y=Math.max(.06,o.y+o.vy*dt);const s=cl(o.l*3,0,1);M.makeScale(s,s,s).setPosition(o.x,o.y,o.z);crumbs.setMatrixAt(i,M)});crumbs.instanceMatrix.needsUpdate=true}
function pose(dt){const f=1-Math.exp(-dt*(K.ph=='aim'?20:13)),two=twoK(),lead=knives[K.s?.h&&two?1:0].kp.x;
 const cx=chef.position.x+=(lead*.22-chef.position.x)*f*.4;chef.rotation.z=cl(-lead*.018,-.09,.09);
 knives.forEach((k,i)=>{const s=i?-1:1,A=arms[i],sh=new T.Vector3(cx+s*1.32,2.42+Math.sin(clock*2.2)*.025,-6.2);k.g.visible=!i||two;
  if(k.snap)k.kp.copy(k.kt);else k.kp.lerp(k.kt,f);k.kq.slerp(k.kqt,k.snap?1:f);k.g.position.copy(k.kp);k.g.quaternion.copy(k.kq);
  if(!i||two){A.h.position.copy(grip).applyQuaternion(k.kq).add(k.kp);A.h.quaternion.copy(k.kq)}else{A.h.position.set(cx*.5-2.5,-.34,-3.75);A.h.rotation.set(0,.5,0)}
  pull(A,s,sh,A.h.position)});body.scale.y=1+(calm?0:Math.sin(clock*2.2)*.006);
 const happy=mode=='cook'&&C.t>3||mode=='over';
 head.rotation.y=Math.atan2(P.x-chef.position.x,P.z+6.3)*.9;head.rotation.x=.25;mood(dt,happy);
 simmer();
 steam.forEach(s=>{const k=(s.userData.k+clock*.25)%1;s.position.set(Math.sin(k*5+s.userData.k*9)*.4,1.9+k*3,0);s.scale.setScalar(.5+k*1.3);s.material.opacity=.32*(1-k)})}
// 보글보글: 냄비는 세게, 뚝배기는 잔잔하게 끓는다
function simmer(){if(calm)return;for(const o of soups){const v=o.hard?1.9:1.1;o.bub.userData.at.forEach((p,i)=>{const k=(clock*v*(.8+i%3*.25)+p[2])%1,z=Math.max(.01,Math.sin(k*3.14)*(.55+i%4*.28)*(o.hard?1.15:.8));o.bub.setMatrixAt(i,M.makeScale(z,z,z).setPosition(p[0],.02,p[1]))});o.bub.instanceMatrix.needsUpdate=true;o.items.children.forEach((m,i)=>{m.position.y=Math.sin(clock*(o.hard?6:3)+i*2.1)*(o.hard?.028:.014)});
  o.steam?.forEach(s=>{const k=(s.userData.k+clock*.32)%1;s.position.set(Math.sin(k*4+s.userData.k*9)*.45,1.25+k*3,Math.cos(s.userData.k*20)*.4);s.scale.setScalar(.5+k*1.5);s.material.opacity=.24*(1-k)*Math.min(1,k*6)})}
 burn(clock)}
let wide=1;const look=new T.Vector3();
let draws=2;function size(){draws=2;const w=innerWidth,h=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,sharp));R.setSize(w,h,false);cam.aspect=w/h;wide=cl(1.15/cam.aspect,1,1.72);cam.updateProjectionMatrix()}
on('resize',size);size();
let film=null;const QL=L&&createQuality(store,q=>{if(q){film?.dispose();film=null}sharp=[gameSharp(),1.6,1.25][q];L.level(q);L.reach(1.25);size()});
if(L&&!QL.level)film=createFilm(R,{foc:[24,60],soft:.6,dark:'#fff0ea',light:'#fffaf0',glow:.5});
// 함께 하기의 친구들과, 지금 노려지는 사람 머리 위 표시
const aimed=new T.Group();S.add(aimed);aimed.visible=false;{const c=add(new T.ConeGeometry(.3,.62,4),new T.MeshBasicMaterial({color:'#ff1f0f'}),0,0,0,aimed,false);c.rotation.x=Math.PI;add(box(.22,.5,.22),new T.MeshBasicMaterial({color:'#ff1f0f'}),0,.5,0,aimed,false)}const aimed2=aimed.clone();S.add(aimed2);
if(MP)rivals=createRivals(S,MP,p=>{const g=new T.Group();S.add(g);const o=outfit(p.suit('tofu'),false),milk=plain.clone();milk.color.set(o?.dye('#fffdf6')||'#fffefb');if(o){o.box(...FULL);g.add(o.root)}const f=add(rbox(...FULL,.16),milk,0,0,0,g);for(const s of[-1,1]){const e=add(sph(.1),ink,s*.27,.12,.76,g,false);e.scale.z=.4;add(sph(.17),milk,s*.38,-.62,.42,g).scale.y=.7}const l=add(sph(.08),mat('#a8261a'),0,-.08,.76,g,false);l.scale.set(1,.6,.4);
 return{g,top:1.15,v0:[home0(p.slot)[0],0,home0(p.slot)[1],...FULL],draw(v){g.scale.set(v[3]/FULL[0],v[4]/FULL[1],v[5]/FULL[2]);g.position.set(v[0],v[1]+.1+v[4]/2,v[2])}}});
function multi(dt){const T0=MP.time();
 if(mode=='play'){MP.hud(root,[tr('빨간 선에 칼이 떨어져요. 얼른 비키세요.'),tr('가로로 베러 오면 점프!'),tr('머리 위 빨간 화살표가 지금 노려지는 사람이에요.'),tr('마지막까지 남으면 이겨요.')]);
  if(T0<0){clock+=dt;pose(dt);drawTofu()}else{let n=MP.steps();if(n&&!t)say(tr('도망쳐!'));while(n-->0)step(1/60);
   if(!out){if(MP.away)bow(tr('자리를 비웠어요'));else if(MP.timeUp())bow(tr('시간 끝!'));else if(MP.won())bow(tr('끝까지 버텼어요!'))}
   if(!out)MP.send(score,lives,[P.x,P.y,P.z,P.w,P.h,P.d]);else if(MP.over()){items.out(true);cook()}}hud()}
 else step(dt);
 const s=mode=='play'&&K.s?.track&&K.ph=='aim'?both(K.s):[];[aimed,aimed2].forEach((a,i)=>{const x=s[i];a.visible=!!x&&!MP.isOut(x.who);if(a.visible){const p=spotOf(x.who);a.position.set(p.x,3.3+Math.sin(clock*12)*.12,p.z)}});
 rivals.frame(dt,mode=='play')}
function camera(dt,snap){const f=snap?1:1-Math.exp(-dt*5),tall=cam.aspect<.8,fx=P.x*(tall?.55:.22);
 const far=tall&&mode=='menu'?1.3:1;vb.set(fx,7.4*wide*far,2+8.6*wide*far);va.set(fx,far>1?-1.1:tall?1.3:1.5,tall?-.9:-1.4);if(mode=='cook'||mode=='over'){const o=mode=='over',m=tall?1.5:1,sx=C.x+(o&&innerWidth>=800?1.9:0);vb.set(sx,5.6*m,.2+5.4*m);va.set(sx,o&&innerWidth<800?-2.3:1,.2);}if(intro>0&&mode=='play'){const u=cl((1.5-intro-.6)/.9,0,1),k=u*u*(3-2*u);vb.lerp(el.set(P.x+1.3,P.y+1.9,P.z+4.6),1-k);va.lerp(el.set(P.x,P.y+.8,P.z),1-k);cam.position.copy(vb);look.copy(va)}const g=mode=='cook'||mode=='over'?f*.6:f;cam.position.lerp(vb,g);look.lerp(va,g);cam.lookAt(look);if(shake>0&&!calm){cam.position.x+=rnd(-1,1)*shake*.35;cam.position.y+=rnd(-1,1)*shake*.35}shake=Math.max(0,shake-dt*1.6)}
let shown='';function hud(){$('score').textContent=Math.floor(score).toLocaleString();$('clock').textContent=MP?tr`${out?tr('구경 중, '):''}남은 시간 ${mmss(Math.ceil(MP.left()))}`:(D.n+' '+mmss(t)).trim();if(shown!==lives){shown=lives;$('lives').innerHTML=[...Array(5)].map((_,i)=>`<i${i<lives?'':' class="off"'}></i>`).join('');$('lives').setAttribute('aria-label',tr`남은 목숨 ${lives}개`)}}
function step(dt){clock+=dt;if(mode=='play'&&tut){P.inv-=dt;grow(dt);flesh.visible=face.visible=!(P.inv>0&&Math.sin(clock*38)<-.2);tut.step(dt)}else if(mode=='play'){t+=dt;if(!out)score+=dt*10;P.inv-=dt;grow(dt);if(D.k=='one')D=climb('tofu',t/90);const l=D.from+Math.floor(t/12);if(l>level){level=l;rage=1;sfx.rage();say(l==D.dual?tr('쌍칼 등장!'):['',tr('칼질 속도 업!'),tr('다다다 썰기!'),tr('속임수 주의!'),tr('깍둑썰기!')][l]||tr('더 빨라진다!'))}flesh.visible=face.visible=!(P.inv>0&&Math.sin(clock*38)<-.2);if(out){tofu.visible=false;feet.forEach(f=>f.visible=false);const v=MP.sample(MP.leader()),k=1-Math.exp(-dt*5);if(v){P.x+=(v[0]-P.x)*k;P.z+=(v[2]-P.z)*k;P.y=0}}items.step(dt);beans(dt);dropsStep(dt);music(dt)}
 if(mode=='cook'||mode=='over')cooking(dt);else if(!out)player(dt);if(mode=='play')chefAI(dt);else{const c=mode!='menu';knives.forEach((k,i)=>{k.snap=false;k.kqt.copy(QZ);k.kt.set(c?(i?-3:3):Math.sin(clock*.8+i*2)*.5+(i?-2:2),(c?4.6:3.5)+Math.sin(clock*2+i)*.3,c?-3.6:-1.2)});if(mode=='menu'&&P.ground&&clock%2.4<dt)P.sv+=4}
 fx(dt);pose(dt);drawTofu();
 // 필살기 동안 주방 불이 꺼지고 셰프의 눈만 번쩍인다
 dim+=((mode=='play'&&items.active('dark')?1:0)-dim)*Math.min(1,dt*5);{const e=mode=='menu'?0:cl((t-45)/40,0,1);sun.color.copy(DAY).lerp(EVE,e)}sun.intensity=SUN*(1-dim*.77);amb.intensity=AMB*(1-dim*.74);if(L)S.environmentIntensity=ENV*(1-dim*.7);pupils.forEach(p=>{p.material.emissive.set('#ffdc3a').multiplyScalar(dim*2)})}
let last=0;
// 일시정지 중에는 두 장만 그리고 쉰다
const due=createPace();function frame(n){if(dead)return;requestAnimationFrame(frame);if(!due(n))return;if(MP||mode!='pause')draws=2;else if(draws--<=0){draws=0;last=n;return}let dt=Math.min(.05,(n-last)/1000||0);QL?.frame(n-last);last=n;if(MP)multi(dt);else if(intro>0&&mode=='play'){intro-=dt;clock+=dt;pose(dt);drawTofu()}else if(mode!='pause'){if(slow>0){slow-=dt;if(!calm)dt*=.3}const k=Math.ceil(dt/.017)||1;for(let i=0;i<k;i++)step(dt/k);if(mode=='play')hud()}camera(dt);if(mode!='pause'||MP)fans.live(dt);film?film.render(S,cam):R.render(S,cam)}
reset();P.z=1;
window.tofuGame={S,MP,Q:QL,get stars(){return starG.visible},items,drops,marks,beanN,get ult(){return ult},get hunt(){return hunt},get out(){return out},P,K,C,bean:bean.position,step,play,learn,get tutI(){return tut?.i},pick,get state(){return{mode,t,score,level,lives,vol:vol(),nears,bean:bean.visible}},set time(v){t=v;level=D.from+Math.floor(v/12);items.set('bean',99)},set lives(v){lives=v;shown='';hud()},strike(q){K.q=q;next()},keys};
if(MP){dk=MP.mode;D=MODES[dk];reset();show('play');hud()}else pick(dk);if(data?.run&&MODES[data.run.dk]){const r=data.run;pick(r.dk);play();intro=0;t=r.t;score=r.score;lives=r.lives;level=D.from+Math.floor(t/12);regrow();hud();show('pause')}
camera(0,true);requestAnimationFrame(frame);
return{begin:how=>how=='learn'?learn():go(),hold(){if(mode!='play'&&!rest3?.on)return false;show('pause');return true},snapshot:()=>!MP&&(mode=='play'||mode=='pause')&&!tut?{run:{dk,t,score,lives}}:null,
 destroy(){bank();rest3?.stop();dead=true;MP?.close();root.classList.remove('multi','record');stopTut();off.abort();AC?.close().catch(()=>{});S.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.bumpMap?.dispose();o.material.dispose()}});film?.dispose();L?.dispose();R.dispose();R.forceContextLoss();delete window.tofuGame}};
}
