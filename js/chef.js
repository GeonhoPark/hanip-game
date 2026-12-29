// 온몸이 보이는 셰프. 냉장고 습격과 셰프는 바로 너!가 함께 쓴다 (두부 살려의 셰프는 그 게임 안에 따로 있다)
// createChef(G,K) → {g, head, body, mood(화남 0~1, 기쁨), hands(왼손, 오른손: g 기준 위치), look(x,y), eyes(색)}
import * as T from '../vendor/three.module.min.js';
import {painter} from './look.js';
import {toque} from './chars.js';
import {touch,blush} from './touch.js';
// 조리복의 섬세한 부분. 두부 살려의 셰프도 함께 쓴다. at(y)는 그 높이의 몸통 반지름, m은 재질 {white, blue, dark}
export function finery(G,K,b,at,FZ,m){const{add,sph,cyl,rbox}=G,{wet,lathe}=K,tube=(q,r,n=30)=>new T.TubeGeometry(new T.CatmullRomCurve3(q.map(p=>new T.Vector3(...p))),n,r,8),on=(a,y,k=0)=>{const r=at(y)+k;return[Math.sin(a)*r,y,Math.cos(a)*r*FZ]},put=(g,mt,x,y,z)=>add(g,mt,x,y,z,b,false);
 // 앞섶과 옆선의 파란 선, 세운 깃
 for(const s of[-1,1])put(tube([1.55,1.9,2.3,2.7,3.1,3.45,3.8].map(y=>on(s*.36,y,.05)),.032),m.blue,0,0,0);
 const c=add(lathe([[.86,3.72],[.93,3.82],[.9,4.2],[.84,4.22],[.8,4.1]],40),m.white,0,0,0,b);c.scale.z=.94;const cp=put(new T.TorusGeometry(.885,.03,8,44),m.blue,0,4.21,0);cp.rotation.x=Math.PI/2;cp.scale.y=.94;
 // 가슴 주머니와 꽂아 둔 온도계, 숟가락
 const pk=put(new T.CylinderGeometry(1,1,.62,14,1,true,-.27,.54),m.pocket,0,2.62,0);{const p=pk.geometry.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i))+.78,y=p.getY(i),q=on(a,2.62+y,.05);p.setXYZ(i,q[0],y,q[2])}pk.geometry.computeVertexNormals()}put(tube([-.27,-.13,0,.13,.27].map(a=>on(a+.78,2.93,.06)),.03,14),m.blue,0,0,0);
 {const q=on(.72,2.98,.02),p=on(.86,2.98,.02),st=K.steel(.2);put(cyl(.032,.032,.62,10),st,...q);const h=put(sph(.1,16),st,q[0],q[1]+.36,q[2]);h.scale.set(.8,1.25,.35);put(cyl(.035,.035,.46,10),wet('#e8432c',.25),...p);put(sph(.05,10),wet('#ffd23e',.2),p[0],p[1]+.25,p[2])}
 // 별 배지
 {const s=new T.Shape();for(let i=0;i<10;i++){const r=i%2?.07:.155,a=i*Math.PI/5+Math.PI/2;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const q=on(-.8,2.78,.05),o=put(new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:3}),wet('#ffc02e',.15),...q);o.rotation.y=-.86}
 // 앞치마의 박음질과 큰 주머니
 const dash=new T.CapsuleGeometry(.018,.055,3,6).rotateZ(Math.PI/2),line=[];for(let i=0;i<22;i++)line.push([(i/21-.5)*2.1,1.22]);for(let i=0;i<11;i++)line.push([(i/10-.5)*.98,.62]);for(const[a,y]of line){const q=on(a,y,.115),o=put(dash,m.stitch,...q);o.rotation.y=a}
 const pocket=put(new T.CylinderGeometry(1,1,1.5,18,1,true,-.52,1.04),m.dark,0,-.1,0);{const p=pocket.geometry.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),y=p.getY(i),q=on(a,Math.max(-1.6,-.1+y),.13);p.setXYZ(i,q[0],y,q[2])}pocket.geometry.computeVertexNormals()}
 // 허리에 찬 행주
 for(const[k,y,w]of[[m.white,.62,.5],[m.red,.3,.505],[m.red,.12,.505]]){const q=on(-.86,.7,.13),o=add(rbox(w,y>.5?1.35:.07,.08,.03),k,q[0],y,q[2],b,false);o.rotation.set(0,-.86,0)}}
