// 솜사탕 하늘(별 넷): 구름바다 위에 뜬 와플 길, 길 위로 지나가는 다리, 솜사탕 나무, 마카롱 관람차, 무지개와 풍선
import * as T from '../../vendor/three.module.min.js';
import {NF,NG,noiseSky,half,rgb,blend,st,mix} from './grain.js';
import {put,sp,cy,tor,cap,brick,turn,lump,fuse,cl} from './clay.js';
import * as X from './props.js';
import {slab,roomy,fluff,balloons,drift,star,TAU} from './wonder.js';
const TONE=[['#ffb3d6','#ff7fb8'],['#fffafc','#d9c8f2'],['#a9ddff','#74b2f2'],['#fff0b8','#ffcf7a']];
// 솜사탕 나무: 꽂이에 감긴 커다란 솜사탕
const candy=([a,b],n)=>{const f=fluff(a,b,n);f.scale(3.1,3.6,3.1);f.translate(0,7.2,0);const g=fluff(a,b,n+5);g.scale(2.1,2,2.1);g.translate(.4,10.2,.2);return[fuse([[put(turn([[0,-1],[.12,-1],[.55,5],[0,5]],14),0,0,0),(x,y)=>Math.sin(y*6+Math.atan2(y,x))>0?'#ff8fbb':'#ffffff']]),mergeC([f,g])]};
// 색이 이미 칠해진 조각들을 하나로
function mergeC(l){const c=new T.Color();return fuse(l.map(g=>{const k=g.attributes.color,p=g.attributes.position,m=new Map();for(let i=0;i<p.count;i++)m.set(p.getX(i)+','+p.getY(i)+','+p.getZ(i),i);return[g,(x,y,z)=>c.fromBufferAttribute(k,m.get(x+','+y+','+z))]}))}
export const cloud={
 // 어려움 길에서 굴러다니는 알사탕
 roller:()=>fuse([[sp(1.75,36,26),(x,y,z)=>['#ff8fbb','#fffafc','#8fcbff','#fffafc'][Math.floor((Math.atan2(z,y)/TAU+1)*8+x*.6)%4]]]),
 seat:{i:60,d:0,turn:3.14,up:2.4},
 fog:['#ffe3f0',170,620],sun:['#ffe6cf',3.7,2.4],hemi:['#fff0fb','#ffd9ec',.75,1.9],env:.66,glow:1,sky:['#6fa8ff','#ffdcec','#ffc4de'],float:true,
 dome:(u,v)=>{const y=(v-.5)*2,a=blend(rgb('#ffd3e6'),rgb('#ffe9d8'),st(-.2,-.02,y)),b=blend(blend(a,rgb('#a9cdff'),st(.0,.2,y)),rgb('#5b96f2'),st(.18,.7,y)),n=noiseSky(u,v*1.7),k=st(.44,.62,n)*st(-.02,.08,y)*(1-st(.75,.95,y));return blend(b,blend([255,255,255],[255,196,222],st(.45,.85,noiseSky(u+.008,v*1.7+.03))),k)},
 far:[],hill:()=>0,tint:(x,z,q)=>q.setRGB(1,1,1),land:()=>[255,255,255],landRough:.9,
 skirt:o=>slab(o,'#fff4e0','#ffb4d4'),cliff:'#ffd0e4',ramp:[255,120,176],
 // 구운 와플: 네모 칸마다 오목하고 시럽이 고였다
 road:(u,v)=>{const x=u*6%1,y=v*12%1,e=Math.min(x,y,1-x,1-y),n=NF(u,v,5),p=st(.1,.2,e),q=NG(Math.floor(u*6)/6+.05,Math.floor(v*12)/12+.03,2),b=blend(rgb('#ffdca0'),rgb('#f4b868'),st(.3,.75,n)),c=blend(rgb('#eaa95a'),rgb('#f9cf8e'),st(.2,.5,e)*.7+n*.3);return blend(blend(b,c,p),q>.6?[255,150,190]:q<.38?[255,246,226]:[214,140,60],p*(q>.6||q<.38?.62:.14))},
 roadBump:(u,v)=>{const x=u*6%1,y=v*12%1,e=Math.min(x,y,1-x,1-y);return 1-st(.08,.2,e)*.7},roadLook:{bumpScale:4,roughness:.55,envMapIntensity:.8},
 curb:(u,v)=>{const q=(v*4+u*.35)%1;return q<.25?[255,126,178]:q<.5?[255,255,255]:q<.75?[120,196,255]:[255,255,255]},
 post:()=>fuse([[put(cy(.13,.13,2.3,8),0,1,0),(x,y)=>Math.sin(y*9)>0?'#ff8fbb':'#ffffff'],[put(star(.55,.2),0,2.5,0),'#ffd84a']]),rope:'#ffffff',bumper:()=>sp(.1),
 dust:['#ffffff','#ffc4de'],smoke:'#fff2f8',
 decor(C){const{S,rich,rnd,near,used,scatter,set,many,across,M,glossy,matte,EDGE,N,P,at,spot,paint,calm,way}=C,soft=rich?M({roughness:.95,bumpScale:5}):matte,puffs=TONE.map(([a,b],i)=>fluff(a,b,i+1,2));
  // 길을 받치는 솜사탕: 길 양옆과 아래에 뭉게뭉게
  {const L=TONE.map(()=>[]);for(let i=0;i<N;i+=rich?4:7){if(way.gap(i))continue;for(const s of[-1,1]){const q=spot(i,s*(EDGE+1.4+rnd()*1.6),-5-rnd()*1.6);L[(i/4+(s>0?1:0)|0)%3].push({x:q.x,y:q.y,z:q.z,r:rnd()*TAU,s:3.2+rnd()*2.2})}if(i%3==0){const q=spot(i,(rnd()-.5)*14,-11);L[1].push({x:q.x,y:q.y,z:q.z,r:rnd()*6,s:6+rnd()*2})}}for(const c of way.CUTS)for(let j=0;j<c.L;j+=4)for(const s of[-1,1]){const q=c.spot(j,s*(c.half+1),-3.4);L[(j/4|0)%3].push({x:q.x,y:q.y,z:q.z,r:rnd()*6,s:2.6+rnd()*1.2})}L.forEach((l,i)=>{for(const z of C.zone(l,6))many(puffs[i],soft,z.filter(p=>!C.inView(p.x,p.y,p.z,p.s*1.55)),{cast:false})})}
  // 저 아래 구름바다
  {const m=new T.Mesh(new T.PlaneGeometry(1100,1100).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:paint(512,512,(u,v)=>{const n=NF(u,v,5);return blend(rgb('#ffbfdb'),rgb('#fff6fa'),st(.3,.65,n))},5,5)}));m.position.y=-42;S.add(m);const l=[];for(let i=0;i<(rich?150:80);i++){const a=i*2.4,R=30+Math.sqrt(i/150)*300;l.push({x:Math.cos(a)*R,y:-42+rnd()*3,z:Math.sin(a)*R,r:rnd()*6,s:15+rnd()*16})}const big=fluff('#ffffff','#ffc7e0',8,2);for(const z of C.zone(l,4))many(big,soft,z,{cast:false,recv:false})}
  // 젤리 무지개 문과 도넛 문
  set(X.donut(),[{...across(.08,3.6),s:EDGE/11.5}]);many(X.rainbow()[0],rich?new T.MeshPhysicalMaterial({vertexColors:true,roughness:.12,clearcoat:1,transparent:true,opacity:.86}):glossy,[{...across(.355,-.6),s:EDGE/11.5},{...across(.92,-.6),s:EDGE/11.5}]);
  // 마카롱 관람차와 커다란 구름 섬
  const free=roomy(C,rich?9:6,EDGE+14,40,215),isle=[];cloud.wheel=null;free.forEach((p,n)=>{const y=p.y-8,R=p.r-EDGE*.55;isle.push({x:p.x,y:y-R*.28,z:p.z,r:n,s:R*.82});
    if(n==0){const g=new T.Group(),w=new T.Group(),W=Math.min(27,p.r-EDGE-4);g.position.set(p.x,y,p.z);g.rotation.y=.5;const L=[[tor(W,.7,TAU,90,12),'#ff7fb4'],[tor(W*.86,.4,TAU,90,8),'#ffffff'],[put(cy(2.4,2.4,5,26),0,0,0,{x:Math.PI/2}),'#ffd84a']];for(let i=0;i<12;i++)L.push([put(cy(.24,.24,W,8),Math.cos(i/12*TAU)*W/2,Math.sin(i/12*TAU)*W/2,0,{z:i/12*TAU+Math.PI/2}),i%2?'#ffffff':'#9fd6ff']);for(const z of[-1.7,1.7]){const o=new T.Mesh(fuse(L.map(([a,b])=>[a.clone(),b])),glossy);o.position.z=z;o.castShadow=true;w.add(o)}const cab=[];for(let i=0;i<12;i++){const o=new T.Group(),c=['#ff9fc0','#a8e0b0','#ffd76a','#b9a5f2'][i%4];for(const[q,m]of[[fuse([[put(turn([[0,1.9],[1.5,1.75],[2.35,1.1],[2.6,.3],[2.5,0],[0,0]],30),0,-1.4,0),c],[put(turn([[0,-1.9],[1.5,-1.75],[2.35,-1.1],[2.6,-.3],[2.5,0],[0,0]].reverse(),30),0,-2.6,0),c],[put(cy(2.35,2.35,1.3,30),0,-2,0),'#fff4e2']]),matte]]){const k=new T.Mesh(q,m);k.castShadow=true;o.add(k)}o.position.set(Math.cos(i/12*TAU)*W,Math.sin(i/12*TAU)*W,0);w.add(o);cab.push(o)}w.position.y=W+7;const leg=new T.Mesh(fuse([-1,1].flatMap(z=>[-1,1].map(s=>[put(cy(.7,1,W+9,14),s*W*.3,(W+7)/2-1,z*4.6,{z:s*.56}),'#fff4ea']))),glossy);leg.castShadow=true;g.add(w,leg);S.add(g);cloud.wheel={w,cab}}
    else{const o=[X.cupcake(['#ffb3cd','#c9a2ff','#a9ddff'][n%3]),X.macarons(),X.pancakes(),X.strawberry()][n%4],s=[3.2,3.2,1.9,3.4][n%4]*Math.min(1,R/26);set(o,[{x:p.x,y:y+R*.42,z:p.z,s,r:n}])}});many(fluff('#fffdfd','#ffc3de',6),soft,isle,{cast:false});
  // 작은 구름 섬 위의 솜사탕 나무와 사탕들
  const on=(l,g,k=0)=>{l.forEach(p=>p.y+=k-rnd()*9);many(puffs[1],soft,l.map(p=>({...p,y:p.y-.7*p.s,s:3.7*p.s})),{cast:false});set(g,l,soft)};TONE.slice(0,3).forEach((t,i)=>on(scatter(rich?15:8,EDGE+8,70,4.4,.9,1.8),candy(t,i+2)));
  on(scatter(9,EDGE+7,46,3.4,.8,1.2),X.lolly());on(scatter(7,EDGE+7,46,3.4,.8,1.2),X.lolly('#7cc4ff','#ffffff'));on(scatter(8,EDGE+7,40,3,.8,1.1),X.cane());on(scatter(7,EDGE+7,46,4,.9,1.4),X.cupcake());on(scatter(7,EDGE+7,46,3.4,1,1.7),X.strawberry())},
 grow(C){const{S,rich,calm,O}=C,fly=balloons(C,[['#ff6fa5','#fff3f8',-190,44,-20,2],['#54b4ff','#ffffff',40,58,-60,1.6],['#ffc53a','#ff8a4f',190,42,40,2.1],['#9adf6a','#fffbe8',-60,52,90,1.5],['#c98bff','#fff0fa',150,62,-210,2.3],['#ff8a5a','#fff3dc',-10,48,210,1.8]]),dots=drift(C,star(.12,.04),new T.MeshBasicMaterial({color:rich?new T.Color(1.6,1.35,.8):'#fff0b0'}),110,{rise:.5,box:56,high:18});
  return(dt,t,me)=>{if(calm)return;fly(t);dots(dt,t,me);const f=cloud.wheel;if(f){f.w.rotation.z=t*.12;for(const c of f.cab)c.rotation.z=-t*.12}}}};
