// 대기실의 3D 연말 광장. 눈 내리는 밤에 큰 트리와 오두막, 전구가 있고 모인 친구들이 광장을 걸어 다닌다.
// 화면 하나를 만들어 두고 방마다 다시 쓴다. 캐릭터 자리는 yard.js가 화면 좌표(px)로 알려주고, 여기서 바닥 위의 자리로 바꾼다.
// 보이지 않으면 그리지 않고, 아무도 움직이지 않으면 초당 30장만 그린다
import {createPace} from './pace.js';
import * as T from '../vendor/three.module.min.js';
import {createLook,createQuality,wants} from './look.js';
import {add,grp,model,character} from './chars.js';
import {parts} from './houses.js';
import {bake} from './bake.js';
import {calm} from './prefs.js';
const EYE=4.2,BACK=26,CAM=16.8,BULBS=['#ff5a4a','#ffd24a','#5fd68a','#5ab8ff','#ff8fd0'];
const store={get(k){try{return localStorage.getItem(k=='look-q'?'look-q-home':k)}catch{return null}},set(k,v){try{localStorage.setItem(k+'-home',v)}catch{}}};
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),st=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rnd=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)};
// 새해 숫자. 10월부터는 다가오는 해를 보여준다
export const newYear=(d=new Date())=>d.getFullYear()+(d.getMonth()>=9?1:0);
// 눈 쌓인 나무: 층마다 끝이 처지고 가지 끝에 눈이 앉는다
function pine(R,H,tiers,seg,lobes,snow){const P=[],C=[],I=[],g=new T.Color('#145233'),g2=new T.Color('#2f8f4e'),w=new T.Color('#f4f8ff'),c=new T.Color(),K=6;
  for(let t=0;t<tiers;t++){const f=t/tiers,r=R*(1-f*.86),h=H/tiers*1.5,top=H*.08+f*H*.86+h*.8,b=P.length/3;
    for(let k=0;k<=K;k++)for(let i=0;i<seg;i++){const a=(i/seg+t*.09)*6.2832,q=k==K?.55:k/(K-1),lob=1+Math.cos(a*lobes+t*2)*.09*q,x=r*q*lob,y=top-h*Math.pow(q,.82)-(k==K?-h*.32:0)-(k<K?Math.max(0,Math.cos(a*lobes+t*2))*h*.09*q*q:0);P.push(Math.cos(a)*x,y,Math.sin(a)*x);
      const s=k==K?0:st(.62-snow*.5,1.02-snow*.45,rnd(Math.floor(i/2)*3.1+k*17+t*31)*.3+q*.7)*(.22+snow*.78);c.copy(g).lerp(g2,q*.8+rnd(i+k*7+t)*.2);if(k==K)c.multiplyScalar(.5);c.lerp(w,s);C.push(c.r,c.g,c.b)}
    for(let k=0;k<K;k++)for(let i=0;i<seg;i++){const j=(i+1)%seg,p=b+k*seg;I.push(p+i,p+j,p+seg+i,p+j,p+seg+j,p+seg+i)}}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.setIndex(I);geo.computeVertexNormals();return geo}
