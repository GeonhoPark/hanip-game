// 한입 도시락: 쟁반의 음식을 도시락 칸에 빈틈없이 담는다. 판 규칙은 board.js, 통과 음식 모형은 stage.js에 있다
import {tr,SIGN} from '../../js/lang.js';
import {createGame,T,cl,ease} from '../../js/kit.js';
import {createParts} from '../../js/parts.js';
import {frame} from '../../js/frame.js';
import {createPuzzle,BOXES,FOODS,sizeOf} from './board.js';
import {createStage} from './stage.js';
const FULL=60,OUT=.75;
export const mount=(root,env)=>createGame(root,env,{id:'bento',title:tr('한입 도시락'),bg:'#ffe2b8',ground:'#d59a62',rich:true,endLen:3,camSpeed:7,
 how:[tr('음식을 끌어다 도시락 칸에 담아요.'),tr('톡 누르면 음식이 돌아가요.'),tr('빈틈없이 채우면 완성! 새 도시락과 새 음식이 나와요.'),tr('시간이 다 되기 전에 많이 채우세요.')],
 ranks:[[0,tr('주먹밥 한 개')],[600,tr('아침 도시락')],[1800,tr('소풍 도시락')],[3600,tr('인기 도시락집')],[6500,tr('도시락 장인')],[11000,tr('전설의 도시락')]]},G=>{
 const{S,sfx,tone,calm}=G,K=createParts(G,'bento'),stage=createStage(G,K);G.lift=0;
 const seen=()=>cl(Math.floor(+env.store.get('bento-box')||0),0,BOXES.length);
 // 떠오르는 글씨
 const notes=[...Array(3)].map(()=>{const c=document.createElement('canvas');c.width=512;c.height=192;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false,toneMapped:false}));m.visible=false;m.renderOrder=9;S.add(m);return{c,t,m,l:0}});let ni=0;
 function note(x,z,a,b){const n=notes[ni=(ni+1)%3],g=n.c.getContext('2d');g.clearRect(0,0,512,192);g.textAlign='center';g.lineJoin='round';g.strokeStyle='#5b2a10';for(const[s,y,f,c]of[[a,b?80:112,72,'#fff'],[b,152,50,'#ffe27a']])if(s){g.font=`${f}px ${SIGN},sans-serif`;const w=g.measureText(s).width;if(w>470)g.font=`${Math.floor(f*470/w)}px ${SIGN},sans-serif`;g.lineWidth=16;g.strokeText(s,256,y);g.fillStyle=c;g.fillText(s,256,y)}n.t.needsUpdate=true;n.l=1.5;n.m.visible=true;n.m.position.set(x,2.4,z)}
 let B=null,box=null,design=0,made=0,left=FULL,clock=0,combo=0,quick=0,gift=false,phase='in',ph=0,rush=false,held=null,U=1,think=0,total=0,rand=G.rand,lay=null,lesson=null,plan=null,swing=0,won=[];
 // 화면이 길면 통 아래에, 넓으면 통 오른쪽에 쟁반을 둔다
 const place=()=>G.tall?{tall:true,box:[0,-1.75],tray:[0,5.15,7.5,5.7]}:{tall:false,box:[-4.4,.5],tray:[4.2,.6,7.6,6.4]};
 const dims=p=>sizeOf(B.shape(p)),angle=p=>-p.k*Math.PI/2;
 // 쟁반 위의 자리. 가장 크게 놓을 수 있는 크기를 찾아 줄을 맞춘다
 function arrange(){const[tx,tz,w,d]=lay.tray;for(let s=1.2;s>.3;s-=.04){const rows=[];let x=0,h=0,line=[];const gap=.34*s+.08;for(const p of B.pieces){const[a,b]=dims(p);if(x&&x+b*s>w-.3){rows.push([line,x-gap,h]);x=0;h=0;line=[]}line.push([p,x+b*s/2]);x+=b*s+gap;h=Math.max(h,a*s)}rows.push([line,x-gap,h]);const H=rows.reduce((n,r)=>n+r[2]+gap,-gap);if(H>d-.3||rows.some(r=>r[1]>w-.2))continue;let z=tz-H/2;for(const[l,W,h]of rows){for(const[p,x]of l)p.home=[tx-W/2+x,z+h/2,s];z+=h+gap}return}}
 const cell=(p,r,c)=>{const[h,w]=dims(p),[bx,bz]=lay.box;return[bx+(c+w/2-B.w/2)*U,bz+(r+h/2-B.h/2)*U]};
 function goal(p){if(held?.p==p&&held.moved)return[held.x,1.15,held.z,U];if(p.at)return[...(([x,z])=>[x,.17*U,z])(cell(p,...p.at)),U];const[x,z,s]=p.home;return[x,.18,z,s]}
 function clear(){if(!B)return;for(const p of B.pieces)p.m&&stage.free(p.m);box&&(box.g.removeFromParent(),box.g.traverse(o=>o.geometry?.dispose()));B=box=null;held=null}
 // 새 도시락. list를 주면 연습 문제
 function deal(rows,color,level,opt){clear();lay=place();B=createPuzzle(rand,rows,level,opt);U=Math.min(1.5,7/(B.w+.6),5.6/(B.h+.5));box=stage.bento(B.map,B.h,B.w,color);box.g.scale.setScalar(U);const t=stage.trayFor(lay.tray[2],lay.tray[3]);t.position.set(lay.tray[0],0,lay.tray[1]);arrange();
  B.pieces.forEach((p,i)=>{p.m=stage.food(p.f);p.rot=angle(p);S.add(p.m);const[x,z,s]=p.home;p.p=[x,calm?.18:4+i*.7,z];p.s=s;p.v=0;p.bump=0});phase=calm?'play':'in';ph=0;clock=0;plan=null}
 function next(){design=made<BOXES.length?made:4+Math.floor(rand()*(BOXES.length-4));const b=BOXES[design];deal(b.rows,b.c,Math.min(design,made),{spin:made<1?0:G.D.spin||.3});
  const news=FOODS.filter(f=>f.from==made&&made>0).map(f=>f.name);if(G.mode=='play'&&made){const name=b.name;note(lay.box[0],lay.box[1]-.4,name,news.length?tr`새 음식: ${news.join(', ')}`:'')}
  if(gift){gift=false;const p=B.assist();if(p){p.bump=1;note(lay.box[0],lay.box[1]+1,tr('셰프의 손길!'),'')}}}
 const par=()=>4+B.pieces.length*2.6;
 function complete(){phase='out';ph=0;total++;sfx.win();held=null;const fast=clock<par(),e=G.D.pts||10;combo=fast?combo+1:0;let pts=B.size*e*(1+Math.min(Math.max(0,combo-1),8)*.15)+(fast?B.size*e*.5:0);pts=Math.round(pts*(rush?2:1));
  if(!G.tut&&G.mode=='play'){G.score+=pts;left=Math.min(FULL,left+(G.D.more||14));if(fast&&++quick%3==0){gift=true;sfx.power()}if(design+1>seen()){env.store.set('bento-box',String(design+1))}}
  note(lay.box[0],lay.box[1]-.2,'+'+pts,fast?combo>1?tr`번개 포장 ${combo}번째!`:tr('번개 포장!'):tr('완성!'));for(const p of B.pieces)G.spray(p.p[0],1,p.p[2],3,'#ffd23a',3.4,.2)}
 function drop(p,r,c){if(!B.put(p,r,c))return false;p.bump=1;tone(420,300,.08,.35,'triangle');const[x,z]=cell(p,r,c);G.spray(x,.5,z,4,'#fff3cf',1.8,.2);if(B.done)complete();return true}
 function spin(p){p.at=null;B.turn(p);arrange();tone(560,760,.07,.22,'triangle');lesson&&(lesson.turned=true)}
 // 끌고 있는 음식이 들어갈 자리
 function under(h=held){if(!h)return null;const p=h.p,[a,b]=dims(p),[bx,bz]=lay.box,c=(h.x-bx)/U-b/2+B.w/2,r=(h.z-bz)/U-a/2+B.h/2;let best=null,d0=.72;for(const[y,x]of[[Math.round(r),Math.round(c)],[Math.floor(r),Math.floor(c)],[Math.ceil(r),Math.floor(c)],[Math.floor(r),Math.ceil(c)],[Math.ceil(r),Math.ceil(c)]]){const d=Math.hypot(y-r,x-c);if(d<d0&&B.fits(p,y,x)){d0=d;best=[y,x]}}const over=r>-1&&c>-1&&r<B.h-a+1&&c<B.w-b+1;return{best,over,near:[Math.round(r),Math.round(c)]}}
 // 자동 조종: 풀이를 따라 하나씩 끌어다 놓는다
 function auto(dt,wait){if(phase!='play'||!B||(think+=dt)<wait)return;think=0;const s=B.solve();if(s===null){B.assist();return}if(!s.length)return;const q=s[0],p=B.pieces[q.i];if(p.k!=q.k){spin(p);return}drop(p,q.r,q.c)}
 function advance(dt,run){ph+=dt;swing+=dt;
  if(phase=='in'&&ph>.45)phase='play';
  if(phase=='play'){if(run){clock+=dt;left-=dt;if(left<=0){left=0;if(G.mode=='play'&&!G.tut){phase='end';held=null;sfx.warn();G.say(tr('점심시간 끝!'));G.end()}}else if(left<8&&Math.floor(left)!=Math.floor(left+dt)){tone(880,820,.06,.2,'square');G.crowd.gasp()}}}
  else if(phase=='out'&&ph>OUT+(calm?.1:.75)){if(!lesson){made++;next()}else{phase='done'}}}
 function draw(dt){if(!B)return;const e=1-Math.exp(-dt*16),[bx,bz]=lay.box,out=phase=='out'||phase=='done',u=out?cl((ph-OUT)/.7,0,1):0,go=out&&!calm&&!lesson?ease(u)*16:0,enter=phase=='in'&&!calm?(1-ease(cl(ph/.45,0,1)))*-14:0;
  box.g.position.set(bx+go+enter,0,bz);box.lid.visible=out;if(out){const f=calm?1:cl(ph/.42,0,1);box.lid.position.y=.72+(1-f*f)*5;if(f>=1&&!box.shut){box.shut=true;tone(180,120,.1,.5,'triangle');G.spray(bx,1,bz,14,'#fff3cf',5,.2);if(!calm)G.shake=Math.max(G.shake,.12)}}
  for(const p of B.pieces){const[x,y,z,s]=goal(p),hold=held?.p==p&&held.moved,k=hold?1-Math.exp(-dt*26):e;p.p[0]+=(x-p.p[0])*k;p.p[2]+=(z-p.p[2])*k;
   // 처음에는 위에서 톡톡 떨어진다
   if(phase=='in'||p.p[1]>1.5&&!hold){p.v-=46*dt;p.p[1]+=p.v*dt;if(p.p[1]<y){p.p[1]=y;p.v=0;p.bump=.8}}else p.p[1]+=(y-p.p[1])*k;
   p.s+=(s-p.s)*e;p.way??=p.k;p.way+=(p.k-p.way%4+4)%4;const w=-p.way*Math.PI/2;p.rot+=(w-p.rot)*(1-Math.exp(-dt*20));p.bump=Math.max(0,p.bump-dt*3.4);const q=calm?0:Math.sin(p.bump*9.4)*p.bump*.14,m=p.m;m.position.set(p.p[0]+go,p.p[1]-(out&&calm?0:0),p.p[2]);m.rotation.set(hold&&!calm?.1:0,p.rot,hold&&!calm?Math.sin(swing*5)*.05:0);m.scale.set(p.s*(1+q),p.s*(1-q),p.s*(1+q))}
  // 내려놓을 자리: 되면 초록, 안 되면 빨강
  const h=held?.moved&&under();let n=0;if(h&&(h.best||h.over)){const[r,c]=h.best||h.near;for(const[a,b]of B.shape(held.p)){if(!h.best&&B.zone(r+a,c+b)==null)continue;const m=stage.hint[n++];m.visible=true;m.position.set(bx+(c+b+.5-B.w/2)*U,(h.best?.2:.76)*U,bz+(r+a+.5-B.h/2)*U);m.scale.setScalar(U);m.material.color.set(h.best?'#58d02f':'#ff5a45');m.material.opacity=h.best?.85:.5}}for(;n<stage.hint.length;n++)stage.hint[n].visible=false;
  const H=G.wide>1?1:1.25;for(const q of notes)if(q.l>0){q.l-=dt;q.m.position.y+=dt*.5;const k=(1+.3*Math.max(0,q.l-1.3)/.2)*(G.tall?1:1.2)*H;q.m.scale.set(6.4*k,2.4*k,1);q.m.material.opacity=cl(q.l*3,0,1);q.m.visible=q.l>0}}
 // ---- 손가락
 const ray=new T.Raycaster(),flat=new T.Plane(new T.Vector3(0,1,0),-.35),v2=new T.Vector2(),v3=new T.Vector3();
 function spot(e){v2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(v2,G.cam);return ray.ray.intersectPlane(flat,v3)?[v3.x,v3.z]:null}
 function pick([x,z]){const[bx,bz]=lay.box,q=B.at(Math.floor((z-bz)/U+B.h/2),Math.floor((x-bx)/U+B.w/2));if(q)return q;let best=null,d0=.55;for(const p of B.pieces){if(p.at)continue;const[a,b]=dims(p),[hx,hz,s]=p.home;for(const[r,c]of B.shape(p)){const d=Math.max(0,Math.hypot(x-hx-(c+.5-b/2)*s,z-hz-(r+.5-a/2)*s)-s*.5);if(d<d0){d0=d;best=p}}}return best}
 function carry(e){const q=spot(e);if(!q||!held)return;const[a]=dims(held.p),up=e.pointerType=='mouse'?0:a/2*U+.55;held.x=q[0]+held.dx;held.z=q[1]+held.dz-up}
 const g={
  items:{rush:{start(){rush=true},end(){rush=false}}},
  reset(){rand=G.fork(3);made=0;left=FULL;combo=quick=total=0;gift=rush=false;lesson=null;think=0;for(const n of notes){n.l=0;n.m.visible=false}next();draw(0)},
  down(e){if(phase!='play'||held||!B)return;const q=spot(e),p=q&&pick(q);if(!p)return;const[x,z]=p.at?cell(p,...p.at):p.home;held={p,sx:e.clientX,sy:e.clientY,moved:false,was:p.at,dx:p.at?x-q[0]:(x-q[0])*U/p.home[2],dz:p.at?z-q[1]:(z-q[1])*U/p.home[2],x,z};const m=Math.max(...dims(p))/2*U;held.dx=cl(held.dx,-m,m);held.dz=e.pointerType=='mouse'?cl(held.dz,-m,m):0;p.bump=.5},
  move(e){if(!held)return;if(!held.moved&&Math.hypot(e.clientX-held.sx,e.clientY-held.sy)>9){held.moved=true;held.p.at=null;tone(330,520,.06,.2,'triangle')}if(held.moved)carry(e)},
  up(e){const h=held;if(!h)return;if(!h.moved){held=null;if(e.type!='pointercancel'&&phase=='play'&&!h.was)spin(h.p);return}const u=under(h);held=null;if(e.type=='pointercancel'||phase!='play')return;if(u.best)drop(h.p,...u.best);else if(u.over){sfx.plop();h.p.bump=.6}},
  // 자판: 마우스로 든 채 R이나 스페이스를 누르면 돌아간다
  key(c){if((c=='KeyR'||c=='Space')&&held){const h=held.p,m=held.moved;spin(h);held.moved=m}},
  idle(dt){if(!B||G.tall!=lay.tall)relay();auto(dt,.7);advance(dt,false);G.score=0;draw(dt)},
  step(dt){if(G.tall!=lay.tall)relay();advance(dt,!G.tut);if(!G.tut)G.extra(`<div class="air" role="img" aria-label="${tr('남은 시간')}"><i style="width:${Math.round(cl(left/FULL,0,1)*50)*2}%"${left<10?' class="low"':''}></i></div>`);else G.extra('');draw(dt)},
  endStart(){sfx.win();held=null},ending(t,dt){swing+=dt;draw(dt)},
  camera(m){const l=lay||place(),area=G.tall?[-3.95,3.95,-5,8.05]:[-8.9,8.2,-3.8,4.1],c=frame(G.cam,area,{y:.3,pitch:60,top:G.tall?cl(120/innerHeight,.1,.2):.08,bottom:G.tall?.03:.02});if(m=='over')return[l.box[0],8,l.box[1]+10,l.box[0],0,l.box[1]-1];if(m=='menu'){c[1]*=1.08;c[2]+=1}return c},
  tempo:()=>[left<10?1.2:rush?1.14:1,rush],status:()=>tr`${Math.ceil(left)}초`,stat:()=>tr`도시락 ${total}개 완성, 모은 도시락 ${seen()}/${BOXES.length}`,net:()=>[combo,made],far:()=>made/14,
  bot(){auto(1/60,.3);return{}},
  tut:[{text:tr('음식을 손가락으로 끌어다 도시락 칸에 담아 보세요. 빈틈없이 채우면 완성!'),begin(){teach(['000','000'],[[0,0],[0,0],[1,0],[1,0]])},done:()=>phase=='done'},
   {text:tr('음식을 톡 누르면 돌아가요. 돌려서 알맞게 채워 보세요!'),begin(){teach(['000','000','000'],[[3,1],[3,1],[3,0]].map(([f,k])=>[f,k]))},done:()=>phase=='done'&&lesson.turned},
   {text:tr('칸막이는 넘을 수 없어요. 칸마다 알맞은 음식을 골라 담아 보세요!'),begin(){teach(['0001','0001'],[[3,0],[0,0],[1,0],[0,1]])},done:()=>phase=='done'}],
  get board(){return B},get busy(){return phase!='play'},get left(){return left},set left(v){left=v},get made(){return made},set made(v){made=v;next()},get gift(){return gift},cell:(p,r,c)=>cell(p,r,c),drop,spin};
 function teach(rows,list){lesson={turned:false};deal(rows,'#e4402c',0,{list:list.map(([f,k])=>({f,k}))})}
 // 화면을 돌리면 통과 쟁반의 자리를 다시 잡는다
 function relay(){if(!B){next()}else{lay=place();const t=stage.trayFor(lay.tray[2],lay.tray[3]);t.position.set(lay.tray[0],0,lay.tray[1]);held=null;arrange()}}
 g.dispose=()=>clear();
 return g});
