// 미니게임 공통 엔진: 3D 장면, 입력, 소리, 난이도, 튜토리얼, 결과 화면
import {blush} from './touch.js';
import {tr} from './lang.js';
import * as T from '../vendor/three.module.min.js';
import {tutorial,firstTime} from './tutorial.js';
import {createRivals} from './rival.js';
import {cheer} from './cheer.js';
import {rules,soloRules,climb,bestKey,titleOf} from './rules.js';
import {createLook,createQuality,wants} from './look.js';
import {createFilm} from './film.js';
import {createBadges} from './badge.js';
import {createItems} from './items.js';
import {calm as still,gameSharp} from './prefs.js';
import {createPace} from './pace.js';
import {itemUI,attachGuide} from './guide.js';
import {music} from './music.js';
import {open as openSound} from './sound.js';
import {createBreak} from './break.js';
import {feel} from './buzz.js';
export {T};
const $=i=>document.getElementById(i);
export const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),ease=u=>u*u*(3-2*u),seg=(t,a,b)=>cl((t-a)/(b-a),0,1);
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const HTML=`<canvas id="cv"></canvas>
<div id="hud" hidden><div id="top"><div><div id="score">0</div><div id="clock"></div><div id="lives" role="img"></div><div id="extra"></div></div>
<div id="btns"><button id="mute" aria-label="${tr('소리 켜고 끄기')}"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path id="wave" d=""/></svg></button><button id="pause" aria-label="${tr('일시정지')}"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button></div></div>
<div id="stick" hidden><div id="knob"></div></div></div>
<div id="msg" role="status"></div>
<section class="panel" id="start"><button id="back">${tr('나가기')}</button><h1></h1><div class="card"><div class="how"></div><div id="diff" role="group" aria-label="${tr('난이도')}"></div><p id="dtext"></p><button class="go" id="play">${tr('시작하기')}</button><div class="sub"><button id="lesson">${tr('조작 연습하기')}</button></div></div></section>
<section class="panel mid" id="pausebox" hidden><div class="card"><h2>${tr('잠깐 쉬는 중')}</h2><button class="go" id="resume">${tr('계속하기')}</button><div class="sub"><button data-menu>${tr('처음으로')}</button><button data-home>${tr('나가기')}</button></div></div></section>
<section class="panel" id="over" hidden><div class="card"><p class="eyebrow">${tr('오늘의 요리')}</p><h2 id="dish"></h2><div id="final">0</div><p id="stats"></p><div id="rank" aria-live="polite"></div><button class="go" id="again">${tr('한 그릇 더!')}</button><div class="sub"><button data-menu>${tr('난이도 바꾸기')}</button><button data-home>${tr('나가기')}</button></div></div></section>`;

// 함께 하기 화면: 메뉴 대신 방으로 돌아가는 버튼을 쓴다
export function multiUI(root,back,leave){const q=s=>root.querySelector(s);root.classList.add('multi');q('#start').remove();q('#pausebox h2').textContent=tr('게임은 계속되고 있어요');q('#pausebox .sub').innerHTML=`<button data-out>${tr('방 나가기')}</button>`;q('#over .card>p').textContent=tr('함께 한 결과');q('#again').textContent=tr('대기실로');q('#over .sub').innerHTML=`<button data-out>${tr('방 나가기')}</button>`;
 q('#again').onclick=back;root.querySelectorAll('[data-out]').forEach(b=>b.onclick=leave);q('#pause').setAttribute('aria-label',tr('메뉴'));q('#pause').onclick=()=>q('#pausebox').hidden=false;q('#resume').onclick=()=>q('#pausebox').hidden=true}
