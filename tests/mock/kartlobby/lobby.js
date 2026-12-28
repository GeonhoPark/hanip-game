// 한입 카트 로비 시안. 고른 것은 이 기기에만 기억한다
import * as T from './vendor/three.module.min.js';
import {createLook} from './js/look.js';
import {CAST} from './games/kart/garage.js';
import {put,cy,tor,brick,fuse,sp} from './games/kart/clay.js';
import * as X from './games/kart/props.js';
import {P} from './games/kart/track.js';
import {createRides,RIDES} from './rides.js';
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MODES=[{id:'item',name:'아이템전',tip:'꾸러미를 먹고 고추와 완두콩으로 뒤집어요'},{id:'speed',name:'스피드전',tip:'아이템 없이, 미끄럼으로 부스터를 모아요'},{id:'time',name:'기록 재기',tip:'혼자 달려서 내 최고 기록에 도전해요'}];
const line=P.filter((_,i)=>i%12==0).map(p=>[p.x*.36+50,p.z*.36+50]),path=l=>'M'+l.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z';
const MAPS=[{id:'picnic',name:'소풍 식탁',tip:'넓고 시원한 첫 코스',hard:1,laps:2,best:'0:51.5',d:path(line)},
 {id:'ice',name:'빙수 산',tip:'얼음길이라 잘 미끄러져요',hard:2,laps:2,best:'',d:'M20 74C10 52 34 50 30 32C26 14 50 10 58 24C66 38 50 44 60 54C70 64 78 44 88 56C96 70 84 86 66 82C48 78 34 92 20 74Z'},
 {id:'kitchen',name:'한밤의 부엌',tip:'좁은 길과 급한 굽이',hard:3,laps:3,best:'',d:'M14 26C14 12 34 12 40 22C46 34 58 32 62 20C68 8 88 14 86 30C84 46 64 42 62 54C60 66 86 62 86 76C86 90 62 88 54 76C46 64 40 88 24 84C10 80 14 62 26 58C40 54 14 44 14 26Z'}];
const STATS=['속도','가속','회전','미끄럼'],COLORS=['#ff4b3a','#ff9d2e','#ffd02e','#22a06b','#2f8cf0','#8a5be0','#f0579a','#fff4dc'],LEVEL=['Easy','Normal','Hard'];
const D={who:'tofu',ride:'box',color:'#ff4b3a',mode:'item',map:'picnic',level:1,hand:0,turn:1,help:1};let st={...D};try{st={...D,...JSON.parse(localStorage.kartlobby||'{}')}}catch{}
const of=(l,id)=>l.find(x=>x.id==id)||l[0],save=()=>{try{localStorage.kartlobby=JSON.stringify(st)}catch{}},cast=CAST.map(([id,name])=>({id,name}));

