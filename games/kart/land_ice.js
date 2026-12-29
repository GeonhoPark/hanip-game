// 빙수 산의 풍경: 눈처럼 갈아 놓은 얼음 벌판, 얼음길, 시럽이 흐르는 커다란 빙수 산, 크림 나무, 아이스바, 붕어빵, 흩날리는 눈
import * as T from '../../vendor/three.module.min.js';
import {NF,NG,noiseSky,half,rgb,blend,st,mix,TAU} from './grain.js';
import {put,sp,cy,tor,cap,brick,turn,lump,loft,smooth,fuse,cl,seeded} from './clay.js';
import * as X from './props.js';
// 얼음 속의 하얀 금: 두 얼룩이 만나는 가는 줄
const vein=(u,v,k,w)=>st(w,0,Math.abs(NF((u*k)%1,(v*k)%1,4)-.5)),skate=(u,v)=>st(.99,1,Math.sin((u*23+Math.sin(v*6.3)*.5+v*2)*3.1))*st(.55,.7,NG(u,v,3))+st(.992,1,Math.sin((u*17-Math.sin(v*12.6)*.4)*3.7))*st(.55,.7,NG(v,u,3));
// ---- 이 맵에만 있는 간식들. [윤기 있는 조각, 보송한 조각]
// 갈아 놓은 얼음 산. 위에서 시럽이 흘러내린다
function mound(syrup,seed){const pr=[[0,1],[.1,.985],[.22,.93],[.36,.8],[.52,.6],[.68,.38],[.84,.17],[.95,.05],[1.04,-.04]],g=turn(pr.reverse().flatMap((p,i,l)=>i<l.length-1?[0,1,2,3].map(k=>[mix(p[0],l[i+1][0],k/4),mix(p[1],l[i+1][1],k/4)]):[p]),84),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),r=Math.hypot(x,z),k=1+(.05*Math.sin(a*5+seed)+.035*Math.sin(a*11+y*9+seed*2)+.02*Math.sin(a*23+y*21))*st(0,.3,r);p.setXYZ(i,x*k,y+.012*Math.sin(a*17+r*30),z*k)}smooth(g);
  const A=new T.Color(syrup),W=new T.Color('#fbfdff'),B=new T.Color('#d4e9f8'),c=new T.Color(),edge=a=>.55+.12*Math.sin(a*4+seed)+.1*Math.sin(a*7+seed*3)+.05*Math.sin(a*13);
  const d=turn([[0,1.03],[.11,1.012],[.23,.955],[.37,.822],[.53,.62],[.64,.46]].reverse().flatMap((p,i,l)=>i<l.length-1?[0,1,2,3,4,5].map(k=>[mix(p[0],l[i+1][0],k/6),mix(p[1],l[i+1][1],k/6)]):[p]),110),q=d.attributes.position;
  for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),a=Math.atan2(z,x),r=Math.hypot(x,z),k=1+(.05*Math.sin(a*5+seed)+.035*Math.sin(a*11+y*9+seed*2))*st(0,.3,r),lo=st(edge(a)+.02,edge(a)-.06,y);q.setXYZ(i,x*k*(1-lo*.09),y-lo*.05,z*k*(1-lo*.09))}smooth(d);
  return[fuse([[d,(x,y)=>c.copy(A).multiplyScalar(.82+.3*st(.4,1,y))]]),fuse([[g,(x,y,z,n)=>c.copy(B).lerp(W,st(.05,.6,y+n*.4)).multiplyScalar(.96+.05*Math.sin(x*90)*Math.sin(z*83))]])]}
// 생크림 나무: 짜 놓은 크림 층과 별사탕
function cream(tone){const m=[],g=[],r=seeded(9);m.push([turn([[0,0],[.75,0],[.6,1.4],[0,1.5]],14),'#c98f55']);let y=1;for(let j=0;j<5;j++){const R=2.9-j*.56,h=1.75-j*.12,q=turn([[0,0],[R*.7,0],[R,.28],[R*.93,.62],[R*.55,h*.8],[R*.3,h],[0,h]],50),p=q.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.1*Math.cos(a*9+p.getY(i)*1.6);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}smooth(q);const c=new T.Color(),A=new T.Color(tone),W=new T.Color('#ffffff');m.push([put(q,0,y,0,{y:j}),(x,b,z,n)=>c.copy(A).lerp(W,st(-.2,.75,n))]);for(let i=0;i<7-j;i++){const a=r()*TAU;g.push([put(sp(.2,8,6),Math.cos(a)*R*.97,y+.42,Math.sin(a)*R*.97),['#ff5a7d','#ffc93c','#54b8ff','#8d6bff'][i%4]])}y+=h*.78}
  g.push([put(sp(.62,16,12),0,y+.75,0),'#e8203c'],[put(cap(.06,.8,6),.12,y+1.6,0,{z:-.25}),'#5c9a35']);return[fuse(g),fuse(m)]}
