import {tr,SIGN} from '../../js/lang.js';
import {createGame,cl,rnd,seg,ease,T} from '../../js/kit.js';
import {createParts,st,rgb,blend} from '../../js/parts.js';
import {createLiving} from '../../js/living.js';
import {createCrowd} from '../../js/crowd.js';
import {outfit,dressed} from '../../js/suit.js';
const def={id:'kimbap',title:tr('김밥 말이 런'),bg:'#0f6e63',ground:'#c9b070',rich:true,film:{foc:[30,70],soft:.6,dark:'#eef6ff',light:'#fff8ea',glow:.5},times:[{at:40,bg:'#8a3324',sun:'#ffd9a8',sky:'#ffd0b0'},{at:80,bg:'#2c3a86',sun:'#ffe6c0',k:.9,sky:'#b8c8ff'},{at:120,bg:'#7a3f86',sun:'#ffd6e6',sky:'#ffd0f0'}],multi:{limit:90},lives:3,life:['#fffdf5','#d9e6cf','50%'],endLen:4.6,camSpeed:9,
 how:[tr('좌우로 움직여 재료를 모아요.'),tr('다섯 가지를 다 모으면 김밥 한 줄!'),tr('고추, 와사비, 칼은 피하세요.')],
 ranks:[[0,tr('꼬마김밥')],[800,tr('야채김밥')],[2200,tr('참치김밥')],[4500,tr('돈가스김밥')],[8000,tr('왕김밥')],[13000,tr('전설의 김밥 장인')]]};