export function createGame(root,{home,store,rank,match,back,leave},def,build){
const MP=match?.(def.multi),MODES=MP?rules(def.id):soloRules(def.id),ONE=!!MODES.one;if(MP&&def.multi.free)def={...def,lives:0}; // free: 함께 할 때는 목숨 없이 끝까지 한다
root.innerHTML=HTML;root.dataset.game=def.id;root.style.background=def.bg;
root.querySelector('h1').textContent=def.title;root.querySelector('h1').style.fontSize=`min(${Math.floor(94/def.title.length)}vw,${def.title.length>6?76:92}px)`;$('cv').setAttribute('aria-label',tr`${def.title} 게임 화면`);
root.querySelector('.how').innerHTML=def.how.map(()=>'<p></p>').join('');[...root.querySelectorAll('.how p')].forEach((p,i)=>p.textContent=def.how[i]);
const off=new AbortController(),on=(n,f)=>window.addEventListener(n,f,{signal:off.signal});
if(def.act){const b=document.createElement('button');b.id='jump';b.textContent=def.act;$('hud').append(b);b.addEventListener('pointerdown',e=>{e.preventDefault();audio();if(live())g.act()});b.addEventListener('click',e=>{if(e.detail==0&&live())g.act()})}
const calm=still.matches;let dead=false;
// ---- 장면
const R=new T.WebGLRenderer({canvas:$('cv'),antialias:true});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S=new T.Scene();S.background=new T.Color(def.bg);
const cam=new T.PerspectiveCamera(45,1,.1,140);const hemi=new T.HemisphereLight('#fff6e8',def.ground||'#a8705a',1.8);S.add(hemi);
const sun=new T.DirectionalLight('#fff1d6',2.5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-12,right:12,top:14,bottom:-14,far:44});sun.shadow.normalBias=.04;S.add(sun,sun.target);
const L=def.rich&&wants(store)?createLook(R,S,sun,hemi,def.id):null;let sharp=gameSharp();/* 화려한 게임은 처음부터 가장 촘촘하게 그린다. 느린 휴대폰에서는 저절로 낮춘다 */const most=q=>q?0:L&&gameSharp()==2&&def.sharp||gameSharp();sharp=most(0);
const mat=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:.7,...o}),glow=(c,o)=>new T.MeshBasicMaterial({color:c,toneMapped:false,...o});
const add=(geo,m,x=0,y=0,z=0,p=S,cast=true)=>{const o=new T.Mesh(geo,typeof m=='string'?mat(m):m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;p.add(o);return o};
const group=(x=0,y=0,z=0,p=S)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n=28)=>new T.CylinderGeometry(a,b,h,n),sph=(r,n=24)=>new T.SphereGeometry(r,n,Math.ceil(n*.66));
const tex=(w,h,f,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),words=[],F=document.fonts,late=()=>words.filter(w=>!F.check(...w));let own=true;
  // 간판에 쓴 글자의 글꼴이 아직 안 내려왔으면 내려온 뒤에 한 번 더 그린다. 글꼴은 글자 묶음마다 따로 내려온다
  g.fillText=function(s,...a){words.push([g.font,String(s)]);return CanvasRenderingContext2D.prototype.fillText.call(g,s,...a)};g.save();f(g);g.restore();delete g.fillText;
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;t.redraw=q=>{own=false;q(g);t.needsUpdate=true};
  if(words.length&&F&&late().length)Promise.all(late().map(w=>F.load(...w))).then(()=>{if(!own)return;g.save();g.clearRect(0,0,w,h);f(g);g.restore();t.needsUpdate=true},()=>{});return t};
const tiles=(a,b,gap,rx,ry)=>tex(256,256,g=>{g.fillStyle=gap;g.fillRect(0,0,256,256);for(let y=0;y<2;y++)for(let x=0;x<2;x++){g.fillStyle=(x+y)%2?a:b;g.fillRect(x*128+4,y*128+4,120,120);g.fillStyle='#ffffff2e';g.fillRect(x*128+12,y*128+12,104,9)}},rx,ry);
function rbox(w,h,d,r){r=Math.min(r,w/2.01,h/2.01,d/2.01);const g=new T.BoxGeometry(1,1,1,7,7,7),p=g.attributes.position,n=g.attributes.normal,H=[w/2,h/2,d/2];
 for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)],v=[],e=[];for(let k=0;k<3;k++){const j=Math.round((a[k]+.5)*7),c=H[k]-r,q=j<4?-H[k]+r*j/3:H[k]-r*(7-j)/3;v[k]=cl(q,-c,c);e[k]=q-v[k]}
  const l=Math.hypot(...e)||1;p.setXYZ(i,v[0]+e[0]/l*r,v[1]+e[1]/l*r,v[2]+e[2]/l*r);n.setXYZ(i,e[0]/l,e[1]/l,e[2]/l)}
 const uv=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i)/w+.5,y=p.getY(i)/h+.5,z=p.getZ(i)/d+.5;uv.setXY(i,(i/64|0)<2?z:x,((i/64|0)>>1)==1?z:y)}return g}