const DIG={0:'111101101101111',1:'010110010010111',2:'111001111100111',3:'111001111001111',4:'101101111001001',5:'111100111001111',6:'111100111101111',7:'111001010010010',8:'111101111101111',9:'111101111001111'};
function build(){
  const cv=document.createElement('canvas');cv.className='square';cv.setAttribute('aria-hidden','true');
  const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setClearColor(0,0);R.shadowMap.type=T.PCFSoftShadowMap;
  const rich=wants(store),S=new T.Scene(),sun=new T.DirectionalLight(),hemi=new T.HemisphereLight('#b9c8ff','#ffd9b8',1);sun.castShadow=true;S.add(sun,sun.target,hemi);const L=createLook(R,S,sun,hemi,'square');L.reach(1.5);
  sun.color.set('#dfe6ff');sun.intensity=2.1;sun.position.set(-7,15,10);sun.target.position.set(0,0,-3);hemi.intensity=.95;S.environmentIntensity=.3;S.fog=new T.Fog('#6a69ad',30,74);
  let sharp=rich?2:1.25,low=!rich;R.shadowMap.enabled=rich;
  const Q=rich?createQuality(store,q=>{sharp=[2,1.5,1.2][q];L.level(q);low=q>1;size()},3,46):null;
  const H=parts(true),{m,wet,lit,cy,sp,box,rot,sc,gold}=H,snow=m('#f3f6ff',{roughness:.85}),bark=m('#6a4028'),M=new T.Matrix4(),lights=[],vm=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide});
  // 전구 자리를 모아 두었다가 한 번에 그린다. [묶음, x,y,z, 색 번호(-1은 따뜻한 흰빛), 크기]
  const bulb=(g,x,y,z,c=lights.length%5,r=.09)=>lights.push([g,x,y,z,c,r]);
  // ---- 바닥
  const no=L.noise(7,6),fine=L.noise(3,24),ground=new T.Mesh(new T.PlaneGeometry(130,90).rotateX(-Math.PI/2),m('#fff',{map:L.paint(256,256,(u,v)=>L.blend([196,208,240],[246,249,255],L.st(.25,.7,no(u,v,4))),9,7),roughness:.9}));ground.position.set(0,-.03,-22);ground.receiveShadow=true;S.add(ground);
  // 둥글게 깐 돌바닥. 가장자리와 돌 틈에는 눈이 쌓여 있다
  const px=rich?1024:512,plaza=new T.Mesh(new T.PlaneGeometry(26,30).rotateX(-Math.PI/2),m('#fff',{map:L.paint(px,px,(u,v)=>{const x=(u-.5)*26,z=(.5-v)*30,d=Math.hypot(x,z*.8),ring=d/.72,k=Math.floor(ring),n=Math.max(6,Math.round(k*5.4)),a=(Math.atan2(z*.8,x)/6.2832+.5)*n+k*.37,i=Math.floor(a),e=Math.min(ring-k,1-ring+k,(a-i)*1.1,(1-a+i)*1.1),c=no(u,v,3),f=fine(u,v,1),t=rnd(k*37+(i%n)*5.3);
    const stone=L.blend(L.blend([158,112,104],[214,172,148],t),[214,196,206],f*.5),gap=L.blend([122,92,104],[236,240,252],L.st(.42,.6,c)),s=L.blend(gap,stone,L.st(.07,.15,e));const edge=L.st(8.4,10.6,d+(c-.5)*5),drift=L.st(.62,.74,c)*.75;return[...L.blend(s,[242,246,255],Math.max(edge,drift)),255*(1-L.st(11.3,12.6,d+(c-.5)*2))]}),transparent:true,roughness:.72}));
  plaza.position.set(0,0,-3);plaza.receiveShadow=true;S.add(plaza);
  // ---- 움직이지 않는 물건들. 끝에서 재질별로 합친다
  const wood=['#9c5a34','#7f4a32','#b06a3c'],[world]=model(()=>{
    // 오두막: 눈 덮인 지붕, 불 켜진 창, 처마의 전구
    const cabin=(x,z,ry,s,wall,roof)=>{const g=grp(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);const q=new T.Shape();q.moveTo(-1.9,0);q.lineTo(1.9,0);q.lineTo(1.9,2);q.lineTo(0,3.7);q.lineTo(-1.9,2);const e=new T.ExtrudeGeometry(q,{depth:3,bevelEnabled:false});add(e,m(wall),0,0,-1.5,g);for(let y=.35;y<2;y+=.36)add(box(3.84,.05,.05,.01),m('#5e3522'),0,y,1.51,g);
      for(const k of[-1,1]){const o=grp(k*1.06,2.86,0,g);o.rotation.z=-k*.73;add(box(2.95,.16,3.7,.04),m(roof),0,0,0,o);add(box(2.86,.3,3.78,.14),snow,-k*.02,.2,0,o);const b=grp(k*1.06,2.82,1.92,g);b.rotation.z=-k*.73;for(let i=0;i<7;i++)bulb(b,(i-3)*.42,-.06,.04)}
      add(sp(.24),snow,0,3.98,1.4,g).scale.set(1,.7,2);add(box(.6,1.3,.6,.06),m('#8d5a4c'),1,3.7,-.5,g);add(box(.74,.2,.74,.09),snow,1,4.38,-.5,g);
      add(box(.98,1.5,.14,.3),'#fff3da',0,.75,1.53,g);add(box(.78,1.34,.18,.26),'#b3372c',0,.67,1.55,g);const w=add(new T.TorusGeometry(.2,.075,10,24),'#2f7a45',0,1.02,1.68,g);w.scale.z=.7;add(sp(.06),wet('#e5301f'),0,.84,1.74,g);
      for(const k of[-1,1]){const o=grp(k*1.18,1.12,1.53,g);add(box(.78,.84,.1,.06),'#fff',0,0,0,o);add(box(.62,.68,.12,.04),lit('#ffcf70'),0,0,.01,o);add(box(.06,.7,.15,.01),'#fff',0,0,.02,o);add(box(.62,.06,.15,.01),'#fff',0,0,.02,o);add(box(.94,.13,.24,.06),snow,0,-.48,.08,o)}
      add(new T.CircleGeometry(.3,24),lit('#ffcf70'),0,2.62,1.52,g);add(new T.TorusGeometry(.31,.05,8,28),'#fff',0,2.62,1.53,g);add(box(5,.24,4,.12),snow,0,.04,0,g)};
    cabin(-8.6,-15,.42,1.15,wood[0],'#a8392e');cabin(8.8,-15.4,-.42,1.2,wood[1],'#3f6a8c');cabin(-19,-15,.5,1.25,wood[2],'#47744e');cabin(19.6,-14.6,-.5,1.2,wood[0],'#a8392e');cabin(-29,-19,.5,1.4,wood[1],'#3f6a8c');cabin(30,-19,-.5,1.4,wood[2],'#a8392e');
    // 따뜻한 간식을 파는 노점
    const stall=(x,z,ry,a,b)=>{const g=grp(x,0,z);g.rotation.y=ry;add(box(2.6,.95,.9,.08),wood[2],0,.48,0,g);add(box(2.8,.12,1.1,.05),'#e9c08a',0,1,0,g);for(const k of[-1,1])for(const j of[-.4,.4])add(cy(.06,.06,2.4,10),bark,k*1.24,1.2,j,g);
      for(let i=0;i<8;i++){const c=i%2?b:a,q=(i-3.5)*.36;add(box(.36,.07,1.7,.02),c,q,2.44,.16,g).rotation.x=.3;const s=add(cy(.18,.18,.08,18),c,q,2.12,.98,g);s.rotation.x=Math.PI/2}add(box(2.96,.2,1.2,.1),snow,0,2.64,-.14,g).rotation.x=.3;for(let i=0;i<7;i++)bulb(g,(i-3)*.42,1.98,1.02,-1,.075);
      for(let i=0;i<5;i++){const q=(i-2)*.46;add(cy(.15,.11,.24,18),i%2?'#e5533f':'#fff',q,1.18,.22,g);add(cy(.12,.12,.03,18),'#7a4326',q,1.3,.22,g);add(sp(.17,14,10),['#ffb347','#e8d6b0'][i%2],q+.2,1.14,-.16,g).scale.y=.7}add(box(2.3,.9,.05,.02),lit('#ffbe70'),0,1.5,-.42,g)};
    stall(-6.1,-9.6,.62,'#e2432c','#fff6e6');stall(17,-8,-.5,'#2f8f6a','#fff6e6');stall(-15,-7.5,.6,'#3f78c8','#fff6e6');
    // 눈사람
    const man=(x,z,s,ry,scarf)=>{const g=grp(x,0,z);g.scale.setScalar(s);g.rotation.y=ry;add(sp(.78),snow,0,.62,0,g);add(sp(.55),snow,0,1.62,0,g);add(sp(.4),snow,0,2.36,0,g);const k='#2b1a18';for(const q of[-1,1]){add(sp(.05,10,8),k,q*.14,2.45,.36,g);const a=add(cy(.035,.05,.95,8),bark,q*.86,1.85,0,g);a.rotation.z=-q*1.05;const f=add(cy(.02,.03,.3,6),bark,q*1.2,2.12,0,g);f.rotation.z=-q*.2;add(sp(.12,12,10),scarf,q*1.27,2.1,0,g)}
      const n=add(new T.ConeGeometry(.07,.42,12),'#ff8a2b',0,2.33,.55,g);n.rotation.x=Math.PI/2;for(const y of[1.45,1.72])add(sp(.055,10,8),k,0,y,.55,g);add(new T.TorusGeometry(.36,.11,10,28),scarf,0,2.04,0,g).rotation.x=Math.PI/2;const t=add(box(.2,.62,.1,.05),scarf,.2,1.74,.5,g);t.rotation.set(-.2,0,.12);add(cy(.42,.42,.06,28),'#33253d',0,2.68,0,g);add(cy(.27,.3,.46,28),'#33253d',0,2.92,0,g);add(cy(.305,.31,.1,28),scarf,0,2.76,0,g)};
    man(6.4,-8.6,1,-.45,'#e2432c');man(7.7,-9.4,.62,-.5,'#3f8fd8');
    // 선물 상자
    const gift=(x,z,w,h,ry,c,r)=>{const g=grp(x,0,z);g.rotation.y=ry;add(box(w,h,w,.05),wet(c,.4),0,h/2,0,g);add(box(w*1.07,h*.2,w*1.07,.04),wet(c,.4),0,h*.96,0,g);for(const a of[0,Math.PI/2])add(box(w*.17,h*1.08,w*1.09,.01),r,0,h/2+.01,0,g).rotation.y=a;for(const k of[-1,1]){const b=add(new T.TorusGeometry(w*.15,w*.05,8,18),r,k*w*.15,h*1.17,0,g);b.rotation.set(.3,0,k*.5);b.scale.y=.75}};
    [[-2.7,-11.6,1,.8,.3,'#e2432c','#ffe08a'],[-1.7,-10.9,.72,.95,-.2,'#3f8fd8','#fff'],[-3.6,-10.9,.62,.55,.6,'#ffc93d','#e2432c'],[2.9,-11.7,.95,1,.2,'#2f9e6a','#fff'],[3.9,-11.1,.7,.6,-.4,'#b45fd6','#ffe08a'],[-.8,-11.5,.6,.55,.5,'#fff3da','#e2432c']].forEach(a=>gift(...a));
    // 가로등
    for(const[x,z]of[[-5,-4.4],[5,-4.4],[-10.6,-9],[10.6,-9]]){const g=grp(x,0,z),k=m('#2f3350',{roughness:.45,metalness:.3});add(cy(.24,.32,.24,20),k,0,.12,0,g);add(cy(.07,.1,3,14),k,0,1.6,0,g);for(const y of[.5,2.7])add(new T.TorusGeometry(.1,.035,8,20),gold,0,y,0,g).rotation.x=Math.PI/2;add(cy(.3,.17,.1,20),k,0,3.12,0,g);add(cy(.26,.2,.52,16),new T.MeshBasicMaterial({color:'#ffdf9a'}),0,3.42,0,g);add(cy(.08,.36,.2,20),k,0,3.78,0,g);add(sp(.33),snow,0,3.84,0,g).scale.y=.42;
      const w=add(new T.TorusGeometry(.3,.09,10,26),'#2f7a45',0,2.35,.12,g);w.scale.z=.8;for(let i=0;i<6;i++)add(sp(.045,8,6),wet('#e5301f'),Math.cos(i*1.05)*.3,2.35+Math.sin(i*1.05)*.3,.22,g);for(const s of[-1,1]){const b=add(new T.TorusGeometry(.09,.035,8,16),wet('#e5301f'),s*.09,2.07,.24,g);b.scale.y=.7}add(cy(.55,.7,.16,24),snow,0,.04,0,g)}
    // 새해 숫자 간판
    const y=grp(-.05,0,-10.2),str=String(newYear());add(box(5.2,2.1,.2,.16),'#7a4632',0,2,0,y);add(box(4.9,1.8,.24,.12),m('#1b1638',{roughness:.9}),0,2,0,y);add(box(5.3,.26,.44,.13),snow,0,3.08,0,y);for(const s of[-1,1]){add(box(.22,2,.2,.04),bark,s*1.9,.6,-.05,y);add(sp(.5),snow,s*1.9,.02,.1,y).scale.y=.4}
    [...str].forEach((c,n)=>[...DIG[c]].forEach((b,i)=>{if(b=='1')bulb(y,(n-1.5)*1.17+(i%3-1)*.34,2.68-Math.floor(i/3)*.34,.2,-2,.155)}));
    // 큰 트리의 밑동과 별
    const t=grp(0,0,-14.4);add(cy(.45,.6,1.2,20),bark,0,.5,0,t);add(sp(3.3),snow,0,-.1,0,t).scale.y=.12;
    // 지팡이 사탕과 눈 더미
    for(const s of[-1,1]){for(const[x,z]of[[8,-3.2],[7.2,-6.6]]){const g=grp(s*x,0,z);g.rotation.y=s*-.5;const n=16;for(let i=0;i<n;i++){const a=cy(.11,.11,.135,14),k=i<10?[0,.07+i*.13,0]:[.32-Math.cos((i-10)*.55)*.32,1.36+Math.sin((i-10)*.55)*.32,(i-10)*.55],o=add(a,wet(i%2?'#fff':'#e2302a',.25),k[0],k[1],0,g);o.rotation.z=-k[2]}add(sp(.4),snow,0,0,0,g).scale.y=.45}
      for(const[x,z,r]of[[9.6,-5,1.3],[11.6,-2,1.8],[6.6,-11.6,1],[12.4,-11.6,1.6]])add(sp(r),snow,s*x,-.1,z).scale.y=.42}
    // 뒤쪽 언덕
    for(const[x,z,r,c]of[[-26,-46,17,'#aeb6e2'],[-4,-52,19,'#a3abdc'],[21,-47,17,'#b1b9e4'],[44,-45,17,'#a8b0de'],[-48,-44,17,'#a3abdc']])add(sp(r,40,20),m(c,{roughness:1}),x,-r*.55,z)},rich);
  world.traverse(o=>{if(o.isMesh){const far=o.getWorldPosition(new T.Vector3()).z<-30;o.castShadow=!far;o.receiveShadow=true}});
  // 전구: 색마다 하나로 묶고, 두 무리가 번갈아 반짝인다. 줄 전구는 트리 꼭대기에서 가로등까지 늘어진다
  const TX=0,TZ=-14.4,TH=6.9;world.updateWorldMatrix(true,true);
  const wires=[];for(const[x,y,z]of[[-10.6,3.7,-9],[10.6,3.7,-9],[-5,3.75,-4.4],[5,3.75,-4.4]]){const a=[TX,TH*.93,TZ],n=17,pt=k=>[a[0]+(x-a[0])*k,a[1]+(y-a[1])*k-Math.sin(k*Math.PI)*1.1,a[2]+(z-a[2])*k];wires.push(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:13},(_,i)=>new T.Vector3(...pt(i/12)))),30,.018,4),m('#2b2440')));for(let i=2;i<n;i++){const p=pt(i/n);bulb(null,p[0],p[1]-.1,p[2],i%5,.1)}}S.add(...wires);
  const big=new T.Mesh(pine(2.75,TH,7,rich?84:48,14,.12),vm);big.position.set(TX,.5,TZ);big.castShadow=big.receiveShadow=true;S.add(big);
  // 트리 장식: 유리구슬과 전구를 나선으로 감는다
  const rad=y=>2.75*(1-y/TH*.93)*1.02,balls=[];for(let i=0;i<58;i++){const k=i/58,y=.75+k*(TH-1.5),a=i*2.4;balls.push([Math.cos(a)*rad(y),y+.35,TZ+Math.sin(a)*rad(y),.13+rnd(i)*.06])}for(let i=0;i<110;i++){const k=i/110,y=.7+k*(TH-1.1),a=k*44;bulb(null,Math.cos(a)*(rad(y)+.06),y+.42,TZ+Math.sin(a)*(rad(y)+.06),i%5,.065)}
  const glass=new T.InstancedMesh(new T.SphereGeometry(1,16,12),new T.MeshStandardMaterial({roughness:.18,metalness:.35}),balls.length),col=new T.Color();balls.forEach(([x,y,z,r],i)=>{glass.setMatrixAt(i,M.makeScale(r,r,r).setPosition(x,y,z));glass.setColorAt(i,col.set(['#e2302a','#ffc93d','#4a9fe8','#f4f0ff','#c75fd6'][i%5]))});S.add(glass);
  const sets=[0,1,2].map(k=>{const l=lights.filter((q,i)=>(q[4]==-2?2:i%2)==k),o=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({toneMapped:false,fog:false}),l.length),v=new T.Vector3();l.forEach(([g,x,y,z,c,r],i)=>{v.set(x,y,z);g?.updateWorldMatrix(true,false);if(g)g.localToWorld(v);o.setMatrixAt(i,M.makeScale(r,r,r).setPosition(v));o.setColorAt(i,col.set(c==-1?'#ffe2a0':c==-2?'#ffd45e':BULBS[c]))});o.frustumCulled=false;S.add(o);return o});
  bake(world);S.add(world);
  const star=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.27:.6;star[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const sg=new T.ExtrudeGeometry(star,{depth:.12,bevelSize:.06,bevelThickness:.08,bevelSegments:2}),top=new T.Mesh(sg,new T.MeshStandardMaterial({color:'#ffd24a',emissive:'#ffb020',emissiveIntensity:.75,roughness:.3}));top.position.set(TX,TH+.75,TZ);S.add(top);
  // 숲
  const woods=[],near=pine(1.3,3.6,4,rich?22:14,7,.75);for(let i=0;i<64;i++){const s=i%2?1:-1,k=rnd(i+.5),x=s*(i<34?1+k*30:13+k*26),z=i<34?-20-rnd(i*2)*12:-6-rnd(i*3)*14;if(i>=34&&Math.abs(Math.abs(x)-19)<4.5||i>=34&&z>-9.5&&Math.abs(x)<18.6)continue;woods.push([x,z,1+rnd(i*5)*.9,i])}
  const forest=new T.InstancedMesh(near,vm,woods.length),e=new T.Object3D();woods.forEach(([x,z,s,i],n)=>{e.position.set(x,-.2,z);e.scale.set(s,s*(1+rnd(i)*.25),s);e.rotation.y=i;e.updateMatrix();forest.setMatrixAt(n,e.matrix);forest.setColorAt(n,col.set(z<-19?'#c2c8f2':'#ffffff'))});forest.receiveShadow=true;S.add(forest);
  // ---- 빛 번짐
  const dot=L.paint(64,64,(u,v)=>{const d=Math.hypot(u-.5,v-.5)*2;return[255,255,255,255*Math.pow(1-Math.min(1,d),2.2)]}),halo=(x,y,z,s,c,o)=>{const h=new T.Sprite(new T.SpriteMaterial({map:dot,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false}));h.position.set(x,y,z);h.scale.setScalar(s);S.add(h);return h};
  const glowTop=halo(TX,TH+.8,TZ+.4,4.2,'#ffcf6a',.75);halo(TX,3.2,TZ+3,9,'#ff9a4a',.2);for(const[x,z]of[[-5,-4.4],[5,-4.4],[-10.6,-9],[10.6,-9]])halo(x,3.42,z+.3,3.2,'#ffb45a',.55);for(const[x,z]of[[-8,-13],[8.2,-13.4]])halo(x,1.6,z+.8,5.5,'#ff9a4a',.24);halo(0,2,-9.8,6.5,'#ffb040',.16);
  const pool=(x,z,r,o)=>{const p=new T.Mesh(new T.PlaneGeometry(r*2,r*2).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:dot,color:'#ff9a48',transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false}));p.position.set(x,.02,z);p.renderOrder=1;S.add(p)};pool(-5,-4,4.2,.42);pool(5,-4,4.2,.42);pool(0,-9.4,5.5,.4);pool(-7.4,-11.6,4.5,.4);pool(7.4,-11.8,4.5,.4);
  const warm=new T.PointLight('#ff9d52',46,17,1.7),warm2=warm.clone(),warm3=new T.PointLight('#ffb060',22,11,1.8);warm.position.set(-5,3.6,-3.6);warm2.position.set(5,3.6,-3.6);warm3.position.set(0,1.8,-7.4);S.add(warm,warm2,warm3);
  // ---- 별, 눈, 불꽃놀이
  const points=(n,size,o,more)=>{const g=new T.BufferGeometry(),a=new Float32Array(n*3);g.setAttribute('position',new T.BufferAttribute(a,3));const p=new T.Points(g,new T.PointsMaterial({size,map:dot,transparent:true,opacity:o,depthWrite:false,fog:false,...more}));p.frustumCulled=false;S.add(p);return[a,g,p]};
  const[sa]=points(150,.55,.9,{color:'#fff4dc'});for(let i=0;i<150;i++){sa[i*3]=(rnd(i)-.5)*110;sa[i*3+1]=9+rnd(i+200)*34;sa[i*3+2]=-66}
  const moon=halo(-11.5,15.5,-64,9,'#fff3d0',.5),disc=new T.Mesh(new T.CircleGeometry(1.7,40),new T.MeshBasicMaterial({color:'#fff6de',fog:false,toneMapped:false}));disc.position.set(-11.5,15.5,-64.2);moon.scale.setScalar(13);S.add(disc);
  const N=rich?320:160,[fa,fg]=points(N,.17,.95,{color:'#ffffff'}),flake=(i,y)=>{fa[i*3]=(Math.random()-.5)*34;fa[i*3+1]=y;fa[i*3+2]=11-Math.random()*30};for(let i=0;i<N;i++)flake(i,Math.random()*11);
  const B=46,shows=[0,1].map(()=>{const[a,g,p]=points(B,.95,0,{blending:T.AdditiveBlending});return{a,g,p,t:9,x:0,y:0}});let next=1.5;
  function fire(dt){next-=dt;if(next<0){next=2.4+Math.random()*3;const s=shows.find(s=>s.t>2);if(s){s.t=0;s.x=(Math.random()-.5)*30*Math.min(1.6,wide);s.y=13+Math.random()*9;s.p.material.color.set(BULBS[Math.floor(Math.random()*5)])}}
    for(const s of shows){s.t+=dt;s.p.visible=s.t<2;if(!s.p.visible)continue;const r=5.2*(1-Math.exp(-s.t*2.6));for(let i=0;i<B;i++){const u=i/B*2-1,a=i*2.39996,q=Math.sqrt(1-u*u)*(i%3?1:.6);s.a[i*3]=s.x+Math.cos(a)*q*r;s.a[i*3+1]=s.y+u*(i%3?1:.6)*r-s.t*s.t*.7;s.a[i*3+2]=-60+Math.sin(a)*q*r*.3}s.g.attributes.position.needsUpdate=true;s.p.material.opacity=Math.max(0,1-s.t/1.9)}}
  // ---- 카메라: 광장 뒤 끝과 앞 끝이 화면의 정한 높이에 오게 한다. 앞을 똑바로 보고 화면만 위아래로 옮겨서 자리 계산이 간단하다
  const cam=new T.PerspectiveCamera(40,1,1,120);cam.position.set(0,EYE,CAM);let w=0,h=0,F=600,X=0,Y=0,box0=null,wide=1;
  function size(){w=cv.clientWidth;h=cv.clientHeight;const b=box0?.();if(!w||!h||!b)return;const gap=Math.max(24,(b.back-b.top)/1.8);X=b.x;Y=b.back-gap;F=BACK*gap/EYE;wide=w/390;R.setPixelRatio(Math.min(devicePixelRatio||1,sharp));R.setSize(w,h,false);cam.aspect=w/h;cam.fov=2*Math.atan(h/2/F)*180/Math.PI;cam.setViewOffset(w,h,w/2-X,h/2-Y,w,h);cam.updateProjectionMatrix();for(const s of seats.values())if(s.at)put(s,...s.at);wake()}
  new ResizeObserver(()=>size()).observe(cv);
  // ---- 캐릭터. 자리마다 한 번 만들고 다시 쓴다
  const seats=new Map();
  // 산타 모자. 이미 쓴 것이 있는 캐릭터와 스킨에는 씌우지 않는다 [모자 x, 높이 조정, z, 크기, 기울기]
  const HAT={tofu:[0,0,0,1,.12],egg:[.1,-.12,0,.82,.05],kimbap:[0,-.03,.05,.8,.1],tteok:[-.16,-.08,0,.82,.2],pancake:[-.05,-.12,0,.85,.1],shrimp:[-.42,-.1,.2,.7,.25],mandu:[0,-.26,0,.8,.1],tok:[0,-.22,0,.9,.1]};
  function hat(x,y,z,s,r,p){const g=grp(x,y,z,p);g.scale.setScalar(s);g.rotation.z=-r;const red=m('#d9281f',{roughness:.8}),wh=m('#ffffff',{roughness:.95});for(let i=0;i<14;i++){const a=i/14*6.2832;add(sp(.145,12,9),wh,Math.cos(a)*.5,.06,Math.sin(a)*.5,g)}
    const pts=Array.from({length:9},(_,i)=>{const k=i/8;return new T.Vector3(.62*k*k,.06+.95*Math.sin(k*1.9)*.95,-.1*k)}),cv2=new T.CatmullRomCurve3(pts),t=new T.TubeGeometry(cv2,22,1,24),P=t.attributes.position,c=new T.Vector3();for(let i=0;i<=22;i++){const k=i/22,q=.52*(1-k*.86);cv2.getPointAt(k,c);for(let j=0;j<=24;j++){const n=i*25+j;P.setXYZ(n,c.x+(P.getX(n)-c.x)*q,c.y+(P.getY(n)-c.y)*q*(k<.2?.4+k*3:1),c.z+(P.getZ(n)-c.z)*q)}}t.computeVertexNormals();red.side=T.DoubleSide;add(t,red,0,0,0,g);cv2.getPointAt(1,c);add(sp(.17,14,10),wh,c.x,c.y,c.z,g)}
  function seat(k,id){const key=k+id;let s=seats.get(key);if(s)return s;const[c,look]=character(id,rich),b=new T.Box3().setFromObject(c),hh=b.max.y-b.min.y,o=new T.Group(),inner=new T.Group();look('idle',false);const q=HAT[id];if(q)hat(q[0],b.max.y+q[1],q[2],q[3],q[4],c);c.position.y=-b.min.y;inner.add(c);
    let eyes=null;c.traverse(x=>{if(x.name=='face')eyes=x});bake(inner,eyes?[eyes]:[]);inner.traverse(x=>{if(x.isMesh){x.castShadow=!x.material.isMeshBasicMaterial;x.receiveShadow=true}});
    o.add(inner);const sh=L.shade(0,.03,0,1.25,.55,o);S.add(o);s={o,inner,look,sh,H:Math.max(hh,1.9),unit:1,face:'',ph:rnd(k+9)*6,t:0,h:-1,big:1,joy:0,j:0,jv:0,wait:1+rnd(k)*3,yaw:0,turn:0,up:0,at:null,
      hop(big=1){if(calm.matches){s.joy=1.1;wake();return}if(s.h<0){s.h=0;s.big=big;s.joy=Math.max(s.joy,big>.4?1.1:.2);wake()}},poke(){s.joy=1.5;if(!calm.matches){s.j=.5;s.jv=0;setTimeout(()=>s.hop(.8),190)}wake()}};seats.set(key,s);return s}
  // x,y: 발이 놓일 화면 자리, size: 키(px), dir: 걷는 방향(라디안, 없으면 앞을 본다)
  function put(s,x,y,size,dir){s.at=[x,y,size,dir];const d=F*EYE/Math.max(8,y-Y);s.unit=size*d/F/s.H*.96;s.o.position.set((x-X)*d/F,0,CAM-d);s.px=size;s.turn=dir??0;moving=performance.now()+120;wake()}
  // ---- 그리기
  const due=createPace();let raf=0,last=0,drawn=0,on=false,once=2,moving=0,time=0;new IntersectionObserver(e=>{on=e.at(-1).isIntersecting;if(on){size();wake()}}).observe(cv);
  const wake=()=>{once=2;if(!raf&&on&&!document.hidden)raf=requestAnimationFrame(loop)};document.addEventListener('visibilitychange',wake);
  function loop(now){raf=0;if(!on||document.hidden||!cv.isConnected){last=0;return}const still=calm.matches;let busy=now<moving;for(const s of seats.values())if(s.o.visible&&(s.h>=0||Math.abs(s.j)>.02||Math.abs(s.yaw-s.turn)>.03))busy=true;
    if(!due(now)||!busy&&once<=0&&now-drawn<30){raf=requestAnimationFrame(loop);return}const gap=last?now-last:0,dt=Math.min(.05,gap/1000);last=drawn=now;once--;if(gap)Q?.frame(gap);time+=dt;
    for(const s of seats.values()){if(!s.o.visible)continue;s.t+=dt;s.joy-=dt;let up=0,pre=0;if(!still&&!low&&(s.wait-=dt)<0){s.wait=3+rnd(s.t)*3;if(s.h<0){s.h=0;s.big=.4}}
      if(s.h>=0){s.h+=dt/.62;const p=s.h;if(p<.2)pre=Math.sin(p/.2*Math.PI);else up=Math.sin(cl((p-.2)/.8,0,1)*Math.PI)*s.big;if(p>=1){s.h=-1;s.jv+=4.6*s.big}}
      s.jv+=(-230*s.j-9*s.jv)*dt;s.j=cl(s.j+s.jv*dt,-.6,.6);if(Math.abs(s.j)<.004&&Math.abs(s.jv)<.05)s.j=s.jv=0;
      const y=1+(still?0:Math.sin(s.t*4.6+s.ph)*.018)+up*.07-pre*.13-s.j*.24,u=s.unit;s.yaw=still?s.turn:s.yaw+(s.turn-s.yaw)*(1-Math.exp(-dt*10));s.inner.scale.set(u/Math.sqrt(y),u*y,u/Math.sqrt(y));s.inner.position.y=up*.62*s.H*u;s.inner.rotation.y=s.yaw+(still?0:Math.sin(s.t*1.5+s.ph)*.14);s.inner.rotation.z=still?0:Math.sin(s.t*9)*.09*cl(s.joy-.3,0,1);s.sh.scale.setScalar(u*(1-up*.3));
      if(s.lift!==up){s.lift=up;s.onlift?.(up*.62*s.px)}const mood=s.joy>0?'happy':'idle',shut=!still&&(s.t+s.ph)%3.4<.12;if(s.face!=mood+shut){s.face=mood+shut;s.look(mood,shut)}}
    if(!still){for(let i=0;i<N;i++){fa[i*3]+=Math.sin(time*.8+i)*dt*.35+dt*.12;fa[i*3+1]-=dt*(.75+(i%7)*.09);if(fa[i*3+1]<0)flake(i,11)}fg.attributes.position.needsUpdate=true;fire(dt);const b=(Math.sin(time*2.2)+1)/2;sets[0].material.color.setScalar(.45+b*.75);sets[1].material.color.setScalar(1.2-b*.75);top.rotation.y=Math.sin(time*.9)*.5;glowTop.material.opacity=.6+b*.25}
    R.render(S,cam);cv.classList.add('live');if(!still||busy||once>0||[...seats.values()].some(s=>s.o.visible&&s.joy>0))raf=requestAnimationFrame(loop)}
  return{cv,size,put,seat,info:()=>({...R.info.render,q:Q?.level}),
    // 새 대기실에 붙인다. where()는 {x: 가운데, back: 광장 뒤 끝, top: 트리 꼭대기가 올 높이} (캔버스 px)
    use(where){box0=where;for(const s of seats.values())s.o.visible=false;size()},
    show(s,v){s.o.visible=v;if(!v)s.onlift=null;wake()}};
}
let one=null;
export const square=()=>one??=build();
