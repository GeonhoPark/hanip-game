// 소풍 식탁의 풍경: 언덕이 있는 풀밭, 도마 길, 사탕 연석, 흔들리는 풀과 꽃, 커다란 간식들
import * as T from '../../vendor/three.module.min.js';
import {NF,NG,noiseSky,half,rgb,blend,st,mix,TAU} from './grain.js';
import {put,sp,cy,brick,turn,fuse,cl} from './clay.js';
import * as X from './props.js';
const plank=u=>Math.floor(u*8),grain=(u,v)=>{const p=plank(u),x=u*8-p,q=NF((u+p*.37)%1,(v*.12+p*.61)%1,5),l=NF((u*6+p*.2)%1,(v*.05+p*.3)%1,3);return{p,x,q,ring:.5+.5*Math.sin((x*2.2+q*5+l*3)*5),seam:Math.min(st(0,.035,x),st(0,.035,1-x)),end:Math.min(1,Math.abs(((v+p*.37)%1)-.5)*180)}};
const cuts=(u,v)=>st(.985,1,Math.sin((u*31+v*17+Math.sin(v*9)*.4)*3.1))*st(.6,.75,NG(u,v,3))+st(.988,1,Math.sin((u*29-v*13)*3.7))*st(.62,.78,NG(v,u,3));
export const picnic={
 // 어려움 길에서 굴러다니는 수박
 roller:()=>fuse([[sp(1.75,36,26),(x,y,z)=>Math.sin(Math.atan2(z,y)*8+Math.sin(x*3)*.7)>.25?'#1f6b34':'#6cc04a']]),
 // 로비에서 카트가 서는 자리(칸, 옆자리)와 보는 쪽. turn은 길 방향에서 돌린 각, up은 눈높이
 seat:{i:600,d:0,turn:3.14,up:2.6},
 fog:['#c4e6f2',120,520],sun:['#ffeccb',3.9,2.5],hemi:['#fff6e8','#cfe0a0',.3,1.8],env:.62,glow:1,sky:['#5aaef0','#dff1f6','#7fae4c'],
 dome:(u,v)=>{const y=(v-.5)*2,b=blend(rgb('#d9f0f6'),rgb('#3f9fe9'),st(0,.62,y)),n=noiseSky(u,v*1.6),k=st(.5,.72,n)*st(.02,.14,y)*(1-st(.7,.95,y)),sh=st(.5,.9,noiseSky(u+.006,v*1.6+.02));return blend(b,blend([255,255,255],[205,222,238],sh*.7),k)},
 // 먼 산과 숲 [거리, 높이, 색, 굴곡, 잔물결]
 far:[[470,58,'#9fc9dc',3,.5],[400,36,'#8cc4a4',7,1],[330,20,'#74b765',13,1.6]],
 hill:(x,z)=>{const r=Math.hypot(x,z);return 4.2+4*Math.sin(x*.031+1.3)*Math.cos(z*.036+.4)+2.2*Math.sin(x*.071+z*.052)+20*st(175,300,r)},
 tint(x,z,q){const k=.5+.5*Math.sin(x*.045+Math.sin(z*.03)*2)*Math.cos(z*.05);return q.setRGB(.82+.2*k,.9+.12*k,.74+.2*(1-k))},
 land:(u,v)=>{const n=NF(u,v,5),k=NG(u,v,4),s=NF((u*7)%1,(v*3)%1,3);return blend(blend(rgb('#5a9a36'),rgb('#8cc04e'),st(.25,.75,n)),rgb('#bcd66a'),st(.6,.85,k)*.5+Math.max(0,s-.62)*1.2)},landRough:.95,
 road:(u,v)=>{const g=grain(u,v),b=blend(rgb(['#e3a765','#dc9a55','#e8b172','#d69350'][(g.p*3)%4]),rgb('#b97536'),g.ring*.34+st(.55,.9,g.q)*.25),k=Math.min(g.seam,st(0,1,g.end)),e=blend(rgb('#7d4a22'),b,.25+.75*k);return blend(e,rgb('#f7d4a0'),cl(cuts(u,v),0,1)*.35)},
 roadBump:(u,v)=>{const g=grain(u,v);return cl(.62+.12*g.ring,0,1)*Math.min(g.seam,st(0,1,g.end))-cl(cuts(u,v),0,1)*.2},roadLook:{bumpScale:3.2,roughness:.52,envMapIntensity:.8},
 curb:(u,v)=>{const q=(v*4+u*.35)%1;return blend([255,58,58],[255,250,242],half(q))},
 post:()=>fuse([[put(cy(.1,.1,2.7,8),0,1.2,0),'#e8bd82'],[put(sp(.42,10,7),0,1.0,0),'#8fd06a'],[put(sp(.42,10,7),0,1.72,0),'#fffaf0'],[put(sp(.42,10,7),0,2.42,0),'#ff8fb1']]),rope:'#fff1d6',
 bumper:()=>fuse([[turn([[0,-.42],[1,-.46],[1.28,-.4],[1.36,-.2],[1.36,.2],[1.28,.4],[1,.46],[0,.42]],26),(x,y,z)=>Math.hypot(x,z)>1.04?'#20402f':'#fffdf4'],[put(brick(.62,.12,.62,.05),-.32,.46,.2),'#ff8a2b'],[put(brick(.6,.12,.6,.05),.4,.46,.15),'#ffd43a'],[put(brick(.5,.12,.5,.05),.02,.46,-.45),'#4aa63f']]),
 dust:['#6fb53a','#a8d85a'],smoke:'#fff6e8',
 decor(C){/* 길에서 떨어진 거리는 좁은 길(울타리까지 11.5) 때 값이라 넓어진 만큼 더한다 */const W=C.EDGE-11.5,scatter=(n,a,b,...o)=>C.scatter(n,a+W,b+W,...o);const{S,rich,paint,rnd,near,clear,fits,place,set,many,across,ground,std,fine,M,glossy,matte,crumb,spot,dir,N}=C;
 // 길을 가로지르는 도넛과 젤리 무지개
 set(X.donut(),[{...across(.235,3.6),s:C.EDGE/11.5}]);{const[g]=X.rainbow(),m=rich?new T.MeshPhysicalMaterial({vertexColors:true,roughness:.12,clearcoat:1,transparent:true,opacity:.82,emissive:'#fff',emissiveIntensity:.0}):glossy;many(g,m,[{...across(.655,-.6),s:C.EDGE/11.5}])}
 // 큰 간식 무리: 체크무늬 돗자리 위에 놓는다
 const kinds=[['pancakes',1.25],['mug',1.35],['basket',1.15],['onigiri',1.5],['cupcake',1.5],['melon',1.15],['macarons',1.5],['cheese',1.3]],got={};let bi=0;const cloths=[];
 for(let t=0;t<700&&bi<17;t++){const i=Math.floor(((bi*.618+.03)%1)*N+rnd()*40),s=rnd()<.5?-1:1,d=s*(24+W+rnd()*16),q=spot(i,d);if(!clear(q.x,q.z,21.5+W)||!fits(q.x,q.z,12.5))continue;const[k,z]=kinds[bi%kinds.length],o=place(q.x,q.z,12,{s:z,r:dir(i).h+(s>0?Math.PI/2:-Math.PI/2)*-1+rnd()*.7-.35});let m=-9;for(const[a,b]of[[0,0],[5,0],[-5,0],[0,5],[0,-5]])m=Math.max(m,ground(q.x+a,q.z+b));o.y=m-.25;(got[k]||=[]).push(o);cloths.push([o,bi]);bi++}
 for(const k in got)set(X[k](),got[k],k=='basket'||k=='pancakes'?crumb:matte);
 {const cloth=(a,b,c)=>paint(256,256,(u,v)=>{const x=Math.floor(u*4)%2,y=Math.floor(v*4)%2,w=.94+.06*Math.sin(u*400)*Math.sin(v*400);return blend([255,252,245],rgb(x&&y?c:x||y?b:a),x||y?1:0).map(k=>k*w)}),C=[cloth('#fff','#ff9c94','#ee4a45'),cloth('#fff','#9fd0f5','#3f8fe0'),cloth('#fff','#ffdf8a','#ffb52e')],MM=C.map(m=>std('#fff',rich?{map:m,roughness:.95,bumpMap:fine,bumpScale:1.5,side:2}:{map:m}));
  for(const[o,i]of cloths){const g=new T.PlaneGeometry(23,23,18,18).rotateX(-Math.PI/2),p=g.attributes.position,a=o.r+.5,ca=Math.cos(a),sa=Math.sin(a);for(let j=0;j<p.count;j++){const x=p.getX(j),z=p.getZ(j),X0=o.x+x*ca+z*sa,Z0=o.z-x*sa+z*ca,e=st(6,11,Math.hypot(x,z));p.setXYZ(j,X0,mix(o.y+.28,ground(X0,Z0)+.22,e)+.1*Math.sin(x*1.1+z*.7)*e,Z0)}g.computeVertexNormals();const uv=g.attributes.uv;for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*2.5,uv.getY(j)*2.5);const m=new T.Mesh(g,MM[i%3]);m.receiveShadow=true;S.add(m)}}
 // 나무와 작은 간식들
 const trees=scatter(rich?84:50,21,95,4,.9,1.8);trees.forEach((p,i)=>p.k=i%3);[1,2,3].forEach((k,i)=>set(X.broccoli(k),trees.filter(p=>p.k==i),rich?M({roughness:.85,bumpScale:4}):matte));
 set(X.lolly(),scatter(8,16,30,3,.75,1.15));set(X.lolly('#45b4ff','#f4fbff'),scatter(7,16,34,3,.75,1.2));set(X.lolly('#ffb52e','#fff8e4'),scatter(6,16,34,3,.7,1.1));set(X.cane(),scatter(14,15.5,24,2,.6,.85));set(X.strawberry(),scatter(26,15.5,42,2.2,.7,1.5));set(X.mushroom(),scatter(46,14.5,40,1.2,.6,1.5));},
 grow(C){const W=C.EDGE-11.5;const{S,G,rich,calm,rnd,many,zone,strew,sway,lawn,O,glossy,matte,HALF}=C,tint=(x,z,c)=>picnic.tint(x,z,c);
 {const v=[],nn=[],k=[],lo=new T.Color('#4c8a2a'),hi=new T.Color('#b4d863');for(let b=0;b<7;b++){const a=b*2.4,q=.05+.09*(b%3),x=Math.cos(a)*q*1.6,z=Math.sin(a)*q*1.6,h=.5+.16*(b*7%5)/2,w=.055,lx=Math.cos(a)*.2,lz=Math.sin(a)*.2,cx=-Math.sin(a)*w,cz=Math.cos(a)*w,pt=[[x-cx,0,z-cz,0],[x+cx,0,z+cz,0],[x-cx*.7+lx*.35,h*.55,z-cz*.7+lz*.35,.6],[x+cx*.7+lx*.35,h*.55,z+cz*.7+lz*.35,.6],[x+lx,h,z+lz,1]];for(const j of[0,1,2,1,3,2,2,3,4]){const p=pt[j];v.push(p[0],p[1],p[2]);nn.push(lx*.8,1,lz*.8);const c=lo.clone().lerp(hi,p[3]);k.push(c.r,c.g,c.b)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('color',new T.Float32BufferAttribute(k,3));
  const m=sway(new T.MeshLambertMaterial({vertexColors:true,side:2}),.35);const c=new T.Color();for(const z of zone(strew(rich?14000:3500,HALF+1.5,30+W,.85,1.8),12))lawn.push(many(g,m,z,{cast:false,tints:(i,p)=>tint(p.x,p.z,c).multiplyScalar(.85+(i%7)*.045)}))
  const petals=(n,r,c,mid,h)=>{const L=[[put(cy(.03,.035,h,5),0,h/2,0),'#4f9a2e']];for(let i=0;i<n;i++){const a=i/n*TAU;L.push([put(put(sp(r*.52,7,5),r*.62,0,0,{s:[1.25,.28,.72]}),0,h,0,{z:.22,y:a,order:'YXZ'}),c])}L.push([put(sp(r*.36,8,6),0,h+.05,0,{s:[1,.7,1]}),mid]);return fuse(L)};const fm=sway(new T.MeshLambertMaterial({vertexColors:true}),.12);for(const[g,n]of[[petals(8,.3,'#ffffff','#ffc52e',.75),420],[petals(5,.34,'#ff86b0','#ffe27a',.85),300],[petals(6,.3,'#ffd23f','#ff8a2e',.65),300],[petals(5,.28,'#a98bff','#fff3b0',.7),220]])for(const z of zone(strew(rich?n:n/3|0,HALF+2.2,38+W,.9,1.7),5))lawn.push(many(g,fm,z,{cast:false}))}
 // ---- 하늘을 떠다니는 풍선과 꽃잎
 const air=[['#ff5a5a','#fff3e2',-190,64,-60,1.9],['#4db0ff','#fff8ea',30,80,-215,2.2],['#ffc53a','#ff7f3f',215,58,60,1.8],['#8fd65a','#fffbe8',-40,72,30,1.6],['#c98bff','#fff0fa',120,90,190,2.1]].map(([a,b,x,y,z,s],i)=>{const g=new T.Group(),[q,w]=X.balloon(a,b);g.add(new T.Mesh(q,glossy),new T.Mesh(w,matte));g.position.set(x,y,z);g.scale.setScalar(s);S.add(g);return{g,y,i}});
 const PN=rich&&!calm?70:0,fl=PN?new T.InstancedMesh(sp(.09,6,4).scale(1.4,.25,1),new T.MeshBasicMaterial({color:'#ffc9da'}),PN):null,fp=Array.from({length:PN},()=>[rnd()*60-30,rnd()*16,rnd()*60-30,rnd()*6]);if(fl){fl.frustumCulled=false;S.add(fl)}
 return(dt,clock,me)=>{if(calm)return;for(const b of air){b.g.position.y=b.y+Math.sin(clock*.4+b.i*2)*3;b.g.rotation.y=clock*.08+b.i}
   if(fl&&me){fp.forEach((p,i)=>{p[1]-=dt*.9;p[0]+=Math.sin(clock+p[3])*dt*1.2+dt;if(p[1]<0)p[1]+=16;O.position.set(me.x+((p[0]-me.x)%60+90)%60-30,me.y+p[1],me.z+((p[2]-me.z)%60+90)%60-30);O.rotation.set(clock*1.3+p[3],p[3],clock+p[3]);O.scale.setScalar(1);O.updateMatrix();fl.setMatrixAt(i,O.matrix)});fl.instanceMatrix.needsUpdate=true}}}};
