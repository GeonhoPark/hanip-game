import {tr} from '../../js/lang.js';
import {createGame,cl,rnd,seg,ease,T} from '../../js/kit.js';
import {createParts,st,rgb,blend} from '../../js/parts.js';
import {createLiving} from '../../js/living.js';
import {createCrowd} from '../../js/crowd.js';
import {outfit,dressed} from '../../js/suit.js';
import {touch as skinned} from '../../js/touch.js';
// 만두 밀치기. 찜기 크기는 끝까지 그대로고, 젓가락이 만두를 집어 간다
const def={id:'mandu',title:tr('만두 밀치기'),bg:'#f3a765',ground:'#b5532c',rich:true,film:{foc:[34,70],soft:.5,dark:'#fff0ea',light:'#fffaf0',glow:.5},times:[{at:40,bg:'#e8785a',sun:'#ffc48a',k:.95,sky:'#ffb890'},{at:80,bg:'#46407c',sun:'#ffd9a8',k:.72,env:.9,sky:'#b0b8ff'}],multi:{limit:90,byTime:true},lives:3,life:['#fff3df','#eccfa0','50% 50% 42% 42%'],stick:true,act:tr('돌진!'),endLen:4.4,camSpeed:4,
 how:[tr('끌어서 움직이고, 돌진!으로 부딪쳐요.'),tr('다른 만두를 찜기 밖으로 미세요.'),tr('빨간 원은 젓가락! 얼른 피하세요.')],
 ranks:[[0,tr('물만두')],[300,tr('찐만두')],[800,tr('군만두')],[1600,tr('갈비만두')],[2800,tr('왕만두')],[4500,tr('만두계의 천하장사')]]};
