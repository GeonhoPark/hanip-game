// 떡볶이 화산(별 넷): 보글보글 끓는 커다란 뚝배기 화산, 산꼭대기까지 오르는 돌길, 떡볶이 국물 강, 떡과 어묵과 달걀, 고추 문
import * as T from '../../vendor/three.module.min.js';
import {NF,NG,noiseSky,half,rgb,blend,st,mix,TAU} from './grain.js';
import {put,sp,cy,tor,cap,brick,turn,lump,smooth,fuse,cl,seeded} from './clay.js';
import * as X from './props.js';
import {roomy,drift,mixer,fluff} from './wonder.js';
const crack=(u,v,k,w)=>st(w,0,Math.abs(NF((u*k)%1,(v*k)%1,4)-.5));
// ---- 분식. [윤기 있는 조각, 보송한 조각]
// 떡 더미: 하얀 떡에 빨간 양념이 묻었다
const rice=()=>{const g=[],c=mixer('#fff6ea','#ef4a22');for(const[x,y,z,a,b]of[[0,.9,0,.3,0],[1.6,.9,1.2,1.2,0],[-1.7,.9,.8,-.7,0],[0,2.4,.6,1.9,.12],[-.6,.85,-1.8,1.5,0],[1.4,2.3,-.7,.6,-.1]])g.push([put(cap(.82,4,20),x,y,z,{z:Math.PI/2+b,y:a,order:'YXZ'}),(p,q,r)=>c(st(.55,.9,Math.sin(p*1.3+r)*.5+q*.34+Math.sin(r*2.1)*.2)*.95)]);return[fuse(g),null]};
// 어묵 꼬치: 물결로 접힌 어묵
const fishcake=()=>{const m=[],c=mixer('#c98638','#f3cf90');for(let i=0;i<7;i++){const s=i%2?1:-1;m.push([put(brick(3.6,1.25,1.7,.5,4),s*.35,3.4+i*1.22,0,{z:s*.13}),(x,y,z,n)=>c(.5+.4*n+.3*Math.sin(x*2+y*5))])}m.push([put(cy(.2,.16,15,10),0,6,0),'#e9c58c']);return[null,fuse(m)]};
// 반으로 자른 삶은 달걀
const egg=()=>[fuse([[put(turn([[0,0],[1.6,.12],[2.6,.9],[2.95,2],[2.8,2.5],[0,2.55]],44),0,0,0,{s:[1.18,1,1]}),'#fffdf6'],[put(sp(1.5,28,18),0,2.45,0,{s:[1.1,.42,1]}),(x,y,z)=>Math.sin(x*4)*Math.sin(z*4)>.6?'#ffb01f':'#ffc93c']]),null];
// 대파 나무
const leek=()=>{const g=[],c=mixer('#f8fbe8','#4d9c34');g.push([put(cy(.62,.8,5,18),0,2.3,0),(x,y)=>c((y-1.6)/3)]);for(let i=0;i<5;i++){const a=i/5*TAU+.4;g.push([put(put(cap(.42,4.6,12),0,2.6,0),Math.cos(a)*.35,4.4,Math.sin(a)*.35,{z:-Math.cos(a)*(.3+i%2*.25),x:Math.sin(a)*(.3+i%2*.25)}),(x,y)=>c(.45+y*.07)])}return[fuse(g),null]};
// 빨간 고추. 아래가 꼭지
const chili=()=>{const L=[],n=16;for(let i=0;i<=n;i++){const u=i/n;L.push([Math.sin(Math.PI*Math.min(1,u*.86+.2))**.8*1.5*(1-u*.35)*(i==n?0:1),u*13])}const g=turn(L,28),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)+(y/13)**2*3.4)}smooth(g);const c=mixer('#c4160c','#ff4a26');return[fuse([[g,(x,y,z,k)=>c(.4+k*.4+y*.03)],[put(turn([[0,-.7],[1.2,-.4],[1.35,.5],[.9,1],[0,1]],20),0,.2,0),'#4d9c34'],[put(cap(.3,1.8,10),-.2,-1.4,0,{z:-.2}),'#5fae3e']]),null]};
// 김말이
const seaweed=()=>[fuse([[put(cy(1.35,1.35,5,28),0,1.35,0,{z:Math.PI/2}),(x,y,z)=>Math.abs(x)>2.45?'#fff3dc':'#26382a'],...[-1,1].map(s=>[put(cy(.75,.75,.2,20),s*2.5,1.35,0,{z:Math.PI/2}),'#f2b33d'])]),null];
export const volcano={
 seat:{i:700,d:0,turn:-.5,up:2.6},
 fog:['#e88a5e',120,560],sun:['#ffe4c4',4,2.6],hemi:['#fff0e4','#b86a4a',.5,1.8],env:.6,glow:1.2,sky:['#6a3a78','#ffb27a','#8a3a26'],
 dome:(u,v)=>{const y=(v-.5)*2,a=blend(rgb('#ffc886'),rgb('#f0785a'),st(.02,.3,y)),b=blend(a,rgb('#5c3478'),st(.25,.85,y)),n=noiseSky(u,v*1.8),k=st(.48,.72,n)*st(.02,.14,y)*(1-st(.7,.95,y));return blend(b,blend([255,190,140],[150,72,96],st(.45,.85,noiseSky(u+.006,v*1.8+.03))),k*.9)},
 far:[[470,130,'#a8506a',5,.5],[400,84,'#b85a4e',8,.8],[335,40,'#a34a36',13,1.2]],
 hill:(x,z)=>{const r=Math.hypot(x,z);return 5+6*Math.sin(x*.03+1)*Math.cos(z*.034)+3*Math.sin(x*.075-z*.06)+34*st(190,310,r)},river:10,fine:180,landBump:2.5,
 tint(x,z,q){const k=.5+.5*Math.sin(x*.05+Math.sin(z*.03)*2)*Math.cos(z*.045);return q.setRGB(1.02,.86+.12*k,.8+.14*k)},
 land:(u,v)=>{const n=NF(u,v,5),k=NG(u,v,4),b=blend(blend(rgb('#7a3a2a'),rgb('#b25a38'),st(.25,.75,n)),rgb('#5c2a24'),st(.58,.8,k)*.7),c=crack(u,v,2,.03);return blend(b,rgb('#ff8a2a'),c*st(.45,.7,k)*.9)},landRough:.92,cliff:'#7a4030',ramp:[255,170,30],
 // 검은 돌판을 이어 붙인 길
 road:(u,v)=>{const r=Math.floor(v*8),x=(u*4+(r%2)*.5)%1,y=v*8%1,e=Math.min(x,1-x,y*.5+.0,(1-y)*.5),n=NF(u,v,5),q=NG((Math.floor(u*4+(r%2)*.5)*.27)%1,r*.13%1,2),b=blend(rgb('#6e5a5e'),rgb('#97807c'),st(.3,.72,n)*.7+(q-.5)*.9);return blend(blend(rgb('#ff7a2c'),rgb('#3c2a2c'),st(0,.02,e)*.75+.2),b,st(.012,.045,e))},
 roadBump:(u,v)=>{const r=Math.floor(v*8),x=(u*4+(r%2)*.5)%1,y=v*8%1;return st(0,.07,Math.min(x,1-x,y*.5,(1-y)*.5))*.8+NG(u,v,5)*.2},roadLook:{bumpScale:4,roughness:.62,envMapIntensity:.9},
 curb:(u,v)=>{const q=(v*4+u*.35)%1;return blend([255,196,40],[214,40,26],half(q))},
 post:()=>fuse([[put(cy(.11,.11,2.7,8),0,1.2,0),'#e9c58c'],[put(brick(1,.62,.62,.2),0,1.1,0),'#e2a552'],[put(cap(.3,.7,10),0,1.8,0,{z:Math.PI/2}),'#fff4e6'],[put(brick(1,.62,.62,.2),0,2.5,0),'#e2a552']]),rope:'#ffd9a0',
 bumper:()=>fuse([[put(cy(1.3,1.3,.92,30),0,0,0),(x,y,z)=>Math.hypot(x,z)>1.2?'#26382a':'#fff6e6'],[put(cy(.6,.6,.95,20),.1,.02,.1),'#f2b33d']]),
 roller:()=>fuse([[put(sp(1.75,34,26),0,0,0,{s:[1.02,1,1.02]}),(x,y,z)=>Math.sin(x*3+y*2)*Math.sin(z*3-y)>.55?'#f4e0c4':'#fff8ea'],[put(sp(.95,20,14),0,0,1.05,{s:[1,1,.75]}),'#ffc02e'],[put(sp(.95,20,14),0,0,-1.05,{s:[1,1,.75]}),'#ffc02e']]),
 dust:['#a8543a','#ffb060'],smoke:'#ffe4d0',
 decor(C){const{S,G,rich,rnd,near,used,scatter,set,many,across,ground,paint,std,M,glossy,matte,EDGE,HALF,N,at,dir,spot,way}=C,W=EDGE-11.5,sc=(n,a,b,...o)=>scatter(n,a+W,b+W,...o),
  sauce=paint(512,512,(u,v)=>{const n=NF(u,v,5),k=NG(u,v,4);return blend(blend(rgb('#d8260e'),rgb('#ff5a1e'),st(.3,.7,n)),rgb('#ffc04a'),st(.62,.8,k)*.8)},3,3),lava=rich?new T.MeshPhysicalMaterial({map:sauce,emissive:'#ff5a28',color:'#8a3a2a',emissiveIntensity:.5,emissiveMap:sauce,roughness:.3,envMapIntensity:.25}):new T.MeshLambertMaterial({map:sauce,emissive:'#a01c06'});volcano.sauce=sauce;
  // 국물 강: 점프대 아래를 흐른다
  // 강이 넘쳐서 낮은 곳의 다른 길을 덮지 않게, 양옆으로 땅이 낮아지거나 다른 길이 나오면 멈춘다
  for(const j of way.JUMPS){const i=j.i+j.len/2|0,p=at(i),y=p.y-6.2,[l,r]=[-1,1].map(s=>{let d=EDGE+8;for(;d<105;d+=3){const q=spot(i,s*(d+3));if(ground(q.x,q.z)<y-1)break;let hit=false;for(const c of[C.P,...way.CUTS.map(c=>c.P)])for(let k=0;k<c.length;k+=3)if((c!=C.P||Math.abs(way.mod(k-i+N/2)-N/2)>60)&&Math.hypot(c[k].x-q.x,c[k].z-q.z)<EDGE+(j.len+34)/2)hit=true;if(hit)break}return d}),o=new T.Mesh(new T.PlaneGeometry(l+r,j.len+34,30,4).translate((l-r)/2,0,0).rotateX(-Math.PI/2),lava);o.position.set(p.x,y,p.z);o.rotation.y=dir(i).h;S.add(o)}
  // 길을 가로지르는 고추 문
  const gate=u=>{const i=way.mark(u),h=dir(i).h;across(u,0);for(const s of[-1,1]){const q=spot(i,s*(EDGE+3.4),-.4);many(chili()[0],glossy,[{x:q.x,y:q.y,z:q.z,r:h+(s>0?Math.PI:0)+Math.PI,s:1.5}])}};gate(.12);gate(.44);gate(.88);
  // 가운데의 뚝배기 화산과 둘레의 작은 뚝배기들
  const pots=roomy(C,rich?6:4,EDGE+16,62,200);volcano.vents=[];pots.forEach((p,n)=>{const R=(p.r-EDGE*.6)*(n?.62:.86),H=n?R*.95:Math.min(58,R*1.15),y=ground(p.x,p.z)-3,g=new T.Group();g.position.set(p.x,y,p.z);S.add(g);
    // 돌산: 울퉁불퉁한 비탈 위에 뚝배기의 테두리
    const b=turn([[R*.5,H*.99],[R*.56,H],[R*.62,H*.95],[R*.6,H*.86],[R*.66,H*.7],[R*.8,H*.42],[R*1.02,H*.14],[R*1.25,-2]].reverse().flatMap((q,i,l)=>i<l.length-1?[0,1,2,3].map(k=>[mix(q[0],l[i+1][0],k/4),mix(q[1],l[i+1][1],k/4)]):[q]),96),v=b.attributes.position;for(let i=0;i<v.count;i++){const x=v.getX(i),h=v.getY(i),z=v.getZ(i),a=Math.atan2(z,x),k=1+(.06*Math.sin(a*7+n)+.04*Math.sin(a*15+h*.3)+.03*Math.sin(a*29+h*.7))*st(H*.92,H*.6,h);v.setXYZ(i,x*k,h,z*k)}smooth(b);const c=mixer('#4a2a28','#a0583e'),run=a=>.42+.22*Math.sin(a*3+n)+.14*Math.sin(a*7+n*2),flow=a=>Math.sin(a*6+n)>.1;
    const m=new T.Mesh(fuse([[b,(x,h,z,k)=>{const a=Math.atan2(z,x);return h>H*.84?(h>H*.97?'#6a4a44':'#3c2826'):flow(a)&&h>H*run(a)?(Math.sin(h*2+a*20)>.7?'#ffa03a':'#ea3a14'):c(.3+k*.5+.25*Math.sin(a*11+h*.5))}]]),rich?M({roughness:.6,clearcoat:.5,bumpScale:5},true):matte);m.castShadow=m.receiveShadow=true;g.add(m);
    const top=new T.Mesh(new T.CircleGeometry(R*.54,60).rotateX(-Math.PI/2),lava);top.position.y=H*.94;g.add(top);const bits=[[rice,1.5],[fishcake,1.1],[egg,1.5],[seaweed,1.4],[rice,1.7],[egg,1.3],[rice,1.3]];bits.slice(0,n?3:7).forEach(([f,s],k)=>{const a=k*2.4,q=R*(.12+.3*(k/7)),e=s*R/26;set(f(),[{x:p.x+Math.cos(a)*q,y:y+H*.94-(f==fishcake?3:.7)*e,z:p.z+Math.sin(a)*q,s:e,r:a,rz:f==fishcake?.5:0}])});volcano.vents.push([p.x,y+H*.95,p.z,R*.4])});
  // 커다란 분식 무리와 나무 대신 대파
  set(rice(),sc(rich?26:14,17,60,4,.9,1.9));set(fishcake(),sc(rich?20:11,17,60,3,.8,1.5));set(egg(),sc(rich?20:11,16,52,3.6,.8,1.6));set(leek(),sc(rich?56:28,16,90,2,.9,1.9));set(seaweed(),sc(rich?16:9,16,50,3,.8,1.4));set(chili(),sc(rich?14:8,18,60,3,.7,1.2));set(X.mushroom(),sc(26,15,40,1.4,1,2));
  // 뾰족한 바위
  const rock=lump(1.6,2,.3,2.2,3);many(fuse([[rock,(x,y,z,n)=>n>.5?'#a35e44':'#5e3530']]),matte,sc(rich?90:40,14.5,80,2.4,.6,2.4))},
 grow(C){const{S,G,rich,calm,many,zone,strew,lawn,O,HALF,EDGE}=C;
  // 고춧가루와 깨가 흩어져 있다
  const cs=['#ff5a2a','#ffd9a0','#c8321a','#6fae3c'].map(c=>new T.Color(c));for(const z of zone(strew(rich?2600:700,HALF+1.5,EDGE+22,.7,2),9))lawn.push(many(new T.DodecahedronGeometry(.16,0),new T.MeshLambertMaterial(),z.map(p=>({...p,y:p.y+.08})),{cast:false,tints:i=>cs[i*3%4]}));
  const ember=drift(C,sp(.07,5,4),new T.MeshBasicMaterial({color:rich?new T.Color(3,1.1,.3):'#ff9a3a'}),90,{rise:2.2,box:54,high:18});
  // 뚝배기에서 오르는 김
  const map=C.paint(128,128,(u,v)=>{const d=Math.hypot(u-.5,v-.5)*2;return[255,236,220,255*(1-st(.15,1,d))*(.5+.5*NF(u,v,3))]}),st0=[];volcano.vents.forEach(([x,y,z,R],n)=>{for(let i=0;i<(n?3:7);i++){const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,opacity:.5}));s.userData=[x,y,z,R,i/(n?3:7)];S.add(s);st0.push(s)}});
  const puff=t=>{for(const s of st0){const[x,y,z,R,o]=s.userData,u=(t*.07+o)%1;s.position.set(x+Math.sin(o*9+t*.3)*R*.5,y+u*R*3.4,z+Math.cos(o*9)*R*.5);s.scale.setScalar(R*(1.1+u*2.4));s.material.opacity=.62*Math.sin(u*Math.PI)}};puff(0);
  return(dt,t,me)=>{if(calm)return;ember(dt,t,me);puff(t);volcano.sauce.offset.set(Math.sin(t*.2)*.05,t*.03%1)}}};
