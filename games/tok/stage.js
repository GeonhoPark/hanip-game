// 한입 톡톡의 야시장. 줄무늬 차양 가게와 등불, 국자를 든 셰프 두부, 떨어진 친구를 받는 도시락 통. 게임 규칙에는 닿지 않는다
import {T,cl,ease} from '../../js/kit.js';
import {character} from '../../js/chars.js';
import {outfit,dressed} from '../../js/suit.js';
import {createLiving} from '../../js/living.js';
import {createCrowd} from '../../js/crowd.js';
import {st,rgb,blend} from '../../js/parts.js';
export const TOPY=10.6,LINE=TOPY-8.23,GUN=1.25,BOX=3.25;
export function createStage(G,K){
 const V=createLiving(G,K);G.live=dt=>V.live(dt);
 const{S,mat,glow,rbox,box,cyl,sph,calm}=G,grp=(x=0,y=0,z=0,p=S)=>G.group(x,y,z,p),add=(g,m,x=0,y=0,z=0,p=S,cast=true)=>{const o=G.add(g,m,x,y,z,p,cast);if(!cast)o.receiveShadow=false;return o};
 const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
 // ---- 해 질 녘 하늘, 별, 멀리 늘어선 가게
 add(new T.PlaneGeometry(110,64),glow('#fff',{map:paint(1024,1024,g=>{g.scale(2,2);const q=g.createLinearGradient(0,0,0,512);[[0,'#4b3f8f'],[.3,'#8a5bb0'],[.52,'#e87f8f'],[.68,'#ffb27a'],[1,'#ffd79a']].forEach(([a,c])=>q.addColorStop(a,c));g.fillStyle=q;g.fillRect(0,0,512,512);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;g.fillStyle='#fff';for(let i=0;i<70;i++){const y=r()*190;g.globalAlpha=(1-y/200)*(.35+r()*.6);g.beginPath();g.arc(r()*512,y,.4+r()*.7,0,7);g.fill()}for(const[x,y,w]of[[70,250,60],[190,222,44],[330,262,70],[450,232,50]]){const c=g.createRadialGradient(x,y,2,x,y,w);c.addColorStop(0,'#ffd3c4');c.addColorStop(1,'#ffd3c400');g.globalAlpha=.4;g.fillStyle=c;g.setTransform(2,0,0,.36,0,y*2-y*.36);g.fillRect(x-w,y-w,w*2,w*2);g.setTransform(2,0,0,2,0,0)}})}),0,10,-26,S,false);
 const far=paint(1024,256,g=>{let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;for(const[c,h,n]of[['#a9608f',150,9],['#7c4580',105,11]]){let x=-20;for(let i=0;i<n;i++){const w=80+r()*60,H=h*(.7+r()*.5),y=256-H;g.fillStyle=c;g.fillRect(x+6,y,w-12,H);g.beginPath();g.moveTo(x-6,y+4);g.lineTo(x+w*.18,y-24);g.lineTo(x+w*.82,y-24);g.lineTo(x+w+6,y+4);g.fill();g.fillStyle='#ffd98a';for(let k=0;k<2;k++)if(r()<.8)g.fillRect(x+w*(.2+k*.36),y+18,w*.2,20);x+=w*.92}}});
 for(const x of[-47.6,0,47.6])add(new T.PlaneGeometry(47.6,12),glow('#fff',{map:far,transparent:true,depthWrite:false}),x,4.9,-20,S,false);add(new T.CircleGeometry(50,40).rotateX(-Math.PI/2),mat('#b9705c',{roughness:1}),0,-.75,-3,S,false).receiveShadow=true;
 // 둥근 달과 반짝이는 별, 가게마다 깜빡이는 전구
 {const m=grp(5.6,20.6,-24);add(new T.CircleGeometry(1.5,48),glow('#fff6d2',{map:paint(256,256,g=>{g.fillStyle='#fff8dc';g.fillRect(0,0,256,256);g.fillStyle='#f2dfae';for(const[x,y,r]of[[90,96,30],[158,140,22],[112,176,16],[176,84,14],[70,150,11]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}})}),0,0,0,m,false);const h=add(new T.CircleGeometry(4.4,40),glow('#ffe9b0',{map:halo(),transparent:true,opacity:.5,depthWrite:false}),0,0,-.1,m,false);V.add(t=>h.material.opacity=.45+Math.sin(t*.8)*.08);
  for(let i=0;i<14;i++){const s=add(new T.CircleGeometry(.34,20),glow(i%3?'#ffe9b0':'#ffffff',{map:halo(),transparent:true,depthWrite:false}),(i*.618%1-.5)*22,14.2+(i*.7549%1)*9,-23.5,S,false);V.add(t=>s.scale.setScalar(.55+.45*Math.abs(Math.sin(t*(.7+i%4*.2)+i*1.9))))}
  for(let i=0;i<16;i++){const s=add(new T.CircleGeometry(.5,20),glow(['#ffd36a','#ff9a5c','#fff0b8'][i%3],{map:halo(),transparent:true,depthWrite:false}),(i-7.5)*1.7,5.6+Math.sin(i*2.3)*1.9,-19.5,S,false);V.add(t=>s.material.opacity=.55+.4*Math.sin(t*(1.1+i%3*.5)+i*2))}
  V.motes(S,0,12,-3,[14,14,4],26,'#ffe28a',.16,.8)}
 // ---- 등불 줄
 const bulbs=[],cord=mat('#5a2f3a'),lampC=['#ff6a4d','#ffd24a','#ff9d3c'];for(const[x0,y0,x1,y1,z,n]of[[-7.5,15.6,7.5,16.4,-4,9],[-8,18.6,7,17.4,-7,8]]){const at=u=>[x0+(x1-x0)*u,y0+(y1-y0)*u-Math.sin(u*Math.PI)*1.3,z],q=new T.CatmullRomCurve3([...Array(13)].map((_,i)=>new T.Vector3(...at(i/12))));add(new T.TubeGeometry(q,30,.03,5),cord,0,0,0,S,false);
  for(let i=0;i<n;i++){const g=grp(...at((i+.5)/n)),c=lampC[i%3];add(lathe20(),glow(c,{map:ribs()}),0,-.55,0,g,false);add(cyl(.012,.012,.3,6),'#ffcf5a',0,-1.16,0,g,false);for(const s of[-1,1])add(cyl(.2,.2,.1,16),'#5a2f3a',0,-.55+s*.46,0,g,false);const h=add(new T.CircleGeometry(1.15,28),glow('#fff',{map:halo(),transparent:true,depthWrite:false,opacity:.5}),0,-.55,-.1,g,false);h.material.color.set(c);bulbs.push({g,h,p:i*1.3+z})}}
 function ribs(){return ribs.t??=paint(256,128,g=>{const q=g.createLinearGradient(0,0,0,128);[[0,'#c9a08c'],[.3,'#ffffff'],[.6,'#ffffff'],[1,'#c99a80']].forEach(([a,c])=>q.addColorStop(a,c));g.fillStyle=q;g.fillRect(0,0,256,128);g.fillStyle='#7a2a1c30';for(let i=1;i<9;i++)g.fillRect(0,i*14.2,256,2)})}
 function lathe20(){const p=[];for(let i=0;i<=36;i++){const a=i/36*Math.PI;p.push([Math.sin(a)*.42*(1+(i%4==0?-.035:0))+.001,-Math.cos(a)*.47])}return K.lathe(p,26)}
 function halo(){return halo.t??=paint(64,64,g=>{const q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'#ffffffcc');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64)})}
 // ---- 가게: 뒤판, 기둥, 줄무늬 차양, 계산대
 const wood=K.M.wood('#b0663c',.5),dark=K.M.wood('#80452c',.6),gold=K.steel(.24,{color:'#ffcf5a'});
 const back=add(box(8.3,TOPY+1,.3),K.food('#fff',{roughness:.8,map:V.pic('stall',640,768,(u,v)=>{const i=Math.floor(u*8),f=u*8%1,g=K.n3(u*.9+i*.37,v,4),b=K.n1(u*4+i*.3,v*.5,3),e=Math.min(f,1-f);let c=blend(rgb(i%2?'#96594f':'#884f48'),rgb('#6e3d38'),st(.35,.75,g)*.6+st(.6,.76,b)*.25);return blend(c,rgb('#4a2523'),(1-st(.012,.03,e))*.85)}),bumpMap:V.bump('stallB',320,384,(u,v)=>st(.012,.05,Math.min(u*8%1,1-u*8%1))*.6+K.n3(u,v,3)*.35),bumpScale:1.2}),0,(TOPY+.6)/2-.2,-.75);back.castShadow=back.receiveShadow=false;
 // 빈 나무판에 분필로 그린 은은한 메뉴판
 menu();
 // 차양 위에 올라앉은 구경꾼과 가게 옆에 선 손님들
 G.crowd=createCrowd(G,[['egg',-3.1,TOPY+1.5,-.75,.25,.62],['tteok',-1.1,TOPY+1.5,-.8,.1,.56],['mandu',1.2,TOPY+1.5,-.8,-.1,.58],['pancake',3.1,TOPY+1.5,-.75,-.25,.56],['kimbap',-6.2,-.7,.6,.5,1.25],['shrimp',6.2,-.7,.6,-.5,1.25],['tofu',-8.6,-.7,-.4,.6,1.2],['chef',8.6,-.7,-.4,-.6,1.2]],{shadow:false});
 for(const s of[-1,1]){add(rbox(.34,TOPY+1.4,.6,.12),wood,s*4.24,TOPY/2+.1,-.1);add(rbox(.42,.24,.7,.08),gold,s*4.24,2.15,-.1)}
 function menu(){const t=paint(768,768,g=>{g.strokeStyle=g.fillStyle='#ffe9c4';g.lineWidth=7;g.lineCap=g.lineJoin='round';const P=(...q)=>{g.beginPath();q.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.stroke()},O=(x,y,a,b=a,s=0,e=7)=>{g.beginPath();g.ellipse(x,y,a,b,0,s,e);g.stroke()},steam=(x,y)=>{for(const d of[-26,0,26]){g.beginPath();g.moveTo(x+d,y);g.bezierCurveTo(x+d-16,y-18,x+d+16,y-30,x+d,y-50);g.stroke()}},price=(x,y)=>{for(let i=0;i<9;i++){g.beginPath();g.arc(x+i*16-64,y,2.6,0,7);g.fill()}};
  g.beginPath();g.roundRect(26,26,716,716,34);g.stroke();g.lineWidth=3;g.beginPath();g.roundRect(44,44,680,680,24);g.stroke();g.lineWidth=7;P([384,60],[384,708]);P([60,384],[708,384]);
  O(205,200,92,24);g.beginPath();g.moveTo(113,204);g.bezierCurveTo(124,300,286,300,297,204);g.stroke();steam(205,154);price(205,340);
  for(const[x,y]of[[500,230],[590,230],[545,160]]){O(x,y,46);O(x,y,30);O(x-9,y-6,8);O(x+9,y-4,8);O(x,y+10,8)}price(545,340);
  P([110,640],[300,470]);for(let i=0;i<4;i++)O(150+i*38,604-i*34,25);price(205,690);
  for(let i=0;i<3;i++){g.beginPath();g.roundRect(460,610-i*36,170,32,16);g.stroke()}g.beginPath();g.roundRect(520,508,50,28,6);g.stroke();price(545,690)});add(new T.PlaneGeometry(5.6,5.6),glow('#fff',{map:t,transparent:true,opacity:.17,depthWrite:false}),0,LINE+3.4,-.585,S,false)}
 const strip=8.96/12;for(let i=0;i<12;i++){const c=K.food(i%2?'#fff6e6':'#ea4a37',{roughness:.85,bumpMap:V.cloth(),bumpScale:.6}),x=(i-5.5)*strip,a=add(box(strip,.08,1.5),c,x,TOPY+1.0,.1);a.rotation.x=.5;const f=add(cyl(strip/2,strip/2,.07,20),c,x,TOPY+.62,.8);f.rotation.x=Math.PI/2}add(rbox(9.2,.22,.3,.09),wood,0,TOPY+1.42,-.6);
 add(rbox(9.1,.5,2.4,.12),wood,0,-.1,.2);add(rbox(9.3,.16,2.6,.07),dark,0,.2,.2);
 // ---- 넘으면 끝나는 선
 const N=16,line=[...Array(N)].map((_,i)=>{const m=add(rbox(.28,.07,.03,.014),glow('#ffe9b8',{transparent:true}),(i-(N-1)/2)*.5,LINE,-.45,S,false);return m});
 // ---- 도시락 통 두 개
 const boxes=[-1,1].map(s=>{const g=grp(s*BOX,.28,.35),lac=K.wet('#d63a24',.22,1);add(rbox(1.55,.1,1.05,.045),lac,0,.05,0,g);for(const q of[-1,1]){add(rbox(1.55,.62,.1,.045),lac,0,.34,q*.48,g);add(rbox(.1,.62,1.05,.045),lac,q*.73,.34,0,g);add(rbox(1.59,.07,.12,.03),gold,0,.66,q*.48,g);add(rbox(.12,.07,1.08,.03),gold,q*.73,.66,0,g)}add(box(1.36,.3,.86),mat('#fffaf0',{roughness:.8}),0,.24,0,g);return{g,j:0}});
 // ---- 셰프 두부. 국자로 떠서 던진다
 const root=grp(-1.72,.28,.1),body=grp(0,0,0,root);root.scale.setScalar(.72);const suit=dressed('tofu'),own=outfit(suit,false);const[tofu,look]=character(suit,!!G.look),bb=new T.Box3().setFromObject(tofu);tofu.position.y-=bb.min.y;tofu.rotation.y=.28;body.add(tofu);tofu.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
 const hat=grp(.02,bb.max.y-bb.min.y-.16,0,body),w=mat('#fff',{roughness:.7});hat.rotation.z=.06;hat.visible=!own;add(cyl(.55,.5,.4,28),w,0,.12,0,hat);for(const[x,z,r,y]of[[0,0,.5,.55],[.38,.1,.35,.45],[-.38,.1,.35,.47],[0,-.36,.35,.45],[.05,.36,.33,.44]])add(sph(r,20),w,x,y,z,hat);
 const arm=grp(.82,.72,.35,body);add(new T.CapsuleGeometry(.13,.42,6,14),mat(own?.dye('#fffdf6')||'#fffdf6',{roughness:.45}),.2,0,0,arm).rotation.z=Math.PI/2;const steel=K.steel(.2);const ladle=grp(.45,0,.05,arm);add(cyl(.05,.05,1.1,12),steel,.45,0,0,ladle).rotation.z=Math.PI/2;const bowl=add(new T.SphereGeometry(.62,24,12,0,6.29,Math.PI*.58,Math.PI*.42),K.steel(.2,{side:2}),1.17,.62,0,ladle);bowl.castShadow=true;
 let t=0,swing=0,hop=0,joy=0,mood='',shut=null,red=0;
 return{boxes,catch(i){boxes[i].j=1},throw(){swing=1},cheer(k=1){hop=1;joy=1+k*.2},
  // q: {danger 0~1, fever, party}
  step(dt,q){t+=dt;swing=Math.max(0,swing-dt*3.6);hop=Math.max(0,hop-dt*2.1);joy-=dt;const m=q.danger>.5&&joy<0&&!q.party?'sad':joy>0||q.party||q.fever?'happy':'idle',s=!calm&&t%3.6<.11;if(m!=mood||s!=shut)look(mood=m,shut=s);if((q.party||q.fever)&&hop<=0&&!calm)hop=1;
   const u=1-hop,up=hop&&!calm?Math.sin(u*Math.PI)*.42:0,k=1+(calm?0:Math.sin(t*2.6)*.018)-(hop&&!calm?Math.max(0,.2-u)*.6:0);body.position.y=up;body.scale.set(1/Math.sqrt(k),k,1/Math.sqrt(k));if(!calm)body.rotation.z=Math.sin(t*(q.fever?8:1.8))*.03+(m=='sad'?Math.sin(t*34)*.02:0);
   const a=swing>0?Math.sin(ease(1-swing)*Math.PI):0;arm.rotation.z=a*1.15;arm.position.y=.72;
   for(const b of boxes){b.j=Math.max(0,b.j-dt*4);const e=calm?0:Math.sin(b.j*6.28)*b.j*.16;b.g.scale.set(1+e,1-e,1+e)}
   red+=(q.danger-red)*Math.min(1,dt*5);line.forEach((l,i)=>{l.material.color.set('#ffe9b8').lerp(RED,red);l.material.opacity=.4+red*(calm?.5:.35+.25*Math.sin(t*9+i*.5))});
   if(!calm)for(const b of bulbs){b.g.rotation.z=Math.sin(t*1.3+b.p)*.09;b.h.material.opacity=.42+.12*Math.sin(t*2.1+b.p)+(q.fever?.2:0)}}}}
const RED=new T.Color('#ff3b2a');
