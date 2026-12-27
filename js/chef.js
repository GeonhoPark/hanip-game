// 온몸이 보이는 셰프. 냉장고 습격과 셰프는 바로 너!가 함께 쓴다 (두부 살려의 셰프는 그 게임 안에 따로 있다)
// createChef(G,K) → {g, head, body, mood(화남 0~1, 기쁨), hands(왼손, 오른손: g 기준 위치), look(x,y), eyes(색)}
import * as T from '../vendor/three.module.min.js';
import {painter} from './look.js';
export function createChef(G,K,{legs=true}={}){
 const {add,group,mat,glow,sph,cyl,rbox}=G,{food,wet,lathe,bake}=K,g=group(),b=group(0,0,0,g);
 const weave=K.L?painter('chef-cloth')(192,192,(u,v)=>.5+Math.sin(u*201)*.25+Math.sin(v*201)*.25,6,6,false):null,cloth=(c,k=.28)=>food(c,{roughness:.92,...(weave?{bumpMap:weave,bumpScale:k}:{})}),white=cloth('#fff8ec'),blue=cloth('#2450d6'),dark=cloth('#1b3fae'),skin=wet('#f3b98c',.55,.15),face=skin.clone(),hair=mat('#4a2214',{roughness:.5});
 const V=q=>new T.SplineCurve(q.map(p=>new T.Vector2(...p))).getPoints(36).map(p=>[Math.max(0,p.x),p.y]),FZ=.86;
 const BODY=[...(legs?[[1.35,-1.9]]:[[1.5,-6.4]]),[1.72,-.9],[1.8,.6],[1.78,1.4],[1.66,2.5],[1.46,3.3],[1.12,3.85],[.7,4.15],[0,4.25]];
 add(lathe(V(BODY),40),white,0,0,0,b).scale.z=FZ;
 const at=y=>{for(let i=1;i<BODY.length;i++){const[p,q]=[BODY[i-1],BODY[i]];if(y<=q[1])return p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1])}return 0};
 [-.42,.42].forEach(x=>[1.95,2.6,3.2].forEach(y=>add(sph(.105,14),wet('#1f4fd8'),x,y,Math.sqrt(at(y)**2-x*x)*FZ+.03,b).scale.z=.6));
 const ap=blue.clone();ap.side=2;add(lathe([legs?[1.6,-2.3]:[1.68,-6],[1.78,-.9],[1.88,.6],[1.87,1.25],[1.86,1.4]],28,-1.15,2.3),ap,0,0,0,b).scale.z=FZ+.02;
 const belt=add(new T.TorusGeometry(1.84,.09,10,44),dark,0,1.42,0,b);belt.rotation.x=Math.PI/2;belt.scale.y=FZ+.02;
 // 등 뒤의 앞치마 끈 리본
 [-1,1].forEach(s=>{const k=add(new T.TorusGeometry(.26,.08,8,20),blue,s*.3,1.42,-1.68,b);k.scale.y=.65;k.rotation.z=s*.35;const t=add(rbox(.16,.8,.05,.02),blue,s*.16,1,-1.68,b);t.rotation.z=s*.25});add(sph(.13,12),blue,0,1.42,-1.74,b);
 const scarf=add(new T.TorusGeometry(.78,.25,12,32),blue,0,4.12,.02,b);scarf.rotation.x=Math.PI/2-.12;add(sph(.2),blue,0,3.95,.98,b);[-1,1].forEach(s=>{const t=add(new T.ConeGeometry(.2,.62,14),blue,s*.17,3.62,1.12,b);t.scale.z=.45;t.rotation.set(-.15,0,s*.32)});
 // 겹쳐 여민 앞섶과 앞치마 매듭
 {const w=white.clone();w.side=2;add(lathe(V(BODY.map(p=>[p[0]+.035,p[1]]).slice(1,7)),16,-.36,.72),w,0,0,0,b).scale.z=FZ}[-1,1].forEach(s=>{const k=add(new T.TorusGeometry(.17,.06,8,18),dark,s*.2,1.42,1.62,b,false);k.scale.y=.7;k.rotation.z=s*.35});add(sph(.11,12),dark,0,1.42,1.68,b,false);
 if(legs)[-1,1].forEach(s=>{add(cyl(.62,.5,2,20),food('#39465f',{roughness:.9}),s*.75,-2.6,0,b);add(rbox(1,.6,1.6,.26),wet('#2b2320',.35),s*.78,-3.75,.25,b)});
 bake(b);
 const head=group(0,5.4,.1,g),hs=group(0,0,0,head);
 add(sph(1.15,36),face,0,0,0,hs).scale.set(1,.98,.98);add(sph(.72,24),face,0,-.52,.3,hs).scale.set(1.12,.8,1);add(sph(.27),wet('#e8946b',.45,.3),0,-.1,1.2,hs).scale.set(1.1,.95,1);
 const eyeM=glow('#2b1512'),pupils=[],brows=[],whites=[],lids=[];
 [-1,1].forEach(s=>{const e=add(sph(.29),glow('#fff'),s*.41,.25,.9,head,false);e.scale.z=.6;whites.push(e);const p=add(sph(.14),eyeM,s*.41,.24,1.08,head,false);p.userData.x=s*.41;pupils.push(p);add(sph(.036,10),glow('#fff'),-.035,.05,.12,p,false);const ld=add(new T.SphereGeometry(.315,22,12,0,6.3,0,1.57),face,s*.41,.25,.9,head,false);ld.scale.z=.64;lids.push(ld);
  const bg=new T.CapsuleGeometry(.09,.42,6,12);bg.rotateZ(Math.PI/2);const w=add(bg,hair,s*.45,.7,1.02,head,false);brows.push(w);
  [[.16,-.36,1.13,.2],[.36,-.4,1.08,.19],[.54,-.38,.98,.15],[.68,-.29,.87,.1],[.75,-.18,.8,.065]].forEach(([x,y,z,r])=>add(sph(r,14),hair,s*x,y,z,hs,false).scale.set(1.2,.85,.8));
  add(sph(.25),face,s*1.13,0,0,hs).scale.set(.6,1.1,.9)});
 // 뒤통수 머리카락
 add(new T.SphereGeometry(1.19,30,16,3.35,2.73,1.1,1.05),hair,0,0,0,hs);
 const mouth=add(sph(.2),'#7c1c14',0,-.68,.92,head,false);
 add(lathe([[1,0],[1.07,.06],[1.05,.7],[1,.78],[0,.78]],36),white,0,.68,-.05,hs);
 for(let i=0;i<18;i++){const a=i/18*6.283;add(cyl(.035,.035,.62,6),white,Math.sin(a)*1.055,1.05,Math.cos(a)*1.055-.05,hs,false)}
 [[0,0,.95,2]].concat([...Array(7)].map((_,i)=>[Math.sin(i/7*6.283)*.74,Math.cos(i/7*6.283)*.7,.6,1.72+(i%2)*.1])).forEach(([x,z,r,y])=>add(sph(r,24),white,x,y,z-.05,hs));
 bake(hs);
 // 팔: 어깨와 손 사이에서 팔꿈치가 저절로 굽는다
 const up=new T.Vector3(0,1,0),va=new T.Vector3(),el=new T.Vector3(),sh=new T.Vector3(),bend=new T.Vector3();
 const span=(o,a,c)=>{va.subVectors(c,a);const l=va.length()||.01;o.position.copy(a).addScaledVector(va,.5);o.scale.y=l;o.quaternion.setFromUnitVectors(up,va.normalize())};
 const fist=()=>{const f=group(0,0,0,g);add(sph(.36,18),skin,0,.02,0,f).scale.set(1.2,.95,.95);[-.33,-.11,.11,.33].forEach(x=>{const t=add(new T.TorusGeometry(.27,.115,8,16),skin,x,-.02,0,f);t.rotation.y=Math.PI/2});bake(f);return f};
 const arms=[-1,1].map(s=>({k:s,s:add(sph(.6,22),white,0,0,0,g),a:add(cyl(.57,.44,1,18),white,0,0,0,g),e:add(sph(.44,18),white,0,0,0,g),b:add(cyl(.33,.25,1,16),skin,0,0,0,g),h:fist()}));
 const H=[new T.Vector3(-2.2,.8,.6),new T.Vector3(2.2,.8,.6)];
 function pull(A,w){sh.set(A.k*1.32,3.42,.1);const d=sh.distanceTo(w),h=Math.min(1.15,Math.sqrt(Math.max(0,5.5-d*d/4)));el.copy(sh).lerp(w,.5).addScaledVector(bend.set(A.k*.75,-.62,.12).normalize(),h);A.s.position.copy(sh);A.e.position.copy(el);span(A.a,el,sh);span(A.b,w,el);A.h.position.copy(w)}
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