const KIND=[[tr('당근'),'#ff8a2b'],[tr('단무지'),'#ffdc3a'],[tr('시금치'),'#3f9b3f'],[tr('햄'),'#ff9aa8'],[tr('우엉'),'#a8703c']];
export const mount=(root,env)=>createGame(root,env,def,G=>{
const {S,add,group,mat,box,cyl,sph,rbox,tex,sfx}=G,K=createParts(G,'kimbap'),{L,food,wet,steel,lathe,lump,stalk,many,proto,M:X}=K;L?.reach(1.5);S.fog=new T.Fog(def.bg,32,62);const V=createLiving(G,K);G.live=dt=>V.live(dt);
// 김발: 대나무 살과 그것을 엮은 실. 살 여섯 개를 한 묶음으로 되풀이해서 굴러간다
const GAPZ=.46,PER=GAPZ*6,NS=138,road=group(0,0,0),cane=food('#fff',{map:K.pic(384,96,(u,v)=>{const k=.86+K.n3(v,u,4)*.22-st(.66,.8,K.n2(u*3,v,2))*.16-(1-st(0,.012,Math.abs((u*3+Math.floor(v*4)*.31)%1-.5)))*.3;return[255*k,253*k,246*k]}),roughness:.42});
{const g=new T.CylinderGeometry(.215,.215,7,8,1,true);g.rotateZ(Math.PI/2);const im=many(g,cane,[...Array(NS)].map((_,i)=>[Math.sin(i%6*2.6)*.05,-.12,8-i*GAPZ]),road,false),c=new T.Color();for(let i=0;i<NS;i++)im.setColorAt(i,c.set(['#ecd08a','#dfbd70','#e8c97e','#d8b365','#f0d694','#e2c277'][i%6]));
 const t=new T.TorusGeometry(.235,.035,4,6,Math.PI);t.rotateY(Math.PI/2);many(t,food('#c8432c',{roughness:.8}),[...Array(NS)].flatMap((_,i)=>[-2.95,-1.05,1.05,2.95].map(x=>[x+(i%2?.045:-.045),-.12,8-i*GAPZ])),road,false)}
add(box(7.3,.4,64),food('#8f6a34',{roughness:.8}),0,-.44,-20,S,false);
// 옻칠한 나무 식탁
const TP=8,tbm=wet('#0f7d6e',.38,.55,{map:K.pic(512,768,(u,v)=>{const k=.82+K.n3(u,v,3)*.2-st(.6,.78,K.n1(u*3,v*.5,3))*.12,l=Math.abs((u*2+.01)%1-.01)<.01;return[250,250,250].map(x=>x*(l?.5:k))},30,90/TP),envMapIntensity:.7}),tb=add(new T.PlaneGeometry(120,90),tbm,0,-.6,-30,S,false);tb.rotation.x=-Math.PI/2;if(L)tbm.defines.MIRROR='.3';if(L)for(const q of[-1,1]){const m=K.shade(q*3.9,-.585,-20,1,.5);m.scale.set(1.3,34,1)}
// 오래 달리면 식탁이 바뀐다: 청록 옻칠, 붉은 옻칠, 남색, 보라
const CLOTH=['#0f7d6e','#b8402c','#2c4aa8','#8f479c'].map(c=>new T.Color(c));const table=t=>{const k=cl(t/40,0,3),i=Math.floor(k);tbm.color.copy(CLOTH[i]).lerp(CLOTH[Math.min(3,i+1)],ease(seg(k-i,.78,1)))};
// 식탁에 흩어진 밥알과 깨, 길가에서 구경하는 손님들
const LP=21.6,litter=group(0,-.57,0),crowd=G.crowd=createCrowd(G,['tofu','egg','shrimp','mandu','tteok','tok','fridge','pancake'].map((id,i)=>[id,(i%2?1:-1)*(4.55+i%3*.12),-.58,0,(i%2?-1:1)*.75,.72]),{shadow:!!L});crowd.all.forEach((f,i)=>f.z=-i*8.1-3);
{const at=(n,s)=>[...Array(n)].flatMap((_,i)=>{const h=q=>Math.abs(Math.sin(i*12.9898+q+s)*43758.5453)%1,a=h(1),b=h(78),x=(i%2?1:-1)*(3.75+a*a*4),z=-b*LP;return[0,1,2,3].map(k=>[x,.05,z+LP-k*LP,i%2*.3,i*2.1,Math.PI/2*(i%3?1:.8),1])});
 const rg=new T.CapsuleGeometry(.055,.13,4,8);many(rg,wet('#fffdf4',.35,.5),at(70,.3),litter,!!L);K.sesame(at(60,.7).map(q=>[q[0],q[1]-.02,q[2],1.1]),litter)}
// 양옆을 지나가는 접시와 잔
const slice1=(g,x,y,z,c,k=1)=>{const o=group(x,y,z,g);o.scale.setScalar(k);const p=o;add(cyl(.46,.46,.36,20),X.noriM,0,0,0,p);add(cyl(.41,.41,.375,20),X.rice,0,0,0,p);[0,1,2,3,4].forEach(i=>{const a=i*1.257+c;add(i==2?lump(sph(.13,7),.1,9):box(.16,.1,.16),X.fill[i],Math.cos(a)*.19,.15,Math.sin(a)*.19,p,false)});return o};
X.noriM=food('#1d3a28',{roughness:.5,bumpMap:X.noriB(),bumpScale:1.4});X.rice=food('#fffdf4',{roughness:.6,bumpMap:X.crumb,bumpScale:3});X.fill=[wet('#ff8420',.4,.4),wet('#ffd92e',.25,.8),food('#3b8c36',{roughness:.6}),wet('#ff9aa8',.4,.4),wet('#8f5a2c',.3,.7)];
const SIDE=[
 // 된장국
 g=>{K.bowl(1.15,1.05,'#8e1f18',g);add(cyl(.98,.95,.04,40),wet('#c98a34',.12,1,L?{map:K.pic(128,128,(u,v)=>blend(rgb('#ffffff'),rgb('#c9a070'),st(.35,.7,K.n1(u,v,4))))}:{}),0,.84,0,g,false);[[.3,.2],[-.35,.3],[0,-.4]].forEach(([x,z],i)=>add(rbox(.32,.24,.32,.05),food('#fffaf0'),x,.88,z,g).rotation.y=i);g.userData.hot=1;K.rings([[.05,.86,.1,.2,0,.1,.9],[-.1,.86,-.05,0,0,.2,.8],[.55,.86,-.2,.1,0,0,.9],[-.5,.86,-.25,0,0,.1,.8],[.3,.86,.6,0,0,0,.8]],g)},
 // 김밥 접시
 g=>{K.dish(1.6,g);for(let i=0;i<6;i++){const a=i*1.047;slice1(g,Math.cos(a)*.88,.36,Math.sin(a)*.88,i)}slice1(g,0,.44,0,1);K.sesame([...Array(16)].map((_,i)=>[Math.cos(i*2.4)*(.4+i%4*.24),.56,Math.sin(i*2.4)*(.4+i%4*.24),.8]),g)},
 // 단무지 접시
 g=>{K.dish(1.35,g,'#e2543a');const d=wet('#ffdc33',.18);for(let i=0;i<7;i++){const m=add(new T.CylinderGeometry(.5,.5,.1,26,1,false,0,Math.PI),d,-.62+i*.2,.36+i%2*.02,.05,g);m.rotation.set(.35,Math.PI/2,.9,'YXZ')}K.sesame([[-.3,.75,.1],[.2,.72,-.1],[.5,.7,.15]],g)},
 // 찻잔
 g=>{add(lathe([[0,0],[.5,0],[.55,.1],[.72,.5],[.75,1.25],[.7,1.28],[.66,1.2],[.62,.6],[0,.5]],40),wet('#f3ead6',.25,1,{side:2}),0,0,0,g);add(cyl(.655,.65,.03,32),wet('#9db24a',.08),0,1.08,0,g,false);const t=add(new T.TorusGeometry(.755,.03,6,44),wet('#2f5fe0'),0,1.02,0,g,false);t.rotation.x=Math.PI/2},
 // 김치와 콩나물이 담긴 종지
 g=>{[[-.75,0,0],[.75,.1,1]].forEach(([x,z,k])=>{const b=group(x,0,z,g);K.bowl(.78,.5,k?'#fffaf2':'#e8573f',b);for(let i=0;i<14;i++){const a=i*2.4,q=(i%4)*.13,m=add(k?stalk([[-.26,0,0],[0,.08,.05],[.24,.02,0]],.045,u=>u>.9?2.4:1,8,6):lump(rbox(.36,.07,.24,.03),.14,6,i),k?wet('#fff3c8',.35,.6):wet(i%3?'#d8341c':'#f3a27a',.2),Math.cos(a)*q,.42+i%3*.05,Math.sin(a)*q,b);m.rotation.set(i*.4,a,i%2*.4)}K.sesame([[0,.56,0],[.2,.53,.1],[-.2,.54,-.1]],b)})},
 // 간장 종지와 젓가락
 g=>{g.add(K.prop.sauce());const w=wet('#8e2a1c',.3);[0,1].forEach(i=>{const c=add(cyl(.075,.04,3.4,12),w,1.5+i*.2,.2,.2,g);c.rotation.set(Math.PI/2-.03,0,.08+i*.05)});add(rbox(.75,.18,.28,.08),wet('#fffaf2',.2),1.6,.09,-.9,g)}].map(f=>proto(f));
const side=[...Array(18)].map((_,i)=>{const k=i%6,g=group();g.add(SIDE[k]());if(k==0)V.steam(g,0,.9,0,{n:5,r:.9,h:2.4,o:.42,w:.5});if(k==3)V.steam(g,0,1.1,0,{n:4,r:.6,h:1.8,o:.4,w:.25});g.position.set((i%2?1:-1)*rnd(5.5,6.5),-.58,-i*3.6);g.rotation.y=i%6==5?rnd(-.5,.5):rnd(0,6);S.add(g);if(L)L.shade(0,.012,0,2,.6,g);return g});
V.motes(S,0,3.5,-9,[12,6,22],24);
let got=[],all=[],rolls=0,n=0;
const cap=tex(512,512,()=>{});
// 밥알은 한 번만 그려 두고, 속재료만 그때그때 얹는다
const riceC=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#132318';g.fillRect(0,0,512,512);g.fillStyle='#f1ebdc';g.beginPath();g.arc(256,256,232,0,7);g.fill();for(let i=0;i<520;i++){const a=i*2.39996,r=Math.sqrt(i/520)*224,x=256+Math.cos(a)*r,y=256+Math.sin(a)*r,t=i*1.7;g.fillStyle='#cfc4ab';g.beginPath();g.ellipse(x+2,y+3,14,6.5,t,0,7);g.fill();g.fillStyle=i%5?'#fffef8':'#f8f2e4';g.beginPath();g.ellipse(x,y,13,6,t,0,7);g.fill();g.fillStyle='#ffffff';g.beginPath();g.ellipse(x-1,y-2,7,2,t,0,7);g.fill()}return c})();
const FILL=[
 g=>{for(const[x,y]of[[-22,-20],[4,-24],[-18,6],[8,3]]){g.fillStyle='#d9600c';g.beginPath();g.roundRect(x-2,y,24,25,5);g.fill();g.fillStyle='#ff8d2c';g.beginPath();g.roundRect(x-2,y-1,21,21,5);g.fill();g.fillStyle='#ffb35c';g.fillRect(x+2,y+2,11,3)}},
 g=>{g.fillStyle='#d9a800';g.beginPath();g.roundRect(-31,-31,64,64,12);g.fill();g.fillStyle='#ffdd36';g.beginPath();g.roundRect(-31,-32,60,60,12);g.fill();g.fillStyle='#fff29a';g.beginPath();g.roundRect(-23,-25,42,11,5);g.fill()},
 g=>{for(let i=0;i<13;i++){const a=i*2.4,r=i*2.1;g.fillStyle=['#256a2b','#3f9b3f','#5bb552'][i%3];g.beginPath();g.ellipse(Math.cos(a)*r,Math.sin(a)*r,15,8,a,0,7);g.fill()}},
 g=>{g.fillStyle='#d9667a';g.beginPath();g.roundRect(-33,-30,68,64,8);g.fill();g.fillStyle='#ff9fae';g.beginPath();g.roundRect(-33,-32,64,60,8);g.fill();g.fillStyle='#ffd0d6';for(let i=0;i<9;i++){g.beginPath();g.arc(-24+i*17%50,-22+i*23%44,2+i%3*1.4,0,7);g.fill()}},
 g=>{for(let i=0;i<6;i++){const a=i*1.047,r=i?20:0;g.fillStyle='#5c3414';g.beginPath();g.arc(Math.cos(a)*r+1,Math.sin(a)*r+2,13,0,7);g.fill();g.fillStyle='#a56a34';g.beginPath();g.arc(Math.cos(a)*r,Math.sin(a)*r,11,0,7);g.fill();g.fillStyle='#d9a467';g.beginPath();g.arc(Math.cos(a)*r-2,Math.sin(a)*r-3,4,0,7);g.fill()}}];
function draw(list){cap.redraw(g=>{g.setTransform(1,0,0,1,0,0);g.drawImage(riceC,0,0);const N=list.slice(-9);N.forEach((k,i)=>{const a=i/N.length*6.283,r=N.length<2?0:N.length>5?104:74;g.setTransform(1,0,0,1,256+Math.cos(a)*r,256+Math.sin(a)*r);g.rotate(a);g.fillStyle='#4a3a1e44';g.beginPath();g.ellipse(4,7,40,38,0,0,7);g.fill();FILL[k](g)});g.setTransform(1,0,0,1,0,0)})}
const gold=new T.Color('#ffc53d'),nori=wet('#1d3527',.42,.35,{map:X.noriMap(),bumpMap:X.noriB(),bumpScale:1.6}),capM=food('#fff',{map:cap,roughness:.55,...(L?{bumpMap:X.crumb,bumpScale:1.5}:{})}),roll=(r,h)=>{const c=cyl(r,r,h,36);c.rotateZ(Math.PI/2);return c};
const me=group(0,.6,0),spin=group(0,0,0,me),body=add(roll(.6,1.5),[nori,capM,capM],0,0,0,spin);
add(rbox(1.5,.035,.2,.015),X.noriM,0,.6,0,spin,false).rotation.x=.12;K.sesame([...Array(30)].map((_,i)=>{const a=i*2.4+Math.sin(i*7)*.9;return[-.62+((i*i*.37+i*.21)%1)*1.24,Math.cos(a)*.61,Math.sin(a)*.61,.75]}),spin);
const white=f=>[-1,1].forEach(s=>{const e=add(sph(.15,18),G.glow('#fffdf5'),s*.26,.005,-.035,f.g,false);e.scale.z=.3}),fc=G.face(me,.62,.85,.05);white(fc);
// 스킨의 모자는 구르지 않고 얼굴과 함께 있다
const wear=(g,id)=>{const o=outfit(id);if(o){o.root.scale.setScalar(.56);g.add(o.root)}};wear(me,dressed('kimbap'));
const P={x:0,tx:0,inv:0,sq:0};
// 참기름 질주: dash 0~1로 부드럽게 붙고 떨어진다. 함께 하기에서는 길이 모두 같아야 해서 실제 속도 대신 느낌만 빨라진다
let dash=0,broke=0,gift=[],puff=0,traps=0,mid=0,gap=8,big=false;const lines=[...Array(16)].map((_,i)=>{const m=add(box(.07,.07,3.2),G.glow('#fff3c4',{transparent:true,opacity:0}),(i%2?1:-1)*rnd(1.2,4.6),rnd(.3,3.4),-i*3.4,S,false);m.visible=false;return m});
let obs=[],dist=0,nextD=0,speed=8,tutSpawn=null;
const blade=(()=>{const q=new T.Shape();q.moveTo(-1.05,1.28);q.lineTo(1.05,1.3);q.lineTo(1.05,.1);q.quadraticCurveTo(1.03,.0,.9,0);q.quadraticCurveTo(-.3,-.02,-.8,.2);q.quadraticCurveTo(-1.06,.4,-1.05,1.28);const g=new T.ExtrudeGeometry(q,{depth:.05,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:10}),e=new T.Shape();e.moveTo(1.03,.17);e.lineTo(1.03,.04);e.quadraticCurveTo(1,.015,.9,.015);e.quadraticCurveTo(-.3,0,-.8,.215);e.quadraticCurveTo(-.95,.3,-1,.5);e.quadraticCurveTo(-.6,.24,-.2,.2);e.lineTo(1.03,.17);const ed=new T.ExtrudeGeometry(e,{depth:.1,bevelEnabled:false});ed.translate(0,0,-.025);return proto(p=>{add(g,steel(.2),0,0,0,p);add(ed,steel(.12,{color:'#ffffff'}),0,0,0,p)})})();
const grip=proto(p=>{const w=food('#5a2c18',{roughness:.45,map:X.grain()});const h=add(stalk([[0,0,0],[.5,.02,0],[1.1,-.02,0],[1.35,-.1,0]],.19,u=>.86+Math.sin(u*6)*.1+(u>.95?-.3:0),14,14),w,0,0,0,p);h.scale.z=.7;add(sph(.13,12),w,1.34,-.1,0,p).scale.z=.7;add(rbox(.16,.42,.2,.04),steel(.2),0,0,0,p);[.3,.65,1].forEach(x=>{const c=add(cyl(.04,.04,.29,10),steel(.15,{color:'#f0d48a'}),x,.01,0,p,false);c.rotation.x=Math.PI/2})});
// 줄기가 있는 시금치 잎
const leafG=(()=>{const g=new T.PlaneGeometry(.62,.9,6,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=p.getY(i)/.9+.5,x=p.getX(i)*Math.pow(Math.sin(Math.min(1,v*.92+.08)*3.1),.75);p.setXYZ(i,x,v*.9,Math.abs(x)*.45+Math.sin(v*3)*.12+Math.sin(v*14+x*9)*.02)}g.computeVertexNormals();return g})();
const FOOD=[
 g=>{const c=X.fill[0];[[0,-.12,-.12],[0,-.1,.14],[0,.1,-.02],[.04,.12,.22],[-.05,.1,-.24]].forEach(([x,y,z],i)=>{const m=add(rbox(1.35-i%2*.1,.21,.21,.045),c,x,y,z,g);m.rotation.set(i*.4,Math.sin(i*2)*.09,Math.sin(i*3)*.05)})},
 g=>{const m=add(rbox(1.4,.44,.44,.1),wet('#ffd92e',.15,1,L?{map:K.pic(64,64,(u,v)=>blend([255,255,255],[255,226,150],st(.4,.8,K.n1(u,v,3))))}:{}),0,0,0,g);m.rotation.x=.4},
 g=>{const lf=food('#fff',{side:2,roughness:.55,map:K.pic(128,128,(u,v)=>{const x=Math.abs(u-.5),q=x<.022+.02*(1-v)||Math.abs(((v-x*1.1)*7)%1-.5)<.05;return blend(blend(rgb('#2f8332'),rgb('#4dac47'),K.n1(u,v,3)),rgb('#a9d883'),q?.7:0)})}),sm=wet('#a9d67a',.4);for(let i=0;i<7;i++){const a=(i-3)*.33,l=add(leafG,lf,(i-3)*.12,-.16+i%2*.06,Math.sin(i*2)*.14,g);l.rotation.set(-.25+i%3*.25,0,-a);l.scale.setScalar(.92+i%3*.1);add(stalk([[0,-.42,0],[.02,-.2,0],[(i-3)*.03,.04,0]],.035,()=>1,5,6),sm,(i-3)*.1,-.12,Math.sin(i*2)*.14,g)}add(new T.TorusGeometry(.2,.035,6,20),wet('#ffcf33'),0,-.36,0,g).rotation.x=Math.PI/2},
 g=>{const m=add(rbox(1.36,.46,.46,.07),wet('#fff',.35,.5,{map:K.pic(128,128,(u,v)=>blend(blend(rgb('#ff96a6'),rgb('#f4788c'),K.n1(u,v,3)),rgb('#ffe3e2'),st(.63,.74,K.n2(u,v,2))*.9))}),0,0,0,g);m.rotation.x=.35},
 g=>{for(let i=0;i<7;i++){const y=(i%3-1)*.15,z=((i>>1)%3-1)*.15,k=Math.sin(i*2)*.07;add(stalk([[-.66,y+k,z],[-.2,y-k,z+.03],[.25,y+k,z-.03],[.66,y-k,z]],.075,()=>1,6,6),X.fill[4],0,0,0,g)}K.sesame([[-.3,.24,0],[.1,.24,.1],[.35,.22,-.1],[-.05,.22,-.14]],g)}].map(f=>proto(f));
const chiliT=proto(g=>{const r=wet('#dc1f14',.15),q=wet('#4f9438',.35);for(let i=0;i<3;i++){const h=group((i-1)*.5,0,(i%2)*.2,g);h.rotation.z=(1-i)*.2;h.rotation.y=i;add(stalk([[0,.1,0],[0,.55,0],[.05,1.05,0],[.24,1.6,0]],.27,u=>Math.pow(Math.max(0,1-u),.55)*(.75+.5*Math.sin(Math.min(1,u*4)*1.57)*.6),20,14),r,0,0,0,h);add(lathe([[0,.2],[.2,.17],[.27,.08],[.2,0],[.07,-.06],[.05,-.3],[0,-.31]],14),q,0,.02,0,h)}});
const wasT=proto(g=>{const m=wet('#93cf3f',.35,.5,{bumpMap:X.crumb,bumpScale:1.6}),w=lathe([[0,0],[.78,0],[.84,.14],[.78,.34],[.6,.48],[.66,.6],[.6,.78],[.4,.9],[.42,1.02],[.32,1.18],[.12,1.34],[0,1.46]],36),p=w.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),k=1+Math.sin(a*2+y*6)*.07;p.setXYZ(i,x*k+y*y*.08,y+Math.sin(a+y*2)*.05*Math.min(1,y*3),z*k)}w.computeVertexNormals();add(w,m,0,0,0,g)});
// 참기름 병
const oil=(()=>{const g=new T.Group(),gl=wet('#a4540f',.08,1,{emissive:'#7a3a00',emissiveIntensity:.4}),lab=tex(256,128,g=>{g.fillStyle='#fff0c9';g.fillRect(0,0,256,128);g.fillStyle='#e3301d';g.font=`54px ${SIGN},sans-serif`;g.textAlign='center';g.fillText(tr('참기름'),128,84)});
 add(new T.LatheGeometry([[0,0],[.42,0],[.46,.06],[.46,.85],[.4,1.02],[.17,1.2],[.15,1.5],[0,1.5]].map(p=>new T.Vector2(...p)),40),gl,0,0,0,g);const l=add(cyl(.472,.472,.5,32),mat('#fff',{map:lab}),0,.5,0,g,false);l.rotation.y=Math.PI;add(lathe([[.2,-.12],[.21,.08],[.17,.13],[0,.13]],28),wet('#ffcf33',.2),0,1.55,0,g);g.scale.setScalar(1.15);return g})();
