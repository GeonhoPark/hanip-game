// 별사탕 은하(별 다섯): 우주에 뜬 별빛 길. 블랙홀에 빨려 들어가면 달콤한 젤리 세상이 나오고, 다시 구멍을 지나 우주로 돌아온다
import * as T from '../../vendor/three.module.min.js';
import {NF,NG,noiseSky,half,rgb,blend,st,mix} from './grain.js';
import {put,sp,cy,tor,cap,brick,turn,lump,fuse,cl,seeded} from './clay.js';
import * as X from './props.js';
import {slab,roomy,fluff,balloons,drift,star,sugar,mixer,TAU} from './wonder.js';
// 별이 박힌 무늬. 칸마다 하나씩
const dots=(u,v,n,q)=>{const x=u*n,y=v*n*.5,i=Math.floor(x),j=Math.floor(y),h=Math.sin(i*127.1+j*311.7)*43758.5453,a=h-Math.floor(h),b=(a*57.3)%1,c=(a*91.7)%1;return a>q?st(.16,0,Math.hypot(x-i-.2-.6*b,y-j-.2-.6*c))*(.4+c*.6):0};
// ---- 행성들: 음식으로 된 별. 반지름 1
const PLANET={
 donut:()=>{const L=[[tor(.72,.36,TAU,70,24),'#e8ab62'],[put(tor(.72,.385,TAU,70,24),0,0,.07),(x,y,z)=>z>-.04+.07*Math.sin(Math.atan2(y,x)*9)?'#ff7fb4':'#e8ab62']],S=['#ffffff','#ffe04a','#59c8ff','#8de36c'];for(let i=0;i<70;i++){const a=i*2.4,q=i*.618%1*2.2+.45,R=.72+Math.cos(q)*.39;L.push([put(cap(.018,.07,5),Math.cos(a)*R,Math.sin(a)*R,.07+Math.sin(q)*.39,{z:a*3}),S[i%4]])}return fuse(L)},
 melon:()=>fuse([[sp(1,56,40),(x,y,z)=>{const a=Math.atan2(z,x);return Math.sin(a*9+Math.sin(y*9)*.6)>.35?'#1f6b32':'#5fbf4e'}],[put(new T.RingGeometry(1.25,1.8,80,2),0,0,0,{x:Math.PI/2-.35}),'#ff6a72'],[put(new T.RingGeometry(1.25,1.8,80,2),0,0,0,{x:-Math.PI/2-.35}),'#ff6a72']]),
 choco:()=>{const c=mixer('#5a2f1c','#c98a56');return fuse([[lump(1,5,.05,2.6,4),(x,y,z,n)=>c(.5+.5*Math.sin(y*7+Math.sin(x*4+z*3)*1.2))],[put(tor(1.5,.07,TAU,90,8),0,0,0,{x:1.25,y:.2}),'#ffe0a8'],[put(tor(1.72,.05,TAU,90,8),0,0,0,{x:1.25,y:.2}),'#ff9ac0']])},
 rice:()=>fuse([[sp(1,48,34),'#fffaf0'],[put(sp(1.012,48,34),0,-.02,0),(x,y,z)=>Math.abs(y)<.3?'#26382a':'#fffaf0'],...[-1,1].map(s=>[put(sp(.09,16,12),s*.3,.5,.84),'#2b1a16'])]),
 candy:()=>{return fuse([[sp(1,56,40),(x,y,z)=>{const k=Math.sin(Math.atan2(z,x)*3+y*5);return k>.33?'#ff5a8a':k>-.33?'#ffffff':'#5ac8ff'}],...[-1,1].map(s=>[put(new T.ConeGeometry(.62,.8,18,1),s*1.32,0,0,{z:s*Math.PI/2}),(x)=>'#ffd23f'])])}};
