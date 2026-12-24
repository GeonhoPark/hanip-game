import {createGame,cl,rnd,seg,ease,T} from '../../js/kit.js';
const def={id:'tteok',title:'떡볶이 숨바꼭질',bg:'#ffb52b',ground:'#c9502a',multi:{limit:120,byTime:true},lives:3,life:['#fffdf6','#f3e6cf','10px'],endLen:4.4,bass:[98,0,117,0,98,131,0,87],
 how:['꾹 누르면 국물 속으로 숨어요.','젓가락이 오면 숨고, 국자가 오면 올라와요.','숨이 다 차면 저절로 떠올라요.'],
 ranks:[[0,'컵떡볶이'],[350,'국물떡볶이'],[850,'치즈떡볶이'],[1600,'로제떡볶이'],[2700,'즉석떡볶이'],[4200,'떡볶이계의 전설']]};
export const mount=(root,env)=>createGame(root,env,def,G=>{
const {S,add,group,mat,glow,box,cyl,sph,rbox,sfx}=G;
const tbl=add(new T.PlaneGeometry(80,60),mat('#fff',{map:G.tiles('#ffd15c','#ffc235','#ffb52b',18,14)}),0,-2.2,0,S,false);tbl.rotation.x=-Math.PI/2;
const steel=mat('#cdd3d8',{metalness:.35,roughness:.3,side:2});
add(new T.LatheGeometry([[0,-2.1],[4.6,-2.1],[5.4,-1.2],[5.6,.55],[5.8,.6],[5.75,-1.3],[4.8,-2.2]].map(p=>new T.Vector2(...p)),60),steel);
[-1,1].forEach(s=>{const h=add(new T.TorusGeometry(.8,.16,10,22,Math.PI),'#2b1512',s*5.7,.35,0);h.rotation.set(Math.PI/2,0,-s*Math.PI/2)});
const broth=add(cyl(5.5,5.3,.1,60),mat('#e2371a',{roughness:.2,transparent:true,opacity:.93}),0,-.05,0,S,false);
const white=mat('#fffaf0',{roughness:.4}),tk=(p,l=1.5)=>{const g=new T.CapsuleGeometry(.38,l-.76,8,20),m=add(g,white,0,0,0,p);return m};
// 떠다니는 재료
const fl=[];const float=(m,x,z,y=.05)=>{m.position.set(x,y,z);fl.push({m,x,z,y,p:rnd(0,6)});return m};
[[-3.2,-1.6],[3,-2.2],[-3.6,1.4],[3.6,1.2],[-1.6,-3.6],[1.4,-3.5],[1.9,3.4],[-2,3.3]].forEach(([x,z],i)=>{const m=tk(S,1.6);m.rotation.set(0,i*1.3,Math.PI/2);float(m,x,z)});
[[-4.2,-.2],[2.2,-1.1],[4.2,-.6],[-.4,4.2]].forEach(([x,z],i)=>{const s=new T.Shape([[-.7,-.5],[.7,-.5],[0,.75]].map(p=>new T.Vector2(...p))),m=add(new T.ExtrudeGeometry(s,{depth:.1,bevelSize:.05,bevelThickness:.04}),'#d99a4e');m.rotation.set(-Math.PI/2,0,i*1.9);float(m,x,z,.08)});
[[-2.5,.1],[3.1,2.5]].forEach(([x,z])=>{const g=group();const w=add(sph(.62),'#fffdf8',0,0,0,g);w.scale.set(1,.55,1.2);const y=add(sph(.34),'#ffb31a',0,.24,0,g);y.scale.y=.45;float(g,x,z,.08)});
for(let i=0;i<14;i++){const a=i*2.4,r=2+(i%5)*.65,m=add(new T.TorusGeometry(.15,.06,8,14),i%2?'#5fae3c':'#a5d15f');m.rotation.x=Math.PI/2;float(m,Math.cos(a)*r,Math.sin(a)*r,.05)}
// 주인공 떡
const me=group(),bd=tk(me,1.9);const f=G.face(me,.37,.95,.42);
const ring=add(new T.RingGeometry(.75,1,40),glow('#ff1f0f',{transparent:true,opacity:.9}),0,.03,0,S,false);ring.rotation.x=-Math.PI/2;
const ripple=add(new T.RingGeometry(.5,.62,36),glow('#ffd0b0',{transparent:true,opacity:.6}),0,.02,0,S,false);ripple.rotation.x=-Math.PI/2;
const bub=[...Array(8)].map(()=>add(sph(.12,12),mat('#ff8a5c',{roughness:.2}),0,0,0,S,false));
// 젓가락과 국자
const ch=group(),st=[-1,1].map(s=>{const g=group(s*.3,0,0,ch),m=add(cyl(.17,.09,7,12),mat('#b8763a'),0,3.5,0,g);add(cyl(.175,.165,1.4,12),'#d93a26',0,6.3,0,g);return g});
const la=group(),bowl=add(new T.SphereGeometry(1.15,28,14,0,6.2832,Math.PI/2,Math.PI/2),steel,0,0,0,la);const lh=add(cyl(.12,.12,6.5,12),steel,-1.05,3,0,la);lh.rotation.z=.12;add(sph(.24),'#2b1512',-1.45,6.2,0,la);
const arrows=[0,1,2].map(i=>{const s=new T.Shape([[-.3,-.35],[0,0],[.3,-.35],[.3,-.05],[0,.35],[-.3,-.05]].map(p=>new T.Vector2(...p)));return add(new T.ShapeGeometry(s),glow('#1f4fd8',{side:2}),0,0,0,S,false)});
// 치즈 이불과 끓는 국물, 물 위로 떠가는 아이템 방울
const quilt=group(0,.04,0),cm=mat('#ffd447',{roughness:.35,transparent:true,opacity:.96});add(cyl(3.5,3.6,.16,48),cm,0,0,0,quilt);for(let i=0;i<11;i++){const a=i*.571,b=add(sph(.62,16),cm,Math.cos(a)*3.4,-.02,Math.sin(a)*3.4,quilt);b.scale.y=.2}quilt.visible=false;
const boils=[...Array(26)].map((_,i)=>{const m=add(sph(.26,12),mat('#ff7a48',{roughness:.2}),0,0,0,S,false);m.visible=false;return m});let hot=0,wrap=0,drift=[];
const wash=o=>S.remove(o.b);
function extras(dt){const B=G.items.active('boil'),C=G.items.active('cheese');hot+=((B?1:0)-hot)*Math.min(1,dt*3);wrap+=((C?1:0)-wrap)*Math.min(1,dt*7);
 quilt.visible=wrap>.03;quilt.scale.set(wrap,1,wrap);quilt.position.y=.04+Math.sin(G.clock*3)*.03;broth.material.emissive.set('#ff2a00').multiplyScalar(hot*(.45+.15*Math.sin(G.clock*14)));
 boils.forEach((m,i)=>{m.visible=hot>.05;if(!m.visible)return;const k=(G.clock*(1.6+i%4*.3)+i*.37)%1,a=i*2.4,q=1.3+(i*.618)%1*3.7;m.position.set(Math.cos(a)*q,k*.3-.05,Math.sin(a)*q);m.scale.setScalar(hot*Math.sin(k*3.14)*1.5+.01)});
 drift=drift.filter(o=>{o.x+=dt*3.9;o.b.position.set(o.x,.75+Math.sin(G.clock*5)*.12,.9);const hit=!G.out&&up()&&Math.abs(o.x)<.8;if(hit){G.spray(0,.8,.6,16,'#ffd447',5);G.items.take(o.k)}if(hit||o.x>7){wash(o);return false}return true})}
const float1=k=>{const o={k,x:-7,b:G.badge(k,1.8)};S.add(o.b);o.b.position.set(-7,.75,.9);drift.push(o)};
const P={y:.3,v:0,air:1,gasp:0,inv:0,lift:0,down:false};
const A={ph:'rest',tm:1.5,ty:'',fake:false,n:0,q:[],dir:1,hit:false,seen:{c:0,l:0}};let dodges=0;
const up=()=>P.y>-.55;
const air=()=>G.extra(`<div class="air" role="img" aria-label="남은 숨"><i style="width:${Math.round(P.air*50)*2}%"${P.air<.35?' class="low"':''}></i></div>`);
function start(ty,fake){A.ty=ty;A.fake=fake;A.ph='warn';A.len=A.tm=G.tut?1.7:Math.max(.55,1.25-G.t*.009)/G.D.sp*(fake?.8:1);A.hit=A.tang=false;A.dir=G.rand()<.5?1:-1;const k=ty=='chop'?'c':'l';if(G.tut||A.seen[k]++<3)G.say(ty=='chop'?'숨어!':'올라와!')}
function plan(){const r=G.rand();if(G.t>8&&r<.36)return[['ladle']];if(G.t>22&&r<.52)return[['chop',true],[G.rand()<.5?'ladle':'chop']];if(G.t>35&&r<.72)return[['chop'],['ladle']];return[['chop']]}
function safe(){dodges++;const p=G.items.active('boil')?60:30;if(!G.tut)G.score+=p;sfx.good();G.say('+'+p)}
function caught(){if(G.out||P.inv>0||A.hit)return;if(G.items.active('cheese')){if(!A.tang){A.tang=true;G.say('탱!');sfx.plop();G.shake=.2;G.spray(0,.4,0,10,'#ffd447',4)}return}A.hit=true;P.inv=1.6;P.lift=.8;G.spray(0,.3,0,16,'#e2371a',5);G.hurt(A.ty=='chop'?'잡혔다!':'건져졌다!')}
function ai(dt){A.tm-=dt;const rest=A.ph=='rest';ring.visible=A.ph=='warn'&&A.ty=='chop';arrows.forEach(a=>a.visible=A.ph=='warn'&&A.ty=='ladle');let cy=5.2,cx=2.6,open=.3,lx=-A.dir*8.5,ly=1.5;
 const a=1-cl(A.tm/A.len,0,1);
 if(A.ph=='rest'){if(A.tm<=0&&!G.tut){if(!A.q.length)A.q=plan();start(...A.q.shift())}}
 else if(A.ph=='warn'){if(A.ty=='chop'){cx=0;cy=3.6-a*.5+Math.sin(G.clock*26)*.07;open=.62;ring.scale.setScalar(1.7-a*.6);ring.material.opacity=.4+a*.6}else{lx=-A.dir*(6.2-a*1.6);ly=.3-a*.8;arrows.forEach((m,i)=>{m.position.set((i-1)*.9,.7+((G.clock*2.2+i*.2)%1)*.9,1.1)})}
  if(A.tm<=0){A.ph=A.fake?'fake':'go';A.tm=A.len=A.fake?.45:A.ty=='chop'?.14:.5;if(A.fake)G.say('페이크!');else G.hiss(500,2200,.2,.5)}}
 else if(A.ph=='fake'){cx=0;cy=3.1-Math.sin(a*3.14)*1.5;open=.62;if(A.tm<=0)done(true)}
 else if(A.ph=='go'){if(A.ty=='chop'){cx=0;cy=3.1*(1-a)-.35;open=.62;if(A.tm<=0){A.ph='grab';A.tm=A.len=G.t>28&&G.rand()<.35?.95:.35;sfx.thud()}}
  else{lx=-A.dir*(4.6-9.2*a);ly=-.75;if(Math.abs(lx)<1.2&&!up())caught();if(A.tm<=0)done()}}
 else if(A.ph=='grab'){cx=0;cy=-.35;open=.42-.12*Math.min(1,a*4);if(up())caught();if(A.hit)cy=-.1+Math.sin(cl(.8-P.lift,0,.8)/.8*3.14)*2;if(A.tm<=0&&(G.mp||P.lift<=0))done()}
 ch.position.lerp(new T.Vector3(cx,cy,0),A.ph=='go'||A.ph=='grab'?1:Math.min(1,dt*12));ch.rotation.z=-.12;st.forEach((g,i)=>{const s=i?1:-1;g.position.x=s*open;g.rotation.z=-s*.05});
 if(wrap>.5&&!rest&&A.ty=='chop')ch.position.y=Math.max(ch.position.y,1.5);if(wrap>.5)ly=Math.max(ly,.75);
 la.position.lerp(new T.Vector3(lx,ly,0),A.ph=='go'?1:Math.min(1,dt*9));la.visible=A.ty=='ladle'&&!rest||Math.abs(la.position.x)<8}
function done(fk){if(!A.hit&&!fk&&P.inv<=0&&!G.out)safe();A.n++;A.ph='rest';A.tm=A.q.length?.12:Math.max(.35,1.1-G.t*.011)/G.D.sp}
const bobbing=()=>fl.forEach(o=>{o.m.position.y=o.y+Math.sin(G.clock*2+o.p)*.05});
// 엔딩 그릇
const bw=group();add(new T.LatheGeometry([[0,0],[1.6,0],[2.6,.6],[3.1,1.5],[3.2,1.5],[2.7,.45],[1.7,-.12],[0,-.12]].map(p=>new T.Vector2(...p)),50),mat('#1f4fd8',{side:2,roughness:.35}),0,0,0,bw);add(cyl(2.65,2.4,.1,44),mat('#e2371a',{roughness:.2}),0,1,0,bw);
const top=[...Array(9)].map((_,i)=>{const g=group(0,0,0,bw);if(i<6){const m=tk(g,1.5);m.rotation.z=Math.PI/2;m.rotation.y=i*1.1}else if(i==6){const w=add(sph(.6),'#fffdf8',0,0,0,g);w.scale.y=.6;const y=add(sph(.34),'#ffb31a',0,.24,0,g);y.scale.y=.5}else{const m=add(rbox(1.2,.1,.9,.04),'#d99a4e',0,0,0,g);m.rotation.y=i}const a=i*2.4;g.userData.p=[Math.cos(a)*(i%2?1.7:1.1),Math.sin(a)*(i%2?1.55:1.1)];return g});
const cheese=[...Array(16)].map((_,i)=>add(rbox(.6,.08,.1,.03),'#ffe07a',0,0,0,bw));
G.ghosts((p,i)=>{const X=[-1.8,1.8,0,-3.4,3.4,-1.8,1.8][i],Z=[-1,-1,-2.2,-1.9,-1.9,-3.4,-3.4][i],g=group(X,.3,Z);const b=tk(g,1.9);b.material=white;G.face(g,.37,.95,.42);const c=ch.clone(),o=ring.clone();S.add(c,o);
 return{g,top:1.5,v0:[.3],draw(v){g.position.y=v[0]+Math.sin(G.clock*4+i)*.04;g.rotation.z=Math.sin(G.clock*2+i)*.06;const on=A.ty=='chop'&&A.ph!='rest';c.visible=on;c.position.copy(ch.position);c.position.x+=X;c.position.z+=Z;c.rotation.copy(ch.rotation);c.children.forEach((k,j)=>{k.position.copy(ch.children[j].position);k.rotation.copy(ch.children[j].rotation)});o.visible=ring.visible;o.scale.copy(ring.scale);o.position.set(X,.03,Z)},hide(){c.visible=o.visible=false}}},.85);
return{
 net:()=>[me.position.y],
 items:{cheese:{spawn:()=>float1('cheese'),start(){},end(){P.inv=Math.max(P.inv,.6)}},boil:{start(){G.hiss(700,2600,.9,.5)},end(){}},pepper:{spawn:()=>float1('pepper'),start(){G.spray(0,.9,.4,18,'#4a4038',4);P.air=Math.min(P.air,.6)}}},
 reset(){drift.forEach(wash);drift=[];hot=wrap=0;extras(0);Object.assign(P,{y:.3,v:0,air:1,gasp:0,inv:0,lift:0,down:false});Object.assign(A,{ph:'rest',tm:1.5,ty:'',q:[],hit:false,n:0,len:1,seen:{c:0,l:0}});dodges=0;bw.visible=false;me.visible=ch.visible=broth.visible=true;fl.forEach(o=>o.m.visible=true);ch.position.set(2.6,5.2,0);la.position.set(-9,1.5,0);la.visible=ring.visible=false;arrows.forEach(a=>a.visible=false);bub.forEach(b=>b.visible=false);air();me.rotation.set(0,0,0);me.position.set(0,.3,0)},
 idle(dt){bobbing();me.position.y=.3+Math.sin(G.clock*2)*.08;me.rotation.z=Math.sin(G.clock*1.5)*.08;f.mood(0);ring.visible=false;ripple.scale.setScalar(1+(G.clock%1.4)*.8);ripple.material.opacity=.6*(1-(G.clock%1.4)/1.4)},
 step(dt){bobbing();extras(dt);P.inv-=dt;const boil=G.items.active('boil'),pep=G.items.active('pepper');P.lift-=dt;P.gasp-=dt;const want=!G.out&&G.hold&&P.gasp<=0&&P.lift<=0;if(G.out)P.air=1;else if(want!=P.down){P.down=want;sfx.plop();G.spray(0,.1,0,6,'#ff6a40',2.6)}
  P.y+=((want?-1.75:.3)-P.y)*Math.min(1,dt*(want?15:13));
  if(!up()){P.air-=dt*.42*(boil?1.6:1)*(pep?1.8:1);if(P.air<=0){P.air=0;P.gasp=.9;G.say('푸하!')}}else P.air=Math.min(1,P.air+dt*.75);
  if(up()&&!G.tut&&!G.out)G.score+=dt*10*G.D.sp*(boil?2:1);ai(dt);if(G.mode!='play')return;if(!G.out)air();
  const l=P.lift>0?Math.sin(cl(.8-P.lift,0,.8)/.8*3.14)*2:0;me.position.set(0,P.y+l+Math.sin(G.clock*4)*.04,0);me.rotation.z=l?Math.sin(G.clock*30)*.15:Math.sin(G.clock*2)*.06;me.visible=!G.out&&!(P.inv>0&&Math.sin(G.clock*38)<-.2);f.mood(A.ph!='rest'||P.gasp>0?1:0);
  const u=G.clock%1.2/1.2;ripple.scale.setScalar(1+u*1.2);ripple.material.opacity=.6*(1-u);bub.forEach((b,i)=>{const k=(G.clock*1.6+i/8)%1;b.visible=!up();b.position.set(Math.cos(i*2.4)*.4,k*.25,Math.sin(i*2.4)*.4);b.scale.setScalar(Math.sin(k*3.14)*1.3+.01)})},
 endStart(){drift.forEach(wash);drift=[];quilt.visible=false;boils.forEach(b=>b.visible=false);broth.material.emissive.set('#000');G.rivals?.list.forEach(x=>x.hide());me.visible=true;ring.visible=la.visible=false;arrows.forEach(a=>a.visible=false);bub.forEach(b=>b.visible=false);G.say('으악!')},
 ending(t){bobbing();const u=ease(seg(t,0,.8)),d=ease(seg(t,1,1.6));bw.visible=t>.4;bw.position.set(0,.9+(1-ease(seg(t,.4,1)))*-4,1.5);
  ch.visible=t<1.8;ch.position.set(0,u*4.6-.2-d*2+seg(t,1.5,1.8)*5,1.5*d);me.position.set(0,.3+u*4.4-d*2.1,1.5*d);me.rotation.set(-.35*d,0,0);st.forEach((g,i)=>g.position.x=(i?1:-1)*.36);
  top.forEach((g,i)=>{const k=ease(seg(t,1+i*.09,1.45+i*.09));g.visible=k>0;g.position.set(g.userData.p[0],1.12+(1-k)*5,g.userData.p[1])});
  cheese.forEach((c,i)=>{const k=seg(t,2.2+i*.04,2.6+i*.04),a=i*2.4,r=.7+(i%4)*.4;c.visible=k>0;c.position.set(Math.cos(a)*r,1.55-r*.12+(1-k*k)*4,Math.sin(a)*r);c.rotation.y=i*1.3});
  if(t>1.6)me.position.y=2.95+Math.sin(G.clock*3)*.03;f.mood(t>2.2?2:1);if(t>3&&this.w!=G.t){this.w=G.t;sfx.win();G.say('떡볶이 완성!')}},
 camera(m){const w=G.wide;if(m=='end'||m=='over'){const k=Math.min(w,1.65);return[0,2+5.2*k,1.5+5.6*k,0,1.9,1.5]}return[0,5.4*w,7.8*w,0,.9,0]},
 stat:()=>`${dodges}번 숨기 성공`,P,A,
 bot(){const w=A.ph=='warn'||A.ph=='go'||A.ph=='grab';return{hold:w&&A.ty=='chop'&&(A.ph!='warn'||A.tm<.3)}},
 tut:[{text:'화면(또는 스페이스)을 꾹 눌러 국물 속에 숨어 보세요.',hand:'hold',begin(){this.t=0},done(dt){if(!up())this.t+=dt;return this.t>.7}},
  {text:'손을 떼면 올라와요. 물 위에 있어야 숨도 차고 점수도 올라요.',hand:'',begin(){this.t=0},done(dt){this.t=up()?this.t+dt:0;return this.t>1}},
  {text:'빨간 원이 뜨면 젓가락이 와요. 꾹 눌러서 숨으세요!',hand:'hold',begin(){A.ph='rest';P.inv=0;this.n=A.n;start('chop')},done(){return A.n==this.n?false:G.failed?'retry':true}},
  {text:'파란 화살표가 뜨면 국자가 와요. 이번엔 물 위에 있으세요!',hand:'',begin(){A.ph='rest';P.inv=0;this.n=A.n;start('ladle')},done(){return A.n==this.n?false:G.failed?'retry':true}}]};
});
