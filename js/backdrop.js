// 홈 거리의 먼 풍경: 하늘(별과 달), 산, 작은 집들이 앉은 언덕 마을, 풍차, 가로등 불빛과 전구 줄, 반딧불. 거리의 틀은 js/lobby.js에 있다.
// 같은 모양은 한 번에 그린다(InstancedMesh). 그림자는 만들지도 받지도 않아서 느린 휴대폰에도 가볍다
import * as T from '../vendor/three.module.min.js';
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)},sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
// 하늘 시각마다 하늘 위, 가운데, 아래, 언덕, 먼 언덕, 산. top은 scene.css의 --s1과 같아야 화면 맨 위와 이어진다
const PAL={day:{top:'#8fd3f4',mid:'#bfe7fa',low:'#fff3d8',hill:'#8fce63',far:'#8cc8a8',peak:'#a9cfe6'},dawn:{top:'#ffc9c2',mid:'#ffd6c8',low:'#fff0cf',hill:'#b5cf78',far:'#c2b59a',peak:'#e0b4c0'},eve:{top:'#ffb98a',mid:'#ffc48e',low:'#ffe3a0',hill:'#b7b55a',far:'#c99a6a',peak:'#d58a78'},night:{top:'#27386e',mid:'#4a4f9e',low:'#c78bb0',hill:'#3f7a63',far:'#41568f',peak:'#4c5698'}};
// 불빛의 세기
const ON={night:1,eve:.55};
// 가운데가 밝고 가장자리로 사라지는 동그라미. 투명한 곳도 색은 흰색이다. 캔버스에 그리면 아이폰에서 옅은 곳이 알록달록한 점으로 보인다
export function softDot(f=d=>Math.pow(d,2.2)){const n=64,a=new Uint8Array(n*n*4).fill(255);for(let j=0;j<n;j++)for(let i=0;i<n;i++)a[(j*n+i)*4+3]=255*f(Math.max(0,1-Math.hypot(i-31.5,j-31.5)/32));const t=new T.DataTexture(a,n,n);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t}
const join=l=>{const g=new T.BufferGeometry(),q=l.map(x=>x.toNonIndexed());for(const k of['position','normal','uv']){const a=new Float32Array(q.reduce((n,x)=>n+x.attributes[k].array.length,0));let o=0;for(const x of q){a.set(x.attributes[k].array,o);o+=x.attributes[k].array.length}g.setAttribute(k,new T.BufferAttribute(a,q[0].attributes[k].itemSize))}return g};
const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;return x};
function drawSky(night,P){return paint(night?2048:16,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);for(const[p,c]of[[0,P.top],[.54,P.top],[.67,P.mid],[.82,P.low],[1,P.low]])q.addColorStop(p,c);g.fillStyle=q;g.fillRect(0,0,w,h);if(!night)return;
  // 은하수와 별. 아래로 갈수록 옅다
  g.save();g.translate(w*.5,h*.58);g.rotate(-.06);for(let i=0;i<70;i++){const x=(rnd(i)-.5)*w,y=(rnd(i+90)-.5)*60,r=26+rnd(i+7)*40,z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,['#a9b8ff','#ffb8e8','#9fe0ff'][i%3]+'1c');z.addColorStop(1,'#8f9fff00');g.fillStyle=z;g.fillRect(x-r,y-r,r*2,r*2)}g.restore();
  for(let i=0;i<900;i++){const x=rnd(i+3)*w,y=h*.3+rnd(i+55)*h*.42,r=.45+rnd(i+9)**6*1.7;g.globalAlpha=(.45+rnd(i+2)*.55)*(1-sm(h*.62,h*.78,y));g.fillStyle=['#fff','#ffeec0','#cfe0ff'][i%3];g.beginPath();g.arc(x,y,r,0,7);g.fill();if(r>1.7){g.fillRect(x-r*3,y-.4,r*6,.8);g.fillRect(x-.4,y-r*3,.8,r*6)}}})}
