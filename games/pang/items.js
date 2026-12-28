// 한입 팡의 아이템: 가로·세로 화살표와 젓가락. 규칙은 board.js에 있고, 여기는 모양과 움직임만 다룬다
//  칸은 짝이 되는 친구의 색을 진하게 칠하고 흰 테두리를 두른다. 캐릭터는 없다. 젓가락만 아무와도 겹치지 않는 남색이다
import {T,cl,ease,seg} from '../../js/kit.js';
import {merge} from '../../js/farm/models.js';
const NAVY='#3a2f78',REST=2;
// 꼭짓점 [x, y, 둥글기]를 이어 모서리가 둥근 도형을 만든다
function round(p){const s=new T.Shape(),n=p.length;p.forEach((c,i)=>{const to=o=>{const d=Math.hypot(o[0]-c[0],o[1]-c[1]),k=Math.min(c[2],d*.45)/d;return[c[0]+(o[0]-c[0])*k,c[1]+(o[1]-c[1])*k]},u=to(p[(i+n-1)%n]),v=to(p[(i+1)%n]);i?s.lineTo(...u):s.moveTo(...u);s.quadraticCurveTo(c[0],c[1],...v)});s.closePath();return s}
const square=(a,r)=>round([[-a,-a,r],[a,-a,r],[a,a,r],[-a,a,r]]);
// 양쪽 화살표. k만큼 통통하게
const both=k=>{const e=.41+k,h=.31+k,q=.125+k;return round([[-e,0,.17],[-.12,h,.13],[-.12,q,.03],[.12,q,.03],[.12,h,.13],[e,0,.17],[.12,-h,.13],[.12,-q,.03],[-.12,-q,.03],[-.12,-h,.13]].reverse())};
const head=round([[.4,0,.17],[-.02,.36,.13],[-.02,.15,.04],[-.36,.1,.1],[-.36,-.1,.1],[-.02,-.15,.04],[-.02,-.36,.13]].reverse());
// 도형을 만두처럼 볼록하게 부풀린다. 가장자리에서 멀수록 높고, 가장자리는 노릇하다
function dough(shape){const pts=shape.getPoints(12),n=64,w=n+1,far=new Float32Array(w*w);
 for(let j=0;j<w;j++)for(let i=0;i<w;i++){const x=i/n-.5,y=j/n-.5;let m=9,inside=false;for(let a=0,b=pts.length-1;a<pts.length;b=a++){const A=pts[a],B=pts[b],ex=B.x-A.x,ey=B.y-A.y,u=cl(((x-A.x)*ex+(y-A.y)*ey)/(ex*ex+ey*ey||1e-9),0,1);m=Math.min(m,Math.hypot(x-A.x-ex*u,y-A.y-ey*u));if((A.y>y)!=(B.y>y)&&x<(B.x-A.x)*(y-A.y)/(B.y-A.y)+A.x)inside=!inside}far[j*w+i]=inside?m:-m}
 let q=far.slice();for(let k=0;k<2;k++){const o=q.slice();for(let j=1;j<n;j++)for(let i=1;i<n;i++){const c=j*w+i;if(far[c]>.02)q[c]=(o[c]*4+o[c-1]+o[c+1]+o[c-w]+o[c+w])/8}}
 const P=[],C=[],I=[],hi=new T.Color('#fffdf6'),lo=new T.Color('#f7c98e'),c=new T.Color(),id=new Map(),at=k=>{if(!id.has(k)){id.set(k,P.length/3);const d=q[k],u=cl(d/.13,0,1);P.push(k%w/n-.5,(k/w|0)/n-.5,d<=0?Math.max(-.12,d*6):.2*Math.sqrt(1-(1-u)*(1-u)));c.copy(lo).lerp(hi,.25+.75*cl(d/.05,0,1));C.push(c.r,c.g,c.b)}return id.get(k)};
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*w+i,v=[k,k+1,k+w+1,k+w];if(v.some(z=>far[z]>-.02)){const[a,b,d,e]=v.map(at);I.push(a,b,d,a,d,e)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}
// inst: game.js가 칸을 한 번에 그릴 때 쓰는 것. deep: 친구마다 아이템 칸의 진한 색
export function createItems(G,{inst,max,W,H,deep}){
 const{S,mat,glow,cyl,sph,rbox,add,group,box,calm}=G,O=new T.Object3D(),tint=deep.map(c=>new T.Color(c)),navy=new T.Color(NAVY);
 const paint=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
 const shine=o=>G.look?new T.MeshPhysicalMaterial({vertexColors:true,roughness:.28,clearcoat:1,clearcoatRoughness:.12,...o}):new T.MeshStandardMaterial({vertexColors:true,roughness:.4,...o});
 const part=f=>{const g=new T.Group();f(g);const q=merge(g);g.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.()});return q};
 // 칸: 도톰한 흰 테두리와, 가운데가 살짝 밝은 색판
 const well=new T.ShapeGeometry(square(.425,.12),8);{const p=well.attributes.position,u=well.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/.9+.5,p.getY(i)/.9+.5)}
 const lit=paint(128,g=>{const q=g.createRadialGradient(64,50,4,64,64,92);q.addColorStop(0,'#ffffff');q.addColorStop(.55,'#f6f6f6');q.addColorStop(1,'#d2d2d2');g.fillStyle=q;g.fillRect(0,0,128,128)});
 // 밑에 깔리는 부드러운 그림자. 흐림(filter)이 없는 브라우저도 있어서 그림자 기능으로 번지게 한다
 const blur=(mid,f)=>{const m=glow('#fff',{map:paint(256,g=>{g.shadowColor='#3a1000';g.shadowBlur=20;g.shadowOffsetX=1024;g.setTransform(256,0,0,-256,128-1024,mid);f(g)}),transparent:true,opacity:.55,depthWrite:false});return inst(new T.PlaneGeometry(1,1),m,max,false)};
 const M={
  tray:inst(part(g=>add(rbox(1,1,.24,.1),'#ffffff',0,0,-.01,g)),new T.MeshStandardMaterial({vertexColors:true,roughness:.5,emissive:'#ffffff',emissiveIntensity:.62}),max),
  well:inst(well,glow('#fff',{map:lit}),max,false),
  arrowShade:blur(128,g=>{g.beginPath();both(.02).getPoints(8).forEach((p,i)=>g[i?'lineTo':'moveTo'](p.x,p.y));g.fill()}),
  stickShade:blur(36,g=>{g.lineCap='round';g.lineWidth=.12;g.beginPath();g.moveTo(0,.04);g.lineTo(0,-.8);g.stroke()}),
  arrow:inst(dough(both(.012)),shine({emissive:'#ffffff',emissiveIntensity:.3}),max),
  // 젓가락 한 짝. 손잡이 쪽에서 돈다
  stick:inst(part(g=>{add(cyl(.068,.036,.74,20),'#ffc531',0,-.44,0,g);add(cyl(.074,.068,.2,20),'#ee3f2c',0,-.05,0,g);add(sph(.074,16),'#ee3f2c',0,.05,0,g).scale.y=.5;add(cyl(.077,.077,.028,20),'#fff3d0',0,-.15,0,g);add(cyl(.076,.076,.022,20),'#fff3d0',0,-.09,0,g)}),shine({emissive:'#ff9d00',emissiveIntensity:.14}),max*2+2)};
 for(const m of Object.values(M))m.receiveShadow=false;
 for(let i=0;i<max;i++)M.well.setColorAt(i,navy);
 const n={},put=(k,x,y,z,r,sx,sy=sx,sz=1)=>{O.rotation.set(0,0,r);O.position.set(x,y,z);O.scale.set(sx,sy,sz);O.updateMatrix();M[k].setMatrixAt(n[k]++,O.matrix)};
 // 젓가락 한 쌍. pinch 0 벌림, 1 집음
 const pair=(x,y,z,r,s,pinch,gap,shade)=>{for(const q of[-1,1]){const a=r-.5+q*(gap-(gap-.03)*pinch),X=x+(.17+q*.085)*s,Y=y+(.31-q*.045)*s,k=s*.88;if(shade)put('stickShade',X+.03+Math.sin(a)*.36*k,Y-.05-Math.cos(a)*.36*k,z-.095,a,k);put('stick',X,Y,z+q*.03,a,k,k,s)}};
 // 줄을 가르며 양쪽으로 날아가는 화살표와 지나간 자리의 빛
 const bolt=dough(head),lanes=[0,1,2,3,4,5].map(()=>{const g=group(0,0,1),l=add(box(1,.34,.02),glow('#fffbe0',{transparent:true}),0,0,-.25,g,false),a=[-1,1].map(q=>{const m=add(bolt,M.arrow.material,0,0,0,g);m.rotation.z=q<0?Math.PI:0;m.receiveShadow=false;return m});l.receiveShadow=false;g.visible=false;return{g,l,a,t:9}});
 let bite=null;
 return{
  reset(){bite=null;lanes.forEach(s=>{s.t=9;s.g.visible=false})},
  begin(){for(const k in M)n[k]=0},
  // p: 칸, t: 시계. sx, sy: 지금 칸이 눌리거나 커진 정도
  draw(p,t,x,y,z,rot,sx,sy){const st=p.sp=='stick',u=calm?REST:(t+p.ph*.32)%REST;put('tray',x,y,z+.03,rot,sx,sy);M.well.setColorAt(n.well,st?navy:tint[p.k]);put('well',x,y,z+.16,rot,sx,sy);
   // 젓가락은 딱딱 두 번 집고 쉰다
   if(st){const on=u<.9;pair(x,y,z+.265,rot+(on?Math.sin(u/.9*Math.PI)*.05:0),Math.min(sx,sy),on?.5-.5*Math.cos(u/.9*Math.PI*4):0,.2,true);return}
   // 화살표는 살짝 움츠렸다가 방향대로 쭉 늘어나고, 통통 튀며 돌아온다
   const e=u<.22?-.1*Math.sin(u/.22*Math.PI):u<1.3?.3*Math.exp(-(u-.22)*3.4)*Math.sin((u-.22)*11):0,col=p.sp=='col',a=rot+(col?Math.PI/2:0),lx=(col?sy:sx)*(1+e),ly=(col?sx:sy)*(1-e*.55);put('arrowShade',x+.03,y-.05,z+.17,a,lx,ly);put('arrow',x,y,z+.2,a,lx,ly)},
  // 화살표가 터짐: 그 자리에서 양쪽 끝까지 날아간다
  cut(row,x,y,wait){const s=lanes.find(s=>s.t>1)||lanes[0];Object.assign(s,{t:-wait,row,x,y})},
  // 젓가락을 씀: 큰 젓가락이 나와 집는다
  eat(x,y){if(!calm)bite={x:cl(x,-2.3,2.3),y:cl(y,1.3,H-1.3),t:0}},
  end(dt){
   if(bite){bite.t+=dt;const u=bite.t/.75;if(u>=1)bite=null;else pair(bite.x,bite.y,1.5,0,2.8*ease(cl(u/.18,0,1))*(1-seg(u,.82,1)),.5-.5*Math.cos(cl((u-.15)/.65,0,1)*Math.PI*4),.27)}
   for(const k in M){M[k].count=n[k];M[k].instanceMatrix.needsUpdate=true}M.well.instanceColor.needsUpdate=true;
   for(const s of lanes){s.t+=dt;const u=s.t/.42;s.g.visible=s.t>=0&&u<1.5;if(!s.g.visible)continue;const L=s.row?W:H,k=cl(u,0,1),o=s.row?s.x:s.y-H/2,d=(L+1)*k*k,a=Math.max(-L/2,o-d),b=Math.min(L/2,o+d),fade=seg(u,.6,1.5);s.g.rotation.z=s.row?0:Math.PI/2;s.g.position.set(s.row?0:s.x,s.row?s.y:H/2,1);
    s.l.scale.set(Math.max(.01,b-a),1-fade*.8,1);s.l.position.x=(a+b)/2;s.l.material.opacity=.85*(1-fade);s.a.forEach((m,i)=>{const x=o+(i?d:-d);m.position.x=x;m.visible=u<1&&Math.abs(x)<L/2+.3;m.scale.set(1.35*(1+k*.5),1.35*(1-k*.12),1.35)})}}}}