const RINGS=[5.7,4.8,3.9,3.1],KIND=[[tr('고기만두'),'#fff1da'],[tr('김치만두'),'#f6a878'],[tr('시금치만두'),'#c5de93'],[tr('군만두'),'#e6b05c'],[tr('새우만두'),'#ffc6bd'],[tr('호박만두'),'#ffd45e'],[tr('먹물만두'),'#77707c'],[tr('자색고구마만두'),'#c69ade']];
export const mount=(root,env)=>createGame(root,env,def,G=>{
const {S,add,group,mat,glow,box,cyl,sph,rbox,sfx}=G,MP=G.mp,K=createParts(G,'mandu'),{L,food,wet,lathe,lump,stalk,many,proto,M,prop}=K;L?.reach(1.5);S.fog=new T.Fog(def.bg,38,80);const V=createLiving(G,K);G.live=dt=>V.live(dt);
// 분식집 탁자: 나무 상, 큰 솥에서 김이 오르고 둘레에 찜기와 종지가 놓였다
const TY=-5.2,tbl=add(new T.PlaneGeometry(90,70),M.wood('#b8643a',.45),0,TY,0,S,false);tbl.rotation.x=-Math.PI/2;if(tbl.material.map){tbl.material=tbl.material.clone();for(const k of['map','bumpMap'])if(tbl.material[k]){const t=tbl.material[k]=tbl.material[k].clone();t.repeat.set(7,4);t.rotation=Math.PI/2}}
add(lathe([[0,0],[6.6,0],[7.3,.5],[7.6,1.6],[7.7,3],[7.95,3.15],[7.95,3.35],[7.5,3.3],[7.3,1.7],[6.8,.8],[0,.5]],64),K.steel(.3,{side:2,color:'#c2c9d2'}),0,TY,0);
const water=add(cyl(7.35,7.35,.05,56),wet('#fff',.06,1,{map:V.pic('boil',512,512,(u,v)=>{const a=K.n1(u,v,4),r=1-Math.abs(K.n1(u+a*.12,v+.3,3)-.5)*2;return blend(blend(rgb('#7cc3cc'),rgb('#a8dde0'),st(.3,.7,a)),rgb('#f2fdfb'),st(.86,.98,r)*.8)}),bumpMap:V.bump('boilB',256,256,(u,v)=>K.n1(u*2,v*2,4)),bumpScale:2.2}),0,TY+2.1,0,S,false);
// 물이 보글보글 끓는다
{const n=64,O=new T.Object3D(),b=new T.InstancedMesh(sph(.2,12),wet('#eafcff',.05,1,{transparent:true,opacity:.75}),n);b.frustumCulled=false;S.add(b);const go=t=>{for(let i=0;i<n;i++){const u=(t*(.8+i%4*.25)+i*.37)%1,a=i*2.4+Math.floor(t*(.8+i%4*.25)+i*.37)*1.3,r=5.95+(i*.618%1)*1.25,s=(u<.8?Math.sin(u/.8*1.57):Math.max(0,1-(u-.8)*8))*(.6+i%5*.2)+.001;O.position.set(Math.cos(a)*r,TY+2.13,Math.sin(a)*r);O.scale.set(s,s*.8,s);O.updateMatrix();b.setMatrixAt(i,O.matrix)}b.instanceMatrix.needsUpdate=true;water.rotation.y=t*.05};go(.4);V.add(go)}
const deco=group(),bamboo=M.wood('#e2b36c',.55),bambooD=M.wood('#b97f3f',.55);
const steamer=proto(g=>{add(lathe([[2,0],[2.15,0],[2.15,1.1],[2,1.1],[1.95,1.02],[1.95,.1]],44),bamboo,0,0,0,g);[.2,.9].forEach(y=>add(cyl(2.19,2.19,.13,44),bambooD,0,y,0,g));add(cyl(1.98,1.98,.06,40),bamboo,0,.5,0,g)});
const lid=proto(g=>{add(lathe([[2.18,0],[2.24,0],[2.24,.4],[2,.55],[1,.8],[0,.86]],44),bamboo,0,0,0,g);add(cyl(2.27,2.27,.13,44),bambooD,0,.2,0,g);const h=add(new T.TorusGeometry(.35,.08,8,20,Math.PI),bambooD,0,.84,0,g);h.rotation.y=.6});
for(const[x,z,n]of[[-11.4,-6.5,3],[11.6,-7,2],[12.2,2,1]]){for(let i=0;i<n;i++){const s=steamer();s.position.set(x,TY+i*1.12,z);s.rotation.y=i;deco.add(s)}const l=lid();l.position.set(x,TY+n*1.12,z);deco.add(l)}
[['sauce',-10.6,3.4,1.9],['bowls',-12.6,8,1.4],['sauce',10.2,8.6,1.9],['pot',2,-14,1.7],['eggs',-4.5,-12.6,1.5]].forEach(([k,x,z,s])=>{const p=prop[k]();p.position.set(x,TY,z);p.scale.setScalar(s);S.add(p);if(L)L.shade(0,.012,0,1.8,.55,p)});
K.bake(deco);
// 탁자 앞쪽: 행주, 송송 썬 파, 김치, 마늘과 고추, 참기름
V.towel(S,-6.2,TY,10.6,{s:1.5,ry:.5});V.scallion(S,-1.2,TY,11.9,{s:1.15});V.garlic(S,-9.4,TY,-9.6,{s:1.5});V.bottle(S,7.2,TY,-11.4,{s:1.15,l:tr('간장'),ry:-.3});V.bottle(S,9.5,TY,-10.2,{s:.95,l:tr('식초'),c:'#e8d79a',cap:'#e2533d',ink:'#3f7f36',ry:-.3});V.leek(S,-8.2,TY,-14.2,{s:1.4,ry:.15});V.steam(S,2,TY+3.9,-14,{n:6,r:1.5,h:4.5,o:.4,w:.5});V.motes(S,0,4,-2,[16,8,14],20);
// 솥 가장자리에 둘러앉아 응원하는 만두들
{const C=['#fff1da','#f6a878','#c5de93','#ffc6bd','#ffd45e','#c69ade','#fff1da','#e6b05c','#cfe3a2'];G.crowd=createCrowd(G,C.map((c,i)=>{const a=-Math.PI/2+(i-4)*.36;return['mandu',Math.cos(a)*8.35,TY+3.3,Math.sin(a)*8.35,Math.atan2(-Math.cos(a),-Math.sin(a)),.86+i%3*.08,c]}))}
if(L)water.material.defines.MIRROR='.4';
const steam=[...Array(G.calm?0:24)].map((_,i)=>{const m=new T.Sprite(new T.SpriteMaterial({map:V.puffT,color:'#fffaf0',transparent:true,opacity:0,depthWrite:false}));S.add(m);m.userData={a:i*2.4,k:i/14};return m});
// 찜기 바닥: 대나무 고리 네 겹 위에 젖은 면포와 배춧잎
const slat=K.pic(768,256,(u,v)=>{const i=Math.floor(u*12+.5),k=.74+K.n3(v+i*.37,u*.6,2)*.36+(i*7%5)*.03-(1-st(.44,.47,.5-Math.abs((u*12)%1-.5)+.44))*.55;return blend([0,0,0],rgb('#e9bf7a'),Math.min(1,k))}),slatB=K.bump(768,128,(u,v)=>Math.abs((u*12)%1-.5)>.45?0:.8);
const slats=food('#fff',{map:slat,bumpMap:slatB,bumpScale:2,roughness:.6}),edge=M.wood('#c98d4b',.5),clothM=food('#fff6e2',{roughness:.95,bumpMap:M.crumb,bumpScale:.5});
const rings=RINGS.map((r,i)=>{const g=group(),a=RINGS[i+1]||0;add(K.flat(lathe([[a,-.42],[r,-.42],[r,0],[a,0]].reverse(),72),.09),slats,0,0,0,g);
 const e=add(new T.TorusGeometry(r-.06,.1,8,80),edge,0,-.06,0,g);e.rotation.x=Math.PI/2;return g});
{const q=K.flat(lathe([[0,.03],[2.35,.03],[2.4,.015],[2.42,0]].reverse(),60),.2),p=q.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+Math.sin(a*9)*.025;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}add(q,clothM,0,0,0,rings[3],false)}
// 만두: 주름을 모아 꼭지를 틀어 올린 모양
const doughB=K.bump(128,128,(u,v)=>K.n1(u,v,4)),doughG=(()=>{const g=new T.SphereGeometry(.78,L?56:36,L?34:22),p=g.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const y=v.y/.78,a=Math.atan2(v.z,v.x),h=st(.05,.95,y),tw=a+h*1.3,f=1+Math.cos(tw*11)*.085*h*(1-h*.35),r=Math.hypot(v.x,v.z)*f*(y<0?1.06:1-h*.16);p.setXYZ(i,Math.cos(a)*r,y<0?v.y*.72:v.y*.82+st(.72,1,y)*.2,Math.sin(a)*r)}g.computeVertexNormals();return g})();
const dough=c=>skinned(wet(c,.36,.65,{bumpMap:doughB,bumpScale:.5}),'dough',{b:1.3}),doughs=KIND.map(k=>null),skin=i=>doughs[i]??=dough(KIND[i][1]),crown=proto(g=>{const m=wet('#ffc62e',.2);add(cyl(.3,.26,.14,20),m,0,0,0,g);for(let i=0;i<5;i++){const a=i*1.257;const c=add(new T.ConeGeometry(.09,.24,8),m,Math.cos(a)*.26,.16,Math.sin(a)*.26,g);c.rotation.set(Math.sin(a)*.2,0,-Math.cos(a)*.2)}});
function mandu(kind,color,suit){const o=outfit(suit),dye=o?.dye('#fff0d2'),dm=dye?dough(dye):skin(kind),g=group(),w=group(0,0,0,g),b=group(0,.55,0,w);add(doughG,dm,0,0,0,b);add(sph(.13,12),dm,0,.8,0,b);if(o){o.root.scale.setScalar(.722);b.add(o.root)}const f=G.face(b,.7,1,.12);f.g.rotation.x=-.42;const c=crown();c.position.y=.86;c.visible=false;b.add(c);
 [-1,1].forEach(s=>{const t=add(sph(.16,12),dm,s*.28,-.5,.24,b);t.scale.set(1,.6,1.2)});
 const r=add(new T.RingGeometry(.82,.98,36),glow(color,{transparent:true,opacity:.85,depthWrite:false}),0,.045,0,g,false);r.rotation.x=-Math.PI/2;return{g,w,b,f,c,r,sq:0,sv:0,lx:0,lz:0}}