// ---- 가운데 3D: 소풍 도마 위에서 도는 내 카트
const R=new T.WebGLRenderer({canvas:$('#c'),antialias:true,preserveDrawingBuffer:false}),S=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.5,200),sun=new T.DirectionalLight('#fff',3),hemi=new T.HemisphereLight('#dff2ff','#d8a870',1);
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;sun.position.set(-6,13,9);sun.castShadow=true;S.add(sun,sun.target,hemi);
const L=createLook(R,S,sun,hemi,'kartlobby');S.environmentIntensity=.55;hemi.intensity=.9;sun.intensity=3;L.reach(1.5);
const G={T,look:L,calm,clock:0,mat:(color,o)=>new T.MeshStandardMaterial({color,...o}),group(x=0,y=0,z=0,p=S){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}};
const nG=L.noise(5,6),nW=L.noise(9,4,12);S.background=new T.Color('#58b9f2');S.fog=new T.Fog('#a9dcf5',30,90);
const glossy=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.3,clearcoat:.9,clearcoatRoughness:.1}),matte=new T.MeshStandardMaterial({vertexColors:true,roughness:.8});
const show=([g,m],x,y,z,s=1,r=0)=>{for(const[q,t]of[[g,glossy],[m,matte]])if(q){const o=new T.Mesh(q,t);o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.y=r;o.castShadow=o.receiveShadow=true;S.add(o)}};
{const sky=new T.Mesh(new T.SphereGeometry(95,32,20),new T.MeshBasicMaterial({side:T.BackSide,fog:false,map:L.paint(8,256,(u,v)=>L.blend([226,244,250],[58,160,236],L.st(.5,.72,v)))}));S.add(sky);
 const lawn=new T.Mesh(new T.CircleGeometry(95,64).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:'#fff',roughness:1,map:L.paint(256,256,(u,v)=>{const n=.8+.3*nG(u,v,4);return[122*n,172*n,74*n]},14,14)}));lawn.position.y=-.62;lawn.receiveShadow=true;S.add(lawn);
 for(const[x,z,s]of[[-30,-58,17],[8,-66,22],[38,-54,15]]){const h=new T.Mesh(sp(1,40,20),new T.MeshStandardMaterial({color:'#79b84b',roughness:1}));h.scale.set(s*1.5,s*.62,s);h.position.set(x,-1.5,z);S.add(h)}
 const wood=new T.MeshStandardMaterial({roughness:.5,map:L.paint(512,512,(u,v)=>{const p=Math.floor(u*7),x=u*7-p,n=nW(u,v*.3+p*.37,4),e=Math.min(L.st(0,.03,x),L.st(0,.03,1-x));return L.blend([110,62,28],L.blend([232,176,112],[190,120,58],.5+.5*Math.sin((x*2+n*6)*5)),.3+.7*e)})});
 const top=new T.Mesh(cy(4.2,4.35,.6,80),[new T.MeshStandardMaterial({color:'#c98545',roughness:.6}),wood,wood]);top.position.y=-.3;top.receiveShadow=true;S.add(top);const ring=[];for(let i=0;i<40;i++){const a=i/40*6.28319;ring.push([put(brick(.62,.24,.34,.1),Math.cos(a)*4.22,-.02,Math.sin(a)*4.22,{y:-a+1.57}),i%2?'#fffaf2':'#ff3b3b'])}show([fuse(ring),null],0,0,0);
 show(X.donut(5.6,1.5),0,2.2,-7.6);show(X.strawberry(),-5.9,-.6,-3.6,.75,.4);show(X.strawberry(),6.3,-.6,-4.6,.55,1);show(X.lolly(),7.2,-.6,-7.5,.62,-.3);show(X.lolly('#45b4ff','#f4fbff'),-7.6,-.6,-8,.72,.35);show(X.cane(),5.4,-.6,-9.4,.6);for(const[k,x,z,s]of[[1,-12,-17,1],[2,12.5,-19,1.15],[3,-19,-25,1.3],[1,21,-28,1.4],[2,4,-32,1.2]])show(X.broccoli(k),x,-.7,z,s)}
const make=createRides(G),made=new Map();let kart=null,spin=.6,vel=0,drag=null,pop=1;
function dress(){const key=st.ride+st.who+st.color;if(!made.has(key)){const k=make(st.ride,st.who,st.color);made.set(key,k);if(made.size>12){const[o,v]=made.entries().next().value;S.remove(v.g);made.delete(o)}}const k=made.get(key);if(k==kart)return;if(kart)kart.g.visible=false;kart=k;S.add(k.g);k.g.visible=true;k.look?.('happy');pop=calm?1:0}
let view='lobby',eye=new T.Vector3(0,4.2,14),aim=new T.Vector3(0,1.2,0),went=0;
function size(){const w=innerWidth,h=innerHeight,wide=w>h*1.05;R.setSize(w,h,false);cam.aspect=w/h;const s=$('#screen').getBoundingClientRect(),top=60;
 // 카트가 단추에 가리지 않는 빈자리 한가운데에 오게 한다
 const box=wide?{x:0,y:top,w:s.left,h:h-top}:{x:0,y:top,w,h:s.top-top};cam.fov=2*Math.atan(Math.tan(.279)*h/Math.min(box.h*1.02,box.w*.98))*57.2958;cam.setViewOffset(w,h,w/2-(box.x+box.w/2),h/2-(box.y+box.h/2),w,h)}