// 비스듬히 꽂힌 아이스바
function bar(a,b,bite){const g=[],m=[];g.push([put(brick(4.2,7,1.7,.8,5),0,6.6,0),(x,y)=>y+Math.sin(x*1.7)*.35>6.6?a:b]);for(const s of[-1,1])g.push([put(brick(.42,4.4,.3,.14),s*.85,6.8,.86),'#ffffff'],[put(brick(.42,4.4,.3,.14),s*.85,6.8,-.86),'#ffffff']);m.push([put(brick(.95,4.6,.45,.2),0,1.4,0),'#e7bd84']);if(bite)for(const[x,y]of[[1.5,10],[2.1,9.2]])g.push([put(sp(.8,14,10),x,y,0,{s:[1,1,1.12]}),'#fffaf2']);return[fuse(g),fuse(m)]}
// 붕어빵
function fish(){const c=new T.Color(),A=new T.Color('#a85f22'),B=new T.Color('#e9ad5c'),m=[];const b=loft([[-3.3,2.2,.1,.3,2],[-2.7,2.2,.5,1.2,2.4],[-1.2,2.3,.95,1.9,2.4],[.6,2.3,1.05,2,2.4],[2.2,2.25,.8,1.5,2.2],[3.3,2.2,.35,.7,2],[3.6,2.2,0,.2,2]],30,40);m.push([b,(x,y,z)=>c.copy(A).lerp(B,.45+.4*Math.max(0,Math.sin(z*4.2+Math.cos(y*4.2)*1.3))*(z<1.6?1:0)+.15*Math.sin(y*2))]);for(const s of[-1,1]){m.push([put(brick(.75,2.2,1.5,.32,4),0,2.25+s*.95,-3.7,{x:s*.6}),'#d9964a'],[put(sp(.3,12,9),s*.72,2.75,2.5),'#4a2412'],[put(tor(.42,.1,TAU,20,8),s*.74,2.75,2.45,{y:Math.PI/2}),'#b8712d'])}m.push([put(brick(.5,.9,2.2,.22),0,4.35,.1),'#d9964a']);return[null,fuse(m)]}
// 뒤집힌 소프트콘과 찹쌀떡, 빙수 숟가락
function cone(c){const m=[],g=[],w=turn([[0,0],[.35,.1],[2.35,6],[2.5,6.5],[0,6.5]],28);m.push([w,(x,y,z)=>{const a=Math.atan2(z,x)*28/TAU;return(Math.abs((a+y*1.1)%2)<.45||Math.abs((a-y*1.1+400)%2)<.45)?'#b9742f':'#e9b468'}]);for(let i=0;i<64;i++){const u=i/63,a=u*TAU*3.4,R=2.05*(1-u)**.8;g.push([put(sp(1.02*(1-u*.62),12,8),Math.cos(a)*R,6.9+u*4.3,Math.sin(a)*R),c])}return[fuse(g),fuse(m)]}
const mochi=()=>{const g=[],m=[];for(const[x,z,c,s]of[[0,0,'#fffaf4',1],[3,.8,'#ffc4d3',.88],[1.4,2.7,'#cfe8b0',.8]]){m.push([put(sp(1.75*s,26,18),x,1.1*s,z,{s:[1,.72,1]}),c]);for(const k of[-1,1])g.push([put(sp(.15*s,9,7),x+k*.5*s,1.45*s,z+1.55*s),'#3b2119'],[put(sp(.2*s,9,7),x+k*.88*s,1.1*s,z+1.45*s,{s:[1,.6,.5]}),'#ff8fa6'])}return[fuse(g),fuse(m)]};
const spoon=()=>[fuse([[put(sp(3,30,20),0,1.2,0,{s:[1,.32,1.35]}),'#dfe8f2'],[put(cap(.42,17,14),0,3.8,-11.6,{x:Math.PI/2-.28}),'#d4dfeb'],[put(sp(.95,16,12),0,6.4,-20),'#ff7fa0']]),null];
export const ice={
 // 어려움 길에서 굴러다니는 눈덩이 빙수
 roller:()=>fuse([[sp(1.75,36,26),(x,y,z)=>{const k=Math.sin(x*5+y*3)*Math.sin(z*5-y*2);return k>.62?'#ff5a7d':k<-.66?'#54b8ff':'#f4fbff'}]]),
 seat:{i:480,d:0,turn:-0.57,up:1.6},
 fog:['#d9e9f8',130,540],sun:['#fff0dc',3.3,2.3],hemi:['#eaf4ff','#c6def3',.32,1.7],env:.6,glow:1,sky:['#5fa9ee','#ffe6ee','#cfe4f5'],
 dome:(u,v)=>{const y=(v-.5)*2,a=blend(rgb('#ffe3ea'),rgb('#9fd0f7'),st(.02,.3,y)),b=blend(a,rgb('#3f8fe2'),st(.25,.85,y)),n=noiseSky(u,v*1.6),k=st(.47,.7,n)*st(.02,.12,y)*(1-st(.7,.95,y));return blend(b,blend([255,255,255],[214,222,246],st(.5,.9,noiseSky(u+.006,v*1.6+.02))),k)},
 far:[[470,120,'#bcd3ee',4,.25],[405,74,'#d2e2f5',7,.5],[335,30,'#e9f2fb',11,.8]],
 hill:(x,z)=>{const r=Math.hypot(x,z);return 5+5*Math.sin(x*.027+.6)*Math.cos(z*.031+1.1)+2*Math.sin(x*.064-z*.05)+30*st(180,310,r)},
 tint(x,z,q){const k=.5+.5*Math.sin(x*.04+Math.sin(z*.03)*2)*Math.cos(z*.045);return q.setRGB(.9+.08*k,.93+.06*k,.985)},
 land:(u,v)=>{const n=NF(u,v,5),k=NG(u,v,4),s=NF((u*9)%1,(v*7)%1,3);return blend(blend(rgb('#dbe9f6'),rgb('#ffffff'),st(.25,.7,n)),rgb('#c9def2'),st(.6,.85,k)*.5+Math.max(0,s-.66)*1.1)},landRough:.72,landBump:4,
 whole:true,road:(u,v)=>{const n=NF(u,v,5),b=blend(rgb('#7cc3ee'),rgb('#b5e4fa'),st(.25,.75,n)),e=Math.min(u,1-u),c=blend(b,rgb('#f4fcff'),cl(vein(u,v,2,.035)*.55+vein(v,u,3,.025)*.4+skate(u,v)*.6,0,1));return blend(c,rgb('#ffffff'),st(.13,0,e+(NG(u,v,5)-.5)*.16)*.92+st(.68,.8,NG(u,v,4))*.55)},
 roadBump:(u,v)=>cl(.6-skate(u,v)*.3-vein(u,v,2,.03)*.12+st(.68,.8,NG(u,v,4))*.3,0,1),mirror:'.3',roadLook:{bumpScale:1.6,roughness:.24,envMapIntensity:1.1},
 curb:(u,v)=>{const q=(v*4+u*.35)%1;return blend([54,132,236],[255,255,255],half(q))},
 // 더 미끄러운 구간: 물기가 도는 맑은 얼음
 slick:({rich,paint})=>{const map=paint(256,1024,(u,v)=>{const s=st(.9,1,Math.sin((u*3+Math.sin(v*40)*.12+v*9)*6.28))*.8,e=Math.min(1,st(0,.06,v)*st(0,.06,1-v))*st(0,.05,Math.min(u,1-u));return[...blend(rgb('#1f8fe0'),rgb('#eafaff'),cl(s+vein(u,v,2,.03)*.5,0,1)),255*e*(.62+s*.3)]}),o={map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2};return rich?new T.MeshPhysicalMaterial({...o,roughness:.05,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.5,/* 화면에 남기는 투명도만큼 둘레가 비친다(js/film.js) */blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor}):new T.MeshLambertMaterial(o)},
 post:()=>fuse([[put(brick(.3,1.5,.16,.07),0,.55,0),'#e7bd84'],[put(brick(1.05,1.75,.5,.24,4),0,1.95,0),(x,y)=>y>2.05?'#ff8fae':y>1.6?'#fff8ee':'#8fd2f7']]),rope:'#ff9db5',
 bumper:()=>fuse([[turn([[0,-.47],[1.02,-.47],[1.3,-.32],[1.36,0],[1.3,.32],[1.02,.47],[0,.47]],26),(x,y)=>Math.abs(y)<.13?'#ffb3c6':'#fffaf6']]),
 dust:['#ffffff','#cfeafc'],smoke:'#eefaff',
 decor(C){/* 길에서 떨어진 거리는 좁은 길(울타리까지 11.5) 때 값이라 넓어진 만큼 더한다 */const W=C.EDGE-11.5,scatter=(n,a,b,...o)=>C.scatter(n,a+W,b+W,...o);const{S,rich,rnd,near,used,place,set,many,across,ground,M,glossy,matte,EDGE,at,dir,N}=C;
  // 얼음 벽돌 문과 와플 과자 굴
  const clear3=rich?new T.MeshPhysicalMaterial({vertexColors:true,roughness:.08,clearcoat:1,transparent:true,opacity:.78,envMapIntensity:1.4}):new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.85});
  {const L=[],n=21;for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI,R=EDGE+4.9;for(const z of[-1.35,1.35])L.push([put(brick(4.3,3.3,2.55,.35),Math.cos(a)*R,Math.sin(a)*R,z,{z:a}),i%2?'#a9defa':'#d9f3ff'])}many(fuse(L),clear3,[across(.64,-.5)],{cast:false});}
  {const g=[],a=C.way.mark(.335,24);const L=[[tor(EDGE+3.1,1.3,Math.PI,64,12),(x,y)=>Math.sin(Math.atan2(y,x)*50)>0?'#f0c27a':'#b8702f'],...[-1,1].map(s=>[put(cy(1.7,1.9,1,20),s*(EDGE+3.1),.3,0),'#fff6e6'])];const q=fuse(L);for(let k=0;k<4;k++){const i=a+k*8,p=at(i);for(const s of[-1,1]){const q=C.spot(i,s*(EDGE+5.5));used.push({x:q.x,z:q.z,w:7})}g.push({x:p.x,y:p.y-.5,z:p.z,r:dir(i).h+Math.PI})}many(q,glossy,g)}
  // 빙수 산: 길에서 가장 멀리 떨어진 빈자리부터 크게 쌓는다
  const spots=[];for(let x=-250;x<=250;x+=12)for(let z=-230;z<=230;z+=12){const d=near(x,z)[0];if(d>EDGE+17)spots.push([x,z,d])}
  const pick=[],hues=['#ff4568','#ffb71f','#59c46a','#c8763a','#ff6fa5','#6f7bf0','#ff8a3c','#3fb6e8'];spots.sort((a,b)=>Math.min(b[2],58)-Math.hypot(b[0],b[1])*.09-Math.min(a[2],58)+Math.hypot(a[0],a[1])*.09);
  for(const[x,z,d]of spots){if(pick.length>=(rich?11:8))break;const r=Math.min(46,d-EDGE-6,...pick.map(p=>Math.hypot(p.x-x,p.z-z)-p.r*.86));if(r<12)continue;pick.push({x,z,r})}
  const soft=rich?M({roughness:.62,bumpScale:5}):matte;pick.forEach((p,n)=>{const[g,m]=mound(hues[n%hues.length],n*1.7+1),h=p.r*(n%3?1.18:1.42);g.scale(p.r,h,p.r);m.scale(p.r,h,p.r);g.computeVertexNormals();m.computeVertexNormals();smooth(g);smooth(m);const y=ground(p.x,p.z)-3,o=[{x:p.x,y,z:p.z,r:n}];used.push({x:p.x,z:p.z,w:p.r+1});many(g,glossy,o,{cast:p.r<30});many(m,soft,o,{cast:p.r<30});p.top=y+h*1.0;
   const s=cl(p.r/13,1,2.8);if(n%3==0)set(X.strawberry(),[{x:p.x,y:p.top-.5*s,z:p.z,s,r:n}]);else if(n%3==1)set([fuse([[put(sp(2.4,30,22),0,2,0),'#e0162f'],[put(cap(.16,3.4,8),.5,5.4,0,{z:-.3}),'#5c9a35']]),null],[{x:p.x,y:p.top-.8*s,z:p.z,s,r:n}]);else set(cone('#fff6e8'),[{x:p.x,y:p.top+9.4*s*.8,z:p.z,s:s*.8,rx:Math.PI-.25,r:n}]);
   // 팥과 떡, 과일 조각이 산자락에 흩어진다
   const beans=[],bits=[];for(let i=0;i<(rich?70:30);i++){const a=rnd()*TAU,t=.12+rnd()*.24,R=p.r*t*1.35;beans.push({x:p.x+Math.cos(a)*R,y:y+h*(1-st(0,1,t*1.18)*.62)+.1,z:p.z+Math.sin(a)*R,s:cl(p.r/26,.7,1.5),r:a,rz:rnd()})}many(put(sp(1.1,10,8),0,0,0,{s:[1.35,.9,1]}),n%2?bean:rice,beans,{cast:false})});
  set(cream('#cfe9dc'),scatter(rich?44:26,20,90,3.4,.9,1.9));set(cream('#ffd3e0'),scatter(rich?26:14,20,80,3.4,.8,1.6));
  for(const[a,b,k]of[['#ff6f91','#fff3d9',1],['#5cc3f5','#ffffff',0],['#8ed46a','#fff6cf',1],['#8b5a3a','#ffd9e4',0]])set(bar(a,b,k),scatter(7,17,44,3.4,.8,1.35).map(p=>({...p,rz:rnd()*.5-.25,rx:rnd()*.3-.15})));
  set(fish(),scatter(12,16,36,4,.8,1.3));set(mochi(),scatter(17,15.5,36,3.6,.7,1.15));set(cone('#fff4e2'),scatter(6,18,40,3,.9,1.3).map(p=>({...p,y:p.y+10,rx:Math.PI-.12})));set(X.strawberry(),scatter(18,15.5,40,2.2,.7,1.5));set(X.cane(),scatter(12,15.5,26,2,.6,.85));set(X.macarons(),scatter(5,22,44,4.4,.9,1.2));set(spoon(),scatter(4,24,48,7,.9,1.2));
  many(brick(2.6,2.6,2.6,.34),new T.MeshPhysicalMaterial({color:'#bfe8fc',roughness:.06,clearcoat:1,transparent:true,opacity:.7,envMapIntensity:1.5}),scatter(rich?70:36,14.6,40,2,.5,1.35).map(p=>({...p,y:p.y+1.1*p.s,rx:rnd()*.4,rz:rnd()*.4})))},
 grow(C){const W=C.EDGE-11.5;const{S,rich,calm,many,zone,strew,lawn,O,glossy,matte,HALF}=C;
  // 잔디 대신 서릿발과 알록달록한 토핑
  const frost=fuse(Array.from({length:7},(_,b)=>{const a=b*2.4,h=.5+(b*3%5)*.13;return[put(new T.ConeGeometry(.09,h,5),Math.cos(a)*.24,h/2,Math.sin(a)*.24,{z:-Math.cos(a)*.45,x:Math.sin(a)*.45}),b%2?'#ffffff':'#bfe4fb']}));for(const z of zone(strew(rich?2600:700,HALF+2.2,30+W,.7,1.7),10))lawn.push(many(frost,matte,z,{cast:false}));
  const col=['#ff5a7d','#ffc93c','#54b8ff','#8d6bff','#6fd06a','#ffffff'].map(c=>new T.Color(c)),bit=new T.CapsuleGeometry(.1,.42,2,6).rotateZ(Math.PI/2);for(const z of zone(strew(rich?2400:700,HALF+1.6,30+W,.8,1.7),10))lawn.push(many(bit,new T.MeshLambertMaterial(),z.map(p=>({...p,y:p.y+.12})),{cast:false,tints:i=>col[i*7%6]}));
  const air=[['#ff8fae','#fff6fa',-170,84,-120,2],['#7cc8ff','#ffffff',70,96,-215,2.2],['#ffd36b','#fff3dc',200,80,40,1.8]].map(([a,b,x,y,z,s],i)=>{const g=new T.Group(),[q,w]=X.balloon(a,b);g.add(new T.Mesh(q,glossy),new T.Mesh(w,matte));g.position.set(x,y,z);g.scale.setScalar(s);S.add(g);return{g,y,i}});
  // 흩날리는 눈
  const n=calm?0:rich?260:90,fl=n?new T.InstancedMesh(sp(.075,6,4),new T.MeshBasicMaterial({color:'#ffffff'}),n):null,f=Array.from({length:n},(_,i)=>[i*37.7%64,i*13.3%20,i*23.9%64,i%6]);if(fl){fl.frustumCulled=false;S.add(fl)}
  return(dt,t,me)=>{if(calm)return;for(const b of air){b.g.position.y=b.y+Math.sin(t*.4+b.i*2)*3;b.g.rotation.y=t*.08+b.i}if(!fl||!me)return;f.forEach((p,i)=>{p[1]-=dt*(1.6+p[3]*.25);p[0]+=Math.sin(t*.8+p[3])*dt*.9;if(p[1]<-1)p[1]+=20;O.position.set(me.x+((p[0]-me.x)%64+96)%64-32,me.y+p[1],me.z+((p[2]-me.z)%64+96)%64-32);O.rotation.set(0,0,0);O.scale.setScalar(.8+p[3]*.16);O.updateMatrix();fl.setMatrixAt(i,O.matrix)});fl.instanceMatrix.needsUpdate=true}}};
const bean=new T.MeshLambertMaterial({color:'#7a2a24'}),rice=new T.MeshLambertMaterial({color:'#fff1f4'});
