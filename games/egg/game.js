import {createGame,cl,rnd,seg,ease,T} from '../../js/kit.js';
const def={id:'egg',title:'계란 탈출',bg:'#6cc3e8',ground:'#d9a86a',multi:{limit:90},lives:3,life:['#fffdf6','#ffe9b8','50%'],stick:true,endLen:4.2,bass:[131,0,165,0,147,0,196,165],
 how:['계란을 굴려 주방을 탈출해요.','세게 부딪히면 금이 가요.','뒤에서 프라이팬이 쫓아와요!'],
 ranks:[[0,'반숙 계란프라이'],[500,'서니사이드업'],[1100,'치즈 오믈렛'],[2000,'폭신한 계란찜'],[3200,'에그 베네딕트'],[5000,'탈출한 황금알']]};
export const mount=(root,env)=>createGame(root,env,def,G=>{
const {S,add,group,mat,glow,box,cyl,sph,rbox,tex,sfx}=G,LEN=14,r=.62;
// 배경: 조리대 아래 바닥과 벽
const floor=add(new T.PlaneGeometry(90,200),mat('#fff',{map:G.tiles('#8fd4ef','#7cc8e8','#5db3d9',24,54)}),0,-9,0,S,false);floor.rotation.x=-Math.PI/2;
// 계란
const egg=group();let marks=-1;
const skin=tex(1024,512,()=>{});
function paint(n){if(n==marks)return;marks=n;skin.redraw(g=>{g.fillStyle='#fff4e0';g.fillRect(0,0,1024,512);const X=256;g.fillStyle='#2b1512';for(const s of[-1,1]){g.beginPath();g.ellipse(X+s*42,235,14,20,0,0,7);g.fill()}g.fillStyle='#fff';for(const s of[-1,1]){g.beginPath();g.arc(X+s*42+5,227,5,0,7);g.fill()}g.fillStyle='#ff9d8a';for(const s of[-1,1]){g.beginPath();g.ellipse(X+s*76,266,15,9,0,0,7);g.fill()}g.strokeStyle='#a8261a';g.lineWidth=7;g.lineCap='round';g.beginPath();g.arc(X,258,13,.2,2.9);g.stroke();
 g.strokeStyle='#4a2a1c';g.lineWidth=7;g.lineJoin='miter';for(let k=0;k<n;k++)for(const o of[330,640,20]){g.beginPath();let x=o+k*70,y=140+k*70;g.moveTo(x,y);for(let i=0;i<8;i++){x+=24;y+=i%2?-34:38;g.lineTo(x,y)}g.stroke()}})}
const shell=add(sph(r,32),mat('#fff',{map:skin,roughness:.45}),0,0,0,egg);shell.scale.y=1.2;
const E={x:0,y:0,z:0,vx:0,vz:0,vy:0,inv:0,fall:false},q=new T.Quaternion(),ax=new T.Vector3();
// 프라이팬
const pan=group(),iron=mat('#2f3338',{roughness:.35,side:2});
add(new T.LatheGeometry([[0,0],[2,0],[2.5,.65],[2.6,.65],[2.1,-.1],[0,-.1]].map(p=>new T.Vector2(...p)),44),iron,0,0,0,pan);
const hd=add(rbox(.5,.25,3,.12),'#d93a26',0,.55,3.9,pan);hd.rotation.x=-.12;
const fire=[...Array(9)].map((_,i)=>add(new T.ConeGeometry(.32,1.1,10),glow(i%2?'#ffb020':'#ff5a1f'),(i-4)*.5,-.5,.6-Math.abs(i-4)*.15,pan,false));
let bonus=0,picks=[],flying=[],leap=null;
let panZ=9,secs=[],nextI=0,far=0,useP=true;
const looks=['#e2ad64','#f7f1e3','#c98a45','#ffd45e','#f2f6f8'];
const segHit=(o)=>{const dx=o.bx-o.ax,dz=o.bz-o.az,l=dx*dx+dz*dz,u=l?cl(((E.x-o.ax)*dx+(E.z-o.az)*dz)/l,0,1):0;return[o.ax+dx*u,o.az+dz*u]};
function jar(s,x,z){const g=group(x,0,z,s.g),c=['#d93a26','#4f9438','#7a4a26','#f2b632'][Math.floor(G.rnd(0,4))];add(cyl(.55,.55,1.3),mat(c,{roughness:.25}),0,.65,0,g);add(cyl(.58,.58,.3),'#fffaf0',0,1.45,0,g);add(cyl(.57,.57,.5),'#fffaf0',0,.65,0,g);const Z=s.z+z;s.obs.push({g,r:.58,ax:x+s.cx,bx:x+s.cx,az:Z,bz:Z,vel:()=>[0,0]})}
function pin(s,z,sp,ph){const g=group(0,.42,z,s.g),a=add(cyl(.42,.42,2.2),'#e9b872',0,0,0,g);a.rotation.x=Math.PI/2;for(const k of[-1,1]){const h=add(cyl(.16,.16,.7),'#d93a26',0,0,k*1.4,g);h.rotation.x=Math.PI/2}
 const o={g,r:.42,v:0,vel:()=>[o.v,0],up(){const A=s.w/2-.5,x=Math.sin(G.clock*sp+ph)*A;o.v=Math.cos(G.clock*sp+ph)*A*sp;g.position.x=x;g.rotation.z=-x/.42;o.ax=o.bx=s.cx+x;o.az=s.z+z-1.2;o.bz=s.z+z+1.2}};o.up();s.obs.push(o)}
function whisk(s,z,sp){const g=group(0,.5,z,s.g),L=2;add(cyl(.32,.4,1),'#d93a26',0,0,0,g);const h=add(cyl(.16,.16,L*2),mat('#dfe5ea',{metalness:.3,roughness:.3}),0,.05,0,g);h.rotation.z=Math.PI/2;for(const k of[-1,1])for(let i=0;i<3;i++){const t=add(new T.TorusGeometry(.32,.045,6,18),mat('#dfe5ea',{metalness:.3,roughness:.3}),k*L,.05,0,g);t.rotation.x=i*1.05;t.scale.x=1.5}
 const o={g,r:.28,vel:(x,z2)=>[-(z2-s.z-z)*-sp,-(x-s.cx)*sp],up(){const a=G.clock*sp;g.rotation.y=a;const c=Math.cos(a)*L,d=-Math.sin(a)*L;o.ax=s.cx-c;o.bx=s.cx+c;o.az=s.z+z-d;o.bz=s.z+z+d}};o.up();s.obs.push(o)}
function make(i){const z=-i*LEN,k=Math.min(1,i/14),s={i,z,cx:0,w:6.4,obs:[],g:null};const ty=i==0||G.tut&&i>1?'plain':i==1?'jars':['jars','pins','whisk','bridge','mix'][Math.floor(G.rnd(0,Math.min(5,1.5+i)))];
 if(i>1)s.cx=cl((secs.at(-1)?.cx||0)+G.rnd(-1.3,1.3),-3,3);if(ty=='bridge')s.w=2.5-k*.6;
 s.g=group(s.cx,0,z);add(rbox(s.w,.7,LEN+.1,.18),mat(ty=='bridge'?'#d93a26':looks[i%5]),0,-.36,-LEN/2,s.g);
 const sp=G.D.sp*(1+k*.5);
 if(ty=='jars'||ty=='mix')for(let n=0;n<3+(k>.5);n++)jar(s,[-2,1.6,-.3,2.2][n]+G.rnd(-.4,.4),-2.5-n*3.3);
 if(ty=='pins'){pin(s,-4,1.1*sp,0);pin(s,-9.5,1.25*sp,2)}
 if(ty=='whisk')whisk(s,-7,1.5*sp*(i%2?1:-1));if(ty=='mix')pin(s,-12,1.2*sp,1);
 secs.push(s)}
const drop=s=>{S.remove(s.g);s.g.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})};
const at=z=>secs.find(s=>z<=s.z+.001&&z>s.z-LEN)||secs[0];
function world(){while(nextI*LEN<-E.z+62)make(nextI++);if(G.mp)secs.forEach(s=>s.g.visible=s.z-LEN<E.z+24&&s.z>E.z-64);else while(secs.length&&secs[0].z-LEN>E.z+16)drop(secs.shift());floor.position.z=Math.round(E.z/3.7037)*3.7037-40}
// 엔딩용 반쪽 껍데기, 흰자, 노른자
const half=[0,1].map(i=>{const m=add(new T.SphereGeometry(r,28,12,0,6.2832,i?Math.PI/2:0,Math.PI/2),mat('#fff4e0',{side:2}));m.scale.y=1.2;return m});
const wm=new T.Shape();for(let i=0;i<=40;i++){const a=i/40*6.2832,R=1.45+Math.sin(a*3)*.16+Math.sin(a*5+1)*.1;wm[i?'lineTo':'moveTo'](Math.cos(a)*R,Math.sin(a)*R)}
const albumen=add(new T.ExtrudeGeometry(wm,{depth:.05,bevelSize:.12,bevelThickness:.06,bevelSegments:4}),mat('#fffdf8',{roughness:.3}));albumen.rotation.x=-Math.PI/2;
const yolk=group();const yk=add(sph(.62,28),mat('#ffb31a',{roughness:.2}),0,0,0,yolk);yk.scale.y=.62;const yf=G.face(yolk,.42,.75,.3);yf.g.rotation.x=-.75;
let ex=0,ez=0;
// 아이템 방울은 내 앞길에 놓인다. 길 모양을 정하는 난수(G.rnd)는 쓰지 않는다
function drop1(k){const z=E.z-15,s=at(z),b=G.badge(k,1.8);b.position.set(s.cx+rnd(-1,1)*(s.w/2-.9),1,z);S.add(b);picks.push({k,b})}
const unpick=p=>S.remove(p.b);
// 버터 미끄럼: 부딪힌 물건이 볼링핀처럼 날아간다
function bowl(o){o.gone=true;flying.push({g:o.g,x:E.vx*.5+rnd(-3,3),y:rnd(7,10),z:-rnd(8,16),r:rnd(-9,9),t:0});bonus+=20;G.say('스트라이크! +20');sfx.thud();G.tone(500,900,.14,.25,'triangle');G.spray(E.x,.9,E.z-.5,14,'#ffe45c',6);G.shake=Math.max(G.shake,.2)}
// 프라이팬 점프: 빨간 동그라미를 보여준 뒤 내리찍고 다시 뛰어오른다
const AIM=1,STAY=.35,LEAP=1.8,PR=2,ring=add(new T.RingGeometry(PR-.22,PR,44),glow('#ff1f0f',{transparent:true,opacity:.95,depthWrite:false}),0,.03,0,S,false),disc=add(new T.CircleGeometry(PR,44),glow('#ff1f0f',{transparent:true,opacity:.25,depthWrite:false}),0,.025,0,S,false);ring.rotation.x=disc.rotation.x=-Math.PI/2;ring.visible=disc.visible=false;
function stomp(dt){const l=leap;if((l.t+=dt)>=LEAP||l.t==dt){l.t=l.t==dt?dt:0;l.hit=false;l.x=E.x+E.vx*.7+rnd(-.8,.8);l.z=E.z+E.vz*.7+rnd(-.8,.8)}
 const u=l.t/AIM,on=l.t<AIM;ring.visible=disc.visible=on;ring.position.set(l.x,.03,l.z);disc.position.set(l.x,.025,l.z);disc.scale.setScalar(Math.max(.05,u));pan.visible=true;pan.rotation.y=.6;
 pan.position.lerp(ax.set(l.x,on?(u<.86?8:8*(1-(u-.86)/.14))+.1:l.t<AIM+STAY?.1:.1+(l.t-AIM-STAY)*18,l.z),u>.8&&l.t<AIM+STAY?1:Math.min(1,dt*9));
 if(!on&&!l.hit){l.hit=true;G.shake=.45;sfx.thud();G.hiss(1200,200,.2,.8);G.spray(l.x,.1,l.z,16,'#e2ad64',6);if(E.inv<=0&&!E.fall&&!G.items.active('butter')&&Math.hypot(E.x-l.x,E.z-l.z)<PR+.25){E.inv=1.4;return G.hurt('쾅! 금이 갔어요')}}}