// 앞(+z)을 보는 얼굴. mood(0 평온, 1 놀람, 2 행복)
const faces=[];function face(parent,z,k=1,y=0){const g=group(0,y,z,parent);g.scale.setScalar(k);const ink=glow('#2b1512');
 const eyes=[-1,1].map(s=>{const e=add(sph(.1),ink,s*.26,0,0,g,false);e.scale.z=.4;add(sph(.035),glow('#fff'),.03,.04,.09,e,false);if(L)add(sph(.017),glow('#ffe9dc'),-.036,-.038,.092,e,false);return e});
 const smile=[-1,1].flatMap(s=>[-1,1].map(q=>{const e=add(box(.13,.045,.03),ink,s*.26+q*.045,0,.02,g,false);e.rotation.z=-q*.7;e.visible=false;return e}));
 const lips=add(sph(.08),'#a8261a',0,-.2,0,g,false);[-1,1].forEach(s=>{const c=add(sph(L?.14:.1),L?blush(glow('#ff7f70')):glow('#ff9d8a'),s*.44,-.14,-.02,g,false);c.scale.set(1.1,.6,.2)});
 // mine이면 다쳤을 때 잠깐 > < 하고 찡그린다
 const me={g,mine:false,mood(m){if(this.mine&&ouch>0)m=3;if(m!=this.was){this.was=m;smile.forEach((e,i)=>{const s=i<2?-1:1,q=i%2?1:-1,o=m==3;e.position.set(s*.26+(o?0:q*.045),o?q*.042:0,.02);e.rotation.z=o?q*s*-.6:-q*.7})}const bl=G.clock%3.3<.11&&!(intro>0);eyes.forEach(e=>{e.visible=m<2;e.scale.set(m==1?1.3:1,bl?.1:m==1?1.4:1,.4)});smile.forEach(e=>e.visible=m>1);lips.scale.set(m==3?.9:1.2,m==1?1.4:.6,.4)}};faces.push(me);return me}
function plate(r=3,c='#fffaf0',p=S){const m=add(new T.LatheGeometry([[0,0],[r*.62,0],[r*.7,.06],[r,.32],[r,.4],[r*.68,.16],[0,.12]].map(q=>new T.Vector2(...q)),48),mat(c,{side:2,roughness:.35}),0,0,0,p);return m}
// 부스러기
const NC=110,cr=new T.InstancedMesh((()=>{const g=new T.IcosahedronGeometry(.092,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+Math.sin(x*41+y*23)*.16+Math.cos(z*37+y*19)*.14;p.setXYZ(i,x*k*1.12,y*k*.86,z*k)}g.computeVertexNormals();return g})(),L?L.food({roughness:.5}):mat('#fff'),NC),cs=[...Array(NC)].map((_,i)=>({l:0,k:.6+i*7%10*.085})),M=new T.Matrix4(),Mq=new T.Quaternion(),Me=new T.Euler(),Mp=new T.Vector3(),Ms=new T.Vector3(),col=new T.Color();cr.frustumCulled=false;S.add(cr);let ci=0;
for(let i=0;i<NC;i++){cr.setColorAt(i,col.set('#fff'));cr.setMatrixAt(i,M.makeScale(0,0,0))}
function spray(x,y,z,n,c,p=4,fl=.06){for(let i=0;i<n;i++){const a=Math.random()*6.3,s=Math.random()*p;Object.assign(cs[ci],{x,y,z,fl,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:2+Math.random()*p,l:.5+Math.random()*.5});cr.setColorAt(ci,col.set(c));ci=(ci+1)%NC}cr.instanceColor.needsUpdate=true}
function crumbs(dt){cs.forEach((o,i)=>{if(o.l<=0)return;o.l-=dt;o.vy-=18*dt;o.x+=o.vx*dt;o.z+=o.vz*dt;o.y=Math.max(o.fl,o.y+o.vy*dt);const s=cl(o.l*3,0,1)*o.k,r=o.l*9+i;cr.setMatrixAt(i,M.compose(Mp.set(o.x,o.y,o.z),Mq.setFromEuler(Me.set(r,r*.7,0)),Ms.set(s,s,s)))});cr.instanceMatrix.needsUpdate=true}
// ---- 소리
let AC,master,noise,muted=store.get('tofu-mute')=='1';
function audio(){if(AC){AC.resume?.().catch(()=>{});return}try{AC=openSound();master=AC.createGain();master.gain.value=muted?0:.5;master.connect(AC.destination);noise=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch{AC=null}}
function tone(f,f2,d,v,type='sine',at=0){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d)}
function hiss(f,f2,d,v,type='bandpass'){if(!AC)return;const t=AC.currentTime,s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noise;q.type=type;q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(q).connect(g).connect(master);s.start(t);s.stop(t+d)}
const sfx={good(){tone(660,660,.09,.28,'triangle');tone(990,990,.16,.28,'triangle',.07)},hop(){tone(260,620,.16,.3)},bad(){tone(300,70,.3,.5,'triangle');hiss(900,200,.25,.7,'lowpass')},thud(){tone(150,50,.16,.7);hiss(1800,400,.07,.4)},plop(){tone(320,120,.13,.3)},sizzle(){hiss(5200,3800,.5,.3)},power(){[440,660,880,1320].forEach((n,i)=>tone(n,n*1.02,.2,.3,'triangle',i*.06));hiss(700,6000,.5,.4)},bonus(){sfx.good()},prank(){tone(520,240,.22,.3,'square');tone(300,620,.2,.25,'square',.16)},hit(){tone(700,120,.4,.35,'sawtooth')},warn(){[0,.22,.44].forEach(t=>tone(620,480,.16,.3,'square',t))},win(){[523,659,784,1047].forEach((n,i)=>tone(n,n,.25,.3,'triangle',i*.11))}};
// ---- 상태
let mt=null,tut=null,shown='',last=0,held='play',endT=0,film=null,ouch=0,hold=0,intro=0,met=false;const SHOW=1.7;
// 친구들이 응원하는 때: 잘했을 때 나는 소리에 맞춘다
for(const k of['good','win'])sfx[k]=(f=>()=>{f();G.crowd?.cheer(k=='win'?2.6:1)})(sfx[k]);
feel(sfx,{good:'light',power:'item',bad:'hurt',win:'win'},()=>G.mode!='menu'&&!G.out);
const G={mp:MP,look:L,lift:0,badge:createBadges(def.id),out:false,rand:MP?MP.rand:Math.random,fork:k=>MP?MP.fork(k):Math.random,label(s){const b=$('jump');if(b&&b.textContent!=s)b.textContent=s},rnd:(a,b)=>a+G.rand()*(b-a),rivals:null,ghosts(make,size){if(MP)G.rivals=createRivals(S,MP,make,size)},T,S,R,cam,sun,hemi,mat,glow,add,group,box,cyl,sph,rbox,tex,tiles,face,plate,spray,tone,hiss,sfx,calm,
 mode:'menu',clock:0,t:0,score:0,crowd:null,get film(){return film},/* 부딪칠 때 아주 잠깐 느려져서 손맛이 난다. 함께 하기에서는 모두의 시간이 같아야 해서 쓰지 않는다 */stop(s=.08){if(!MP&&!calm)hold=Math.max(hold,s)},lives:def.lives||0,D:MODES.one||MODES.easy,ax:0,az:0,mx:0,hold:false,tut:false,failed:false,wide:1,tall:false,shake:0,snap:true,
 say(s){const m=$('msg');m.textContent=s;m.classList.remove('on');void m.offsetWidth;m.classList.add('on')},
 // 목숨을 잃는다. 튜토리얼에서는 실패 표시만 한다. 게임이 끝나면 true
 hurt(msg,all){if(G.out)return true;G.shake=.5;sfx.bad();ouch=.9;G.stop(.1);G.crowd?.gasp();if(G.tut){G.failed=true;return false}G.lives=all?0:G.lives-1;hud();const l=$('lives');l.classList.remove('hit');void l.offsetWidth;l.classList.add('hit');if(G.lives<=0){G.end();return true}G.say(msg);return false},
 end(){if(G.mode!='play'||G.tut)return;if(MP){bow(tr('탈락!'));return}G.items.out();show('end');endT=0;g.endStart?.()},
 extra(h){if($('extra').innerHTML!==h)$('extra').innerHTML=h}};
