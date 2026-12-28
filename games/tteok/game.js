import {tr} from '../../js/lang.js';
import {createGame,cl,rnd,seg,ease,T} from '../../js/kit.js';
import {createParts,st,rgb,blend} from '../../js/parts.js';
const def={id:'tteok',title:tr('떡볶이 숨바꼭질'),bg:'#ffb52b',ground:'#c9502a',rich:true,multi:{limit:120,byTime:true},lives:3,life:['#fffdf6','#f3e6cf','10px'],endLen:4.4,
 how:[tr('꾹 누르면 국물 속으로 숨어요.'),tr('젓가락이 오면 숨고, 국자가 오면 올라와요.'),tr('숨이 다 차면 저절로 떠올라요.')],
 ranks:[[0,tr('컵떡볶이')],[350,tr('국물떡볶이')],[850,tr('치즈떡볶이')],[1600,tr('로제떡볶이')],[2700,tr('즉석떡볶이')],[4200,tr('떡볶이계의 전설')]]};
export const mount=(root,env)=>createGame(root,env,def,G=>{
const {S,add,group,mat,glow,box,cyl,sph,rbox,sfx}=G,K=createParts(G,'tteok'),{L,food,wet,lathe,lump,stalk,many,proto,M}=K;L?.reach(1.5);S.fog=new T.Fog(def.bg,24,50);
// 노란 타일 식탁, 휴대용 가스버너, 냄비
const TY=-3.7,tbl=add(new T.PlaneGeometry(80,60),M.tile('#ffd868','#ffc93f','#fff1c0',18,14),0,TY,0,S,false);tbl.rotation.x=-Math.PI/2;
const steel=K.steel(.24,{side:2,metalness:.35,color:'#dde4ec'}),kitchen=group();
{const g=kitchen,en=wet('#f6efe2',.3),dk=wet('#2a2320',.4),kn=wet('#d93a26',.3);add(rbox(11.6,1,11,.3),en,0,TY+.62,0,g);add(cyl(5.2,5.3,.12,48),dk,0,TY+1.14,0,g);for(let i=0;i<6;i++){const a=i*1.047+.5,b=add(rbox(2.4,.34,.22,.08),dk,Math.cos(a)*4.5,TY+1.3,Math.sin(a)*4.5,g);b.rotation.y=-a}
 [-3.6,3.6].forEach(x=>{const k=add(cyl(.55,.6,.4,28),kn,x,TY+.62,5.6,g);k.rotation.x=Math.PI/2;add(rbox(.12,.8,.12,.04),'#fffaf0',x,TY+.62,5.83,g)});for(const[x,z]of[[-5,-4.7],[5,-4.7],[-5,4.7],[5,4.7]])add(cyl(.4,.45,.3,16),dk,x,TY+.1,z,g);if(L){const q=L.shade(0,TY+.012,.2,8,.75);q.renderOrder=0}}
add(lathe([[0,-2.12],[4.6,-2.12],[4.95,-1.95],[5.25,-1.4],[5.55,.5],[5.64,.62],[5.8,.62],[5.84,.54],[5.74,.44],[5.5,-1.45],[5.1,-2.12],[4.75,-2.27],[0,-2.27]],72),steel);
[-1,1].forEach(s=>{const h=add(new T.TorusGeometry(.8,.17,14,28,Math.PI),wet('#2b1512',.35),s*5.85,.3,0);h.rotation.set(Math.PI/2,0,-s*Math.PI/2);[-1,1].forEach(q=>add(rbox(.34,.4,.4,.1),steel,s*5.78,.28,q*.8))});
// 버너의 파란 불꽃
const fire=[['#4aa8ff',.8,1],['#e2f4ff',.95,.5]].map(([c,o,k])=>{const g=lathe([[0,0],[.15,.1],[.2,.26],[.12,.52],[0,.8]],10),m=many(g,glow(c,{transparent:true,opacity:o,depthWrite:false}),[...Array(34)].map((_,i)=>{const a=i/34*6.283;return[Math.cos(a)*5.05,TY+1.2,Math.sin(a)*5.05,Math.sin(a)*.08,0,-Math.cos(a)*.08,k,1.25]}),S,false);m.receiveShadow=false;return m});
// 고추장 국물: 기름방울과 고춧가루가 떠 있다
const soupM=K.pic(320,320,(u,v)=>{const a=K.n1(u,v,5),b=K.n2(u,v,3),q=Math.hypot(u-.5,v-.5)*2;let c=blend(rgb('#dd3d18'),rgb('#c22a0e'),st(.25,.75,a));c=blend(c,rgb('#f26a2c'),st(.45,.95,b)*.5);c=blend(c,rgb('#8a1408'),st(.74,.8,K.n2(u*3,v*3,2))*.6);return blend(c,rgb('#a8180a'),st(.86,1,q)*.7)}),soupB=K.bump(256,256,(u,v)=>K.n1(u*2,v*2,4));
const broth=add(cyl(5.46,5.3,.1,72),wet('#fff',.13,1,{map:soupM,bumpMap:soupB,bumpScale:2.2,transparent:true,opacity:.94}),0,-.05,0,S,false);
// 둘레의 반찬: 튀김, 단무지, 순대, 어묵국
{const fr=M.fried(),put=(x,z,k,f)=>{const g=group(x,TY,z);g.scale.setScalar(k);f(g);if(L)L.shade(0,.012,0,2.4,.65,g);K.bake(g)};
 put(-3.9,-12.8,1.3,g=>{K.dish(2,g,'#d93a26');for(let i=0;i<9;i++){const m=add(lump(rbox(1.5-i%3*.2,.34,.62,.15),.07,5,i),fr,Math.cos(i*2.4)*(.35+i%3*.42),.42+(i>4?.32:0),Math.sin(i*2.4)*(.35+i%3*.4),g);m.rotation.set(.15*Math.sin(i*3),i*1.3,.2*Math.cos(i*2))}});
 put(3.9,-12.6,1.3,g=>{K.dish(1.75,g);const d=wet('#ffdc33',.18);for(let i=0;i<8;i++){const m=add(new T.CylinderGeometry(.62,.62,.12,28,1,false,0,Math.PI),d,-.85+i*.24,.42,.05,g);m.rotation.set(.35,Math.PI/2,.9,'YXZ')}});
 put(-9.8,-7.5,1.4,g=>{K.dish(1.9,g);const o=wet('#3a1a16',.3),t=food('#fff',{map:K.pic(128,128,(u,v)=>blend(blend(rgb('#54261f'),rgb('#2e120f'),K.n1(u,v,3)),rgb('#cdb7a6'),st(.58,.68,K.n2(u,v,2)))),roughness:.4}),c=cyl(.52,.5,.34,24);for(let i=0;i<9;i++){const m=add(c,[o,t,t],Math.cos(i*2.4)*(i?.5+i%3*.33:0),.36+(i>6?.32:0),Math.sin(i*2.4)*(i?.5+i%3*.33:0),g);m.rotation.set(.18*Math.sin(i),i,.15*Math.cos(i*2))}});
 put(9.8,-8,1.4,g=>{K.bowl(1.45,1.2,'#2f5fe0',g);add(cyl(1.27,1.2,.04,40),wet('#e6c078',.1),0,.98,0,g,false);const w=M.wood('#e9c58a'),f=food('#e8b566',{roughness:.5});[-.35,.3].forEach((x,i)=>{for(let k=0;k<3;k++)add(rbox(.95,.16,.42,.07),f,x+k*.12,1.02+k*.12,-.3+k*.28+i*.1,g).rotation.set(.5,i*.5,.1);const s=add(cyl(.045,.045,3,8),w,x+.2,1.25,.5,g);s.rotation.set(1.05,0,i*.25-.1)});K.rings([[.7,1,.6,0,0,0,1],[-.8,1,.3,.1,0,0,1],[.1,1,.85,0,0,.1,.9],[-.4,1,-.75,0,0,0,1]],g)});
 for(const[x,z,k]of[['eggs',-10.5,-1],['bowls',10.5,-3],['milk',10.8,3]]){const g=K.prop[x]();g.position.set(z,TY,k);g.scale.setScalar(1.5);S.add(g);if(L)L.shade(0,.012,0,2,.6,g)}}
K.bake(kitchen);
const riceMap=k=>K.pic(128,256,(u,v)=>{const a=K.n1(u,v*2,4),s=k?st(.34+a*.16,.16,v):0;return blend(blend([255,253,247],rgb('#ff9566'),st(k?.62:.5,.78,a)*(k?.2:.5)),rgb('#ee4a22'),s*.75)}),white=wet('#fffaf0',.24,.8,{map:riceMap(0)}),heroM=wet('#fffdf6',.22,.9,{map:riceMap(1)}),tk=(p,l=1.5)=>{const g=new T.CapsuleGeometry(.38,l-.76,7,20),m=add(g,white,0,0,0,p);return m};
// 떠다니는 재료
const fl=[];const float=(m,x,z,y=.05)=>{m.position.set(x,y,z);fl.push({m,x,z,y,p:rnd(0,6)});return m};
[[-3.2,-1.6],[3,-2.2],[-3.6,1.4],[3.6,1.2],[-1.6,-3.6],[1.4,-3.5],[1.9,3.4],[-2,3.3]].forEach(([x,z],i)=>{const m=tk(S,1.6);m.rotation.set(0,i*1.3,Math.PI/2);float(m,x,z)});
// 물결치는 세모 어묵
const fishG=(()=>{const g=rbox(1.7,.13,1.35,.06),p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),x=p.getX(i)*(1-(z+.675)/1.35*.8);p.setXYZ(i,x,p.getY(i)+Math.sin(x*2.6+1)*.09+Math.cos(z*3)*.06,z)}g.computeVertexNormals();return g})(),fishM=wet('#fff',.42,.5,{map:K.pic(256,256,(u,v)=>blend(blend(rgb('#e9b063'),rgb('#c07a30'),st(.35,.68,K.n1(u,v,5))),rgb('#f6d596'),st(.62,.75,K.n2(u,v,2))*.6)),bumpMap:M.crumb,bumpScale:1.6});
[[-4.1,-.3],[2.2,-1.1],[4.1,-.6],[-.4,4.1]].forEach(([x,z],i)=>{const m=add(fishG,fishM);m.rotation.set(.06,i*1.9,.05);float(m,x,z,.09)});
// 반으로 자른 삶은 달걀
const halfEgg=(()=>{const f=proto(g=>{const w=add(lathe([[0,-.42],[.3,-.38],[.52,-.2],[.62,0],[.6,.06],[.55,.08],[0,.08]],36),wet('#fffdf8',.28,.7),0,0,0,g);w.scale.z=1.25;const y=add(K.flat(lathe([[.36,.075],[.33,.12],[.18,.15],[0,.155]],30),1.2),food('#fff',{map:K.pic(128,128,(u,v)=>blend(rgb('#ffb62a'),rgb('#f08a10'),st(.4,.7,K.n2(u,v,3)))),bumpMap:M.crumb,bumpScale:1.5,roughness:.7}),0,0,.04,g);y.scale.z=1.12});return f})();
[[-2.5,.1],[3.1,2.5]].forEach(([x,z],i)=>{const g=halfEgg();g.rotation.set(.1,i*2,-.08);S.add(g);float(g,x,z,.12)});
// 양배추, 파, 깨
const cabG=(()=>{const g=new T.PlaneGeometry(1.2,.85,10,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,Math.sin(x*6)*.07+Math.cos(y*7+x*3)*.06+x*x*.18)}g.computeVertexNormals();g.rotateX(-Math.PI/2);return g})(),cabM=wet('#fff',.4,.4,{side:2,map:K.pic(128,128,(u,v)=>blend(blend(rgb('#f4f3c4'),rgb('#bcd977'),st(.3,.9,v)),rgb('#fbfbe6'),Math.abs((u*5+v)%1-.5)<.06?.8:0))});
[[-1.2,-2.2],[2.6,.9],[-3.1,2.9],[.9,-4.3],[4.5,.9],[-4.5,-1.9]].forEach(([x,z],i)=>{const m=add(cabG,cabM);m.rotation.y=i*1.3;m.scale.setScalar(.75+i%3*.14);float(m,x,z,.07)});
for(let k=0;k<4;k++){const g=group(),at=[];for(let i=k;i<30;i+=4){const a=i*i*1.31+i*.7,q=1.6+((i*i*.417+i*.29)%1)*3.4;at.push([Math.cos(a)*q,.02,Math.sin(a)*q,Math.sin(i*3)*.3,0,Math.cos(i*5)*.3,1.15])}K.rings(at,g);if(k<2)K.sesame([...Array(26)].map((_,i)=>{const a=i*i*.93+k,q=1.4+((i*i*.271+i*.37)%1)*3.8;return[Math.cos(a)*q,.03,Math.sin(a)*q,1]}),g);float(g,0,0,.03)}
// 주인공 떡
const me=group(),bd=tk(me,1.9);bd.material=heroM;const f=G.face(me,.37,.95,.42);
const ring=add(new T.RingGeometry(.75,1,40),glow('#ff1f0f',{transparent:true,opacity:.9}),0,.03,0,S,false);ring.rotation.x=-Math.PI/2;add(new T.RingGeometry(1,1.07,40),glow('#fffaf0'),0,0,0,ring,false);add(new T.RingGeometry(.69,.75,40),glow('#fffaf0'),0,0,0,ring,false);
const ripple=add(new T.RingGeometry(.5,.62,36),glow('#ffd0b0',{transparent:true,opacity:.6}),0,.02,0,S,false);ripple.rotation.x=-Math.PI/2;
const bub=[...Array(8)].map(()=>add(sph(.12,12),wet('#ff7a48',.1),0,0,0,S,false));
// 젓가락과 국자
const stickT=proto(g=>{add(cyl(.12,.085,3.2,16),M.wood('#d29a58',.4),0,1.6,0,g);add(cyl(.175,.12,3.8,16),wet('#7d1a12',.2),0,5.1,0,g);[3.25,5.9,6.1].forEach(y=>add(cyl(.135+(y-3)*.013,.135+(y-3)*.013,.07,18),wet('#ffcf4a',.2),0,y,0,g));add(sph(.17,16),wet('#7d1a12',.2),0,7,0,g).scale.y=.6});
const ch=group(),st2=[-1,1].map(s=>{const g=group(s*.3,0,0,ch);g.add(stickT());return g});
const la=group();{const g=group(0,0,0,la);add(lathe([[0,-1.15],[.45,-1.06],[.82,-.8],[1.07,-.4],[1.15,0],[1.2,.03],[1.21,-.02],[1.13,-.42],[.87,-.85],[.47,-1.12],[0,-1.21]],40),steel,0,0,0,g);add(cyl(1.02,.98,.03,36),wet('#d8361a',.1),0,-.45,0,g,false);add(stalk([[-1.1,-.15,0],[-1.2,.6,0],[-1.28,3,0],[-1.45,5.6,0],[-1.62,6.5,0],[-1.95,6.7,0],[-2.15,6.35,0]],.12,u=>.8+u*.35,40,12),steel,0,0,0,g);add(stalk([[-1.33,3.9,0],[-1.42,5.2,0],[-1.47,5.8,0]],.19,u=>.8+Math.sin(u*3.1)*.25,14,14),wet('#2b1512',.35),0,0,0,g);K.bake(g)}
const arrows=[0,1,2].map(i=>{const s=new T.Shape([[-.3,-.35],[0,0],[.3,-.35],[.3,-.05],[0,.35],[-.3,-.05]].map(p=>new T.Vector2(...p)));return add(new T.ShapeGeometry(s),glow('#1f4fd8',{side:2}),0,0,0,S,false)});
// 치즈 이불과 끓는 국물, 물 위로 떠가는 아이템 방울
const quilt=group(0,.04,0),cm=wet('#ffcf3c',.22,.9,{transparent:true,opacity:.97,bumpMap:K.bump(256,256,(u,v)=>K.n1(u,v,4)),bumpScale:3});{const g=lathe([[3.6,-.1],[3.72,-.05],[3.62,.04],[3.3,.09],[2.6,.09],[1.5,.11],[0,.1]],96),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x),q=Math.hypot(x,z)/3.7,k=1+(Math.sin(a*7)*.07+Math.sin(a*11+1)*.045)*q*q;p.setXYZ(i,x*k,p.getY(i)+Math.sin(x*2)*Math.cos(z*2.3)*.035,z*k);u.setXY(i,x*.13,z*.13)}g.computeVertexNormals();add(g,cm,0,0,0,quilt)}quilt.visible=false;
const boils=[...Array(26)].map((_,i)=>{const m=add(sph(.26,12),wet('#ff6a38',.1),0,0,0,S,false);m.visible=false;return m});let hot=0,wrap=0,drift=[];
const wash=o=>S.remove(o.b);
function extras(dt){const B=G.items.active('boil'),C=G.items.active('cheese');hot+=((B?1:0)-hot)*Math.min(1,dt*3);wrap+=((C?1:0)-wrap)*Math.min(1,dt*7);
 quilt.visible=wrap>.03;quilt.scale.set(wrap,1,wrap);quilt.position.y=.04+Math.sin(G.clock*3)*.03;broth.material.emissive.set('#ff2a00').multiplyScalar(hot*(.45+.15*Math.sin(G.clock*14)));
 boils.forEach((m,i)=>{m.visible=hot>.05;if(!m.visible)return;const k=(G.clock*(1.6+i%4*.3)+i*.37)%1,a=i*2.4,q=1.3+(i*.618)%1*3.7;m.position.set(Math.cos(a)*q,k*.3-.05,Math.sin(a)*q);m.scale.setScalar(hot*Math.sin(k*3.14)*1.5+.01)});
 drift=drift.filter(o=>{o.x+=dt*3.9;o.b.position.set(o.x,.75+Math.sin(G.clock*5)*.12,.9);const hit=!G.out&&up()&&Math.abs(o.x)<.8;if(hit){G.spray(0,.8,.6,16,'#ffd447',5);G.items.take(o.k)}if(hit||o.x>7){wash(o);return false}return true})}
