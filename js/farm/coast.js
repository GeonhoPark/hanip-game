// 한입타운 북쪽의 바다: 모래사장, 물결, 안개, 부두, 배, 무역선, 등대, 낚시찌. 규칙은 sea.js, 모양은 seashapes.js, 눌렀을 때의 창은 dock.js
// 칸(x,y)과 화면 자리는 x-11, y-11만큼 다르다. 모래는 z -15~-12, 물은 그 너머다
import * as T from '../../vendor/three.module.min.js';
import {seaShapes} from './seashapes.js';
import {zone,NORTH,SAND,WATER} from './sea.js';
const PIER=3,BERTH=[[1.2,-17.4],[4.8,-17.4],[1.2,-20.5]],SHIP=[7.35,-19.5],LEN=[5,6,8],cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t*t*(3-2*t);
const shore=x=>-15.1+.32*Math.sin(x*.45+1)+.2*Math.sin(x*1.1),DEEP=[[0,'#c9f3ea'],[.9,'#8fe3e2'],[3.5,'#4fc4e2'],[10,'#2fa3da'],[34,'#2a8ccb']];
// 숲을 심지 않을 곳(바다, 모래, 바다로 가는 길)과 바닷가 나무의 키
export const noWood=(x,z,far)=>z<(far?-8:-11.75)||z<0&&Math.abs(x-PIER)<1.5;
export const woodTall=(x,z)=>z<0?Math.max(.35,.4+(z+12)*.5):9;

