// 한입타운 화면. 3D 한입타운을 그리고, 심고 거두고 꾸민다. 규칙과 저장은 plan.js, 모양은 models.js에 있다.
// 같은 물건은 종류마다 한 번에 그린다(InstancedMesh). 그래서 물건이 늘어도 그리는 횟수는 거의 같다.
import {createPace} from '../pace.js';
import {myKart} from '../../games/kart/garage.js';
import {tr} from '../lang.js';
import * as T from '../../vendor/three.module.min.js';
import {createLook,createQuality} from '../look.js';
import {calm as still,skyHour} from '../prefs.js';
import {shapes,friend,woods,galleryOf} from './models.js';
import {createPlan,CROPS,THINGS,CATS,SIZE,WIDE,DEEP,LEFT,MAX,FIELDS,fieldsAt,span,lasts,josa,seoulHour} from './plan.js';
import {createCoast,noWood,woodTall} from './coast.js';
import {createDock} from './dock.js';
import {season} from '../season.js';
import {LOOK as SEAS,LEAF,FALL,tone} from './tint.js';
import {createShops} from './shops.js';
import {createVillage,HTML as VILLAGE,OPENS} from './village.js';
import {createTownView} from './townview.js';
import {townShapes} from './townshapes.js';
import {createSkin} from './skin.js';
import {createLife} from './life.js';
import {createFilm} from '../film.js';
import {BUILD} from './town.js';
import {skin as suit,artOf,CHARS} from '../skins.js';
import {homeShape} from './houselooks.js';
import {GOODS,createTrial} from '../candy.js';
import {vip as vipOf,vipShape,pose as vipPose} from './vips.js';
import {goodArt,showGood} from '../goods.js';
import {shaded} from '../touch.js';
import {NORTH,SAND,WATER,WAVE,TRIPS} from './sea.js';
const H=SIZE/2,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),PITCH=.68,FOV=30,TAN=Math.tan(FOV*Math.PI/360);
const PAL={tofu:tr('두부'),egg:tr('계란'),kimbap:tr('김밥'),pancake:tr('팬케이크'),tteok:tr('떡'),shrimp:tr('새우'),mandu:tr('만두'),fridge:tr('푸딩'),chef:tr('셰프 두부'),pang:tr('도시락'),tok:tr('주먹밥'),bento:tr('문어 소시지'),sushi:tr('연어 초밥'),fruit:tr('완두콩'),bung:tr('붕어빵')};
// 서울 시각에 따른 빛. [시각, 안개 색, 해 색, 해 세기, 하늘빛, 주변빛, 밤 정도, 해 위치]. 사이 시각은 앞뒤를 섞는다
// 해는 아침에 왼쪽, 한낮에 머리 위, 저녁에 오른쪽에 있다. 보는 사람 등 뒤로 지나가면 그림자가 물건 뒤에 숨는다
const DARK=['#1d3a52','#9db8ff',.95,.33,.15,1,[-15,20,8]],SKY=[[0,...DARK],[5,...DARK],[6.2,'#e8bfa8','#ffc2a0',1.9,.32,.26,.35,[-18,14,8]],[8,'#b0dcbc','#ffeccc',3.2,.28,.33,0,[-17,17,8]],[11,'#a8dab4','#fff0da',3.5,.28,.34,0,[-14,22,7]],[14.5,'#a8dab4','#fff0da',3.5,.28,.34,0,[14,22,-3]],[16,'#b4d9a8','#ffe9c4',3.4,.28,.33,0,[17,19,-3]],[18.3,'#f5c396','#ffb272',3.1,.34,.32,.2,[19,15,-3]],[19.3,'#5a5a86','#b79be0',1.3,.33,.19,.8,[16,17,2]],[20.3,...DARK],[24,...DARK]];
// 불이 켜지는 물건과 전구 높이
const BULB={lamp:0,post:-.58,float:-.8},pics={};
const STAGE=(o,plan)=>o.k=='house'&&o.s?'house_'+o.s:THINGS[o.k].build?o.k+plan.town.lv(o.k):o.k!='field'?o.k:['soil','sprout','young',o.c][o.st||0];
const nameOf=id=>PAL[id]||suit(id)?.name||'';
const ART=n=>`<img src="art/i_${n}.webp" alt="">`;
const HTML=`<canvas id="fview" aria-label="${tr('내 한입타운. 끌어서 둘러보고 두 손가락으로 확대하거나 돌려요')}"></canvas>
<div class="ftimes" aria-hidden="true"></div><div class="fkit" role="group" aria-label="${tr('고른 것')}" hidden><button type="button" class="fspin" aria-label="${tr('돌리기')}">${ART('turn')}<span>${tr('돌리기')}</span></button><button type="button" class="fkeep" aria-label="${tr('가방에 넣기')}">${ART('bag')}<span>${tr('가방에')}</span></button><button type="button" class="fsell">${ART('coin')}<span></span></button></div><header><div class="fsign"><h1></h1><button type="button" class="flv"><b></b><i></i></button><em class="ftitle" hidden></em></div><p class="fcoin" aria-label="${tr('동전')}"><i></i><b></b></p></header><p class="fhint" role="status"></p>
<nav aria-label="${tr('보기')}"><button class="fmenu" aria-expanded="false" aria-label="${tr('메뉴')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.500h16M4 12h16M4 17.500h16"/></svg></button><div class="fdrop" hidden><button class="fshops" aria-label="${tr('건물 보기')}">${ART('shop')}<span>${tr('건물')}</span></button><button class="fbag" aria-label="${tr('가방 열기')}">${ART('bag')}<span>${tr('가방')}</span></button><button class="fport" aria-label="${tr('항구 가기')}">${ART('sea')}<span>${tr('바다')}</span></button><button class="fwhole" aria-label="${tr('전체 보기')}">${ART('map')}<span>${tr('전체')}</span></button><button class="fturn" aria-label="${tr('한입타운 돌리기')}">${ART('turn')}<span>${tr('돌리기')}</span></button><button class="fnight" aria-label="${tr('밤 풍경 보기')}">${ART('moon')}<span>${tr('밤')}</span></button></div></nav>
<div class="fbar"><button class="fsafe" hidden>${tr('이 휴대폰에만 저장돼요. ')}<b>${tr('로그인하고 보관하기')}</b></button><button class="fpal" hidden></button><button class="go fback" hidden>${tr('돌아가기')}</button><button class="go fwave" hidden>${tr('물 주기')}</button><button class="go freap" hidden></button><button class="go fplant" hidden>${tr('심기')}</button><button class="go fedit">${tr('꾸미기')}</button></div>
<section class="fseeds" aria-label="${tr('씨앗 고르기')}" hidden><div class="frow"><strong role="status"></strong><button class="mini2 fall"></button><button class="mini2 fclose">${tr('닫기')}</button></div><div class="ftray"></div><button class="go fsow"></button></section>
<section class="fdeco" aria-label="${tr('꾸미기')}" hidden><div class="frow"><strong></strong><button class="mini2 fquit">${tr('닫기')}</button></div><div class="fcats" role="group" aria-label="${tr('종류')}"></div><div class="ftray"></div><button class="go fdone">${tr('다 꾸몄어요')}</button></section>
<section class="fput" aria-label="${tr('자리 정하기')}" hidden><div class="frow"><strong></strong><button class="mini2 fpno">${tr('취소')}</button></div><button class="go fpok"></button></section>
<section class="fsea" aria-label="${tr('항구')}" hidden><div class="frow"><strong></strong><button class="mini2 fsclose">${tr('닫기')}</button></div><div class="fcats fstabs" role="group" aria-label="${tr('항구에서 할 일')}"></div><div class="fsbody"></div></section>
<section class="fsea ftown" aria-label="${tr('건물')}" hidden><div class="frow"><strong></strong><button class="mini2 ftclose">${tr('닫기')}</button></div><div class="fcats fstabs" role="group" aria-label="${tr('건물 고르기')}"></div><div class="fsbody"></div></section>${VILLAGE}`;