const g=build(G);
G.items=createItems({id:def.id,mp:MP,hooks:g.items||{},ui:itemUI(root,store,def.id,{say:s=>G.say(s),sound:k=>sfx[k]?.()})});
const bid=()=>g.rankId?.()||def.id,bk=()=>bestKey(bid(),dk);let dk=MODES[store.get('mode-'+def.id)]?store.get('mode-'+def.id):Object.keys(MODES)[0];
// 난이도를 고르지 않는 게임은 하는 만큼 저절로 어려워진다. far: 그 게임이 얼마나 왔는지(0~1)
let steep=0;const rise=p=>{p=Math.round(cl(p,0,1)*100)/100;if(p!=steep){steep=p;G.D=climb(def.id,p)}};
// 함께 하기에서 내 판이 끝났다. 화면은 앞선 친구를 따라간다
G.bow=bow;function bow(msg){if(G.out)return;G.out=true;G.items.out();MP.finish(G.score,G.t);G.say(msg)}
function hud(){$('score').textContent=Math.floor(G.score).toLocaleString();$('clock').textContent=MP?g.clock?g.clock():tr`${G.out?tr('구경 중, '):''}남은 시간 ${mmss(Math.ceil(MP.left()))}`:(G.D.n+' '+(g.status?.()??mmss(G.t))).trim();const k=G.lives+'';if(def.lives&&shown!==k){shown=k;$('lives').innerHTML=[...Array(def.lives)].map((_,i)=>`<i style="--a:${def.life[0]};--b:${def.life[1]};--r:${def.life[2]}"${i<G.lives?'':' class="off"'}></i>`).join('');$('lives').setAttribute('aria-label',tr`남은 목숨 ${G.lives}개`)}}
function drop(){keys.clear();G.ax=G.az=G.mx=0;G.hold=false;jid=null;jx=jz=0;rest()}
// 조이스틱을 제자리로. fixed인 게임은 늘 같은 자리에 보이고, 아니면 숨긴다
function rest(){$('stick').hidden=!def.fixed;$('knob').style.transform=''}
function show(m){rest3?.stop();G.mode=m;if(m=='pause')rest3?.note(...G.tut?[]:[Math.floor(G.score),+store.get(bk())||0]);if(m!='play'&&m!='pause')intro=0;music.level(m=='play'?1:m=='pause'?.3:.7);if(m!='play')music.drive(1);if(!MP)$('start').hidden=m!='menu';$('hud').hidden=m!='play';$('pausebox').hidden=m!='pause';$('over').hidden=m!='over';if($('tut'))$('tut').hidden=m!='play';drop()}
function clear(){tut?.close();tut=null;G.tut=G.failed=false;ouch=hold=0;G.t=G.score=0;G.lives=def.lives||0;G.shake=0;G.snap=true;endT=0;if(ONE)rise(0);cs.forEach((o,i)=>{o.l=0;cr.setMatrixAt(i,M.makeScale(0,0,0))});G.items.reset(G.D);g.reset()}
function play(){audio();clear();show('play');hud();
 // 처음 한 번은 주인공의 앞모습을 보여주고 뒤로 돌아간다. 누르면 바로 시작한다
 if(g.hero&&!met&&!calm){met=true;intro=SHOW;for(const f of faces)f.was<2&&f.mood(f.was);G.snap=true}else if(!def.opening)G.say(tr('시작!'));document.activeElement?.blur()}