const float1=k=>{const o={k,x:-7,b:G.badge(k,1.8)};S.add(o.b);o.b.position.set(-7,.75,.9);drift.push(o)};
const P={y:.3,v:0,air:1,gasp:0,inv:0,lift:0,down:false};
const A={ph:'rest',tm:1.5,ty:'',fake:false,n:0,q:[],dir:1,hit:false,seen:{c:0,l:0}};let dodges=0;
const up=()=>P.y>-.55;
const air=()=>G.extra(`<div class="air" role="img" aria-label="${tr('남은 숨')}"><i style="width:${Math.round(P.air*50)*2}%"${P.air<.35?' class="low"':''}></i></div>`);
function start(ty,fake){A.ty=ty;A.fake=fake;A.ph='warn';A.len=A.tm=G.tut?1.7:Math.max(.55,1.25-G.t*.009)/G.D.sp*(fake?.8:1);A.hit=A.tang=false;A.dir=G.rand()<.5?1:-1;const k=ty=='chop'?'c':'l';if(G.tut||A.seen[k]++<3)G.say(ty=='chop'?tr('숨어!'):tr('올라와!'))}
function plan(){const r=G.rand();if(G.t>8&&r<.36)return[['ladle']];if(G.t>22&&r<.52)return[['chop',true],[G.rand()<.5?'ladle':'chop']];if(G.t>35&&r<.72)return[['chop'],['ladle']];return[['chop']]}
function safe(){dodges++;const p=G.items.active('boil')?60:30;if(!G.tut)G.score+=p;sfx.good();G.say('+'+p)}
function caught(){if(G.out||P.inv>0||A.hit)return;if(G.items.active('cheese')){if(!A.tang){A.tang=true;G.say(tr('탱!'));sfx.plop();G.shake=.2;G.spray(0,.4,0,10,'#ffd447',4)}return}A.hit=true;P.inv=1.6;P.lift=.8;G.spray(0,.3,0,16,'#e2371a',5);G.hurt(A.ty=='chop'?tr('잡혔다!'):tr('건져졌다!'))}
function ai(dt){A.tm-=dt;const rest=A.ph=='rest';ring.visible=A.ph=='warn'&&A.ty=='chop';arrows.forEach(a=>a.visible=A.ph=='warn'&&A.ty=='ladle');let cy=5.2,cx=2.6,open=.3,lx=-A.dir*8.5,ly=1.5;
 const a=1-cl(A.tm/A.len,0,1);
 if(A.ph=='rest'){if(A.tm<=0&&!G.tut){if(!A.q.length)A.q=plan();start(...A.q.shift())}}
 else if(A.ph=='warn'){if(A.ty=='chop'){cx=0;cy=3.6-a*.5+Math.sin(G.clock*26)*.07;open=.62;ring.scale.setScalar(1.7-a*.6);ring.material.opacity=.4+a*.6}else{lx=-A.dir*(6.2-a*1.6);ly=.3-a*.8;arrows.forEach((m,i)=>{m.position.set((i-1)*.9,.7+((G.clock*2.2+i*.2)%1)*.9,1.1)})}
  if(A.tm<=0){A.ph=A.fake?'fake':'go';A.tm=A.len=A.fake?.45:A.ty=='chop'?.14:.5;if(A.fake)G.say(tr('페이크!'));else G.hiss(500,2200,.2,.5)}}
 else if(A.ph=='fake'){cx=0;cy=3.1-Math.sin(a*3.14)*1.5;open=.62;if(A.tm<=0)done(true)}
 else if(A.ph=='go'){if(A.ty=='chop'){cx=0;cy=3.1*(1-a)-.35;open=.62;if(A.tm<=0){A.ph='grab';A.tm=A.len=G.t>28&&G.rand()<.35?.95:.35;sfx.thud()}}
  else{lx=-A.dir*(4.6-9.2*a);ly=-.75;if(Math.abs(lx)<1.2&&!up())caught();if(A.tm<=0)done()}}
 else if(A.ph=='grab'){cx=0;cy=-.35;open=.42-.12*Math.min(1,a*4);if(up())caught();if(A.hit)cy=-.1+Math.sin(cl(.8-P.lift,0,.8)/.8*3.14)*2;if(A.tm<=0&&(G.mp||P.lift<=0))done()}
 ch.position.lerp(new T.Vector3(cx,cy,0),A.ph=='go'||A.ph=='grab'?1:Math.min(1,dt*12));ch.rotation.z=-.12;st2.forEach((g,i)=>{const s=i?1:-1;g.position.x=s*open;g.rotation.z=-s*.05});
 if(wrap>.5&&!rest&&A.ty=='chop')ch.position.y=Math.max(ch.position.y,1.5);if(wrap>.5)ly=Math.max(ly,.75);
 la.position.lerp(new T.Vector3(lx,ly,0),A.ph=='go'?1:Math.min(1,dt*9));la.visible=A.ty=='ladle'&&!rest||Math.abs(la.position.x)<8}