// 옷에 잡힌 주름. 허리와 겨드랑이 쪽이 깊다
export function crease(g,k=1){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z);if(r<.2)continue;const a=Math.atan2(x,z),w=Math.exp(-Math.pow((y-1.75)/.75,2))*.055+Math.exp(-Math.pow((y-3.1)/.5,2))*.03,side=.35+.65*Math.abs(Math.sin(a)),f=(Math.sin(a*7+y*3.4+Math.sin(a*3)*1.3)+Math.sin(a*12-y*5)*.45)*w*side*k;p.setX(i,x*(1+f/r));p.setZ(i,z*(1+f/r))}g.computeVertexNormals();return g}
// 얼굴의 섬세한 부분: 홍조, 콧구멍, 아랫입술, 구레나룻, 귓속
export function visage(G,h,skin,hair){const{add,sph,glow}=G;for(const s of[-1,1]){const c=add(sph(.3,20),blush(glow('#f0634a')),s*.72,-.2,.72,h,false);c.scale.set(1,.7,.5);c.rotation.y=s*.7;add(sph(.055,10),'#a4532f',s*.1,-.24,1.36,h,false).scale.set(1,.7,.6);add(sph(.14,14),'#dd9670',s*1.27,0,.07,h,false).scale.set(.45,1.1,.8);const w=add(new T.CapsuleGeometry(.09,.4,5,10),hair,s*1.03,.32,.34,h,false);w.rotation.z=s*.12;w.scale.z=1.5}
 const l=add(new T.CapsuleGeometry(.075,.24,6,12).rotateZ(Math.PI/2),'#d8765a',0,-.86,.93,h,false);l.scale.set(1,.8,.7)}
