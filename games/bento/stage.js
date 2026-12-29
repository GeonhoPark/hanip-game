// 도시락 채우기의 식탁과 물건: 통, 뚜껑, 음식 모형, 아침 부엌. 게임 규칙에는 닿지 않는다
import {T} from '../../js/kit.js';
import {bake,st,rgb,blend} from '../../js/parts.js';
import {createLiving} from '../../js/living.js';
import {createCrowd} from '../../js/crowd.js';
import {touch} from '../../js/touch.js';
import {FOODS,sizeOf} from './board.js';
// 칸들의 테두리. 안쪽으로 inset만큼 들이고(음수면 밖으로) 모서리를 r로 둥글린다. 칸 (줄 r, 칸 c)는 x c~c+1, y r~r+1
export function outline(at,inset,r=.3){
  const has=new Set(at.map(String)),E=new Map(),put=(a,b)=>{const k=a+'';E.has(k)?E.get(k).push(b):E.set(k,[b])};
  for(const[y,x]of at){if(!has.has([y-1,x]+''))put([x,y],[x+1,y]);if(!has.has([y,x+1]+''))put([x+1,y],[x+1,y+1]);if(!has.has([y+1,x]+''))put([x+1,y+1],[x,y+1]);if(!has.has([y,x-1]+''))put([x,y+1],[x,y])}
  const s0=E.keys().next().value.split(',').map(Number),P=[s0];let d=null,p=s0;for(let i=0;i<400;i++){const l=E.get(p+'');let j=0;if(l.length>1&&d)j=l.findIndex(q=>(q[0]-p[0])*-d[1]+(q[1]-p[1])*d[0]>0);const q=l.splice(Math.max(0,j),1)[0],e=[q[0]-p[0],q[1]-p[1]];if(d&&(e[0]!=d[0]||e[1]!=d[1]))P.push(p);d=e;p=q;if(p+''==s0+'')break}
  // 첫 점이 곧은 줄의 가운데면 뺀다
  const n0=P.length,dir=(a,b)=>[Math.sign(b[0]-a[0]),Math.sign(b[1]-a[1])];if(n0>4&&dir(P[n0-1],P[0])+''==dir(P[0],P[1])+'')P.shift();
  const n=P.length,D=P.map((a,i)=>dir(a,P[(i+1)%n])),V=P.map((a,i)=>{const u=D[(i+n-1)%n],w=D[i];return[a[0]+inset*(-u[1]-w[1]),a[1]+inset*(u[0]+w[0])]}),len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const curve=(path)=>{V.forEach((v,i)=>{const u=D[(i+n-1)%n],w=D[i],q=Math.min(r,len(v,V[(i+n-1)%n])/2.02,len(v,V[(i+1)%n])/2.02);path[i?'lineTo':'moveTo'](v[0]-u[0]*q,v[1]-u[1]*q);path.quadraticCurveTo(v[0],v[1],v[0]+w[0]*q,v[1]+w[1]*q)});path.closePath();return path};
  return curve}
// 테두리를 h만큼 세운 덩어리. 바닥이 y=0이고, 가운데가 원점에 온다
export function slab(at,inset,h,{r=.3,bevel=.1,hole=null,holeR=.2,puff=0}={}){const s=outline(at,inset+bevel,r)(new T.Shape());if(hole!=null)s.holes.push(outline(at,hole-bevel,holeR)(new T.Path()));
  const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,h-2*bevel),bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:5,curveSegments:9}),[a,b]=sizeOf(at);g.translate(-b/2,-a/2,bevel).rotateX(Math.PI/2).translate(0,h,0);
  if(puff){const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>h*.5)p.setY(i,p.getY(i)+puff*(Math.sin(p.getX(i)*2.1)*Math.cos(p.getZ(i)*2.3)*.5))}return g}
