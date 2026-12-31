// 카트 스킨 시안(테마 세트). 아직 게임에는 나오지 않는다. 바퀴, 의자, 핸들, 캐릭터는 원래 카트의 것을 쓰고 몸통만 바꾼다
// 그림: node mock/draft.js → tests/out/draft_*.png
import * as T from '../../vendor/three.module.min.js';
import {put,sp,cy,tor,cap,turn,brick,loft,fuse} from '../../games/kart/clay.js';
import {createCars} from '../../games/kart/cars.js';
const TAU=6.28319,V=a=>a.map(p=>new T.Vector3(...p)),tube=(l,r,n=40,k=10)=>new T.TubeGeometry(new T.CatmullRomCurve3(V(l)),n,r,k),mix=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),Math.max(0,Math.min(1,t))).getHexString();
const flat=(pts,d,b=.02)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p)));return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3})},starP=(r,k=.48,n=5)=>Array.from({length:n*2},(_,i)=>{const a=i*Math.PI/n+Math.PI/2,q=i%2?r*k:r;return[Math.cos(a)*q,Math.sin(a)*q]});
// 몸통 옆면을 따라가는 줄. a: 단면에서의 각도
const along=(S,a,out=1.01,from=0,to=1)=>{const l=[];for(let j=0;j<=24;j++){const t=(from+(to-from)*j/24)*(S.length-1),i=Math.min(S.length-2,Math.floor(t)),u=t-i,[z,y,w,h,e]=S[i].map((v,k)=>v+(S[i+1][k]-v)*u),x=Math.cos(a),q=Math.sin(a),k=2/Math.max(2,e);l.push([Math.sign(x)*Math.abs(x)**k*w*out,y+Math.sign(q)*Math.abs(q)**k*h*out,z])}return l};
// P: 반짝이는 칠, C: 금속, M: 보통, E: 빛나는 것
const RIDES={
 // 해적선: 나무 널을 이어 붙인 배, 뒤쪽의 높은 선실, 대포와 깃발
 ship(P,C,M,E){const W='#a65f2e',D='#6e3a1c',GOLD='#ffc233',S=[[-2.3,1.02,.8,.62,3.4],[-1.9,1.0,.95,.6,3.4],[-1,.88,1.0,.46,3.4],[.2,.84,.98,.42,3.2],[1.2,.92,.8,.44,2.8],[1.9,1.12,.5,.42,2.4],[2.4,1.36,.2,.3,2.2],[2.62,1.5,.03,.08,2]];
  P.push([loft([[-2.32,1.02,0,0,3],...S,[2.64,1.5,0,0,2]],36,60),(x,y,z)=>mix(D,W,(y-.45)*1.3+.25)]);
  for(const s of[0,Math.PI])for(const[a,c,r]of[[.72,GOLD,.075],[.3,D,.028],[0,D,.028],[-.35,D,.028],[-.75,GOLD,.05]])(c==GOLD?C:M).push([tube(along(S,s?Math.PI-a:a),r,60),c]);
  // 뱃머리의 물고기 장식과 앞돛대
  M.push([put(cap(.075,1.0,12),0,1.72,2.72,{x:1.1}),D]);C.push([put(sp(.27,22,16),0,2.02,3.12,{s:[.72,.9,1.2],x:-.35}),GOLD],[put(flat([[0,0],[-.36,.36],[-.24,0],[-.36,-.36]],.06,.03),.03,1.9,2.86,{y:-Math.PI/2,x:-.3}),GOLD],[put(flat([[-.16,0],[.12,0],[-.12,.24]],.05,.02),.025,2.24,3.06,{y:-Math.PI/2}),GOLD]);for(const s of[-1,1])M.push([put(sp(.062,12,10),s*.165,2.13,3.3),'#ffffff'],[put(sp(.038,10,8),s*.2,2.14,3.33),'#2b2a3c']);
  // 선실: 금테 두른 창과 난간
  P.push([put(brick(1.72,.72,.62,.1),0,1.62,-2.0),'#c23b2a']);C.push([put(brick(1.86,.1,.76,.045),0,2.0,-2.0),GOLD],[put(brick(1.86,.1,.76,.045),0,1.3,-2.0),GOLD]);for(const x of[-.48,0,.48]){C.push([put(brick(.36,.42,.06,.05),x,1.65,-2.32),GOLD]);E.push([put(brick(.25,.31,.06,.05),x,1.65,-2.345),'#ffe08a'])}
  for(const s of[-1,1]){for(const x of[.15,.5,.85])C.push([put(sp(.07,10,8),s*x,2.12,-2.28),GOLD]);
   // 대포와 둥근 창
   for(const z of[-.32,.32]){M.push([put(turn([[0,-.2],[.13,-.2],[.13,.1],[.16,.16],[.16,.26],[.1,.27],[.09,.1],[0,.1]],20),s*1.08,.98,z,{z:-s*Math.PI/2}),'#33313f']);C.push([put(tor(.17,.035,TAU,22,8),s*1.0,.98,z,{y:Math.PI/2}),GOLD])}
   // 등불
   M.push([put(cy(.025,.025,.3,8),s*.86,2.15,-1.72),'#33313f']);E.push([put(sp(.12,14,12),s*.86,2.36,-1.72,{s:[1,1.2,1]}),'#ffd45a']);C.push([put(turn([[0,.12],[.1,.05],[.14,0],[0,0]],16),s*.86,2.48,-1.72),GOLD],[put(cy(.1,.1,.04,16),s*.86,2.21,-1.72),GOLD]);
   E.push([put(sp(.15,16,12),s*.46,1.12,2.0,{s:[1,1,.6]}),'#fff3c4']);C.push([put(tor(.16,.04,TAU,22,8),s*.46,1.12,2.03,{y:s*.35}),GOLD])}
  // 닻
  C.push([put(tor(.2,.045,Math.PI,18,8),0,.62,2.33,{z:Math.PI}),'#dfe6ee'],[put(cap(.045,.42,8),0,.68,2.33),'#dfe6ee'],[put(cap(.035,.22,8),0,.82,2.33,{z:Math.PI/2}),'#dfe6ee']);
  // 깃발: 웃는 만두와 엇갈린 젓가락
  M.push([put(cy(.045,.055,1.5,10),-.72,2.75,-2.12),D]);C.push([put(sp(.09,12,10),-.72,3.54,-2.12),GOLD]);{const g=new T.PlaneGeometry(1.15,.72,24,10),q=g.attributes.position;for(let i=0;i<q.count;i++)q.setZ(i,Math.sin(q.getX(i)*5)*.07);g.computeVertexNormals();const b=g.clone().scale(1,1,-1);b.index.array.reverse();const at=o=>put(o,-.12,3.1,-2.12);M.push([at(g),'#2b2a3c'],[at(b),'#2b2a3c']);for(const f of[-1,1]){M.push([put(sp(.2,18,14),-.14,3.14,-2.12+f*.03,{s:[1.1,.9,.3]}),'#fff7ea'],[put(turn([[0,.17],[.05,.1],[.12,0]],14),-.14,3.28,-2.12+f*.03,{s:[1,1,.4]}),'#fff7ea']);for(const s of[-1,1])M.push([put(sp(.03,8,8),-.14+s*.08,3.14,-2.12+f*.095),'#2b2a3c'],[put(cap(.02,.62,6),-.14,2.96,-2.12+f*.05,{z:s*1.15}),'#ff8a5a'])}}},
 // 호박 마차: 골이 파인 호박, 금빛 덩굴과 왕관
 pumpkin(P,C,M,E){const O='#ff8d1f',GOLD='#ffc83a',g=turn([[0,.36],[.5,.34],[.95,.42],[1.28,.68],[1.4,1.0],[1.3,1.32],[1.12,1.47],[1.0,1.44],[.96,1.22],[0,1.18]],96),q=g.attributes.position,rib=a=>Math.abs(Math.cos(a*5));
  for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),r=Math.hypot(x,z),a=Math.atan2(x,z),k=1-.13*(1-Math.pow(rib(a),.6))*Math.min(1,r/.9);const y=q.getY(i),low=y>1.15&&z>0?.3*Math.min(1,z/.8)*Math.min(1,(y-1.15)/.2):0;q.setXYZ(i,x*k,y-low,z*k*1.5)}g.computeVertexNormals();
  P.push([g,(x,y,z)=>{const a=Math.atan2(x,z/1.5);return mix('#d9560f',mix(O,'#ffb347',(y-.9)*1.2),Math.pow(rib(a),.55)*1.15)}]);
  {const l=Array.from({length:81},(_,i)=>{const a=i/80*TAU,z=Math.cos(a)*1.08;return[Math.sin(a)*1.08,1.47-(z>0?.3*Math.min(1,z/.8):0),z*1.5]});C.push([tube(l,.07,120),GOLD])}
  // 앞뒤의 잎과 돌돌 말린 덩굴
  const spiral=(cx,y0,z0,s,k=1)=>Array.from({length:34},(_,i)=>{const t=i/33,a=t*8.6,r=.4*(1-t*.86);return[cx,y0+Math.sin(a)*r*k,z0+s*(Math.cos(a)*r-.4)]});
  for(const s of[-1,1]){C.push([tube(spiral(s*1.36,1.0,.42,-1).map(([x,y,z])=>[x,y,z+.3]),.045,70),GOLD],[tube(spiral(s*1.36,1.0,-.42,1,-1).map(([x,y,z])=>[x,y,z-.3]),.045,70),GOLD],[put(sp(.1,14,12),s*1.42,1.0,0),'#ff5b7f']);
   for(const z of[1.02,-.98])C.push([put(tor(.66,.075,2.6,26,10),s*1.1,.5,z,{s:[1,1,2.2],y:Math.PI/2,x:.27*(z<0?-1:1),order:'YXZ'}),GOLD]);
   // 앞의 등불
   C.push([tube([[s*.5,1.42,1.5],[s*.72,1.72,1.75],[s*.8,1.6,1.98]],.035,20),GOLD],[put(turn([[0,.2],[.05,.14],[.15,.03],[.15,0],[0,0]],18),s*.8,1.44,1.98),GOLD],[put(cy(.12,.08,.05,16),s*.8,1.12,1.98),GOLD]);E.push([put(turn([[0,-.16],[.09,-.15],[.13,0],[.12,.15],[0,.16]],18),s*.8,1.29,1.98),'#fff0a8']);
   P.push([put(flat([[0,0],[.18,.3],[.1,.42],[.3,.62],[.12,.72],[0,1.05],[-.12,.72],[-.3,.62],[-.1,.42],[-.18,.3]],.04,.03),s*.16,1.74,-1.62,{x:-.5,y:Math.PI+s*.75,s:.8,order:'YXZ'}),s>0?'#57b03a':'#6cc247'])}
  C.push([put(flat(starP(.24),.08,.03),0,1.05,2.03,{x:-.1}),GOLD]);
  M.push([tube([[0,1.4,-1.5],[0,1.8,-1.85],[.1,2.25,-1.9],[.32,2.5,-1.75],[.5,2.38,-1.6]],.1,40),'#5f8f2f']);M.push([tube(Array.from({length:36},(_,i)=>{const t=i/35;return[-.1-t*.75,1.75+t*.3+Math.sin(t*19)*.13,-1.75+Math.cos(t*19)*.13-t*.1]}),.03,90,8),'#7fc24a']);
  // 의자 위의 왕관
  {const y=1.98,z=-1.08;C.push([put(cy(.42,.38,.16,30),0,y,z,{s:[1,1,.55]}),GOLD]);for(let i=0;i<7;i++){const a=i/7*TAU;C.push([put(turn([[0,.3],[.1,0],[0,0]],10),Math.sin(a)*.4,y+.05,z+Math.cos(a)*.22),GOLD],[put(sp(.05,10,8),Math.sin(a)*.4,y+.36,z+Math.cos(a)*.22),i%2?'#ff5b7f':'#59c8ff'])}}},
 // 비행접시: 은빛 원반, 둘레의 불빛, 앞유리와 더듬이
 saucer(P,C,M,E,X){const LAV='#c9c4f4',GO=[1,1,1.32],L=['#ff6fa5','#ffe04a','#5fe39a','#59c8ff'];
  P.push([put(turn([[0,.42],[.8,.46],[1.35,.74],[1.62,.93],[1.66,1.0],[1.6,1.07],[1.25,1.22],[1.02,1.38],[.94,1.38],[.9,1.2],[0,1.16]],80),0,0,0,{s:GO}),(x,y)=>y>1.09?mix(LAV,'#f4f2ff',(y-1.09)*3.6):y>.9?'#7a5cf0':mix('#5b46c8','#8e7bf0',(y-.42)*2)]);
  C.push([put(tor(.98,.055,TAU,70,10),0,1.39,0,{x:Math.PI/2,s:[1,1.32,1]}),'#ffffff'],[put(tor(1.65,.05,TAU,80,8),0,1.0,0,{x:Math.PI/2,s:[1,1.32,1]}),'#e8e4ff']);
  for(let i=0;i<16;i++){const a=(i+.5)/16*TAU;E.push([put(sp(.1,14,10),Math.sin(a)*1.38,1.17,Math.cos(a)*1.38*1.32,{s:[1,.7,1]}),L[i%4]]);C.push([put(tor(.115,.025,TAU,18,6),Math.sin(a)*1.38,1.155,Math.cos(a)*1.38*1.32,{x:Math.PI/2}),'#ffffff'])}
  E.push([put(tor(1.0,.07,TAU,60,8),0,.46,0,{x:Math.PI/2,s:[1,1.32,1]}),'#8ff4ff']);
  // 앞유리
  X.push(put(new T.SphereGeometry(1.0,40,20,Math.PI*1.06,Math.PI*.88,.62,.95),0,1.3,.1,{s:[1,1.05,1.28],y:Math.PI}));
  for(const s of[-1,1]){M.push([tube([[s*.62,1.35,-1.25],[s*.78,1.95,-1.5],[s*1.0,2.45,-1.5]],.035,24),'#8e7bf0']);E.push([put(sp(.15,16,12),s*1.0,2.52,-1.5),s>0?'#ff6fa5':'#ffe04a']);
   C.push([put(turn([[.12,-.3],[.2,-.26],[.2,.1],[.29,.36],[.25,.36],[.16,.1],[0,.1]],24),s*.5,1.0,-2.12,{x:-1.45}),'#ffffff']);E.push([put(cy(.17,.17,.03,20),s*.5,1.03,-2.33,{x:-1.45}),'#8ff4ff']);
   E.push([put(sp(.17,18,14),s*.55,1.0,2.03,{s:[1.25,.8,.6],y:s*.3}),'#fffbe0'])}
  // 꼬리 날개와 별
  P.push([put(flat([[0,0],[.75,0],[.95,.75],[.62,.68]],.06,.03),.03,1.28,-1.25,{y:Math.PI/2}),'#7a5cf0']);C.push([put(flat(starP(.17),.16,.02),-.08,1.72,-1.92,{y:Math.PI/2}),'#ffd451'])},
 // 케이크 카트: 딸기 크림이 흘러내리는 생일 케이크
 cake(P,C,M,E){const PINK='#ff9cc0',SP='#ffdc95',K=1.42,ring=(R,n,f)=>{for(let i=0;i<n;i++){const a=(i+.5)/n*TAU;f(Math.sin(a)*R,Math.cos(a)*R*K,a,i)}};
  M.push([put(turn([[0,.36],[1.15,.36],[1.24,.44],[1.26,.7],[1.26,1.0],[1.18,1.16],[0,1.16]],72),0,0,0,{s:[1,1,K]}),(x,y)=>y>.66&&y<.8?'#fff7ea':SP]);
  ring(1.26,26,(x,z,a,i)=>M.push([put(sp(.07,10,8),x,.73,z),i%2?'#ff4d62':'#fff7ea']));
  P.push([put(turn([[1.2,.98],[1.32,1.0],[1.36,1.12],[1.3,1.26],[1.12,1.33],[.95,1.3],[.9,1.16],[0,1.14]],72),0,0,0,{s:[1,1,K]}),PINK]);
  ring(1.3,22,(x,z,a,i)=>P.push([put(cap(.1,.12+(i*7%5)*.055,10),x,1.0-(i*7%5)*.03,z),PINK]));
  // 크림과 딸기를 번갈아
  ring(1.12,16,(x,z,a,i)=>{if(Math.cos(a)<-.72||Math.cos(a)>.8)return;if(i%2)M.push([put(turn([[0,.3],[.03,.24],[.1,.16],[.09,.12],[.17,.05],[.16,0],[0,0]],16),x,1.3,z),'#fffaf0']);else{P.push([put(turn([[0,.33],[.07,.28],[.16,.1],[.13,.01],[0,0]],18),x,1.3,z,{x:Math.PI,s:1}).translate(0,.34,0),'#f2314a']);M.push([put(cy(.11,.05,.04,7),x,1.65,z),'#5fae3c'])}});
  // 뒤쪽의 작은 층과 초
  const bz=-1.62;P.push([put(turn([[0,.0],[.62,0],[.66,.08],[.66,.46],[.58,.58],[0,.6]],48),0,1.24,bz,{s:[1.35,1,.72]}),'#fff3df']);P.push([put(tor(.62,.075,TAU,50,10),0,1.8,bz,{x:Math.PI/2,s:[1.35,.72,1]}),PINK],[put(tor(.66,.075,TAU,50,10),0,1.3,bz,{x:Math.PI/2,s:[1.35,.72,1]}),'#ff4d62']);
  for(const[x,c]of[[-.5,'#59c8ff'],[0,'#ffcf33'],[.5,'#8de36c']]){M.push([put(cy(.075,.075,.62,16),x,2.12,bz),(X,y)=>Math.sin(y*32+X*9)>0?'#fffaf0':c]);E.push([put(turn([[0,.3],[.04,.2],[.1,.08],[.08,0],[0,-.02]],14),x,2.47,bz),'#ffb52e'],[put(turn([[0,.17],[.05,.06],[0,0]],10),x,2.47,bz+.05),'#fff3b0'])}
  // 앞: 초콜릿 이름표와 등불 사탕
  M.push([put(brick(.95,.42,.1,.08),0,.86,1.83,{x:-.08}),'#6b341c'],[put(flat([[0,-.13],[.16,.03],[.13,.13],[.05,.14],[0,.08],[-.05,.14],[-.13,.13],[-.16,.03]],.03,.015),0,.85,1.9,{x:-.08}),'#ffd9e6']);
  for(const s of[-1,1]){E.push([put(sp(.18,18,14),s*.72,1.0,1.62,{s:[1,1,.7],y:s*.35}),'#fff3c4']);P.push([put(tor(.19,.055,TAU,24,8),s*.72,1.0,1.64,{y:s*.35}),'#ff4d62']);C.push([put(turn([[.1,-.4],[.15,-.36],[.15,.1],[.2,.32],[.15,.32],[0,.1]],20),s*.45,.72,-1.98,{x:-1.4}),'#fff'])}
  for(let i=0;i<44;i++){const a=i*2.4,r=1.25+(i%3)*.03;M.push([put(cap(.022,.09,5),Math.sin(a)*(r-.02+.09),1.1+(i*.37%1)*.1,Math.cos(a)*(r+.07)*K,{z:i,x:a}),['#59c8ff','#ffe04a','#8de36c','#ffffff'][i%4]])}}};