export function createChef(G,K,{legs=true}={}){
 const {add,group,mat,glow,sph,cyl,rbox}=G,{food,wet,lathe,bake}=K,g=group(),b=group(0,0,0,g);
 const weave=K.L?painter('chef-cloth')(192,192,(u,v)=>.5+Math.sin(u*201)*.25+Math.sin(v*201)*.25,6,6,false):null,cloth=(c,k=.28)=>food(c,{roughness:.92,...(weave?{bumpMap:weave,bumpScale:k}:{})}),tc=(m,k,o)=>K.L?touch(m,k,o):m,white=tc(cloth('#fff8ec'),'cloth'),blue=tc(cloth('#2450d6'),'cloth'),dark=tc(cloth('#1b3fae'),'cloth'),skin=tc(wet('#f3b98c',.5,.2),'skin'),face=tc(wet('#f3b98c',.5,.2),'skin',{s:1.01}),hair=tc(mat('#4a2214',{roughness:.5}),'hair');
 const V=q=>new T.SplineCurve(q.map(p=>new T.Vector2(...p))).getPoints(36).map(p=>[Math.max(0,p.x),p.y]),FZ=.86;
 const BODY=[...(legs?[[1.35,-1.9]]:[[1.5,-6.4]]),[1.72,-.9],[1.8,.6],[1.78,1.4],[1.66,2.5],[1.46,3.3],[1.12,3.85],[.7,4.15],[0,4.25]];
 add(crease(lathe(V(BODY),96)),white,0,0,0,b).scale.z=FZ;
 const at=y=>{for(let i=1;i<BODY.length;i++){const[p,q]=[BODY[i-1],BODY[i]];if(y<=q[1])return p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1])}return 0};
 [-.42,.42].forEach(x=>[1.95,2.6,3.2].forEach(y=>add(sph(.105,14),wet('#1f4fd8'),x,y,Math.sqrt(at(y)**2-x*x)*FZ+.03,b).scale.z=.6));
 const two=(c,o)=>{const m=tc(cloth(c),'cloth',o);m.side=2;return m},ap=two('#2450d6',{s:1.02});add(lathe([legs?[1.6,-2.3]:[1.68,-6],[1.78,-.9],[1.88,.6],[1.87,1.25],[1.86,1.4]],28,-1.15,2.3),ap,0,0,0,b).scale.z=FZ+.02;
 const belt=add(new T.TorusGeometry(1.84,.09,10,44),dark,0,1.42,0,b);belt.rotation.x=Math.PI/2;belt.scale.y=FZ+.02;
 // 등 뒤의 앞치마 끈 리본
 [-1,1].forEach(s=>{const k=add(new T.TorusGeometry(.26,.08,8,20),blue,s*.3,1.42,-1.68,b);k.scale.y=.65;k.rotation.z=s*.35;const t=add(rbox(.16,.8,.05,.02),blue,s*.16,1,-1.68,b);t.rotation.z=s*.25});add(sph(.13,12),blue,0,1.42,-1.74,b);
 const scarf=add(new T.TorusGeometry(.78,.25,12,32),blue,0,4.12,.02,b);scarf.rotation.x=Math.PI/2-.12;add(sph(.2),blue,0,3.95,.98,b);[-1,1].forEach(s=>{const t=add(new T.ConeGeometry(.2,.62,14),blue,s*.17,3.62,1.12,b);t.scale.z=.45;t.rotation.set(-.15,0,s*.32)});
 // 겹쳐 여민 앞섶과 앞치마 매듭
 {const w=two('#fff8ec',{s:1.02});add(crease(lathe(V(BODY.map(p=>[p[0]+.035,p[1]]).slice(1,7)),16,-.36,.72),.6),w,0,0,0,b).scale.z=FZ}[-1,1].forEach(s=>{const k=add(new T.TorusGeometry(.17,.06,8,18),dark,s*.2,1.42,1.62,b,false);k.scale.y=.7;k.rotation.z=s*.35});add(sph(.11,12),dark,0,1.42,1.68,b,false);
 if(legs)[-1,1].forEach(s=>{add(cyl(.62,.5,2,20),food('#39465f',{roughness:.9}),s*.75,-2.6,0,b);add(rbox(1,.6,1.6,.26),wet('#2b2320',.35),s*.78,-3.75,.25,b)});
 finery(G,K,b,at,FZ,{white,blue,dark:two('#1f49c4',{s:1.03}),pocket:two('#fff8ec',{s:1.03}),stitch:mat('#cfe0ff'),red:tc(cloth('#e2523c'),'cloth')});
 bake(b);
 const head=group(0,5.4,.1,g),hs=group(0,0,0,head);
 add(sph(1.15,36),face,0,0,0,hs).scale.set(1,.98,.98);add(sph(.72,24),face,0,-.52,.3,hs).scale.set(1.12,.8,1);add(sph(.27),wet('#e8946b',.45,.3),0,-.1,1.2,hs).scale.set(1.1,.95,1);
 const eyeM=glow('#2b1512'),pupils=[],brows=[],whites=[],lids=[];
 [-1,1].forEach(s=>{const e=add(sph(.29),glow('#fff'),s*.41,.25,.9,head,false);e.scale.z=.6;whites.push(e);const p=add(sph(.155),wet('#7a4526',.08),s*.41,.24,1.07,head,false);p.userData.x=s*.41;pupils.push(p);add(sph(.105),eyeM,0,0,.062,p,false);add(sph(.04,10),glow('#fff'),-.045,.055,.15,p,false);add(sph(.02,8),glow('#ffe9dc'),.045,-.045,.152,p,false);const ld=add(new T.SphereGeometry(.315,22,12,0,6.3,0,1.57),face,s*.41,.25,.9,head,false);ld.scale.z=.64;lids.push(ld);
  const bg=new T.CapsuleGeometry(.09,.42,6,12);bg.rotateZ(Math.PI/2);const w=add(bg,hair,s*.45,.7,1.02,head,false);brows.push(w);
  [[.16,-.36,1.13,.2],[.36,-.4,1.08,.19],[.54,-.38,.98,.15],[.68,-.29,.87,.1],[.75,-.18,.8,.065]].forEach(([x,y,z,r])=>add(sph(r,14),hair,s*x,y,z,hs,false).scale.set(1.2,.85,.8));
  add(sph(.25),face,s*1.13,0,0,hs).scale.set(.6,1.1,.9)});
 // 뒤통수 머리카락
 add(new T.SphereGeometry(1.19,30,16,3.35,2.73,1.1,1.05),hair,0,0,0,hs);
 const mouth=add(sph(.2),'#7c1c14',0,-.68,.92,head,false);
 add(lathe([[1,0],[1.07,.06],[1.05,.7],[1,.78],[0,.78]],36),white,0,.68,-.05,hs);
 for(let i=0;i<18;i++){const a=i/18*6.283;add(cyl(.035,.035,.62,6),white,Math.sin(a)*1.055,1.05,Math.cos(a)*1.055-.05,hs,false)}
 add(toque(1.04,1.56,1.72,144,36,17),white,0,1.36,-.05,hs);{const r=add(new T.TorusGeometry(1.07,.055,10,56),blue,0,.76,-.05,hs);r.rotation.x=Math.PI/2}visage(G,hs,skin,hair);
 bake(hs);
 // 팔: 어깨와 손 사이에서 팔꿈치가 저절로 굽는다
 const up=new T.Vector3(0,1,0),va=new T.Vector3(),el=new T.Vector3(),sh=new T.Vector3(),bend=new T.Vector3();
 const span=(o,a,c)=>{va.subVectors(c,a);const l=va.length()||.01;o.position.copy(a).addScaledVector(va,.5);o.scale.y=l;o.quaternion.setFromUnitVectors(up,va.normalize())};
 const fist=()=>{const f=group(0,0,0,g);add(sph(.36,18),skin,0,.02,0,f).scale.set(1.2,.95,.95);[-.33,-.11,.11,.33].forEach(x=>{const t=add(new T.TorusGeometry(.27,.115,8,16),skin,x,-.02,0,f);t.rotation.y=Math.PI/2});bake(f);return f};
 const arms=[-1,1].map(s=>({k:s,s:add(sph(.6,22),white,0,0,0,g),a:add(cyl(.57,.44,1,18),white,0,0,0,g),e:add(sph(.44,18),white,0,0,0,g),b:add(cyl(.33,.25,1,16),skin,0,0,0,g),c:add(new T.TorusGeometry(.375,.105,12,30),white,0,0,0,g),l:add(new T.TorusGeometry(.385,.035,8,30),blue,0,0,0,g),h:fist()}));
 const RX=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2),H=[new T.Vector3(-2.2,.8,.6),new T.Vector3(2.2,.8,.6)];
 function pull(A,w){sh.set(A.k*1.32,3.42,.1);const d=sh.distanceTo(w),h=Math.min(1.15,Math.sqrt(Math.max(0,5.5-d*d/4)));el.copy(sh).lerp(w,.5).addScaledVector(bend.set(A.k*.75,-.62,.12).normalize(),h);A.s.position.copy(sh);A.e.position.copy(el);span(A.a,el,sh);span(A.b,w,el);A.c.position.copy(el).lerp(w,.24);A.l.position.copy(el).lerp(w,.3);A.c.quaternion.copy(A.b.quaternion).multiply(RX);A.l.quaternion.copy(A.c.quaternion);A.h.position.copy(w)}
 const CALM=new T.Color('#f3b98c'),MAD=new T.Color('#e0341f'),ink=new T.Color('#2b1512'),red=new T.Color('#ff1f0f');
 let next=2,shut=0;const api={g,b,head,arms,
  // 숨을 쉬고 눈을 깜빡인다. stare면 눈을 감지 않는다
  step(t,dt,stare){if(G.calm)return;const k=Math.sin(t*1.9);b.scale.set(1+k*.008,1+k*.006,1+k*.014);next-=dt;if(next<0){next=2.2+(t*7%1)*2.4;shut=.16}shut-=dt;const u=stare||shut<=0?0:Math.sin(shut/.16*Math.PI);lids.forEach(l=>{l.visible=u>.2;l.rotation.x=.5+u*.9})},hands(l,r){H[0].copy(l);H[1].copy(r);arms.forEach((A,i)=>pull(A,H[i]))},
  look(x=0,y=0){pupils.forEach(p=>p.position.set(p.userData.x+x*.1,.24+y*.1,1.08))},
  eyes(k){eyeM.color.lerpColors(ink,red,k);pupils.forEach(p=>p.scale.setScalar(1+k*.35));whites.forEach(w=>w.scale.set(1+k*.2,1+k*.25,.6))},
  mood(a,happy){face.color.lerpColors(CALM,MAD,a*.8);brows.forEach((w,i)=>{w.rotation.z=(i?1:-1)*(happy?-.1:-.06+a*.6);w.position.y=happy?.82:.78-a*.18;w.scale.set(1+a*.15,1+a*.6,1)});mouth.scale.set(happy?1.8:1.2+a*.5,happy?1.3:.45+a*1.1,.5)}};
 lids.forEach(l=>l.visible=false);api.hands(H[0].clone(),H[1].clone());api.mood(0);return api}
// 칼. 길이는 X축, 날은 y=0
export function createKnife(G,K,len=6.8){const {add,group,rbox,cyl}=G,g=group(),s=new T.Shape(),l=len/2;s.moveTo(-l,0);s.lineTo(l-.5,0);s.quadraticCurveTo(l,.1,l,.7);s.lineTo(l,1.35);s.quadraticCurveTo(l,1.6,l-.3,1.6);s.lineTo(-l,1.6);const q=new T.Path();q.absarc(l-.55,1.2,.16,0,7);s.holes.push(q);const e=new T.ExtrudeGeometry(s,{depth:.1,bevelEnabled:false});e.translate(0,0,-.05);
 add(e,K.steel(.28),0,0,0,g);add(rbox(len-.6,.22,.115,.02),K.steel(.12),-.25,.12,0,g,false);const h=add(cyl(.2,.24,1.7,14),K.wet('#2b1512',.4),-l-.8,1.15,0,g);h.rotation.z=Math.PI/2;[-.4,.1].forEach(x=>{const r=add(cyl(.07,.07,.5,10),'#f2b632',-l-.8+x,1.15,0,g,false);r.rotation.x=Math.PI/2});K.bake(g);return g}