const me=mandu(MP?MP.slot:0,MP?'#ffffff':'#1f4fd8',dressed('mandu'));me.g.name='me';
// ---- 몸: 나와 컴퓨터 만두가 같은 규칙으로 움직인다
const body=o=>({x:0,z:0,y:0,vx:0,vz:0,vy:0,dir:0,dash:0,cool:0,knock:0,inv:0,fall:0,by:-1,byT:-9,m:1,r:.78,pow:1,sp:4.5,...o});
me.f.mine=true;const P=body({fn:0,hn:0,to:-1,hx:0,hz:0});const R=RINGS[0];let foes=[],kos=0,chain=0,chainT=0,wait=0,made=0,items=[];
const hot=()=>G.items.active('chili'),slip=b=>b==P&&G.items.active('oil');
function dash(b,x,z){if(b.cool>0||b.fall||b.knock>.2||b.y>.4)return false;const l=Math.hypot(x,z);if(l<.1){x=Math.sin(b.dir);z=Math.cos(b.dir)}else{x/=l;z/=l}b.vx=x*12.5;b.vz=z*12.5;b.dash=.24;b.cool=b==P&&hot()?.3:b.cd||.85;b.dir=turn(b.dir,Math.atan2(x,z),1);b.hop=.2;return true}
// 각도를 끊기지 않게 이어 붙인다. 친구 화면에서 휙 돌지 않는다
const turn=(a,b,k)=>{let d=(b-a)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;return a+d*k};
function move(b,dt,ax,az){b.cool-=dt;b.dash-=dt;b.knock-=dt;b.inv-=dt;
 if(b.fall){b.fall+=dt;if(!b.held){b.vy-=24*dt;b.y+=b.vy*dt;b.x+=b.vx*dt;b.z+=b.vz*dt}return}
 if(b.y>0||b.vy>0){b.vy-=26*dt;b.y+=b.vy*dt;if(b.y<=0){b.y=0;b.vy=0;b.land=1}}
 if(b.knock>0){const f=Math.exp(-dt*2.1);b.vx=b.vx*f+ax*dt*4;b.vz=b.vz*f+az*dt*4}else if(b.dash<=0){const f=Math.min(1,dt*(slip(b)?1.5:9));b.vx+=(ax*b.sp-b.vx)*f;b.vz+=(az*b.sp-b.vz)*f}
 b.x+=b.vx*dt;b.z+=b.vz*dt;if(Math.hypot(ax,az)>.15&&b.dash<=0&&b.knock<=0)b.dir=turn(b.dir,Math.atan2(ax,az),Math.min(1,dt*12));
 if(Math.hypot(b.x,b.z)>R+.28&&b.y<=.05)drop(b)}