export const galaxy={
 seat:{i:150,d:0,turn:3.0,up:2.2},
 fog:['#170a3c',170,680],sun:['#d9d0ff',3.4,2.3],hemi:['#a9a0ff','#7a3aa0',1.05,1.9],env:.8,glow:.5,sky:['#1b1050','#6a3fb0','#3a1a6a'],float:true,
 dome:(u,v)=>{const y=(v-.5)*2,n=noiseSky(u,v*1.4),m=NG(u,(v*1.2)%1,5),band=Math.exp(-(((y-.22-.22*Math.sin(u*TAU+.6))*3.4)**2)),b=blend(blend(rgb('#07041e'),rgb('#1c0e4c'),st(.3,.7,n)),rgb('#6a2f9e'),band*st(.35,.7,m)*.85),c=blend(b,rgb('#ff8ac8'),band*st(.55,.78,n)*.7),d=blend(c,rgb('#3aa0ff'),st(.62,.82,m)*(1-band)*.4),s=Math.min(1,dots(u,v,210,.82)*.9+dots(u,v,90,.9)*1.2+dots(u,v,330,.7)*band*.8);return blend(d,[255,250,235],s)},
 far:[],hill:()=>0,tint:(x,z,q)=>q.setRGB(1,1,1),land:()=>[40,20,90],landRough:.9,
 // 블랙홀 너머: 민트빛 하늘에 딸기우유 구름이 뜬 젤리 세상
 other:{fog:['#b8fff0',150,600],sun:['#fff3d0',4,2.6],hemi:['#eafffa','#ffb8dc',.5,2],env:.8,glow:1,sky:['#54e0d0','#fff0c8','#ff9fd0'],
  dome:(u,v)=>{const y=(v-.5)*2,w=Math.sin((u*3+Math.sin(v*14)*.12+v*2.4)*TAU),a=blend(rgb('#fff0c4'),rgb('#8df5dc'),st(-.05,.35,y)),b=blend(a,rgb('#3fc6e8'),st(.35,.95,y)),c=blend(b,rgb('#ffb3dc'),st(.35,.9,w)*st(.05,.3,y)*.55),n=noiseSky(u,v*1.7);return blend(c,[255,246,252],st(.52,.7,n)*st(.02,.16,y)*(1-st(.75,.95,y)))}},
 warp:[['#0a0220','#5a28e8','#ffa0f4'],['#04303a','#18c8b0','#fff2a0']],
 skirt:o=>slab(o,'#8f7bff','#2a1470'),cliff:'#5a3fd0',ramp:[255,90,200],
 // 별빛 타일: 짙은 남보라에 별과 빛나는 줄
 road:(u,v)=>{const x=u*4%1,y=v*8%1,e=Math.min(x,y,1-x,1-y),i=Math.floor(u*4),j=Math.floor(v*8),n=NF(u,v,5),b=blend(rgb((i+j)%2?'#4a3aa8':'#3a2c8c'),rgb('#7a5fe0'),st(.35,.8,n)*.7),a=Math.atan2(y-.5,x-.5),r=Math.hypot(x-.5,y-.5)*(1+.28*Math.cos(a*5+1.57)),s=(i*3+j*5)%7==0?st(.27,.24,r):0,l=st(.035,.012,e);return blend(blend(b,rgb('#8df0ff'),l*.85),(i+j*3)%2?[255,214,92]:[255,140,214],s)},
 roadBump:(u,v)=>{const x=u*4%1,y=v*8%1;return st(0,.05,Math.min(x,y,1-x,1-y))},roadLook:{bumpScale:2.2,roughness:.26,envMapIntensity:1.2},
 // 미끄러운 구간: 무지개 젤리
 slick:({rich,paint})=>{const c=['#ff7a9a','#ffc36a','#fff08a','#8df0a0','#7ad4ff','#c0a0ff'].map(rgb),map=paint(256,1024,(u,v)=>{const q=((u*3+v*6)%1)*6,i=Math.floor(q),k=blend(c[i],c[(i+1)%6],st(0,1,q-i)),e=st(0,.05,v)*st(0,.05,1-v)*st(0,.04,Math.min(u,1-u));return[...k,255*e*.82]}),o={map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2};return rich?new T.MeshPhysicalMaterial({...o,roughness:.06,clearcoat:1}):new T.MeshLambertMaterial(o)},
 curb:(u,v)=>{const q=(v*4+u*.35)%1;return blend([255,226,96],[120,70,232],half(q))},
 post:()=>fuse([[put(cy(.1,.14,2.1,10),0,.95,0),'#b8a8ff'],[put(star(.62,.24),0,2.5,0),'#ffe04a']]),rope:'#9df4ff',bumper:()=>sp(.1),
 // 굴러다니는 별사탕 운석
 roller:()=>sugar('#ff7ab8',1.95),
 dust:['#ffe04a','#9df4ff'],smoke:'#d8ccff',
 decor(C){const{S,G,rich,rnd,near,used,scatter,set,many,across,M,glossy,matte,EDGE,HALF,N,at,dir,spot,way,calm,paint}=C,cols=['#ff7ab8','#ffd84a','#7ad4ff','#a0f090','#ffffff','#c89aff'],soft=rich?M({roughness:.95,bumpScale:5}):matte;
  // 가장자리의 빛나는 줄
  {const L=[];for(let i=0;i<N;i+=2)if(!way.gap(i))for(const s of[-1,1]){const q=spot(i,s*(EDGE+2.1),-.75);L.push({x:q.x,y:q.y,z:q.z,s:1})}const c=['#7df4ff','#ff8adf','#ffe26a'].map(k=>{const q=new T.Color(k);return rich?q.multiplyScalar(2):q});for(const z of C.zone(L,6))many(sp(.24,8,6),new T.MeshBasicMaterial(),z,{cast:false,recv:false,tints:(i,p)=>c[Math.abs(Math.round(p.x+p.z))%3]})}
  // 가까운 별사탕들이 길 둘레에 떠 있다
  const l=[];for(let t=0;l.length<(rich?230:110)&&t<4000;t++){const i=Math.floor(rnd()*N),q=spot(i,(rnd()<.5?-1:1)*(EDGE+5+rnd()**1.6*70)),k=near(q.x,q.z)[0];if(k<EDGE+4)continue;l.push({x:q.x,y:q.y-10+rnd()*28,z:q.z,r:rnd()*6,rx:rnd()*6,rz:rnd()*6,s:.7+rnd()**2*3.2})}cols.forEach((c,n)=>{for(const z of C.zone(l.filter((_,i)=>i%6==n),4))many(sugar(c),glossy,z,{cast:false})});
  // 음식 행성. 넓은 빈자리마다 하나씩, 멀리에도
  const free=roomy(C,rich?9:6,EDGE+13,44,210),K=Object.keys(PLANET);galaxy.spin=[];const geo={};const add=(k,x,y,z,s,n)=>{const o=new T.Mesh(geo[k]||=PLANET[k](),glossy);o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.set(.3*Math.sin(n),n,.25*Math.cos(n*2));S.add(o);galaxy.spin.push([o,.05+.03*(n%3)]);return o};
  free.map((p,n)=>add(K[n%5],p.x,p.y+(n%2?2:-4),p.z,(p.r-EDGE*.62)*.74,n)).forEach((o,n)=>{/* 고리까지 길 밖에 */o.geometry.computeBoundingSphere();o.scale.setScalar(Math.min(o.scale.x,(free[n].r-EDGE)/o.geometry.boundingSphere.radius))});for(let n=0;n<8;n++){const a=n/8*TAU+.3,R=300+n%3*36;add(K[(n*2+1)%5],Math.cos(a)*R,30+(n*37)%90,Math.sin(a)*R,20+n%3*9,n+3)}
  // 별 문과 도넛 문
  set(X.donut(),[{...across(.44,3.6),s:EDGE/11.5}]);const gate=(u,c)=>{const p=across(u,0),R=EDGE+3.6,L=[];for(let i=0;i<=18;i++){const a=i/18*Math.PI;L.push([put(star(i%2?1.5:2.2,.7),Math.cos(a)*R,Math.sin(a)*R*.92,0,{z:a}),c[i%c.length]])}many(fuse(L),glossy,[p])};gate(.03,['#ffe04a','#ff8adf','#8df0ff']);gate(.3,['#ffe04a','#ffffff']);gate(.93,['#ff8adf','#ffe04a']);
  // 굴 앞의 소용돌이 원반
  galaxy.disc=[];way.WARPS.forEach(([a,b],n)=>{const p=at(a-11),f=dir(a-11),map=paint(512,512,(u,v)=>{const x=u-.5,y=v-.5,r=Math.hypot(x,y)*2,k=.5+.5*Math.sin(Math.atan2(y,x)*3+r*13),c=blend(n?[60,240,210]:[150,70,255],n?[255,246,170]:[255,170,240],k);return[...c,255*st(.36,.44,r)*st(1,.55,r)*(.3+.7*k)]}),o=new T.Mesh(new T.PlaneGeometry(120,120),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:2,fog:false,blending:n?T.NormalBlending:T.AdditiveBlending}));o.position.set(p.x,p.y+3,p.z);o.rotation.y=f.h;S.add(o);galaxy.disc.push(o)});
  // 젤리 세상의 구름과 사탕들: 두 굴 사이의 길 둘레에만 놓는다
  const mine=p=>{let b=0,m=1e9;for(let i=0;i<N;i+=6){const q=at(i),d=(q.x-p.x)**2+(q.z-p.z)**2;if(d<m){m=d;b=i}}return way.other(b)},jelly=(n,a,b,...o)=>scatter(n,EDGE+a,EDGE+b,...o).filter(mine),puff=fluff('#ffffff','#ffc0e4',4),mint=fluff('#eafff8','#8fe8d4',7),on=(l,g)=>{l.forEach((p,i)=>p.y-=rnd()*7);many(puff,soft,l.filter((_,i)=>i%2).map(p=>({...p,y:p.y-.8*p.s,s:4*p.s})),{cast:false});many(mint,soft,l.filter((_,i)=>i%2==0).map(p=>({...p,y:p.y-.8*p.s,s:4*p.s})),{cast:false});set(g,l,soft)};
  on(jelly(22,7,52,4,1,1.6),X.cupcake('#ffb3cd'));on(jelly(20,7,52,3.6,.9,1.3),X.lolly());on(jelly(18,7,46,3.6,.9,1.3),X.lolly('#37d0b4','#ffffff'));on(jelly(18,7,46,4,1,1.6),X.macarons());on(jelly(22,7,40,3,1.2,2),X.strawberry());
  {const c=['#ff6f9f','#ffb52e','#59d68a','#5ab8ff','#b48bff'];const bear=k=>{const L=[[put(sp(1.5,26,20),0,1.7,0,{s:[1,1.15,.85]}),k],[put(sp(1.15,26,20),0,3.9,.05),k]];for(const s of[-1,1])L.push([put(sp(.42,14,10),s*.8,4.85,0),k],[put(cap(.42,.7,12),s*1.35,2.3,.35,{z:s*.7}),k],[put(cap(.5,.6,12),s*.75,.55,.6,{x:1.2}),k],[put(sp(.13,10,8),s*.42,4.1,1.1),'#4a1a2c']);L.push([put(sp(.42,14,10),0,3.65,1),k]);return[fuse(L),null]};c.forEach((k,i)=>{const g=bear(k);on(jelly(9,6,40,3.4,1.1,2.2),g)})}},
 grow(C){const{S,rich,calm,O,way}=C,shine=drift(C,star(.11,.04),new T.MeshBasicMaterial({color:rich?new T.Color(2.2,1.9,1):'#fff0b0'}),120,{rise:.25,box:60,high:20,sway:.5}),pop=drift(C,sp(.16,10,8),new T.MeshBasicMaterial({color:'#ffe6f6'}),90,{rise:1.1,box:56,high:18});
  // 별똥별
  const n=calm?0:5,tail=C.paint(128,16,(u,v)=>[255,240,210,255*u**2*st(.5,.1,Math.abs(v-.5))]),fall=Array.from({length:n},(_,i)=>{const m=new T.Mesh(new T.PlaneGeometry(46,1.6),new T.MeshBasicMaterial({map:tail,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:2,fog:false}));S.add(m);return m});
  return(dt,t,me)=>{if(calm)return;const o=way.other(me.i);shine(dt,t,me,!o);pop(dt,t,me,o);for(const[m,v]of galaxy.spin)m.rotation.y+=dt*v;for(const d of galaxy.disc)d.rotateZ(-dt*1.1);fall.forEach((m,i)=>{const u=(t*.16+i*.21)%1,a=i*1.9+Math.floor(t*.16+i*.21)*2.3;m.visible=u<.3&&!o;const k=u/.3;m.position.set(me.x+Math.cos(a)*230+k*90,150-k*70+i*8,me.z+Math.sin(a)*230);m.rotation.set(0,-a+Math.PI/2,-.62)})}}};
