// 한입 톡톡: 셰프 두부가 국자로 음식 친구를 던져 같은 친구 셋을 붙인다. 판 규칙은 board.js, 가게와 배우는 stage.js에 있다
import {tr,SIGN} from '../../js/lang.js';
import {createGame,T,cl,ease,seg} from '../../js/kit.js';
import {character} from '../../js/chars.js';
import {merge} from '../../js/farm/models.js';
import {createBoard,W,LIMIT,ROW,WALL} from './board.js';
import {createStage,TOPY,GUN,BOX} from './stage.js';
import {createParts} from '../../js/parts.js';
// 난이도가 오르면 뒤쪽 친구가 하나씩 더 나온다. 접시 색을 모두 다르게 해서 멀리서도 가려진다
const WHO=[['kimbap','#ffc02e','#3f9b3f'],['shrimp','#17b890','#ff8a5c'],['tok','#ff4f3a','#fffdf6'],['tofu','#3f8cff','#fffdf6'],['fridge','#7fcf2f','#ffd75c'],['mandu','#9a62f5','#fff0d2']];
const SPEED=27,POP=.22,WAVE=.045,MAXA=1.36,N=(LIMIT+5)*W+40,NEXT=[1.42,.98],OY=GUN-TOPY;
export const mount=(root,env)=>createGame(root,env,{id:'tok',title:tr('한입 톡톡'),bg:'#e87f8f',ground:'#b9705c',rich:true,endLen:3.4,camSpeed:7,
 how:[tr('겨누고 손을 떼면 친구가 날아가요.'),tr('같은 친구 셋이 붙으면 냠!'),tr('위쪽을 끊으면 매달린 친구들도 우수수!'),tr('친구들이 점선 아래까지 차면 끝나요.')],
 ranks:[[0,tr('떡꼬치 한 개')],[2500,tr('야식 한 접시')],[7000,tr('야시장 단골')],[15000,tr('소문난 맛집')],[30000,tr('야시장의 별')],[60000,tr('전설의 국자')]]},G=>{
 const{S,add,rbox,cyl,mat,glow,sfx,tone,hiss,calm}=G,O=new T.Object3D(),col=new T.Color(),K=createParts(G,'tok'),stage=createStage(G,K);G.lift=5;
 const inst=(g,m,n=N,cast=true)=>{const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;o.castShadow=cast;o.receiveShadow=cast;o.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(o);return o};
 const round=(r,h)=>new T.LatheGeometry([[0,-h/2],[r*.8,-h/2],[r*.97,-h*.28],[r,0],[r*.95,h*.32],[r*.86,h/2],[r*.8,h*.42],[0,h*.36]].map(p=>new T.Vector2(...p)),36).rotateX(Math.PI/2);
 const skin=G.look?new T.MeshPhysicalMaterial({vertexColors:true,roughness:.42,clearcoat:.45,clearcoatRoughness:.3}):new T.MeshStandardMaterial({vertexColors:true,roughness:.6});
 const dish=inst(round(.485,.2),K.wet('#fff',.28,.8)),rim=inst(round(.385,.06),mat('#fff',{roughness:.4}),N,false);for(const m of[dish,rim])for(let i=0;i<N;i++)m.setColorAt(i,col.set('#fff'));
 const tint=WHO.map(w=>new T.Color(w[1])),pale=WHO.map(w=>new T.Color(w[1]).lerp(new T.Color('#fff'),.36)),HOT=new T.Color('#3a1c1c'),MIX=new T.Color('#fff'),WARM=new T.Color('#ff8a3c');
 const fit=(q,k)=>{q.computeBoundingBox();const b=q.boundingBox,s=k/Math.max(b.max.x-b.min.x,b.max.y-b.min.y);q.translate(-(b.max.x+b.min.x)/2,-(b.max.y+b.min.y)/2,-(b.max.z+b.min.z)/2);q.scale(s,s,s*.8);return q};
 const face=(id,mood)=>{const[g,look]=character(id);look(mood,false);g.children[0].rotation.y*=.45;return fit(merge(g),.7)},calmly=WHO.map(([id])=>inst(face(id,'idle'),skin)),happy=WHO.map(([id])=>inst(face(id,'happy'),skin));
 // 고추와 비빔밥
 const part=(f,k)=>{const g=new T.Group();f(g);const q=merge(g);g.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});return fit(q,k)};
 const chili=inst(part(g=>{for(let i=0;i<9;i++){const u=i/8;add(new T.SphereGeometry(.3*(1-u*.8),16,12),'#f0301e',Math.sin(u*1.5)*.55,-u*1.25,0,g)}add(cyl(.2,.3,.16,16),'#4f9438',0,.24,0,g);add(cyl(.05,.07,.4,10),'#4f9438',-.06,.48,0,g).rotation.z=.4},.72),skin,8);
 const bibim=inst(part(g=>{add(cyl(.95,.7,.5,30),'#4a3a36',0,0,0,g).rotation.x=Math.PI/2;['#ff8a2b','#3f9b3f','#fffdf5','#a8703c','#ffdc3a','#e4472f'].forEach((c,i)=>{const a=i*1.047;add(new T.SphereGeometry(.34,14,10),c,Math.cos(a)*.5,Math.sin(a)*.5,.22,g)});add(new T.SphereGeometry(.36,18,12),'#fff',0,0,.32,g).scale.z=.6;add(new T.SphereGeometry(.2,16,10),'#ffb81f',0,0,.52,g)},.78),skin,8);
 const all=[dish,rim,...calmly,...happy,chili,bibim];
 // ---- 겨누는 점선과 도착할 자리
 const dots=inst(new T.CircleGeometry(.085,14),glow('#fff',{transparent:true,opacity:.95}),70,false),ghost=add(new T.RingGeometry(.37,.47,32),glow('#fff',{transparent:true}),0,0,.05,S,false);ghost.receiveShadow=false;ghost.visible=false;
 // ---- 다음 친구를 올려 두는 접시와 바꾸기 표시
 add(cyl(.46,.36,.12,28),'#fff6e6',NEXT[0],.4,.35);const swapT=(()=>{const c=document.createElement('canvas');c.width=192;c.height=64;const g=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const go=()=>{g.clearRect(0,0,192,64);g.font=`40px ${SIGN},sans-serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=10;g.strokeStyle='#4a1f14';g.strokeText(tr('바꾸기'),96,46);g.fillStyle='#fff';g.fillText(tr('바꾸기'),96,46);t.needsUpdate=true};go();document.fonts?.ready.then(go);return t})();
 const label=new T.Sprite(new T.SpriteMaterial({map:swapT,transparent:true,depthTest:false,toneMapped:false}));label.scale.set(2.3,.767,1);label.position.set(NEXT[0],.12,1.4);label.renderOrder=8;S.add(label);
 // 튀어 오르는 점수
 const notes=[...Array(5)].map(()=>{const c=document.createElement('canvas');c.width=320;c.height=160;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false,toneMapped:false}));m.scale.set(2.8,1.4,1);m.visible=false;m.renderOrder=9;S.add(m);return{c,t,m,l:0}});let ni=0;
 function note(x,y,a,b){const n=notes[ni=(ni+1)%notes.length],g=n.c.getContext('2d');g.clearRect(0,0,320,160);g.textAlign='center';g.lineJoin='round';g.strokeStyle='#5b2a10';for(const[s,h,f,c]of [[a,b?64:96,60,'#fff'],[b,126,44,'#ffe27a']])if(s){g.font=`${f}px ${SIGN},sans-serif`;g.lineWidth=14;g.strokeText(s,160,h);g.fillStyle=c;g.fillText(s,160,h)}n.t.needsUpdate=true;n.l=1;n.m.visible=true;n.m.position.set(cl(x,-2.9,2.9),cl(y,3,TOPY-.4),1.4)}
 // ---- 상태. 판은 던진 친구가 붙는 순간 바로 바뀌고, 터지고 떨어지는 모습은 따로 이어진다
 let B,rand=G.rand,ang=0,aim=false,off=false,load=null,next=null,fly=null,want=null,cool=0,row=9,lines=0,combo=0,best=0,eaten=0,fell=0,over=0,think=0,fever=false,pops=[],falls=[],path=null,grab=null,swapped=false,shots=0,last=null,sw=0,hero=[],warned=false,demo=null;
 const hard=()=>G.D.kinds||4,gap=()=>Math.max(1,(G.D.row||14)*Math.pow(G.D.quick||.96,lines)),pos=p=>{const[x,y]=B.xy(p.r,p.c);return[x,y+TOPY]};
 const fresh=p=>{p.dy=0;p.bx=p.by=0;p.ph=(p.r*2.3+p.c*1.7)%6.28;return p};
 const ball=k=>({k,s:.2});
 function deal(f){B=createBoard(rand,hard());if(f)f();else B.push(G.D.start||5);B.cells().forEach(fresh);ang=0;aim=off=false;fly=want=grab=path=demo=null;cool=0;lines=0;row=gap();combo=0;over=0;pops=[];falls=[];swapped=false;shots=0;last=null;warned=false;load=ball(B.draw());next=ball(B.draw())}
 // 새 줄이 내려온다
 function down(n=1){for(let i=0;i<n;i++){B.push();for(const p of B.cells()){p.bx??fresh(p);p.dy=Math.min(3,(p.dy||0)+ROW)}}path=null;tone(170,110,.12,.3,'triangle')}
 const rows=()=>B.rows;
 function fire(){if(over||!load)return;if(fly||cool>0){want=ang;return}const t=B.trace(0,OY,ang);fly={k:load.k,t,d:0,i:0,x:0,y:GUN};load=next;load.s=.55;next=ball(B.draw());shots++;stage.throw();tone(300,760,.13,.3,'triangle');path=null}
 function swap(){if(over||!load||!next)return;[load,next]=[next,load];sw=1;swapped=true;path=null;tone(520,700,.07,.2,'triangle')}
 function land(){const f=fly;fly=null;cool=.07;const h=B.hit(f.t.cell,f.k);last={pop:h?.pop.size||0,fall:h?.fall.length||0,bounce:f.t.bounce,swapped};if(!h)return;const[x,y]=pos(h.me);h.me.k=f.k;
  // 부딪힌 둘레가 살짝 밀린다
  for(const p of B.cells()){const[u,v]=pos(p),d=Math.hypot(u-x,v-y);if(d<1.9&&d>.1){const k=.16*(1-d/2.1);p.bx+=(u-x)/d*k;p.by+=(v-y)/d*k}}
  B.apply(h);if(B.at(h.me.r,h.me.c)==h.me){fresh(h.me);h.me.bx=(f.x-x)*.6;h.me.by=(f.y-y)*.6}
  const n=h.pop.size,m=h.fall.length;path=null;
  if(!n){combo=0;sfx.plop();return}
  let sx=0,sy=0;for(const[p,w]of h.pop){const[a,b]=pos(p);sx+=a;sy+=b;pops.push({k:p.k,x:a+(p.bx||0),y:b,t:-w*WAVE})}
  h.fall.sort((a,b)=>b.r-a.r).forEach((p,i)=>{const[a,b]=pos(p);falls.push({k:p.k,x:a,y:b,vx:(a<0?-1:1)*(.3+(p.c%3)*.35),vy:2.2+(p.c%4)*.5,t:-.06-i*.03,r:0,b:a<0?0:1})});
  combo++;best=Math.max(best,combo);eaten+=n+m;fell+=m;const e=G.D.pts||10,pts=Math.round((n*e*(1+Math.min(combo-1,10)*.15)+m*e*2*(1+Math.min(m,15)*.1))*(fever?2:1));if(!G.tut&&G.mode=='play')G.score+=pts;
  note(sx/n,sy/n,'+'+pts,m>2?tr`우수수 ${m}개`:combo>1?tr`콤보 ${combo}`:'');stage.cheer(Math.min(5,m));
  const q=440*Math.pow(2,Math.min(combo-1,12)/12);tone(q,q*1.5,.12,.3,'triangle');tone(q*1.5,q*2,.14,.18,'sine',.06);if(f.k=='hot'){hiss(900,200,.35,.7,'lowpass');if(!calm)G.shake=Math.max(G.shake,.3)}if(f.k=='mix')sfx.power();if(m>7){sfx.win();if(!calm)G.shake=Math.max(G.shake,.2)}
  // 상: 세 번 이어 맞추면 고추, 한 번에 열 넘게 먹으면 비빔밥
  if(!G.tut&&typeof next.k=='number'){if(n+m>=10&&typeof f.k=='number'){next=ball('mix');sfx.power();note(NEXT[0],3,tr('비빔밥!'),'')}else if(combo%3==0){next=ball('hot');sfx.power();note(NEXT[0],3,tr('고추!'),'')}}
  // 판에서 사라진 친구가 손에 남아 있으면 있는 친구로 바꾼다
  const have=new Set(B.cells().map(p=>p.k));if(have.size&&!G.tut)for(const b of[load,next])if(typeof b.k=='number'&&!have.has(b.k)){b.k=B.draw();b.s=.3}}
 function advance(dt,run){
  if(fly){fly.d+=SPEED*dt;let l=fly.d,i=0;const p=fly.t.pts;for(;i<p.length-1;i++){const s=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);if(l<=s){const u=s?l/s:1;fly.x=p[i][0]+(p[i+1][0]-p[i][0])*u;fly.y=p[i][1]+(p[i+1][1]-p[i][1])*u+TOPY;break}l-=s}if(i>fly.i){fly.i=i;if(i<p.length-1){tone(260,200,.06,.25);G.spray(p[i][0]+Math.sign(p[i][0])*.45,p[i][1]+TOPY,.3,3,'#ffe9b8',1.6,-9)}}if(i>=p.length-1){[fly.x,fly.y]=p[p.length-1];fly.y+=TOPY;land()}}
  else if((cool-=dt)<=0&&want!=null){const a=ang;ang=want;want=null;fire();ang=a}
  if(run&&!over)row-=dt;
  if(run&&!over&&!fly){
   if(row<=0){lines++;B.kinds=hard();row=gap();down();warned=false}
   else if(row<1.1&&!warned){warned=true;tone(620,480,.1,.2,'square')}
   // 판이 비어 가면 바로 채워 쉴 틈이 없게 한다. 모두 먹으면 큰 보너스
   if(!rows()){const e=(G.D.pts||10)*50*(fever?2:1);if(G.mode=='play')G.score+=e;note(0,7,'+'+e,tr('싹쓸이!'));sfx.win();down(G.D.start||5);row=gap()}else if(rows()<4)down();
   if(rows()>LIMIT){over=1e-3;aim=false;want=null;sfx.warn();if(G.mode=='play')G.say(tr('접시가 가득 찼어요!'))}}
  if(over)over+=dt;
  for(const p of pops){const was=p.t;p.t+=dt;if(was<0&&p.t>=0){const c=WHO[p.k]||[0,'#ff5a2a','#ffd23a'];G.spray(p.x,p.y,.4,5,c[1],2.8,-9);G.spray(p.x,p.y,.4,2,c[2],2.3,-9)}}pops=pops.filter(p=>p.t<POP);
  for(const p of falls){p.t+=dt;if(p.t<0)continue;p.vy-=24*dt;p.y+=p.vy*dt;const tx=(p.b?1:-1)*BOX;p.vx+=((tx-p.x)*3.2-p.vx)*Math.min(1,dt*5);p.x+=p.vx*dt;p.r+=dt*p.vx*1.5;if(p.y<1){p.done=true;stage.catch(p.b);G.spray(tx,1.1,.6,4,WHO[p.k]?.[1]||'#ffd23a',2.4,.3);tone(500+Math.random()*350,900,.08,.16,'triangle')}}falls=falls.filter(p=>!p.done)}
 // ---- 그리기
 function draw(dt){let nd=0,nh=0,nm=0;const c0=WHO.map(()=>0),c1=WHO.map(()=>0),t=G.clock,play=G.mode=='play',shake=play&&!G.tut&&row<1.1&&!calm&&!over;
  const put=(k,x,y,z,s,rot,glad,sx=1,sy=1)=>{if(s<=.01||nd>=N)return;const sp=typeof k!='number';O.rotation.set(0,0,rot);O.position.set(x,y,z);O.scale.set(s*sx,s*sy,s);O.updateMatrix();dish.setMatrixAt(nd,O.matrix);dish.setColorAt(nd,k=='hot'?HOT:k=='mix'?col.copy(MIX).lerp(WARM,.5+.5*Math.sin(t*5)):tint[k]);O.position.z=z+.09*s;O.updateMatrix();rim.setMatrixAt(nd,O.matrix);rim.setColorAt(nd,k=='hot'?col.copy(WARM).lerp(HOT,.3+.3*Math.sin(t*7)):k=='mix'?MIX:pale[k]);nd++;O.position.z=z+.34*s;O.updateMatrix();sp?k=='hot'?nh<8&&chili.setMatrixAt(nh++,O.matrix):nm<8&&bibim.setMatrixAt(nm++,O.matrix):glad?happy[k].setMatrixAt(c1[k]++,O.matrix):calmly[k].setMatrixAt(c0[k]++,O.matrix)};
  const e=Math.min(1,dt*11);
  if(!hero.length){for(const p of B.cells()){p.dy+=(0-p.dy)*e;if(p.dy<.002)p.dy=0;p.bx-=p.bx*e;p.by-=p.by*e;const[x,y]=pos(p),Y=y+p.dy+p.by,low=p.r>=LIMIT-2&&play&&!calm;put(p.k,x+p.bx+(shake?Math.sin(t*46+p.ph)*.022:0)+(low?Math.sin(t*30+p.ph)*.018:0),Y+(calm?0:Math.sin(t*2+p.ph)*.012),0,seg(TOPY+.75-Y,0,.35),0,false)}
   for(const p of pops){if(p.t<0){put(p.k,p.x,p.y,.05,1,0,true);continue}const u=p.t/POP;put(p.k,p.x,p.y,.3*Math.sin(Math.min(1,u)*3.14),u<.35?1+u*.8:1.28*(1-seg(u,.35,1)),u*u*.6,true)}
   for(const p of falls)put(p.k,p.x,p.y,.55,cl(1-(1.8-p.y)*.35,.6,1),p.r,true);
   if(fly)put(fly.k,fly.x,fly.y,.12,1,calm?0:-fly.d*.35*Math.sign(ang||1),true);
   sw=Math.max(0,sw-dt*5);if(load&&!over){load.s+=(1-load.s)*Math.min(1,dt*13);next.s+=(1-next.s)*Math.min(1,dt*13);const u=ease(sw),X=NEXT[0]*u,lift=Math.sin(sw*3.14)*.5;put(load.k,X,GUN+(NEXT[1]-GUN)*u+lift,.6,load.s*(1-.22*u),0,aim);put(next.k,NEXT[0]*(1-u),NEXT[1]+(GUN-NEXT[1])*u-lift*.4,.5,next.s*(.78+.22*u),0,false)}}
  else for(const h of hero){const u=cl((h.t-h.d)/.45,0,1);if(!u)continue;put(h.k,h.x,h.y+(calm||h.t<1?0:Math.abs(Math.sin(t*3.2+h.k))*.2),.3,1.95*ease(u)*(1+Math.sin(u*3.14)*.25),calm?0:Math.sin(t*2.4+h.k)*.07,true)}
  dish.count=rim.count=nd;chili.count=nh;bibim.count=nm;calmly.forEach((m,i)=>m.count=c0[i]);happy.forEach((m,i)=>m.count=c1[i]);for(const m of all)m.instanceMatrix.needsUpdate=true;dish.instanceColor.needsUpdate=rim.instanceColor.needsUpdate=true;
  // 점선: 겨눌 때 또렷하고, 아닐 때는 옅게 남는다
  let nl=0;const show=(play&&!off||demo)&&!over&&!hero.length&&load;ghost.visible=false;if(show){if(!path||path.a!=ang){path=B.trace(0,OY,ang);path.a=ang}const L=Math.min(path.len,G.tut?99:G.D.guide||99),step=.46;let base=0,i=0;const p=path.pts;for(let d=.8+(calm?0:(t*1.6)%step);d<L&&nl<70;d+=step){while(i<p.length-1){const s=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);if(d<=base+s)break;base+=s;i++}if(i>=p.length-1)break;const s=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]),u=(d-base)/s;O.rotation.set(0,0,0);O.position.set(p[i][0]+(p[i+1][0]-p[i][0])*u,p[i][1]+(p[i+1][1]-p[i][1])*u+TOPY,.3);O.scale.setScalar((aim?1:.72)*(1-.45*d/Math.max(L,8)));O.updateMatrix();dots.setMatrixAt(nl++,O.matrix)}
   dots.material.opacity=aim?.98:.5;if(L>=path.len&&aim){const[x,y]=B.xy(...path.cell);ghost.visible=true;ghost.position.set(x,y+TOPY,.12);ghost.material.color.copy(typeof load.k=='number'?pale[load.k]:WARM);ghost.material.opacity=.95;ghost.scale.setScalar(calm?1:1+Math.sin(t*7)*.04)}}
  dots.count=nl;dots.instanceMatrix.needsUpdate=true;label.visible=play&&!over&&!hero.length;
  stage.step(dt,{danger:play&&rows()>=LIMIT-1?1:0,fever,party:!!hero.length});
  for(const n of notes)if(n.l>0){n.l-=dt;n.m.position.y+=dt*.9;const k=1+.35*Math.max(0,n.l-.85)/.15;n.m.scale.set(2.8*k,1.4*k,1);n.m.material.opacity=cl(n.l*3.5,0,1);n.m.visible=n.l>0}}
 // ---- 손가락
 const ray=new T.Raycaster(),flat=new T.Plane(new T.Vector3(0,0,1),-.3),v2=new T.Vector2(),v3=new T.Vector3();
 function spot(e){v2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(v2,G.cam);return ray.ray.intersectPlane(flat,v3)?[v3.x,v3.y]:null}
 const onNext=q=>q&&(Math.hypot(q[0]-NEXT[0],q[1]-NEXT[1]+.2)<.85||Math.hypot(q[0],q[1]-GUN)<.6);
 function point(q){if(!q)return;off=q[1]<GUN+.25;if(!off)ang=cl(Math.atan2(q[0],q[1]-GUN),-MAXA,MAXA)}
 // 자동 조종: 여러 각도를 견주어 가장 많이 먹는 곳, 없으면 같은 친구 옆이나 가장 높은 자리
 function plan(k,n=54){let top=-1e9,a=0;for(let i=0;i<=n;i++){const q=-1.3+2.6*i/n,t=B.trace(0,OY,q),h=B.hit(t.cell,k);if(!h)continue;const v=h.pop.size?20+h.pop.size+h.fall.length*2:-t.cell[0]+B.touch(h.me).filter(p=>p.k==k).length*4;if(v>top){top=v;a=q}}return[a,top]}
 function auto(dt,wait){if(over||fly||falls.length>30||(think+=dt)<wait)return;if(!demo){const[a,v]=plan(load.k),[b,w]=typeof next.k=='number'||v<20?plan(next.k):[0,-1e9];if(w>v+3){swap();demo={a:b}}else demo={a}}ang+=cl(demo.a-ang,-dt*5,dt*5);if(Math.abs(ang-demo.a)<1e-6){fire();demo=null;think=0}}
 // ---- 연습: 그림대로 판을 놓고, 할 일을 했는지 본다. 엉뚱한 데 던져 어지러워지면 처음부터
 const lesson=(rows,a,b,ok,tries=4)=>({begin(){deal(()=>B.paint(rows));load=ball(a);next=ball(b);this.w=0},done(dt){if(fly||falls.length)return;if(last&&ok(last))return true;if(last&&(last.pop||shots>=tries)&&(this.w+=dt)>.5)return'retry';if(a==b)load.k=next.k=a}});
 const g={
  items:{fever:{start(){fever=true},end(){fever=false}}},
  reset(){rand=G.fork(3);fever=false;best=eaten=fell=0;think=0;hero=[];for(const n of notes){n.l=0;n.m.visible=false}deal();if(!calm)for(const p of B.cells())p.dy=2.5;draw(0)},
  down(e){const q=spot(e);grab={swap:onNext(q),x:e.clientX,y:e.clientY};if(!grab.swap){aim=true;point(q)}},
  move(e){if(!grab)return;if(grab.swap){if(Math.hypot(e.clientX-grab.x,e.clientY-grab.y)<18)return;grab.swap=false}aim=true;point(spot(e))},
  up(e){const s=grab;grab=null;const go=aim&&!off;aim=off=false;if(!s||e.type=='pointercancel'||G.mode!='play')return;if(s.swap)swap();else if(go)fire()},
  // 자판: 좌우로 겨누고 스페이스로 던지고, 아래 화살표로 바꾼다
  key(c){if(c=='Space')fire();else if(c=='ArrowDown'||c=='KeyS'||c=='ArrowUp'||c=='KeyW')swap()},
  idle(dt){if(over>1||!B)deal();auto(dt,.9);advance(dt,true);G.score=0;draw(dt)},
  step(dt){if(G.ax){ang=cl(ang+G.ax*dt*1.5,-MAXA,MAXA);aim=true}else if(!grab)aim=false;advance(dt,!G.tut);
   if(!G.tut){if(over>.9)G.end();const u=cl(row/gap(),0,1);G.extra(`<div class="air" role="img" aria-label="${tr('다음 줄까지 남은 시간')}"><i style="width:${Math.round(u*50)*2}%"${row<2?' class="low"':''}></i></div>`)}else G.extra('');draw(dt)},
  // 끝: 친구들이 가게 안에 크게 모여 인사한다
  endStart(){sfx.win();fly=null;pops=[];falls=[];const n=hard(),L=n>5?[2,2,2]:n>4?[2,1,2]:[2,2];let k=0;hero=L.flatMap((c,r)=>Array.from({length:c},(_,i)=>({k:k++,x:(i-(c-1)/2)*2.4,y:6.6+((L.length-1)/2-r)*2.35,d:.15+k*.12,t:0})))},
  ending(t,dt){for(const h of hero){h.t=t;if(!h.on&&t>h.d){h.on=true;tone(400+h.k*70,700+h.k*70,.14,.25,'triangle');G.spray(h.x,h.y,1,8,WHO[h.k][1],4,-9)}}draw(dt)},
  // 폭과 높이에 모두 들어오게 거리를 맞춘다. 위쪽은 점수 자리로 비운다
  camera(m){const a=G.cam.aspect,k=2*Math.tan(G.cam.fov*Math.PI/360),H=TOPY+2,top=a<.8?cl(118/innerHeight,.1,.21):.02,d=Math.max(9.05/(k*a),H/(k*(1-top)))+.8,V=k*(d-.8),y=-.62+V/2;if(m=='over')return[0,6.6,d*1.25,0,6.6,0];return m=='menu'?[0,y+.9,d*1.1,0,y+.6,0]:[0,y+.3,d,0,y,0]},
  tempo:()=>[fever?1.2:rows()>=LIMIT-1?1.14:1,fever],
  status:()=>tr`다음 줄 ${Math.max(0,Math.ceil(row))}초`,stat:()=>tr`${eaten}개 냠냠, 최고 ${best}콤보`,net:()=>[combo,rows()],
  far:()=>Math.max(lines/12,(eaten+fell)/260),
  bot(){if(G.tut){if(!fly&&!falls.length&&(think+=1/60)>.5){think=0;if(mini.tutI==3&&!swapped)swap();else if(mini.tutI==1){for(let i=0;i<=260;i++){const q=-1.3+i*.01,t=B.trace(0,OY,q);if(t.bounce&&B.hit(t.cell,load.k)?.pop.size){ang=q;break}}fire()}else{ang=plan(load.k,160)[0];fire()}}}else auto(1/60,.35);return{}},
  tut:[{text:tr('손가락을 대고 움직여 겨눈 뒤 떼면 날아가요. 같은 친구 셋을 붙여 보세요! (또는 좌우 화살표와 스페이스)'),...lesson(['.....00.','..11..1.'],0,0,l=>l.pop>0)},{text:tr('벽에 튕겨서도 보낼 수 있어요. 왼쪽 벽을 맞혀 새우 둘을 노려 보세요!'),...lesson(['.....000','.....00','.....11.','....22.'],1,1,l=>l.pop>0&&l.bounce>0,5)},{text:tr('위쪽을 끊으면 매달린 친구가 모두 떨어져요. 맨 위의 친구 둘을 노려 보세요!'),...lesson(['..22....','.01....','.33.....'],2,2,l=>l.fall>0)},{text:tr('작은 접시의 친구를 누르면 서로 바뀌어요. 바꿔서 맞춰 보세요! (또는 아래 화살표)'),...lesson(['...33...','..1..1.'],1,3,l=>l.pop>0&&l.swapped,1)}],
  get board(){return B},get rows(){return rows()},get busy(){return!!(fly||pops.length||falls.length)},get load(){return load},get next(){return next},set aim(a){ang=a},get combo(){return combo},fire,swap,
  // 시험용: 그림대로 판을 놓고 손에 쥘 친구를 정한다
  lab(rows,a,b){const c=combo;deal(()=>B.paint(rows));combo=c;load=ball(a);next=ball(b);load.s=next.s=1}};
 return g});