// wave: 친구 밭에 물을 줄 때 할 일 {done: 오늘 이미 줬는지, go()}. 예전에는 손을 흔드는 단추였고, 서버에는 그때와 같이 날짜만 적힌다
// owned: 가진 캐릭터 스킨의 이름들. 가방에서 꺼내 한입타운에 내놓을 수 있다
// fancy: 별사탕 물건을 볼 수 있으면 그 지갑이 있는 저장소를, 아니면 null을 돌려준다. candy: 별사탕을 채우러 간다
// guest: 로그인하지 않은 사람이 '보관하기'를 눌렀을 때 할 일. visit: 친구 한입타운이면 돌아갈 때 할 일. 친구 한입타운은 보기만 하고 아무것도 저장하지 않는다
export function mount(el,{store,nick,pals:want=[],clock=Date.now,guest=null,visit=null,wave=null,owned=()=>[],fancy=()=>null,candy=()=>{}}){
  el.innerHTML=HTML;const $=q=>el.querySelector(q),off=new AbortController(),on=(t,e,f,o)=>t.addEventListener(e,f,{signal:off.signal,...o}),plan=createPlan(store,clock),calm=still.matches,C=$('#fview');
  // 이름판: 윗줄은 누구네인지 작게, 아랫줄은 한입타운을 크게
  const title=t=>{const b=tr('한입타운'),two=t.endsWith(b)&&t.length>b.length,e=document.createElement(two?'small':'b'),n=document.createElement('b');e.textContent=two?t.slice(0,-b.length):t;n.textContent=b;$('h1').replaceChildren(e,...two?[n]:[])};
  title(tr`${nick}네 한입타운`);let hush=0,live=null;const say=(t,ms=4500)=>{live=typeof t=='function'?t:null;if(live)t=live();$('.fhint').setAttribute('aria-live','polite');$('.fhint').textContent=t;$('.fhint').hidden=!t;clearTimeout(hush);if(t&&ms)hush=setTimeout(()=>{$('.fhint').hidden=true},ms)};
  let R;try{R=new T.WebGLRenderer({canvas:C,antialias:true,powerPreference:'high-performance'})}catch(e){console.warn(e);say(tr('이 기기에서는 3D 한입타운을 열 수 없어요'),0);return{destroy(){off.abort();clearTimeout(hush);el.replaceChildren()}}}
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  const S=new T.Scene(),cam=new T.PerspectiveCamera(FOV,1,1,400),sun=new T.DirectionalLight(),hemi=new T.HemisphereLight('#fff6e8','#cfe6b0',1);sun.position.set(-6,26,19);sun.castShadow=true;S.add(sun,sun.target,hemi);
  const L=createLook(R,S,sun,hemi,'farm');L.reach(2);S.fog=new T.Fog('#a8dab4',40,90);S.background=new T.Color('#a8dab4');
  const skin=createSkin(calm);skin.U.uCloud.value=calm?0:.2;
  // ---- 땅
  const flat=(w,m)=>{const o=new T.Mesh(new T.PlaneGeometry(w,w),m);o.rotation.x=-Math.PI/2;S.add(o);return o};
  const wide0=flat(320,skin.ground(new T.MeshStandardMaterial({roughness:1}),'wide'));wide0.position.y=-.06;wide0.receiveShadow=true;
  const rim=flat(1,skin.ground(new T.MeshStandardMaterial({roughness:.95}),'dirt'));rim.position.y=-.03;rim.receiveShadow=true;
  const lawn=flat(1,skin.ground(new T.MeshStandardMaterial({roughness:.95}),'lawn'));lawn.receiveShadow=true;let grid=null;
  // 한입타운 밖은 숲이다. 한입타운 가까이는 낮은 덤불, 멀수록 큰 나무를 심어서 어느 쪽에서 봐도 한입타운을 가리지 않는다
  const sea0=el.dataset.season=season(clock()),LK=SEAS[sea0],LF=LEAF[sea0];skin.U.uSnow.value=sea0=='winter'?1.045:0;skin.U.uSea.value.set(LK.ground[0]);skin.U.uSm.value.set(...LK.ground.slice(1));const wood=Object.fromEntries(Object.entries(woods()).map(([k,g])=>[k,tone(g,sea0,!!LF?.[k])])),woodMat=skin.grain(new T.MeshStandardMaterial({vertexColors:true,roughness:.8})),wildM=[],Z=new T.Object3D();let leafShade=true;
  function plantWoods(){let seed=77;const R=()=>(seed=seed*16807%2147483647)/2147483647,c=new Map(),CELL=24;for(const m of wildM.splice(0)){S.remove(m);m.dispose()}const half=plan.land/2+.35,
      put=(k,x,z,s)=>{const id=k+Math.floor(x/CELL)+','+Math.floor(z/CELL);if(!c.has(id))c.set(id,{k,l:[]});Z.position.set(x,-.05,z);Z.rotation.set(0,R()*6.28,0);Z.scale.set(s*(.9+R()*.25),s*(.9+R()*.3),s*(.9+R()*.25));Z.updateMatrix();c.get(id).l.push(Z.matrix.clone())};
    // ed: 한입타운 끝에서 떨어진 거리. [안쪽 끝, 바깥 끝, 간격, 덩어리인지]
    const w2=plan.land/2+.35,h2=plan.deep/2+.35,o1=Math.max(6,17-w2),ed=(x,z)=>Math.max(Math.abs(x)-w2,Math.abs(z-plan.cz)-h2);for(const[a,b,g,far]of[[-99,o1,1.25],[o1,o1+17,2.3],[o1+17,o1+79,5.2,true]]){const E=w2+b+Math.abs(plan.cz);for(let z=-E+g/2;z<E;z+=g)for(let x=-E+g/2;x<E;x+=g){const r1=R(),r2=R(),r3=R(),X=x+(r1-.5)*g*.7,Y=z+(r2-.5)*g*.7,q=ed(x,z);if(q<a||q>=b)continue;const e=ed(X,Y);if(e<.45||noWood(X,Y,far))continue;
      if(far){put('grove',X,Y,6.4+r3*2);continue}const tall=Math.min(a>0?3.5:2.7,.3+e*.62,woodTall(X,Y));if(tall<1.05)put(r3<.3?'bloom':'bush',X,Y,Math.max(.75,tall));else put(r3<.45?'pine':'leafy',X,Y,tall*(.8+r3*.45))}}
    // 구역으로 나눠 두면 화면과 그림자 범위에 없는 숲은 그리지 않는다
    for(const{k,l}of c.values()){const m=new T.InstancedMesh(wood[k],woodMat,l.length);l.forEach((x,i)=>{m.setMatrixAt(i,x);if(LF?.[k]){const f=Math.abs(Math.sin((x.elements[12]*12.9+x.elements[14]*78.2))*43758.5)%1;m.setColorAt(i,new T.Color(LF[k][Math.floor(f*LF[k].length)]))}});m.computeBoundingSphere();m.castShadow=leafShade&&k!='grove';m.receiveShadow=k!='grove';S.add(m);wildM.push(m)}}
  // 가진 땅의 크기에 맞춰 잔디, 테두리, 숲을 다시 놓는다
  function lay(){const n=plan.land,D=plan.deep,cz=plan.cz;lawn.position.z=rim.position.z=cz;lawn.scale.set(n,D,1);rim.scale.set(n+.7,D+.7,1);const on=grid?.visible;if(grid){S.remove(grid);grid.geometry.dispose()}const l=[];for(let i=0;i<=n;i++)l.push(i-n/2,0,-D/2,i-n/2,0,D/2);for(let i=0;i<=D;i++)l.push(-n/2,0,i-D/2,n/2,0,i-D/2);grid=new T.LineSegments(new T.BufferGeometry(),lineM);grid.geometry.setAttribute('position',new T.Float32BufferAttribute(l,3));grid.position.set(0,.02,cz);grid.visible=!!on;S.add(grid);plantWoods();coast?.lay()}
  let coast=null;const lineM=new T.LineBasicMaterial({color:'#fffef8',transparent:true,opacity:.55});lay();
  const mark=flat(1,new T.MeshBasicMaterial({color:'#ffc93d',transparent:true,opacity:.6,depthWrite:false,depthTest:false}));mark.renderOrder=3;mark.visible=false;
  // 심을 수 있는 밭(하얀색)과 고른 밭(노란색) 표시
  const spots=new T.InstancedMesh(new T.PlaneGeometry(1.9,1.9).rotateX(-Math.PI/2),new T.MeshBasicMaterial({transparent:true,opacity:.5,depthWrite:false,depthTest:false}),FIELDS);spots.count=0;spots.renderOrder=3;spots.frustumCulled=false;S.add(spots);const YES=new T.Color('#ffc21a'),MAY=new T.Color('#fffef8');
  // 고른 캐릭터의 발밑 동그라미와 갈 곳 표시
  const ringOf=(a,b)=>{const m=new T.Mesh(new T.RingGeometry(a,b,32).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ffc93d',transparent:true,opacity:.95,depthWrite:false}));m.renderOrder=2;m.visible=false;S.add(m);return m},ring=ringOf(.42,.56),flag=ringOf(.24,.36);
  // ---- 물건
  const X=townShapes(),G={...shapes(),...X.solid,...X.lit},M={},lits=['lit',...Object.keys(X.lit)],mat=skin.grain(new T.MeshStandardMaterial({vertexColors:true,roughness:.62})),bulb=new T.MeshBasicMaterial({color:'#fff3c4'}),litMat=new T.MeshBasicMaterial({color:'#ffd98a',transparent:true}),coinMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.35,emissive:'#7a4a00',emissiveIntensity:.5}),Q=new T.Object3D(),GOLDEN=Object.keys(THINGS).filter(k=>THINGS[k].gift),goldMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.26,metalness:0,emissive:'#6b4300',emissiveIntensity:.32});
  // 계절 빛깔. 창에 나오는 그림은 물들이지 않은 모양(RAW)으로 찍는다
  const RAW={...G};for(const k in G)if(!['soil','sprout','young','bean','wheat','carrot','tomato','strawberry','corn','pumpkin','coin','bulb','hen','cow',...GOLDEN,...lits].includes(k))G[k]=tone(G[k],sea0,false,k=='path'?.5:k=='tuft'||k=='daisy'?.35:1);
  // 날리는 꽃잎, 낙엽, 눈. 여름에는 반짝이는 꽃가루
  const fl=new T.InstancedMesh(sea0=='winter'?new T.SphereGeometry(.032,8,6):new T.CircleGeometry(.09,5),new T.MeshBasicMaterial({color:'#fff',side:T.DoubleSide}),sea0=='winter'?420:sea0=='summer'?60:190);fl.frustumCulled=false;S.add(fl);{const c=new T.Color();for(let i=0;i<fl.count;i++)fl.setColorAt(i,c.set(FALL[sea0][i%FALL[sea0].length]))}
  fl.visible=!calm;const fo=new T.Object3D(),drift=t=>{if(calm)return;const w=16,o=fo;for(let i=0;i<fl.count;i++){const r=n=>Math.abs(Math.sin(i*n)*43758.5)%1,v=.5+r(7.7)*.5,y=9-((t*v+r(3.3)*9)%9);o.position.set(V.x+(r(12.9)-.5)*w+Math.sin(t*.7+i)*.7,y,V.z+(r(78.2)-.5)*w+Math.cos(t*.5+i)*.5);o.rotation.set(t*v+i,i,t+i);o.scale.setScalar(.6+r(5.1)*.8);o.updateMatrix();fl.setMatrixAt(i,o.matrix)}fl.instanceMatrix.needsUpdate=true};
  for(const k in G){const m=M[k]=new T.InstancedMesh(G[k],k=='bulb'?bulb:lits.includes(k)?litMat:k=='coin'?coinMat:GOLDEN.includes(k)?goldMat:mat,GOLDEN.includes(k)?1:MAX);m.count=0;m.list=[];m.castShadow=!['bulb',...lits,'path','coin','tuft','daisy'].includes(k);m.receiveShadow=!['bulb',...lits,'coin'].includes(k);S.add(m)}
  // 창에 그림으로만 쓰는 것과, 새로 지을 때 미리 보여 줄 모양
  Object.assign(G,X.icon,{ranch:G.ranch1,mill:G.mill1,diner:G.diner1});
  const glow=new T.InstancedMesh(new T.PlaneGeometry(4.4,4.4).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:L.paint(64,64,(u,v)=>{const d=1-cl(Math.hypot(u-.5,v-.5)*2,0,1);return[255,205,110,255*d*d]}),transparent:true,depthWrite:false,blending:T.AdditiveBlending}),MAX);glow.count=0;glow.renderOrder=2;S.add(glow);
  coast=createCoast({S,L,mat,skin,coin:[G.coin,coinMat],calm,plan,palm:G.palm});for(const k in coast.shapes)G[k]??=coast.shapes[k];
  const life=createLife({S,L,plan,calm,spot:(o)=>mid(o.k,o.x,o.y)});let film=null;
  let doll=null;const pals=[];const pop=new Map(),SOLID=Object.keys(M).filter(k=>!['bulb',...lits,'hen','cow','blades','coin','tuft','daisy'].includes(k));let drag=null,sel=0,editing=false,hand='',night=0,dirty=true,spin=0;
  // trial: 새로 놓기 전에 미리 보는 물건(id -1). 놓기를 눌러야 사서 놓는다. quick: 꾸미기 밖에서 꾹 눌러 든 물건의 번호
  let trial=null,quick=0,last1=null;const ghost=new T.Group(),see=m=>{const c=m.clone();c.transparent=true;c.opacity=.72;return c},gMat=see(mat),gBulb=see(bulb),tops={};S.add(ghost);
  let gVip=null;
  function shade(){gVip??=see(vipMat);ghost.clear();if(!trial)return;const k=trial.k,vv=THINGS[k].vip&&vipOf(k.slice(5)),part=(g,m,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(0,y,z);o.renderOrder=4;ghost.add(o);return o};if(vv){const s=vipShape(k.slice(5));tops[k]=s.top;part(s.solid,gVip);if(s.move)vipPose(vv,.6,0,part(s.move,gVip));if(s.cab)for(let j=0;j<vv.cars;j++){const q=vv.car(.6,j),m=part(s.cab,gVip);m.position.set(vv.at[0]+q.x,vv.at[1]+q.y,vv.at[2])}return}part(G[k=='field'?'soil':k],gMat);if(k in BULB)part(G.bulb,gBulb,BULB[k]);if(k=='windmill')part(G.blades,gMat,1.7,.64)}
  // 우리 집의 겉모습은 쓸 때 한 번만 만든다. 지붕 안쪽도 보여서 양면으로 칠한다
  const homeMat=skin.grain(new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide}));
  function home(){const s=plan.look,k='house_'+s;if(!s||M[k])return;const g=homeShape(s);for(const[n,q,m]of[[k,tone(g.solid,sea0),homeMat],['lit_'+k,g.lit,litMat]]){const o=M[n]=new T.InstancedMesh(q,m,1);G[n]=q;o.count=0;o.list=[];o.castShadow=o.receiveShadow=n==k;S.add(o)}SOLID.push(k)}
  // 별사탕 꾸미기도 놓였을 때만 만든다. k: 가만히 있는 부분, lit_k: 밤의 불, mv_k, ml_k: 움직이는 부분과 그 불, cab_k: 관람차 객차. 통째로 흔들리는 배(all)는 k와 lit_k를 움직인다
  const vipMat=skin.grain(new T.MeshStandardMaterial({vertexColors:true,roughness:.42,side:T.DoubleSide})),LIVE=/^(mv|ml|cab)_/;
  // 그늘에서도 색이 칙칙해지지 않게 제 색으로 조금 밝힌다
  {const f=vipMat.onBeforeCompile,key=vipMat.customProgramCacheKey?.()||'';vipMat.onBeforeCompile=(s,r)=>{f?.call(vipMat,s,r);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.2;')};vipMat.customProgramCacheKey=()=>key+'vip'}
  function fancies(){for(const o of plan.items)if(THINGS[o.k].vip&&!M[o.k]){const k=o.k,s=vipShape(k.slice(5)),v=vipOf(k.slice(5)),n=THINGS[k].most;tops[k]=s.top;for(const[id,g,m,c]of[[k,s.solid,vipMat,n],['lit_'+k,s.lit,litMat,n],['mv_'+k,s.move,vipMat,n],['ml_'+k,s.mlit,litMat,n],['cab_'+k,s.cab,vipMat,n*(v.cars||0)]]){if(!g)continue;const q=M[id]=new T.InstancedMesh(g.clone(),m,c);G[id]=g;q.count=0;q.list=[];if(m==litMat){lits.push(id);q.visible=night>.05}else{q.castShadow=q.receiveShadow=THINGS[k].c!='path';if(THINGS[k].c=='path')q.receiveShadow=true;SOLID.push(id)}if(id[0]=='c')for(let i=0;i<c;i++)q.setColorAt(i,col0.set(v.tint[i%v.cars]));S.add(q)}}}
  const col0=new T.Color(),B0=new T.Matrix4();
  // 움직이는 별사탕 꾸미기: 놓인 자리에 지금의 흔들림을 곱한다. 움직임 줄이기를 켜면 멈춰 있다
  function sway(now){const t=calm?.6:now/1000,c={};for(const o of plan.items){const v=THINGS[o.k].vip&&vipOf(o.k.slice(5));if(!v?.go||!M[o.k])continue;const[x,z,y]=spot(o),p=pop.get(o.id),a=p?Math.min(1,(now-p)/380):1,s=1+Math.sin(a*9.4)*.22*(1-a);Q.position.set(x,y,z);Q.rotation.set(0,o.r*Math.PI/2,0);Q.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));Q.updateMatrix();B0.copy(Q.matrix);
      const put=id=>{const m=M[id];if(!m)return;const i=c[id]=(c[id]||0)+1;m.list[i-1]=o.id;m.setMatrixAt(i-1,Q.matrix)};vipPose(v,t,o.id%7,Q);Q.matrix.premultiply(B0);for(const id of v.all?[o.k,'lit_'+o.k]:['mv_'+o.k,'ml_'+o.k])put(id);
      for(let j=0;j<(v.cars||0);j++){const q=v.car(t,j);Q.position.set(v.at[0]+q.x,v.at[1]+q.y,v.at[2]);Q.rotation.set(0,0,0);Q.scale.setScalar(1);Q.updateMatrix();Q.matrix.premultiply(B0);put('cab_'+o.k)}}
    for(const id in M)if(LIVE.test(id)||c[id]){const m=M[id];m.count=c[id]||0;if(m.count){m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere()}}}
  // 전시관에는 지금까지 찾은 황금만 올라가 있다. 새로 찾으면 다시 만든다. 처음 모양은 다 채운 것이라 창의 그림으로 쓴다
  let shownGold=null;function museum(){const l=plan.golds,s=l.join();if(s==shownGold||!plan.items.some(o=>o.k=='gallery'))return;shownGold=s;const g=galleryOf(l);if(M.gallery.geometry!=RAW.gallery)M.gallery.geometry.dispose();M.gallery.geometry=g}
  const mid=(k,x,y)=>[x+THINGS[k].n/2-H,y+THINGS[k].n/2-H],spot=o=>drag&&drag.id==o.id?[...mid(o.k,drag.x,drag.y),.3]:[...mid(o.k,o.x,o.y),0];
  function place(now){home();museum();fancies();let again=false;const c={};let gl=0;for(const k in M)c[k]=0;
    for(const o of plan.items){const[x,z,y]=spot(o),t0=pop.get(o.id);let s=1;if(t0){const t=(now-t0)/380;if(t>=1)pop.delete(o.id);else{s=1+Math.sin(t*9.4)*.22*(1-t);again=true}}
      Q.position.set(x,y,z);Q.rotation.set(0,o.r*Math.PI/2,0);Q.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));Q.updateMatrix();const k=STAGE(o,plan),m=M[k];m.list[c[k]]=o.id;m.setMatrixAt(c[k]++,Q.matrix);const lamp=k=='house'?'lit':o.s?'lit_'+k:THINGS[o.k].build||M['lit_'+o.k]?'lit_'+o.k:'';if(lamp)M[lamp].setMatrixAt(c[lamp]++,Q.matrix);
      if(o.k in BULB){Q.position.y=y+BULB[o.k];Q.updateMatrix();M.bulb.setMatrixAt(c.bulb,Q.matrix);Q.position.y=.06;Q.scale.setScalar(1);Q.updateMatrix();c.bulb++;glow.setMatrixAt(gl++,Q.matrix)}
      // 별사탕 꾸미기 둘레의 은은한 빛
      else if(THINGS[o.k].vip&&!['path','fence'].includes(THINGS[o.k].c)&&gl<MAX){Q.position.y=.06;Q.scale.setScalar(THINGS[o.k].n>1?1.1:.7);Q.updateMatrix();glow.setMatrixAt(gl++,Q.matrix)}}
    // 빈 잔디에는 풀과 들꽃이 듬성듬성 난다
    Q.rotation.set(0,0,0);for(let y=plan.ly;y<plan.ly+plan.deep;y++)for(let x=plan.lo;x<plan.lo+plan.land;x++){const h=Math.sin(x*12.9898+y*78.233)*43758.5453,f=h-Math.floor(h);if(f>.42||!plan.free('path',x,y))continue;const k=f<.07?'daisy':'tuft';Q.position.set(x+.5-H+(f*9%1-.5)*.6,0,y+.5-H+(f*23%1-.5)*.6);Q.rotation.y=f*40;Q.scale.setScalar(.8+f);Q.updateMatrix();M[k].setMatrixAt(c[k]++,Q.matrix)}
    for(const k in M){if(['blades','coin','hen','cow'].includes(k)||LIVE.test(k))continue;M[k].count=c[k];M[k].instanceMatrix.needsUpdate=true;if(c[k])M[k].computeBoundingSphere()}
    glow.count=gl;glow.instanceMatrix.needsUpdate=true;if(gl)glow.computeBoundingSphere();dirty=again}
  // 늘 움직이는 것: 풍차 날개, 거둘 밭 위의 동전
  const moving=(k,l,f)=>{const m=M[k];l.forEach((o,i)=>{Q.scale.setScalar(1);const q=f(o,...spot(o))||Q;q.updateMatrix();m.setMatrixAt(i,q.matrix)});Q.rotation.order='XYZ';m.count=l.length;m.instanceMatrix.needsUpdate=true;if(l.length)m.computeBoundingSphere()};
  const town=createTownView({S,L,plan,calm,mat,spot,moving});
  function spinAll(now){moving('blades',plan.items.filter(o=>o.k=='windmill'),(o,x,z,y)=>{const a=o.r*Math.PI/2;Q.position.set(x+Math.sin(a)*.64,1.7+y,z+Math.cos(a)*.64);Q.rotation.set(0,a,spin,'YXZ')});
    moving('coin',editing?[]:plan.items.filter(o=>o.st==3||work[o.k]>0),(o,x,z)=>{Q.position.set(x,(o.st==3?1.5:3.1)+(calm?0:Math.sin(now/300+o.id)*.12),z);Q.rotation.set(0,V.a+(calm?0:Math.sin(now/500)*.6),0)})}

  // ---- 화면 글자와 버튼
  // work: 건물마다 받거나 대접할 것이 몇 개인지
  const work={};let ripe=-1;function grow(){let n=0,ch=false,w=0;for(const k in BUILD){work[k]=plan.town.lv(k)?plan.town.state(k).go:0;w+=work[k]}$('.fshops').classList.toggle('dot',!visit&&w>0);for(const o of plan.items)if(o.k=='field'){const s=plan.stage(o);if(s!=o.st){Object.defineProperty(o,'st',{value:s,writable:true,configurable:true,enumerable:false});ch=true}if(s==3)n++}if(ch)dirty=true;coast.sync();times();dock.tick();shops.tick();{const b=$('.fmenu');b.classList.toggle('dot',!visit&&(w>0||plan.sea.on&&plan.sea.boats.some(b=>b.st=='back')))}const nw=scan();$('.fbag').classList.toggle('dot',nw>0);if(nw)$('.fmenu').classList.add('dot');$('.fport').classList.toggle('dot',!visit&&plan.sea.on&&plan.sea.boats.some(b=>b.st=='back'));if(n!=ripe){ripe=n;$('.freap').hidden=n<2||!!visit;$('.freap').textContent=tr`모두 거두기 ${n}`}$('.fplant').hidden=!!visit||n>1||!bare().length}
  const coins=()=>{$('.fcoin b').textContent=plan.coins.toLocaleString();for(const b of[...trays,...deck])b.draw();const v=plan.level,f=$('.flv');f.firstChild.textContent=v.l;f.style.setProperty('--p',(v.need?v.x/v.need*100:100)+'%');f.setAttribute('aria-label',tr`마을 레벨 ${v.l}. 마을 수첩 열기`);f.classList.toggle('dot',!visit&&plan.prizes.some(p=>p.ok&&!p.got));const e=$('.ftitle');e.textContent=plan.title;e.hidden=!plan.title},hop=id=>{pop.set(id,performance.now());dirty=true},trays=[];let deck=[];
  const changed=()=>{grow();dirty=true;coins();settle();village?.draw();const l=plan.ups.splice(0);if(l.length)later(()=>raised(l),1700)};
  // 레벨이 올랐다. 새로 열린 것이 있으면 함께 알려준다
  const wait4=new Set(),later=(f,ms)=>{const t=setTimeout(()=>{wait4.delete(t);f()},ms);wait4.add(t)};
  function raised(l){const top=l.at(-1),news=OPENS.filter(([n])=>l.includes(n)).map(x=>x[2]),b=$('.flv');b.classList.remove('up');void b.offsetWidth;b.classList.add('up');if(!calm)for(const o of plan.items)if(o.k=='house')hop(o.id);say(tr`마을 레벨 ${top}! 동전 +${l.reduce((s,n)=>s+n*50,0)}${news.length?tr`. ${news.join(', ')}도 열렸어요`:''}`,7000)}
  function choose(id){sel=id||0;const o=plan.get(sel);$('.fdeco strong').textContent=o?THINGS[o.k].name:tr('무엇을 놓을까요?');if(o)doll=null;if(doll)$('.fdeco strong').textContent=nameOf(doll.id);kit()}
  // 고른 것 위에 뜨는 작은 단추들: 돌리기, 가방에, 팔기. 새로 놓는 것, 꾹 눌러 든 것, 꾸미기에서 고른 것, 캐릭터가 함께 쓴다
  function kit(){const o=trial||plan.get(quick)||editing&&plan.get(sel),t=o&&THINGS[o.k],b=$('.fkit');b.hidden=!o&&!doll;$('.fspin').hidden=!o;$('.fkeep').hidden=o?!!trial||!t.cost:!doll;$('.fsell').hidden=!o||!t.cost||!!t.gift||!!t.vip||!!trial&&!plan.bag[o.k];if(o&&t.cost){const n='+'+plan.worth(o.k).toLocaleString();$('.fsell span').textContent=n;$('.fsell').setAttribute('aria-label',tr`팔기 ${n}`);$('.fkeep span').textContent=t.vip?tr('치우기'):tr('가방에')}}
  // 고른 것의 머리 위를 따라다닌다. 화면과 아래 창을 벗어나지 않는다
  const kp=new T.Vector3();function follow2(){const b=$('.fkit');if(b.hidden)return;const o=trial||plan.get(quick)||plan.get(sel),off=carrying();b.classList.toggle('away',off);if(off)return;if(o){const k=STAGE(o,plan),g=M[k]?.geometry||G[k];if(tops[k]==null){g?.computeBoundingBox();tops[k]=g?Math.max(.4,g.boundingBox.max.y):1.5}const[x,z]=mid(o.k,o.x,o.y);kp.set(x,tops[k]+.15,z)}else{kp.copy(doll.m.position);kp.y+=1.05}kp.project(cam);const w=b.offsetWidth,h=b.offsetHeight,p=[$('.fdeco'),$('.fput')].find(e=>!e.hidden),low=p?p.offsetTop:H0-90;let x=cl((kp.x+1)/2*W0-w/2,8,W0-w-8);const y=cl((1-kp.y)/2*H0-h-6,H0>480?72:8,low-h-6),n=$('.fhint');/* 안내 글을 가리지 않는다 */if(!n.hidden){const r=n.getBoundingClientRect(),q=C.getBoundingClientRect(),R1=r.right-q.left+6;if(x<R1&&y<r.bottom-q.top+4&&y+h>r.top-q.top-4&&R1+w<W0-8)x=R1}b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`}
  // 심기: 작물을 하나 고르고 밭을 여러 개 고른 다음 심기 단추를 누르면 한 번에 심는다. 고른 것은 창을 닫으면 잊는다
  const picked=new Set(),bare=()=>plan.items.filter(o=>o.k=='field'&&!o.c),sowing=()=>!$('.fseeds').hidden;
  function seeds(open,id=0){if(open){shutAll();if(who)lead(null)}$('.fseeds').hidden=!open;$('.fbar').hidden=open;sel=0;hand='';picked.clear();if(id)picked.add(id);chosen();if(open){frameFields(plan.get(id));say(tr('작물을 고르고, 심을 밭을 모두 눌러 주세요'),3500)}}
  // 고른 것이 바뀌면 단추, 밭 표시, 체크를 고친다
  function chosen(){for(const id of picked)if(plan.get(id)?.c!==undefined||!plan.get(id))picked.delete(id);const l=sowing()?bare():[];l.forEach((o,i)=>{const[x,z]=mid(o.k,o.x,o.y);Q.position.set(x,.03,z);Q.rotation.set(0,0,0);Q.scale.setScalar(1);Q.updateMatrix();spots.setMatrixAt(i,Q.matrix);spots.setColorAt(i,picked.has(o.id)?YES:MAY)});
    spots.count=l.length;spots.instanceMatrix.needsUpdate=true;if(spots.instanceColor)spots.instanceColor.needsUpdate=true;$('.fseeds strong').textContent=picked.size?tr`밭 ${picked.size}곳 고름`:tr('밭을 눌러 고르기');$('.fall').hidden=l.length<2;$('.fall').textContent=picked.size==l.length?tr('모두 빼기'):tr('모두 고르기');for(const b of trays)b.draw();times()}
  // 모두 고르기. 작물을 먼저 골랐으면 가진 동전으로 심을 수 있는 만큼만 고른다
  function all(){const l=bare(),cost=CROPS[hand]?.cost,n=cost?Math.floor(plan.coins/cost):l.length,few=n>0&&n<l.length;if(picked.size==l.length||few&&picked.size>=n)picked.clear();else for(const o of l){if(few&&picked.size>=n)break;picked.add(o.id)}
    chosen();if(few&&picked.size)say(tr`가진 동전으로 심을 수 있는 ${picked.size}곳을 골랐어요`)}
  // 빈 밭이 모두 씨앗 창 위로 보이게 화면을 옮긴다. 너무 흩어져 있으면 누른 밭만 보이게 한다
  function frameFields(o){const l=bare().map(o=>mid(o.k,o.x,o.y)),box=$('.fseeds').getBoundingClientRect().top-C.getBoundingClientRect().top,keep={...V},had={...W},v=new T.Vector3(),seen=(l,w)=>{Object.assign(V,w);camera(0);return l.every(([x,z])=>{v.set(x,0,z).project(cam);const X=(v.x+1)/2*W0,Y=(1-v.y)/2*H0;return X>30&&X<W0-30&&Y>Math.min(150,H0*.22)&&Y<box-45})};
    const aimAt=(l,d)=>{const a=i=>(Math.min(...l.map(p=>p[i]))+Math.max(...l.map(p=>p[i])))/2;return{x:a(0)+Math.sin(W.a)*d*.13,z:a(1)+Math.cos(W.a)*d*.13,d,a:W.a}};let to=null;
    if(!seen(l,had)){const d0=near().d;for(let d=Math.max(had.d,d0*.8);d<=d0*1.5&&!to;d*=1.08){const w=aimAt(l,d);if(seen(l,w))to=w}if(!to&&o){const m=[mid(o.k,o.x,o.y)];if(!seen(m,had))to=aimAt(m,Math.min(had.d,d0*1.2))}}
    Object.assign(V,keep);camera(0);if(to){wide=false;port=false;Object.assign(W,to);bound()}}
  function sow(){const c=hand;let n=0,why='';for(const id of[...picked]){why=plan.plant(id,c);if(why)break;n++;hop(id)}seeds(false);changed();if(!n)return say(why);dispatchEvent(new CustomEvent('planted',{detail:CROPS[c].min}));say(tr`${josa(CROPS[c].name,tr('을'),tr('를'))} ${n>1?tr`${n}곳에 `:''}심었어요. ${span(CROPS[c].min*60e3)} 뒤에 다 자라요`)}
  function deco(v){if(v)plan.begin();else plan.commit();doll=null;trial=null;shade();quick=0;panel();editing=v;el.classList.toggle('deco',v);$('.fdeco').hidden=!v;seeds(false);$('.fbar').hidden=v;grid.visible=v;coast.grid.visible=v&&plan.sea.on;shutAll();title(v?tr('한입타운 꾸미기'):tr`${nick}네 한입타운`);if(v){lead(null);shelf(cat);homing()}choose(0);say(v?tr('옮길 물건을 누른 다음, 옮길 칸을 누르세요'):tr('멋진 한입타운이 됐어요! 물건을 꾹 누르면 언제든 옮길 수 있어요'));wide=false;Object.assign(W,near())}
  // 자리 정하기 창: 새로 놓기 전 미리 보기(trial)와 꾹 눌러 든 물건(quick)이 함께 쓴다
  // 꾸미기 닫기: 바꾼 것이 있으면 한 번 묻고, 꾸미기 전 모습으로 되돌린다
  const leave=()=>{const land=plan.land,moved=plan.touched;if(moved){plan.undo();if(land!=plan.land)lay();regroup();stop()}deco(false);changed();say(moved?tr('꾸미기 전 모습으로 되돌렸어요'):tr('바꾼 것 없이 닫았어요'))};
  function quit(){if(!plan.touched)return leave();const a=document.createElement('div'),off=()=>{a.remove();$('.fquit').focus({preventScroll:true})};a.className='fask';a.setAttribute('role','alertdialog');a.setAttribute('aria-modal','true');a.setAttribute('aria-labelledby','fask1');a.setAttribute('aria-describedby','fask2');
    a.innerHTML=`<div><h2 id="fask1">${tr('변경사항이 저장되지 않습니다.')}</h2><p id="fask2">${tr('꾸미기를 시작하기 전 모습과 동전으로 되돌아가요.')}</p><button type="button" class="fno">${tr('취소')}</button><button type="button" class="fyes">${tr('확인')}</button></div>`;
    const no=a.querySelector('.fno'),yes=a.querySelector('.fyes');no.onclick=off;yes.onclick=()=>{a.remove();leave()};a.onclick=e=>e.target==a&&off();a.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')off();if(e.key=='Tab'){e.preventDefault();(document.activeElement==no?yes:no).focus()}};el.append(a);no.focus({preventScroll:true})}
  function panel(){const o=trial||plan.get(quick),box=$('.fput');box.hidden=!o;$('.fdeco').hidden=!editing||!!trial;if(!editing){$('.fbar').hidden=!!o;grid.visible=!!o}coast.grid.visible=grid.visible&&plan.sea.on;kit();if(!o)return;
    const n=plan.bag[o.k],price=trial?THINGS[o.k].build?plan.town.lv(o.k)?'':tr` · 동전 ${THINGS[o.k].build.toLocaleString()}`:THINGS[o.k].vip?'':n?tr` · 가방에 ${n}개`:tr` · 동전 ${THINGS[o.k].cost.toLocaleString()}`:'',why=trial&&plan.can(o.k),ok=!trial||!why&&plan.free(o.k,o.x,o.y);$('.fput strong').textContent=THINGS[o.k].name+price;$('.fpno').hidden=!trial;
    const b=$('.fpok');b.disabled=!ok;b.textContent=!trial?tr('다 됐어요'):ok?tr('여기에 놓기'):why||tr('여기에는 놓을 수 없어요')}
  const nearest=(k,cx,cy)=>{let b=null;const n=THINGS[k].n;for(let y=-NORTH;y<DEEP;y++)for(let x=-LEFT;x<WIDE-LEFT;x++)if(plan.free(k,x,y)){const d=Math.hypot(x+n/2-cx,y+n/2-cy);if(!b||d<b[0])b=[d,x,y]}return b};
  // 물건을 고르면 화면 가운데에서 가까운 빈 자리에 반투명하게 보여준다. 아직 사지 않는다
  function add(k){if(THINGS[k].gift&&!plan.bag[k]&&plan.prizes.find(p=>p.k==k&&p.ok&&!p.got)&&!plan.claim(k))changed();const why=plan.can(k),b=why?null:THINGS[k].wet&&W.z>-9?nearest(k,5,-7):nearest(k,W.x+H,W.z+H);if(why||!b)return say(why||tr('빈 땅이 없어요. 땅을 넓히거나 다른 것을 치워 주세요'));
    trial={id:-1,k,x:b[1],y:b[2],r:last1?.k==k?last1.r:0};if(b[2]<0&&W.z>-9){wide=false;Object.assign(W,near(),{x:b[1]+.5-H,z:b[2]+3-H})}else if(THINGS[k].build){wide=port=false;Object.assign(W,near(),{x:b[1]+1.5-H,z:b[2]+2.5-H})}choose(0);shade();panel();say(tr('끌거나 땅을 눌러 자리를 정하고, 마음에 들면 놓기를 누르세요'),7000)}
  function stop(){trial=null;shade();panel()}
  function put(){const t=trial,why=plan.add(t.k,t.x,t.y,t.r);if(why){say(why);return panel()}const o=plan.items.at(-1),from=last1?.k==t.k&&Math.hypot(last1.x-t.x,last1.y-t.y)==1?last1:{x:t.x-1,y:t.y};hop(o.id);last1={k:t.k,x:t.x,y:t.y,r:t.r};changed();if(THINGS[t.k].build){stop();if(!editing){sel=0;shops.show(t.k)}say(plan.town.lv(t.k)>1?'':tr`${josa(THINGS[t.k].name,tr('을'),tr('를'))} 지었어요! 눌러서 언제든 들어갈 수 있어요`,7000);return}
    // 울타리와 길은 여러 개를 이어 놓으니 다음 자리를 바로 보여준다. 이것도 놓기를 눌러야 놓인다
    const dx=t.x-from.x,dy=t.y-from.y,b=['fence','path'].includes(THINGS[t.k].c)&&!plan.can(t.k)&&(plan.free(t.k,t.x+dx,t.y+dy)?[0,t.x+dx,t.y+dy]:nearest(t.k,t.x+.5,t.y+.5));
    if(b){W.x+=b[1]-t.x;W.z+=b[2]-t.y;bound();trial={...t,x:b[1],y:b[2]};panel();say(tr('놓았어요. 이어서 놓거나 그만하려면 취소를 누르세요'));return}
    stop();choose(o.id);if(cat=='bag')shelf(cat);say(tr`${josa(THINGS[t.k].name,tr('을'),tr('를'))} 놓았어요`)}
  // 손가락이 가리키는 곳이 물건의 가운데가 되게 옮긴다. 땅 밖으로는 나가지 않는다
  const fit=(k,x,y)=>{const t=THINGS[k];x=Math.round(x);y=Math.round(y);if(plan.sea.on&&t.cost&&(t.wet||y+t.n<=0)&&k!='field')return[cl(x,plan.shore[0],plan.shore[1]-t.n),t.wet?cl(y,WATER[0],WATER[1]+1-t.n):cl(y,SAND[0],SAND[1]+1-t.n)];return[cl(x,plan.lo,plan.lo+plan.land-t.n),cl(y,plan.ly,plan.ly+plan.deep-t.n)]};
  // 꾹 누르면 물건을 든다. 끌어서 놓으면 끝나고, 끌지 않고 손을 떼면 돌리기와 가방에 넣기가 나온다
  function grab(){const o=g&&!g.two&&!g.moved&&plan.get(g.h.id);if(!o)return;if(editing){choose(o.id);drag={id:o.id,x:o.x,y:o.y,ok:true};dirty=true;try{navigator.vibrate?.(20)}catch{}return say(tr('끌어서 옮기세요. 화면 가장자리로 끌면 옆으로 넘어가요'))}shutAll();seeds(false);if(who)lead(null);quick=o.id;$('.fput').hidden=true;$('.fbar').hidden=true;grid.visible=true;coast.grid.visible=plan.sea.on;drag={id:o.id,x:o.x,y:o.y,ok:true};dirty=true;try{navigator.vibrate?.(20)}catch{}say(tr('끌어서 놓거나, 손을 떼고 옮길 칸을 누르세요'))}
  function drop(){quick=0;panel()}
  $('.fspin').onclick=()=>{if(trial){trial.r=(trial.r+1)%4;return}const id=quick||sel;plan.turn(id);hop(id)};$('.fpno').onclick=()=>{stop();if(cat=='bag')shelf(cat);say('')};$('.fpok').onclick=()=>trial?put():drop();
  $('.fkeep').onclick=()=>{if(doll)return stow(doll);const why=plan.keep(quick||sel);if(why)return say(why);if(quick)drop();else choose(0);changed();if(editing&&cat=='bag')shelf(cat);say(tr('가방에 넣었어요. 메뉴의 가방에서 다시 꺼낼 수 있어요'))};
  // 팔기. 산 값을 그대로 돌려받는다
  const sold=(k,n)=>say(tr`${josa(THINGS[k].name,tr('을'),tr('를'))} 팔았어요. 동전 +${n.toLocaleString()}`);
  $('.fsell').onclick=()=>{const k=(trial||plan.get(quick||sel))?.k,n=k&&plan.worth(k),why=trial?plan.vend(k):plan.sell(quick||sel);if(why)return say(why);if(trial){stop();if(cat=='bag')shelf(cat)}else if(quick)drop();else choose(0);changed();sold(k,n)};
  // 고른 물건을 누른 칸으로 옮긴다
  function carry(id,x,y,f){const to=plan.seat(id,x,y,f?.x,f?.y);if(!to)return say(plan.inside(x,y)?tr('거기에는 자리가 모자라요. 다른 칸을 눌러 주세요'):plan.sea.on&&y<0?tr('거기에는 놓을 수 없어요. 표시된 칸을 눌러 주세요'):tr('한입타운 안의 칸을 눌러 주세요'));plan.move(id,...to);hop(id);settle();say(tr`${josa(THINGS[plan.get(id).k].name,tr('을'),tr('를'))} 옮겼어요`)}
  $('.fedit').onclick=()=>deco(true);$('.fdone').onclick=()=>deco(false);$('.fquit').onclick=quit;$('.fclose').onclick=()=>seeds(false);$('.fsow').onclick=sow;$('.fplant').onclick=()=>seeds(true);$('.fall').onclick=all;
  const reaped=n=>dispatchEvent(new CustomEvent('reaped',{detail:n}));// 스킨 도전(app.js)이 센다
  $('.freap').onclick=()=>{let n=0,k=0;for(const o of plan.items)if(o.c){const c=plan.harvest(o.id);if(c){n+=c;k++;hop(o.id)}}changed();if(k)reaped(k);if(n)say(tr`모두 거뒀어요! 동전 +${n}`)};
  // 오른쪽 위의 메뉴 단추. 누르면 보기 단추들이 내려오고, 바다로 가거나 화면을 만지면 접힌다
  const menu=v=>{$('.fdrop').hidden=!v;$('.fmenu').setAttribute('aria-expanded',v)};$('.fmenu').onclick=()=>menu($('.fdrop').hidden);$('#fview').addEventListener('pointerdown',()=>menu(false),{signal:off.signal});
  $('.fwhole').onclick=()=>{shutAll();port=false;wide=!wide;Object.assign(W,wide?far():near())};$('.fturn').onclick=()=>{W.a+=Math.PI/2};$('.fnight').onclick=()=>{flip=!flip;light(myHour)};
  $('.fpal').onclick=()=>lead(null);$('.fback').onclick=()=>visit?.();$('.fsafe').onclick=()=>guest?.();
  // ---- 항구. 배 단추를 누르면 바다로 가고, 창을 닫은 뒤 다시 누르면 한입타운으로 돌아온다
  let port=false;const coastal=z=>{const out=plan.sea.on&&plan.sea.boats.some(b=>b.st=='out')&&z==null;return{x:out?1.4:3.2,z:z??(out?-25.2:-19.2),d:out?cl(36/Math.min(1,W0/H0*1.75),36,46):cl(25/Math.min(1,W0/H0*1.45),25,42),a:Math.round((W.a-.4)/6.2832)*6.2832+.4}};
  function toSea(k){if(!plan.sea.on||k=='grow')k='';wide=false;port=true;if(who)lead(null);Object.assign(W,coastal(k=='fish'?coast.tip()+1.2:undefined));if(!$('.fsea').hidden){const s=W0>H0?.02:.13;if(H0<=480){W.x+=Math.cos(W.a)*5.5;W.z-=Math.sin(W.a)*5.5}W.x+=Math.sin(W.a)*W.d*s;W.z+=Math.cos(W.a)*W.d*s}}
  const dock=createDock({el,plan,coast,say,changed:()=>changed(),view:k=>{say('');shops.close();village.close();seeds(false);$('.fbar').hidden=true;toSea(k)},shut:()=>{$('.fbar').hidden=editing;if(port)toSea()},pic:k=>{shoot([k]);return pics[k]}});
  // 건물 창. 고른 건물이 창 위로 보이게 화면을 옮긴다
  const shops=createShops({el,plan,say,changed:()=>changed(),hop:k=>{const o=plan.items.find(o=>o.k==k);if(o)hop(o.id)},build:k=>{shops.close();add(k)},shut:()=>{$('.fbar').hidden=editing},pic:k=>{shoot([k]);return pics[k]},
    view:(k,first)=>{if(first){dock.close();village.close();seeds(false);if(who)lead(null);$('.fbar').hidden=true;say('')}const o=plan.items.find(o=>o.k==k);if(!o)return;const[x,z]=mid(o.k,o.x,o.y),d=cl(17/Math.min(1,W0/H0*1.5),19,30),s=W0>H0?.02:.16;wide=port=false;Object.assign(W,{x:x+Math.sin(W.a)*d*s,z:z+Math.cos(W.a)*d*s,d});if(H0<=480){W.x+=Math.cos(W.a)*4;W.z-=Math.sin(W.a)*4}}});
  // 마을 수첩
  const village=createVillage({el,plan,pic:k=>{shoot([k]);return pics[k]},view:()=>{dock.close();shops.close();seeds(false);if(who)lead(null);$('.fbar').hidden=true;say('')},shut:()=>{$('.fbar').hidden=editing},put:k=>{village.close();deco(true);shelf('bag');add(k)},got:k=>{changed();say(tr`${josa(THINGS[k].name,tr('을'),tr('를'))} 받았어요! 놓기를 누르면 한입타운에 놓을 수 있어요`,6000)}});
  $('.flv').onclick=()=>{menu(false);if(visit||editing||trial||quick)return;village.open?village.close():village.show()};
  function shutAll(){dock?.close();shops?.close();village?.close()}
  $('.fshops').onclick=()=>{menu(false);if(visit)return;if(editing)return shelf('build');shops.open?shops.close():shops.show(plan.town.lv('diner')&&work.diner?'diner':work.mill?'mill':undefined)};
  $('.fbag').onclick=()=>{menu(false);if(visit)return;shutAll();if(!editing)deco(true);else if(trial)stop();shelf('bag');say(tr('꺼낼 캐릭터나 물건을 눌러 주세요'))};
  $('.fport').onclick=()=>{menu(false);if(editing){port=!port;wide=false;Object.assign(W,port?coastal():near());return}if(port&&!dock.open){port=false;Object.assign(W,near());return}if(dock.open)return dock.close();if(visit){if(plan.sea.on)toSea();else say(tr('친구는 아직 항구를 열지 않았어요'));return}dock.show()};
  // 밭마다 물방울이 쏟아지고 작물이 통통 튄다
  const drops=new T.InstancedMesh(new T.SphereGeometry(.07,7,5),new T.MeshStandardMaterial({color:'#7fd4ff',roughness:.1,transparent:true,opacity:.85}),240);drops.visible=false;drops.frustumCulled=false;S.add(drops);let rain=0,wet=[];
  function shower(){wet=plan.items.filter(o=>o.k=='field').map(o=>mid(o.k,o.x,o.y));rain=wet.length?2:0;plan.items.filter(o=>o.k=='field').forEach((o,i)=>later(()=>hop(o.id),500+i*90));if(calm)rain=0}
  function pour(dt){drops.visible=rain>0;if(rain<=0)return;rain-=dt;const n=Math.min(240,wet.length*12);for(let i=0;i<n;i++){const[x,z]=wet[i%wet.length],a=Math.sin(i*12.9898)*43758.5453,f=a-Math.floor(a),g=f*37.7%1,h=(2-rain)*1.5+f;Q.position.set(x+(f-.5)*1.8,2.6-h%1*2.5,z+(g-.5)*1.8);Q.rotation.set(0,0,0);Q.scale.set(1,1.7,1).multiplyScalar(rain<.3?rain/.3:1);Q.updateMatrix();drops.setMatrixAt(i,Q.matrix)}drops.count=n;drops.instanceMatrix.needsUpdate=true}
  // 황금 작물: 금빛 알갱이가 분수처럼 솟는다
  const sparks=new T.InstancedMesh(new T.SphereGeometry(.09,8,6),new T.MeshStandardMaterial({color:'#ffc42e',roughness:.25,emissive:'#a86400',emissiveIntensity:.7}),36);sparks.visible=false;sparks.frustumCulled=false;S.add(sparks);let shine=0,from=[0,0];
  function golden(id){const o=plan.get(id);from=mid(o.k,o.x,o.y);shine=calm?0:1.3;try{navigator.vibrate?.(40)}catch{}}
  function burst(dt){sparks.visible=shine>0;if(shine<=0)return;shine-=dt;const t=1.3-shine;for(let i=0;i<36;i++){const a=i*2.4,r=(.5+i%5*.22)*t*1.6,v=3.6+i%7*.35;Q.position.set(from[0]+Math.cos(a)*r,Math.max(.05,.5+v*t-4.4*t*t),from[1]+Math.sin(a)*r);Q.rotation.set(0,0,0);Q.scale.setScalar(Math.min(1,shine*2.5));Q.updateMatrix();sparks.setMatrixAt(i,Q.matrix)}sparks.instanceMatrix.needsUpdate=true}
  async function hail(){const b=$('.fwave');if(b.disabled)return;b.disabled=true;wide=port=false;Object.assign(W,near());try{await wave.go();wave.done=true;shower();if(plan.sea.on)coast.greet();say(tr`${nick}네 밭에 물을 줬어요! 작물이 더 빨리 자라요. 둘 다 동전 +${WAVE}`,6500);b.textContent=tr('내일 또 줄 수 있어요')}catch(e){console.warn('wave',e);b.disabled=false;say(tr('지금은 물을 줄 수 없어요. 조금 뒤에 다시 해주세요'))}}$('.fwave').onclick=hail;
  // 바다에서 누른 것. 닫힌 항구는 어디를 눌러도 여는 창이 나온다
  function harbor(k){const i=+k.slice(4);if(visit)return say(!plan.sea.on?tr('친구는 아직 항구를 열지 않았어요'):/^boat/.test(k)?tr`${nick}네 ${i+1}호 배예요`:tr('친구의 항구예요'));if(!plan.sea.on)return dock.show();if(/^boat/.test(k)&&plan.sea.boat(i).st=='back'){dock.show('boats');return dock.unload(i)}dock.show(/^boat|hut/.test(k)?'boats':k=='ship'?'ship':k=='tower'?'grow':'fish')}
  // 밤낮. 서울 시각을 따라 저절로 바뀌고, 달 단추를 누르면 반대쪽 풍경을 잠깐 볼 수 있다
  let flip=false,sunZ=0;const col=new T.Color();function light(at){const real=at??skyHour(seoulHour(clock())),lit=h=>{const i=SKY.findIndex((s,i)=>h>=s[0]&&h<=SKY[i+1][0]),a=SKY[i],b=SKY[i+1],k=(h-a[0])/(b[0]-a[0]);return[a,b,k]},dark=([a,b,k])=>a[6]+(b[6]-a[6])*k;let q=lit(real);if(flip)q=lit(dark(q)>.5?12:22);
    const[a,b,k]=q,m=i=>a[i]+(b[i]-a[i])*k,n=dark(q),mix=(c,i)=>c.set(a[i]).lerp(col.set(b[i]),k);night=n;mix(S.background,1);S.background.lerp(col.set(LK.sky[0]),LK.sky[1]*(1-n));S.fog.color.copy(S.background);mix(sun.color,2);sun.intensity=m(3);hemi.intensity=m(4);S.environmentIntensity=m(5);sun.position.set(...a[7].map((v,i)=>v+(b[7][i]-v)*k));glow.visible=n>.05;for(const k of lits)M[k].visible=n>.05;litMat.opacity=n;glow.material.opacity=n;bulb.color.set('#fff3c4').lerp(col.set('#ffe9a0'),n);
    sun.target.position.set(0,0,sunZ);sun.position.z+=sunZ;sun.target.updateMatrixWorld();$('.fnight').classList.toggle('on',flip);{/* 누르면 바뀔 풍경의 이름과 그림 */const to=n>.5?'day':'moon';$('.fnight span').textContent=to=='day'?tr('낮'):tr('밤');$('.fnight').dataset.to=to}$('.fnight').setAttribute('aria-label',flip?tr('지금 시각의 풍경으로 돌아가기'):n>.5?tr('낮 풍경 보기'):tr('밤 풍경 보기'))}
  // 가방과 씨앗 그림은 실제 3D 모양을 찍어서 쓴다. 한 번 찍은 것은 다시 열 때도 쓴다
  function shoot(keys){keys=keys.filter(k=>!pics[k]);if(!keys.length)return;const w=144;R.setPixelRatio(1);R.setSize(w,w,false);R.setClearColor('#dff0b8');const s=new T.Scene(),c=new T.PerspectiveCamera(26,1,.1,50),l=new T.DirectionalLight('#fff0da',3),m2=new T.MeshStandardMaterial({vertexColors:true,roughness:.62});l.position.set(-2,5,4);s.add(l,new T.HemisphereLight('#fff','#dfe8c8',1.4));
    const dim=new T.MeshBasicMaterial({color:'#9db58c'});
    // 이름 앞에 ?를 붙이면 그림자처럼 한 가지 색으로 찍는다(도감에서 아직 못 찾은 물고기)
    for(const k of keys){const at=k=='field'?'soil':k.replace('?',''),g=RAW[at]||G[at],m=new T.Group();m.add(new T.Mesh(g,k[0]=='?'?dim:m2));if(k in BULB){const b=new T.Mesh(G.bulb,bulb);b.position.y=BULB[k];m.add(b)}if(k=='windmill'){const b=new T.Mesh(G.blades,m2);b.position.set(0,1.7,.64);m.add(b)}s.add(m);g.computeBoundingSphere();const o=g.boundingSphere,d=o.radius*4.9;c.position.set(d*.45,o.center.y+d*.5,d*.74);c.lookAt(0,o.center.y,0);R.render(s,c);s.remove(m);pics[k]=C.toDataURL()}
    m2.dispose();dim.dispose();size();if(shown)R.render(S,cam)}
  const tile=(box,k,name,go,draw)=>{const b=document.createElement('button'),i=new Image(),n=document.createElement('span'),q=document.createElement('small');b.type='button';b.dataset.k=k;i.alt='';i.src=pics[k];i.draggable=false;n.textContent=name;if(name.length>5)n.className='long';b.append(i,n,q);b.onclick=go;b.draw=()=>{draw(b,q);snug(b,n,q)};box.append(b);return b};
  // 칸 크기는 모두 같다. 이름이 두 줄이 되면 그림을 줄이고, 그래도 넘치면 글씨를 줄인다
  const snug=(b,n,q)=>{n.classList.remove('tiny');q.classList.remove('tiny');b.classList.toggle('twoline',n.offsetHeight>20);if(n.offsetHeight>28)n.classList.add('tiny');if(q.scrollWidth>b.clientWidth-6)q.classList.add('tiny')};
  function seedTray(){shoot(Object.keys(CROPS));
    for(const k in CROPS){const c=CROPS[k],b=tile($('.fseeds .ftray'),k,c.name,()=>{hand=k;chosen()},(b,q)=>{const lock=plan.level.l<c.lv;b.disabled=lock;q.textContent=lock?tr`마을
${c.lv}레벨`:tr`${lasts(c.min)}
동전 +${c.pay}`;b.classList.toggle('lock',lock);b.title=tr`씨앗 ${c.cost}`;b.setAttribute('aria-pressed',hand==k);b.classList.toggle('poor',plan.coins<c.cost)});
      const f=document.createElement('em');f.textContent=c.cost;b.append(f);trays.push(b)}
    trays.push({draw(){const b=$('.fsow'),c=CROPS[hand],n=picked.size,sum=c?c.cost*n:0,poor=plan.coins<sum;b.disabled=!c||!n||poor;b.textContent=!c?tr('작물을 골라 주세요'):!n?tr('심을 밭을 눌러 주세요'):poor?tr`동전이 ${sum}개 필요해요`:tr`${c.name} ${n}곳에 심기${sum?tr` · 동전 ${sum}`:''}`}});
    for(const[k,n]of[...CATS,['bag',tr('가방')],['land',tr('땅 넓히기')]]){const b=document.createElement('button');b.type='button';b.dataset.cat=k;b.textContent=n;b.onclick=()=>shelf(k);$('.fcats').append(b)}}
  // 꾸미기에서 고른 종류의 물건을 보여준다
  let cat=CATS[0][0];function shelf(k){const same=k==cat,box=$('.fdeco .ftray'),y=box.scrollLeft;cat=k;for(const b of $('.fcats').children){const on=b.dataset.cat==k;b.setAttribute('aria-pressed',on);if(on)$('.fcats').scrollLeft=b.offsetLeft-$('.fcats').clientWidth/2+b.offsetWidth/2}
    box.replaceChildren();deck=[];const crew=k=='bag'?resting():[];box.classList.toggle('fnote',k=='land'||k=='bag'&&!Object.keys(plan.bag).length&&!crew.length);
    const note=(t,b)=>{const p=document.createElement('p');p.textContent=t;box.append(p);if(b)box.append(b)};
    if(k=='land'){const n=plan.next;if(!n)return note(tr`땅을 끝까지 넓혔어요! 지금 ${plan.land}×${plan.deep}칸이에요.`);const b=document.createElement('button');b.type='button';b.className='fwiden';b.draw=()=>{b.textContent=tr`동전 ${n[1].toLocaleString()}`;b.classList.toggle('poor',plan.coins<n[1])};b.setAttribute('aria-label',tr`동전 ${n[1]}개로 땅 넓히기`);b.onclick=widen;deck=[b];b.draw();return note(tr`${plan.land}×${plan.deep}칸 → ${n[0]}×${n[2]}칸. ${n[0]>SIZE?tr('바닷가를 따라 땅이 길어져요.'):tr('숲을 치우고 땅을 넓혀요.')} ${tr`밭도 ${plan.room}개에서 ${Math.min(FIELDS,plan.room+2)}개까지 늘어나요.`}`,b)}
    const L=Object.keys(THINGS).filter(t=>k=='bag'?plan.bag[t]:THINGS[t].c==k&&!THINGS[t].vip);if(!L.length&&!crew.length)return note(tr('가방이 비어 있어요. 한입타운의 물건이나 캐릭터를 고르고 "가방에"를 눌러 보세요.'));shoot(L);
    // 가방의 앞쪽에는 아직 내놓지 않은 캐릭터가 있다. 새로 얻은 캐릭터가 맨 앞이다
    for(const id of crew){const s=suit(id),b=tile(box,'@'+id,s.char==id?nameOf(id):s.short,()=>bring(id),(b,q)=>{const n=newly.has(id);q.textContent=n?tr('새 캐릭터'):tr('가방에');q.className=n?'new':'own'});b.querySelector('img').src=artOf(id);b.setAttribute('aria-label',nameOf(id));b.classList.add('fwho');b.draw()}if(k=='bag')meet();
    // 별사탕 물건은 맨 앞에 금빛 테두리로 나온다. 처음 모습으로도 돌아갈 수 있다
    const purse=visit?null:fancy();if(purse)plan.settle();const vip=GOODS.filter(g=>g.cat==k&&(purse||g.kind=='house'&&plan.look==g.look)).map(g=>{if(g.kind=='deco')return gem(box,g,purse);const b=tile(box,g.id,g.name,()=>showGood(g.id,{store:purse||store,on:()=>plan.look==g.look,use:()=>wear(g.look,g.name),charge:candy,changed:()=>{for(const b of deck)b.draw()}}),(b,q)=>{const on=plan.look==g.look,got=on||createTrial(purse||store).has(g.id);q.textContent=on?tr('쓰는 중'):got?tr('바꾸기'):tr`별사탕 ${g.n}`;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});b.classList.add('vip');b.querySelector('img').src=goodArt(g.id);return b});
    if(k=='build'&&vip.length&&plan.look){shoot(['house']);vip.unshift(tile(box,'house',tr('처음 집'),()=>wear('',tr('처음 집')),(b,q)=>{q.textContent=tr('되돌리기')}))}
    // 별사탕으로 사는 것은 늘 뒤에 둔다
    deck=[...L.map(k=>tile(box,k,THINGS[k].name,()=>add(k),(b,q)=>{const n=plan.bag[k]||0;const up=plan.town.lv(k),cost=THINGS[k].cost||THINGS[k].build;const gift=THINGS[k].gift,has=gift&&plan.prizes.find(p=>p.k==k);q.textContent=up?tr`${up}단계`:n?tr`가방에 ${n}개`:gift?has.got?tr('놓았어요'):has.ok?tr('받기'):tr`황금 ${gift}종`:THINGS[k].lv>plan.level.l?tr`${THINGS[k].lv}레벨`:tr`동전 ${cost.toLocaleString()}`;b.classList.toggle('lock',!n&&(gift?!has.ok:THINGS[k].lv>plan.level.l));q.classList.toggle('own',!!n||!!up);b.classList.toggle('poor',!n&&!up&&plan.coins<cost)})),...vip];box.append(...vip);for(const b of deck)b.draw();box.scrollLeft=same?y:0}
  // 별사탕 꾸미기 물건. 아직 없거나 산 만큼 다 놓았으면 사는 창을 열고, 남았으면 바로 놓는다. 오른쪽 위에는 한 번에 몇 개가 들었는지, 산 뒤에는 몇 개 놓았는지 적는다
  function gem(box,g,purse){const had=()=>plan.items.filter(o=>o.k==g.id).length,all=()=>plan.stock(g.id),m=document.createElement('em'),b=tile(box,g.id,g.name,()=>had()<all()?add(g.id):showGood(g.id,{store:purse,had,use:()=>add(g.id),charge:candy,changed:()=>{plan.settle();for(const b of deck)b.draw()}}),(b,q)=>{const n=had(),t=all();m.textContent=t?`${n}/${t}`:tr`${g.max}개`;q.textContent=!t?tr`별사탕 ${g.n}`:n<t?tr('놓기'):t+g.max<=g.most?tr('더 사기'):tr('모두 놓음');q.classList.toggle('own',!!t)});b.append(m);b.classList.add('vip');b.querySelector('img').src=goodArt(g.id);return b}
  // 우리 집의 겉모습을 바꾸고 집을 화면 가운데에 보여준다
  function wear(k,name){const why=plan.style(k);if(why)return say(why);const o=plan.items.find(o=>o.k=='house');stop();wide=port=false;Object.assign(W,near(),{x:o.x+1.5-H,z:o.y+2.5-H});choose(0);hop(o.id);changed();if(editing)shelf(cat);say(tr`우리 집이 ${josa(name,tr('으로'),tr('로'))} 바뀌었어요!`)}
  function widen(){const why=plan.widen();if(why)return say(why);lay();changed();shelf('land');wide=true;Object.assign(W,far());say(tr`땅이 ${plan.land}×${plan.deep}칸으로 넓어졌어요!`)}

  // ---- 자라는 밭 위에 남은 시간을 반투명하게 띄운다
  const tags=new Map(),tagBox=$('.ftimes'),tp=new T.Vector3();
  // 누른 밭의 남은 시간. 안내가 떠 있는 동안에도 함께 줄어든다. 화면 읽어주기는 처음 한 번만 읽는다
  const growing=o=>()=>{const n=josa(CROPS[o.c]?.name||tr('작물'),tr('이'),tr('가')),l=o.c?plan.left(o):0;return l?tr`${n} 자라는 중이에요. ${span(l)} 남았어요`:tr`${n} 다 자랐어요`};
  function times(){const on=new Set(),b=$('.fhint');if(live&&!b.hidden){const t=live();if(t!=b.textContent){b.setAttribute('aria-live','off');b.textContent=t}}const tag=(id,l,nm)=>{on.add(id);let t=tags.get(id);if(!t){t=document.createElement('span');tags.set(id,t);tagBox.append(t)}const s=l<0?'✓':span(l);t.classList.toggle('pick',l<0);if(nm){if(!t.firstChild){t.className='fsail';t.append(document.createElement('small'),'')}t.firstChild.textContent=nm;t.lastChild.data=s}else if(t.textContent!=s)t.textContent=s};for(const id of picked)tag(id,-1);for(const o of plan.items)if(o.k=='field'&&o.c&&o.st!=3)tag(o.id,plan.left(o));for(const o of plan.items)if(THINGS[o.k].build&&!work[o.k]){const s=plan.town.state(o.k);if(s.busy)tag(o.id,s.left,THINGS[o.k].name)}if(plan.sea.on)plan.sea.boats.forEach((b,i)=>{if(b.st=='out')tag('b'+i,b.left,tr`${i+1}호 배 · ${TRIPS[b.way].name}`)});
    for(const[id,t]of tags)if(!on.has(id)){t.remove();tags.delete(id)}}
  // 멀리서 볼 때는 글자끼리 겹치므로 감춘다. 배의 글자는 화면 위쪽의 이름과 동전에 가리지 않게 배 아래에 적는다
  function float(){tagBox.hidden=editing||!!quick||H0/(2*TAN*V.d)<17;if(tagBox.hidden)return;const s=cl(34/V.d,.62,1.1);for(const[id,t]of tags){const o=plan.get(id),q=!o&&coast.berth(+id.slice?.(1));if(!o&&!q)continue;if(o&&THINGS[o.k].build){const[x,z]=mid(o.k,o.x,o.y);tp.set(x+Math.sin(V.a)*2,0,z+Math.cos(V.a)*2)}else if(o)tp.set(o.x+1-H,.95,o.y+1-H);else tp.set(q[0]+Math.sin(V.a)*2.5,0,q[1]+Math.cos(V.a)*2.5);tp.project(cam);t.style.transform=`translate(${((tp.x+1)/2*W0).toFixed(1)}px,${((1-tp.y)/2*H0).toFixed(1)}px) translate(-50%,-50%) scale(${s.toFixed(2)})`}}

  // ---- 캐릭터: 빈 칸과 돌길을 콩콩 뛰어다닌다. 최근에 한 게임의 친구들이 놀러 온다
  // 카트를 대표로 정했으면 카트는 두고 운전하는 캐릭터만 돌아다닌다
  // 가방에서 꺼내 놓은 캐릭터(plan.cast)가 있으면 그 친구들이 나온다. 놓은 자리(home) 둘레를 돌아다닌다. 모습은 한 장면에 하나씩 만들어서 많아도 멈칫하지 않는다
  let made=0;const skinM=shaded(skin.grain(new T.MeshStandardMaterial({vertexColors:true,roughness:.62})));const born=(id,x,y,home)=>{const m=new T.Mesh(new T.BufferGeometry(),skinM),i=made++;m.castShadow=m.receiveShadow=true;m.visible=false;S.add(m);const p={id,f:null,m,x,y,fx:x,fy:y,t:1,wait:1+i%6*.7,joy:0,a:.5,ph:i,home:home?[x,y]:null};pals.push(p);return p},shape=p=>{p.f=friend(p.id);p.m.geometry=p.f[0];p.m.visible=true};
  const troop=()=>{if(plan.cast){for(const[id,x,y]of plan.cast)if(nameOf(id))born(id,x,y,true)}else[...new Set(['tofu',...want.map(k=>k=='kart'?myKart(store).who:k),'mandu','pancake','kimbap','shrimp'])].filter(k=>CHARS[k]).slice(0,5).forEach((id,i)=>born(id,...[[9,9],[12,8],[8,12],[13,13],[11,7]][i]));
  for(const p of pals.slice(0,5))shape(p)};troop();
  const regroup=()=>{for(const p of pals.splice(0)){S.remove(p.m);for(const f of p.f||[])f.dispose()}troop()};
  // 처음으로 캐릭터를 옮기거나 꺼낼 때 지금 나와 있는 친구들의 자리를 모두 적는다
  const fix=()=>{if(plan.cast)return;plan.cast=pals.map(p=>[p.id,p.x,p.y]);for(const p of pals)p.home=[p.x,p.y]};
  // 가진 캐릭터 가운데 가방에 있는 것. newly: 얻은 뒤 아직 가방에서 본 적이 없는 스킨
  let newly=new Set();const met=()=>new Set((store.get('farm-met')||'').split(',')),scan=()=>{const m=met();newly=new Set(visit?[]:owned().filter(id=>id.includes('_')&&!m.has(id)&&!pals.some(p=>p.id==id)));return newly.size},resting=()=>{scan();return owned().filter(id=>nameOf(id)&&!pals.some(p=>p.id==id)).sort((a,b)=>newly.has(b)-newly.has(a))},meet=()=>{if(newly.size)store.set('farm-met',[...met(),...newly].filter(Boolean).join());$('.fbag').classList.remove('dot');$('.fmenu').classList.toggle('dot',!!el.querySelector('.fdrop .dot'))};
  // 꾸미는 동안에는 저마다 제자리로 돌아가 가만히 서 있는다
  function homing(){for(const p of pals){p.path=null;if(p.home&&(p.x!=p.home[0]||p.y!=p.home[1])){p.fx=p.x;p.fy=p.y;[p.x,p.y]=p.home;p.t=0}}}
  const roomy=(p,cx,cy)=>{let b=null;for(let y=plan.ly;y<plan.ly+plan.deep;y++)for(let x=plan.lo;x<plan.lo+plan.land;x++)if(walk(x,y)&&!busy(p,x,y)){const d=Math.hypot(x+.5-cx,y+.5-cy);if(!b||d<b[0])b=[d,x,y]}return b&&b.slice(1)};
  function pose(p){doll=p;sel=0;choose(0);if(p){p.joy=1;say(tr`${josa(nameOf(p.id),tr('을'),tr('를'))} 골랐어요. 끌거나 옮길 칸을 누르세요`)}}
  function stand(p,x,y){fix();plan.stand(p.id,x,y);p.home=[x,y];p.fx=p.x;p.fy=p.y;p.x=x;p.y=y;p.t=0;p.path=null}
  // 캐릭터마다 한 마리만 나온다. 이미 나와 있으면 그 캐릭터를 고른다
  function bring(id){const out=pals.find(p=>p.id==id);if(out){pose(out);return shelf('bag')}const at=roomy(null,W.x+H,W.z+H);if(!at)return say(tr('빈 땅이 없어요. 땅을 넓히거나 다른 것을 치워 주세요'));fix();plan.stand(id,...at);const p=born(id,...at,true);shape(p);pose(p);p.joy=1.6;shelf('bag');say(tr`${josa(nameOf(id),tr('이'),tr('가'))} 나왔어요! 끌어서 자리를 정해 주세요`)}
  function stow(p){fix();plan.hide(p.id);S.remove(p.m);pals.splice(pals.indexOf(p),1);pose(null);if(cat=='bag')shelf(cat);say(tr`${josa(nameOf(p.id),tr('을'),tr('를'))} 가방에 넣었어요`)}
  const walk=(x,y)=>{if(!plan.inside(x,y))return false;const o=plan.at(x,y);return!o||!!THINGS[o.k].walk},busy=(p,x,y)=>pals.some(q=>q!=p&&q.x==x&&q.y==y);
  // 서 있던 자리에 물건이 놓이면 가까운 빈 칸으로 비켜난다
  function settle(){for(const p of pals){if(p.home&&!walk(...p.home)){const q=roomy(p,p.home[0]+.5,p.home[1]+.5);if(q){p.home=q;plan.stand(p.id,...q)}}if(walk(p.x,p.y))continue;let b=null;for(let y=plan.ly;y<plan.ly+plan.deep;y++)for(let x=plan.lo;x<plan.lo+plan.land;x++)if(walk(x,y)&&!busy(p,x,y)){const d=Math.hypot(x-p.x,y-p.y);if(!b||d<b[0])b=[d,x,y]}if(b){p.fx=p.x;p.fy=p.y;[,p.x,p.y]=b;p.t=0}}}
  // 고른 캐릭터를 누른 곳까지 보낸다. 막힌 곳이면 갈 수 있는 가장 가까운 칸까지 돌아서 간다
  function route(p,x,y){const no=(x,y)=>y*WIDE+x+LEFT,from=new Map([[no(p.x,p.y),-1]]),q=[[p.x,p.y]];let b=null;for(let i=0;i<q.length;i++){const[a,c]=q[i],d=Math.hypot(a-x,c-y);if(!b||d<b[0]-1e-6)b=[d,a,c];if(!d)break;for(const[m,n]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=no(a+m,c+n);if(!walk(a+m,c+n)||busy(p,a+m,c+n)||from.has(k))continue;from.set(k,no(a,c));q.push([a+m,c+n])}}
    const r=[];for(let k=no(b[1],b[2]);from.get(k)!=-1;k=from.get(k))r.unshift([k%WIDE-LEFT,Math.floor(k/WIDE)]);return r}
  const far2=(p,a,b)=>Math.max(Math.abs(p.x+a-p.home[0]),Math.abs(p.y+b-p.home[1]));let who=null,follow=false;
  function lead(p){const had=who;who=p;follow=!!p;if(had&&had!=p){had.path=null;had.wait=1}$('.fpal').hidden=!p;$('.fpal').textContent=p?tr`${nameOf(p.id)} 그만 고르기`:'';flag.visible=false;
    if(p){p.joy=1.6;wide=false;W.d=near().d*.7;say(tr`${josa(nameOf(p.id),tr('을'),tr('를'))} 골랐어요. 갈 곳을 눌러 보세요`)}else if(had)Object.assign(W,{d:near().d})}
  function send(x,y){const p=who,r=route(p,x,y);if(!r.length)return say(p.x==x&&p.y==y?tr('여기 있어요!'):tr('거기로는 갈 수 없어요'));p.path=r;p.to=r.at(-1);follow=true;flag.position.set(p.to[0]+.5-H,.05,p.to[1]+.5-H);flag.visible=true;say('')}
  function march(p){if(p.t<1||!p.path)return;let n=p.path.shift();if(n&&(!walk(...n)||busy(p,...n))){p.path=route(p,...p.to);n=p.path.shift()}if(!n){p.path=null;p.joy=.9;p.wait=2;if(p==who)flag.visible=false;return}p.fx=p.x;p.fy=p.y;[p.x,p.y]=n;p.t=0;p.goal=Math.atan2(p.x-p.fx,p.y-p.fy)}
  function step(p,dt,now){if(!p.f)return;p.joy-=dt;if(editing)p.wait=Math.max(p.wait,.5);if(p.held){p.a+=(V.a-.3-p.a)*Math.min(1,dt*9);p.m.position.set(p.held.x,.35,p.held.z);p.m.rotation.y=p.a+.3;p.m.scale.setScalar(1.08);p.m.geometry=p.f[1];return}march(p);if(p==who&&!p.path)p.wait=Math.max(p.wait,.5);if(!p.path&&p.t>=1&&(p.wait-=dt)<0&&!calm){const o=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>walk(p.x+a,p.y+b)&&!busy(p,p.x+a,p.y+b)&&(!p.home||far2(p,a,b)<=Math.max(3,far2(p,0,0))));p.wait=.15+Math.random()*(Math.random()<.4?3:.5);p.fx=p.x;p.fy=p.y;if(o.length){const[a,b]=o[Math.floor(Math.random()*o.length)];p.x+=a;p.y+=b;p.t=0;p.goal=Math.atan2(a,b)}}
    p.t=Math.min(1,p.t+dt/(p.path?.24:.5));const u=p.t,up=Math.sin(u*Math.PI)*(p.path?.26:p.joy>0?.9:.4),e=u*u*(3-2*u);let d=(p.t<1&&p.goal!=null&&p.joy<=0?p.goal:p.wait>.35||p.joy>0?V.a-.3:p.a)-p.a;d=Math.atan2(Math.sin(d),Math.cos(d));p.a+=d*Math.min(1,dt*9);const s=1+(calm?0:Math.sin(now/190+p.ph)*.025)+up*.12;
    p.m.position.set(p.fx+(p.x-p.fx)*e+.5-H,up+.02,p.fy+(p.y-p.fy)*e+.5-H);p.m.rotation.y=p.a+.3;p.m.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));p.m.geometry=p.f[p.joy>0?2:!calm&&(now/1000+p.ph)%3.4<.12?1:0]}

  function rings(now){const q=who||doll;ring.visible=!!q;if(!q)return;const m=q.m.position;ring.position.set(m.x,.04,m.z);if(!who)return;if(follow){W.x=m.x;W.z=m.z}if(flag.visible)flag.scale.setScalar(calm?1:1+Math.sin(now/160)*.15)}

  // ---- 카메라
  let W0=1,H0=1,wide=false,sharp=3;const V={x:0,z:0,d:34,a:.7},W={...V};
  const near=()=>({x:-.4,z:.8,d:cl((plan.land*.5+13)/Math.min(1,W0/H0*1.35),22,46),a:W.a}),far=()=>({x:0,z:plan.cz,d:cl((plan.land*.39+plan.deep*.33+2)/TAN/1.12/Math.min(1,W0/H0),40,190),a:W.a}),bound=()=>{const b=plan.ly-H-1,s=W.z<b?plan.shore[1]-H:plan.land/2+1;W.z=cl(W.z,-31,plan.cz+plan.deep/2+1);W.x=cl(W.x,-s,s);W.d=cl(W.d,12,far().d*1.05)};
  function size(){W0=innerWidth;H0=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,sharp));R.setSize(W0,H0,false);cam.aspect=W0/H0;cam.setViewOffset(W0,H0,0,H0*.08,W0,H0);cam.updateProjectionMatrix()}
  function camera(dt){const k=1-Math.exp(-dt*12);for(const i in V)V[i]+=(W[i]-V[i])*k;const h=Math.cos(PITCH)*V.d;cam.position.set(V.x+Math.sin(V.a)*h,Math.sin(PITCH)*V.d,V.z+Math.cos(V.a)*h);cam.near=V.d*.3;cam.far=V.d*2+30;S.fog.near=V.d*1.2;S.fog.far=V.d*1.95;cam.updateProjectionMatrix();cam.lookAt(V.x,0,V.z);cam.updateMatrixWorld()}

  // ---- 손가락: 한 손가락은 둘러보기나 물건 옮기기, 두 손가락은 확대와 돌리기
  const ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0),pt=new T.Vector2(),hp=new T.Vector3(),fingers=new Map();let g=null,hold=0;const thing=id=>id==-1?trial:plan.get(id);
  const aim=(X,Y)=>{pt.set(X/W0*2-1,1-Y/H0*2);ray.setFromCamera(pt,cam)},floor=(X,Y)=>{aim(X,Y);return ray.ray.intersectPlane(ground,hp)?{x:hp.x+H,y:hp.z+H}:null};
  function pick(X,Y){aim(X,Y);if(trial){const f=floor(X,Y),n=THINGS[trial.k].n;aim(X,Y);if(ray.intersectObjects(ghost.children,false).length||f&&f.x>=trial.x&&f.y>=trial.y&&f.x<trial.x+n&&f.y<trial.y+n)return{id:-1,x:trial.x,y:trial.y};return f?{x:f.x,y:f.y}:{}}const h=ray.intersectObjects([...pals.map(p=>p.m),...SOLID.map(k=>M[k]).filter(m=>m.count),...editing||quick?[]:coast.hits.filter(m=>m.visible)],false)[0];if(h){if(h.object.userData.sea)return{sea:h.object.userData.sea};const p=pals.find(p=>p.m==h.object);if(p)return{pal:p};const id=h.object.list[h.instanceId],o=plan.get(id);return{id,x:o.x,y:o.y}}const f=floor(X,Y);if(!f)return{};const x=Math.floor(f.x),y=Math.floor(f.y);return{id:plan.at(x,y)?.id,x,y,f}}
  const pair=()=>{const[a,b]=[...fingers.values()];return{l:Math.hypot(a[0]-b[0],a[1]-b[1]),r:Math.atan2(b[1]-a[1],b[0]-a[0])}};
  on(C,'pointerdown',e=>{try{C.setPointerCapture(e.pointerId)}catch{}if(fingers.size>1)return;fingers.set(e.pointerId,[e.clientX,e.clientY]);clearTimeout(hold);
    if(fingers.size==1){const h=pick(e.clientX,e.clientY),f=floor(e.clientX,e.clientY),o=thing(h.id);g={X:e.clientX,Y:e.clientY,h,moved:false,turn:e.button==2||e.shiftKey,a:W.a};if(o&&f){g.dx=f.x-o.x;g.dy=f.y-o.y}if(o&&!visit&&!g.turn&&!trial&&quick!=o.id&&sel!=o.id&&!sowing())hold=setTimeout(grab,editing?300:420)}else{letGo();if(drag){drag=null;dirty=true;if(quick)panel()}g={two:pair(),d:W.d,a:W.a}}});
  on(C,'pointermove',e=>{const q=fingers.get(e.pointerId);if(!q)return;const px=e.clientX-q[0],py=e.clientY-q[1];fingers.set(e.pointerId,[e.clientX,e.clientY]);if(!g)return;
    if(g.two){if(fingers.size<2)return;const p=pair();W.d=g.d*g.two.l/Math.max(20,p.l);const r=p.r-g.two.r;W.a=g.a+Math.atan2(Math.sin(r),Math.cos(r));bound();return}
    if(!g.moved&&Math.hypot(e.clientX-g.X,e.clientY-g.Y)<7)return;g.moved=true;clearTimeout(hold);if(g.turn){W.a=g.a-(e.clientX-g.X)*.008;return}
    g.px=e.clientX;g.py=e.clientY;if(haul())return;
    follow=false;const s=2*TAN*V.d/H0,dx=-px*s,dz=-py*s/Math.sin(PITCH);W.x+=Math.cos(V.a)*dx+Math.sin(V.a)*dz;W.z+=-Math.sin(V.a)*dx+Math.cos(V.a)*dz;bound();V.x=W.x;V.z=W.z});
  // 끌고 있는 물건이나 캐릭터를 손가락 밑으로 옮긴다. 끌 것이 없으면 false
  function haul(){const p=editing&&!trial&&g.h.pal;if(p){const f=floor(g.px,g.py);if(!f)return true;if(!p.held)pose(p);const x=cl(f.x,plan.lo+.5,plan.lo+plan.land-.5),y=cl(f.y,plan.ly+.5,plan.ly+plan.deep-.5);p.held={x:x-H,z:y-H,cx:Math.floor(x),cy:Math.floor(y)};return true}
    const o=(trial||(quick||editing&&sel)&&(quick||sel)==g.h.id)&&thing(g.h.id);if(!o)return false;const f=floor(g.px,g.py);if(!f)return true;const[x,y]=fit(o.k,f.x-g.dx,f.y-g.dy);if(o==trial){if(o.x!=x||o.y!=y){o.x=x;o.y=y;panel()}return true}drag={id:o.id,x,y,ok:plan.free(o.k,x,y,o.id)};dirty=true;return true}
  const carrying=()=>!!g&&!g.two&&g.moved&&!!(drag||g.h.pal?.held||trial&&g.h.id==-1),letGo=()=>{for(const p of pals)p.held=null};
  // 끌던 것을 화면 가장자리에 대고 있으면 그쪽으로 화면이 천천히 넘어간다. 손가락 밑이 땅 밖이면 더 볼 것이 없으므로 멈춘다
  function slide(dt){const on=carrying();el.classList.toggle('carry',on);if(!on||g.px==null)return;const E=Math.min(64,W0*.16),up=H0>480?E+46:E,to=(v,a,b,e)=>v<a?-Math.min(1,(a-v)/e):v>b?Math.min(1,(v-b)/e):0,ex=to(g.px,E,W0-E,E),ey=to(g.py,up,H0-E,E);if(!ex&&!ey)return;{const f=floor(g.px,g.py),o=trial||plan.get(drag?.id);if(!f||!(o&&THINGS[o.k].sea)&&(f.x<plan.lo-1||f.x>plan.lo+plan.land+1||f.y<plan.ly-1||f.y>plan.ly+plan.deep+1))return}const s=V.d*.13*dt,dx=ex*s,dz=ey*s*1.2,x0=W.x,z0=W.z;W.x+=Math.cos(V.a)*dx+Math.sin(V.a)*dz;W.z+=-Math.sin(V.a)*dx+Math.cos(V.a)*dz;bound();V.x+=W.x-x0;V.z+=W.z-z0;camera(0);haul()}
  function lift(e){clearTimeout(hold);if(!fingers.delete(e.pointerId))return;const G0=g;g=null;const p=G0?.h?.pal,at=p?.held;letGo();if(at){const ok=e.type=='pointerup';p.fx=at.x+H-.5;p.fy=at.z+H-.5;const q=ok&&(walk(at.cx,at.cy)&&!busy(p,at.cx,at.cy)?[at.cx,at.cy]:roomy(p,at.cx+.5,at.cy+.5));if(q){const[a,b]=[p.fx,p.fy];stand(p,...q);p.fx=a;p.fy=b;say(tr('좋아요! 자리를 옮겼어요'))}else p.t=0;return}if(fingers.size||!G0||G0.two)return;
    if(drag){const d=drag,up=e.type=='pointerup';drag=null;dirty=true;if(!up){if(quick)drop();return}const o=plan.get(d.id);if(o.x==d.x&&o.y==d.y){if(quick){panel();say('')}return}const why=plan.move(d.id,d.x,d.y);if(!why){hop(d.id);settle()}if(quick)why?panel():drop();else choose(d.id);say(why||tr('좋아요! 자리를 옮겼어요'));return}
    if(!G0.moved&&e.type=='pointerup')tap(G0.h)}
  on(C,'pointerup',lift);on(C,'pointercancel',lift);on(C,'contextmenu',e=>e.preventDefault());on(C,'wheel',e=>{e.preventDefault();W.d*=Math.exp(e.deltaY*.0015);bound()},{passive:false});
  function tap({pal,id,x,y,f,sea}){if(sea){if(!sowing())harbor(sea);return}if(pal&&(editing&&sel||quick)){x=pal.x;y=pal.y;id=plan.at(x,y)?.id;pal=null}
    if(trial){if(id!=-1&&x!=null){const n=THINGS[trial.k].n;[trial.x,trial.y]=fit(trial.k,x-n/2,y-n/2);panel()}return}if(quick){if(id==quick)return;const q=quick;drop();if(!id&&x!=null)carry(q,x,y,f);return}
    // 심을 밭을 고르는 중에는 다른 것을 잘못 눌러도 고른 것이 풀리지 않는다
    if(sowing()&&plan.get(id)?.k!='field')return;
    if(editing&&!sel){if(pal)return pose(pal==doll?null:pal);if(doll&&x!=null){if(walk(x,y)&&!busy(doll,x,y)){stand(doll,x,y);return say(tr('좋아요! 자리를 옮겼어요'))}if(!id)return say(tr('거기에는 놓을 수 없어요. 표시된 칸을 눌러 주세요'));pose(null)}}
    if(pal&&!editing){if(pal!=who)return lead(pal)}if(pal){pal.joy=1.6;if(pal.t>=1){pal.fx=pal.x;pal.fy=pal.y;pal.t=0}say(tr`${nameOf(pal.id)}: 안녕!`);return}
    const o=plan.get(id);if(!o&&!editing&&!who&&y<-1&&!plan.sea.on)return harbor('pier');if(editing){if(!o){if(sel&&x!=null)carry(sel,x,y,f);return}if(id==sel){choose(0);return say('')}choose(id);hop(id);say(tr`${josa(THINGS[o.k].name,tr('을'),tr('를'))} 골랐어요. 옮길 칸을 누르세요`);return}
    if(o&&THINGS[o.k].build&&!who){hop(id);if(visit)return say(tr`${nick}네 ${THINGS[o.k].name}이에요`);if(sowing())return;shops.show(o.k);if(shops.gather(o.k)){hop(id);shops.draw()}return}
    if(o?.k!='field'||visit){if(who&&x!=null)return plan.inside(x,y)?send(x,y):say(tr('숲속으로는 갈 수 없어요'));if(o)hop(id);else if(x!=null&&!plan.inside(x,y)&&!visit&&plan.next&&y>=-1)say(tr('꾸미기의 땅 넓히기에서 숲을 한입타운으로 바꿀 수 있어요'));if(o?.k=='field'&&o.c)say(growing(o));if(o?.k=='house')say(tr`${nick}네 집이에요`);if(o?.k=='gallery'){if(visit)say(tr`${nick}네 황금 전시관이에요. 황금 ${plan.golds.length}종을 모았어요!`,6500);else village.show('gold')}return}
    hop(id);if(o.c){const c=CROPS[o.c],n=plan.harvest(id);if(n){changed();reaped(1);if(sowing())chosen();if(plan.gold)golden(id);const gift=plan.gold&&plan.prizes.some(p=>p.ok&&!p.got);say(gift?tr`황금 ${josa(c.name,tr('이'),tr('가'))} 나왔어요! 왼쪽 위 레벨을 눌러 선물을 받으세요`:plan.gold?tr`황금 ${josa(c.name,tr('이'),tr('가'))} 나왔어요! 동전 +${n}. 작물 도감에 적었어요`:tr`${josa(c.name,tr('을'),tr('를'))} 거뒀어요! 동전 +${n}`,plan.gold?6500:undefined)}else say(growing(o));return}
    if(!sowing())return seeds(true,id);picked.has(id)?picked.delete(id):picked.add(id);chosen()}

  // ---- 반복. 3초 동안 만지지 않으면 배터리를 아끼려고 절반만 그린다
  let raf=0,last=0,touched=performance.now(),tick=0,skip=false,shown=false;const awake=()=>{touched=performance.now()};for(const n of['pointerdown','pointermove','keydown','wheel'])on(window,n,awake,{passive:true,capture:true});on(window,'resize',()=>{size();awake()});on(document,'visibilitychange',()=>{last=0;awake()});
  // 화질. 요즘 휴대폰은 화면이 3배로 촘촘해서 거기까지 맞춘다. 게임과 무게가 달라서 단계를 따로 기억한다.
  // 저전력 모드의 아이폰은 초당 30장만 그린다. 한입타운은 그 정도면 충분하므로 25장보다 느릴 때만 낮추고, 한입타운 물건의 그림자는 끝까지 남긴다
  const SHARP=[3,2.5,2,1.6],own=k=>k=='look-q'?'farm-hd':k,qs={get:k=>store.get(own(k)),set:(k,v)=>store.set(own(k),v)};
  const setQ=q=>{sharp=SHARP[q];film?.dispose();film=q?null:createFilm(R,{soft:.55,dark:'#f3ecff',light:'#fffaf0',glow:.4,edge:.34,sat:1.05});L.level(q>2?1:0);for(const k in THINGS)if(THINGS[k].c=='flower'&&M[k])M[k].castShadow=q<2;leafShade=q<2;for(const m of wildM)m.castShadow=leafShade&&m.geometry!=wood.grove;size()},Qy=createQuality(qs,setQ,SHARP.length,40);
  const due=createPace();function frame(now){raf=requestAnimationFrame(frame);if(!due(now))return;const idle=!editing&&now-touched>3000;if(idle&&(skip=!skip))return;const ms=last?now-last:0;last=now;const dt=Math.min(.05,ms/1000);if(!idle&&shown)Qy.frame(ms);
    if((tick-=ms)<=0){tick=1000;grow();light(myHour)}else if((beat-=ms)<=0){beat=200;times()}camera(dt);skin.tick(now);life.step(dt,now,night);town.step(dt,now,night);if(!calm)spin+=dt*1.1;if(dirty)place(now);spinAll(now);sway(now);drift(now/1000);pour(dt);burst(dt);coast.step(dt,now,night);{const z=Math.min(0,Math.round((V.z+5)/2)*2);if(z!=sunZ){sunZ=z;light(myHour)}}slide(dt);{const p=pals.find(p=>!p.f);if(p)shape(p)}for(const p of pals)step(p,dt,now);rings(now);float();follow2();
    ghost.visible=!!trial;if(trial){const[x,z]=mid(trial.k,trial.x,trial.y);ghost.position.set(x,.12+(calm?0:Math.sin(now/260)*.05),z);ghost.rotation.y=trial.r*Math.PI/2}
    const o=trial||plan.get(drag?.id||quick||sel);mark.visible=!!o&&(editing||!!quick||!o.c);if(mark.visible){const n=THINGS[o.k].n,[x,z]=mid(o.k,drag?.x??o.x,drag?.y??o.y);mark.position.set(x,.03,z);mark.scale.set(n,n,1);mark.material.color.set(drag&&!drag.ok||trial&&!plan.free(trial.k,trial.x,trial.y)?'#ff3d2a':'#ffc93d')}
    if(film){film.focus(V.d*1.25,V.d*2.6);film.render(S,cam)}else R.render(S,cam);shown=true}
  // 초가 건너뛰어 보이지 않게 남은 시간은 1초보다 자주 고친다
  let myHour,beat=0;seedTray();light();if(store.get('look')=='basic')setQ(3);else if(!Qy.level)setQ(0);size();Object.assign(W,near());Object.assign(V,W);changed();choose(0);
  if(visit){el.classList.add('visit');$('.fcoin').hidden=$('.fedit').hidden=$('.flv').hidden=true;$('.fback').hidden=false;if(wave){const b=$('.fwave');b.hidden=false;if(wave.done){b.disabled=true;b.textContent=tr('내일 또 줄 수 있어요')}}}const fresh=!visit&&!store.get('farm-seen');if(!visit){store.set('farm-seen','1');plan.save(true)}$('.fsafe').hidden=!guest;
  say(visit?plan.title?tr`${plan.title} ${nick}네 한입타운에 놀러 왔어요!`:tr`${nick}네 한입타운에 놀러 왔어요!`:ripe?(fresh?tr('나만의 한입타운이에요! 동전이 떠 있는 콩밭을 눌러 거둬 보세요'):tr('다 자란 밭이 있어요. 눌러서 거둬 보세요')):tr('어서 와요! 빈 밭을 누르면 씨앗을 심을 수 있어요'),fresh?9000:4500);
  raf=requestAnimationFrame(frame);
  window.myFarm={plan,village,coast,dock,shops,town,near:()=>near(),get who(){return who},get night(){return night},set hour(h){myHour=h;light(h)},fog:S.fog,wild:wildM,pals,W,V,info:R.info,get editing(){return editing},get picked(){return[...picked]},get trial(){return trial},get quick(){return quick},get doll(){return doll},get carrying(){return carrying()},project(x,y){const v=new T.Vector3(x-H,.1,y-H).project(cam);return[(v.x+1)/2*W0,(1-v.y)/2*H0]}};
  return{/* 별사탕 상점에서 산 것을 바로 놓는다 */place:k=>{if(THINGS[k])add(k)},gift:()=>changed(),note:t=>say(t,7000),
    // 친구들이 흔들어 준 손. l: [{id, nick, wave}]
    greeted(l){const{got,n}=plan.watered(l.map(x=>[x.id,x.wave]));if(!got.length)return;if(n)shower();changed();const who=l.find(x=>x.id==got[0]).nick;say(tr`${who} 님${got.length>1?tr` 외 ${got.length-1}명`:''}이 물을 주고 갔어요!${n?tr(' 작물이 더 빨리 자라요.'):''} 동전 +${WAVE*got.length}`,8000)},
    // 상점에서 산 집을 입힐 때 쓴다(app.js)
    plan,
    destroy(){dock.stop();for(const t of wait4)clearTimeout(t);cancelAnimationFrame(raf);clearTimeout(hold);gMat.dispose();gBulb.dispose();gVip?.dispose();clearTimeout(hush);off.abort();S.traverse(o=>{o.dispose?.();o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}});for(const p of pals)for(const f of p.f||[])f.dispose();skin.dispose();film?.dispose();L.dispose();R.dispose();R.forceContextLoss();delete window.myFarm;el.classList.remove('deco','visit');el.replaceChildren()}}}