function learn(){audio();clear();G.tut=true;show('play');hud();const touch=matchMedia('(pointer:coarse)').matches;document.activeElement?.blur();tut=tutorial(root,store,def.id,g.tut.map(s=>({...s,text:touch?s.text.replace(/\(또는[^)]*\)/g,''):s.text,begin(){G.failed=false;s.begin?.call(this)}})),play)}
const go=()=>firstTime(store,def.id)?learn():play();
// 결과를 보기 전에 그만두어도 최고 기록은 남긴다
function bank(){if(MP||G.tut||!['play','pause','end'].includes(G.mode))return;const s=Math.floor(G.score);if(s<=(+store.get(bk())||0))return;store.set(bk(),s);dispatchEvent(new CustomEvent('record',{detail:{id:def.id,mode:dk}}));rank.bank?.(bid(),dk,s)}
function finish(){if(MP){show('over');cheer(root,def.id,MP.results(root));$('again').focus({preventScroll:true});return}const s=Math.floor(G.score),b=+store.get(bk())||0,rec=s>b;if(rec){store.set(bk(),s);dispatchEvent(new CustomEvent('record',{detail:{id:def.id,mode:dk}}))}$('dish').textContent=titleOf(def.id,dk,def.ranks,s);$('final').textContent=s.toLocaleString();$('stats').textContent=`${G.D.n?G.D.n+', ':''}${g.stat()}. `+(rec?tr('최고 기록!'):tr`최고 ${b.toLocaleString()}점`);rank.show($('rank'),bid(),dk,s);root.classList.toggle('record',rec);show('over');cheer(root,def.id,{party:rec});$('again').focus({preventScroll:true})}
function pick(k){if(!MODES[k])k='one';dk=k;G.D={k,...MODES[k]};store.set('mode-'+def.id,k);for(const b of $('diff').children)b.setAttribute('aria-pressed',b.dataset.k==k);const b=+store.get(bk())||0;$('dtext').textContent=G.D.d+(b?tr` 최고 ${b.toLocaleString()}점`:'');g.tuned?.()}
function menu(){bank();clear();show('menu');pick(dk)}
// ---- 입력
const keys=new Set();let jid=null,ox=0,oy=0,bx=0,by=0,px=0,jx=0,jz=0;
G.key=(...c)=>c.some(x=>keys.has(x));
const pause=()=>{if(MP)drop();else if(G.mode=='play'||rest3.on)show('pause')};
// 멈춤에서 돌아올 때. 세는 동안 미리 누르고 있던 손가락(early)과 키를 이어받는다. 톡 누르는 게임은 저절로 눌리면 안 되니 손가락은 빼고 이어받는다
let early=null;const rest3=MP?null:createBreak(root,()=>{const k=[...keys],e=early;early=null;show('play');k.forEach(c=>keys.add(c));if(e&&(!g.tap||def.fixed))press(e)},n=>tone(440,440,.09,.2,'triangle'));
const resume=()=>{audio();early=null;G.tut?show('play'):rest3.count()};
const live=()=>G.mode=='play'&&!(MP&&(G.out||MP.time()<0));
const skip=()=>{if(intro>0){intro=0;G.say(tr('시작!'))}};
on('keydown',e=>{if(G.mode=='play')skip();if(/^(Arrow|Space)/.test(e.code)&&G.mode=='play')e.preventDefault();if(e.repeat)return;keys.add(e.code);if(live())g.key?.(e.code);if(G.mode=='play'&&(e.code=='Space'||def.anyKey&&/^(Arrow|Key[WASD])/.test(e.code))){G.hold=true;if(live())def.act?e.code=='Space'&&g.act():g.tap?.()}
 if(MP)return;if(e.code=='KeyP'||e.code=='Escape')G.mode=='play'||rest3.on?pause():G.mode=='pause'&&resume();if(e.code=='Enter'&&e.target.tagName!='BUTTON'&&(G.mode=='menu'||G.mode=='over'))go()});