// 부스터 효과: 뒤로 흩어지는 것들
const TRAIL={ship:(i,r)=>[sp(.04+r*.1,12,9),['#bfeaff','#ffffff','#6cc8f5'][i%3]],pumpkin:(i,r)=>[i%3?sp(.04+r*.05,8,6):flat(starP(.12+r*.06,.3,4),.03,.01),['#ffd23e','#fff1a8','#ffb52e'][i%3]],saucer:(i,r)=>[flat(starP(.07+r*.1),.04,.015),['#fff3a0','#b9a5ff','#8ff4ff'][i%3]],cake:(i,r)=>[brick(.2,.02,.13,.01,1),['#ff6fa5','#ffe04a','#59c8ff','#8de36c','#b98cff'][i%5]]};
export const KARTS={ship:['해적선','bento_pirate','물보라'],pumpkin:['호박 마차','fridge_princess','금가루'],saucer:['비행접시','fruit_alien','별빛 꼬리'],cake:['케이크 카트','tok_party','색종이']};
export function draftKart(G,id,boost){const cars=createCars(G),k=cars.build('tofu','#5a3a2a',KARTS[id][1]),b=k.body,P=[],C=[],M=[],E=[],X=[],phys=o=>new T.MeshPhysicalMaterial({vertexColors:true,...o});for(const i of[0,1,3])b.children[i].visible=false;
 RIDES[id](P,C,M,E,X);const mesh=(l,m)=>{if(!l.length)return;const o=new T.Mesh(fuse(l),m);o.castShadow=o.receiveShadow=true;b.add(o);return o};M.push([put(brick(1.5,.2,2.9,.1),0,.42,0),'#2a2320']);
 mesh(P,phys({roughness:.24,clearcoat:1,clearcoatRoughness:.05}));mesh(C,phys({roughness:.2,metalness:.35,clearcoat:.6}));mesh(M,phys({roughness:.6}));const e=mesh(E,new T.MeshBasicMaterial({vertexColors:true}));if(e)e.castShadow=false;
 for(const g of X){const o=new T.Mesh(g,new T.MeshPhysicalMaterial({color:'#a8ecff',transparent:true,opacity:.34,roughness:.04,clearcoat:1,side:2,depthWrite:false}));b.add(o)}
 if(boost){const l=[];for(let i=0;i<95;i++){const r=(i*.618)%1,t=((i*.7549)%1)**.8,q=TRAIL[id](i,r),w=.35+t*1.15;l.push([put(q[0],Math.sin(i*2.4)*w,.45+t*.5+Math.abs(Math.cos(i*1.7))*w*.95,-2.6-t*3.1,{x:i*1.3,y:i*2.1,z:i}),q[1]])}const o=new T.Mesh(fuse(l),id=='cake'?new T.MeshStandardMaterial({vertexColors:true,roughness:.6}):new T.MeshBasicMaterial({vertexColors:true}));o.castShadow=false;b.add(o);cars.pose({...k,boost:1,fire:1},0,0)}
 k.look?.('happy');return k.g}
