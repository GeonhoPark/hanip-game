import {tr} from '../../js/lang.js';
import {createGame,cl,rnd,seg,ease,T} from '../../js/kit.js';
import {createParts,noise,st,rgb,blend} from '../../js/parts.js';
const def={id:'egg',title:tr('계란 탈출'),bg:'#6cc3e8',ground:'#d9a86a',rich:true,multi:{limit:90},lives:3,life:['#fffdf6','#ffe9b8','50%'],stick:true,endLen:4.2,
 how:[tr('계란을 굴려 주방을 탈출해요.'),tr('세게 부딪히면 금이 가요.'),tr('뒤에서 프라이팬이 쫓아와요!')],
 ranks:[[0,tr('반숙 계란프라이')],[500,tr('서니사이드업')],[1100,tr('치즈 오믈렛')],[2000,tr('폭신한 계란찜')],[3200,tr('에그 베네딕트')],[5000,tr('탈출한 황금알')]]};
export const mount=(root,env)=>createGame(root,env,def,G=>{
const {S,add,group,mat,glow,box,cyl,sph,rbox,tex,sfx}=G,LEN=14,r=.62,K=createParts(G,'egg'),{L,food,wet,steel,lathe,lump,many,proto,M,prop}=K;L?.reach(1.5);S.fog=new T.Fog(def.bg,34,88);
// 배경: 조리대 아래 바닥과 벽
const floor=add(new T.PlaneGeometry(90,200),M.tile('#9adcf3','#7cc8e8','#d5eef7',24,54),0,-9,0,S,false);floor.rotation.x=-Math.PI/2;
// 양옆의 낮은 조리대와 그 위의 주방 물건. 달리는 동안 앞쪽으로 되돌아가며 이어진다
const door=food('#fff',{map:K.pic(256,512,(u,v)=>{const e=Math.min(u,1-u),f=Math.min(v,1-v)*2.4,m=Math.min(e,f),k=1-st(.02,.03,.035-m)*.35-(st(.1,.11,m)-st(.125,.135,m))*.22,h=Math.hypot((u-.82)*1,(v-.62)*2.4)<.035;return h?rgb('#d9b064'):rgb('#f3efe4').map(x=>x*k)},54,1),roughness:.5}),ctop=M.stone('#f0e2cc');ctop.map.repeat.set(4,54);
const sides=[-1,1].map(s=>{const g=group(s*14,-9,0);add(box(8,5.6,200),door,0,2.8,0,g,false);add(box(8.5,.45,200),ctop,0,5.8,0,g,false);return g});
const deco=[...Array(14)].map((_,i)=>{const g=prop[['eggs','pot','milk','fruit','flour','bowls'][(i*5+(i>>1))%6]]();g.position.set((i%2?1:-1)*(11.9+(i*7%5)*.45),-3,0);g.rotation.y=(i%2?-1:1)*(.3+i%3*.35);g.scale.setScalar(1.45);S.add(g);if(L)L.shade(0,.01,0,2,.6,g);return g});
// 계란
const egg=group();let marks=-1;
const skin=tex(1024,512,()=>{});
function paint(n){if(n==marks)return;marks=n;skin.redraw(g=>{g.fillStyle='#fff1da';g.fillRect(0,0,1024,512);for(let i=0;i<260;i++){g.fillStyle=i%3?'#e9c79a55':'#d9ae7a55';g.beginPath();g.arc(i*397%1024,40+i*211%432,1+i%4*.7,0,7);g.fill()}const X=256;g.fillStyle='#2b1512';for(const s of[-1,1]){g.beginPath();g.ellipse(X+s*42,235,14,20,0,0,7);g.fill()}g.fillStyle='#fff';for(const s of[-1,1]){g.beginPath();g.arc(X+s*42+5,227,5,0,7);g.fill()}g.fillStyle='#ff9d8a';for(const s of[-1,1]){g.beginPath();g.ellipse(X+s*76,266,15,9,0,0,7);g.fill()}g.strokeStyle='#a8261a';g.lineWidth=7;g.lineCap='round';g.beginPath();g.arc(X,258,13,.2,2.9);g.stroke();
 g.lineJoin='miter';for(let k=0;k<n;k++)for(const o of[330,640,20])for(const[c,w,d]of[['#ffffff',9,4],['#4a2a1c',7,0]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();let x=o+k*70+d,y=140+k*70+d;g.moveTo(x,y);for(let i=0;i<8;i++){x+=24;y+=i%2?-34:38;g.lineTo(x,y)}g.stroke()}})}
const shell=add(K.eggG(r,36),wet('#fff',.42,.35,{map:skin,bumpMap:M.crumb,bumpScale:.12}),0,0,0,egg);
const E={x:0,y:0,z:0,vx:0,vz:0,vy:0,inv:0,fall:false},q=new T.Quaternion(),ax=new T.Vector3();
// 프라이팬
const pan=group(),iron=wet('#26292e',.32,.6,{side:2});
add(lathe([[0,.02],[.5,.02],[.53,.035],[.56,.02],[1.1,.02],[1.13,.035],[1.16,.02],[2,.02],[2.15,.08],[2.46,.6],[2.54,.68],[2.62,.66]],64),iron,0,0,0,pan);add(lathe([[2.62,.66],[2.6,.56],[2.24,-.06],[2.08,-.14],[0,-.14]],64),wet('#d93a26',.25,1,{side:2}),0,0,0,pan);
{const h=group(0,.55,2.5,pan);h.rotation.x=-.12;add(rbox(.62,.16,.7,.07),steel(.25),0,0,.15,h);[-1,1].forEach(s=>add(sph(.07,10),steel(.2),s*.18,.09,.05,h));const b=add(K.stalk([[0,0,.4],[0,.05,1.4],[0,.02,2.4],[0,0,3.1]],.27,u=>.78+Math.sin(u*3)*.28,18,16),wet('#d93a26',.3),0,0,0,h);b.scale.y=.62;add(sph(.215,16),wet('#d93a26',.3),0,0,3.1,h).scale.y=.6;const o=add(new T.TorusGeometry(.13,.045,10,20),steel(.2),0,.09,2.85,h);o.rotation.x=Math.PI/2}
const fG=lathe([[0,-.55],[.2,-.42],[.3,-.18],[.24,.1],[.12,.36],[0,.62]],14);
const fire=[...Array(9)].map((_,i)=>{const f=add(fG,glow(i%2?'#ff9a1f':'#ff5a1f',{transparent:true,opacity:.88}),(i-4)*.5,-.8,.6-Math.abs(i-4)*.15,pan,false),c=add(fG,glow('#ffe27a'),0,-.14,.05,f,false);c.scale.setScalar(.55);return f});
let bonus=0,picks=[],flying=[],leap=null;
let panZ=9,secs=[],nextI=0,far=0,useP=true;
// 길이 되는 도마와 쟁반: 밝은 나무, 대리석, 짙은 나무, 노란 도마, 쇠쟁반
const looks=[M.wood('#f0bd78',.5),M.marble(),M.wood('#b8743f',.42),wet('#ffd04a',.42,.35,{bumpMap:M.crumb,bumpScale:.35}),steel(.34,L?{bumpMap:M.crumb,bumpScale:.2,color:'#dfe6ee'}:{})],plank=M.wood('#ee5a42',.45);
const jarT=[[tr('토마토'),'#d93226','#d93226'],[tr('피클'),'#6da63a','#4f8f2f'],[tr('간장'),'#3f1c0c','#7a3a1c'],[tr('겨자'),'#f0b323','#c98a10']].map(([s,c,t])=>proto(g=>{const lb=food('#fff',{map:K.label(s,t,'#fff6df',640,100,62),roughness:.6}),lid=steel(.25,{color:'#e9c768'});add(lathe([[0,0],[.5,0],[.56,.06],[.56,1.1],[.5,1.24],[.44,1.3]],36),wet(c,.1),0,0,0,g);const l=add(cyl(.572,.572,.56,36),lb,0,.62,0,g,false);l.rotation.y=Math.PI;add(cyl(.49,.49,.22,30),lid,0,1.4,0,g);add(cyl(.46,.49,.06,30),lid,0,1.54,0,g);for(let i=0;i<20;i++)add(box(.03,.2,.03),lid,Math.cos(i*.314)*.49,1.4,Math.sin(i*.314)*.49,g,false)}));
const pinT=proto(g=>{const w=M.wood('#f3c98d',.5),h=wet('#d93a26',.3);const a=add(lathe([[0,-1.1],[.36,-1.1],[.42,-1.03],[.42,1.03],[.36,1.1],[0,1.1]],36),w,0,0,0,g);a.rotation.x=Math.PI/2;for(const k of[-1,1]){const b=add(lathe([[0,0],[.1,0],[.1,.14],[.15,.2],[.17,.42],[.13,.66],[0,.72]],22),h,0,0,k*1.1,g);b.rotation.x=k*Math.PI/2}});
const whiskT=proto(g=>{const w=steel(.2),h=wet('#d93a26',.3);const a=add(lathe([[0,-.62],[.24,-.6],[.3,-.45],[.24,0],[.3,.45],[.24,.6],[0,.62]],28),h,0,0,0,g);a.rotation.z=Math.PI/2;for(const k of[-1,1]){const n=add(cyl(.13,.17,1,18),w,k*1.05,0,0,g);n.rotation.z=Math.PI/2;for(let i=0;i<5;i++){const s=[[.85,0],[1.25,.16],[1.75,.42],[2.2,.42],[2.42,0],[2.2,-.42],[1.75,-.42],[1.25,-.16],[.85,0]].map(([x,y])=>[k*x,y,0]);add(K.stalk(s,.028,()=>1,26,6),w,0,0,0,g).rotation.x=i*.628}}});
const segHit=(o)=>{const dx=o.bx-o.ax,dz=o.bz-o.az,l=dx*dx+dz*dz,u=l?cl(((E.x-o.ax)*dx+(E.z-o.az)*dz)/l,0,1):0;return[o.ax+dx*u,o.az+dz*u]};
function jar(s,x,z){const g=group(x,0,z,s.g);g.add(jarT[Math.floor(G.rnd(0,4))]());if(L)L.shade(0,.012,0,.95,.6,g);const Z=s.z+z;s.obs.push({g,r:.58,ax:x+s.cx,bx:x+s.cx,az:Z,bz:Z,vel:()=>[0,0]})}
function pin(s,z,sp,ph){const g=group(0,.42,z,s.g);g.add(pinT());
 const o={g,r:.42,v:0,vel:()=>[o.v,0],up(){const A=s.w/2-.5,x=Math.sin(G.clock*sp+ph)*A;o.v=Math.cos(G.clock*sp+ph)*A*sp;g.position.x=x;g.rotation.z=-x/.42;o.ax=o.bx=s.cx+x;o.az=s.z+z-1.2;o.bz=s.z+z+1.2}};o.up();s.obs.push(o)}
function whisk(s,z,sp){const g=group(0,.5,z,s.g),N=2;g.add(whiskT());
 const o={g,r:.28,vel:(x,z2)=>[-(z2-s.z-z)*-sp,-(x-s.cx)*sp],up(){const a=G.clock*sp;g.rotation.y=a;const c=Math.cos(a)*N,d=-Math.sin(a)*N;o.ax=s.cx-c;o.bx=s.cx+c;o.az=s.z+z-d;o.bz=s.z+z+d}};o.up();s.obs.push(o)}
function make(i){const z=-i*LEN,k=Math.min(1,i/14),s={i,z,cx:0,w:6.4,obs:[],g:null};const ty=i==0||G.tut&&i>1?'plain':i==1?'jars':['jars','pins','whisk','bridge','mix'][Math.floor(G.rnd(0,Math.min(5,1.5+i)))];
 if(i>1)s.cx=cl((secs.at(-1)?.cx||0)+G.rnd(-1.3,1.3),-3,3);if(ty=='bridge')s.w=2.5-k*.6;
 s.g=group(s.cx,0,z);add(rbox(s.w,.7,LEN+.1,.18),ty=='bridge'?plank:looks[i%5],0,-.36,-LEN/2,s.g);
 const sp=G.D.sp*(1+k*.5);
 if(ty=='jars'||ty=='mix')for(let n=0;n<3+(k>.5);n++)jar(s,[-2,1.6,-.3,2.2][n]+G.rnd(-.4,.4),-2.5-n*3.3);
 if(ty=='pins'){pin(s,-4,1.1*sp,0);pin(s,-9.5,1.25*sp,2)}
 if(ty=='whisk')whisk(s,-7,1.5*sp*(i%2?1:-1));if(ty=='mix')pin(s,-12,1.2*sp,1);
 secs.push(s)}
const drop=s=>K.free(s.g);
const at=z=>secs.find(s=>z<=s.z+.001&&z>s.z-LEN)||secs[0];
function world(){while(nextI*LEN<-E.z+62)make(nextI++);if(G.mp)secs.forEach(s=>s.g.visible=s.z-LEN<E.z+24&&s.z>E.z-64);else while(secs.length&&secs[0].z-LEN>E.z+16)drop(secs.shift());floor.position.z=Math.round(E.z/3.7037)*3.7037-40;sides.forEach(g=>g.position.z=floor.position.z);deco.forEach((g,i)=>{const b=-i*8;g.position.z=b+112*Math.ceil((E.z-96-b)/112)})}
// 엔딩용 반쪽 껍데기, 흰자, 노른자
const half=[0,1].map(i=>{const g=new T.SphereGeometry(r,36,14,0,6.2832,i?Math.PI/2:0,Math.PI/2),p=g.attributes.position;for(let j=0;j<p.count;j++)if(Math.abs(p.getY(j))<.02)p.setY(j,Math.sin(j*2.4)*.07);g.computeVertexNormals();const m=add(g,wet('#fff1da',.45,.3,{side:2}));m.scale.y=1.2;return m});
// 흰자: 가장자리가 노릇하게 튀겨진다
const albumen=(()=>{const N=72,Q=14,P=[],U=[],I=[],R=a=>1.62+Math.sin(a*3)*.17+Math.sin(a*5+1)*.11+Math.sin(a*11)*.035;for(let j=0;j<=Q;j++)for(let i=0;i<=N;i++){const a=i/N*6.2832,q=j/Q,d=R(a)*q,x=Math.cos(a),y=Math.sin(a);P.push(x*d,y*d,.15*(1-q**5)+Math.sin(x*d*6)*Math.cos(y*d*7)*.014*q);U.push(.5+x*q*.495,.5+y*q*.495);if(j<Q&&i<N){const k=j*(N+1)+i;I.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 const w=rgb('#fffdf6'),h=rgb('#e9a548'),d=rgb('#9a5a1e'),m=add(g,wet('#fff',.22,.9,{map:K.pic(256,256,(u,v)=>{const q=Math.hypot(u-.5,v-.5)*2.02+(K.n2(u,v,3)-.5)*.16;return blend(blend(w,h,st(.84,.96,q)),d,st(.96,1.05,q)*.8)}),bumpMap:K.bump(128,128,(u,v)=>K.n2(u,v,3)),bumpScale:1}));m.rotation.x=-Math.PI/2;return m})();
const yolk=group();const yk=add(sph(.62,36),wet('#ffa812',.12),0,0,0,yolk);yk.scale.y=.62;const yf=G.face(yolk,.42,.75,.3);yf.g.rotation.x=-.75;
let ex=0,ez=0;
// 아이템 방울은 내 앞길에 놓인다. 길 모양을 정하는 난수(G.rnd)는 쓰지 않는다
function drop1(k){const z=E.z-15,s=at(z),b=G.badge(k,1.8);b.position.set(s.cx+rnd(-1,1)*(s.w/2-.9),1,z);S.add(b);picks.push({k,b})}
const unpick=p=>S.remove(p.b);
// 버터 미끄럼: 부딪힌 물건이 볼링핀처럼 날아간다
function bowl(o){o.gone=true;flying.push({g:o.g,x:E.vx*.5+rnd(-3,3),y:rnd(7,10),z:-rnd(8,16),r:rnd(-9,9),t:0});bonus+=20;G.say(tr('스트라이크! +20'));sfx.thud();G.tone(500,900,.14,.25,'triangle');G.spray(E.x,.9,E.z-.5,14,'#ffe45c',6);G.shake=Math.max(G.shake,.2)}
// 프라이팬 점프: 빨간 동그라미를 보여준 뒤 내리찍고 다시 뛰어오른다
const AIM=1,STAY=.35,LEAP=1.8,PR=2,ring=add(new T.RingGeometry(PR-.22,PR,44),glow('#ff1f0f',{transparent:true,opacity:.95,depthWrite:false}),0,.03,0,S,false),disc=add(new T.CircleGeometry(PR,44),glow('#ff1f0f',{transparent:true,opacity:.25,depthWrite:false}),0,.025,0,S,false);ring.rotation.x=disc.rotation.x=-Math.PI/2;ring.visible=disc.visible=false;
function stomp(dt){const l=leap;if((l.t+=dt)>=LEAP||l.t==dt){l.t=l.t==dt?dt:0;l.hit=false;l.x=E.x+E.vx*.7+rnd(-.8,.8);l.z=E.z+E.vz*.7+rnd(-.8,.8)}
 const u=l.t/AIM,on=l.t<AIM;ring.visible=disc.visible=on;ring.position.set(l.x,.03,l.z);disc.position.set(l.x,.025,l.z);disc.scale.setScalar(Math.max(.05,u));pan.visible=true;pan.rotation.y=.6;
 pan.position.lerp(ax.set(l.x,on?(u<.86?8:8*(1-(u-.86)/.14))+.1:l.t<AIM+STAY?.1:.1+(l.t-AIM-STAY)*18,l.z),u>.8&&l.t<AIM+STAY?1:Math.min(1,dt*9));
 if(!on&&!l.hit){l.hit=true;G.shake=.45;sfx.thud();G.hiss(1200,200,.2,.8);G.spray(l.x,.1,l.z,16,'#e2ad64',6);if(E.inv<=0&&!E.fall&&!G.items.active('butter')&&Math.hypot(E.x-l.x,E.z-l.z)<PR+.25){E.inv=1.4;return G.hurt(tr('쾅! 금이 갔어요'))}}}
G.ghosts((p,i)=>{const g=group(),m=add(shell.geometry,shell.material,0,0,0,g);let l=null;const d=new T.Vector3();return{g,top:1.5,v0:[[-1.6,1.6,0,-.9,.9,-2.4,2.4][i],0,[-2,-2,-.9,-3,-3,-1,-1][i],15],draw(v){if(l){d.set(v[2]-l[2],0,-(v[0]-l[0]));const w=d.length();if(w>.0005&&w<2)m.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(d.divideScalar(w),w/r))}l=v;g.position.set(v[0],v[1]+r*1.05,v[2])}}});
return{
 items:{butter:{spawn:()=>drop1('butter'),start(){E.inv=0;shell.material.emissive.set('#8a6a00')},end(){E.inv=Math.max(E.inv,1);shell.material.emissive.set('#000')}},grease:{spawn:()=>drop1('grease'),start(){G.spray(E.x,.3,E.z,16,'#ffd75e',4)}},
  stomp:{start(){leap={t:0};sfx.hop()},end(){leap=null;ring.visible=disc.visible=false;pan.rotation.y=0;panZ=E.z+11}}},
 reset(){picks.forEach(unpick);picks=[];flying=[];bonus=0;secs.forEach(drop);secs=[];nextI=0;far=0;Object.assign(E,{x:0,y:0,z:-2,vx:0,vz:0,vy:0,inv:0,fall:false});panZ=15;useP=!G.tut;q.identity();paint(0);egg.visible=pan.visible=true;pan.rotation.set(0,0,0);pan.scale.setScalar(1);fire.forEach(f=>f.visible=true);[...half,albumen,yolk].forEach(m=>m.visible=false);world();pan.position.set(0,.35,panZ);egg.position.set(0,r*1.05,-2);egg.quaternion.identity()},
 idle(){E.x=Math.sin(G.clock*.9)*1.2;egg.position.set(E.x,r*1.05,-2);egg.rotation.set(0,0,-E.x/r);pan.position.set(0,.4,7);secs.forEach(s=>s.obs.forEach(o=>o.up?.()))},
 net:()=>[E.x,E.y,E.z,panZ],
 step(dt){E.inv-=dt;const B=G.items.active('butter'),slip=G.items.active('grease');secs.forEach(s=>s.obs.forEach(o=>o.gone||o.up?.()));
  for(const f of flying){f.t+=dt;f.y-=24*dt;f.g.position.x+=f.x*dt;f.g.position.y+=f.y*dt;f.g.position.z+=f.z*dt;f.g.rotation.x+=f.r*dt;f.g.rotation.z+=f.r*dt;if(f.t>1.6)f.g.visible=false}flying=flying.filter(f=>f.t<=1.6);
  picks=picks.filter(p=>{p.b.position.y=1+Math.sin(G.clock*5)*.12;const near=!G.out&&!E.fall&&Math.hypot(p.b.position.x-E.x,p.b.position.z-E.z)<1.25;if(near){G.spray(E.x,.9,E.z,14,'#ffe45c',5);G.items.take(p.k)}if(near||p.b.position.z>E.z+9){unpick(p);return false}return true});
  if(G.out){ring.visible=disc.visible=false;egg.visible=false;const v=G.mp.sample(G.mp.leader());pan.visible=!!v;if(v){const k=1-Math.exp(-dt*6);E.x+=(v[0]-E.x)*k;E.z+=(v[2]-E.z)*k;pan.position.set(v[0]*.7,.35,v[3])}world();return}const s=at(E.z);
  if(!E.fall){const a=B?34:slip?9:20;E.vx+=G.ax*a*dt;E.vz+=(B?Math.min(G.az,-.35):G.az)*a*dt;const d=Math.exp(-dt*(slip&&!B?.75:2.5));E.vx*=d;E.vz*=d}else{E.vy-=26*dt;E.y+=E.vy*dt}
  E.x+=E.vx*dt;E.z=Math.min(E.z+E.vz*dt,3>0?-.6:0);
  if(B&&!E.fall){const m=s.w/2-.3;if(Math.abs(E.x-s.cx)>m){E.x+=(cl(E.x,s.cx-m,s.cx+m)-E.x)*Math.min(1,dt*14);E.vx*=.8}if(Math.random()<.5)G.spray(E.x,.2,E.z+.5,1,'#ffe45c',2)}
  else if(!E.fall&&Math.abs(E.x-s.cx)>s.w/2+.08){E.fall=true;E.vy=0}
  if(E.fall&&E.y<-6){E.fall=false;E.y=0;E.vx=E.vz=E.vy=0;E.x=s.cx;E.inv=1.6;panZ=Math.max(panZ,E.z+9);sfx.thud();if(G.hurt(tr('쨍!')))return}
  if(!E.fall)for(const c of secs)if(Math.abs(c.z-LEN/2-E.z)<LEN)for(const o of c.obs){if(o.gone)continue;const[x,z]=segHit(o),dx=E.x-x,dz=E.z-z,l=Math.hypot(dx,dz)||.01,R=o.r+r*.95;if(l>=R+(B?.35:0))continue;if(B){bowl(o);continue}const nx=dx/l,nz=dz/l;E.x=x+nx*R;E.z=z+nz*R;const[a,b]=o.vel(x,z),vn=(E.vx-a)*nx+(E.vz-b)*nz;if(vn<0){E.vx-=1.55*vn*nx;E.vz-=1.55*vn*nz;if(-vn>3.6&&E.inv<=0){E.inv=1.2;G.spray(E.x,.8,E.z,12,'#fff4e0');if(G.hurt(tr('쩍! 금이 갔어요')))return}else if(-vn>1)sfx.thud()}}
  far=Math.max(far,-E.z-2);if(!G.tut)G.score=far*5+bonus;paint(3-G.lives);
  if(leap){panZ=E.z+11;if(stomp(dt))return}
  else if(useP){const v=Math.min(6,(2.5+G.t*.03)*G.D.sp)*(G.tut?.6:cl(G.t-2.5,0,1));panZ=Math.min(panZ-v*dt,E.z+12);if(E.z>panZ-2.3){if(G.tut){panZ=E.z+9;G.failed=true}else{G.hurt('',true);return}}}
  if(!leap){pan.visible=useP;pan.position.set(E.x*.7,.35+Math.sin(G.clock*9)*.06,panZ)}fire.forEach((f,i)=>f.scale.set(1,.7+Math.sin(G.clock*17+i*2)*.35,1));
  ax.set(E.vz,0,-E.vx);const w=ax.length();if(w>.01)q.premultiply(new T.Quaternion().setFromAxisAngle(ax.divideScalar(w),w*dt/r));
  egg.quaternion.copy(q);egg.position.set(E.x,E.y+r*1.05,E.z);egg.visible=!(E.inv>0&&Math.sin(G.clock*38)<-.2);world()},
 endStart(){picks.forEach(unpick);picks=[];ex=E.x;ez=E.z;egg.visible=true;fire.forEach(f=>f.visible=false);secs.forEach(s=>s.g.children.forEach((c,i)=>{if(i)c.visible=false}));G.say(tr('으악!'));pan.visible=true},
 ending(t){const u=ease(seg(t,0,.6));pan.position.set(ex,.45,ez);pan.rotation.y=2.3;pan.scale.setScalar(1);
  egg.visible=t<.8;egg.position.set(ex+Math.sin(t*50)*.05*seg(t,.3,.7),r+u*2.6,ez);egg.quaternion.slerp(new T.Quaternion(),.2);
  half.forEach((h,i)=>{const k=ease(seg(t,.8,1.5)),s=i?1:-1;h.visible=t>=.8;h.position.set(ex+s*k*2.6,r+2.6+Math.sin(k*3.1)*.7-seg(t,1.3,2)**2*3.3,ez+k*.4);h.rotation.z=-s*k*1.9});
  const f=seg(t,.85,1.25);yolk.visible=t>.85;yolk.position.set(ex,3.2-(2.62*f*f)+(t>2.2?Math.sin(G.clock*4)*.02:0),ez);const j=1+Math.sin(cl(t-1.25,0,9)*16)*.18*Math.exp(-cl(t-1.25,0,9)*3);yolk.scale.set(1/j,j,1/j);
  const w=ease(seg(t,1.2,1.7));albumen.visible=w>0;albumen.scale.set(w,w,1);albumen.position.set(ex,.5,ez);yf.mood(t>1.9?2:1);
  if(t>1.2&&t<3.6&&Math.random()<.12){G.spray(ex+rnd(-1.3,1.3),.6,ez+rnd(-1.3,1.3),1,'#ffe9a8',1.6,.5);sfx.sizzle()}
  if(t>2.1&&this.w!=G.t){this.w=G.t;sfx.win();G.say(tr('계란프라이 완성!'))}},
 camera(m){const w=G.wide;if(m=='end'||m=='over')return[ex,5.2*Math.min(w,1.4),ez+5.4*Math.min(w,1.4),ex,.9,ez];if(m=='menu')return[0,4.6*w,5+4*w,0,.4,-2];return[E.x*.7,6.4*w,E.z+7.6*w,E.x*.7,0,E.z-3.4]},
 focus:()=>E.z-2,status:()=>Math.floor(far)+'m',stat:()=>tr`${Math.floor(far)}m 탈출`,E,
 bot(){const s=at(E.z-1.6),o=secs.flatMap(c=>c.obs).filter(o=>!o.gone&&Math.max(o.az,o.bz)<E.z+1.4&&Math.min(o.az,o.bz)>E.z-3.6);let bx=s.cx,bs=1e9;for(let x=s.cx-s.w/2+.7;x<=s.cx+s.w/2-.69;x+=.35){let c=Math.abs(x-E.x)*.35+Math.abs(x-s.cx)*.1;for(const p of picks)if(p.b.position.z<E.z+.5&&p.b.position.z>E.z-7)c+=Math.abs(x-p.b.position.x)*.8;if(leap&&leap.t<1.1)c+=Math.max(0,3-Math.abs(x-leap.x))*3;for(const p of o){const m=(p.ax+p.bx)/2+p.vel(p.bx,p.bz)[0]*.3;c+=Math.max(0,1.5+Math.abs(p.ax-p.bx)*.3-Math.abs(x-m))*4}if(c<bs){bs=c;bx=x}}return{x:cl((bx-E.x)*1.5-E.vx*.2,-1,1),z:-.75}},
 tut:[{text:tr('화면을 끌어서(또는 방향키로) 계란을 굴려 보세요.'),hand:'drag',begin(){this.d=0},done(dt){this.d+=Math.hypot(E.vx,E.vz)*dt;return this.d>4}},
  {text:tr('유리병에 세게 부딪히면 금이 가요. 병을 피해 위로 지나가세요.'),hand:'drag',begin(){E.z=-12;E.x=0;E.vx=E.vz=0},done(){return G.failed?'retry':E.z<-LEN-11.5}},
  {text:tr('프라이팬이 쫓아와요! 잡히기 전에 앞으로 도망가세요.'),hand:'drag',begin(){useP=true;panZ=E.z+7;this.z=E.z},done(){return G.failed?'retry':E.z<this.z-14}}]};
});
