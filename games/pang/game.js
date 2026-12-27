// 한입 팡: 옆 친구와 자리를 바꿔 같은 캐릭터를 셋 이상 나란히 맞춘다. 판 규칙은 board.js에 있다
import {createGame,T,cl,ease,seg} from '../../js/kit.js';
import {character} from '../../js/chars.js';
import {merge} from '../../js/farm/models.js';
import {createBoard,W,H} from './board.js';
// 난이도가 오르면 뒤쪽 친구가 하나씩 더 나온다. 흰 친구끼리 헷갈리지 않게 접시 색을 모두 다르게 한다
const WHO=[['tofu','#3f8cff','#fffdf6'],['kimbap','#ffc02e','#3f9b3f'],['shrimp','#17b890','#ff8a5c'],['pancake','#ff6fae','#ffdf9c'],['fridge','#7fcf2f','#ffd75c'],['mandu','#8f5cf2','#fff0d2'],['egg','#ff5a3c','#fff0d6']];
const LONG=60,SWAP=.13,POP=.2,WAVE=.05,GRAV=62;
export const mount=(root,env)=>createGame(root,env,{id:'pang',title:'한입 팡',bg:'#ffcf5c',ground:'#d98a3a',rich:true,endLen:3.4,camSpeed:7,bass:[262,330,392,330,294,349,440,392],
 how:['옆 친구와 자리를 바꿔 셋을 나란히 맞추면 팡! 60초 동안 계속해요.','쉬지 않고 이어 맞추면 콤보가 쌓여 점수가 커져요.','넷을 맞추면 칼, 다섯을 맞추면 젓가락이 생겨요.'],
 ranks:[[0,'한 입 간식'],[1500,'꼬마 도시락'],[4000,'든든한 도시락'],[8000,'삼단 도시락'],[14000,'잔칫상 도시락'],[24000,'전설의 도시락']]},G=>{
 const{S,add,group,box,rbox,cyl,sph,mat,glow,sfx,tone,hiss}=G,N=W*H*2,O=new T.Object3D(),Z=new T.Matrix4().makeScale(0,0,0),col=new T.Color(),calm=G.calm;
 const X=x=>x-(W-1)/2,Y=y=>y+.5;
 // ---- 도시락 통. 판은 똑바로 서 있고 카메라가 앞에서 본다
 const wood=mat('#8a4320',{roughness:.5}),lac=mat('#d9402a',{roughness:.3}),gold=mat('#ffcf5a',{roughness:.3,metalness:.2});
 const back=add(rbox(W+.35,H+.35,.4,.18),mat('#5a2a18',{roughness:.8}),0,H/2,-.38);back.castShadow=false;
 for(const s of[-1,1]){add(rbox(.42,H+1.05,.95,.17),lac,s*(W/2+.3),H/2,-.05);add(rbox(W+1.02,.42,.95,.17),lac,0,H/2+s*(H/2+.3),-.05);add(rbox(.1,H+.5,.1,.04),gold,s*(W/2+.3),H/2,.45);add(rbox(W+.6,.1,.1,.04),gold,0,H/2+s*(H/2+.3),.45);
  for(const q of[-1,1])add(cyl(.17,.17,.12),gold,s*(W/2+.3),H/2+q*(H/2+.3),.44).rotation.x=Math.PI/2}
 add(box(90,.1,60),mat('#ffb84a',{roughness:.9}),0,-.62,-6).castShadow=false;
 // 판이 서 있어서 위에서 오는 햇빛만으로는 접시가 어둡다. 앞에서 한 번 더 비춘다
 const front=new T.DirectionalLight('#fff4e0',G.look?1.5:.7);front.position.set(1.5,H/2+3,12);front.target.position.set(0,H/2,0);S.add(front,front.target);
 const wall=add(new T.PlaneGeometry(120,70),glow('#ffd877'),0,20,-22,S,false);wall.receiveShadow=false;
 for(const[x,y,r,c]of[[-9,3,4,'#ffe39a'],[10,8,5.5,'#ffe39a'],[-7,14,3.4,'#ffe7ab'],[7,-1,3,'#ffc95a']]){const m=add(new T.CircleGeometry(r,48),glow(c),x,y,-21,S,false);m.receiveShadow=false}
 const cell=new T.InstancedMesh(rbox(.95,.95,.08,.036),mat('#7a3d22',{roughness:.7}),W*H);cell.receiveShadow=true;S.add(cell);for(let i=0;i<W*H;i++){O.position.set(X(i%W),Y(i/W|0),-.17);O.updateMatrix();cell.setMatrixAt(i,O.matrix)}
 // ---- 칸. 종류마다 한 번에 그린다: 접시, 보통 얼굴, 웃는 얼굴
 const inst=(g,m,n=N,cast=true)=>{const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;o.castShadow=cast;o.receiveShadow=true;o.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(o);return o};
 const skin=G.look?new T.MeshPhysicalMaterial({vertexColors:true,roughness:.42,clearcoat:.45,clearcoatRoughness:.3}):new T.MeshStandardMaterial({vertexColors:true,roughness:.6});
 const dish=inst(rbox(.9,.9,.2,.09),mat('#fff',{roughness:.35}),N,false),rim=inst(rbox(.74,.74,.05,.022),mat('#fff',{roughness:.4}),N,false);for(const m of[dish,rim])for(let i=0;i<N;i++)m.setColorAt(i,col.set('#fff'));
 const tint=WHO.map(w=>new T.Color(w[1])),pale=WHO.map(w=>new T.Color(w[1]).lerp(new T.Color('#fff'),.34)),GOLD=new T.Color('#ffd23a'),LEMON=new T.Color('#fff3b0');
 // 얼굴이 정면을 보게 세우고 한 칸 크기에 맞춘다
 const face=(id,mood)=>{const[g,look]=character(id);look(mood,false);g.children[0].rotation.y*=.45;const q=merge(g);q.computeBoundingBox();const b=q.boundingBox,s=.71/Math.max(b.max.x-b.min.x,b.max.y-b.min.y);q.translate(-(b.max.x+b.min.x)/2,-(b.max.y+b.min.y)/2,-(b.max.z+b.min.z)/2);q.scale(s,s,s*.8);return q};
 const calmly=WHO.map(([id])=>inst(face(id,'idle'),skin)),happy=WHO.map(([id])=>inst(face(id,'happy'),skin));
 // 칼은 접시 아래쪽(가로)이나 왼쪽(세로)에 얹는다
 const part=f=>{const g=new T.Group();f(g);const q=merge(g);g.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});return q};
 const blade=(p,s=1)=>{const k=new T.Group();k.scale.setScalar(s);p.add(k);add(rbox(.56,.2,.05,.02),'#eef3f8',.13,0,0,k);add(rbox(.56,.05,.06,.02),'#9fb0c2',.13,.08,0,k);add(rbox(.3,.11,.1,.04),'#7a2f16',-.28,.04,0,k);for(const x of[-.35,-.22])add(sph(.022,8),'#ffd75c',x,.04,.055,k);return k};
 const knife=inst(part(g=>blade(g,1.22)),skin,W*H);
 const stick=inst(part(g=>{for(const s of[-1,1]){const k=new T.Group();k.rotation.z=s*.42;k.position.z=s*.05;g.add(k);add(cyl(.05,.032,.86,14),'#c9352a',0,.02,0,k);add(cyl(.053,.05,.14,14),'#ffe08a',0,.36,0,k);add(cyl(.036,.033,.1,14),'#ffe08a',0,-.3,0,k)}}),skin,W*H);
 const stripe=inst(rbox(.96,.17,.03,.014),glow('#fff'),W*H,false);stripe.receiveShadow=false;
 const all=[dish,rim,...calmly,...happy,knife,stick,stripe];
 // 고른 칸과 힌트를 알려주는 테두리
 const frame=()=>{const s=new T.Shape(),r=(p,a,k)=>{const q=a-k;p.moveTo(-q,-a);p.lineTo(q,-a);p.quadraticCurveTo(a,-a,a,-q);p.lineTo(a,q);p.quadraticCurveTo(a,a,q,a);p.lineTo(-q,a);p.quadraticCurveTo(-a,a,-a,q);p.lineTo(-a,-q);p.quadraticCurveTo(-a,-a,-q,-a)};r(s,.52,.2);const h=new T.Path();r(h,.43,.13);s.holes.push(h);return new T.ShapeGeometry(s,8)},edge=frame();
 const ring=[0,1,2].map(i=>{const m=add(edge,glow(i==2?'#ffffff':'#fff7c2',{transparent:true}),0,0,.12,S,false);m.receiveShadow=false;m.visible=false;return m});
 // 줄을 가르는 큰 칼과 지나간 자리의 빛
 const slashes=[0,1,2,3,4,5].map(()=>{const g=group(0,0,1),k=blade(g,2.6),l=add(box(1,.34,.02),glow('#fffbe0',{transparent:true}),0,0,-.25,g,false);l.receiveShadow=false;g.visible=false;return{g,k,l,t:9}});
 // 튀어 오르는 점수
 const notes=[...Array(5)].map(()=>{const c=document.createElement('canvas');c.width=320;c.height=160;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false,toneMapped:false}));m.scale.set(2.6,1.3,1);m.visible=false;m.renderOrder=9;S.add(m);return{c,t,m,l:0}});let ni=0;
 function note(x,y,a,b){const n=notes[ni=(ni+1)%notes.length],g=n.c.getContext('2d');g.clearRect(0,0,320,160);g.textAlign='center';g.lineJoin='round';g.strokeStyle='#5b2a10';for(const[s,h,f,c]of[[a,b?64:96,60,'#fff'],[b,126,50,'#ffe27a']])if(s){g.font=`${f}px "Black Han Sans",sans-serif`;g.lineWidth=14;g.strokeText(s,160,h);g.fillStyle=c;g.fillText(s,160,h)}n.t.needsUpdate=true;n.l=.9;n.m.visible=true;n.m.position.set(cl(x,-W/2+1.1,W/2-1.1),cl(y,.8,H-.8),1.4)}
 const msg=root.querySelector('#msg');
 // ---- 판의 상태
 let B,P=[],ph='idle',tm=0,A=null,hitN=null,queue=null,sel=null,grab=null,combo=0,left=0,best=0,quiet=0,hint=null,want=null,gone=[],rand=G.rand,over=false,last=0,cur=null,pops=0,ate='',think=0;
 const fresh=p=>{p.px??=p.x;p.py??=p.from??p.y;p.v=0;p.s??=1;p.t=-1;p.j=0;p.ph=(p.x*1.7+p.y*2.3)%6.28;return p};
 const sync=()=>{P=B.cells();P.forEach(fresh)};
 function deal(f){B=createBoard(rand,G.D.kinds||5);const r=f?f():B.fill();sync();ph='idle';tm=0;A=hitN=queue=sel=grab=hint=cur=null;gone=[];quiet=0;slashes.forEach(s=>{s.t=9;s.g.visible=false});return r}
 const drop=()=>{for(const p of P){p.py=p.y+H+1+p.x*.25+p.y*.12;p.v=0}ph='fall';tm=0};
 const still=p=>p.t<0&&p.py==p.y&&p.px==p.x;
 function trade(a,b,ok=B.good(a,b)){sel=null;hint=null;quiet=0;for(const p of P)p.w=0;A=[a,b,ok];if(ok)B.flip(a,b);ph='swap';tm=0;tone(ok?420:300,ok?640:220,.09,.22,'triangle')}
 // 움직이는 동안 한 손놀림은 하나만 기억해 두었다가 멈추면 바로 바꾼다
 function ask(a,b){if(!a||!b||a==b||over)return;if(ph=='idle')trade(a,b);else queue=[a,b]}
 function burst(h){hitN=h;ph='pop';tm=0;let end=0;for(const[p,w]of h.pop){p.t=-w*(h.eats.length?.09:WAVE)-.001;p.d=-p.t;end=Math.max(end,p.d)}
  for(const e of h.eats)e.to.forEach((p,i)=>{p.d=.12+i*.035;end=Math.max(end,p.d);p.eat=true});for(const p of h.pop.keys())p.t=-1;hitN.end=end+POP;
  for(const c of h.cuts){const s=slashes.find(s=>s.t>1)||slashes[0];Object.assign(s,{t:-c.wave*WAVE,row:c.row,x:X(c.x),y:Y(c.y)});ate='knife'}if(h.cuts.length){hiss(5200,900,.22,.5);tone(1400,500,.16,.2,'triangle')}
  if(h.eats.length){ate='stick';sfx.power()}
  combo++;best=Math.max(best,combo);left=G.D.window||3;pops+=h.pop.size;
  const n=h.pop.size,pts=Math.round(n*(G.D.pts||10)*(1+Math.min(combo-1,20)*.15)*(fire?2:1));if(!G.tut)G.score+=pts;let x=0,y=0;for(const p of h.pop.keys()){x+=p.x;y+=p.y}note(X(x/n),Y(y/n),'+'+pts,combo>1?`콤보 ${combo}`:'');
  const f=440*Math.pow(2,Math.min(combo-1,14)/12*(combo%2?1:1.02));tone(f,f*1.5,.12,.3,'triangle');tone(f*1.5,f*2,.12,.16,'sine',.05);if(combo%5==0&&!G.tut){if(G.tall)G.say(combo+' 콤보!');sfx.win()}if(n>7&&!calm)G.shake=Math.max(G.shake,.22)}
 function rest(){const h=B.hit();if(h){burst(h);return}ph='idle';tm=0;if(!B.moves().length){B.shuffle();for(const p of P){p.v=0}ph='mix';tm=0;G.say('자리를 섞어요!');return}
  if(over)return;if(queue){const[a,b]=queue;queue=null;if(P.includes(a)&&P.includes(b)&&Math.abs(a.x-b.x)+Math.abs(a.y-b.y)==1)trade(a,b)}}
 function boom(p){const c=WHO[p.k]?.[1]||'#ffd23a';G.spray(X(p.px),Y(p.py),.45,5,c,2.6,-9);G.spray(X(p.px),Y(p.py),.45,2,WHO[p.k]?.[2]||'#fff',2.2,-9)}
 function advance(dt){tm+=dt;
  if(ph=='swap'||ph=='back'){const[a,b,ok]=A,u=ease(cl(tm/SWAP,0,1)),k=ph=='back'?1-u:u,ax=ok?b.x:a.x,ay=ok?b.y:a.y,bx=ok?a.x:b.x,by=ok?a.y:b.y;a.px=ax+(bx-ax)*k;a.py=ay+(by-ay)*k;b.px=bx+(ax-bx)*k;b.py=by+(ay-by)*k;a.lift=Math.sin(k*3.14)*.25;
   if(tm>=SWAP){a.lift=0;if(ph=='swap'&&!ok){ph='back';tm=0;sfx.plop();return}for(const p of[a,b]){p.px=p.x;p.py=p.y}if(ph=='back')rest();else{const h=B.hit([a,b]);A=null;h?burst(h):rest()}}}
  else if(ph=='pop'){for(const p of hitN.pop.keys())if(tm>=p.d){if(p.t<0){p.t=0;boom(p)}p.t+=dt}
   if(tm>=hitN.end){const{born,fell}=B.settle(hitN);hitN=null;P=B.cells();for(const p of born){fresh(p);p.s=.2;p.j=1;sfx.good()}fell.forEach(fresh);ph='fall';tm=0}}
  else if(ph=='fall'){let busy=false;for(const p of P)if(p.py!=p.y){p.v+=GRAV*dt;p.py-=p.v*dt;if(p.py<=p.y){p.py=p.y;p.j=Math.min(1,p.v/14);p.v=0;last=G.clock}else busy=true}if(!busy){if(tm>.05)tone(190,120,.07,.22);rest()}}
  else if(ph=='mix'){const u=ease(cl(tm/.5,0,1));for(const p of P){p.px+=(p.x-p.px)*u;p.py+=(p.y-p.py)*u}if(tm>=.5){for(const p of P){p.px=p.x;p.py=p.y}rest()}}
  else if(combo&&(left-=dt)<=0)combo=0}
 // ---- 그리기
 let fire=false,heat=0;
 function draw(dt){let nd=0,nk=0,ns=0,nl=0;const c0=WHO.map(()=>0),c1=WHO.map(()=>0),t=G.clock;
  for(const p of P){let s=1,z=p.lift||0,rot=0,glad=p==sel||p.w;p.s+=(1-p.s)*Math.min(1,dt*14);s=seg(H-.05-p.py,0,.5);if(!s)continue;if(p.t>=0){const u=p.t/POP;if(u>=1)continue;glad=true;s=u<.35?1+u*.75:1.26*(1-seg(u,.35,1));z=.3*Math.sin(Math.min(1,u)*3.14)+(p.eat?.35:0);rot=(u*u)*.7*(p.x%2?1:-1)}
   p.j=Math.max(0,p.j-dt*5);const q=calm?0:Math.sin(p.j*6.28)*p.j*.13,idle=calm?0:Math.sin(t*2.2+p.ph)*.012,sx=s*p.s*(1+q),sy=s*p.s*(1-q);let x=X(p.px),y=Y(p.py);
   if(p.w&&!calm){const k=Math.max(0,Math.sin(t*5))*.13;x+=p.w[0]*k;y+=p.w[1]*k}if(p==sel&&!calm)rot=Math.sin(t*9)*.06;if(p==sel)z+=.14;
   const st=p.sp=='stick',pulse=p.sp?.5+.5*Math.sin(t*5+p.ph):0;O.rotation.set(0,0,rot);O.position.set(x,y,z);O.scale.set(sx,sy,1);O.updateMatrix();dish.setMatrixAt(nd,O.matrix);dish.setColorAt(nd,st?col.copy(GOLD).lerp(LEMON,pulse*.6):tint[p.k]);O.position.z=z+.085;O.updateMatrix();rim.setMatrixAt(nd,O.matrix);rim.setColorAt(nd,st?LEMON:p.sp?col.copy(pale[p.k]).lerp(LEMON,pulse*.7):pale[p.k]);nd++;
   if(st){O.position.z=z+.22;O.rotation.z=rot+(calm?0:Math.sin(t*3+p.ph)*.12);O.updateMatrix();stick.setMatrixAt(ns++,O.matrix);continue}
   O.position.set(x,y+idle*s,z+.34);O.scale.set(sx,sy*(1+idle),s*p.s);O.updateMatrix();glad?happy[p.k].setMatrixAt(c1[p.k]++,O.matrix):calmly[p.k].setMatrixAt(c0[p.k]++,O.matrix);
   if(p.sp){const r=p.sp=='row';O.scale.set(sx*(1+pulse*.05),sy*(1+pulse*.05),1);O.rotation.z=rot+(r?0:Math.PI/2);O.position.set(x+(r?0:.3)*s,y-(r?.31:0)*s,z+.74);O.updateMatrix();knife.setMatrixAt(nk++,O.matrix);O.scale.set(sx,sy,1);O.position.set(x,y,z+.12);O.updateMatrix();stripe.setMatrixAt(nl++,O.matrix)}}
  dish.count=rim.count=nd;knife.count=nk;stick.count=ns;stripe.count=nl;calmly.forEach((m,i)=>m.count=c0[i]);happy.forEach((m,i)=>m.count=c1[i]);for(const m of all)m.instanceMatrix.needsUpdate=true;dish.instanceColor.needsUpdate=rim.instanceColor.needsUpdate=true;
  const at=(m,p,o)=>{m.visible=!!p;if(p){m.position.set(X(p.px),Y(p.py),.62);m.material.opacity=o;m.scale.setScalar(1+(calm?0:Math.sin(t*6)*.025))}},play=G.mode=='play';at(ring[0],play&&(sel||hint?.[0]),.95);at(ring[1],play&&!sel&&hint?.[1],.95);at(ring[2],play&&!sel&&cur&&B.at(cur.x,cur.y),1);
  for(const s of slashes){s.t+=dt;const u=s.t/.26;s.g.visible=s.t>=0&&u<1.5;if(!s.g.visible)continue;const L=s.row?W:H,k=cl(u,0,1);s.g.rotation.z=s.row?0:Math.PI/2;s.g.position.set(s.row?0:s.x,s.row?s.y:H/2,1);s.k.position.x=-L/2-1+(L+2)*k;s.k.visible=u<1;s.l.scale.x=Math.max(.01,L*k);s.l.position.x=-L/2+L*k/2;s.l.material.opacity=.85*(1-seg(u,.6,1.5));s.l.scale.y=1-seg(u,.6,1.5)*.8}
  for(const n of notes)if(n.l>0){n.l-=dt;n.m.position.y+=dt*.9;const k=1+.35*Math.max(0,n.l-.75)/.15;n.m.scale.set(2.6*k,1.3*k,1);n.m.material.opacity=cl(n.l*3.5,0,1);n.m.visible=n.l>0}
  heat+=((fire?1:0)-heat)*Math.min(1,dt*4);lac.color.set('#d9402a').lerp(col.set('#ff8a1e'),heat*(calm?.8:.7+.3*Math.sin(t*8)));gold.emissive.set('#ff9a1e').multiplyScalar(heat*.9)}
 // ---- 손가락으로 밀거나, 두 칸을 차례로 누른다
 const ray=new T.Raycaster(),flat=new T.Plane(new T.Vector3(0,0,1),-.3),v2=new T.Vector2(),v3=new T.Vector3();
 function spot(e){v2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(v2,G.cam);if(!ray.ray.intersectPlane(flat,v3))return null;return{x:v3.x+(W-1)/2,y:v3.y-.5}}
 const pickAt=q=>q&&B.at(Math.round(q.x),Math.round(q.y)),beside=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)==1;
 function helpful(){const l=B.moves();return l.find(m=>m.some(p=>p.sp))||l[Math.floor(l.length/2)]||null}
 function show(m){hint=m;for(const p of P)p.w=0;if(m){const[a,b]=m;a.w=[b.x-a.x,b.y-a.y];b.w=[a.x-b.x,a.y-b.y]}}
 // 연습: 맞춰야 할 자리를 처음부터 보여주고, 엉뚱하게 맞추면 새 판을 준다
 const lesson=(n,sp,ok)=>({begin(){ate='';pops=0;want=null;combo=0;show(deal(()=>B.lesson(n,sp)));want=hint.slice()},done(){if(ph!='idle')return;if(ok())return true;if(pops)return'retry';if(!hint&&!sel)show(want)}});
 let star=0;
 const g={
  items:{fire:{start(){fire=true},end(){fire=false}}},
  reset(){rand=G.fork(3);over=false;fire=false;combo=best=pops=0;left=0;star=0;think=0;want=null;deal();if(!calm)drop();draw(0)},
  down(e){const p=pickAt(spot(e));cur=null;if(!p){sel=grab=null;return}if(sel&&sel!=p&&beside(sel,p)){const a=sel;grab=null;ask(a,p);return}grab={p,x:e.clientX,y:e.clientY,was:sel==p};sel=p;tone(520,600,.05,.14,'triangle')},
  move(e){if(!grab)return;const a=spot({clientX:grab.x,clientY:grab.y}),b=spot(e);if(!a||!b)return;const x=b.x-a.x,y=b.y-a.y;if(Math.max(Math.abs(x),Math.abs(y))<.38)return;const p=grab.p,q=Math.abs(x)>Math.abs(y)?B.at(p.x+Math.sign(x),p.y):B.at(p.x,p.y+Math.sign(y));grab=sel=null;if(q)ask(p,q)},
  up(){if(grab?.was)sel=null;grab=null},
  // 자판: 화살표로 옮기고, 스페이스로 고른 뒤 화살표로 바꾼다
  key(c){const d={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,1],KeyW:[0,1],ArrowDown:[0,-1],KeyS:[0,-1]}[c];if(c=='Space'){cur??={x:3,y:4};sel=sel?null:B.at(cur.x,cur.y);return}if(!d)return;if(!cur){cur={x:3,y:4};return}const x=cl(cur.x+d[0],0,W-1),y=cl(cur.y+d[1],0,H-1);if(sel){const a=B.at(cur.x,cur.y),b=B.at(x,y);sel=null;if(a!=b)ask(a,b)}cur={x,y}},
  idle(dt){advance(dt);if(ph=='idle'){combo=0;if((think+=dt)>1.1){think=0;const m=B.moves();if(m.length&&!calm)trade(...m[Math.floor(Math.random()*m.length)],true)}}G.score=0;draw(dt)},
  step(dt){advance(dt);
   if(!G.tut){if(ph=='idle'&&!over){quiet+=dt;if(quiet>4&&!hint&&!sel)show(helpful())}
    if(!over&&G.t>=LONG){over=true;queue=sel=grab=null;show(null);sfx.warn();G.say('마지막 한 입!')}
    // 시간이 끝나면 남은 칼과 젓가락이 모두 터진 뒤에 마친다
    if(over&&ph=='idle'&&(star+=dt)>.45){star=0;const p=P.find(p=>p.sp);if(p&&G.t<LONG+12){const h=B.hit([p,p]);h?burst(h):G.end()}else G.end()}
    const s=LONG-G.t;G.extra(`<div class="air" role="img" aria-label="남은 시간"><i style="width:${Math.max(0,Math.round(s/LONG*50)*2)}%"${s<10?' class="low"':''}></i></div>`);if(s<5&&s>0&&Math.ceil(s)!=Math.ceil(s+dt))tone(880,880,.07,.2,'square')}else G.extra('');
   draw(dt)},
  // 끝: 친구들이 도시락 통 안에 크게 모여 인사한다
  endStart(){show(null);sel=cur=null;sfx.win();P=[];const n=G.D.kinds||5,rows=n>6?[2,3,2]:n>5?[2,2,2]:[2,1,2];let k=0;hero=rows.flatMap((c,r)=>Array.from({length:c},(_,i)=>({k:k++,x:(i-(c-1)/2)*2.3,y:H/2+(1-r)*2.5,d:k*.12})))},
  ending(t,dt){draw(dt);const c=WHO.map(()=>0);let n=0;for(const h of hero){const u=cl((t-.15-h.d)/.45,0,1);if(!u)continue;const b=1+Math.sin(u*3.14)*.25,s=2.1*ease(u)*b,j=calm?0:Math.abs(Math.sin(t*3.2+h.k))*.22*(t>1?1:0);O.rotation.set(0,0,calm?0:Math.sin(t*2.4+h.k)*.07);O.position.set(h.x,h.y,.1);O.scale.set(s,s,1.4);O.updateMatrix();dish.setMatrixAt(n,O.matrix);dish.setColorAt(n,tint[h.k]);O.position.z=.22;O.updateMatrix();rim.setMatrixAt(n,O.matrix);rim.setColorAt(n,pale[h.k]);n++;O.position.set(h.x,h.y+j,.9);O.scale.set(s,s,s);O.updateMatrix();happy[h.k].setMatrixAt(0,O.matrix);c[h.k]=1;if(!h.on){h.on=true;tone(400+h.k*70,700+h.k*70,.14,.25,'triangle');G.spray(h.x,h.y,1,8,WHO[h.k][1],4,-9)}}
   dish.count=rim.count=n;happy.forEach((m,i)=>m.count=c[i])},
  // 폭과 높이에 모두 들어오게 거리를 맞춘다. 위쪽은 점수 자리로 비운다
  camera(m){const a=G.cam.aspect,k=2*Math.tan(G.cam.fov*Math.PI/360),top=a<.8?cl(150/innerHeight,.14,.27):.03,bot=.025,d=Math.max((W+.95)/(k*a),(H+1.15)/(k*(1-top-bot)))+.75,s=m=='menu'?1.08:m=='over'?1.35:1,play=m=='play'||m=='pause',c=H/2+(top-bot)/2*k*d*(play?1:0);if(msg)msg.style.top=a<.8&&play?Math.max(128,innerHeight*(.5+(c-H-.5)/(k*d))-62)+'px':'';return[0,c+.35,d*s,0,c,0]},
  status:()=>'남은 시간 '+Math.max(0,Math.ceil(LONG-G.t))+'초',stat:()=>`${pops}개 팡, 최고 ${best}콤보`,net:()=>[combo],
  // 자동 조종: 잠깐 생각하고 가장 많이 터지는 자리를 고른다
  bot(){if(ph=='idle'&&!over&&(think+=1/60)>.45){think=0;if(G.tut&&want)trade(...want);else{let m=null,n=0;for(const[a,b]of B.moves()){B.flip(a,b);const h=B.hit([a,b]);B.flip(a,b);if(h&&h.pop.size>n){n=h.pop.size;m=[a,b]}}if(m)trade(...m)}}return{}},
  tut:[{text:'깜박이는 두 친구의 자리를 밀어서 바꿔 보세요. 셋이 나란하면 팡! (또는 화살표와 스페이스)',...lesson(3,'',()=>pops>0)},{text:'이번엔 넷을 맞춰요. 넷을 맞추면 칼이 생겨요!',...lesson(4,'',()=>P.some(p=>p.sp))},{text:'칼이 있는 친구를 맞추면 한 줄이 싹둑! 맞춰 보세요.',...lesson(3,'row',()=>ate=='knife')},{text:'다섯을 맞추면 생기는 젓가락이에요. 옆 친구와 바꾸면 같은 친구를 모두 먹어요!',...lesson(3,'stick',()=>ate=='stick')}],
  get board(){return B},get phase(){return ph},get combo(){return combo}};
 let hero=[];return g});