function drop(b){b.fall=.001;b.vy=1.5;b.held=false;if(G.clock-b.byT>4)b.by=-1;if(b==P){P.fn++;MP?.push();sfx.hit()}else if(b.by==0&&!G.tut)ko(b);else if(b.by==0){kos++;sfx.good()}}
const hits=(o,x,z,p,by)=>{o.vx=x*p/o.m;o.vz=z*p/o.m;o.knock=.42/Math.sqrt(o.m);o.dash=0;o.by=by;o.byT=G.clock;o.jolt=1;if(o.y<=0){o.vy=2.6;o.y=.01}};
function boom(x,z,p){V.poof(x,.5,z,'#fff6e2',p>1.2?7:4,p>1.2?1.2:.8,.6);G.spray(x,.9,z,p>1.2?20:11,'#fff1d2',5);sfx.thud();G.stop(p>1.2?.09:.05);G.shake=Math.max(G.shake,p>1.2?.4:.18)}
const POW=11.5;
// a가 b에 닿았을 때. 둘 다 이 화면에서 움직이는 만두다
function touch(a,b,ia,ib){if(a.fall||b.fall||a.y>1||b.y>1)return;let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||.01,rr=a.r+b.r;if(d>rr)return;dx/=d;dz/=d;const A=a.dash>0,B=b.dash>0,q=(rr-d)/(a.m+b.m);a.x-=dx*q*b.m;a.z-=dz*q*b.m;b.x+=dx*q*a.m;b.z+=dz*q*a.m;
 if(A&&b.inv<=0)hits(b,dx,dz,POW*a.pow,ia);if(B&&a.inv<=0)hits(a,-dx,-dz,POW*b.pow,ib);if(A||B)boom((a.x+b.x)/2,(a.z+b.z)/2,A?a.pow:b.pow);if(A&&!B){a.vx*=-.3;a.vz*=-.3;a.dash=0}if(B&&!A){b.vx*=-.3;b.vz*=-.3;b.dash=0}}
function ko(b){kos++;chain=G.clock-chainT<4?chain+1:1;chainT=G.clock;const p=(b.king?300:100)*Math.min(chain,5);G.score+=p;sfx.good();G.say(chain>1?tr`연속 ${chain}번! +${p}`:tr`밀어냈다! +${p}`)}
// ---- 함께 하기. 부딪쳤다는 소식은 민 사람이 보내고, 밀려나는 건 맞은 사람이 스스로 계산한다
const seen={};
const nick=s=>MP.roster.find(p=>p.slot==s)?.nick||'';
if(MP)MP.onMove=(slot,v)=>{const q=seen[slot]??={hn:0,fn:0},hn=v[7]||0,fn=v[5]||0;if(hn>q.hn){q.hn=hn;if(v[8]==MP.slot&&!G.out&&!P.fall&&P.inv<=0){hits(P,v[9]||0,v[10]||0,POW,slot);boom(P.x,P.z,1);G.shake=.3}}
 if(fn>q.fn){q.fn=fn;if(v[6]==MP.slot&&!G.out){kos++;G.score+=100;sfx.good();G.say(tr`${nick(slot)} 밀어냈다! +100`)}}};
function rivals(){for(const o of MP.others){if(MP.isOut(o.slot))continue;const v=MP.sample(o.slot);if(!v||v.length<5||v[2]>1||v[2]<-.3||P.fall||P.y>1)continue;let dx=v[0]-P.x,dz=v[1]-P.z,d=Math.hypot(dx,dz)||.01,rr=P.r+.78*(v[11]||1);if(d>rr)continue;dx/=d;dz/=d;
  if(P.dash>0){const p=P.pow/(v[11]>1.1?2.2:1);P.hn++;P.to=o.slot;P.hx=dx*p;P.hz=dz*p;MP.push();boom(P.x+dx*.7,P.z+dz*.7,P.pow);P.vx*=-.3;P.vz*=-.3;P.dash=0;const g=G.rivals.of(o.slot);if(g)g.r.m.sv+=9}
  P.x-=dx*(rr-d)*(v[11]>1.1&&P.m<2?1:.6);P.z-=dz*(rr-d)*(v[11]>1.1&&P.m<2?1:.6)}}