$('#c').onpointerdown=e=>{drag=e.clientX;$('#c').setPointerCapture(e.pointerId)};$('#c').onpointermove=e=>{if(drag!=null){vel=(e.clientX-drag)*.012;spin+=vel;drag=e.clientX}};$('#c').onpointerup=$('#c').onpointercancel=()=>drag=null;
let last=0;function tick(t){requestAnimationFrame(tick);const dt=Math.min(.05,(t-last)/1000);last=t;if(document.hidden||view=='entry')return;G.clock+=dt;if(drag==null){vel*=.94;spin+=vel+(calm||went?0:dt*.35)}pop=Math.min(1,pop+dt*3);const e=1+.12*Math.sin(pop*3.14)*(1-pop*.5);if(kart){kart.g.rotation.y=spin;kart.g.scale.setScalar(1.12*e);kart.g.position.y=(1-pop)**2*1.4;if(went){went+=dt;kart.g.rotation.y=spin+=(Math.round(spin/6.28319)*6.28319-spin)*.1;for(const w of kart.wheels)w.rotation.x+=dt*22}else for(const w of kart.wheels)w.rotation.x=0}
 cam.position.lerp(eye,.1);cam.lookAt(aim);cam.updateProjectionMatrix();R.render(S,cam)}
cam.position.copy(eye);

// ---- 화면
const stars=n=>`<span class="hard" aria-label="난이도 ${n}">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`,track=(m,c='')=>`<svg class="track ${c}" viewBox="0 0 100 100" aria-hidden="true"><path d="${m.d}"/><path d="${m.d}"/></svg>`;
const bars=(r,o)=>`<dl class="stats">${STATS.map((s,i)=>`<div><dt>${s}</dt><dd>${[1,2,3,4,5].map(n=>`<i class="${n<=r.stat[i]?'on':''}"></i>`).join('')}<span>${r.stat[i]}</span></dd></div>`).join('')}</dl>`;
let tab='ride';
const V={
 lobby(){const m=of(MODES,st.mode),p=of(MAPS,st.map),r=of(RIDES,st.ride),c=of(cast,st.who);return`<div class="who"><button data-go="garage" data-tab="who"><img src="art/f_${c.id}.webp" alt=""><span><small>캐릭터</small><b>${c.name}</b></span></button><button data-go="garage" data-tab="ride"><img src="art/r_${r.id}.webp" alt=""><span><small>탈것</small><b>${r.name}</b></span></button></div>
  <div class="seg" role="group" aria-label="경주 방식">${MODES.map(x=>`<button data-set="mode" data-v="${x.id}" aria-pressed="${x==m}">${x.name}</button>`).join('')}</div><p class="tip">${m.tip}</p>
  <button class="mapbtn" data-go="maps"><img src="art/${p.id}.webp" alt=""><span><b>${p.name}</b><small>${p.laps}바퀴, ${p.best?'내 기록 '+p.best:'아직 기록 없음'}</small></span>${track(p)}<em>바꾸기</em></button>
  <div class="go"><button class="start" data-go="ready">출발</button><button class="multi" data-say="함께 달리기는 3단계에서 만들 예정이에요">함께<br>달리기</button></div>`},
 garage(){const r=of(RIDES,st.ride);return`<div class="seg" role="group" aria-label="차고">${[['who','캐릭터'],['ride','탈것'],['color','색']].map(([k,n])=>`<button data-tab="${k}" aria-pressed="${tab==k}">${n}</button>`).join('')}</div>${
  tab=='who'?`<div class="pick six">${cast.map(c=>`<button data-set="who" data-v="${c.id}" aria-pressed="${c.id==st.who}"><img src="art/f_${c.id}.webp" alt=""><b>${c.name}</b></button>`).join('')}</div><p class="tip">캐릭터는 모습만 달라요. 달리기 실력은 탈것이 정해요.</p>`:
  tab=='ride'?`<div class="pick four">${RIDES.map(x=>`<button data-set="ride" data-v="${x.id}" aria-pressed="${x==r}"><img src="art/r_${x.id}.webp" alt=""><b>${x.name}</b></button>`).join('')}</div><p class="tip"><b>${r.name}</b> ${r.tip}</p>${bars(r)}`:
  `<div class="dots">${COLORS.map((c,i)=>`<button data-set="color" data-v="${c}" aria-pressed="${c==st.color}" aria-label="색 ${i+1}" style="background:${c}"></button>`).join('')}</div><p class="tip">색은 언제든 공짜로 바꿔요.</p>`}<button class="start slim" data-go="lobby">이걸로 할래요</button>`},
 maps(){return`<div class="cards" tabindex="0">${MAPS.map(m=>`<button data-set="map" data-v="${m.id}" aria-pressed="${m.id==st.map}"><img src="art/${m.id}.webp" alt=""><span class="nm"><b>${m.name}</b>${stars(m.hard)}</span>${track(m,'big')}<span class="tx">${m.tip}</span><span class="tx">${m.laps}바퀴, ${m.best?'내 기록 '+m.best:'아직 기록 없음'}</span></button>`).join('')}</div>
  <div class="seg" role="group" aria-label="상대 실력">${LEVEL.map((n,i)=>`<button data-set="level" data-v="${i}" aria-pressed="${i==st.level}">${n}</button>`).join('')}</div><button class="start slim" data-go="lobby">이 맵에서 달리기</button>`},
 options(){const row=(k,n,l)=>`<div class="opt"><b>${n}</b><div class="seg" role="group" aria-label="${n}">${l.map((x,i)=>`<button data-set="${k}" data-v="${i}" aria-pressed="${i==st[k]}">${x}</button>`).join('')}</div></div>`;return row('hand','미끄럼 단추',['오른쪽','왼쪽'])+row('turn','도는 세기',['살살','보통','세게'])+row('help','길 따라가기 도움',['끄기','켜기'])+`<button class="start slim" data-go="lobby">다 됐어요</button>`},
 ready(){const m=of(MODES,st.mode),p=of(MAPS,st.map);const l=[cast.find(c=>c.id==st.who),...cast.filter(c=>c.id!=st.who)].slice(0,st.mode=='time'?1:6);return`<div class="ready"><img src="art/${p.id}.webp" alt=""><div><b>${p.name}</b><span>${m.name}, ${p.laps}바퀴${st.mode=='time'?'':', '+LEVEL[st.level]}</span></div></div><ul class="grid">${l.map((c,i)=>`<li class="${i?'':'me'}"><img src="art/f_${c.id}.webp" alt=""><b>${i?c.name:'나'}</b></li>`).join('')}</ul><p class="tip">시안은 여기까지예요. 실제로는 이 화면이 2초쯤 보이고 바로 경주가 시작돼요.</p><button class="start slim" data-go="lobby">로비로 돌아가기</button>`},
 entry(){const g=[['tofu','두부 살려!'],['mandu','만두 밀치기'],['pang','한입 팡'],['tok','한입 톡톡'],['chef','셰프는 바로 너!'],['fridge','냉장고 습격']];return`<button class="banner" data-go="lobby"><img src="art/picnic.webp" alt=""><span><b>한입 카트</b><small>차고에서 꾸미고 바로 달려요</small></span><em>들어가기</em></button><h2>다른 게임</h2><div class="list">${g.map(([i,n])=>`<div><img src="art/f_${i}.webp" alt=""><b>${n}</b></div>`).join('')}</div>`}};
