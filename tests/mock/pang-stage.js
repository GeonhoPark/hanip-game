// 한입 팡 뒤 배경과 캐릭터 연기의 시안. 실제 게임(games/pang)에 얹어서 보여준다. 정해지면 게임 안으로 옮긴다
import * as T from '../../vendor/three.module.min.js';
import {character} from '../../js/chars.js';
import {merge,some} from '../../js/farm/models.js';
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=u=>u*u*(3-2*u),TOP=8.52;
export function createStage(G){
 const{S,mat,glow,rbox,cyl,sph}=G;
 // 지금 게임의 민무늬 벽과 바닥은 가린다
 for(const o of S.children){const p=o.geometry?.parameters;if(p&&(p.width==120||p.width==90||o.geometry.type=='CircleGeometry'))o.visible=false}
 const add=(g,m,x=0,y=0,z=0,p=S,cast=true)=>{const o=G.add(g,m,x,y,z,p,cast);if(!cast)o.receiveShadow=false;return o},grp=(x=0,y=0,z=0,p=S)=>G.group(x,y,z,p);
 const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
 const sky=(p,cols,z,o)=>add(new T.PlaneGeometry(90,60),glow('#fff',{map:paint(4,256,g=>{const q=g.createLinearGradient(0,0,0,256);cols.forEach((c,i)=>q.addColorStop(i/(cols.length-1),c));g.fillStyle=q;g.fillRect(0,0,4,256)}),transparent:!!o,depthWrite:!o}),0,8,z,p,false);
 const rays=(p,a,b,z,n=16)=>{const m=add(new T.CircleGeometry(34,64),glow('#fff',{map:paint(1024,1024,g=>{g.fillStyle=a;g.fillRect(0,0,1024,1024);g.fillStyle=b;for(let i=0;i<n;i++){g.beginPath();g.moveTo(512,512);g.arc(512,512,800,i*2*Math.PI/n,(i+.5)*2*Math.PI/n);g.fill()}const q=g.createRadialGradient(512,512,0,512,512,300);q.addColorStop(0,'#fffbe0');q.addColorStop(1,'#fffbe000');g.fillStyle=q;g.fillRect(0,0,1024,1024)}),transparent:true,depthWrite:false,opacity:0}),0,TOP+1.6,z,p,false);return m};
 const plant=(p,k,x,y,z,s)=>{const m=new T.Mesh(some([k])[k],vcol);m.position.set(x,y,z);m.scale.setScalar(s);m.castShadow=true;m.receiveShadow=true;p.add(m);return m},vcol=mat('#fff',{vertexColors:true,roughness:.8});
 // ---- 배우: 평소, 맞을 때 폴짝, 콤보, 불판, 막판. 표정은 세 가지에 땀과 반짝임을 더한다
 const sweatG=new T.SphereGeometry(.09,10,8),sweatM=mat('#7fd3ff',{roughness:.1});sweatG.translate(0,.05,0);
 function actor(id,x,y,z,s,p,ph=0){const[g,look]=character(id,true),b=new T.Box3().setFromObject(g),body=grp(0,0,0),root=grp(x,y,z,p);g.position.y-=b.min.y;body.add(g);root.add(body);root.scale.setScalar(s);g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
  const drops=[0,1,2].map(()=>{const m=new T.Mesh(sweatG,sweatM);m.visible=false;root.add(m);return m});
  const a={id,root,body,g,x,y,z,s,ph,hop:0,spin:0,turn:0,joy:0,next:2+ph,up:0,sq:0,mood:'',shut:null,H:b.max.y-b.min.y,
   jump(k=1){if(a.hop<=0){a.hop=1;a.big=k;a.joy=.9}},
   // sig: {fire 0~1, combo, panic 0~1}
   act(dt,t,q){a.joy-=dt;const wild=q.fire>.4,busy=q.combo>4||wild,mood=q.panic&&!wild&&a.joy<0?'sad':wild||busy||a.joy>0?'happy':'idle',shut=(t+a.ph*1.7)%3.4<.11;
    if(mood!=a.mood||shut!=a.shut){look(a.mood=mood,a.shut=shut)}
    if(busy&&a.hop<=0&&(a.next-=dt)<0){a.next=wild?.02:.28;a.jump(wild?1.25:.8);if(wild&&Math.random()<.3||Math.random()<.12)a.spin=1}
    let up=0,pre=0;if(a.hop>0){a.hop-=dt/(wild?.42:.52);const u=1-cl(a.hop);if(u<.16)pre=Math.sin(u/.16*3.14);else up=Math.sin((u-.16)/.84*3.14)*a.big;if(a.hop<=0)a.sq=1}
    a.sq=Math.max(0,a.sq-dt*5);a.spin=Math.max(0,a.spin-dt/.42);const land=Math.sin(a.sq*6.28)*a.sq*.12,breath=Math.sin(t*2.4+a.ph)*.018,k=1-pre*.18-land+up*.05+breath;
    body.scale.set(1/Math.sqrt(k),k,1/Math.sqrt(k));body.position.y=up*.75;
    const jit=q.panic&&!wild?Math.sin(t*38)*.035:0;root.position.x=a.x+jit+(q.panic&&!wild?Math.sin(t*3.1+a.ph)*.22:0);body.rotation.z=Math.sin(t*(wild?9:busy?5:1.7)+a.ph)*(wild?.13:busy?.09:.045);body.rotation.y=ease(1-a.spin)*6.283*(a.spin>0?1:0)+Math.sin(t*.9+a.ph)*.16;a.lift=up;
    drops.forEach((m,i)=>{const u=(t*1.5+i/3)%1;m.visible=!!q.panic&&!wild;m.position.set((i%2?1:-1)*(.7+u*.6),a.H*.8+u*.7-u*u*1.3,.5);m.scale.setScalar((1-u)*1.6)})}};return a}
 // 두부 팔. 어깨에서 돌고 끝에 무엇이든 쥔다
 const arm=(a,s,y,c='#fffdf6')=>{const p=grp(s*.86,y,.18,a.body);add(new T.CapsuleGeometry(.13,.5,6,14),mat(c,{roughness:.45}),0,.3,0,p);return p};
 const pom=(()=>{const g=new T.Group(),cs=['#ff4b3a','#ffd23a'].map(c=>mat(c));for(let i=0;i<90;i++){const v=1-(i+.5)/90*2,b=i*2.4,q=Math.sqrt(1-v*v),m=new T.Mesh(new T.BoxGeometry(.05,.42,.09),cs[i%2]);m.position.set(Math.cos(b)*q*.24,v*.24,Math.sin(b)*q*.24);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),m.position.clone().normalize());g.add(m)}return merge(g)})();
 // 불꽃과 꽃가루
 const dot=paint(64,64,g=>{const q=g.createRadialGradient(32,36,2,32,34,30);q.addColorStop(0,'#fff');q.addColorStop(.45,'#ffffffd0');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64)});
 function flames(p,n,x,y,z,w){const l=[...Array(n)].map((_,i)=>{const m=new T.Sprite(new T.SpriteMaterial({map:dot,transparent:true,depthWrite:false,toneMapped:false}));p.add(m);return{m,u:i/n,x:0,r:.7+Math.random()*.6}}),c=new T.Color(),A=new T.Color('#fff2a0'),B=new T.Color('#ff9a1e'),C=new T.Color('#e8301a');
  return(dt,k,h=1)=>{for(const f of l){f.u+=dt*1.5*f.r;if(f.u>1){f.u%=1;f.x=(Math.random()-.5)*w}const u=f.u;f.m.visible=k>.03;f.m.position.set(x+f.x*(1-u*.6)+Math.sin(u*9+f.r*20)*.08,y+u*2.2*h*k,z);const s=(1-u)*1.15*(.35+k*.75);f.m.scale.set(s*.8,s*1.25,1);f.m.material.color.copy(u<.4?c.copy(A).lerp(B,u/.4):c.copy(B).lerp(C,(u-.4)/.6));f.m.material.opacity=(1-u*u)*.95}}}
 function confetti(p,z){const N=70,m=new T.InstancedMesh(new T.PlaneGeometry(.17,.25),glow('#fff',{side:2}),N),O=new T.Object3D(),l=[...Array(N)].map((_,i)=>{m.setColorAt(i,new T.Color(['#ff5a45','#ffd23a','#3f8cff','#5ac94a','#ff7fc0','#fff'][i%6]));return{x:(Math.random()-.5)*11,y:Math.random()*8,v:1.4+Math.random()*1.6,r:Math.random()*6}});m.frustumCulled=false;p.add(m);
  return(dt,k)=>{m.visible=k>.05;if(!m.visible)return;l.forEach((c,i)=>{c.y-=c.v*dt;c.r+=dt*5;if(c.y<-.4)c.y=7.5;O.position.set(c.x+Math.sin(c.r*.4)*.3,TOP+c.y,z);O.rotation.set(c.r,c.r*.7,0);O.scale.setScalar(k);O.updateMatrix();m.setMatrixAt(i,O.matrix)});m.instanceMatrix.needsUpdate=true}}
 // ---- 1안: 풀밭의 응원단장 두부
 function cheer(){const p=grp();sky(p,['#4fb4ee','#8fd3f7','#d8f1fb','#fdf6da','#a5d86a','#a5d86a'],-24);const sun=rays(p,'#ffb52e','#ff8a2a',-22.5);
  for(const[x,y,z,r,c]of[[-9,2.2,-18,8,'#9bd66a'],[8.5,1.4,-17,8.6,'#8bcb5c'],[0,-1.4,-14,9.6,'#7cc04e'],[-8,.8,-10,7,'#6fb544'],[9,.6,-10,7,'#79bf4b']]){const m=add(sph(r,48),mat(c,{roughness:1}),x,y,z,p,false);m.receiveShadow=true}
  const trees=[['tree',-3.9,7.35,-4.5,1.7],['cherry',4.6,7.3,-5,1.9],['pine',-6.2,7.6,-7,2],['orange',6.9,7.4,-7,1.8],['bush',-1.7,8,-3.4,1.1],['bush',2.4,7.9,-3.6,1.2]].map(([k,...a])=>plant(p,k,...a));
  const clouds=[[-5,13.4,-13,1],[3,14.6,-15,1.3],[9,12.8,-14,.9]].map(([x,y,z,s])=>{const g=grp(x,y,z,p);g.scale.setScalar(s);for(const[a,b,r]of[[0,0,.9],[.95,-.15,.65],[-.95,-.12,.7],[.35,.45,.6]])add(sph(r,24),mat('#fff',{roughness:1,emissive:'#cfe6f5',emissiveIntensity:.35}),a,b,0,g,false);return g});
  const tofu=actor('tofu',1.75,TOP,.1,1.22,p),L=arm(tofu,-1,.95),R=arm(tofu,1,.95),pm=mat('#fff',{vertexColors:true,roughness:.6});for(const q of[L,R]){const m=add(pom,pm,0,.85,0,q);m.scale.setScalar(.95)}
  const band=grp(0,1.44,0,tofu.g.children[0]);add(rbox(1.78,.24,1.68,.08),'#e8301f',0,-.86,0,band);for(const s of[-1,1]){const k=add(rbox(.16,.62,.05,.02),'#e8301f',.93,-1.05,-.6+s*.12,band);k.rotation.z=.35+s*.14}add(new T.CircleGeometry(.13,24),glow('#ffd23a'),0,-.86,.85,band,false);
  const pals=[['kimbap',-3.35,.86],['shrimp',3.75,.8],['mandu',-1.55,.74]].map(([id,x,s],i)=>actor(id,x,TOP,-.35,s,p,i*1.3+1)),conf=confetti(p,-1.2),fl=flames(p,26,1.75,TOP+.2,-1,3);
  return{p,lead:tofu,all:[tofu,...pals],step(dt,t,q){sun.material.opacity=q.fire;sun.rotation.z=t*.25;clouds.forEach((c,i)=>{c.position.x+=dt*(.25+i*.08)*(1+q.fire*8);if(c.position.x>13)c.position.x=-13});trees.forEach((m,i)=>m.rotation.z=Math.sin(t*(1.2+q.fire*5)+i)*(.025+q.fire*.05));
   band.scale.setScalar(ease(cl(q.fire*1.4))||.001);tofu.act(dt,t,q);const e=q.combo>1||tofu.joy>0;let l,r;if(q.fire>.4){l=.5+Math.sin(t*14)*.55;r=-.5+Math.sin(t*14)*.55}else if(q.panic){l=1.1+Math.sin(t*22)*.35;r=-1.1-Math.sin(t*22+1)*.35}else if(e){l=.45+Math.sin(t*9)*.4;r=-.45-Math.sin(t*9)*.4}else{l=2.35+Math.sin(t*2)*.1;r=-2.35-Math.sin(t*2)*.1}const f=Math.min(1,dt*14);L.rotation.z+=(l-L.rotation.z)*f;R.rotation.z+=(r-R.rotation.z)*f;
   // 친구들은 콤보가 이어지면 통 뒤에서 하나씩 올라온다
   pals.forEach((a,i)=>{const on=q.fire>.3||q.combo>=3+i*3;a.up+=((on?1:0)-a.up)*Math.min(1,dt*7);a.act(dt,t,q);a.root.position.y=TOP-2.1*(1-a.up);a.root.visible=a.up>.02});conf(dt,q.fire);fl(dt,q.fire*.8,1.3)}}}
 // ---- 2안: 주방의 불 쇼 두부 셰프
 function kitchen(){const p=grp();const wall=add(new T.PlaneGeometry(40,30),mat('#fff',{map:(()=>{const t=paint(256,256,g=>{g.fillStyle='#d9b78e';g.fillRect(0,0,256,256);for(let y=0;y<4;y++)for(let x=-1;x<2;x++){g.fillStyle=['#fff3dc','#ffeccb','#fdf0d6'][(x+y+3)%3];g.fillRect(x*128+(y%2)*64+4,y*64+4,120,56);g.fillStyle='#ffffff90';g.fillRect(x*128+(y%2)*64+10,y*64+9,60,5)}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(13,10);return t})(),roughness:.35}),0,10,-5,p,false);wall.receiveShadow=true;
  const wood=mat('#9a5527',{roughness:.6}),steel=mat('#aeb9c4',{roughness:.25,metalness:.5}),iron=mat('#2f333c',{roughness:.35,metalness:.4});
  add(rbox(13,.24,1.3,.08),wood,0,11.6,-4.3,p);for(const[x,c,h]of[[-4.3,'#e4472f',.9],[-3.5,'#ffc02e',.7],[2.9,'#4fae3c',.8],[3.7,'#fff3da',1],[4.5,'#e4472f',.7]]){add(cyl(.3,.3,h),mat(c,{roughness:.3}),x,11.72+h/2,-4.2,p);add(cyl(.32,.32,.14),wood,x,11.8+h,-4.2,p)}
  add(rbox(13,.1,.1,.04),steel,0,11.1,-3.7,p);const hung=[-3.9,-2.7,3.4,4.5].map((x,i)=>{const g=grp(x,11.05,-3.7,p);add(rbox(.1,.8,.07,.03),i%2?wood:steel,0,-.4,0,g);if(i%2)add(rbox(.5,.55,.06,.05),steel,0,-1,0,g);else{const m=add(cyl(.42,.36,.16),iron,0,-1.1,0,g);m.rotation.x=Math.PI/2}return g});
  const lamps=[-2.2,2.2].map(x=>{const g=grp(x,14.6,-2.8,p);add(cyl(.03,.03,2.2),'#5a2a18',0,1,0,g,false);const m=add(sph(.55),mat('#ff4a36',{emissive:'#ff3a1a',emissiveIntensity:.5,roughness:.5}),0,-.4,0,g,false);m.scale.y=.85;for(const s of[-1,1])add(cyl(.26,.26,.1),'#ffcf4a',0,-.4+s*.45,0,g,false);return g});
  const dark=add(new T.PlaneGeometry(40,30),glow('#5a0f08',{transparent:true,opacity:0,depthWrite:false}),0,10,-2.6,p,false),halo=add(new T.PlaneGeometry(12,12),glow('#ff9a2a',{map:dot,transparent:true,opacity:0,depthWrite:false}),-.6,TOP+2,-2.4,p,false);
  // 화로와 웍
  add(rbox(3,.3,1.3,.1),iron,-1.35,TOP+.15,-.1,p);add(cyl(.75,.85,.2),steel,-1.35,TOP+.38,-.1,p);const wok=grp(-1.35,TOP+.95,-.05,p);add(new T.LatheGeometry([[0,-.35],[.45,-.3],[.9,-.05],[1.15,.28],[1.2,.3],[.93,0],[.45,-.22],[0,-.27]].map(a=>new T.Vector2(...a)),48),mat('#3a3f4a',{roughness:.3,metalness:.4,side:2}),0,0,0,wok);const han=add(cyl(.08,.1,.9),wood,1.5,.35,0,wok);han.rotation.z=-1.35;
  const fry=[['#ff8a5c',.2],['#4fae3c',.17],['#ffd84a',.19],['#ff6fae',.16],['#fffdf6',.2],['#4fae3c',.15],['#ff8a2b',.18]].map(([c,r],i)=>add(rbox(r*1.8,r*1.5,r*1.6,r*.5),mat(c,{roughness:.4}),0,0,0,wok));let toss=0;
  const tofu=actor('chef',1.55,TOP,.05,1.12,p),bk=flames(p,54,-1.35,TOP+.45,-.75,3),fr=flames(p,22,-1.35,TOP+.42,.55,2.3),L=arm(tofu,-1,.85);
  const pals=[actor('egg',3.75,TOP,-.5,.72,p,1),actor('fridge',-3.7,TOP,-.5,.75,p,2)];
  return{p,lead:tofu,all:[tofu],step(dt,t,q){const f=Math.max(q.fire,Math.min(.5,q.combo*.05));dark.material.opacity=q.fire*.72;halo.material.opacity=q.fire*(.42+Math.sin(t*17)*.08);bk(dt,.25+f*1.6,.9+q.fire*.35);fr(dt,.2+f*.8,.45);tofu.act(dt,t,q);
   if(tofu.joy>.86&&toss<=0||q.fire>.4&&toss<=0)toss=1;toss-=dt/.62;const u=cl(1-toss),fly=toss>0?Math.sin(u*3.14):0;wok.rotation.z=toss>0?Math.sin(u*6.28)*.32:Math.sin(t*3)*.03;wok.position.x=-1.35+(toss>0?Math.sin(u*6.28)*.18:0);wok.position.y=TOP+.95+(q.panic?Math.sin(t*40)*.03:0);
   fry.forEach((m,i)=>{const a=i*.9;m.position.set(Math.cos(a)*(.28+i%3*.14)*(1-fly*.35),-.05+fly*(1.5+i%3*.45),Math.sin(a)*(.28+i%3*.12));m.rotation.set(fly*5+i,i,fly*4)});
   L.rotation.z=1.25+Math.sin(t*4)*.05+(toss>0?Math.sin(u*6.28)*.4:0);hung.forEach((g,i)=>g.rotation.z=Math.sin(t*(1.6+f*6)+i)*(.03+f*.14));lamps.forEach((g,i)=>g.rotation.z=Math.sin(t*1.3+i)*(.04+q.fire*.1));
   pals.forEach((a,i)=>{const on=q.combo>=4+i*4||q.fire>.3;a.up+=((on?1:0)-a.up)*Math.min(1,dt*7);a.act(dt,t,q);a.root.position.y=TOP-2*(1-a.up);a.root.visible=a.up>.02})}}}
 // ---- 3안: 야시장 무대의 댄스팀
 function night(){const p=grp();sky(p,['#120b3a','#2a1766','#5a2a8f','#c2548f','#ff9a6a','#3a1d5c'],-24);const sun=rays(p,'#5a1fb0','#ff3f8f',-20,14);
  const stars=[...Array(46)].map((_,i)=>{const m=add(new T.CircleGeometry(.05+i%3*.03,8),glow('#fff6c8',{transparent:true}),((i*7.31)%22)-11,11+(i*3.77)%8,-19,p,false);return m});
  // 가게 지붕들
  for(const[x,c,h]of[[-5.6,'#e4472f',1.1],[-2.9,'#2f9bd0',.6],[2.8,'#36a852',.7],[5.6,'#ffb52e',1.2]]){const g=grp(x,TOP+h-.3,-5,p);add(rbox(2.5,2,1.4,.1),'#6a3a63',0,-1.1,0,g);for(let i=0;i<6;i++){const m=add(rbox(.43,.1,1.6,.03),i%2?'#fff3da':c,(i-2.5)*.42,.1,.35,g);m.rotation.x=.4;add(cyl(.215,.215,.1,18),i%2?'#fff3da':c,(i-2.5)*.42,-.25,1.08,g).rotation.x=Math.PI/2}add(rbox(1.7,.7,.1,.08),glow('#ffdf8a'),0,-.75,.72,g,false)}
  const lanterns=[...Array(9)].map((_,i)=>{const u=i/8,x=(u-.5)*10.4,y=TOP+4.5-Math.sin(u*3.14)*1.15,g=grp(x,y,-2.4,p),c=['#ff5a45','#ffd23a','#ff7fc0'][i%3],m=add(sph(.27),mat(c,{emissive:c,emissiveIntensity:.7}),0,-.3,0,g,false);m.scale.y=.86;add(cyl(.1,.1,.06),'#5b2a10',0,-.05,0,g,false);return{g,m}});
  add(new T.TubeGeometry(new T.CatmullRomCurve3(lanterns.map(l=>l.g.position.clone())),60,.025,6),glow('#2a1440'),0,0,0,p,false);
  const beams=['#ff5fa8','#5fd8ff','#ffe45a','#8dff7a'].map((c,i)=>{const g=grp((i-1.5)*3,TOP+7,-3.4,p),q=new T.ConeGeometry(1.5,9,32,1,true);q.translate(0,-4.5,0);const m=add(q,glow(c,{transparent:true,opacity:0,depthWrite:false,side:2,blending:T.AdditiveBlending}),0,0,0,g,false);return{g,m}});
  const ball=grp(0,TOP+8,-1.6,p),bm=add(new T.IcosahedronGeometry(.62,3),new T.MeshStandardMaterial({color:'#e8f0ff',flatShading:true,metalness:.35,roughness:.12,emissive:'#8a6cff',emissiveIntensity:.25}),0,0,0,ball,false);add(cyl(.03,.03,5),'#ddd',0,3,0,ball,false);
  const floor=add(rbox(8,.12,1.5,.05),mat('#ffd23a',{emissive:'#ff7a2a',emissiveIntensity:.35}),0,TOP+.04,-.1,p),team=[['shrimp',-3.35,.76],['kimbap',-1.85,.8],['tofu',0,1.02],['mandu',1.85,.82],['fridge',3.35,.78]].map(([id,x,s],i)=>actor(id,x,TOP+.1,id=='tofu'?.15:-.3,s,p,i*.55)),L=arm(team[2],-1,.95),R=arm(team[2],1,.95),conf=confetti(p,.9);
  // 두부의 별 안경
  const gl=grp(0,.12,1.02,team[2].g.children[0]),st=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.17:.34;st[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const sg=new T.ExtrudeGeometry(st,{depth:.05,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2});for(const s of[-1,1])add(sg,mat('#ff3f8f',{roughness:.15}),s*.36,0,0,gl);add(rbox(.2,.07,.06,.02),'#ff3f8f',0,.02,.03,gl);
  let wave=0;return{p,lead:team[2],all:team,step(dt,t,q){sun.material.opacity=q.fire*.85;sun.rotation.z=-t*.4;stars.forEach((m,i)=>m.material.opacity=.45+.55*Math.sin(t*2+i*1.7)**2);lanterns.forEach(({g,m},i)=>{g.rotation.z=Math.sin(t*1.5+i*.6)*.12;m.material.emissiveIntensity=.55+(q.fire+Math.min(1,q.combo*.08))*.7*(.5+.5*Math.sin(t*10+i*2))});
   beams.forEach(({g,m},i)=>{m.material.opacity=(q.fire*.34+Math.min(.12,q.combo*.012));g.rotation.z=Math.sin(t*1.8+i*1.4)*.5});ball.position.y+=((q.fire>.3?TOP+4.25:TOP+8)-ball.position.y)*Math.min(1,dt*4);bm.rotation.y=t*2.2;floor.material.emissive.setHSL((t*.35)%1,.9,.5);floor.material.emissiveIntensity=.2+q.fire*.75;
   gl.scale.setScalar(ease(cl(q.fire*1.4))||.001);if(team[2].joy>.86)wave=.001;if(wave){wave+=dt;team.forEach((a,i)=>{if(wave>Math.abs(i-2)*.09&&wave-dt<=Math.abs(i-2)*.09)a.jump(.7)});if(wave>.4)wave=0}
   for(const a of team)a.act(dt,t,q);const l=q.fire>.4?.7+Math.sin(t*12)*.7:q.panic?1.2+Math.sin(t*20)*.3:2.2+Math.sin(t*3)*.25,r=q.fire>.4?-.7+Math.sin(t*12)*.7:q.panic?-1.2+Math.sin(t*20)*.3:-2.2+Math.sin(t*3)*.25,f=Math.min(1,dt*14);if(q.combo>1&&q.fire<.4){L.rotation.z+=(.4+Math.sin(t*8)*.4-L.rotation.z)*f;R.rotation.z+=(-.4+Math.sin(t*8)*.4-R.rotation.z)*f}else{L.rotation.z+=(l-L.rotation.z)*f;R.rotation.z+=(r-R.rotation.z)*f}conf(dt,q.fire)}}}
 const MADE=[cheer,kitchen,night],made=[];let cur=null,t=0,fire=0,was=0;
 return{set(i){for(const m of made)if(m)m.p.visible=false;cur=made[i]??=MADE[i]();cur.p.visible=true},
  get cur(){return cur},
  // q: {fire 불판 중, combo, panic 막판}
  step(dt,q){t+=dt;fire+=((q.fire?1:0)-fire)*Math.min(1,dt*5);if(q.combo>was&&cur)cur.lead.jump(Math.min(1.2,.7+q.combo*.05));was=q.combo;cur?.step(dt,t,{fire,combo:q.combo,panic:q.panic?1:0})}}}