// ---- 젓가락. 어디를 언제 집을지는 시간과 공통 난수로만 정한다
const stickT=proto(g=>{add(cyl(.17,.1,4.6,16),M.wood('#d29a58',.4),0,2.3,0,g);add(cyl(.26,.17,6,16),wet('#1f3f9e',.2),0,7.6,0,g);[4.7,8.8,9.1].forEach(y=>add(cyl(.2+(y-4)*.015,.2+(y-4)*.015,.1,18),wet('#ffcf4a',.2),0,y,0,g))});
const ch=group(3,11,0),st2=[-1,1].map(s=>{const g=group(s*.5,0,0,ch);g.add(stickT());return g}),aim=group(0,.07,0);
{const a=add(new T.RingGeometry(1.12,1.36,44),glow('#ff1f0f',{transparent:true,opacity:.95,depthWrite:false}),0,0,0,aim,false),b=add(new T.CircleGeometry(1.12,40),glow('#ff1f0f',{transparent:true,opacity:.25,depthWrite:false}),0,0,0,aim,false),c=add(new T.RingGeometry(1.36,1.44,44),glow('#fffaf0'),0,0,0,aim,false);[a,b,c].forEach(m=>m.rotation.x=-Math.PI/2);aim.userData.b=b}
const C={ph:'rest',tm:3,x:0,z:0,len:1};
function chop(dt){C.tm-=dt;const busy=G.items.active('sticks'),a=1-cl(C.tm/C.len,0,1);let y=9.5,open=.62;aim.visible=C.ph=='warn';
 if(C.ph=='rest'){if(C.tm<=0&&!G.tut){const q=G.rnd(0,6.283),r=Math.sqrt(G.rand())*(R-.5);C.x=Math.cos(q)*r;C.z=Math.sin(q)*r;C.ph='warn';C.len=C.tm=(busy?.95:1.35)/Math.sqrt(G.D.sp)}}
 else if(C.ph=='warn'){aim.position.set(C.x,.07,C.z);aim.scale.setScalar(1.5-a*.5);aim.userData.b.material.opacity=.15+a*.3;y=9-a*2.6+Math.sin(G.clock*24)*.08;if(C.tm<=0){C.ph='go';C.tm=C.len=.13;G.hiss(500,2200,.2,.4)}}
 else if(C.ph=='go'){y=6.4*(1-a)+.35;if(C.tm<=0){C.ph='up';C.tm=C.len=.75;sfx.thud();G.shake=Math.max(G.shake,.15);for(const b of[P,...foes])if(!b.fall&&b.inv<=0&&b.y<1&&!(b==P&&G.out)&&Math.hypot(b.x-C.x,b.z-C.z)<1.25){b.by=-1;b.byT=-9;b.fall=.001;b.held=true;b.vx=b.vz=0;if(b==P){P.fn++;MP?.push();sfx.hit()}}}}
 else{y=.35+a*a*9;open=.42;if(C.tm<=0){C.ph='rest';C.tm=(busy?.25:Math.max(1.6,4.2-G.t*.03))/G.D.sp}}
 const f=C.ph=='go'||C.ph=='up'?1:Math.min(1,dt*7);if(C.ph!='rest'){ch.position.x+=(C.x-ch.position.x)*f;ch.position.z+=(C.z-ch.position.z)*f}ch.position.y+=(y-ch.position.y)*(C.ph=='go'||C.ph=='up'?1:Math.min(1,dt*7));ch.rotation.set(-.3,0,-.16);st2.forEach((g,i)=>{const s=i?1:-1;g.position.x+=(s*open-g.position.x)*Math.min(1,dt*18);g.rotation.z=-s*.045});
 for(const b of[P,...foes])if(b.held){b.x=C.x;b.z=C.z;b.y=Math.max(b.y,ch.position.y-.6)}}
// ---- 컴퓨터 만두 (혼자 할 때)
function foe(){made++;const king=made%8==0,k=1+(made%7),q=rnd(0,6.283),r=rnd(.4,.75)*R,s=G.D.sp,o=body({x:Math.cos(q)*r,z:Math.sin(q)*r,y:9,vy:-2,dir:q,king,kind:k,think:rnd(.6,1.4),sp:Math.min(4.6,(2.5+made*.035)*s),cd:rnd(1.2,1.9)/s,pow:G.D.push*(king?1.4:1),m:king?2.3:1,r:king?1.16:.78,inv:.5});o.v=mandu(k,king?'#ffb400':'#e8573a');o.v.g.scale.setScalar(king?1.5:1);o.v.c.visible=king;foes.push(o);if(king)G.say(tr('왕만두 등장!'))}
function brain(b,dt){if(b.fall||b.y>.5||b.knock>0){b.wind=0;return[0,0]}
 // 돌진하기 전에 잠깐 움츠린다. 방향은 이때 정해지므로 보고 피할 수 있다
 if(b.wind>0){b.wind-=dt;if(b.wind<=0)dash(b,b.wx,b.wz);return[0,0]}b.think-=dt;if(b.think<=0||!b.tg||b.tg.fall){b.think=rnd(.5,1.3)/G.D.sp;const L1=[P,...foes].filter(o=>o!=b&&!o.fall);b.tg=rnd(0,1)<G.D.chase||L1.length<2?P:L1[Math.floor(rnd(0,L1.length))];b.side=rnd(-.7,.7)}
 const d=Math.hypot(b.x,b.z);if(C.ph=='warn'&&Math.hypot(b.x-C.x,b.z-C.z)<1.7&&b.side>-.3){const l=Math.hypot(b.x-C.x,b.z-C.z)||1;return[(b.x-C.x)/l,(b.z-C.z)/l]}
 if(d>R-1.05)return[-b.x/d,-b.z/d];const t=b.tg;if(t.fall)return[0,0];const dx=t.x-b.x,dz=t.z-b.z,l=Math.hypot(dx,dz)||1;if(l<2.9&&b.cool<=0&&t.y<.5&&t.inv<=0&&rnd(0,1)<dt*G.D.rush){const e=.16;b.wx=dx/l+rnd(-e,e);b.wz=dz/l+rnd(-e,e);b.wind=G.D.wind;b.dir=turn(b.dir,Math.atan2(b.wx,b.wz),1);return[0,0]}
 return[dx/l-dz/l*b.side*.6,dz/l+dx/l*b.side*.6]}