on('keyup',e=>{keys.delete(e.code);if(e.code=='Space')G.hold=false});on('blur',pause);
document.addEventListener('visibilitychange',()=>document.hidden&&pause(),{signal:off.signal});
$('cv').addEventListener('pointerdown',e=>{if(rest3?.on){early??={pointerId:e.pointerId,pointerType:e.pointerType,clientX:e.clientX,clientY:e.clientY};return}press(e)});
function press(e){if(G.mode=='end'){if(endT>1)endT=Math.max(endT,def.endLen);return}if(G.mode!='play')return;audio();skip();if(jid!==null){if(def.act&&live())g.act();return}jid=e.pointerId;ox=e.clientX;oy=e.clientY;px=ox;G.hold=true;if(live()){g.tap?.();g.down?.(e)}if(def.fixed){/* 조이스틱을 바로 누르면 가운데에서, 다른 곳을 누르면 그 자리에서부터 민 만큼 */const r=$('stick').getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;if(Math.hypot(ox-x,oy-y)<r.width*.65){ox=x;oy=y}bx=ox;by=oy;push(e)}else if(def.stick&&!G.out){const s=$('stick');s.hidden=false;s.style.left=ox+'px';s.style.top=oy+'px';$('knob').style.transform=''}}
on('pointermove',e=>{if(early?.pointerId===e.pointerId){early.clientX=e.clientX;early.clientY=e.clientY}if(e.pointerId!==jid)return;if(live())g.move?.(e);G.mx+=(e.clientX-px)/Math.min(innerWidth,560);px=e.clientX;if(def.stick)push(e)});
function push(e){let x=e.clientX-ox,y=e.clientY-oy;const l=Math.hypot(x,y),k=l>48?48/l:1;if(def.follow&&l>48){ox+=x*(1-k);oy+=y*(1-k);/* 늘 보이는 조이스틱은 가운데가 조금만 따라온다. 많이 따라오면 손가락은 아직 오른쪽인데 왼쪽으로 돌아 버린다 */if(def.fixed){ox=cl(ox,bx-14,bx+14);oy=cl(oy,by-14,by+14)}else{$('stick').style.left=ox+'px';$('stick').style.top=oy+'px'}}x*=k;y*=k;jx=l<7?0:x/48;jz=l<7?0:y/48;$('knob').style.transform=`translate(${x}px,${y}px)`}
for(const n of['pointerup','pointercancel'])on(n,e=>{if(early?.pointerId===e.pointerId)early=null;if(e.pointerId===jid){g.up?.(e);jid=null;jx=jz=0;G.hold=false;rest()}});if(def.fixed)$('stick').classList.add('fixed');
if(MP)multiUI(root,back,leave);attachGuide(root,def.id,!!MP);if(!MP){$('play').onclick=$('again').onclick=go;$('lesson').onclick=learn;$('pause').onclick=pause;$('resume').onclick=resume;
$('diff').innerHTML=Object.entries(MODES).map(([k,m])=>`<button data-k="${k}">${m.n}</button>`).join('');if(ONE){$('diff').hidden=true;$('over').querySelector('[data-menu]').textContent=tr('처음으로')}$('diff').onclick=e=>{const k=e.target.dataset.k;if(k)pick(k)};
root.querySelectorAll('[data-menu]').forEach(b=>b.onclick=menu);root.querySelectorAll('[data-home],#back').forEach(b=>b.onclick=()=>b.id=='back'&&g.stepBack?.()||home())}
const wave=()=>$('wave').setAttribute('d',muted?'M17 9l5 6M22 9l-5 6':'M17 9q2 3 0 6M20 7q3 5 0 10');wave();
$('mute').onclick=()=>{muted=!muted;store.set('tofu-mute',muted?1:0);music.refresh();if(master)master.gain.value=muted?0:.5;wave();$('mute').blur()};
// ---- 반복
function step(dt){G.clock+=dt;ouch-=dt;
 if(G.mode=='play'){const k=(...c)=>c.some(x=>keys.has(x))?1:0;let x=jx+k('ArrowRight','KeyD')-k('ArrowLeft','KeyA'),z=jz+k('ArrowDown','KeyS')-k('ArrowUp','KeyW');const l=Math.max(1,Math.hypot(x,z));G.ax=x/l;G.az=z/l;
  if(!G.tut){G.t+=dt;if(ONE)rise(g.far?.()??G.t/80);const[fast=1,hot=false]=g.tempo?.()||[];music.drive((1+Math.min(.22,G.t*.0018))*fast,hot);G.items.step(dt)}g.step(dt);if(G.tut)tut?.step(dt)}
 else if(G.mode=='menu')g.idle?.(dt);
 else if(G.mode=='end'||G.mode=='over'){endT+=dt;g.ending(endT,dt);if(G.mode=='end'&&endT>=def.endLen)finish()}
 crumbs(dt)}