// GAP: 게임 사이의 거리, tree: 나무 모양, vm: 나무의 재질, tilt: 카메라가 내려다보는 각도
export function createBackdrop(S,{GAP,tree,vm,tilt}){
  const G=new T.Group(),sky=new T.Group(),tinted=[],bulbs=[],glows=[],sails=[],skies={},dot=softDot();S.add(G,sky);let name='day',t=0;
  const basic=o=>new T.MeshBasicMaterial({fog:false,toneMapped:false,...o}),solid=(c='#fff')=>new T.MeshStandardMaterial({color:c,roughness:.95});
  const back=new T.Mesh(new T.PlaneGeometry(96,24),basic({depthWrite:false}));back.position.set(0,8,-58);back.renderOrder=-5;
  const moon=new T.Mesh(new T.CircleGeometry(1.15,40),basic({transparent:true,map:paint(128,128,g=>{g.fillStyle='#fff6d2';g.fillRect(0,0,128,128);g.fillStyle='#f1dfa8';for(const[x,y,r]of[[40,46,15],[84,72,19],[52,92,10],[88,32,9]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}})})),ring=new T.Sprite(new T.SpriteMaterial({map:dot,color:'#ffe9a8',transparent:true,opacity:.55,depthWrite:false,fog:false,toneMapped:false,blending:T.AdditiveBlending}));
  moon.position.set(-6.2,1.9,-57);ring.position.set(-6.2,1.9,-57.2);ring.scale.setScalar(8);moon.renderOrder=ring.renderOrder=-4;sky.add(back,moon,ring);
  // 언덕의 높이. 뒤로 갈수록 높고, 가게 사이의 빈틈에서 가장 높다
  const top=(x,z)=>sm(-9,-36,z)*(1+.45*Math.cos((x/GAP-.5)*6.2832)+.3*Math.sin(x*.21+1))+sm(-9,-14,z)*.25*Math.sin(x*1.3+z);
  const D=new T.Object3D(),C=new T.Color();
  // l: [x, y, z, 크기, 돌린 각도, 색]
  const many=(g,m,l,tip=0)=>{const o=new T.InstancedMesh(g,m,l.length);l.forEach(([x,y,z,s,r=0,c],i)=>{D.position.set(x,y,z);D.rotation.set(tip,r,0);D.scale.setScalar(s);D.updateMatrix();o.setMatrixAt(i,D.matrix);if(c)o.setColorAt(i,C.set(c))});o.frustumCulled=false;G.add(o);return o};
  const glow=(c,most)=>{const m=basic({map:dot,color:c,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});glows.push([m,most]);return m},bulb=(c,off)=>{const m=basic();bulbs.push([m,c,off]);return m};
  const flies=[...Array(16)].map(()=>{const s=new T.Sprite(new T.SpriteMaterial({map:dot,color:'#e8ff8a',transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:T.AdditiveBlending}));s.scale.setScalar(.2);S.add(s);return s});
  function build(n){const olds=new Set();G.traverse(o=>{o.geometry&&o.geometry!=tree&&olds.add(o.geometry);o.material&&o.material!=vm&&olds.add(o.material);o.isInstancedMesh&&olds.add(o)});for(const o of olds)o.dispose();G.clear();tinted.length=bulbs.length=glows.length=sails.length=0;
    const x0=-14,x1=(n-1)*GAP+14,wide=x1-x0,mid=(x0+x1)/2,tint=(m,k)=>(tinted.push([m,k]),m);
    const land=new T.PlaneGeometry(wide+90,30,Math.round((wide+90)*1.2),20).rotateX(-Math.PI/2).translate(mid,0,-24),p=land.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,top(p.getX(i),p.getZ(i))+.02);land.computeVertexNormals();G.add(new T.Mesh(land,tint(solid(),'hill')));
    for(const[z,h,k,s]of[[-47,.1,'peak',1],[-42,-.5,'far',7]]){const q=new T.Shape(),a=x0-45,b=x1+45;q.moveTo(a,-4);for(let x=a;x<=b;x+=.5)q.lineTo(x,h+Math.sin(x*.33+s)*1.1+Math.sin(x*.81+s*2)*.5+Math.abs(Math.sin(x*.19+s))*1.3);q.lineTo(b,-4);const o=new T.Mesh(new T.ShapeGeometry(q),tint(basic(),k));o.position.z=z;G.add(o)}
    // 집과 나무
    const homes=[],woods=[],small=[],lights=[];for(let g=-3;g<=n+1;g++)for(let i=0;i<13;i++){const j=(g+4)*40+i,u=rnd(j),z=-12.5-i*1.7-rnd(j+5),x=(g+.5)*GAP+(u-.5)*(5+i*.32),y=top(x,z)-.05;if(i%5==4)woods.push([x,y,z,.7+u*.25,i]);else{const s=.62+rnd(j+8)*.28;homes.push([x,y,z,s,(rnd(j+2)-.5)*.9]);if(rnd(x*3)>.35)lights.push([x,y+s*.5,z+s*.6,s*2.1])}}
    for(let i=0;i<n*16+60;i++){const x=x0-20+rnd(i+700)*(wide+40),z=-14-rnd(i+800)*22;small.push([x,top(x,z)-.1,z,.42+rnd(i)*.32,i,['#2f7d4b','#3b8f55','#4b9b52'][i%3]])}
    const wall=['#fff1d8','#ffe2cc','#f6f0ff','#fff7e8'],roof=['#e4604a','#e89a3c','#4f8fc9','#c9605f','#5aa584'],pane=(x,r)=>new T.PlaneGeometry(.22,.26).rotateY(r).translate(...x);
    many(new T.BoxGeometry(1,.9,1).translate(0,.45,0),solid(),homes.map((a,i)=>[...a,wall[i%4]]));many(new T.CylinderGeometry(.01,.86,.62,4).rotateY(Math.PI/4).translate(0,1.2,0),solid(),homes.map((a,i)=>[...a,roof[i*3%5]]));
    many(join([pane([-.24,.5,.51],0),pane([.24,.5,.51],0),pane([.51,.5,0],Math.PI/2),pane([-.51,.5,0],-Math.PI/2)]),bulb('#ffd873','#7d8fa8'),homes);many(new T.PlaneGeometry(1,1),glow('#ffb050',.4),lights,-tilt);many(tree,vm,woods);
    // 멀리 있는 작은 나무는 고깔 셋으로 충분하다
    many(join([[.62,1.1,.75],[.5,1,1.35],[.34,.9,1.9]].map(([r,h,y])=>new T.ConeGeometry(r,h,8,1,true).translate(0,y,0))),solid(),small);
    // 풍차
    const sail=join([0,1,2,3].map(i=>new T.PlaneGeometry(.42,1.9).translate(.12,1.1,0).rotateZ(i*Math.PI/2)));for(let g=0;g<n;g+=2){const x=(g+.5)*GAP-.9,o=new T.Group();o.position.set(x,top(x,-21),-21);o.scale.setScalar(.62);const w=new T.Mesh(sail,new T.MeshStandardMaterial({color:'#fffaf0',side:2}));w.position.set(0,2.9,.8);o.add(new T.Mesh(new T.CylinderGeometry(.55,.95,2.9,10).translate(0,1.45,0),solid('#fff3df')),new T.Mesh(new T.ConeGeometry(.75,.8,10).translate(0,3.25,0),solid('#d9574a')),w);G.add(o);sails.push(w)}
    // 가로등 아래의 따뜻한 빛과 가로등 사이의 전구 줄
    const each=[...Array(n).keys()],sag=u=>3.39-Math.sin(u*Math.PI)*.34;many(new T.PlaneGeometry(5.6,4.4).rotateX(-Math.PI/2),glow('#ffae52',.5),each.flatMap(i=>[-1,1].map(s=>[i*GAP+s*2.75,.05,.7,1]))).renderOrder=2;
    many(new T.SphereGeometry(.075,10,8),bulb('#ffe39a','#fff3cf'),each.flatMap(i=>[...Array(13)].map((_,k)=>[i*GAP-2.75+(k+.5)/13*5.5,sag((k+.5)/13)-.07,.12,1])));
    many(new T.TubeGeometry(new T.CatmullRomCurve3([...Array(9)].map((_,k)=>new T.Vector3(-2.75+k/8*5.5,sag(k/8),.12))),20,.014,4),basic({color:'#4a3226'}),each.map(i=>[i*GAP,0,0,1]));tone()}
  function tone(){const P=PAL[name],on=ON[name]||0;back.material.map=skies[name]??=drawSky(name=='night',P);back.material.needsUpdate=true;moon.visible=ring.visible=name=='night';for(const[m,k]of tinted)m.color.set(P[k]);for(const[m,c,off]of bulbs)m.color.set(on?c:off)}
  return{build,sky(k){name=PAL[k]?k:'day';tone()},
    step(dt,cx,low){t+=dt;sky.position.x=cx;const on=ON[name]||0;glows.forEach(([m,most],i)=>{m.visible=on>0;m.opacity=most*on*(.93+.07*Math.sin(t*1.7+i))});for(const w of sails)w.rotation.z=t*.5;
      flies.forEach((s,i)=>{s.visible=name=='night'&&!low;if(!s.visible)return;s.position.set(cx+Math.sin(t*.23+i*1.9)*4.6,.7+rnd(i)*2+Math.sin(t*.9+i)*.3,-3+rnd(i+4)*5.4);s.material.opacity=.8*Math.max(0,Math.sin(t*1.3+i*2.4))})}}
}