const shine=new T.CircleGeometry(1.15,36),shineM=G.glow('#ffd75e',{transparent:true,opacity:.6,depthWrite:false});
function spawn(ty,x,k,z=-46){const g=group(x,0,z),o={ty,x,k,g,z,done:false};
 if(ty=='oil'){o.b=oil.clone();g.add(o.b);const s=add(shine,shineM,0,.03,0,g,false);s.rotation.x=-Math.PI/2}
 if(ty=='food'){const f=FOOD[k]();f.position.y=.68;g.add(f)}
 if(ty=='chili')g.add(chiliT());
 if(ty=='was')g.add(wasT());
 if(L&&ty!='gift')L.shade(0,.13,0,ty=='food'?.95:1.15,.5,g);
 if(ty=='gift'){o.b=G.badge(k,1.9);o.b.position.y=1.1;g.add(o.b)}
 // 큰 칼: 두 칸을 막고 계속 내리친다
 if(ty=='big'){o.b=group(0,2,0,g);const q=blade(),h=grip(),e=Math.sign(x)||1;q.scale.set(1.9*e,1.7,1.6);h.position.set(e*2.02,1.7,.05);h.scale.set(e*1.35,1.35,1.5);o.b.add(q,h);add(box(4,.02,.35),G.glow('#ff1f0f'),0,.14,0,g,false);o.ph=0}
 if(ty=='knife'){o.b=group(0,2,0,g);const h=grip();h.position.set(1.07,1.06,.03);o.b.add(blade(),h);o.ph=G.rnd(0,3);const mk=add(box(2.1,.02,.2),G.glow('#ff1f0f'),0,.14,0,g,false)}
 obs.push(o);return o}
