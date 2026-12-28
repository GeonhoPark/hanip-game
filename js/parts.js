// 게임이 함께 쓰는 재료, 그릇, 주방 물건. 고화질이면 질감과 윤기를 입히고, 기본 화질이면 같은 모양에 단순한 재질을 쓴다.
// 보이는 것만 만든다. 게임 규칙이나 함께 하기 난수(G.rnd)에는 닿지 않는다
import {tr,SIGN} from './lang.js';
import * as T from '../vendor/three.module.min.js';
import {bake} from './bake.js';
import {painter,noise,mix,st,rgb,blend} from './look.js';
export {bake,noise,mix,st,rgb,blend};
export function createParts(G,id){
const {look:L,add,group,mat,cyl,sph,rbox,box,tex}=G,paint=painter(id+(L?'+':'-')),V=q=>q.map(p=>new T.Vector2(...p)),half=n=>L?n:n>>1;
// 무늬 그림과 높이 그림. 높이는 고화질에서만 쓴다
const pic=(w,h,f,rx,ry)=>paint(half(w),half(h),f,rx,ry),bump=(w,h,f,rx,ry)=>L?paint(w,h,f,rx,ry,false):null;
const food=(c,{bumpMap,bumpScale,...o}={})=>L?L.food({color:c,...(bumpMap?{bumpMap,bumpScale}:{}),...o}):mat(c,o);
const wet=(c,r=.25,coat=1,{bumpMap,bumpScale,...o}={})=>L?L.gloss(c,{roughness:r,clearcoat:coat,...(bumpMap?{bumpMap,bumpScale}:{}),...o}):mat(c,{roughness:Math.max(.3,r),...o});
const steel=(r=.28,o)=>L?L.food({color:'#ccd6e2',metalness:.6,roughness:r,...o}):mat('#cdd3d8',{metalness:.3,roughness:.35,...o});
const lathe=(q,n=44,...a)=>new T.LatheGeometry(V(q),n,...a);
// 위치에 따라 울퉁불퉁하게 만든다
function lump(g,k,f=3,s=0){const p=g.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const w=1+k*(Math.sin(v.x*f+s)*Math.cos(v.y*f*1.3+s*2)+Math.sin(v.z*f*1.1+s*3)*.8+Math.sin((v.x+v.z-v.y)*f*2.3+s)*.45);p.setXYZ(i,v.x*w,v.y*w,v.z*w)}g.computeVertexNormals();return g}
// 위에서 내려다본 모양대로 무늬를 편다. 돌려 만든 물건의 가운데에 무늬가 몰리지 않는다
function flat(g,k=.5){const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)*k,.5+p.getZ(i)*k);return g}
// 점들을 잇는 굵기가 변하는 줄기. k(u)는 굵기 배율
function stalk(q,r,k=()=>1,n=16,m=10){const c=new T.CatmullRomCurve3(q.map(p=>new T.Vector3(...p))),g=new T.TubeGeometry(c,n,r,m),p=g.attributes.position,a=new T.Vector3(),v=new T.Vector3();for(let i=0;i<=n;i++){c.getPointAt(i/n,a);const w=Math.max(.01,k(i/n));for(let j=0;j<=m;j++){const x=i*(m+1)+j;v.fromBufferAttribute(p,x).sub(a).multiplyScalar(w).add(a);p.setXYZ(x,v.x,v.y,v.z)}}g.computeVertexNormals();return g}
// 같은 모양 여러 개를 한 번에 그린다. at은 [x,y,z,rx,ry,rz,크기,세로배율]
function many(geo,m,at,p,cast=true){const im=new T.InstancedMesh(geo,m,at.length),M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();at.forEach((a,i)=>{const s=a[6]??1;im.setMatrixAt(i,M.compose(new T.Vector3(a[0],a[1],a[2]),q.setFromEuler(e.set(a[3]||0,a[4]||0,a[5]||0)),new T.Vector3(s,s*(a[7]??1),s)))});im.castShadow=cast;im.receiveShadow=true;p.add(im);return im}
// 한 번 만들어 합쳐 두고 필요할 때마다 복사하는 물건
function proto(f){let g=null;return()=>{if(!g){g=new T.Group();f(g);bake(g);g.traverse(o=>{if(o.geometry)o.geometry.userData.keep=true})}return g.clone()}}
const free=g=>{g.removeFromParent();g.traverse(o=>o.geometry&&!o.geometry.userData.keep&&o.geometry.dispose())};
const shade=(...a)=>L?.shade(...a);
// ---- 질감
const n1=noise(7,6),n2=noise(91,24),n3=noise(33,46,3),memo={},once=(k,f)=>memo[k]??=f();
// 이름이 같은 무늬는 모든 게임이 나눠 써서, 촘촘하게 그려도 다시 만들지 않는다
const share=(k,w,h,f,rx=1,ry=1,color=true)=>painter('part:'+k+(L?'+':'-'))(half(w),half(h),f,rx,ry,color),shareB=(k,w,h,f,rx=1,ry=1)=>L?share(k,w,h,f,rx,ry,false):null;
const M={
 grain:()=>once('grain',()=>share('grain',384,768,(u,v)=>{const a=n3(u,v,4),b=n1(u*3,v*.35,3),k=.8+a*.22-st(.6,.78,b)*.13-(Math.abs((u*4+.02)%1-.02)<.009?.24:0)-st(.62,.8,n3(u+.3,v*2,2))*.1;return[255*k,250*k,240*k]})),
 grainB:()=>once('grainB',()=>shareB('grainB',256,512,(u,v)=>.4+n3(u,v,3)*.5-(Math.abs((u*4+.02)%1-.02)<.012?.4:0),1,1)),
 wood:(c,r=.5,o)=>food(c,{map:M.grain(),bumpMap:M.grainB(),bumpScale:.7,roughness:r,...o}),
 marble:()=>once('marble',()=>wet('#fff',.3,.6,{map:share('marble',512,1024,(u,v)=>{const a=n1(u,v,5),w=Math.abs(a-.5)+Math.abs(n1(u+.37,v+.2,4)-.5)*.5,k=1-st(0,.075,w);return blend(blend(rgb('#fbf6ee'),rgb('#e4ddd6'),st(.35,.7,n1(u*2,v*2,3))*.6),rgb('#aca4a6'),k*.7)})})),
 stone:c=>food(c,{map:once('stone',()=>share('stone',384,384,(u,v)=>{const k=.92+n1(u,v,4)*.1-st(.74,.84,n2(u*2,v*2,2))*.2;return[255*k,252*k,246*k]},4,4)),roughness:.45}),
 // 유약 바른 타일 바닥. 한 무늬에 2x2장
 tile(a,b,gap,rx,ry,o){const A=[rgb(a),rgb(b)],g=rgb(gap),cell=(u,v)=>{const x=u*2%1,y=v*2%1;return[Math.min(x,1-x,y,1-y),(Math.floor(u*2)+Math.floor(v*2))%2]};return wet('#fff',.35,.7,{map:share('tile'+a+b+gap,512,512,(u,v)=>{const[e,k]=cell(u,v);return blend(g,blend(A[k],[255,255,255],(n1(u,v,3)-.5)*.26+.03),st(.02,.032,e))},rx,ry),bumpMap:shareB('tileB',384,384,(u,v)=>st(.012,.07,cell(u,v)[0])*.94+n1(u,v,2)*.06,rx,ry),bumpScale:2.4,...o})},
 cloth(a,b,rx,ry){const A=rgb(a),B=rgb(b),W=(u,v)=>.5+Math.sin(u*402)*.22+Math.sin(v*402)*.22;return food('#fff',{map:share('cloth'+a+b,512,512,(u,v)=>{const p=u%1<.5,q=v%1<.5,k=.97+W(u,v)*.05;return blend(A,B,p&&q?1:p||q?.5:0).map(x=>x*k)},rx,ry),bumpMap:shareB('clothB',256,256,W,rx,ry),bumpScale:.3,roughness:.95})},
 // 튀김옷: 노릇노릇하고 까슬까슬하다
 fried:(c='#fff',o)=>food(c,{map:once('fried',()=>share('fried',384,384,(u,v)=>{const a=n1(u,v,4),b=n2(u,v,3);return blend(blend(blend(rgb('#ffe3a0'),rgb('#eeb24e'),st(.3,.62,a)),rgb('#bf7420'),st(.6,.8,b)*.7),rgb('#fff3cf'),st(.62,.74,n2(u+.5,v+.2,2))*.45)})),bumpMap:once('friedB',()=>shareB('friedB',384,384,(u,v)=>n2(u,v,4),1,1)),bumpScale:3,roughness:.8,...o}),
 crumb:once('crumb',()=>shareB('crumb',192,192,(u,v)=>n2(u,v,3),1,1)),
 noriB:()=>once('nori',()=>shareB('nori',384,384,(u,v)=>n2(u,v*.6,4)*.7+n1(u*2,v*2,3)*.3,1,1)),
 noriMap:()=>once('noriM',()=>share('noriM',384,384,(u,v)=>{const k=.72+n2(u,v*.6,4)*.5+st(.66,.8,n2(u+.4,v,3))*.35;return[190*k,205*k,190*k]})),
};
const green=wet('#4f9f35',.45,.4),pale=wet('#dcecaa',.45,.4);
const RG=[[.2,.155,.13],[.125,.085,.14]].map(([a,b,h])=>lathe([[b,0],[a,0],[a+.008,h/2],[a,h],[b,h],[b,0]],14));
const rings=(at,p)=>RG.forEach((g,k)=>many(g,k?pale:green,at,p,!k));
const seedG=sph(.055,6),seedM=wet('#fbe6b4',.45,.3),sesame=(at,p)=>many(seedG,seedM,at.map((a,i)=>[a[0],a[1],a[2],0,i*1.7,1.35,a[3]??1,1.9]),p,false);
const label=(s,c,bg='#fff6df',w=256,h=128,px=54)=>tex(w,h,g=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=c;g.lineWidth=5;g.strokeRect(-9,9,w+18,h-18);g.fillStyle=c;g.font=px+`px ${SIGN},sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,w/2,h/2+2)});
// 테두리에 색 줄이 있는 접시
function dish(r,p,line='#2f5fe0',c='#fffaf2'){add(lathe([[0,0],[r*.6,0],[r*.68,.05],[r*.95,.27],[r,.33],[r*.98,.37],[r*.93,.35],[r*.7,.15],[r*.62,.11],[0,.11]],56),wet(c,.22,1,{side:2}),0,0,0,p);const l=add(new T.TorusGeometry(r*.87,.02,6,64),wet(line),0,.302,0,p,false);l.rotation.x=Math.PI/2}
const bowl=(r,h,c,p,y=0)=>add(lathe([[0,0],[r*.45,0],[r*.48,h*.1],[r*.78,h*.4],[r*.97,h*.86],[r,h],[r*.94,h],[r*.72,h*.48],[r*.4,h*.2],[0,h*.18]],48),wet(c,.22,1,{side:2}),0,y,0,p);
const eggG=(r,n=24)=>{const g=sph(r,n),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/r,k=1-.1*y;p.setXYZ(i,p.getX(i)*k,y*r*1.25,p.getZ(i)*k)}g.computeVertexNormals();return g};
// ---- 배경에 놓는 주방 물건
const prop={
 pot:proto(g=>{const s=steel(.24,{side:2}),d=wet('#2b1512',.4);add(lathe([[0,0],[1.35,0],[1.45,.1],[1.45,1.5],[1.54,1.56],[1.45,1.63]],48),s,0,0,0,g);add(lathe([[1.5,0],[1.3,.2],[.6,.42],[0,.47]],48),s,0,1.6,0,g);add(sph(.19,16),d,0,2.2,0,g);[-1,1].forEach(q=>{const h=add(new T.TorusGeometry(.28,.08,10,20),d,q*1.6,1.15,0,g);h.rotation.x=Math.PI/2})}),
 bowls:proto(g=>['#2f5fe0','#fffaf2','#ffc62e','#fffaf2'].forEach((c,i)=>{bowl(1.25,.85,c,g,i*.26).rotation.y=i})),
 milk:proto(g=>{const w=food('#fffdf6',{roughness:.45}),b=food('#3f7be0',{roughness:.45});add(rbox(1.3,1.9,1.3,.06),w,0,.95,0,g);add(rbox(1.32,.6,1.32,.06),b,0,.36,0,g);const r=add(new T.CylinderGeometry(.75,.75,1.28,3,1),b,0,2.06,0,g);r.rotation.set(Math.PI/2,0,Math.PI/2);r.scale.set(1,1,.62);add(rbox(1.3,.36,.09,.03),w,0,2.52,0,g);const l=add(new T.PlaneGeometry(1.1,.55),food('#fff',{map:label(tr('우유'),'#2457c5','#fffdf6'),roughness:.5}),0,1.22,.655,g,false)}),
 eggs:proto(g=>{const t=food('#b9a48c',{roughness:.95,bumpMap:M.crumb,bumpScale:1});add(rbox(3,.42,2.05,.12),t,0,.21,0,g);const e=eggG(.4),A=[wet('#f6dcc0',.5,.25),wet('#e9bd92',.5,.25)];for(let i=0;i<6;i++){const x=(i%3-1)*.95,z=(i>>1)%1?0:(i<3?-.48:.48);add(lathe([[.36,0],[.46,.2],[.4,.22]],20),t,x,.38,z,g);add(e,A[(i*3+1)%4>1?1:0],x,.72,z,g).rotation.z=Math.sin(i*3)*.12}}),
 fruit:proto(g=>{bowl(1.6,.95,'#fffaf2',g);const r=wet('#e5301f',.2),l=wet('#ffd62e',.4,.5,{bumpMap:M.crumb,bumpScale:.4}),t=lump(sph(.56,22),.02,4);[[-.6,.95,.3,0],[.55,.95,.45,0],[.05,1,-.6,1],[-.1,1.5,.1,1],[.75,1.2,-.35,0]].forEach(([x,y,z,k],i)=>{const m=add(k?eggG(.45):t,k?l:r,x,y,z,g);m.rotation.set(k*1.4,i,0);if(!k){m.scale.y=.86;for(let j=0;j<5;j++){const a=j*1.257,f=add(new T.ConeGeometry(.05,.26,5),green,x+Math.cos(a)*.11,y+.47,z+Math.sin(a)*.11,g);f.rotation.set(0,-a,-1.3,'YXZ')}}})}),
 flour:proto(g=>{const p=food('#efe0c4',{roughness:.95,bumpMap:M.crumb,bumpScale:.8});add(lump(rbox(1.9,2.3,1.2,.32),.035,2.2),p,0,1.15,0,g);add(lump(rbox(1.75,.42,.5,.16),.05,3),p,0,2.42,0,g).rotation.x=.25;add(new T.PlaneGeometry(1.3,.8),food('#fff',{map:label(tr('밀가루'),'#c8462a','#fff4d9',256,150),roughness:.8}),0,1.2,.66,g,false)}),
 // 간장 종지와 젓가락
 sauce:proto(g=>{add(lathe([[0,0],[.5,0],[.62,.1],[.85,.42],[.88,.5],[.82,.5],[.7,.26],[0,.2]],40),wet('#2f5fe0',.22,1,{side:2}),0,0,0,g);add(cyl(.76,.72,.04,36),wet('#3a1708',.08),0,.36,0,g,false);rings([[.2,.36,.1,.8,0,0],[-.25,.36,.2,.8,.1,0],[0,.36,-.3,.7,0,.1]].map(a=>[a[0],a[1],a[2],0,0,0,a[3]]),g)}),
};
return{T,L,bake,pic,bump,food,wet,steel,lathe,lump,flat,stalk,many,proto,free,shade,M,green,pale,rings,sesame,label,dish,bowl,eggG,prop,n1,n2,n3}}