export function createStage(G,K){
  const V=createLiving(G,K);G.live=dt=>V.live(dt);const{S,mat,glow,rbox,box,cyl,sph,calm}=G,L=G.look,grp=(x=0,y=0,z=0,p=S)=>G.group(x,y,z,p),add=(g,m,x=0,y=0,z=0,p=S,cast=true)=>G.add(g,m,x,y,z,p,cast),feel=(m,k,o)=>L?touch(m,k,o):m;
  const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
  // ---- 아침 부엌: 나무 식탁, 체크 식탁보, 벽과 창문, 둘레의 물건
  {const m=K.M.wood('#e2aa6a',.5);if(m.map){m.map=m.map.clone();m.map.repeat.set(3,2);m.map.needsUpdate=true}const t=add(rbox(40,.6,24,.2),m,0,-.32,5.4);t.castShadow=false;
   const c=K.M.cloth('#ffffff','#ffb9a0',7,7);const q=add(new T.PlaneGeometry(13.6,13.6),c,0,.012,1.2,S,false);q.rotation.x=-Math.PI/2;q.rotation.z=.0;
   for(const s of[-1,1]){const e=add(new T.PlaneGeometry(.34,13.6),K.food('#ff8f6e',{roughness:.95}),s*6.63,.02,1.2,S,false);e.rotation.x=-Math.PI/2}
   const wall=add(new T.PlaneGeometry(60,16),K.food('#fff',{roughness:.9,map:V.pic('bento',512,512,(u,v)=>{const x=u*12%1,y=v*4%1,d=Math.hypot((x-.5),(y-.5)*3);return blend(blend(rgb('#ffe9c8'),rgb('#ffdcae'),+(u*12%2<1)*.55),rgb('#ffb48a'),(1-st(.06,.1,d))*.7)},3,1)}),0,5.4,-9.2,S,false);wall.receiveShadow=true;add(rbox(60,.5,.4,.1),K.wet('#fffaf0',.4,.4),0,.5,-9,S)}
  V.pane(S,0,5.6,-9,{w:6.4,h:5,cur:'#fff4e2',dot:'#ff9a7a'});for(const[x,k]of[[-6.2,0],[6.2,1]])V.plant(S,x,0,-7.6,{s:1.1,pot:k?'#4a9fd8':'#e2734a',kind:k});
  {const put=(n,x,z,ry,s=.9)=>{const g=K.prop[n]();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);S.add(g);K.shade(x,.03,z,1.9*s,.4)};put('eggs',-9.6,-3,.4);put('milk',9.4,-4.6,-.4);put('fruit',10.2,-.4,.2);put('bowls',-9.8,1.6,0);put('sauce',9.4,4,.5,.8);V.carrot(S,-9.4,.05,5.4,{ry:.6});V.scallion(S,9.4,0,7.6,{s:.9})}
  V.motes(S,0,5,-2,[14,8,8],22,'#fff3cf',.1,.6);
  G.crowd=createCrowd(G,[['pang',-4.3,0,-6.1,.35,.82],['shrimp',-2.15,0,-6.6,.15,.78],['bento',0,0,-6.9,0,.8],['tok',2.15,0,-6.6,-.15,.76],['tofu',4.3,0,-6.1,-.35,.78]]);
  // ---- 음식 재료
  const M={egg:feel(K.wet('#ffd23f',.45,.35),'cake'),eggIn:K.food('#fff',{roughness:.5,map:paint(256,256,g=>{g.fillStyle='#ffd84e';g.fillRect(0,0,256,256);g.lineCap='round';for(const[c,w]of[['#d9911f',17],['#fff0a0',5]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let a=0;a<20;a+=.1){const r=8+a*5.2;g[a?'lineTo':'moveTo'](128+Math.cos(a)*r,128+Math.sin(a)*r)}g.stroke()}})}),
    red:K.wet('#ea2f22',.16,1),leaf:feel(K.food('#4f9f35',{roughness:.6}),'leaf'),lettuce:feel(K.food('#8fd05a',{roughness:.55,side:2}),'leaf'),broc:feel(K.food('#3f9836',{roughness:.85}),'leaf',{b:2.6}),stem:K.food('#b9dd86',{roughness:.6}),fry:K.M.fried(),tail:K.wet('#f0502c',.25,.8),rice:feel(K.wet('#fffdf6',.5,.3),'rice',{s:1.5}),plum:K.wet('#d61f43',.18,1),nori:feel(K.food('#1d3527',{roughness:.45}),'nori'),
    octo:K.wet('#ff5a3c',.24,.9),ink:mat('#2b1512',{roughness:.3}),white:glow('#fff'),cut:K.food('#f6d7a8',{roughness:.7}),sauce:K.wet('#6b2410',.1,1),meat:feel(K.wet('#8f3f1c',.22,1),'cake'),salmon:feel(K.wet('#ff8a55',.3,.8),'shell'),fat:K.food('#ffd9c0',{roughness:.5}),char:K.food('#8a3a18',{roughness:.7}),pea:K.wet('#79cf3f',.3,.7),pod:feel(K.wet('#4fa82f',.35,.6),'leaf'),ham:K.wet('#ff9aa8',.35,.6),sesame:K.food('#e8b860',{roughness:.5}),carrot:K.food('#ff8a2b',{roughness:.5}),cream:K.food('#fff6de',{roughness:.8})};
  const face=(g,x,y,z,k,ry=0)=>{const f=grp(x,y,z,g);f.rotation.y=ry;f.scale.setScalar(k);for(const s of[-1,1]){const e=add(sph(.1,14),M.ink,s*.24,0,0,f,false);e.scale.y=.4;add(sph(.035,8),M.white,s*.24+.03,.035,-.035,f,false);const c=add(sph(.1,12),M.ham,s*.42,-.01,.16,f,false);c.scale.set(1.2,.2,.7)}const m=add(new T.TorusGeometry(.08,.024,8,14,Math.PI),M.ink,0,.02,.1,f,false);m.rotation.x=Math.PI/2;return f};
  // 상추나 종이 받침. 음식이 어느 칸을 차지하는지 또렷이 보여 준다
  const base=(g,at,m)=>add(slab(at,.045,.13,{r:.34,bevel:.05}),m,0,0,0,g),cells=at=>{const[h,w]=sizeOf(at);return at.map(([r,c])=>[c+.5-w/2,r+.5-h/2])};
  const MAKE={
    egg(g,at){base(g,at,M.lettuce);for(const[x,z]of cells(at)){const b=add(cyl(.41,.42,.42,36),M.egg,x,.33,z,g);b.scale.z=.95;const t=add(new T.CircleGeometry(.385,36),M.eggIn,x,.545,z,g,false);t.rotation.set(-Math.PI/2,0,x)}},
    tomato(g){add(slab([[0,0]],.06,.1,{r:.4,bevel:.04}),M.cream,0,0,0,g);add(sph(.39,30),M.red,0,.44,0,g).scale.y=.92;for(let i=0;i<5;i++){const a=i*1.257,l=add(new T.ConeGeometry(.055,.26,6),M.leaf,Math.cos(a)*.13,.79,Math.sin(a)*.13,g);l.rotation.set(Math.sin(a)*1.35,0,-Math.cos(a)*1.35)}add(cyl(.03,.04,.16,8),M.leaf,0,.86,0,g)},
    broc(g,at){base(g,at,M.stem);cells(at).forEach(([x,z],n)=>{add(cyl(.16,.2,.3,14),M.stem,x,.24,z,g);[[0,0,.29,.62],[.21,.08,.21,.5],[-.19,.13,.21,.52],[.05,-.22,.2,.5],[-.1,.24,.18,.46],[.2,-.17,.17,.46],[-.23,-.12,.18,.46]].forEach(([a,b,r,y],i)=>add(K.lump(sph(r,16),.09,11,i+n),M.broc,x+a,y,z+b,g))})},
    shrimp(g,at){base(g,at,M.lettuce);const n=9;for(let i=0;i<n;i++){const u=i/(n-1);add(K.lump(sph(.35-.13*u,18),.07,8,i),M.fry,-1.08+u*1.62,.43-.05*u,Math.sin(u*3.1)*.06,g)}for(const s of[-1,0,1]){const f=add(sph(.17,16),M.tail,1.02+(s?0:.08),.4,s*.17,g);f.scale.set(1.7,.42,.7);f.rotation.y=-s*.55}face(g,-.92,.74,.03,.72)},
    rice(g,at){add(slab(at,.05,.6,{r:.42,bevel:.18}),M.rice,0,0,0,g);add(sph(.27,24),M.plum,0,.62,0,g).scale.y=.6;for(let i=0;i<16;i++){const a=i*2.4,r=.45+.36*((i*7%5)/5),s=add(sph(.045,8),M.sesame,Math.cos(a)*r,.6,Math.sin(a)*r,g,false);s.scale.set(1.5,.6,.8);s.rotation.y=a}},
    octo(g){add(slab([[0,0]],.06,.1,{r:.4,bevel:.04}),M.lettuce,0,0,0,g);add(sph(.29,26),M.octo,0,.62,0,g).scale.y=1.12;for(let i=0;i<8;i++){const a=i*.785,c=new T.CatmullRomCurve3([[.16,.48],[.27,.28],[.36,.17],[.41,.24]].map(([r,y])=>new T.Vector3(Math.cos(a)*r,y,Math.sin(a)*r)));add(new T.TubeGeometry(c,10,.075,8),M.octo,0,0,0,g);add(sph(.075,8),M.octo,Math.cos(a)*.41,.24,Math.sin(a)*.41,g)}const f=face(g,0,.8,.17,.66);f.rotation.x=.75},
    kimbap(g,at){base(g,at,M.lettuce);for(const[x,z]of cells(at)){add(cyl(.42,.42,.46,34),M.nori,x,.33,z,g);add(cyl(.37,.37,.48,34),M.rice,x,.335,z,g);[[M.carrot,-.13,-.09],[M.egg,.13,-.09],[M.leaf,-.08,.13],[M.ham,.12,.12],[M.char,0,.0]].forEach(([m,a,b])=>add(cyl(.085,.085,.5,12),m,x+a,.335,z+b,g))}},
    cutlet(g,at){add(slab(at,.05,.5,{r:.3,bevel:.15,puff:.07}),M.fry,0,0,0,g);cells(at).forEach(([x,z],i)=>{const s=add(rbox(.62,.05,.2,.024),M.sauce,x,.53,z+.06,g);s.rotation.y=.5+i;const c=add(rbox(.74,.03,.035,.01),M.cut,x,.5,z-.32,g,false);c.rotation.y=0})},
    ball(g,at){base(g,at,M.lettuce);cells(at).forEach(([x,z],n)=>{add(K.lump(sph(.4,26),.03,6,n),M.meat,x,.43,z,g).scale.y=.9;for(let i=0;i<6;i++){const a=i*2.4+n,r=.06+.035*i,s=add(sph(.035,8),M.sesame,x+Math.cos(a)*r,.795-r*r*1.1,z+Math.sin(a)*r,g,false);s.scale.set(1.4,.6,.8);s.rotation.y=a}});const[x,z]=cells(at)[1];add(cyl(.022,.022,.7,8),M.cream,x,.95,z,g);const f=add(box(.3,.18,.02),M.red,x+.15,1.2,z,g);f.rotation.y=0},
    salmon(g,at){add(slab(at,.05,.44,{r:.36,bevel:.14}),M.salmon,0,0,0,g);for(let i=0;i<7;i++){const x=-1.12+i*.37,top=x>-.5+.0,z0=x<-.52?.5:x>.52?-.5:0,l=x<-.52||x>.52?.62:1.4,q=new T.CatmullRomCurve3([[x-.09,-l/2],[x+.09,0],[x-.09,l/2]].map(([a,b])=>new T.Vector3(a,.44,z0+b)));if(top||1)add(new T.TubeGeometry(q,14,.032,6),M.fat,0,0,0,g,false).scale.y=1}for(const x of[-.42,.05,.5]){const c=add(rbox(.09,.03,.62,.012),M.char,x,.455,x<0?.3:-.25,g,false);c.rotation.y=.7}add(K.lathe([[0,0],[.2,0],[.22,.04],[0,.05]],20),K.wet('#ffe45c',.3,.6),.95,.44,-.5,g)},
    pea(g,at){add(slab(at,.08,.34,{r:.42,bevel:.14}),M.pod,0,0,0,g);for(let i=0;i<5;i++)add(sph(.27,22),M.pea,-1.36+i*.68,.36,0,g);const s=new T.CatmullRomCurve3([[1.8,.2,0],[1.93,.3,.05],[1.9,.45,.12]].map(p=>new T.Vector3(...p)));add(new T.TubeGeometry(s,10,.05,8),M.leaf,0,0,0,g);face(g,0,.61,.06,.52)},
    bear(g,at){add(slab(at,.05,.56,{r:.5,bevel:.2}),M.rice,0,0,0,g);for(const s of[-1,1]){add(sph(.3,22),M.char,s*.92,.52,-.58,g).scale.y=.6;add(sph(.16,18),M.ham,s*.92,.68,-.56,g).scale.y=.4;const e=add(cyl(.13,.13,.05,22),M.nori,s*.5,.57,.02,g,false);add(sph(.04,8),M.white,s*.5+.04,.6,-.03,g,false);const c=add(cyl(.17,.17,.04,22),M.ham,s*.9,.57,.36,g,false);c.scale.z=.75;e.castShadow=false}const n=add(cyl(.27,.27,.05,26),M.egg,0,.575,.3,g,false);n.scale.z=.78;add(sph(.09,14),M.nori,0,.62,.22,g,false).scale.y=.6}};
  const stamp=FOODS.map(f=>K.proto(g=>MAKE[f.id](g,f.at)));
  const food=f=>{const g=stamp[f]();g.traverse(o=>{if(o.isMesh)o.receiveShadow=true});return g};
  // ---- 도시락 통과 뚜껑. 통의 가운데가 원점이다
  const gold=K.steel(.24,{color:'#ffcf5a'}),floorM=mat('#fff3dc',{roughness:.75}),pit=mat('#e9d3ae',{roughness:.9});
  function bento(map,h,w,color){const g=grp(),at=[...map.keys()].map(k=>k.split(',').map(Number)),shell=K.wet(color,.2,1),b=grp(0,0,0,g);
    add(slab(at,-.2,.16,{r:.5,bevel:.05}),shell,0,0,0,b);add(slab(at,-.24,.74,{r:.52,bevel:.055,hole:-.03,holeR:.3}),shell,0,0,0,b);add(slab(at,-.27,.07,{r:.54,bevel:.03,hole:-.06,holeR:.32}),gold,0,.695,0,b);add(slab(at,-.02,.05,{r:.3,bevel:.01}),floorM,0,.13,0,b,false);
    // 칸마다 옅은 자리 표시
    const spot=slab([[0,0]],.09,.02,{r:.2,bevel:.004});for(const[r,c]of at)add(spot,pit,c+.5-w/2,.172,r+.5-h/2,b,false);
    // 칸막이
    for(const[r,c]of at){const z=map.get(r+','+c),e=map.get(r+','+(c+1)),s=map.get((r+1)+','+c);if(e!=null&&e!=z)add(box(.075,.54,1.02),gold,c+1-w/2,.42,r+.5-h/2,b);if(s!=null&&s!=z)add(box(1.02,.54,.075),gold,c+.5-w/2,.42,r+1-h/2,b)}
    bake(b);
    const lid=grp(0,0,0,g),deep='#'+new T.Color(color).lerp(new T.Color('#fff'),.16).getHexString(),lm=K.wet('#fff',.18,1,{map:paint(256,256,q=>{q.fillStyle=deep;q.fillRect(0,0,256,256);q.fillStyle='#ffffff50';for(let y=0;y<4;y++)for(let x=0;x<4;x++){const X=x*64+(y%2?32:0)+16,Y=y*64+32;for(let i=0;i<5;i++){q.beginPath();q.arc(X+Math.cos(i*1.257)*8,Y+Math.sin(i*1.257)*8,6,0,7);q.fill()}}})});lm.map.wrapS=lm.map.wrapT=T.RepeatWrapping;lm.map.repeat.set(.42,.42);
    add(slab(at,-.29,.3,{r:.55,bevel:.1}),lm,0,0,0,lid);add(slab(at,-.31,.06,{r:.56,bevel:.02}),gold,0,.02,0,lid);const band=add(rbox(w+.72,.05,.42,.02),K.food('#fff6e2',{roughness:.7}),0,.3,0,lid);band.visible=true;add(sph(.2,20),M.red,0,.42,0,lid).scale.y=.7;for(const s of[-1,1]){const k=add(sph(.26,18),M.red,s*.34,.4,0,lid);k.scale.set(1.2,.55,.75)}bake(lid);lid.visible=false;return{g,lid}}
  // 내려놓을 자리를 알려 주는 빛
  const hint=[...Array(7)].map(()=>{const m=add(slab([[0,0]],.05,.02,{r:.24,bevel:.004}),glow('#fff',{transparent:true,opacity:.7,depthWrite:false}),0,0,0,S,false);m.receiveShadow=false;m.visible=false;m.renderOrder=2;return m});
  // 음식을 늘어놓는 나무 쟁반
  let tray=null;function trayFor(w,d){tray?.traverse(o=>o.geometry?.dispose());tray?.removeFromParent();tray=grp();const m=K.M.wood('#8a4f2c',.5),n=K.M.wood('#ffe3b4',.55);add(rbox(w,.16,d,.07),n,0,.08,0,tray);for(const s of[-1,1]){add(rbox(w+.16,.3,.2,.08),m,0,.17,s*d/2,tray);add(rbox(.2,.3,d+.16,.08),m,s*w/2,.17,0,tray)}bake(tray);return tray}
  return{food,bento,hint,trayFor,V,free:K.free}}