const TITLE={lobby:'한입 카트',garage:'차고',maps:'맵 고르기',options:'설정',ready:'출발 준비',entry:'게임'};
function draw(){const el=$('#screen'),x=el.querySelector('.cards')?.scrollLeft;document.body.dataset.view=view;el.innerHTML=V[view]();$('#title').textContent=TITLE[view];$('#back').hidden=view=='entry';$('#back').textContent=view=='lobby'?'나가기':'뒤로';$('#opt').hidden=view!='lobby';const c=el.querySelector('.cards');if(c){if(x!=null)c.scrollLeft=x;else c.querySelector('[aria-pressed=true]').scrollIntoView({inline:'center',block:'nearest'})}dress();size()}
let sayT=0;function say(t){const s=$('#say');s.textContent=t;s.classList.add('on');clearTimeout(sayT);sayT=setTimeout(()=>s.classList.remove('on'),2200)}
function go(v){view=v;went=v=='ready'?.01:0;eye.set(0,v=='garage'?3.4:v=='ready'?1.9:4.2,v=='garage'?12.6:v=='ready'?12:14);draw()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.say)return say(d.say);if(d.tab)tab=d.tab;if(d.go)return go(d.go);if(b.id=='back')return go(view=='lobby'?'entry':'lobby');if(b.id=='opt')return go('options');
 if(d.set){const v=/level|hand|turn|help/.test(d.set)?+d.v:d.v;st[d.set]=v;if(d.set=='ride')st.color=of(RIDES,v).col;save()}const key=d.set?`[data-set="${d.set}"][data-v="${d.v}"]`:d.tab?`[data-tab="${d.tab}"]`:'';draw();if(key)$('#screen '+key)?.focus({preventScroll:true})});
addEventListener('resize',size);new ResizeObserver(size).observe($('#screen'));window.lobby={go,st,draw,turn(v){spin=v;vel=0;went=0},R,S,cam};draw();requestAnimationFrame(tick);