const nice=o=>o.ty=='food'||o.ty=='oil'||o.ty=='gift';
const kill=o=>S.remove(o.g);
let rowN=0;
function row(){gap=Math.max(8,7+speed*.28);mid=1;
 if(G.items.active('rain')){gap=3.6;mid=0;for(const x of[-2.1,0,2.1])spawn('food',x,Math.floor(G.rnd(0,5)));return}
 if(big){big=false;gap=11;mid=0;const s=G.rand()<.5?1:-1;spawn('big',s*1.1,0);spawn('food',-s*2.1,Math.floor(G.rnd(0,5)));return}
 const L=[-2.1,0,2.1];for(let i=2;i;i--){const j=Math.floor(G.rand()*(i+1));[L[i],L[j]]=[L[j],L[i]]}const h=G.t<6?1:G.rand()<Math.min(.7,.25+G.t*.008)?2:1,miss=G.mp?[rowN++%5]:[0,1,2,3,4].filter(k=>!got.includes(k)),r=G.rand();
 const k=miss.length&&G.rand()<.6?miss[Math.floor(G.rand()*miss.length)]:Math.floor(G.rnd(0,5));const it=gift.shift();if(it=='oil')spawn('oil',L[0],0);else if(it)spawn('gift',L[0],it);else spawn('food',L[0],k);
 for(let i=0;i<h;i++)if(i||r<.85)spawn(G.t>15&&G.rand()<.35?'knife':G.rand()<.5?'chili':'was',L[i+1])}