function done(fk){if(!A.hit&&!fk&&P.inv<=0&&!G.out)safe();A.n++;A.ph='rest';A.tm=A.q.length?.12:Math.max(.35,1.1-G.t*.011)/G.D.sp}
const bobbing=()=>{const c=G.clock;soupM.offset.set(Math.sin(c*.13)*.02,Math.cos(c*.11)*.02);soupB?.offset.set(c*.012,Math.sin(c*.4)*.03);fire.forEach((m,i)=>{m.scale.y=1+Math.sin(c*19+i)*.05;m.position.y=-(m.scale.y-1)*(TY+1.2);m.rotation.y=Math.floor(c*12)*.185});fl.forEach(o=>{o.m.position.y=o.y+Math.sin(G.clock*2+o.p)*.05})};
// 엔딩 그릇
const bw=group();{const g=group(0,0,0,bw);add(lathe([[0,-.12],[1.5,-.12],[1.55,-.02],[1.75,.0],[2.72,.5],[3.18,1.44],[3.24,1.52],[3.14,1.56],[3.04,1.48],[2.55,.66],[1.6,.14],[0,.12]],64),wet('#1f4fd8',.2,1,{side:2}),0,0,0,g);const l=add(new T.TorusGeometry(3.18,.045,8,72),wet('#fffaf0'),0,1.5,0,g,false);l.rotation.x=Math.PI/2;const b=broth.material.clone();b.opacity=1;b.transparent=false;add(cyl(2.72,2.4,.1,56),b,0,1,0,g);K.rings([...Array(12)].map((_,i)=>[Math.cos(i*2.4)*(.6+i%4*.55),1.5-i%4*.12,Math.sin(i*2.4)*(.6+i%4*.55),.3*Math.sin(i),0,.3,1.1]),g)}
const top=[...Array(9)].map((_,i)=>{const g=group(0,0,0,bw);if(i<6){const m=tk(g,1.5);m.rotation.z=Math.PI/2;m.rotation.y=i*1.1}else if(i==6){g.add(halfEgg());g.children[0].rotation.x=.25}else{const m=add(fishG,fishM,0,.05,0,g);m.scale.setScalar(.85);m.rotation.y=i}const a=i*2.4;g.userData.p=[Math.cos(a)*(i%2?1.7:1.1),Math.sin(a)*(i%2?1.55:1.1)];return g});
const cheese=[...Array(16)].map((_,i)=>add(stalk([[-.36,0,0],[-.1,.06,.05],[.14,-.02,-.05],[.36,.03,.03]],.05,()=>1,8,7),wet(i%2?'#ffd75a':'#ffe894',.3,.5),0,0,0,bw));
G.ghosts((p,i)=>{const X=[-1.8,1.8,0,-3.4,3.4,-1.8,1.8][i],Z=[-1,-1,-2.2,-1.9,-1.9,-3.4,-3.4][i],g=group(X,.3,Z);const b=tk(g,1.9);b.material=white;G.face(g,.37,.95,.42);const c=ch.clone(),o=ring.clone();S.add(c,o);
 return{g,top:1.5,v0:[.3],draw(v){g.position.y=v[0]+Math.sin(G.clock*4+i)*.04;g.rotation.z=Math.sin(G.clock*2+i)*.06;const on=A.ty=='chop'&&A.ph!='rest';c.visible=on;c.position.copy(ch.position);c.position.x+=X;c.position.z+=Z;c.rotation.copy(ch.rotation);c.children.forEach((k,j)=>{k.position.copy(ch.children[j].position);k.rotation.copy(ch.children[j].rotation)});o.visible=ring.visible;o.scale.copy(ring.scale);o.position.set(X,.03,Z)},hide(){c.visible=o.visible=false}}},.85);