let lift=0;const cp=new T.Vector3(),look=new T.Vector3(),v=new T.Vector3();
// 오래 버티면 시간이 흐른다: def.times의 차례대로 빛과 배경색이 천천히 바뀐다
let base=null,past=-1;const ca=new T.Color();function dusk(){if(!def.times)return;const t=G.mode=='menu'?0:g.time?.()??G.t;if(Math.abs(t-past)<.05)return;past=t;base??={sun:sun.color.clone(),si:sun.intensity,hi:hemi.intensity,hc:hemi.color.clone(),e:S.environmentIntensity,bg:S.background.clone(),fog:S.fog?.color.clone()};
 sun.color.copy(base.sun);hemi.color.copy(base.hc);S.background.copy(base.bg);S.fog?.color.copy(base.fog);let a=1,b=1,c=1;for(const q of def.times){const k=ease(seg(t,q.at,q.at+(q.for||9)));if(!k)continue;sun.color.lerp(ca.set(q.sun),k);if(q.sky)hemi.color.lerp(ca.set(q.sky),k);S.background.lerp(ca.set(q.bg),k);S.fog?.color.lerp(ca,k);a+=((q.k??1)-a)*k;b+=((q.env??1)-b)*k;c+=((q.hemi??1)-c)*k}sun.intensity=base.si*a;S.environmentIntensity=base.e*b;hemi.intensity=base.hi*c}
function camera(dt){let c=g.camera(G.mode,dt);if(intro>0&&G.mode=='play'){const[x,y,z,a=0,r=3.6]=g.hero(),u=ease(seg(1-intro/SHOW,.42,1)),ea=Math.atan2(c[0]-x,c[2]-z),er=Math.hypot(c[0]-x,c[2]-z),R0=r*Math.min(1.5,G.wide),A=a+(ea-a)*u,Q=R0+(er-R0)*u,m=(p,q)=>p+(q-p)*u;c=[x+Math.sin(A)*Q,m(y+R0*.22,c[1]),z+Math.cos(A)*Q,m(x,c[3]),m(y,c[4]),m(z,c[5])];G.snap=true}
 const f=G.snap?1:1-Math.exp(-dt*(def.camSpeed||6));G.snap=false;cp.lerp(v.set(c[0],c[1],c[2]),f);look.lerp(v.set(c[3],c[4],c[5]),f);cam.position.copy(cp);if(G.shake>0&&!calm){cam.position.x+=rnd(-1,1)*G.shake*.3;cam.position.y+=rnd(-1,1)*G.shake*.3}G.shake=Math.max(0,G.shake-dt*1.6);cam.lookAt(look);
 // 결과 카드가 가리지 않게 요리를 옆이나 위로 옮긴다
 const w=innerWidth,h=innerHeight;
 // 아래쪽 안내 카드가 캐릭터를 가리는 게임(tipLift)은 카드가 떠 있는 동안 장면을 살짝 올린다
 if(def.tipLift)lift+=((G.mode=='play'&&G.tall&&$('tip')&&!$('tip').hidden?1:0)-lift)*(1-Math.exp(-dt*7));if(G.mode=='over')w>=800?cam.setViewOffset(w,h,w*.23,0,w,h):cam.setViewOffset(w,h,0,h*.28,w,h);else if(G.mode=='menu'&&g.menuShift){const[x,y]=g.menuShift(w,h);cam.setViewOffset(w,h,x,y,w,h)}else if(G.mode=='menu'&&w<800)cam.setViewOffset(w,h,0,h*.13,w,h);else if(lift>.002)cam.setViewOffset(w,h,0,h*def.tipLift*lift,w,h);else cam.clearViewOffset();
 const f0=g.focus?.()||0,[fx,fy,z]=Array.isArray(f0)?f0:[0,L?G.lift:0,f0];def.sunAt?sun.position.set(fx+def.sunAt[0],fy+def.sunAt[1],z+def.sunAt[2]):L?sun.position.set(fx-8*L.k,fy+13*L.k,z+5.5*L.k):sun.position.set(fx-6,fy+15,z+8);sun.target.position.set(fx,fy,z)}