// ---- 아이템
function put(k){const a=G.items.rand()*6.283,r=Math.sqrt(G.items.rand())*2.7,o={k,x:Math.cos(a)*r,z:Math.sin(a)*r,t:8,b:G.badge(k,1.5)};S.add(o.b);items.push(o)}
function loot(dt){items=items.filter(o=>{o.t-=dt;o.b.position.set(o.x,1+Math.sin(G.clock*4)*.12,o.z);o.b.visible=o.t>2||Math.sin(G.clock*18)>-.3;const hit=!G.out&&!P.fall&&P.y<1&&Math.hypot(P.x-o.x,P.z-o.z)<P.r+.55;if(hit){G.spray(o.x,1,o.z,16,'#ffd447',5);G.items.take(o.k)}if(hit||o.t<=0){S.remove(o.b);return false}return true})}
// ---- 보이는 모습
function pose(v,b,dt,size=1){v.sv+=(-260*v.sq-13*v.sv)*dt;v.sq=cl(v.sq+v.sv*dt,-.45,.5);if(b.land){b.land=0;v.sv+=7;if(b.y<=0&&Math.abs(b.vy)<1&&b.x!=null)sfx.plop()}if(b.jolt){b.jolt=0;v.sv-=8}
 const sp=Math.hypot(b.vx||0,b.vz||0),run=b.dash>0||b.fall?0:Math.min(1,sp/4),w=G.clock*13;v.g.position.set(b.x,b.y+Math.abs(Math.sin(w))*.16*run,b.z);const k=Math.min(1,dt*14),t=b.dash>0?.5:.16*run;v.lx+=(Math.cos(b.dir)*t-v.lx)*k;v.lz+=(-Math.sin(b.dir)*t-v.lz)*k;v.w.rotation.set(v.lx,0,v.lz);v.b.rotation.set(b.fall||b.knock>0?Math.sin(G.clock*16)*.35:0,Math.sin(b.dir)*1.05,Math.sin(w)*.11*run);
 const s=1-v.sq*.5-(b.wind>0?.24:0);if(b.wind>0)v.b.rotation.z+=Math.sin(G.clock*55)*.07;v.b.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));v.r.visible=b.y<.6&&!b.fall;v.f.mood(b.fall||b.knock>0||b.wind>0?1:b.dash>0?2:0)}