const glowUp=k=>{nori.emissive.set('#ffb21f').multiplyScalar(k*.75);nori.color.set('#1d3527').lerp(gold,k);lines.forEach(l=>{l.visible=k>.05;l.material.opacity=k*.75})};
const smash=o=>{o.done=true;broke++;const p=Math.min(50,5+broke*5);if(!G.tut)G.score+=p;G.say('+'+p);o.fly={x:(o.x-P.x||rnd(-1,1))*3+rnd(-2,2),y:rnd(8,12),z:-rnd(10,20),r:rnd(-9,9)};G.shake=Math.max(G.shake,.22);sfx.thud();G.tone(300+Math.min(broke,10)*70,700+Math.min(broke,10)*90,.14,.25,'triangle');G.spray(o.x,.8,0,14,o.ty=='was'?'#8cc63f':o.ty=='chili'?'#ff5a3d':'#ffe08a',7)};
const slots=()=>G.extra('<div class="slots">'+KIND.map((k,i)=>`<b style="--c:${k[1]}"${got.includes(i)?' class="on"':''}>${k[0]}</b>`).join('')+'</div>');
// 엔딩
const fin=group(),board=add(rbox(8,.4,4.4,.15),X.wood('#f0bd78',.5),0,.2,0,fin),dish=group(0,.42,0,fin);K.dish(3.1,dish);
const sl=[...Array(7)].map((_,i)=>add(roll(.95,.5),[nori,capM,capM],0,0,0,fin)),sg=K.sesame([...Array(30)].map((_,i)=>[Math.cos(i*2.4)*(.5+i%5*.5),.02,Math.sin(i*2.4)*(.5+i%5*.5),1.1]),fin);sg.position.y=.75;
const kn=group(0,0,0,fin);{const b=blade(),h=grip();b.rotation.y=h.rotation.y=-Math.PI/2;b.scale.set(1.5,1.2,1);h.position.set(.03,1.1,1.6);h.scale.setScalar(1.3);kn.add(b,h)}
let cuts=0;
G.ghosts((p,i)=>{const g=group(0,.6,0),s=group(0,0,0,g);add(roll(.6,1.5),[mat('#1d3527',{roughness:.5}),mat('#fffdf5'),mat('#fffdf5')],0,0,0,s);add(box(1.5,.05,.12),'#35553f',0,.6,0,s);white(G.face(g,.62,.85,.05));wear(g,p.suit('kimbap'));const skin=s.children[0];let x=0,base;return{g,top:1.35+i%4*.45,v0:[0,0,0],draw(v,dt){const q=cl(v[2]||0,0,1);const sk=skin.material[0];base??=sk.color.clone();sk.emissive.set('#ffb21f').multiplyScalar(q*.8);sk.color.copy(base).lerp(gold,q);const k=(1+Math.min(v[1],20)*.012)*(.97-i*.012);g.scale.setScalar(k);g.position.set(v[0],.6*k,0);g.rotation.z=cl((x-v[0])*1.6,-.4,.4);x=v[0];if(G.mp.time()>0)s.rotation.x-=speed*dt/.6}}},.8);
fc.mine=true;return{far:()=>G.t/75,hero:()=>[P.x,.7,0,0,3.6],
 reset(){obs.forEach(kill);obs=[];got=[];all=[];rolls=n=0;dist=0;nextD=0;speed=8*G.D.sp;Object.assign(P,{x:0,tx:0,inv:0,sq:0});draw([]);slots();dash=broke=traps=0;gift=[];big=false;glowUp(0);table(0);me.visible=true;me.scale.setScalar(1);fin.visible=false;road.visible=true;tutSpawn=null},
 idle(dt){this.scroll(5*dt);P.x=Math.sin(G.clock)*1.4;me.position.set(P.x,.6,0);spin.rotation.x-=8*dt;fc.mood(0)},
 scroll(d){road.position.z=(road.position.z+d)%PER;litter.position.z=(litter.position.z+d)%LP;crowd.all.forEach(f=>{f.z+=d;if(f.z>9)f.z-=64.8;f.g.position.z=f.z});for(const t of[tbm.map])t.offset.y=(t.offset.y+d/TP)%1;side.forEach(g=>{g.position.z+=d;if(g.position.z>10)g.position.z-=64.8})},
 net:()=>[P.x,n,dash],
 items:{rain:{start(){nextD=Math.min(nextD,2)},end(){big=true;if(!G.out)G.say(tr('큰 칼 조심!'))}},trap:{spawn(){gift.push('trap')},start(){traps=3}},oil:{spawn(){gift.push('oil')},start(){broke=0;P.sq=.4},end(){P.inv=Math.max(P.inv,1.1)}}},
 step(dt){if(G.out){P.inv=9;const v=G.mp.sample(G.mp.leader());if(v)P.tx=v[0]}speed=G.tut?7:Math.min(20,(8.5+G.t*.085)*G.D.sp);const D=G.items.active('oil');dash+=((D?1:0)-dash)*Math.min(1,dt*(D?9:5));if(dash<.01)dash=0;glowUp(dash*(.8+.2*Math.sin(G.clock*22)));table(G.t);if(G.film)G.film.rush=dash;if(!G.mp)speed*=1+dash*.8;const d=speed*dt;dist+=d;this.scroll(d);P.inv-=dt;
  if(dash){for(const l of lines){l.position.z+=(speed+26)*dt;if(l.position.z>8){l.position.z-=54;l.position.x=P.x+(Math.random()<.5?-1:1)*rnd(1.3,4.6)}}if(D&&(puff-=dt)<0){puff=.045;G.spray(P.x+rnd(-.6,.6),.3,.7,2,'#ffd34d',3)}}
  if(!G.out)P.tx=cl(P.tx+G.mx*9+G.ax*8.5*dt,-2.6,2.6);G.mx=0;const px=P.x;P.x+=(P.tx-P.x)*Math.min(1,dt*16);
  if(!G.tut&&(nextD-=d)<=0){row();nextD=gap}
  // 친구가 보낸 와사비는 줄과 줄 사이, 지금 내가 있는 칸에 떨어진다
  if(traps&&mid&&!G.out&&nextD<gap/2){mid=0;traps--;spawn('was',[-2.1,0,2.1].sort((a,b)=>Math.abs(a-P.x)-Math.abs(b-P.x))[0],0)}
  const grow=1+Math.min(n,20)*.012;P.sq*=Math.exp(-dt*7);me.scale.set(grow*(1+P.sq),grow*(1-P.sq),grow);me.position.set(P.x,.6*grow,0);me.rotation.z=(px-P.x)*1.6;me.rotation.y=-(P.x-px)*2.5;spin.rotation.x-=d/.6;me.visible=!G.out&&!(P.inv>0&&!D&&Math.sin(G.clock*38)<-.2);
  let near=false;
  for(const o of obs){if(o.fly){const f=o.fly,p=o.g.position;f.y-=26*dt;p.x+=f.x*dt;p.y+=f.y*dt;p.z+=f.z*dt;o.g.rotation.x+=f.r*dt;o.g.rotation.z+=f.r*dt;o.z=p.y<-4?99:0;continue}
   o.z+=d;o.g.position.z=o.z;if(o.ty=='gift')o.b.position.y=1.1+Math.sin(G.clock*5)*.12;if(o.ty=='oil'){o.b.rotation.y=Math.sin(G.clock*2.5)*.5;o.b.position.y=.25+Math.sin(G.clock*5)*.12}
   if(D&&!G.out&&!o.done&&!nice(o)&&Math.abs(o.z)<1.1+d&&Math.abs(o.x-P.x)<(o.ty=='big'?4:2.4)){smash(o);continue}if(o.ty=='food'){o.g.rotation.y+=dt*2.5;o.g.position.y=Math.sin(G.clock*5+o.x)*.1}
   if(o.ty=='knife'||o.ty=='big'){const u=(G.clock*1.1*G.D.sp+o.ph)%1.5;o.b.position.y=u<.8?2.1:u<.9?2.1*(1-(u-.8)*10):u<1.1?0:2.1*(u-1.1)/.4}
   if(o.z>-9&&!nice(o)&&Math.abs(o.x-P.x)<1.5&&o.z<0)near=true;
   if(!G.out&&!o.done&&Math.abs(o.z)<.75&&Math.abs(o.x-P.x)<(nice(o)?D?2.4:1.35:o.ty=='big'?2:o.ty=='knife'?1.45:1.2)){
    if(o.ty=='oil'||o.ty=='gift'){o.done=true;o.g.visible=false;G.spray(P.x,.9,-.3,18,'#ffd34d',6);G.items.take(o.k||'oil')}
    else if(o.ty=='food'){o.done=true;o.g.visible=false;n++;all.push(o.k);P.sq=.25;sfx.good();G.spray(P.x,.8,-.3,7,KIND[o.k][1],3);const nw=!got.includes(o.k);if(!G.tut)G.score+=nw?20:10;if(nw)got.push(o.k);draw(got);if(got.length==5){rolls++;G.score+=150;G.say(tr('김밥 한 줄! +150'));sfx.win();got=[]}slots()}
    else if(P.inv<=0&&(o.ty!='knife'||o.b.position.y<.9)){o.done=true;P.inv=1.3;V.poof(P.x,.8,0,'#fff6e0',5,.8);G.spray(P.x,.7,0,16,'#fffdf5',5);if(G.hurt(o.ty=='chili'?tr('매워!'):o.ty=='was'?tr('코가 찡!'):tr('싹둑!')))return;if(got.length)got.pop();draw(got);slots()}}
  }
  obs=obs.filter(o=>o.z<8||(kill(o),false));fc.mood(D?2:near||P.inv>0?1:0);if(!G.tut&&!G.out)G.score+=dt*(D?10:5)},
 endStart(){dash=0;if(G.film)G.film.rush=0;glowUp(0);obs.forEach(kill);obs=[];const L=all.slice(-5);draw(L);cuts=0;fin.visible=true;me.visible=false;road.visible=true;G.say(tr('도마 위로!'))},
 ending(t){fin.position.set(0,0,-1);dish.visible=sg.visible=t>2.15;sg.visible=t>3;dish.scale.setScalar(Math.max(.01,ease(seg(t,2.1,2.4))));
  const c=Math.floor(cl((t-.7)/.2,0,6));sl.forEach((m,i)=>{const x0=(i-3)*.5+(i-3)*.09*seg(t,.7+i*.2,.9+i*.2),u=ease(seg(t,2.3+i*.09,2.9+i*.09)),a=(i-1)/6*6.283,R=i==0?0:1.94;
   m.position.set(x0*(1-u)+Math.cos(a)*R*u,1.38+Math.sin(u*3.14)*1.6-u*.5,Math.sin(a)*R*u);m.rotation.set(0,0,u*Math.PI/2)});
  if(c>cuts){cuts=c;sfx.thud();G.spray((c-3.5)*.55,1.4,-1,5,'#fffdf5',3)}
  const q=((t-.7)/.2)%1;kn.visible=t<2.1;kn.position.set((cl(c,0,5)-2.5)*.55,t>.5?.5+Math.abs(Math.cos(q*3.14))*1.5:3,0);
  if(t>3.1&&this.w!=G.t){this.w=G.t;sfx.win();G.say(tr('김밥 완성!'))}},
 camera(m){const w=G.wide;if(m=='end'||m=='over'){const k=Math.min(w,1.6);return[0,6.4*k,-1+4.6*k,0,.7,-1]}if(m=='menu')return[0,3.4*w,3.6*w,0,.3,-.6];return[P.x*.35,(4.6-dash*1.1)*w,2.4+(5.2+dash*.7)*w,P.x*.35,.4,-4-dash*2]},
 status:()=>tr`김밥 ${rolls}줄`,stat:()=>tr`김밥 ${rolls}줄, 재료 ${n}개`,P,
 bot(){const T0=obs.filter(o=>o.z<.6&&o.z>-9&&!o.done);let bx=P.x,bs=1e9;for(let x=-2.4;x<=2.4;x+=.3){let c=Math.abs(x-P.x)*.3;for(const o of T0){const w=1/(1+Math.abs(o.z)*.3);if(o.ty=='oil'||o.ty=='gift')c-=Math.max(0,1.3-Math.abs(x-o.x))*6*w;else if(G.items.active('oil'))c-=Math.max(0,2-Math.abs(x-o.x))*2*w;else if(o.ty=='food')c-=Math.max(0,1.3-Math.abs(x-o.x))*2*w;else c+=Math.max(0,1.75-Math.abs(x-o.x))*7*w}if(c<bs){bs=c;bx=x}}return{x:cl((bx-P.tx)*3,-1,1)}},
 tut:[{text:tr('손가락을 좌우로 밀어서(또는 좌우 방향키로) 김밥을 움직여 보세요.'),hand:'side',begin(){this.l=this.r=false},done(){if(P.x<-1.2)this.l=true;if(P.x>1.2)this.r=true;return this.l&&this.r}},
  {text:tr('굴러오는 재료를 먹어 보세요. 다섯 가지를 모으면 김밥 한 줄이에요.'),hand:'side',begin(){this.n=n;this.i=0},done(){if(!obs.some(o=>o.ty=='food'&&!o.done&&o.z<1))spawn('food',[2.1,-2.1,0][this.i%3],this.i++%5,-24);return n-this.n>=2}},
  {text:tr('고추에 부딪히면 목숨이 줄어요. 옆으로 피하세요!'),hand:'side',begin(){obs.forEach(kill);obs=[];this.o=spawn('chili',cl(P.x,-2.1,2.1),0,-26)},done(){return G.failed?'retry':this.o.z>1.5}}]};
});
