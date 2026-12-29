// 한입 과일: 네모난 통에 과일을 떨어뜨려 같은 것끼리 합친다. 움직임은 board.js, 가게와 과일 모형은 stage.js에 있다
import {tr,SIGN} from '../../js/lang.js';
import {createGame,T,cl,ease,seg} from '../../js/kit.js';
import {createParts} from '../../js/parts.js';
import {createBoard,FRUITS,LAST,HIGH,wide} from './board.js';
import {createStage,COLOR,HAND,SHOW} from './stage.js';
// 만든 과일의 점수
const PTS=[0,4,8,14,24,38,56,80,110,150,260],BOOM=600,WAIT=.42,LIMIT=1.7;
export const mount=(root,env)=>createGame(root,env,{id:'fruit',title:tr('한입 과일'),bg:'#ffd3dc',ground:'#e8b28c',rich:true,endLen:3.6,camSpeed:7,
 how:[tr('손가락을 움직여 자리를 잡고 떼면 과일이 떨어져요.'),tr('같은 과일 둘이 닿으면 더 큰 과일로 변해요.'),tr('끝까지 키우면 특별한 과일 빙수가 나와요!'),tr('과일이 선 위로 넘치면 끝나요.')],
 ranks:[[0,tr('과일 한 알')],[700,tr('과일 화채')],[2000,tr('과일 파르페')],[4000,tr('과일 케이크')],[7000,tr('과일 빙수 장인')],[11000,tr('디저트의 왕')]]},G=>{
 const{S,sfx,tone,calm}=G,K=createParts(G,'fruit'),stage=createStage(G,K);G.lift=5;
 const notes=[...Array(5)].map(()=>{const c=document.createElement('canvas');c.width=320;c.height=160;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false,toneMapped:false}));m.visible=false;m.renderOrder=11;S.add(m);return{c,t,m,l:0}});let ni=0;
 function note(x,y,a,b){const n=notes[ni=(ni+1)%5],g=n.c.getContext('2d');g.clearRect(0,0,320,160);g.textAlign='center';g.lineJoin='round';g.strokeStyle='#5b2a10';for(const[s,h,f,c]of[[a,b?64:96,58,'#fff'],[b,126,42,'#ffe27a']])if(s){g.font=`${f}px ${SIGN},sans-serif`;const w=g.measureText(s).width;if(w>295)g.font=`${Math.floor(f*295/w)}px ${SIGN},sans-serif`;g.lineWidth=14;g.strokeText(s,160,h);g.fillStyle=c;g.fillText(s,160,h)}n.t.needsUpdate=true;n.l=1.05;n.m.visible=true;n.m.position.set(cl(x,-2.8,2.8),cl(y,1.5,HIGH+.3),2.6)}
 let B=createBoard(),rand=G.rand,x=0,aim=false,cool=0,load=0,next=0,shown=0,drops=0,made=0,big=0,best=0,fever=false,over=0,think=0,pops=[],hero=[],grab=false,merged=0,starred=0,went=0,top=0;
 const R=k=>k=='star'?.42:FRUITS[k].r,room=k=>wide(HIGH)-R(k)-.04;
 // 작은 과일일수록 자주 나온다
 function draw1(){const m=drops<4?1:Math.floor((G.D.most||2)+1e-6);let k=0;const w=[5,5,4,3,2].slice(0,m+1),s=w.reduce((a,b)=>a+b);let r=rand()*s;while((r-=w[k])>0&&k<m)k++;return k}
 function clear(){B.clear();x=0;aim=grab=false;cool=0;drops=made=big=0;over=0;pops=[];hero=[];merged=starred=went=0;load=draw1();next=draw1();shown=0}
 function drop(){if(cool>0||over||load==null||G.mode=='over')return false;x=cl(x,-room(load),room(load));B.add(load,x,HAND,0,-3);drops++;went++;load=null;cool=WAIT;tone(360,220,.09,.24,'triangle');return true}
 function advance(dt){cool-=dt;shown=Math.min(1,shown+dt*5);if(load==null&&cool<=0){load=next;next=draw1();shown=0}
  if(over){over+=dt;return}
  for(const e of B.step(dt)){merged++;if(e.star)starred++;const n=e.next,ch=e.chain,m=(1+.25*Math.min(ch-1,8))*(fever?2:1),pts=Math.round((n<0?BOOM:PTS[n])*m*(G.D.pts||1));made++;if(!G.tut&&G.mode=='play')G.score+=pts;best=Math.max(best,ch);const r=n<0?2.1:FRUITS[n].r;pops.push({x:e.x,y:e.y,r,t:0,c:COLOR[Math.max(0,n<0?LAST:n)]});G.spray(e.x,e.y,.6,Math.min(14,5+(n<0?14:n)),COLOR[e.k],2.6+r,-3);
   const f=330*Math.pow(2,(n<0?12:n)/8);tone(f,f*1.5,.12,.3,'triangle');tone(f*1.5,f*2,.14,.16,'sine',.05);
   if(n<0){sfx.win();note(e.x,e.y+1,'+'+pts,tr('빙수 잔치!'));stage.cheer(4);if(!calm)G.shake=Math.max(G.shake,.35)}
   else{const first=n>big;if(first)big=n;const name=FRUITS[n].name;if(G.mode=='play')note(e.x,e.y+r*.6,'+'+pts,first&&n>3?name+'!':ch>1?tr`콤보 ${ch}`:'');if(first&&n>3){stage.cheer(2);sfx.good();if(n==LAST){sfx.win();G.say(tr('특별한 과일 빙수 완성!'))}}else if(ch>2)stage.cheer(1)}
   // 한 번에 세 번 이어 합치면 별사탕
   if(ch==3&&!G.tut&&next!='star'){next='star';sfx.power();note(0,HIGH-.6,tr('별사탕!'),'')}}
  if(!G.tut&&B.over>LIMIT){over=1e-3;aim=false;sfx.warn();if(G.mode=='play')G.say(tr('과일이 넘쳤어요!'))}}
 function draw(dt){const t=G.clock,play=G.mode=='play',danger=over?1:cl((B.top-(HIGH-1.3))/1.1,0,1);
  if(!hero.length){for(const b of B.list){const near=danger>.5&&b.y+b.r>HIGH-.5,u=b.born?cl(b.age/.26,0,1):1,pop=b.born&&!calm?1+Math.sin(u*3.14)*.16-(1-u)*.28:1,v=calm?0:cl((b.y-b.py)*2.2,-.12,.12);stage.put(b.k,b.x+(over&&!calm?Math.sin(t*50+b.id)*.03:0),b.y,0,b.r*pop,b.a,over||near?2:b.born&&b.age<.9?1:0,1-Math.abs(v)*.5,1+Math.abs(v))}
   if(load!=null&&!over){const k=load,s=ease(shown);stage.put(k,x,HAND+(1-s)*.7,.05,R(k)*(.5+.5*s),0,aim?1:0)}
   // 다음 과일은 셰프 옆에 앉아 있다
   if(!over){const r=Math.min(.42,.3+R(next)*.14);stage.put(next,x+.62,HAND+1.13+r,.12,r,0,0)}}
  else hero.forEach((h,i)=>{const u=cl((h.t-h.d)/.45,0,1);if(u)stage.put(h.k,h.x,h.y+(calm||h.t<1?0:Math.abs(Math.sin(t*3+i))*.18),.4,h.r*ease(u)*(1+Math.sin(u*3.14)*.2),calm?0:Math.sin(t*2.2+i)*.08,1)});
  // 과일이 자라는 차례. 아직 못 만든 것은 그림자로 보인다
  const w=.62;for(let i=0;i<=LAST;i++)stage.put(i,(i-LAST/2)*w,SHOW+1+i*.0115,4.7,.215+i*.0095,0,i<=big||i<2?0:-1,1,1,+(i>big&&i>1));
  pops=pops.filter(p=>(p.t+=dt)<.34);stage.flush();rings.forEach((m,i)=>{const p=pops.at(-1-i);m.visible=!!p;if(p){const u=p.t/.34;m.position.set(p.x,p.y,1.2);m.scale.setScalar(p.r*(.8+ease(u)*.75));m.material.opacity=(1-u)*.8;m.material.color.set(p.c)}});
  let floor=0;if(load!=null)for(const b of B.list){const d=Math.abs(b.x-x),q=b.r+R(load)*.5;if(d<q&&b.age>.3)floor=Math.max(floor,b.y+Math.sqrt(Math.max(0,b.r*b.r-Math.min(d,b.r)**2)))}
  stage.step(dt,{x,danger,aim:(play&&aim||G.mode=='menu')&&load!=null&&!over,floor:Math.min(floor,HAND-1),r:load==null?0:R(load),fever});
  for(const n of notes)if(n.l>0){n.l-=dt;n.m.position.y+=dt*.9;const k=1+.3*Math.max(0,n.l-.9)/.15;n.m.scale.set(2.9*k,1.45*k,1);n.m.material.opacity=cl(n.l*3.5,0,1);n.m.visible=n.l>0}}
 const rings=[...Array(4)].map(()=>{const m=G.add(new T.RingGeometry(.86,1,48),G.glow('#fff',{transparent:true,depthWrite:false}),0,0,0,S,false);m.receiveShadow=false;m.visible=false;m.renderOrder=7;return m});
 const ray=new T.Raycaster(),flat=new T.Plane(new T.Vector3(0,0,1),0),v2=new T.Vector2(),v3=new T.Vector3();
 function point(e){v2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(v2,G.cam);if(ray.ray.intersectPlane(flat,v3)){const m=room(load??0);x=cl(v3.x,-m,m)}}
 // 자동 조종: 위에서 보이는 같은 과일 위에, 없으면 하나 큰 과일 옆이나 가장 낮은 자리에 놓는다
 let goal=null;function plan(k){const see=q=>!B.list.some(b=>b!=q&&b.y>q.y&&Math.abs(b.x-q.x)<b.r*.75),l=B.list.filter(b=>b.age>.3);if(k=='star'){const c=l.filter(see).sort((a,b)=>(b.k|0)-(a.k|0))[0];return c?c.x:0}const same=l.filter(b=>b.k==k&&see(b)).sort((a,b)=>b.y-a.y)[0];if(same)return same.x;let bx=0,by=1e9;const m=room(k);for(let i=0;i<=24;i++){const q=-m+2*m*i/24;let h=0;for(const b of l){const d=Math.abs(b.x-q);if(d<b.r+R(k)*.8)h=Math.max(h,b.y+Math.sqrt(Math.max(0,(b.r+R(k))**2-d*d)))}h+=(q+m)/(2*m)*(k<2?-.9:.9);if(h<by){by=h;bx=q}}return bx}
 function auto(dt,wait){if(over||load==null||(think+=dt)<wait)return;goal??=cl(plan(load),-room(load),room(load));x+=cl(goal-x,-dt*9,dt*9);if(Math.abs(goal-x)<1e-6){drop();goal=null;think=0}}
 const lesson=(list,a,b,ok)=>({begin(){clear();for(const[k,X]of list)B.add(k,X,R(k)+.02);load=a;next=b;this.w=0},done(dt){if(!went)return;if(ok())return true;if((this.w+=dt)>2.4)return'retry'}});
 const g={
  items:{sweet:{start(){fever=true},end(){fever=false}}},
  reset(){rand=G.fork(3);fever=false;best=0;think=0;goal=null;for(const n of notes){n.l=0;n.m.visible=false}clear();draw(0)},
  down(e){grab=true;aim=true;point(e)},move(e){if(grab)point(e)},up(e){const go=grab;grab=false;aim=false;if(go&&e.type!='pointercancel'&&G.mode=='play'){point(e);drop()}},
  key(c){if(c=='Space'||c=='ArrowDown'||c=='KeyS')drop()},
  idle(dt){if(over>1)clear();auto(dt,.7);advance(dt);G.score=0;draw(dt)},
  step(dt){if(G.ax){const m=room(load??0);x=cl(x+G.ax*dt*6,-m,m);aim=true}else if(!grab)aim=false;advance(dt);G.extra('');if(over>.9&&!G.tut)G.end();draw(dt)},
  // 끝: 이번 판에 만든 가장 큰 과일과 친구들이 인사한다
  endStart(){sfx.win();const m=Math.max(1,big),l=[m,m-1,m-2,m-3].filter(k=>k>=0);hero=l.map((k,i)=>({k,x:i?(i-2)*2.1:0,y:i?2.1:5.5,r:i?.92:1.9,d:.15+i*.14,t:0}));B.clear();load=null},
  ending(t,dt){for(const h of hero){h.t=t;if(!h.on&&t>h.d){h.on=true;tone(400+h.k*50,700+h.k*50,.14,.25,'triangle');G.spray(h.x,h.y,1,8,COLOR[h.k],4,-3)}}draw(dt)},
  camera(m){const a=G.cam.aspect,k=2*Math.tan(G.cam.fov*Math.PI/360),lo=-2.55,hi=HAND+2.75,H=hi-lo,top=a<.8?cl(104/innerHeight,.09,.18):.01,d=Math.max(8.7/(k*a),H/(k*(1-top)))+1.2,Y=lo+k*(d-1.2)/2;if(m=='over')return[0,4.6,d*1.2,0,4.4,0];return m=='menu'?[0,Y+1.6,d*1.08,0,Y+.4,0]:[0,Y+1.1,d,0,Y,0]},
  tempo:()=>[fever?1.2:B.top>HIGH-1?1.14:1,fever],status:()=>tr`${FRUITS[Math.max(1,big)].name}까지`,stat:()=>tr`${made}번 합치고 ${FRUITS[Math.max(1,big)].name}까지 키웠어요`,net:()=>[best,big],far:()=>drops/120,
  bot(){if(G.tut){if((think+=1/60)>.5&&load!=null){x=cl(plan(load),-room(load),room(load));drop();think=0}}else auto(1/60,.12);return{}},
  tut:[{text:tr('손가락을 대고 움직여 자리를 잡은 뒤 떼 보세요. 앵두 위에 앵두를 떨어뜨리면 딸기로 변해요! (또는 좌우 화살표와 스페이스)'),...lesson([[1,-1.4]],1,1,()=>merged>0)},{text:tr('이어서 합쳐지면 점수가 더 커져요. 가장 작은 블루베리 위에 떨어뜨려 보세요!'),...lesson([[4,-1.8],[3,-.23],[2,1.0],[1,1.95],[0,2.65]],0,0,()=>merged>1)},{text:tr('별사탕은 처음 닿은 과일을 한 단계 키워 줘요. 아무 과일에나 떨어뜨려 보세요!'),...lesson([[4,-1],[3,1]],'star',0,()=>starred>0)}],
  get board(){return B},get load(){return load},get next(){return next},get big(){return big},get drops(){return drops},set x(v){x=v},drop,
  // 시험용: 과일을 놓고 손에 들 것을 정한다
  lab(list,a,b){clear();for(const[k,X,Y]of list)B.add(k,X,Y??R(k)+.02);load=a;next=b??0;shown=1}};
 return g});