export function createCoast({S,L,mat,coin,calm,plan,palm}){
  const X=seaShapes(),A=new T.Group(),sea=()=>plan.sea,hits=[];S.add(A);
  const put=(k,x,y,z,s=1,name)=>{const m=new T.Mesh(X[k],mat);m.position.set(x,y,z);m.scale.setScalar(s);m.castShadow=m.receiveShadow=true;A.add(m);if(name){m.userData.sea=name;hits.push(m)}return m};
  // 해안을 따라 가로로 긴 띠. 가까운 곳만 촘촘하게 나눈다
  const XS=[];for(let x=-150;x<=150;x+=Math.abs(x)<30?.75:10)XS.push(x);
  const strip=(rows,color)=>{const P=[],C=[],U=[],I=[],n=rows.length,c=new T.Color();for(const[i,x]of XS.entries())for(const[j,r]of rows.entries()){const z=r[0](x);P.push(x,0,z);U.push(x/3,j/(n-1));if(color){c.set(r[1]);C.push(c.r,c.g,c.b)}if(i&&j){const a=(i-1)*n+j-1,b=i*n+j-1;I.push(a,b,a+1,b,b+1,a+1)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));if(color)g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g};
  const flat=(g,m,y,o=0)=>{const q=new T.Mesh(g,m);q.position.y=y;q.receiveShadow=true;q.renderOrder=o;A.add(q);return q};
  flat(strip([[x=>shore(x)-.8,'#d9b877'],[x=>shore(x)+.05,'#dcbc7c'],[x=>shore(x)+.7,'#efd59b'],[x=>-11.95+.16*Math.sin(x*1.7)+.1*Math.sin(x*3.1),'#f3dda8']],1),new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide}),-.02);
  flat(strip(DEEP.map(([d,c])=>[x=>shore(x)-d,c]).concat([[()=>-190,'#2a8ccb']]),1),new T.MeshStandardMaterial({vertexColors:true,roughness:.32,side:T.DoubleSide}),-.008);
  // 물 위에서 천천히 흐르는 빛 무늬와 밀려오는 물거품
  const TAU=6.28318,wave=L.paint(256,256,(u,v)=>{const a=Math.sin(TAU*(2*u+.22*Math.sin(TAU*(v*2))+.1*Math.sin(TAU*3*u)))+Math.sin(TAU*(3*v+.2*Math.sin(TAU*(u*2+.3)))),b=Math.max(0,1-Math.abs(a)*3.2);return[255,255,255,120*b*b]},22,14);
  const wet=new T.MeshBasicMaterial({map:wave,transparent:true,depthWrite:false}),gloss=new T.Mesh(new T.PlaneGeometry(132,84).rotateX(-Math.PI/2),wet);gloss.position.set(0,.004,-57.6);gloss.renderOrder=1;A.add(gloss);
  const froth=L.paint(128,64,(u,v)=>{const e=.52+.13*Math.sin(TAU*u)+.07*Math.sin(TAU*3*u+1),d=v-e;return[255,255,255,d>0?0:d>-.12?235:Math.max(0,110+d*230)]}),foamM=new T.MeshBasicMaterial({map:froth,transparent:true,depthWrite:false,side:T.DoubleSide}),foam=flat(strip([[x=>shore(x)-1.1],[x=>shore(x)+.55]]),foamM,.002,1);
  // 한입타운에서 바다로 가는 모랫길. 땅이 넓어지면 짧아진다
  const road=new T.Mesh(new T.PlaneGeometry(1.7,1).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:'#ecd39a',roughness:.95}));road.receiveShadow=true;A.add(road);
  const trees=new T.InstancedMesh(palm,mat,8),Q=new T.Object3D();trees.castShadow=true;A.add(trees);
  // 야자나무는 꾸밀 수 있는 바닷가의 바깥에 선다
  const palms=()=>{const w=plan.shore[1]-22;[[-13,-13.3,1.5],[-15.4,-12.7,1.2],[-20,-13.4,1.6],[13.1,-12.9,1.4],[15.2,-13.6,1.1],[21,-13.1,1.6],[-28,-13.2,1.6],[29,-13.2,1.5]].forEach(([x,z,s],i)=>{Q.position.set(x+Math.sign(x)*w,-.02,z);Q.rotation.y=i*1.9;Q.scale.setScalar(s);Q.updateMatrix();trees.setMatrixAt(i,Q.matrix)});trees.instanceMatrix.needsUpdate=true;trees.computeBoundingSphere()};
  // ---- 부두와 가게, 등대
  const pier=[];for(let i=0;i<LEN[2];i++)pier.push(put('pier',PIER,0,-14.6-i,1,'pier'));put('hut',.35,0,-13.45,.92,'hut');const tower=put('tower',9.5,-.05,-15,.84,'tower');
  const lamp=new T.Mesh(new T.SphereGeometry(.24,14,10),new T.MeshBasicMaterial({color:'#8d8674'}));lamp.position.set(9.5,4.02,-15);A.add(lamp);
  const beamM=new T.MeshBasicMaterial({color:'#ffe9a0',vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}),beam=new T.Group();for(const s of[-1,1]){const g=new T.ConeGeometry(1,11,20,6,true);g.translate(0,-5.5,0);{const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const v=Math.pow(cl(1+p.getY(i)/11,0,1),1.5);c.push(v,v,v)}g.setAttribute('color',new T.Float32BufferAttribute(c,3))}g.rotateZ(s*Math.PI/2);beam.add(new T.Mesh(g,beamM))}beam.position.copy(lamp.position);beam.traverse(o=>{o.renderOrder=4});A.add(beam);
  // ---- 배. p: 0이면 부두, 1이면 고깃배는 고기 잡는 자리, 무역선은 먼바다(안 보임)
  const fleet=BERTH.map(([x,z],i)=>({m:put('boat'+i,x,0,z,1,'boat'+i),x,z,p:0,yaw:0,go:0})),trader={m:put('ship',...[SHIP[0],0,SHIP[1]],1,'ship'),x:SHIP[0],z:SHIP[1],p:1,yaw:0,go:0},marks=BERTH.map(([x,z])=>{const m=new T.Mesh(coin[0],coin[1]);m.position.set(x,2.9,z);m.visible=false;A.add(m);return m});
  // 떠난 배가 고기를 잡는 자리. 멀리 간 배일수록 멀리 있고, 배마다 왼쪽, 오른쪽, 가운데로 나뉘어 겹치지 않는다. LANE: 다른 배를 비켜 나가는 길
  const SPOT=[-25.4,-28,-30.6],SIDE=[-3.1,2.6,-.2],LANE=[[[-.35,-18.6],[-.3,-22.2]],[[4.8,-19.5],[4.6,-22.6]],[[1.2,-22.2]]],REST=[.9,-.7,.45],spot=(i,w)=>[(SPOT[w]+22)*.42+.9+SIDE[i],SPOT[w]-(i==1?.7:0)];
  const nets=BERTH.map(()=>{const m=put('net',0,0,0);m.castShadow=false;m.visible=false;return m}),TP=new T.Vector3(),TT=new T.Vector3(),spin=a=>Math.atan2(Math.sin(a),Math.cos(a));
  function cruise(b,dt,now,i){if(b.st=='out'&&b.way!=b.want){if(b.p>0)b.go=0;else{b.way=b.want;b.line=new T.CatmullRomCurve3([[b.x,b.z],...LANE[i],spot(i,b.way)].map(([x,z])=>new T.Vector3(x,0,z)))}}
    const s=calm?0:1,back=b.go<b.p,go=b.p!=b.go;if(go)b.p=back?Math.max(b.go,b.p-dt/7):Math.min(b.go,b.p+dt/8);if(b.line&&b.p>0){const u=ease(b.p);b.line.getPointAt(u,TP);b.line.getTangentAt(u,TT);if(back)TT.negate()}else{TP.set(b.x,0,b.z);TT.set(0,0,-1)}
    const want=go&&b.p>.03?Math.atan2(-TT.x,-TT.z):b.p>0?REST[i]+Math.sin(now/7000+i*2)*.3*s:0;b.yaw+=spin(want-b.yaw)*(1-Math.exp(-dt*2.6));
    b.m.position.set(TP.x,Math.sin(now/620+i*1.7)*.045*s-.02,TP.z);b.m.rotation.set(Math.sin(now/760+i)*.025*s,b.yaw,Math.sin(now/900+i*2)*.035*s,'YXZ');
    const n=nets[i],k=cl((b.p-.94)/.06,0,1);n.visible=k>0;if(k>0){n.position.set(TP.x+.7,Math.sin(now/800+i)*.02*s,TP.z+.4);n.rotation.y=Math.sin(now/5200+i)*.12*s;n.scale.setScalar(ease(k)||.01)}
    // 그물 가까이에서 가끔 물고기가 뛰어오른다
    if(k==1&&s&&(b.hop=(b.hop??3+i*2.5)-dt)<0){b.hop=6+(i*3.7+now/900)%5;leap(['mackerel','anchovy','salmon'][i],TP.x+1,TP.z+1.1)}}
  const sail=(b,dt,now,i)=>{const back=b.go<b.p;if(b.p!=b.go)b.p=back?Math.max(b.go,b.p-dt/5.5):Math.min(b.go,b.p+dt/7);const want=back&&b.p>.16?Math.PI:0;b.yaw+=(want-b.yaw)*(1-Math.exp(-dt*2.6));const d=Math.pow(b.p,1.8)*52,s=calm?0:1;b.m.position.set(b.x+(b.x-PIER)*b.p*2.2,Math.sin(now/620+i*1.7)*.045*s-.02,b.z-d);b.m.rotation.set(Math.sin(now/760+i)*.025*s,b.yaw,Math.sin(now/900+i*2)*.035*s,'YXZ')};
  // ---- 안개. 항구를 열면 걷힌다
  const soft=L.paint(64,64,(u,v)=>{const d=cl(1-Math.hypot(u-.5,v-.5)*2,0,1);return[255,255,255,255*ease(d)]}),mistM=new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false,opacity:.9}),N=90,mist=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),mistM,N);mist.renderOrder=5;mist.frustumCulled=false;A.add(mist);
  const rnd=i=>{const x=Math.sin(i*91.7+3.1)*43758.5453;return x-Math.floor(x)};let fog=sea().on?0:1,gone=0;
  function drift(now){for(let i=0;i<N;i++){const f=i/N,x=(rnd(i)-.5)*(i<50?30:92)+(calm?0:Math.sin(now/5200+i)*1.3)+(1-fog)*(rnd(i+5)-.5)*30,z=i<50?-15.4-rnd(i+20)*13:-22-rnd(i+20)*34,s=(i<50?8:18)*(.8+rnd(i+40)*.6);Q.position.set(x,.5+rnd(i+60)*2.2+(1-fog)*2,z);Q.rotation.set(0,i,0);Q.scale.set(s,1,s*.7);Q.updateMatrix();mist.setMatrixAt(i,Q.matrix)}mist.instanceMatrix.needsUpdate=true}
  // ---- 낚시찌와 물 밖으로 뛰어오르는 물고기
  const bob=new T.Mesh(X.bob,mat),ringM=new T.MeshBasicMaterial({color:'#ffffff',transparent:true,depthWrite:false}),rings=[0,1].map(()=>{const m=new T.Mesh(new T.RingGeometry(.9,1,30).rotateX(-Math.PI/2),ringM.clone());m.renderOrder=2;A.add(m);return m});bob.scale.setScalar(2);A.add(bob);let line='off';const jumps=[];
  const tip=()=>-14.1-LEN[(sea().on?sea().dock:1)-1]-1.5;
  function leap(k,x,z,wait=0){const m=new T.Mesh(X[k],mat);m.castShadow=true;m.visible=false;A.add(m);jumps.push({m,x,z,t:-wait})}
  // ---- 꾸미기에서 놓을 수 있는 칸
  const grid=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:'#fffef8',transparent:true,opacity:.6}));grid.position.y=.03;grid.renderOrder=2;grid.visible=false;grid.frustumCulled=false;A.add(grid);
  function squares(){const cells=[],[lo,hi]=plan.shore;for(let y=WATER[0];y<=SAND[1];y++)for(let x=lo;x<hi;x++)if(zone(x,y,lo,hi)){const a=x-NORTH,b=y-NORTH;for(const e of[[a,b,a+1,b],[a,b,a,b+1],[a+1,b,a+1,b+1],[a,b+1,a+1,b+1]])cells.push(e[0],0,e[1],e[2],0,e[3])}grid.geometry.dispose();grid.geometry=new T.BufferGeometry();grid.geometry.setAttribute('position',new T.Float32BufferAttribute(cells,3))}
  // 규칙 쪽의 지금 모습을 화면에 옮긴다. now가 true면 움직임 없이 바로
  function sync(quick){const s=sea(),n=LEN[s.dock-1];pier.forEach((m,i)=>{m.visible=i<n});fleet.forEach((b,i)=>{const at=s.on&&i<s.dock;b.m.visible=at;const q=at?s.boat(i):null;b.st=q?.st||'';b.want=q?.way??b.want;b.go=b.st=='out'?1:0;if(quick||!at){b.p=b.go;b.way=null;if(b.go){b.p=0;cruise(b,0,0,i);b.p=1;b.yaw=REST[i]}}});trader.go=!s.on||s.order.done?1:0;if(quick)trader.p=trader.go}
  function lay(){palms();squares();const a=plan.ly-11,b=-12.3;road.scale.z=a-b;road.position.set(PIER,-.024,(a+b)/2)}
  function step(dt,now,night){const s=sea(),day=1-night*.62;fog=cl(fog+(s.on?-dt/2.6:0),0,1);mist.visible=fog>0;if(fog>0){mistM.opacity=.9*ease(fog);mistM.color.setScalar(1-night*.55);drift(now)}
    if(!calm){wave.offset.set(now/90000%1,Math.sin(now/7000)*.02+now/60000%1);foam.position.z=Math.sin(now/1500)*.28;foamM.opacity=.8+.2*Math.sin(now/1500+1)}wet.color.setScalar(day);foamM.color.setScalar(day);wet.opacity=1-night*.45;
    fleet.forEach((b,i)=>{if(s.on&&i<s.dock){cruise(b,dt,now,i);b.m.visible=true}else nets[i].visible=false;const c=marks[i];c.visible=b.st=='back'&&b.p<.05&&b.m.visible;if(c.visible){c.position.y=2.75+(calm?0:Math.sin(now/300+i)*.12);c.rotation.y=calm?.6:.6+Math.sin(now/500)*.6}});sail(trader,dt,now,5);trader.m.visible=trader.p<.99;
    const on=s.on&&fog<.6?night:0;lamp.material.color.set(on>.1?'#fff3c0':'#a39b86');beamM.opacity=on*.3;beam.visible=on>.05;if(!calm)beam.rotation.y=now/2600;
    bob.visible=line!='off';for(const[i,r]of rings.entries()){r.visible=line!='off';if(!r.visible)continue;const q=((now/(line=='bite'?520:1900))+i*.5)%1;r.position.set(PIER,.015,tip());r.scale.setScalar(.25+q*(line=='bite'?1.5:.9));r.material.opacity=(1-q)*.8*day}if(bob.visible){const h=line=='bite';bob.position.set(PIER+(h&&!calm?Math.sin(now/38)*.07:0),(h?-.16:.02)+(calm?0:Math.sin(now/(h?55:430))*(h?.12:.04)),tip());bob.rotation.z=h?Math.sin(now/60)*.35:Math.sin(now/600)*.1}
    for(let i=jumps.length-1;i>=0;i--){const j=jumps[i];j.t+=dt/1.25;j.m.visible=j.t>0;if(j.t>=1){A.remove(j.m);jumps.splice(i,1);continue}if(j.t<=0)continue;const t=j.t;j.m.position.set(j.x+(t-.5)*1.1,Math.sin(t*Math.PI)*2.5-.35,j.z);j.m.rotation.set(0,.5,(t-.5)*-1.6);j.m.scale.setScalar(1.25)}}
  sync(true);lay();
  return{sync,lay,step,leap,hits,grid,shapes:X,tip,berth:i=>fleet[i]&&[fleet[i].m.position.x,fleet[i].m.position.z],set line(v){line=v},get line(){return line},get fog(){return fog},fleet,trader,
    // 배들이 콩콩 튀어 인사한다
    greet(){fleet.forEach((b,i)=>{if(b.m.visible)leap(['salmon','mackerel','crab'][i],b.m.position.x-1.1,b.m.position.z,i*.2)});leap('puffer',PIER,tip(),.3)}}}
