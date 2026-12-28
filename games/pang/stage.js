// 한입 팡의 풀밭과 응원단장 두부. 판의 상태만 받아서 연기하고, 게임 규칙에는 닿지 않는다
//  평소 살랑살랑, 맞추면 폴짝, 콤보가 이어지면 친구들이 하나씩 올라오고, 불판 타임에는 머리띠와 불꽃, 막판 10초에는 울상
import {T,cl,ease} from '../../js/kit.js';
import {character} from '../../js/chars.js';
import {outfit,dressed} from '../../js/suit.js';
import {merge,some} from '../../js/farm/models.js';
import {createLiving} from '../../js/living.js';
import {st,rgb,blend} from '../../js/parts.js';
// 도시락 통 윗면의 높이
const TOP=8.52;
// 화면의 가로세로 비율이 이보다 작으면 응원단이 통 위에, 크면 옆에 선다
export const TURN=1.1;
export function createStage(G,K){
 const{S,mat,glow,rbox,sph,calm}=G;
 const add=(g,m,x=0,y=0,z=0,p=S,cast=true)=>{const o=G.add(g,m,x,y,z,p,cast);if(!cast)o.receiveShadow=false;return o},grp=(x=0,y=0,z=0,p=S)=>G.group(x,y,z,p);
 const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
 const sky=(p,cols,z,o)=>add(new T.PlaneGeometry(90,60),glow('#fff',{map:paint(4,256,g=>{const q=g.createLinearGradient(0,0,0,256);cols.forEach((c,i)=>q.addColorStop(i/(cols.length-1),c));g.fillStyle=q;g.fillRect(0,0,4,256)}),transparent:!!o,depthWrite:!o}),0,8,z,p,false);
 const rays=(p,a,b,z,n=16)=>{const m=add(new T.CircleGeometry(34,64),glow('#fff',{map:paint(1024,1024,g=>{g.fillStyle=a;g.fillRect(0,0,1024,1024);g.fillStyle=b;for(let i=0;i<n;i++){g.beginPath();g.moveTo(512,512);g.arc(512,512,800,i*2*Math.PI/n,(i+.5)*2*Math.PI/n);g.fill()}const q=g.createRadialGradient(512,512,0,512,512,300);q.addColorStop(0,'#fffbe0');q.addColorStop(1,'#fffbe000');g.fillStyle=q;g.fillRect(0,0,1024,1024)}),transparent:true,depthWrite:false,opacity:0}),0,TOP+1.6,z,p,false);return m};
 const plant=(p,k,x,y,z,s)=>{const m=new T.Mesh(some([k])[k],vcol);m.position.set(x,y,z);m.scale.setScalar(s);p.add(m);return m},vcol=mat('#fff',{vertexColors:true,roughness:.8});
 // ---- 배우: 표정 세 가지에 폴짝, 빙글, 땀을 더한다
 const sweatG=new T.SphereGeometry(.09,10,8),sweatM=mat('#7fd3ff',{roughness:.1});sweatG.translate(0,.05,0);
 function actor(id,x,y,z,s,p,ph=0){const[g,look]=character(dressed(id),!!G.look),b=new T.Box3().setFromObject(g),body=grp(0,0,0),root=grp(x,y,z,p);g.position.y-=b.min.y;body.add(g);root.add(body);root.scale.setScalar(s);g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
  const drops=[0,1,2].map(()=>{const m=new T.Mesh(sweatG,sweatM);m.visible=false;root.add(m);return m});
  const a={id,root,body,g,x,y,z,s,ph,hop:0,spin:0,turn:0,joy:0,next:2+ph,up:0,sq:0,mood:'',shut:null,H:b.max.y-b.min.y,
   jump(k=1){a.joy=.9;if(a.hop<=0){a.hop=1;a.big=k}},
   // sig: {fire 0~1, combo, panic 0~1}
   act(dt,t,q){a.joy-=dt;if(calm){a.hop=a.spin=a.sq=0;t=0}const wild=q.fire>.4,busy=q.combo>4||wild,mood=q.panic&&!wild&&a.joy<0?'sad':wild||busy||a.joy>0?'happy':'idle',shut=!calm&&(t+a.ph*1.7)%3.4<.11;
    if(mood!=a.mood||shut!=a.shut){look(a.mood=mood,a.shut=shut)}
    if(busy&&!calm&&a.hop<=0&&(a.next-=dt)<0){a.next=wild?.02:.28;a.jump(wild?1.25:.8);if(wild&&Math.random()<.3||Math.random()<.12)a.spin=1}
    let up=0,pre=0;if(a.hop>0){a.hop-=dt/(wild?.42:.52);const u=1-cl(a.hop,0,1);if(u<.16)pre=Math.sin(u/.16*3.14);else up=Math.sin((u-.16)/.84*3.14)*a.big;if(a.hop<=0)a.sq=1}
    a.sq=Math.max(0,a.sq-dt*5);a.spin=Math.max(0,a.spin-dt/.42);const land=Math.sin(a.sq*6.28)*a.sq*.12,breath=Math.sin(t*2.4+a.ph)*.018,k=1-pre*.18-land+up*.05+breath;
    body.scale.set(1/Math.sqrt(k),k,1/Math.sqrt(k));body.position.y=up*.75;
    const jit=q.panic&&!wild?Math.sin(t*38)*.035:0;root.position.x=a.x+jit+(q.panic&&!wild?Math.sin(t*3.1+a.ph)*.22:0);body.rotation.z=Math.sin(t*(wild?9:busy?5:1.7)+a.ph)*(wild?.13:busy?.09:.045);body.rotation.y=ease(1-a.spin)*6.283*(a.spin>0?1:0)+Math.sin(t*.9+a.ph)*.16;a.lift=up;
    drops.forEach((m,i)=>{const u=(t*1.5+i/3+.2)%1;m.visible=!!q.panic&&!wild;m.position.set((i%2?1:-1)*(.7+u*.6),a.H*.8+u*.7-u*u*1.3,.5);m.scale.setScalar((1-u)*1.6)})}};return a}
 // 두부 팔. 어깨에서 돌고 끝에 응원술을 쥔다
 const arm=(a,s,y,c='#fffdf6')=>{const p=grp(s*.86,y,.18,a.body);add(new T.CapsuleGeometry(.13,.5,6,14),mat(c,{roughness:.45}),0,.3,0,p);return p};
 const pom=(()=>{const g=new T.Group(),cs=['#ff4b3a','#ffd23a'].map(c=>mat(c));for(let i=0;i<90;i++){const v=1-(i+.5)/90*2,b=i*2.4,q=Math.sqrt(1-v*v),m=new T.Mesh(new T.BoxGeometry(.05,.42,.09),cs[i%2]);m.position.set(Math.cos(b)*q*.24,v*.24,Math.sin(b)*q*.24);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),m.position.clone().normalize());g.add(m)}return merge(g)})();
 // 불꽃과 꽃가루
 const dot=paint(64,64,g=>{const q=g.createRadialGradient(32,36,2,32,34,30);q.addColorStop(0,'#fff');q.addColorStop(.45,'#ffffffd0');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64)});
 function flames(p,n,x,y,z,w){const l=[...Array(n)].map((_,i)=>{const m=new T.Sprite(new T.SpriteMaterial({map:dot,transparent:true,depthWrite:false,toneMapped:false}));p.add(m);return{m,u:i/n,x:0,r:.7+Math.random()*.6}}),c=new T.Color(),A=new T.Color('#fff2a0'),B=new T.Color('#ff9a1e'),C=new T.Color('#e8301a');
  return(dt,k,h=1)=>{for(const f of l){f.u+=dt*1.5*f.r;if(f.u>1){f.u%=1;f.x=(Math.random()-.5)*w}const u=f.u;f.m.visible=k>.03;f.m.position.set(x+f.x*(1-u*.6)+Math.sin(u*9+f.r*20)*.08,y+u*2.2*h*k,z);const s=(1-u)*1.15*(.35+k*.75);f.m.scale.set(s*.8,s*1.25,1);f.m.material.color.copy(u<.4?c.copy(A).lerp(B,u/.4):c.copy(B).lerp(C,(u-.4)/.6));f.m.material.opacity=(1-u*u)*.95}}}
 function confetti(p,z){const N=70,m=new T.InstancedMesh(new T.PlaneGeometry(.17,.25),glow('#fff',{side:2}),N),O=new T.Object3D(),l=[...Array(N)].map((_,i)=>{m.setColorAt(i,new T.Color(['#ff5a45','#ffd23a','#3f8cff','#5ac94a','#ff7fc0','#fff'][i%6]));return{x:(Math.random()-.5)*11,y:Math.random()*8,v:1.4+Math.random()*1.6,r:Math.random()*6}});m.frustumCulled=false;p.add(m);
  return(dt,k)=>{m.visible=k>.05;if(!m.visible)return;l.forEach((c,i)=>{c.y-=c.v*dt;c.r+=dt*5;if(c.y<-.4)c.y=7.5;O.position.set(c.x+Math.sin(c.r*.4)*.3,TOP+c.y,z);O.rotation.set(c.r,c.r*.7,0);O.scale.setScalar(k);O.updateMatrix();m.setMatrixAt(i,O.matrix)});m.instanceMatrix.needsUpdate=true}}
 // ---- 풀밭
 const V=createLiving(G,K);G.live=dt=>V.live(dt);
 const turf=(c,rx=9,ry=rx)=>K.food(c,{roughness:1,map:V.pic('turf',384,384,(u,v)=>{const a=K.n1(u,v,4),b=K.n2(u,v*.5,3);return blend(blend(rgb('#dfe8c8'),rgb('#ffffff'),st(.3,.7,a)),rgb('#a9c48c'),st(.56,.74,b)*.6)},rx,ry),bumpMap:V.bump('turfB',256,256,(u,v)=>K.n2(u,v*.5,4),rx,ry),bumpScale:2});
 const p=grp();sky(p,['#4fb4ee','#8fd3f7','#d8f1fb','#fdf6da','#a5d86a','#a5d86a'],-24);const lawn=add(new T.CircleGeometry(60,48).rotateX(-Math.PI/2),turf('#cfe3b0',26),0,-.62,-2,p,false);lawn.receiveShadow=true;const sun=rays(p,'#ffb52e','#ff8a2a',-22.5);sun.renderOrder=-2;
  // 풀밭과 하늘을 옅게 덮는 안개. 뒤가 흐려야 판과 아이템이 눈에 들어온다
  add(new T.PlaneGeometry(120,90),glow('#eef5f4',{transparent:true,opacity:.55,depthWrite:false}),0,8,-2.2,p,false).renderOrder=-1;
  for(const[x,y,z,r,c]of[[-9,2.2,-18,8,'#9bd66a'],[8.5,1.4,-17,8.6,'#8bcb5c'],[0,-1.4,-14,9.6,'#7cc04e'],[-8,.8,-10,7,'#6fb544'],[9,.6,-10,7,'#79bf4b']]){const m=add(sph(r,64),turf(c,16,8),x,y,z,p,false);m.receiveShadow=true}
  // 언덕에 핀 꽃과 풀 포기
  {const hills=[[8.5,1.4,-17,8.6],[0,-1.4,-14,9.6],[-8,.8,-10,7],[9,.6,-10,7]],O=new T.Object3D(),put=(g,m,n,k,cs)=>{const im=new T.InstancedMesh(g,m,n),c=new T.Color();for(let i=0;i<n;i++){const h=hills[(i*7+k)%4],a=(i*.618%1-.5)*2.2,b=.35+(i*.7549%1)*1.15,d=new T.Vector3(Math.sin(a)*Math.cos(b*.6),Math.cos(b*.9)*.9+.1,Math.cos(a)*Math.sin(b*.8)*.8).normalize();O.position.set(h[0]+d.x*h[3],h[1]+d.y*h[3],h[2]+d.z*h[3]);O.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.lerp(new T.Vector3(0,1,.5),.5).normalize());O.scale.setScalar(.75+i*7%5*.12);O.updateMatrix();im.setMatrixAt(i,O.matrix);if(cs)im.setColorAt(i,c.set(cs[i%cs.length]))}im.receiveShadow=true;p.add(im)};
   const fl=merge((()=>{const g=new T.Group();for(let i=0;i<6;i++){const q=new T.Mesh(new T.SphereGeometry(.085,8,6),mat('#fff'));q.position.set(Math.cos(i*1.047)*.12,.2,Math.sin(i*1.047)*.12);q.scale.set(1.2,.5,1);g.add(q)}const y=new T.Mesh(new T.SphereGeometry(.075,8,6),mat('#ffc62e'));y.position.y=.23;g.add(y);return g})()),bl=merge((()=>{const g=new T.Group();for(let i=0;i<5;i++){const q=new T.Mesh(new T.ConeGeometry(.035,.34,5),mat(i%2?'#5fa83e':'#82c654'));q.position.set(Math.cos(i*1.3)*.08,.15,Math.sin(i*1.3)*.08);q.rotation.set(Math.sin(i*1.3)*.35,0,-Math.cos(i*1.3)*.35);g.add(q)}return g})());
   put(fl,vcol,120,0,['#ffffff','#ffc2d6','#fff0a0','#d9c8ff']);put(bl,vcol,240,1)}
  // 나비 세 마리와 멀리 떠가는 열기구
  const flies=calm?[]:['#ff9ecb','#fff0a0','#a8d4ff'].map((c,i)=>{const g=grp(0,0,0,p),m=mat(c,{side:2,roughness:.6}),w=[-1,1].map(s=>{const k=grp(0,0,0,g),a=add(new T.CircleGeometry(.17,16),m,s*.15,.07,0,k,false),b=add(new T.CircleGeometry(.12,14),m,s*.11,-.12,0,k,false);return k});add(new T.CapsuleGeometry(.022,.2,4,8),'#4a2a1c',0,0,0,g,false);V.add(t=>{const q=t*(.32+i*.07)+i*2.1;g.position.set(Math.sin(q)*(3.4+i*.6),TOP+2.6+i*.55+Math.sin(q*2.7)*.6,-1.6-i*.5);g.rotation.set(-.5,Math.cos(q)*.9,Math.sin(q*3)*.25);w.forEach((k,j)=>k.rotation.y=(j?-1:1)*(.25+Math.abs(Math.sin(t*9+i))*1.05))});return g});
  {const g=grp(-3.4,14.8,-17,p),q=[];for(let i=0;i<12;i++){const m=add(new T.SphereGeometry(1.25,4,20,i*Math.PI/6,Math.PI/6,0,2.5),K.wet(i%2?'#fff6e6':'#ff6a52',.45,.4),0,0,0,g,false);m.scale.y=1.12}add(cyl2(.42,.3,.3),K.wet('#ff6a52',.4,.4),0,-1.2,0,g,false);add(rbox(.55,.42,.55,.1),K.M.wood('#b9793f',.7),0,-2.1,0,g,false);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])add(cyl2(.015,.015,.75),'#7a4a2a',a*.24,-1.6,b*.24,g,false);V.add(t=>{g.position.x=-3.4+Math.sin(t*.07)*2.2;g.position.y=14.8+Math.sin(t*.6)*.22;g.rotation.z=Math.sin(t*.5)*.035})}
  function cyl2(a,b,h){return new T.CylinderGeometry(a,b,h,20)}
  const trees=[['tree',-3.9,7.35,-4.5,1.7],['cherry',4.6,7.3,-5,1.9],['pine',-6.2,7.6,-7,2],['orange',6.9,7.4,-7,1.8],['bush',-1.7,8,-3.4,1.1],['bush',2.4,7.9,-3.6,1.2]].map(([k,...a])=>plant(p,k,...a));
  const clouds=[[-5,13.4,-13,1],[3,14.6,-15,1.3],[9,12.8,-14,.9]].map(([x,y,z,s])=>{const g=grp(x,y,z,p);g.scale.setScalar(s);for(const[a,b,r]of[[0,0,.9],[.95,-.15,.65],[-.95,-.12,.7],[.35,.45,.6]])add(sph(r,24),mat('#fff',{roughness:1,emissive:'#cfe6f5',emissiveIntensity:.35}),a,b,0,g,false);return g});
  // 세로 화면에서는 도시락 통 위에, 가로 화면에서는 통 옆 풀밭에 선다
  const tofu=actor('tofu',1.75,TOP,.1,1.22,p),own=outfit(dressed('tofu'),false)?.dye('#fffdf6'),L=arm(tofu,-1,.95,own),R=arm(tofu,1,.95,own),pm=mat('#fff',{vertexColors:true,roughness:.6});for(const q of[L,R]){const m=add(pom,pm,0,.85,0,q);m.scale.setScalar(.95)}
  const band=grp(0,1.44,0,tofu.g.children[0]);add(rbox(1.78,.24,1.68,.08),'#e8301f',0,-.86,0,band);for(const s of[-1,1]){const k=add(rbox(.16,.62,.05,.02),'#e8301f',.93,-1.05,-.6+s*.12,band);k.rotation.z=.35+s*.14}add(new T.CircleGeometry(.13,24),glow('#ffd23a'),0,-.86,.85,band,false);
  const pals=[['kimbap',-3.35,.86],['shrimp',3.75,.8],['mandu',-1.55,.74]].map(([id,x,s],i)=>actor(id,x,TOP,-.35,s,p,i*1.3+1)),conf=confetti(p,-1.2),fx=grp(0,0,0,p),fl=flames(fx,26,1.75,TOP+.2,-1,3);
  const TALL=[tofu,...pals].map(a=>[a.x,a.s]);let wide=null,t=0,fire=0,was=0,show=1;
  function place(){const w=G.cam.aspect<TURN?0:G.cam.aspect;if(w===wide)return;wide=w;const half=4.9*w,mid=(half+4.4)/2,k=cl((half-4.4)/5.6,.3,1);[tofu,...pals].forEach((a,i)=>{[a.x,a.s]=w?[[-mid,2*k],[mid-1.6*k,1.25*k],[mid+1.4*k,1.2*k],[mid,1.15*k]][i]:TALL[i];a.root.position.z=a.z=w?[.4,-.6,-.4,.9][i]:i?-.35:.1});fx.position.set(w?-mid-1.75:0,w?-9.1:0,0)}
  // q: {fire 불판 타임, combo, panic 막판 10초, hide 연습 카드가 떠 있음, party 판이 끝남}
  return{step(dt,s){t+=dt;place();fire+=((s.fire?1:0)-fire)*Math.min(1,dt*5);if(s.combo>was)tofu.jump(Math.min(1.2,.7+s.combo*.05));was=s.combo;const q={fire,combo:s.party?9:s.combo,panic:s.panic?1:0},floor=wide?-.55:TOP;show+=((s.hide?0:1)-show)*Math.min(1,dt*8);tofu.root.visible=show>.02;tofu.root.scale.setScalar(tofu.s*Math.max(.01,show));tofu.root.position.y=floor;sun.material.opacity=q.fire;if(!calm)sun.rotation.z=t*.25;if(!calm)clouds.forEach((c,i)=>{c.position.x+=dt*(.25+i*.08)*(1+q.fire*8);if(c.position.x>13)c.position.x=-13});if(!calm)trees.forEach((m,i)=>m.rotation.z=Math.sin(t*(1.2+q.fire*5)+i)*(.025+q.fire*.05));
   band.scale.setScalar(ease(cl(q.fire*1.4,0,1))||.001);tofu.act(dt,t,q);const e=q.combo>1||tofu.joy>0;let l,r;if(q.fire>.4){l=.5+Math.sin(t*14)*.55;r=-.5+Math.sin(t*14)*.55}else if(q.panic){l=1.1+Math.sin(t*22)*.35;r=-1.1-Math.sin(t*22+1)*.35}else if(e){l=.45+Math.sin(t*9)*.4;r=-.45-Math.sin(t*9)*.4}else{l=2.35+Math.sin(t*2)*.1;r=-2.35-Math.sin(t*2)*.1}if(calm){l=e||q.fire>.4?.6:2.3;r=-l}const f=Math.min(1,dt*14);L.rotation.z+=(l-L.rotation.z)*f;R.rotation.z+=(r-R.rotation.z)*f;
   // 친구들은 콤보가 이어지면 통 뒤에서 하나씩 올라온다
   pals.forEach((a,i)=>{const on=!s.hide&&(q.fire>.3||q.combo>=3+i*3);a.up+=((on?1:0)-a.up)*Math.min(1,dt*7);a.act(dt,t,q);if(wide){a.root.position.y=floor;a.root.scale.setScalar(a.s*Math.max(.01,a.up))}else{a.root.position.y=TOP-2.1*(1-a.up);a.root.scale.setScalar(a.s)}a.root.visible=a.up>.02});conf(dt,calm?0:Math.max(q.fire,s.party?1:0));fl(dt,q.fire*.8,1.3)}}}