let draws=2;function size(){draws=2;const w=innerWidth,h=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,sharp));R.setSize(w,h,false);cam.aspect=w/h;G.wide=cl(1.15/cam.aspect,1,1.8);G.tall=cam.aspect<.8;cam.updateProjectionMatrix();G.snap=true}
on('resize',size);size();
const Q=L&&createQuality(store,q=>{sharp=[most(0),1.6,1.25][q];L.level(q);if(q){film?.dispose();film=null}g.level?.(q);const s=G.snap;size();G.snap=s});
if(L&&def.film&&!Q.level)film=createFilm(R,def.film);
// 함께 하기: 모두 같은 시각에 같은 1/60초를 진행한다
function together(dt){const T=MP.time();G.part=null;
 if(G.mode=='play'){MP.hud(root,def.multi.how||def.how);if(T<0){G.clock=T;G.mx=0;g.pose?.()}else{let n=MP.steps();if(n&&!G.t){G.clock=0;G.say(tr('시작!'))}while(n-->0)step(1/60);G.part=MP.part(dt);
   if(!G.out){if(MP.away)bow(tr('자리를 비웠어요'));else if(MP.timeUp())bow(tr('시간 끝!'));else if(MP.won())bow(tr('끝까지 버텼어요!'))}
   if(!G.out)MP.send(G.score,def.lives?G.lives:-1,g.net());else if(MP.over()){G.items.out(true);show('end');endT=0;g.endStart?.()}}hud()}
 else step(dt);
 G.rivals?.frame(dt,G.mode=='play')}
// 일시정지 중에는 두 장만 그리고 쉰다. 화면 크기나 화질이 바뀌면(size) 다시 그린다
const due=createPace();function frame(n){if(dead)return;requestAnimationFrame(frame);if(!due(n))return;if(MP||G.mode!='pause')draws=2;else if(draws--<=0){draws=0;last=n;return}let dt=Math.min(.05,(n-last)/1000||0);Q?.frame(n-last);last=n;if(MP||G.mode!='pause'){G.live?.(dt);G.crowd?.live(dt,g.watch?.())}dusk();if(hold>0&&G.mode=='play'){hold-=dt;dt*=.12}if(intro>0&&G.mode=='play'){intro-=dt;if(intro<=0)G.say(tr('시작!'))}else if(MP)together(dt);else if(G.mode!='pause'){const k=Math.ceil(dt/.017)||1;for(let i=0;i<k;i++)step(dt/k);if(G.mode=='play')hud()}camera(dt);g.render?g.render(R,S,cam):film?film.render(S,cam):R.render(S,cam)}
if(MP){dk=MP.mode;G.D={k:dk,...MODES[dk]};clear();show('play');hud()}else{pick(dk);menu()}requestAnimationFrame(frame);
window.mini={G,g,Q,step,pick,play,learn,def,MP,get endT(){return endT},get tutI(){return tut?.i}};
return{snapshot:()=>null,board:bid,
// 준비 화면 없이 바로 시작한다(js/peek.js). learn이면 조작 연습부터
begin:how=>how=='learn'?learn():go(),
// 휴대폰의 뒤로 가기를 처음 누르면 나가지 않고 잠깐 멈춘다
hold(){if(G.mode=='menu')return!!g.stepBack?.();if(G.mode!='play'&&!rest3?.on)return false;show('pause');return true},destroy(){bank();rest3?.stop();dead=true;delete root.dataset.game;MP?.close();off.abort();root.classList.remove('tutoring','multi','record');root.style.background='';AC?.close().catch(()=>{});S.traverse(o=>{o.geometry?.dispose();for(const m of[].concat(o.material||[])){m.map?.dispose();m.bumpMap?.dispose();m.dispose()}});film?.dispose();L?.dispose();g.dispose?.();R.dispose();R.forceContextLoss();delete window.mini}};
}
