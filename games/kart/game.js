// 한입 레이스: 음식 친구 여섯이 음식 나라 세 곳을 달리는 경주. 길은 track.js, 풍경은 stage.js와 land_*.js, 카트의 모습은 cars.js에 있다
import {tr} from '../../js/lang.js';
import {createGame,cl} from '../../js/kit.js';
import {ITEMS} from '../../js/items.js';
import {music} from '../../js/music.js';
import {dressed} from '../../js/skins.js';
import {track,roll,wrap,points,CUT} from './track.js';
import {createStage,LANDS} from './stage.js';
import {CAST,RIDES,rideOf} from './garage.js';
import {TRAIL} from './looks.js';
import {createRides,powers} from './rides.js';
import {createLobby} from './lobby.js';
import {createFilm} from '../../js/film.js';
import {createFx,BITS} from './fx.js';
import {tag} from '../../js/rival.js';
import {createNews,follow,packState,readState,OIL,PEA,GONE} from './mates.js';
// 출발: 앞모습을 SHOW초 보여주고 LEAD초를 센다. 드리프트를 누른 채 출발하면 시작 부스터
const mix=(a,b,k)=>a+(b-a)*k,st=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const LAST=10,LEAD=3,SHOW=2.6,ICON=Object.fromEntries(ITEMS.kart.map(x=>[x.id,x]));
export const mount=(root,env)=>createGame(root,env,{id:'kart',title:tr('한입 레이스'),bg:'#9fdcf4',ground:'#cfe0a0',rich:true,endLen:3.2,camSpeed:15,opening:true,stick:true,follow:true,fixed:true,
 // 함께 달리기. 1등이 들어오고 LAST초 뒤에 끝난다
 multi:{limit:300,race:true,how:[tr('조이스틱으로 돌고, 굽은 길에서는 DRIFT!'),tr('1등이 들어오면 10초 안에 결승선을 지나야 해요')]},
 how:[],
 ranks:[[0,tr('도시락 배달')],[2600,tr('골목 배달왕')],[4200,tr('소풍길 단골')],[5200,tr('도마 위의 바람')],[6200,tr('번개 도시락')],[7600,tr('전설의 카트')]]},G=>{
 const{T,S,cam,sfx,tone,hiss,calm,mp:MP}=G,$=s=>root.querySelector(s),store=env.store;cam.near=.3;cam.far=620;G.look?.reach(4);
 const cars=createRides(G),fx=createFx(G);/* 맵마다 다른 색감 */const TONE={picnic:{light:'#fffaf0'},ice:{dark:'#dce8ff',light:'#f8fcff'},kitchen:{dark:'#fff0e4',light:'#fff8ec'},volcano:{dark:'#ffe2dc',light:'#fff2e0',glow:.7},cloud:{dark:'#fbeaff',light:'#fffafc'},galaxy:{dark:'#e6e0ff',light:'#fffaff',glow:.75},sea:{dark:'#d8f4ff',light:'#f6ffff',glow:.6}},filmOf=id=>{film?.dispose();film=G.look&&!G.look.q?createFilm(G.R,TONE[id]):null;if(film&&!calm){film.haze=id=='volcano'?1:0;film.wave=id=='ice'?.3:0}};let film=null,raced=false;
 // ---- 화면 단추와 지도
 const mk=(tag,id,html,label)=>{const e=document.createElement(tag);e.id=id;if(html)e.innerHTML=html;if(label)e.setAttribute('aria-label',label);$('#hud').append(e);return e};
 const map=mk('canvas','kmap'),slide=mk('button','kslide','DRIFT<i><b></b></i>'),item=mk('button','kitem','',tr('아이템 없음')),/* 다음에 쓸 아이템과 순서 바꾸기. 질주전에는 없다 */spare=mk('span','kitem2'),flip=mk('button','kswap','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h14l-4-4M20 16H6l4 4"/></svg>',tr('아이템 순서 바꾸기')),last=mk('div','klast','<small></small><b></b>'),mc=map.getContext('2d');last.hidden=true;last.setAttribute('role','timer');last.firstChild.textContent=tr('남은 시간');map.width=map.height=208;map.setAttribute('aria-hidden','true');slide.type=item.type=flip.type='button';flip.onpointerdown=e=>{e.preventDefault();swap()};flip.onclick=e=>{if(!e.detail)swap()};flip.oncontextmenu=e=>e.preventDefault();
 /* slip: 미끄러진 시간, turned: 반대로 힘껏 민 시간 */let held=false,slip=0,turned=0;slide.onpointerdown=e=>{e.preventDefault();held=true;try{slide.setPointerCapture(e.pointerId)}catch{}};slide.onpointerup=slide.onpointercancel=slide.onlostpointercapture=()=>held=false;item.onpointerdown=e=>{e.preventDefault();useItem(me)};slide.oncontextmenu=item.oncontextmenu=e=>e.preventDefault();item.onclick=e=>{if(!e.detail)useItem(me)};
 // 로비에서 고른 것. 질주전은 아이템 없이 드리프트로 모은 부스터만 쓴다
 // built: 지금 차려 둔 길(맵과 난이도). 난이도마다 길이 달라서 난이도를 바꿔도 새로 차린다
 let turnTo=.75,twist=0,built='';const grade=()=>MP?MP.mode:store.get('mode-kart')||G.D?.k||'easy',lobby=createLobby({root,store,changed(k){if(k=='map')visit(set.map);if(k!='way')reset();hand()},spin(v){turnTo+=v;twist=v},stale:()=>built!=set.map+grade()}),set=MP?Object.assign(lobby.set,MP.roster.find(p=>p.slot==MP.slot).kart,{map:MP.course,way:MP.way}):lobby.set,speed=()=>!G.tut&&set.way=='speed',hand=()=>$('#hud').classList.toggle('lefty',!!set.hand),
  FLAME='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M25 3c3 9 14 13 14 26a15 15 0 0 1-30 0c0-7 4-10 6-15 3 3 4 5 4 8 5-5 7-11 6-19z" fill="#ff6a1c" stroke="#4a1f14" stroke-width="3" stroke-linejoin="round"/><path d="M24 24c1 5 7 7 7 13a7 7 0 0 1-14 0c0-5 5-7 7-13z" fill="#ffd84a"/></svg>';
 // ---- 경주. p: 출발선부터 나아간 거리, d: 길 가운데에서 떨어진 거리
 let N,P,HALF,EDGE,PADS,GIFTS,ROLL,at,dir,spot,locate,mod,grip,icy,CUTS,lift,warp,stage,SEAT,LAND,boxes=[],plan;let K=[],me,rank=[],traps=[],shots=[],time=0,wait=0,shown='',slides=0,ended=0,bot=0,fake=null,tried=[0,0],taught=0;
 // 고른 맵의 길과 풍경을 차린다. plan: 작은 지도의 가운데와 크기
 let bits=BITS.picnic;let over=[];function visit(id){if(music.now.song!=id)music.play(id);stage?.dispose();const W=track(id,grade());built=id+grade();({N,P,HALF,EDGE,PADS,GIFTS,ROLL,at,dir,spot,locate,mod,grip,icy,CUTS,lift,warp}=W);LAND=LANDS[id];bits=BITS[id];filmOf(id);SEAT={...LAND.seat,i:W.mark(LAND.seat.i/track(id).N)};stage=createStage(G,W);if(G.look?.q)stage.level(G.look.q);boxes=stage.gifts.map((g,i)=>({g,wait:0,...GIFTS[i]}));const X=P.map(p=>p.x),Z=P.map(p=>p.z),a=Math.min(...X),b=Math.max(...X),c=Math.min(...Z),d=Math.max(...Z);plan=[(a+b)/2,(c+d)/2,174/Math.max(b-a,d-c)];
  // 다른 길이 머리 위로 지나가는 칸
  over=new Uint8Array(N);const other=[...P.filter((_,j)=>j%4==0),...CUTS.flatMap(q=>q.P.filter((_,j)=>j%4==0))];P.forEach((p,i)=>{if(other.some(q=>q.y>p.y+5&&q.y<p.y+19&&(q.x-p.x)**2+(q.z-p.z)**2<(EDGE+4)**2))over[i]=1})}
 // 지름길 위에 있으면 그 지름길, 거기서의 옆자리. 큰길이면 null과 k.d
 const cut=k=>k.d>CUT/2?CUTS[Math.round(k.d/CUT)-1]:null,beside=k=>k.d-(cut(k)?.base||0),level=(a,b)=>Math.abs(a.y+(a.air||0)-b.y-(b.air||0))<3.5;
 const oilM=G.look?G.look.gloss('#c07a12',{roughness:.06}):G.mat('#c07a12',{roughness:.1}),peaM=G.look?G.look.gloss('#7fd048'):G.mat('#7fd048');
 const made=new Map();visit(set.map);
 function kart(id,color,ride,look=''){const k=dressed(id,store),key=k+color+ride+look;if(!made.has(key))made.set(key,{...cars.build(ride,id,color,k,look),skin:look});return made.get(key)}
 // 함께 달리는 사람의 카트. 같은 차림이 둘이어도 저마다 하나씩이다
 function mate(p){const k=p.kart,key='p'+p.slot;if(!made.has(key))made.set(key,{...cars.build(k.ride,k.who,k.color,p.suit(k.who)||k.who,k.look),skin:k.look,tag:p.slot==MP.slot?null:tag(p)});const c=made.get(key);if(c.tag&&!c.tag.parent){c.tag.material.fog=false;S.add(c.tag)}return c}
 const luck=MP?MP.fork(901+MP.slot*7):()=>G.rand();
 // 차고에서 이것저것 바꿔 보면 쌓이므로, 지금 쓰지 않는 카트는 몇 대만 남기고 치운다
 function sweep(){for(const[k,c]of made){if(made.size<=14)break;if(K.some(x=>x.g==c.g))continue;S.remove(c.g);c.g.traverse(o=>{if(o.isMesh&&o.geometry!=c.wheels[0].children[0].geometry)o.geometry.dispose()});made.delete(k)}}
 // 함께 달릴 상대 다섯. 게임을 열 때마다 새로 뽑고, 다시 달려도 그대로다(카트를 새로 만드느라 멈칫하지 않게)
 const pals=[...CAST];for(let i=pals.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pals[i],pals[j]]=[pals[j],pals[i]]}
 function grid(){for(const c of made.values())c.g.visible=false;for(const t of traps)S.remove(t.o);for(const s of shots)S.remove(s.o);traps=[];shots=[];first=0;if(MP)return crew();const l=pals.filter(c=>c[0]!=set.who).slice(0,5);l.push(CAST.find(c=>c[0]==set.who));
  K=l.map(([id,name,col],n)=>{const i=-Math.round(5+n*4.2),d=n%2?4.2:-4.2,q=spot(i,d),ride=n==5?set.ride:RIDES[n%4].id,c=kart(id,n==5?lobby.color():col,ride,n==5?set.look:'');c.g.visible=true;c.g.scale.setScalar(1);c.look?.('idle');return{...c,id,name,me:n==5,i,p:i,d,x:q.x,y:q.y,z:q.z,h:dir(i).h,m:dir(i).h,up:0,v:0,steer:0,drift:0,charge:0,boost:0,spin:0,safe:0,guard:0,item:'',next:'',hold:0,lane:(n-2)*1.9,skill:n*.01-.02,end:0,yaw:0,hop:0,pow:powers(rideOf(ride)),fuel:0,tank:0}});me=K[5];sweep();rank=[...K];for(const b of boxes){b.wait=0;b.g.visible=!speed()}for(const k of K)pose(k,0)}
 // 출발선: 자리는 모두 같은 난수로 섞는다
 function crew(){const l=[...MP.roster].sort((a,b)=>a.slot-b.slot),r=MP.fork(5);for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}
  K=l.map((p,n)=>{const i=-Math.round(5+n*4.2),d=n%2?4.2:-4.2,q=spot(i,d),c=mate(p),mine=p.slot==MP.slot;c.g.visible=true;c.look?.('idle');return{...c,id:p.kart.who,i0:i,name:p.nick,slot:p.slot,paint:p.color,me:mine,far:!mine,fresh:true,turn:0,i,p:i,d,x:q.x,y:q.y,z:q.z,h:dir(i).h,m:dir(i).h,up:0,v:0,steer:0,drift:0,charge:0,boost:0,spin:0,safe:0,guard:0,item:'',next:'',hold:0,lane:(n%4-1.5)*2,skill:0,end:0,yaw:0,hop:0,pow:powers(rideOf(p.kart.ride)),fuel:0,tank:0}});me=K.find(k=>k.me);rank=[...K];for(const b of boxes){b.wait=0;b.g.visible=!speed()}for(const k of K)pose(k,0)}
 // 출발까지 남은 시간. 다 세었거나 배우는 중이면 0
 let beat=9;const left=()=>G.tut||G.mode!='play'?0:MP?Math.max(0,-MP.time()):wait,press=()=>held||G.key('ShiftLeft','ShiftRight');
 function count(dt){const l=left(),n=Math.ceil(l),on=l>0&&l<=LEAD;if(n<beat&&on){if(!MP)G.say(String(n));tone(440,440,.15,.3,'triangle')}beat=n;$('#hud').classList.toggle('show',l>LEAD);slide.classList.toggle('ready',on);if(l>0)slide.classList.toggle('on',on&&press());if(on&&press())for(const a of[-1.08,1.08])if(R()<dt*(l<1?60:18)){const s=Math.sin(me.h),c=Math.cos(me.h);fx.puff(me.x-s*1.2+c*a,me.y+.2,me.z-c*1.2-s*a,{vx:-s*3+j(2),vy:1+R(),vz:-c*3+j(2),s:.5,e:2,life:.6,a:.4,c:LAND.smoke});if(l<1)fx.puff(me.x-s*1.4+c*a,me.y+.25,me.z-c*1.4-s*a,{vx:-s*5+j(4),vy:2+R()*3,vz:-c*5+j(4),g:12,s:.2,e:.05,life:.4,a:1,add:1,c:'#ff7a1a',hot:1.7})}}
 // 출발하는 순간. 상대도 가끔 시작 부스터에 성공한다
 function launch(){slide.classList.remove('ready','on');tone(880,880,.4,.35,'triangle');if(!MP)for(const k of K)if(!k.me&&G.rand()<.3)k.boost=.8;if(press()){me.boost=1.5;G.say(tr('시작 부스터!'));hiss(500,3200,.5,.4);tone(400,1200,.25,.3,'triangle')}else G.say(tr('출발!'))}
 function reset(){if(built!=set.map+grade())visit(set.map);held=false;grid();time=0;wait=G.tut||MP?0:LEAD+SHOW;beat=9;G.snap=true;shown='';slides=ended=bot=0;fake=null;tried=[0,0];taught=0;hand();if(G.tut){for(const k of K)if(!k.me)k.g.visible=false}G.snap=true;ch=null;fx.clear();hud(true)}
 const solo=()=>G.tut?[me]:K,laps=()=>G.D.laps||2,full=()=>N*laps(),place=(p,d,y=0)=>{const i=Math.floor(p);return spot(i,d,y).lerp(spot(i+1,d,y),p-i)};
 // ---- 친구들과 주고받기. first: 첫 사람이 들어온 시각
 let first=0;const news=MP&&createNews((slot,e)=>{const by=K.find(k=>k.slot==slot);if(!by)return;const old=cl(time-e.t,0,30);
  if(e.kind==OIL&&traps.length<60)spill(by,e.a,e.b,.4-old,25-old,slot+':'+e.id);
  if(e.kind==PEA&&shots.length<40){const to=K.find(k=>k.slot==e.c);shots.push({o:G.add(G.sph(.75,22),peaM),by,i:e.a+62*old,d:e.b,l:3.2-old,to,id:slot+':'+e.id});if(to==me&&!me.end){G.say(tr('뒤에서 완두콩!'));tone(1200,900,.12,.3,'square')}}
  if(e.kind==GONE)drop(e.a+':'+e.b)});
 if(MP){MP.leap=CUT/2;MP.rank=()=>[...rank].sort((a,b)=>!!a.away-!!b.away).map(k=>k.slot);MP.onMove=(slot,v)=>news.read(slot,v);MP.label=(s,t)=>s>=full()?Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0'):'RETIRE';MP.retired=s=>s<full()}
 function drop(id){for(const l of[traps,shots])for(const q of l)if(q.id==id){q.l=0;G.spray(q.o.position.x,q.o.position.y+.5,q.o.position.z,6,l==traps?'#e0a22a':'#7fd048',4,q.o.position.y-.5)}}
 function gone(q){if(!MP||!q.id)return;const[s,n]=q.id.split(':').map(Number);news.tell(GONE,s,n,0,time);MP.push()}
 function spill(by,p,d,t,l,id){const q=place(p,d,.08),o=G.add(G.cyl(1.7,1.7,.06,26),oilM,q.x,q.y,q.z,S,false);traps.push({o,by,t,l,id})}
 // 친구의 카트를 받은 소식대로 움직인다. 들어온 친구는 이 기기가 알아서 달리게 하고, 나간 친구는 치운다
 function mirror(k,dt){const r=MP.res(k.slot);if(r&&!k.end&&r.score>=full()){k.end=r.t;k.p=Math.max(k.p,full());k.far=false;k.boost=k.charge=k.drift=0;k.h=k.m=dir(k.i).h;Object.assign(k,(({x,y,z})=>({x,y,z}))(place(k.p,k.d)));lead(k);return}
  const s=MP.sample(k.slot),raw=MP.raw(k.slot),out=MP.gone(k.slot)&&!r;k.g.visible=!out;k.away=out;if(!s||s.length<6||out)return;follow(k,s,MP.lag,dt);if(r)k.p=Math.min(k.p,r.score+1);const q=place(k.p,k.d),i=Math.floor(k.p),f=dir(i,k.d),b=readState(raw[5]);Object.assign(k,{x:q.x,y:q.y,z:q.z,i,up:f.up,h:f.h+k.turn,m:f.h+k.turn,boost:b.boost,guard:b.guard,hot:b.hot,charge:b.charge});if(b.drift&&!k.drift)k.hop=.5;k.drift=b.drift;if(b.spinning){if(!k.was){k.spin=1.1;G.spray(k.x,k.y+1.5,k.z,12,'#ffd23f',6,k.y)}else k.spin=Math.max(.02,k.spin-dt)}else k.spin=0;k.was=b.spinning}
 // 누가 처음 들어오면 남은 시간을 센다
 function lead(k){if(first&&first<=k.end)return;const news=!first;first=k.end;if(news&&!k.me&&!me.end&&!G.out)G.say(tr`${k.name} 님 도착!`)}
 const rest=()=>Math.max(0,Math.min(MP.left(),first?Math.min(LAST,first+LAST-time):1e9)),order=(a,b)=>a.end&&b.end?a.end-b.end:a.end?-1:b.end?1:b.p-a.p;
 // 아직 달리는 사람에게 남은 시간을 1초마다 크게 보여주고 소리로 알린다. 함께 달리기가 끝나는 마지막 10초에도 센다
 let told=0;function tick(){const r=MP&&G.mode=='play'&&!G.out&&!me.end?rest():99,n=r>0&&r<=LAST?Math.ceil(r):0;if(n==told)return;told=n;last.hidden=!n;if(!n)return;last.classList.toggle('hot',n<4);const b=document.createElement('b');b.textContent=n;last.lastChild.replaceWith(b);tone(n<4?880:620,n<4?880:620,n<4?.16:.09,.28,'triangle')}
 function swap(){if(speed()||!me.next||G.mode!='play')return;[me.item,me.next]=[me.next,me.item];tone(520,780,.08,.22,'triangle')}
 function useItem(k){if(MP&&(G.out||MP.time()<0))return;if(speed()){if(k.tank<1||k.spin>0||wait>0||G.mode!='play'&&k.me)return;k.tank--;k.boost=Math.max(k.boost,1.6);k.hold=1;if(k.me)sfx.power();return}const it=k.item;if(!it||k.spin>0||wait>0||G.mode!='play'&&k.me)return;k.item=k.next;k.next='';k.hold=1+G.rand()*(G.D.use||2)*1.5;if(k.me)taught++;
  if(it=='chili'){k.boost=Math.max(k.boost,1.7);k.hot=1.7;if(k.me)sfx.power()}
  if(it=='lid'){k.guard=6;if(k.me)tone(520,1040,.25,.3,'triangle')}
  if(it=='oil'){if(MP){const q=locate(k.x-Math.sin(k.h)*4,k.z-Math.cos(k.h)*4,k.i,10,18,k.d),n=news.tell(OIL,q.p,q.d,0,time);spill(k,q.p,q.d,.4,25,k.slot+':'+n);MP.push()}else{const o=G.add(G.cyl(1.7,1.7,.06,26),oilM,k.x-Math.sin(k.h)*4,k.y+.08,k.z-Math.cos(k.h)*4,S,false);traps.push({o,by:k,t:.4,l:25})}if(k.me)sfx.plop()}
  if(it=='pea'){const o=G.add(G.sph(.75,22),peaM),q={o,by:k,i:k.i+3,d:k.d,l:3.2};if(MP){/* 던지는 사람이 바로 앞 친구를 노린다. 맞았는지는 그 친구의 기기가 정한다 */q.to=K.filter(x=>x!=k&&!x.away&&!x.end&&wrapN(x.p-k.p)>1&&wrapN(x.p-k.p)<75).sort((a,b)=>wrapN(a.p-k.p)-wrapN(b.p-k.p))[0];q.id=k.slot+':'+news.tell(PEA,q.i,q.d,q.to?.slot??-1,time);MP.push()}shots.push(q);if(k.me)tone(300,900,.15,.3,'triangle')}}
 function hit(k){if(k.guard>0){k.guard=0;G.spray(k.x,k.y+2,k.z,10,'#bfe8ff',6,k.y);if(k.me)tone(1200,900,.25,.4,'triangle');return}if(k.spin>0||k.safe>0||k.end)return;k.spin=1.1;k.boost=k.drift=k.charge=0;G.spray(k.x,k.y+1.5,k.z,12,'#ffd23f',6,k.y);if(k.me){G.say(tr('빙글!'));sfx.bad();if(!calm)G.shake=.5}}
 function free(k){const c=k.charge;k.drift=k.charge=0;if(c<=.65)return;k.boost=Math.max(k.boost,c>1.5?1.35:.75);if(k.me){slides++;tone(400,1200,.2,.3,'triangle');hiss(600,3000,.35,.3)}}
 // 상대의 운전. bot이 켜져 있으면 나도 이것으로 달린다
 function pilot(k,dt){const c=cut(k),t=spot(Math.round(k.i+(9+k.v*.3)*(c?(c.b-c.a)/c.L:1)),c?c.base:cl(k.lane,-5,5)*HALF/7.4),w=wrap(Math.atan2(t.x-k.x,t.z-k.z)-k.h-(grip?wrap(k.m-k.h)*.6:0));k.lane+=Math.sin(time*.5+k.skill*900)*dt*1.2;for(const o of traps)if(Math.hypot(o.o.position.x-t.x,o.o.position.z-t.z)<6)k.lane+=dt*9*(k.lane>0?-1:1);for(const r of ROLL){const l=wrapN(r.i-mod(k.i));if(l>2&&l<48){const q=roll({EDGE},r,time+l/Math.max(9,k.v)).d*7.4/HALF;if(Math.abs(k.lane-q)<2.8)k.lane+=dt*(k.lane>q?12:-12)}}k.lane=cl(k.lane,-5,5);
  const bend=c?0:wrap(dir(Math.round(k.i+17+k.v*.3)).h-dir(k.i).h);if(!k.drift&&Math.abs(bend)>.62&&k.v>26&&k.spin<=0)k.drift=-Math.sign(bend);if(k.drift&&(Math.abs(bend)<.25||k.charge>1.7))k.me?free(k):(k.drift=k.charge=0);
  if(k.tank&&(k.hold-=dt)<0&&!k.drift&&k.boost<=0&&Math.abs(bend)<.4)useItem(k);if(k.item&&(k.hold-=dt)<0){if(k.item!='pea'||rank.indexOf(k)>0)useItem(k);else k.hold=2}return cl(-w*3.2,-1,1)}
 function drive(k,dt){const hand=k.me&&!bot&&!k.end&&G.mode=='play'&&!G.out;let s;
  if(hand){s=fake?fake.x:cl(G.ax*[.72,1,1.3][set.turn],-1,1);const d=fake?fake.d:press();if(d&&!k.drift&&Math.abs(s)>.25&&k.v>17&&k.spin<=0){k.drift=Math.sign(s);k.hop=.5;sfx.hop()}if(k.drift&&!d)free(k);
   // 누르는 순간 조이스틱이 아직 반대쪽이면 반대로 미끄러진다. 막 시작했으면 바로, 미끄러지는 중이면 반대로 힘껏 밀고 있을 때 민 쪽으로 바꾼다(살짝 미는 것은 넓게 돌기)
   if(k.drift){slip+=dt;const back=-s*k.drift;turned=back>.55?turned+dt:0;if(slip<.35&&back>.25||turned>.16){k.drift=-k.drift;k.hop=.35;turned=0;slip=0;sfx.hop()}}else slip=turned=0;if(s>.4)tried[1]+=dt;if(s<-.4)tried[0]+=dt}else s=pilot(k,dt);
  k.steer+=(s-k.steer)*Math.min(1,dt*9);const D=G.D,pw=k.pow,rub=k.me?1:cl(1+(me.p-k.p)*.0014,.9,1.1);let top=(D.top||34)*(k.me?1:((D.foe||.95)+k.skill+(grip?.03:0))*rub)*(k.end?.6:1)*pw.top;const c=cut(k),out=!c&&Math.abs(k.d)>HALF+.8;if(out&&k.boost<=0)top*=.55;if(k.boost>0){k.boost-=dt;top*=1.36}
  if(k.spin>0){k.spin-=dt;top=6;if(k.spin<=0)k.safe=1.5}k.safe-=dt;k.guard-=dt;k.v+=(top-k.v)*Math.min(1,dt*(k.v>top?2.6:k.boost>0?3.4:1.15*pw.go));
  let turn=k.drift?k.drift*1.12+k.steer*.72:k.steer*1.5;turn*=pw.turn*(k.air>1?.5:1);if(k.spin>0)turn=0;k.h-=turn*Math.min(1,k.v/15)*dt;
  // 손을 떼거나 살짝만 밀면 길을 따라가게 도와준다
  if(hand&&set.help&&!k.drift&&k.spin<=0){const e=1-Math.min(1,Math.abs(s)*1.3);k.h+=e*(wrap(dir(k.i+(grip?15:6),k.d).h-k.h)*Math.min(1,dt*3.2)+cl(beside(k)*.22/(c?c.half:HALF),-.2,.2)*dt*(grip?5:2))}
  // 얼음 위에서는 바라보는 쪽보다 늦게 따라가서 옆으로 미끄러진다
  if(grip)k.m+=wrap(k.h-k.m)*Math.min(1,dt*grip*(icy(k.i)?.45:1));else k.m=k.h;k.x+=Math.sin(k.m)*k.v*dt;k.z+=Math.cos(k.m)*k.v*dt;Object.assign(k,locate(k.x,k.z,k.i,10,18,k.d));const f=dir(k.i,k.d),D0=beside(k),wall=cut(k)?cut(k).half-.7:EDGE-.8;
  if(Math.abs(D0)>wall){const o=D0-Math.sign(D0)*wall;k.x+=f.z*o;k.z-=f.x*o;k.d-=o;k.h+=wrap(f.h-k.h)*Math.min(1,dt*7);k.m+=wrap(f.h-k.m)*Math.min(1,dt*9);k.v*=1-dt*1.4}
  if(k.drift&&k.spin<=0){const c=k.charge;k.charge+=dt*pw.slip;if(speed()&&k.tank<2&&(k.fuel+=dt*.36*pw.slip)>=1){k.tank++;k.fuel=k.tank<2?k.fuel-1:0;k.hold=.4+G.rand();if(k.me){G.say(tr('부스터!'));tone(660,1320,.18,.3,'triangle')}}if(k.me)for(const q of[.65,1.5])if(c<q&&k.charge>=q)tone(q>1?880:660,q>1?1100:800,.1,.25,'triangle')}
  const m=mod(k.i);for(const q of PADS)if(Math.abs(m-q.i)<3.6&&Math.abs(k.d-q.d)<q.w+1){if(k.me&&k.boost<.3){hiss(500,3200,.4,.4)}k.boost=Math.max(k.boost,.8)}
  // 굴 속에서는 누구나 쑥 빨려 들어간다
  if(k.d<CUT/2&&warp(k.i)){k.boost=Math.max(k.boost,.25);if(k.me&&!k.suck){tone(180,900,.9,.3,'sine');hiss(300,2600,.9,.35)}k.suck=true}else k.suck=false;
  if(!speed()&&!(MP&&(!k.me||G.out)))for(const q of boxes)if(q.wait<=0&&Math.abs(wrapN(m-q.i))<4&&Math.hypot(q.g.position.x-k.x,q.g.position.z-k.z)<2.4){q.wait=5;q.g.visible=false;G.spray(k.x,k.y+1.5,k.z,8,'#a88bff',5,k.y);if(!k.next){const n=rank.indexOf(k),l=n<1?['oil','lid','oil']:n<3?['pea','oil','chili','lid']:['chili','pea','chili'];const it=l[Math.floor(luck()*l.length)];if(k.item)k.next=it;else{k.item=it;k.hold=.8+G.rand()*(G.D.use||2)*1.5}if(k.me){G.say(ICON[it].name+'!');sfx.good()}}}
  if(!k.end&&!G.tut&&!(MP&&(G.out||!k.me))&&k.p>=N*laps()){k.end=time;if(MP){lead(k);G.score=full();const n=K.filter(x=>x.end&&x.end<=time).length;n<3?sfx.win():sfx.good();G.bow(tr`${n}등!`);MP.push()}else if(k.me){const T=lobby.timeKey(G.D.k),was=+store.get(T);if(!was||time<was)store.set(T,time.toFixed(2));const n=rank.indexOf(k);G.say(tr`${n+1}등!`);G.score=score()+points(n,time,laps(),slides,N);n<3?sfx.win():sfx.good();ended=1.1}}}
 const wrapN=d=>d-Math.round(d/N)*N,score=()=>MP?cl(Math.floor(me.p),0,full()-1):Math.max(0,Math.floor(Math.min(me.p,N*laps())));
 function pose(k,dt){const air=lift(k.p,k.d);if(k.me&&dt){if(air>2&&!k.fly){k.fly=true;hiss(700,2400,.6,.3)}if(k.fly&&air<.5){k.fly=false;sfx.thud();if(!calm)G.shake=.25;G.spray(k.x,k.y+.3,k.z,10,LAND.dust[0],5,k.y)}}k.air=air;if(k.tag){k.tag.visible=k.g.visible&&G.mode=='play';const w=cl(Math.hypot(k.x-cam.position.x,k.z-cam.position.z)*.2,4.2,11);k.tag.position.set(k.x,k.y+air+4.4+w*.09,k.z);k.tag.scale.set(w,w*.2187,1)}k.g.position.set(k.x,k.y+.1+air+(k.hop=Math.max(0,k.hop-dt*2.6)),k.z);k.yaw+=(-k.drift*.42-k.yaw)*Math.min(1,dt*9);k.g.rotation.set(-Math.atan(k.up+(air>0?(lift(k.p+1,k.d)-lift(k.p-1,k.d))*.35:0))*Math.cos(k.yaw),k.h+k.yaw+(k.spin>0?k.spin*11.4:0),0,'YXZ');k.body.rotation.z=k.steer*.07+k.drift*.05;k.c.rotation.z=k.steer*.16;k.c.position.y=1.85+(calm?0:Math.sin(G.clock*13+k.skill*500)*.03*Math.min(1,k.v/9));k.lid.visible=k.guard>0&&G.mode=='play';k.wheels.forEach((w,i)=>{w.rotation.order='YXZ';w.rotation.x+=k.v*dt*2;if(i<2)w.rotation.y=-k.steer*.42});cars.pose?.(k,dt,time);if(MP&&dt){k.was0=k.now0;const{position:p,rotation:r}=k.g;k.now0={x:p.x,y:p.y,z:p.z,rx:r.x,ry:r.y,tx:k.tag?.position.x-p.x,ty:k.tag?.position.y-p.y,tz:k.tag?.position.z-p.z,me:[k.x,k.y,k.z,k.h,k.up,k.air,k.yaw]}}}
 // 함께 달릴 때는 1/60초씩 딱딱 끊어 계산하므로, 화면은 지난 걸음과 이번 걸음 사이를 시각만큼 나눠 그린다. 안 그러면 빠를수록 덜컹거린다
 let eye=null;function glide(){eye=null;const a=G.part;if(!MP||a==null||G.mode!='play')return;for(const k of K){const p=k.was0,q=k.now0;if(!p||!q||Math.hypot(q.x-p.x,q.z-p.z)>6)continue;const g=k.g,m=n=>mix(p[n],q[n],a);g.position.set(m('x'),m('y'),m('z'));g.rotation.x=m('rx');g.rotation.y=p.ry+wrap(q.ry-p.ry)*a;if(k.tag)k.tag.position.set(g.position.x+q.tx,g.position.y+q.ty,g.position.z+q.tz);if(k.me){const[x,y,z,h,up,air,yaw]=p.me.map((v,i)=>i==3?v+wrap(q.me[3]-v)*a:mix(v,q.me[i],a));eye={...k,x,y,z,h,up,air,yaw}}}}
 // 보이는 것에만 쓰는 난수라서 규칙의 난수(G.rand)와 섞지 않는다
 const R=Math.random,j=n=>(R()-.5)*n;
 function dust(k,dt){if(k.air>.4)return;const s=Math.sin(k.h+k.yaw),c=Math.cos(k.h+k.yaw),back=(b,a,y)=>[k.x-s*b+c*a,k.y+y,k.z-c*b-s*a],out=!cut(k)&&Math.abs(k.d)>HALF+.8;
  if(k.drift&&k.spin<=0){const col=k.charge>1.5?'#ff7a1a':k.charge>.65?'#2fa2ff':'';for(const a of[-1.08,1.08]){const[x,y,z]=back(1,a,.18);if(!out)fx.skid(x,k.y+.16,z,k.h,Math.max(.3,k.v*dt),k.up);if(R()<dt*26)fx.puff(x,y,z,{vx:j(2),vy:1+R(),vz:j(2),s:.5,e:2.3,life:.7,a:.34,c:LAND.smoke});if(col&&R()<dt*55)fx.puff(x,y,z,{vx:-s*4+j(5),vy:2+R()*3.5,vz:-c*4+j(5),g:12,s:.2,e:.05,life:.42,a:1,add:1,c:col,hot:1.7})}}
  if(k.boost>0&&R()<dt*50){const[x,y,z]=back(2.7,R()<.5?-.55:.55,1.1);fx.puff(x,y,z,{vx:j(1.5),vy:.6+R(),vz:j(1.5),s:.5,e:.85,life:.26,a:.85,add:.25,c:R()<.5?'#ff5a1c':'#ffc23a',hot:1.2})}
  const tr0=k.boost>0&&TRAIL[k.skin];if(tr0&&R()<dt*(calm?20:70)){const[x,y,z]=back(2.6,j(1.6),.7),{c,up,...o}=tr0;fx.puff(x,y,z,{...o,vx:j(5),vy:up*(.5+R()),vz:j(5),c:c[Math.floor(R()*c.length)]})}
  // 달리면 맵마다 다른 가루가 뒤로 흩날린다
  if(!calm&&k.v>14&&R()<dt*bits.every*(k.me?1:.4)){const[x,y,z]=back(1.4+R(),j(2.6),.3+R()*.5);fx.puff(x,y,z,{...bits,vx:-s*2+j(2.4),vy:bits.up*(.6+R()*.8),vz:-c*2+j(2.4),c:bits.c[Math.floor(R()*bits.c.length)]})}
  if(out&&k.v>8&&R()<dt*34){const[x,y,z]=back(1,R()<.5?-1:1,.2);fx.puff(x,y,z,{vx:j(3),vy:3+R()*2.5,vz:j(3),g:11,s:.3,e:.16,life:.55,a:1,c:LAND.dust[R()<.6?0:1]})}}
 function race(dt){if(!time&&!G.tut)launch();time+=dt;const L=solo();for(const k of L)k.far?mirror(k,dt):drive(k,dt);
  for(let a=0;a<L.length;a++)for(let b=a+1;b<L.length;b++){const p=L[a],q=L[b];if(p.far&&q.far||p.away||q.away||!level(p,q))continue;const x=q.x-p.x,z=q.z-p.z,l=Math.hypot(x,z)||1;if(l<2.5){const o=(2.5-l)/2;if(!p.far){p.x-=x/l*o;p.z-=z/l*o}if(!q.far){q.x+=x/l*o;q.z+=z/l*o}if((p.me||q.me)&&time-(race.b||0)>.4){race.b=time;sfx.thud()}}}
  if(!G.tut)for(const r of ROLL){const q=roll({EDGE},r,time).d;for(const k of L)if(!(MP&&!k.me)&&Math.abs(wrapN(k.p-r.i))<3.3&&Math.abs(k.d-q)<3)hit(k)}
  for(const b of boxes){b.wait-=dt;if(b.wait<=0)b.g.visible=!speed()}
  traps=traps.filter(t=>{t.t-=dt;t.l-=dt;for(const k of L)if(!(MP&&!k.me)&&(t.by!=k||t.t<-2)&&t.l>0&&Math.hypot(t.o.position.x-k.x,t.o.position.z-k.z)<2.3&&Math.abs(t.o.position.y-k.y-k.air)<3){hit(k);t.l=0;gone(t)}if(t.l<=0)S.remove(t.o);return t.l>0});
  shots=shots.filter(s=>{s.l-=dt;s.i+=62*dt;const next=MP?s.to&&!s.to.away&&wrapN(s.to.p-s.i)>-3?s.to:null:L.filter(k=>k!=s.by&&wrapN(k.p-s.i)>-2&&wrapN(k.p-s.i)<45).sort((a,b)=>wrapN(a.p-s.i)-wrapN(b.p-s.i))[0];if(next)s.d=Math.abs(next.d-s.d)>CUT/2?next.d:s.d+cl(next.d-s.d,-16*dt,16*dt);const j=Math.floor(s.i);s.o.position.copy(spot(j,s.d,.8)).lerp(spot(j+1,s.d,.8),s.i-j);s.o.rotation.x+=dt*14;for(const k of L)if(k!=s.by&&s.l>0&&(!MP||k==s.to)&&Math.hypot(s.o.position.x-k.x,s.o.position.z-k.z)<2.2){if(!MP||k.me){hit(k);gone(s)}else G.spray(k.x,k.y+1.5,k.z,8,'#7fd048',5,k.y);s.l=0}if(s.l<=0)S.remove(s.o);return s.l>0});
  rank=[...K].sort(order);if(MP&&!G.out&&G.mode=='play'&&rest()<=0){G.score=score();G.bow('RETIRE')}for(const k of L){pose(k,dt);dust(k,dt)}}
 function world(dt){fx.step(dt,(G.R.domElement.height||800)*.9);if(film)film.rush+=((G.mode!='play'||calm?0:me.boost>0?1:cl((me.v-20)/18,0,1)*.34)-film.rush)*Math.min(1,dt*7);for(const b of boxes)b.g.rotation.y+=dt*1.6;stage.step(dt,me,K,time)}
 const near=()=>Math.floor(cl(me.p,0,N*laps()-1)/N)+1;
 function hud(force){tick();const all=rank.filter(k=>!k.away),n=all.indexOf(me)+1,l=near();G.extra(G.tut?'':`<div class="kpos${n<4?' g'+n:''}" role="img" aria-label="${tr`${all.length}명 중 ${n}등`}">${n}<small>${tr('등')}</small><em>/ ${tr`${all.length}명`}</em></div>`);if(l!=shown){if(l==laps()&&shown&&l>1&&!G.tut)G.say(tr('마지막 바퀴!'));shown=l}
  if(speed()){const f=me.tank>1?1:me.fuel;item.style.setProperty('--f',f.toFixed(2)*100+'%');const i='s'+me.tank;if(force||item.dataset.i!=i){item.dataset.i=i;item.className='fuel'+(me.tank?' has':'');item.innerHTML=FLAME+(me.tank?`<b>${me.tank}</b>`:'');item.setAttribute('aria-label',tr`부스터 ${me.tank}개`)}}else if(force||item.dataset.i!=me.item){item.dataset.i=me.item;item.className=me.item?'has':'';item.innerHTML=me.item?ICON[me.item].icon:'';item.setAttribute('aria-label',me.item?tr`${ICON[me.item].name} 쓰기`:tr('아이템 없음'))}
  const two=!speed()&&!G.tut?me.next||'-':'';if(force||spare.dataset.i!=two){spare.dataset.i=two;spare.hidden=flip.hidden=!two;spare.className=me.next?'has':'';spare.innerHTML=me.next?ICON[me.next].icon:'';flip.disabled=!me.next}
  const b=slide.querySelector('b');b.style.width=cl(me.charge/1.5,0,1)*100+'%';b.className=me.charge>1.5?'hot':'';slide.classList.toggle('on',!!me.drift);
  const X=x=>104+(x-plan[0])*plan[2],Z=z=>104+(z-plan[1])*plan[2];mc.clearRect(0,0,208,208);mc.lineJoin='round';for(const[w,c]of[[23,'#43200f'],[16,'#fff']]){mc.lineWidth=w;mc.strokeStyle=c;mc.beginPath();for(let i=0;i<N;i+=6)mc.lineTo(X(P[i].x),Z(P[i].z));mc.closePath();mc.stroke();for(const q of CUTS){mc.lineWidth=w*.6;mc.beginPath();for(let i=0;i<=q.L;i+=5)mc.lineTo(X(q.at(i).x),Z(q.at(i).z));mc.stroke()}}for(const k of[...K.filter(k=>k!=me&&!G.tut),me]){if(k.away)continue;mc.fillStyle=k.me?'#e23c20':MP?k.paint:CAST.find(c=>c[0]==k.id)[2]+'cc';mc.beginPath();mc.arc(X(k.x),Z(k.z),k.me?12:7,0,7);mc.fill();if(k.me){mc.lineWidth=4;mc.strokeStyle='#fff';mc.stroke()}}}
 // ---- 보기
 // 달릴 때 카메라: 뒤로(back), 위로(up), 바라보는 곳(look 앞, aim 높이), 넓이(fov), 앞길(far칸 앞)을 돌아보는 정도(turn)
 const WIDE={back:5.8,up:4.1,look:9,aim:1.3,fov:62,far:0,turn:0},TALL={back:12,up:12.5,look:15,aim:0,fov:72,far:32,turn:.5};
 // 굴(warp) 안과 다리 밑에서는 벽이나 윗길에 가리지 않게 낮고 가깝게 따라간다
 const LOW={back:7.6,up:5,look:10,aim:1.3,fov:74,far:20,turn:.25};let cave=0;
 let ch=null,seen=0,fov=60,snap=[0,0,0];const L0=new T.Vector3(-8,13,5.5).normalize(),LX=new T.Vector3(0,1,0).cross(L0).normalize(),LY=L0.clone().cross(LX),v=new T.Vector3();
 function lens(f){fov+=(f-fov)*(G.snap?1:.12);if(Math.abs(cam.fov-fov)>.02){cam.fov=fov;cam.updateProjectionMatrix()}}
 const g={
  render(R,S,c){film?film.render(S,c):R.render(S,c)},level(q){stage.level(q);if(q&&film){film.dispose();film=null}},dispose(){lobby.stop();film?.dispose();film=null;stage.dispose();for(const c of made.values())if(c.tag){c.tag.material.map.dispose();c.tag.material.dispose()}},
  reset,key(c){if(c=='Space')useItem(me);if(c=='KeyX')swap()},
  // 로비: 선택한 맵에서 가장 멋진 자리에 내 카트를 세워 두고 천천히 돌린다
  idle(dt){if(raced){raced=false;lobby.home()}for(const k of K)k.g.visible=k.me;const p=spot(SEAT.i,SEAT.d);Object.assign(me,{x:p.x,y:p.y,z:p.z,i:SEAT.i});if(!lobby.held){twist*=.93;turnTo+=twist+(calm?0:dt*.32)}world(dt);pose(me,0);const f=dir(SEAT.i);me.g.rotation.set(0,f.h+SEAT.turn+turnTo,0)},
  menuShift(w,h){const b=lobby.box;return[w/2-(b.x+b.w/2),h/2-(b.y+b.h/2)]},tuned:()=>lobby.draw(),stepBack:()=>G.mode=='menu'&&lobby.back(),rankId:()=>(set.way=='speed'?'kartspeed':'kart')+(set.map=='picnic'?'':set.map),
  // 앞모습은 화면을 누르면 건너뛴다
  tap(){if(wait>LEAD)wait=LEAD+.01},
  step(dt){raced=true;if(wait>0){wait-=dt;count(dt);for(const k of K)pose(k,dt)}else race(dt);world(dt);if(bot>0)bot-=dt;if(!G.tut&&!me.end&&!G.out)G.score=score();hud();if(ended>0&&(ended-=dt)<=0)G.end()},
  endStart(){me.look?.((MP?me.end&&(K.length<3?rank[0]==me:rank.indexOf(me)<3):rank.indexOf(me)<3)?'happy':'sad')},
  ending(t,dt){race(dt);world(dt)},
  camera(m,real=0){glide();const me0=me;{const me=eye||me0,tall=G.tall;if(m=='menu'){const b=lobby.box,H=innerHeight,W=innerWidth,a=dir(SEAT.i).h+SEAT.turn,R=11.5;lens(cl(2*Math.atan(Math.max(4.5*H/b.h,5*H/b.w)/2/R)*57.3,20,84));return[me.x+Math.sin(a)*R,me.y+SEAT.up,me.z+Math.cos(a)*R,me.x,me.y+1.35,me.z]}
   if(m!='play'){const a=me.h+.55+(calm?0:Math.sin(G.clock/2.6)*.3),r=9.2;lens(tall?52:44);return[me.x+Math.sin(a)*r,me.y+3.1,me.z+Math.cos(a)*r,me.x,me.y+(tall?1.6:1.5),me.z]}
   /* 세로 화면은 옆이 좁아서 더 뒤, 더 위에서 내려다보고, 굽은 길에서는 앞길 쪽으로 미리 돌아본다 */const dt=MP?cl(real,0,.05):cl(G.clock-seen,0,.05);seen=G.clock;const deep=[-14,-8,4,16,28,36].some(q=>{const i=mod(Math.round(me.p)+q);return over[i]||q>-9&&q<17&&warp(i)})?1:0;cave=G.snap?deep:cave+(deep-cave)*(1-Math.exp(-dt*5));const E=tall?Object.fromEntries(Object.keys(TALL).map(q=>[q,mix(TALL[q],LOW[q],cave)])):WIDE,t=me.h+me.yaw*.35+Math.sin(dir(me.i+Math.round(E.far),me.d).h-me.h)*E.turn;if(ch==null||G.snap)ch=t;ch+=wrap(t-ch)*(1-Math.exp(-dt*6));const r=E.back,b=calm?0:me.suck?20:me.boost>0?9:0,Y=me.y+(me.air||0)*.7;const V=[r,Y+E.up-me.up*r*.8,E.look,Y+E.aim+me.up*E.look*.67],l=left(),u=l<=0?1:l>LEAD?0:st(0,1,(LEAD-l)/1.2);
   // 출발 전: 앞에서 얼굴을 보여주다가 옆으로 돌아 뒤로 간다. d는 바깥쪽이라 앞에 선 카트에 가리지 않는다
   if(u<1){const w=me.d<0?1:-1,q=calm?0:cl((l-LEAD)/SHOW,0,1),a=ch+w*(calm&&l<=LEAD?Math.PI:mix(.2+.5*q,Math.PI,u)),z=mix(tall?6.4:5.6,V[0],u),n=calm&&l<=LEAD?1:u;lens(mix(tall?58:46,E.fov+b,n));return[me.x+Math.sin(a)*z,mix(me.y+2.1+q*.8,V[1],n),me.z+Math.cos(a)*z,me.x+Math.sin(ch)*V[2]*n,mix(me.y+1.55,V[3],n),me.z+Math.cos(ch)*V[2]*n]}
   lens(E.fov+b);return[me.x-Math.sin(ch)*r,V[1],me.z-Math.cos(ch)*r,me.x+Math.sin(ch)*V[2],V[3],me.z+Math.cos(ch)*V[2]]}},
  // 그림자가 떨리지 않게 해가 비추는 자리를 그림자 한 점의 크기만큼씩 옮긴다
  focus(){const k=eye||me,play=G.mode=='play',q=v.set(k.x+Math.sin(k.h)*(play?16:0),k.y,k.z+Math.cos(k.h)*(play?16:0)),u=64/1024,a=q.dot(LX),b=q.dot(LY);q.addScaledVector(LX,Math.round(a/u)*u-a).addScaledVector(LY,Math.round(b/u)*u-b);return[q.x,q.y,q.z]},
  tempo:()=>[near()==laps()&&laps()>1?1.12:1,me.boost>0],
  status:()=>tr`${near()}/${laps()} 바퀴`,stat:()=>tr`${K.length}명 중 ${rank.indexOf(me)+1}등, ${(me.end||time).toFixed(1)}초, 드리프트 ${slides}번`,// 출발을 세는 동안에도 카트와 풍경을 그린다
  pose(){if(MP)MP.count=LEAD;count(1/60);for(const k of K)pose(k,0);world(1/60);hud()},clock:()=>(G.out?tr('친구들을 기다리는 중'):tr`${near()}/${laps()} 바퀴`)+(first||MP.left()<30?tr`, ${Math.ceil(rest())}초 남음`:''),
  net:()=>[me.p,me.d,wrap(me.h-dir(me.i,me.d).h),me.v,me.steer,packState(me),...news.list()],
  bot(){if(!G.tut){bot=.1;return{}}const i=mini.tutI;fake=i==0?{x:Math.floor(time)%2?1:-1,d:false}:i==1?{x:1,d:time%2.4<1.3}:null;if(i==2)useItem(me);return{}},
  tut:[{text:tr('동그란 조이스틱을 좌우로 밀어 보세요. 왼쪽과 오른쪽으로 한 번씩 돌면 돼요! (또는 좌우 화살표)'),hand:'side',begin(){tried=[0,0]},done:()=>tried[0]>.35&&tried[1]>.35},{text:tr('돌면서 "DRIFT"를 꾹 누르고 있다가 파란 불꽃이 나오면 떼세요. 쌩 하고 빨라져요! (또는 Shift)'),begin(){slides=0},done:()=>slides>0},{text:tr('보자기 꾸러미를 지나면 아이템이 생겨요. 고추 단추를 눌러 써 보세요! (또는 스페이스)'),begin(){taught=0;me.item='chili'},done:()=>taught>0}],
  lobby,seat:o=>Object.assign(SEAT,o),get me(){return me},get K(){return K},get rank(){return rank},get time(){return time},get first(){return first},get full(){return full()},
  // 시험용: 카트를 길 위의 한 자리로 옮긴다, 기름 앞으로 간다
  at(k,p,d=0){const q=place(p,d),i=Math.floor(p),f=dir(i,d);Object.assign(k,{x:q.x,y:q.y,z:q.z,i,p,d,h:f.h,m:f.h,spin:0,safe:0,drift:0})},toTrap(){const o=traps[0]?.o.position,q=o&&locate(o.x,o.z,me.i,300,300);if(q){this.at(me,q.p-6,q.d)}},settle(){G.snap=true;world(0)},get traps(){return traps.length},get shots(){return shots.length},get wait(){return left()},skipWait(){wait=.001},give(k,it,next=''){k.item=it;k.next=next},swap,useItem,hit};
 return g});
