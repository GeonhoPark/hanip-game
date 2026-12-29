// 한입 초밥: 도는 벨트에서 같은 초밥 셋을 나무판에 모아 손님에게 낸다. 가게 규칙은 board.js, 가게 모습은 stage.js에 있다
import {tr,SIGN} from '../../js/lang.js';
import {createGame,T,cl,ease} from '../../js/kit.js';
import {createParts} from '../../js/parts.js';
import {frame} from '../../js/frame.js';
import {createShop,KINDS,SET,TRAYS} from './board.js';
import {createStage,LANE,TOP,SEAT} from './stage.js';
const PITCHES=[46,57],FLY=.32;
export const mount=(root,env)=>createGame(root,env,{id:'sushi',title:tr('한입 초밥'),bg:'#e9c896',ground:'#b98a5c',rich:true,lives:3,life:['#fffdf6','#ff8248','50% 50% 40% 40%'],endLen:3.2,camSpeed:7,
 how:[tr('벨트의 초밥을 누르면 나무판에 올라가요.'),tr('같은 초밥 셋을 모으면 주문한 손님께 나가요.'),tr('안 쓰는 나무판을 누르면 치울 수 있어요.'),tr('손님 셋이 그냥 돌아가면 끝나요.')],
 ranks:[[0,tr('초밥집 견습생')],[1200,tr('동네 초밥집')],[3500,tr('줄 서는 초밥집')],[7500,tr('초밥 장인')],[14000,tr('바다의 손맛')],[24000,tr('전설의 초밥왕')]]},G=>{
 const{S,sfx,tone,calm}=G,K=createParts(G,'sushi'),stage=createStage(G,K);G.lift=0;
 const notes=[...Array(4)].map(()=>{const c=document.createElement('canvas');c.width=384;c.height=176;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false,toneMapped:false}));m.visible=false;m.renderOrder=9;S.add(m);return{c,t,m,l:0}});let ni=0;
 function note(x,y,z,a,b){const n=notes[ni=(ni+1)%4],g=n.c.getContext('2d');g.clearRect(0,0,384,176);g.textAlign='center';g.lineJoin='round';g.strokeStyle='#5b2a10';for(const[s,h,f,c]of[[a,b?74:104,68,'#fff'],[b,140,46,'#ffe27a']])if(s){g.font=`${f}px ${SIGN},sans-serif`;const w=g.measureText(s).width;if(w>350)g.font=`${Math.floor(f*350/w)}px ${SIGN},sans-serif`;g.lineWidth=15;g.strokeText(s,192,h);g.fillStyle=c;g.fillText(s,192,h)}n.t.needsUpdate=true;n.l=1.1;n.m.visible=true;n.m.position.set(x,y,z)}
 let shop,rand=G.rand,combo=0,best=0,served=0,happy=0,full=false,flies=[],boards=[],shape='',think=0,cur=null,lesson=null,tapped=null,off=[0,0],shown=null;
 const layout=()=>{const k=G.tall?'t':'w';if(k==shape)return;shape=k;boards=stage.trays(G.tall?[[-2.02,2.75],[2.02,2.75],[-2.02,4.85],[2.02,4.85]]:[[-5.7,2.75],[-1.9,2.75],[1.9,2.75],[5.7,2.75]],G.tall?3.7:3.5)};
 const edge=()=>G.tall?5.2:9.4,slot=(q,i)=>{const b=boards[q];return[b.x+(i-1)*b.w*.31,.32,b.z]};
 function fresh(){layout();shop=createShop(rand,()=>G.D,edge);shop.fillUp();flies=[];cur=null;stage.hide()}
 function pick(p){if(!p||p.off||G.out)return false;const x=p.x,z=LANE[p.l],q=shop.take(p);tapped=p;if(q<0){sfx.plop();for(const b of boards)b.no=1;if(G.mode=='play')note(0,1.6,2.4,tr('나무판이 꽉 찼어요!'),tr('안 쓰는 판을 눌러 치워요'));return false}
  if(q==9){sfx.power();G.items.take('tea');shop.calm();note(0,2.6,-3,tr('녹차 한 잔!'),'');stage.crowd.cheer(1.5);return true}
  const i=shop.trays[q].n-1;flies.push({k:p.k,from:[x,TOP,z],to:slot(q,i),q,i,t:0});tone(420+i*130,640+i*150,.09,.26,'triangle');return true}
 function dump(q){const b=boards[q],k=shop.trays[q].k;if(flies.some(f=>f.q==q))return;const n=shop.dump(q);if(!n)return;b.b=1;tone(380,160,.14,.25,'triangle');for(let i=0;i<n;i++){const[x,y,z]=slot(q,i);flies.push({k,from:[x,y,z],to:[x+(x<0?-3:3),-1,z+4],t:0,gone:true});}if(lesson)lesson.dumped=true}
 function advance(dt){for(const e of shop.step(dt)){
   if(e.type=='serve'){served++;combo++;best=Math.max(best,combo);const pts=Math.round((G.D.pts||60)*(1+Math.min(combo-1,10)*.1)*(1+e.rest*.4)*(full?2:1));if(!G.tut&&G.mode=='play')G.score+=pts;boards[e.tray].b=1;for(let i=0;i<SET;i++)flies.push({k:e.k,from:slot(e.tray,i),to:[SEAT[e.seat]+(i-1)*.5,1.2,-4.6],t:-i*.05-.12,serve:i==1&&{...e,pts}})}
   else{combo=0;if(G.hurt(tr('손님이 돌아갔어요!')))return}}}
 function draw(dt){const t=G.clock,tilt=(90-PITCHES[+G.tall])*Math.PI/180*.62;stage.begin();const want=new Set(shop.wants());for(const f of stage.crowd.all)f.g.visible=false;
  if(G.mode!='over')shop.seats.forEach((g,i)=>stage.seat(i,g,t,tilt));
  stage.belts.forEach((b,l)=>{off[l]+=(G.D.belt||1.4)*dt*(l?.86:-1)*-.3;b.offset.x=off[l]});
  shop.lanes.forEach((L,l)=>{for(const p of L){const z=LANE[l],hot=!p.off&&want.has(p.k);stage.dish(p.x,.47,z,p.k=='tea'?'#ffe27a':hot?'#ffc42e':'#7fb8e8',1.12);if(!p.off)stage.put(p.k,p.x,TOP-.03+(calm||p.k!='tea'?0:Math.abs(Math.sin(t*5))*.16),z,1.16,p.k=='tea'?0:-.12+(calm?0:Math.sin(t*1.7+p.id)*.05))}});
  // 나무판 위의 초밥. 날아오는 중인 것은 아직 그리지 않는다
  boards.forEach((b,q)=>{const s=shop.trays[q],inAir=new Set(flies.filter(f=>f.q==q&&!f.gone).map(f=>f.i));b.b=Math.max(0,b.b-dt*3.5);b.no=Math.max(0,b.no-dt*2.2);b.g.position.x=b.x+(calm?0:Math.sin(b.no*26)*b.no*.12);b.g.position.y=-.06-(calm?0:Math.sin(b.b*3.14)*.06);const ready=s.n>=SET;b.r.material.opacity=b.no>0?b.no:ready?.55+.3*Math.sin(t*6):0;b.r.material.color.set(b.no>0?'#ff5a45':'#ffd23a');for(let i=0;i<s.n;i++)if(!inAir.has(i)){const[x,y,z]=slot(q,i);stage.put(s.k,x+b.g.position.x-b.x,y,z,1.22,-.15)}});
  for(const f of flies){f.t+=dt/(f.serve||f.t<0&&!f.q?1:1);if(f.t<0){stage.put(f.k,...f.from,1.22,-.15);continue}const T0=f.gone?.4:f.q!=null?FLY:.46,u=Math.min(1,f.t/T0),e=ease(u),a=f.from,b=f.to;stage.put(f.k,a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e+Math.sin(u*3.14)*(f.q!=null?1.1:1.5),a[2]+(b[2]-a[2])*e,(f.q!=null?1.18:1.22-(f.gone?.9:.5)*e),-.15,f.gone?u*3:0);if(u>=1){f.done=true;if(f.q!=null){boards[f.q].b=.7}else if(f.serve){const{seat,pts,all}=f.serve,x=SEAT[seat];note(x,2.2,-3.4,'+'+pts,all&&combo>2?tr`${combo}접시째!`:'');G.spray(x,1.6,-4.4,10,'#ffd23a',3.4,-3);const q=440*Math.pow(2,Math.min(combo,12)/12);tone(q,q*1.5,.12,.28,'triangle');if(all){happy++;sfx.good()}}}}flies=flies.filter(f=>!f.done);
  stage.end();
  for(const n of notes)if(n.l>0){n.l-=dt;n.m.position.y+=dt*.8;const k=1+.3*Math.max(0,n.l-.95)/.15;n.m.scale.set(4.3*k,1.97*k,1);n.m.material.opacity=cl(n.l*3.5,0,1);n.m.visible=n.l>0}
  // 자판으로 고르는 중이면 그 접시 위에 화살표
  ring.visible=!!cur&&!cur.off&&G.mode=='play';if(ring.visible){ring.position.set(cur.x,1.75+(calm?0:Math.sin(t*6)*.08),LANE[cur.l])}}
 const ring=G.add(new T.ConeGeometry(.2,.4,4),G.glow('#ff5a45'),0,0,0,S,false);ring.rotation.x=Math.PI;ring.visible=false;
 const ray=new T.Raycaster(),v2=new T.Vector2(),v3=new T.Vector3(),flat=y=>new T.Plane(new T.Vector3(0,1,0),-y),A=flat(.85),B0=flat(.4);
 function touchAt(e){v2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(v2,G.cam);let p=ray.ray.intersectPlane(A,v3);if(!p)return;let b=null,d0=1.02;for(const s of shop.lanes.flat()){if(s.off)continue;const d=Math.hypot(s.x-p.x,(LANE[s.l]-p.z)*.92);if(d<d0){d0=d;b=s}}if(b){pick(b);return}p=ray.ray.intersectPlane(B0,v3);const q=boards.findIndex(b=>Math.abs(p.x-b.x)<b.w/2+.1&&Math.abs(p.z-b.z)<.9);if(q>=0)dump(q)}
 // 자동 조종: 지금 가장 급한 주문에 필요한 초밥만 집는다
 function auto(dt,wait){if((think+=dt)<wait)return;think=0;const need=shop.seats.filter(g=>g&&!g.gone).sort((a,b)=>a.left-b.left).flatMap(g=>g.want.filter(w=>!w.done).map(w=>w.k)),live=shop.lanes.flat().filter(p=>!p.off&&Math.abs(p.x)<edge()-.6),tea=live.find(p=>p.k=='tea');if(tea){pick(tea);return}for(const k of need){const q=shop.trays.find(q=>q.k==k);if(q&&q.n>=SET)continue;const p=live.find(p=>p.k==k);if(p&&(q||shop.trays.some(q=>!q.n))){pick(p);return}}const bad=shop.trays.findIndex(q=>q.n&&!need.includes(q.k));if(bad>=0&&shop.trays.every(q=>q.n))dump(bad)}
 const teach=(want,set)=>{fresh();lesson={dumped:false,at:served};shop.hold=true;shop.come(1,want);set?.()};
 const g={
  items:{tea:{spawn(){shop.tea()}},full:{start(){full=true},end(){full=false}}},
  reset(){rand=G.fork(3);combo=best=served=happy=0;full=false;lesson=null;think=0;for(const n of notes){n.l=0;n.m.visible=false}fresh();if(!G.tut)shop.come(1);draw(0)},
  down(e){cur=null;touchAt(e)},
  // 자판: 화살표로 고르고 스페이스로 집는다. 숫자 1~4는 나무판 치우기
  key(c){const l=shop.lanes.flat().filter(p=>!p.off&&Math.abs(p.x)<edge());if(/^Digit[1-4]$/.test(c)){dump(+c[5]-1);return}if(c=='Space'){if(cur&&!cur.off)pick(cur);cur=null;return}const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[c];if(!m||!l.length)return;if(!cur||cur.off){cur=l.sort((a,b)=>Math.abs(a.x)-Math.abs(b.x))[0];return}const q=l.filter(p=>p!=cur&&(m[0]?p.l==cur.l&&(p.x-cur.x)*m[0]>0:(p.l-cur.l)*m[1]>0)).sort((a,b)=>Math.abs(a.x-cur.x)-Math.abs(b.x-cur.x))[0];if(q)cur=q},
  idle(dt){if(shape!=(G.tall?'t':'w'))fresh();auto(dt,.55);for(const e of shop.step(dt))if(e.type=='serve')for(let i=0;i<SET;i++)flies.push({k:e.k,from:slot(e.tray,i),to:[SEAT[e.seat],1.2,-4.6],t:-i*.05-.12});G.score=0;draw(dt)},
  step(dt){if(shape!=(G.tall?'t':'w')){layout();shop.fillUp()}advance(dt);G.extra('');draw(dt)},
  endStart(){sfx.win();stage.crowd.cheer(3)},ending(t,dt){draw(dt)},
  camera(m){const area=G.tall?[-4.05,4.05,-7.6,7]:[-7.7,7.7,-8.6,3.7],c=frame(G.cam,area,{y:.35,pitch:PITCHES[+G.tall],top:G.tall?cl(150/innerHeight,.14,.24):.17,bottom:G.tall?.05:.02});if(m=='over')return[0,7,6.5,0,.6,-3];if(m=='menu'){c[1]*=1.06;c[2]+=1.4}return c},
  tempo:()=>[shop.seats.some(g=>g&&!g.gone&&g.left/g.max<.25)?1.14:1,full],status:()=>tr`손님 ${happy}명`,stat:()=>tr`초밥 ${served}접시, 최고 ${best}접시 연속`,net:()=>[combo,served],/* 손님이 기다리는 시간은 2분 동안 점점 짧아지고 그 뒤로는 그대로다(rules.js의 wait) */far:()=>Math.max(served/42,G.t/120),watch:()=>null,
  bot(){auto(1/60,.3);return{}},
  tut:[{text:tr('벨트에서 손님이 시킨 초밥을 눌러 셋을 모아 보세요. 노란 접시가 주문한 초밥이에요!'),begin(){teach([0])},done:()=>served>lesson.at&&!flies.length},
   {text:tr('나무판이 꽉 차면 못 집어요. 안 쓰는 나무판을 눌러 치워 보세요!'),begin(){teach([2],()=>[1,3,0,1].forEach((k,i)=>{shop.trays[i].k=k;shop.trays[i].n=i==3?1:2}));shop.trays[3].k=4},done:()=>lesson.dumped},
   {text:tr('한 손님이 두 가지를 시키기도 해요. 두 가지를 모두 내어 주세요!'),begin(){teach([0,1])},done:()=>served>=lesson.at+2&&!flies.length}],
  get shop(){return shop},pick,dump,slot,get flies(){return flies}};
 return g});