return{
 net:()=>[me.position.y],
 items:{cheese:{spawn:()=>float1('cheese'),start(){},end(){P.inv=Math.max(P.inv,.6)}},boil:{start(){G.hiss(700,2600,.9,.5)},end(){}},pepper:{spawn:()=>float1('pepper'),start(){G.spray(0,.9,.4,18,'#4a4038',4);P.air=Math.min(P.air,.6)}}},
 reset(){drift.forEach(wash);drift=[];hot=wrap=0;extras(0);Object.assign(P,{y:.3,v:0,air:1,gasp:0,inv:0,lift:0,down:false});Object.assign(A,{ph:'rest',tm:1.5,ty:'',q:[],hit:false,n:0,len:1,seen:{c:0,l:0}});dodges=0;bw.visible=false;me.visible=ch.visible=broth.visible=true;fl.forEach(o=>o.m.visible=true);ch.position.set(2.6,5.2,0);la.position.set(-9,1.5,0);la.visible=ring.visible=false;arrows.forEach(a=>a.visible=false);bub.forEach(b=>b.visible=false);air();me.rotation.set(0,0,0);me.position.set(0,.3,0)},
 idle(dt){bobbing();me.position.y=.3+Math.sin(G.clock*2)*.08;me.rotation.z=Math.sin(G.clock*1.5)*.08;f.mood(0);ring.visible=false;ripple.scale.setScalar(1+(G.clock%1.4)*.8);ripple.material.opacity=.6*(1-(G.clock%1.4)/1.4)},
 step(dt){bobbing();extras(dt);P.inv-=dt;const boil=G.items.active('boil'),pep=G.items.active('pepper');P.lift-=dt;P.gasp-=dt;const want=!G.out&&G.hold&&P.gasp<=0&&P.lift<=0;if(G.out)P.air=1;else if(want!=P.down){P.down=want;sfx.plop();G.spray(0,.1,0,6,'#ff6a40',2.6)}
  P.y+=((want?-1.75:.3)-P.y)*Math.min(1,dt*(want?15:13));
  if(!up()){P.air-=dt*.42*(boil?1.6:1)*(pep?1.8:1);if(P.air<=0){P.air=0;P.gasp=.9;G.say(tr('푸하!'))}}else P.air=Math.min(1,P.air+dt*.75);
  if(up()&&!G.tut&&!G.out)G.score+=dt*10*G.D.sp*(boil?2:1);ai(dt);if(G.mode!='play')return;if(!G.out)air();
  const l=P.lift>0?Math.sin(cl(.8-P.lift,0,.8)/.8*3.14)*2:0;me.position.set(0,P.y+l+Math.sin(G.clock*4)*.04,0);me.rotation.z=l?Math.sin(G.clock*30)*.15:Math.sin(G.clock*2)*.06;me.visible=!G.out&&!(P.inv>0&&Math.sin(G.clock*38)<-.2);f.mood(A.ph!='rest'||P.gasp>0?1:0);
  const u=G.clock%1.2/1.2;ripple.scale.setScalar(1+u*1.2);ripple.material.opacity=.6*(1-u);bub.forEach((b,i)=>{const k=(G.clock*1.6+i/8)%1;b.visible=!up();b.position.set(Math.cos(i*2.4)*.4,k*.25,Math.sin(i*2.4)*.4);b.scale.setScalar(Math.sin(k*3.14)*1.3+.01)})},
 endStart(){drift.forEach(wash);drift=[];quilt.visible=false;boils.forEach(b=>b.visible=false);broth.material.emissive.set('#000');G.rivals?.list.forEach(x=>x.hide());me.visible=true;ring.visible=la.visible=false;arrows.forEach(a=>a.visible=false);bub.forEach(b=>b.visible=false);G.say(tr('으악!'))},
 ending(t){bobbing();const u=ease(seg(t,0,.8)),d=ease(seg(t,1,1.6));bw.visible=t>.4;bw.position.set(0,.9+(1-ease(seg(t,.4,1)))*-4,1.5);
  ch.visible=t<1.8;ch.position.set(0,u*4.6-.2-d*2+seg(t,1.5,1.8)*5,1.5*d);me.position.set(0,.3+u*4.4-d*2.1,1.5*d);me.rotation.set(-.35*d,0,0);st2.forEach((g,i)=>g.position.x=(i?1:-1)*.36);
  top.forEach((g,i)=>{const k=ease(seg(t,1+i*.09,1.45+i*.09));g.visible=k>0;g.position.set(g.userData.p[0],1.12+(1-k)*5,g.userData.p[1])});
  cheese.forEach((c,i)=>{const k=seg(t,2.2+i*.04,2.6+i*.04),a=i*2.4,r=.7+(i%4)*.4;c.visible=k>0;c.position.set(Math.cos(a)*r,1.55-r*.12+(1-k*k)*4,Math.sin(a)*r);c.rotation.y=i*1.3});
  if(t>1.6)me.position.y=2.95+Math.sin(G.clock*3)*.03;f.mood(t>2.2?2:1);if(t>3&&this.w!=G.t){this.w=G.t;sfx.win();G.say(tr('떡볶이 완성!'))}},
 camera(m){const w=G.wide;if(m=='end'||m=='over'){const k=Math.min(w,1.65);return[0,2+5.2*k,1.5+5.6*k,0,1.9,1.5]}return[0,5.4*w,7.8*w,0,.9,0]},
 stat:()=>tr`${dodges}번 숨기 성공`,P,A,
 bot(){const w=A.ph=='warn'||A.ph=='go'||A.ph=='grab';return{hold:w&&A.ty=='chop'&&(A.ph!='warn'||A.tm<.3)}},
 tut:[{text:tr('화면(또는 스페이스)을 꾹 눌러 국물 속에 숨어 보세요.'),hand:'hold',begin(){this.t=0},done(dt){if(!up())this.t+=dt;return this.t>.7}},
  {text:tr('손을 떼면 올라와요. 물 위에 있어야 숨도 차고 점수도 올라요.'),hand:'',begin(){this.t=0},done(dt){this.t=up()?this.t+dt:0;return this.t>1}},
  {text:tr('빨간 원이 뜨면 젓가락이 와요. 꾹 눌러서 숨으세요!'),hand:'hold',begin(){A.ph='rest';P.inv=0;this.n=A.n;start('chop')},done(){return A.n==this.n?false:G.failed?'retry':true}},
  {text:tr('파란 화살표가 뜨면 국자가 와요. 이번엔 물 위에 있으세요!'),hand:'',begin(){A.ph='rest';P.inv=0;this.n=A.n;start('ladle')},done(){return A.n==this.n?false:G.failed?'retry':true}}]};
});