// 매운 고추: 발밑 고리가 붉어지고 불티가 꼬리처럼 날린다
let spark=0;const rc=me.r.material.color.clone(),red=new T.Color('#ff3d1a');function flame(dt){const on=hot()&&!P.fall&&!G.out;me.r.material.color.copy(on?red:rc);me.r.scale.setScalar(on?1.12+Math.sin(G.clock*22)*.08:1);if(!on||G.calm)return;spark-=dt;if(spark<=0){spark=P.dash>0?.025:.09;G.spray(P.x,.7,P.z,P.dash>0?3:1,['#ff5a2e','#ffb02e','#ffe27a'][Math.floor(G.clock*30)%3],2.4)}}
const all=dt=>{const big=G.items.active('king'),g=P.m>1.5?1.42:1;P.m=big?2.3:1;P.pow=big?1.5:1;P.r=big?1.1:.78;me.g.scale.setScalar(me.g.scale.x+(g-me.g.scale.x)*Math.min(1,dt*10));me.c.visible=big;pose(me,P,dt);flame(dt);me.g.visible=!G.out&&(P.y>-9)&&!(P.inv>0&&!P.fall&&P.y<=.1&&Math.sin(G.clock*36)<-.2);for(const b of foes)pose(b.v,b,dt)};
const haze=()=>{steam.forEach((m,i)=>{const q=m.userData,k=(q.k+G.clock*.09)%1,r=6.9+Math.sin(q.a*3)*.5+k*1.5;m.position.set(Math.cos(q.a)*r,TY+2.4+k*7,Math.sin(q.a)*r);m.scale.setScalar(1.6+k*3.6);m.material.rotation=q.a+G.clock*.12;m.material.opacity=.5*Math.sin(k*3.14)*(Math.sin(q.a)>.5?.55:1)});water.position.y=TY+2.1+Math.sin(G.clock*2)*.03};
// 엔딩: 접시 위 만두 한 판
const din=group(0,0,0);{K.dish(3.4,din,'#2f5fe0');for(let i=0;i<6;i++){const a=i*1.047,m=mandu([3,1,2,4,5,7][i],'#fff');m.r.visible=false;m.g.position.set(Math.cos(a)*1.75,.12,Math.sin(a)*1.75);m.g.rotation.y=1.57-a;m.f.mood(2);din.add(m.g)}const s=prop.sauce();s.position.set(3.9,0,1.9);s.scale.setScalar(1.15);din.add(s);K.rings([...Array(14)].map((_,i)=>[Math.cos(i*2.4)*(.5+i%5*.5),.95-(i%5)*.05,Math.sin(i*2.4)*(.5+i%5*.5),i,0,i,.9]),din)}
G.ghosts(p=>{const m=mandu(p.slot,p.color,p.suit('mandu')),b={x:0,z:0,y:0,dir:0};return{g:m.g,m,solid:true,top:2,v0:spot(p.slot).concat(0,0,0),draw(v,dt){b.vx=(v[0]-b.x)/Math.max(dt,.005);b.vz=(v[1]-b.z)/Math.max(dt,.005);b.x=v[0];b.z=v[1];if(b.y>.5&&v[2]<=.05)b.land=1;b.y=v[2]||0;b.dir=v[3]||0;b.dash=v[4]>.5?1:0;b.fall=b.y<-.2?1:0;b.knock=0;const s=v[11]||1;m.g.scale.setScalar(m.g.scale.x+(s-m.g.scale.x)*Math.min(1,dt*10));m.c.visible=s>1.2;pose(m,b,dt)}}},.8);
function spot(s){const i=MP?MP.roster.findIndex(p=>p.slot==s):0,n=MP?MP.roster.length:1,a=1.57+i/n*6.283,r=MP?3.6:0;return[Math.cos(a)*r,Math.sin(a)*r]}
// 사라진 만두는 모양 자료까지 치운다. 안 치우면 판을 거듭할수록 쌓여서 느려진다
const away=b=>{S.remove(b.v.g);b.v.g.traverse(o=>o.geometry?.dispose())};
const clearAll=()=>{foes.forEach(away);foes=[];items.forEach(o=>S.remove(o.b));items=[]};
return{hero:()=>[P.x,.9,P.z,0,4],watch:()=>[P.x,P.z],P,C,R,get foes(){return foes},
 net:()=>[P.x,P.z,Math.max(P.y,-20),P.dir,P.dash>0?1:0,P.fn,P.by,P.hn,P.to,P.hx,P.hz,P.m>1.5?1.42:1],
 act(){if(dash(P,G.ax,G.az)){sfx.hop();G.spray(P.x,.2,P.z,5,'#fff1d2',2.5)}},
 items:{king:{spawn:()=>put('king'),start(){},end(){}},chili:{spawn:()=>put('chili'),start(){P.cool=0;G.spray(P.x,.6,P.z,20,'#ff5a2e',5)},end(){}},sticks:{start(){},end(){}},oil:{spawn:()=>put('oil'),start(){G.spray(P.x,.4,P.z,18,'#e0a22a',4)}}},
 reset(){clearAll();const[x,z]=spot(MP?.slot);Object.assign(P,body({x,z,dir:Math.atan2(-x,-z)||0,fn:0,hn:0,to:-1,hx:0,hz:0}));Object.assign(C,{ph:'rest',tm:3,x:0,z:0,len:1});kos=chain=made=0;wait=.4;rings.forEach(g=>g.visible=true);din.visible=false;ch.visible=me.g.visible=true;ch.position.set(3,11,0);aim.visible=false;me.g.scale.setScalar(1);all(.01)},
 idle(dt){haze();P.dir=Math.sin(G.clock*.8)*.5;if(G.clock%2.4<dt){P.vy=6;P.y=.01}if(P.y>0){P.vy-=22*dt;P.y+=P.vy*dt;if(P.y<=0){P.y=0;P.vy=0;P.land=1}}pose(me,P,dt)},
 pose(){haze();pose(me,P,.016)},
 status:()=>tr`만두 ${kos}개`,
 step(dt){haze();chop(dt);
  if(!G.out){move(P,dt,P.held?0:G.ax,P.held?0:G.az);if(!G.tut&&!P.fall)G.score+=dt*(MP?10:6)*G.D.sp}
  if(MP){if(!G.out)rivals()}else{for(const b of foes){const[x,z]=G.tut?[0,0]:brain(b,dt);move(b,dt,x,z)}const A=[P,...foes];for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++)touch(A[i],A[j],i?j:0,j);
   foes=foes.filter(b=>{if(b.fall>1.3){away(b);return false}return true});if(!G.tut){wait-=dt;const F=G.D.foes,n=Math.min(F.most,F.from+Math.floor(G.t/F.every));if(foes.length<n&&wait<=0){foe();wait=rnd(1.4,2.4)/G.D.sp}}}
  loot(dt);all(dt);
  if(P.fall>.95&&!G.out){const by=P.by;if(G.hurt(P.held?tr('집혔다!'):MP&&by>=0?tr`${nick(by)}에게 밀렸다!`:tr('떨어졌다!')))return;const a=rnd(0,6.283),r=MP?rnd(.5,2):.1;Object.assign(P,{x:Math.cos(a)*r,z:Math.sin(a)*r,y:8,vx:0,vz:0,vy:0,fall:0,held:false,knock:0,dash:0,cool:.3,inv:2.2,by:-1})}},
 endStart(){items.forEach(o=>S.remove(o.b));items=[];aim.visible=false;foes.forEach(b=>b.v.g.visible=false);G.rivals?.list.forEach(x=>x.g.visible=false);me.g.visible=true;me.c.visible=false;me.g.scale.setScalar(1);me.b.rotation.set(0,0,0);rings.forEach(g=>g.visible=false);G.say(tr('잘 먹겠습니다!'))},
 ending(t,dt){haze();din.visible=true;const u=ease(seg(t,0,.9));din.position.set(0,(1-u)*-7,0);const d=ease(seg(t,1,1.7));me.g.position.set(0,8.5-d*8.15,0);me.g.rotation.y=(1-d)*5;ch.visible=t<2.3;ch.position.set(0,me.g.position.y+.55+seg(t,1.8,2.3)*9,0);ch.rotation.set(-.3,0,-.16);st2.forEach((g,i)=>g.position.x=(i?1:-1)*(t>1.7?.95:.72));me.r.visible=false;if(t>1.7&&!this.w){this.w=1;me.sv+=8;sfx.thud()}if(t<.5)this.w=0;pose(me,{x:0,z:0,y:me.g.position.y,dir:me.g.rotation.y,vy:9},dt);me.r.visible=false;me.f.mood(t>1.7?2:1);if(t>2.6&&this.w==1){this.w=2;sfx.win();G.say(tr('만두 한 접시 완성!'))}},
 camera(m){const w=G.wide;if(m=='end'||m=='over'){const k=Math.min(w,1.65);return[0,1+5.4*k,1.2+7*k,0,.8,.3]}if(m=='menu')return[0,5.4*w,9.6*w,0,-2.4*(w-.6),0];return[P.fall?0:P.x*.12,12.6*w,9.4*w,P.fall?0:P.x*.12,0,.7]},
 stat:()=>tr`만두 ${kos}개를 밀어냄`,
 // 자동 조종 (시험용)
 bot(){if(P.fall)return{x:0,z:0};const d=Math.hypot(P.x,P.z);if(C.ph=='warn'&&Math.hypot(P.x-C.x,P.z-C.z)<1.8){const l=Math.hypot(P.x-C.x,P.z-C.z)||1;return{x:(P.x-C.x)/l||1,z:(P.z-C.z)/l}}const L1=MP?MP.others.filter(o=>!MP.isOut(o.slot)).map(o=>MP.sample(o.slot)).filter(v=>v&&v[2]>-.2).map(v=>({x:v[0],z:v[1]})):foes.filter(b=>!b.fall&&b.y<.5);if(d>R-1.1)return{x:-P.x/d,z:-P.z/d};const t=L1.sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];if(!t){if(G.tut&&P.cool<=0&&Math.sin(G.clock*2)>.9)this.act();return G.tut?{x:Math.cos(G.clock*2)*.8,z:Math.sin(G.clock*2)*.8}:{x:0,z:0}}const dx=t.x-P.x,dz=t.z-P.z,l=Math.hypot(dx,dz)||1;if(l<2.4&&P.cool<=0){G.ax=dx/l;G.az=dz/l;this.act()}return{x:dx/l,z:dz/l}},
 tut:[{text:tr('화면을 끌어서(또는 방향키) 만두를 움직여 보세요.'),hand:'drag',begin(){this.d=0},done(dt){this.d+=Math.hypot(P.vx,P.vz)*dt;return this.d>5}},
  {text:tr('돌진! 버튼(또는 스페이스)을 누르면 앞으로 콩 부딪쳐요.'),hand:'',begin(){this.n=0},done(){if(P.dash>0)this.n=1;return this.n==1&&P.dash<=0}},
  {text:tr('이제 만두를 찜기 밖으로 밀어내 보세요!'),hand:'',begin(){clearAll();kos=0;foe();Object.assign(foes[0],{x:0,z:-3.4,y:5,m:1,king:false});P.fall=0;Object.assign(P,{x:0,z:1,y:0,vx:0,vz:0})},done(){const g=foes[0];if(G.failed){G.failed=false;return'retry'}return kos>0?(clearAll(),true):!g?'retry':false}}]};
});