G.ghosts((p,i)=>{const g=group(),m=add(sph(r,28),shell.material,0,0,0,g);m.scale.y=1.2;let l=null;const d=new T.Vector3();return{g,top:1.5,v0:[[-1.6,1.6,0,-.9,.9,-2.4,2.4][i],0,[-2,-2,-.9,-3,-3,-1,-1][i],15],draw(v){if(l){d.set(v[2]-l[2],0,-(v[0]-l[0]));const w=d.length();if(w>.0005&&w<2)m.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(d.divideScalar(w),w/r))}l=v;g.position.set(v[0],v[1]+r*1.05,v[2])}}});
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
  if(E.fall&&E.y<-6){E.fall=false;E.y=0;E.vx=E.vz=E.vy=0;E.x=s.cx;E.inv=1.6;panZ=Math.max(panZ,E.z+9);sfx.thud();if(G.hurt('쨍!'))return}
  if(!E.fall)for(const c of secs)if(Math.abs(c.z-LEN/2-E.z)<LEN)for(const o of c.obs){if(o.gone)continue;const[x,z]=segHit(o),dx=E.x-x,dz=E.z-z,l=Math.hypot(dx,dz)||.01,R=o.r+r*.95;if(l>=R+(B?.35:0))continue;if(B){bowl(o);continue}const nx=dx/l,nz=dz/l;E.x=x+nx*R;E.z=z+nz*R;const[a,b]=o.vel(x,z),vn=(E.vx-a)*nx+(E.vz-b)*nz;if(vn<0){E.vx-=1.55*vn*nx;E.vz-=1.55*vn*nz;if(-vn>3.6&&E.inv<=0){E.inv=1.2;G.spray(E.x,.8,E.z,12,'#fff4e0');if(G.hurt('쩍! 금이 갔어요'))return}else if(-vn>1)sfx.thud()}}
  far=Math.max(far,-E.z-2);if(!G.tut)G.score=far*5+bonus;paint(3-G.lives);
  if(leap){panZ=E.z+11;if(stomp(dt))return}
  else if(useP){const v=Math.min(6,(2.5+G.t*.03)*G.D.sp)*(G.tut?.6:cl(G.t-2.5,0,1));panZ=Math.min(panZ-v*dt,E.z+12);if(E.z>panZ-2.3){if(G.tut){panZ=E.z+9;G.failed=true}else{G.hurt('',true);return}}}
  if(!leap){pan.visible=useP;pan.position.set(E.x*.7,.35+Math.sin(G.clock*9)*.06,panZ)}fire.forEach((f,i)=>f.scale.set(1,.7+Math.sin(G.clock*17+i*2)*.35,1));
  ax.set(E.vz,0,-E.vx);const w=ax.length();if(w>.01)q.premultiply(new T.Quaternion().setFromAxisAngle(ax.divideScalar(w),w*dt/r));
  egg.quaternion.copy(q);egg.position.set(E.x,E.y+r*1.05,E.z);egg.visible=!(E.inv>0&&Math.sin(G.clock*38)<-.2);world()},
 endStart(){picks.forEach(unpick);picks=[];ex=E.x;ez=E.z;egg.visible=true;fire.forEach(f=>f.visible=false);secs.forEach(s=>s.g.children.forEach((c,i)=>{if(i)c.visible=false}));G.say('으악!');pan.visible=true},
 ending(t){const u=ease(seg(t,0,.6));pan.position.set(ex,.45,ez);pan.rotation.y=2.3;pan.scale.setScalar(1);
  egg.visible=t<.8;egg.position.set(ex+Math.sin(t*50)*.05*seg(t,.3,.7),r+u*2.6,ez);egg.quaternion.slerp(new T.Quaternion(),.2);
  half.forEach((h,i)=>{const k=ease(seg(t,.8,1.5)),s=i?1:-1;h.visible=t>=.8;h.position.set(ex+s*k*2.6,r+2.6+Math.sin(k*3.1)*.7-seg(t,1.3,2)**2*3.3,ez+k*.4);h.rotation.z=-s*k*1.9});
  const f=seg(t,.85,1.25);yolk.visible=t>.85;yolk.position.set(ex,3.2-(2.62*f*f)+(t>2.2?Math.sin(G.clock*4)*.02:0),ez);const j=1+Math.sin(cl(t-1.25,0,9)*16)*.18*Math.exp(-cl(t-1.25,0,9)*3);yolk.scale.set(1/j,j,1/j);
  const w=ease(seg(t,1.2,1.7));albumen.visible=w>0;albumen.scale.set(w,w,1);albumen.position.set(ex,.5,ez);yf.mood(t>1.9?2:1);
  if(t>1.2&&t<3.6&&Math.random()<.12){G.spray(ex+rnd(-1.3,1.3),.6,ez+rnd(-1.3,1.3),1,'#ffe9a8',1.6,.5);sfx.sizzle()}
  if(t>2.1&&this.w!=G.t){this.w=G.t;sfx.win();G.say('계란프라이 완성!')}},
 camera(m){const w=G.wide;if(m=='end'||m=='over')return[ex,5.2*Math.min(w,1.4),ez+5.4*Math.min(w,1.4),ex,.9,ez];if(m=='menu')return[0,4.6*w,5+4*w,0,.4,-2];return[E.x*.7,6.4*w,E.z+7.6*w,E.x*.7,0,E.z-3.4]},
 focus:()=>E.z-2,status:()=>Math.floor(far)+'m',stat:()=>`${Math.floor(far)}m 탈출`,E,
 bot(){const s=at(E.z-1.6),o=secs.flatMap(c=>c.obs).filter(o=>!o.gone&&Math.max(o.az,o.bz)<E.z+1.4&&Math.min(o.az,o.bz)>E.z-3.6);let bx=s.cx,bs=1e9;for(let x=s.cx-s.w/2+.7;x<=s.cx+s.w/2-.69;x+=.35){let c=Math.abs(x-E.x)*.35+Math.abs(x-s.cx)*.1;for(const p of picks)if(p.b.position.z<E.z+.5&&p.b.position.z>E.z-7)c+=Math.abs(x-p.b.position.x)*.8;if(leap&&leap.t<1.1)c+=Math.max(0,3-Math.abs(x-leap.x))*3;for(const p of o){const m=(p.ax+p.bx)/2+p.vel(p.bx,p.bz)[0]*.3;c+=Math.max(0,1.5+Math.abs(p.ax-p.bx)*.3-Math.abs(x-m))*4}if(c<bs){bs=c;bx=x}}return{x:cl((bx-E.x)*1.5-E.vx*.2,-1,1),z:-.75}},
 tut:[{text:'화면을 끌어서(또는 방향키로) 계란을 굴려 보세요.',hand:'drag',begin(){this.d=0},done(dt){this.d+=Math.hypot(E.vx,E.vz)*dt;return this.d>4}},
  {text:'유리병에 세게 부딪히면 금이 가요. 병을 피해 위로 지나가세요.',hand:'drag',begin(){E.z=-12;E.x=0;E.vx=E.vz=0},done(){return G.failed?'retry':E.z<-LEN-11.5}},
  {text:'프라이팬이 쫓아와요! 잡히기 전에 앞으로 도망가세요.',hand:'drag',begin(){useP=true;panZ=E.z+7;this.z=E.z},done(){return G.failed?'retry':E.z<this.z-14}}]};
});
