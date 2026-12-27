// 한입 톡톡의 야시장. 줄무늬 차양 가게와 등불, 국자를 든 셰프 두부, 떨어진 친구를 받는 도시락 통. 게임 규칙에는 닿지 않는다
import {T,cl,ease} from '../../js/kit.js';
import {character} from '../../js/chars.js';
export const TOPY=10.6,LINE=TOPY-8.23,GUN=1.25,BOX=3.25;
export function createStage(G){
 const{S,mat,glow,rbox,box,cyl,sph,calm}=G,grp=(x=0,y=0,z=0,p=S)=>G.group(x,y,z,p),add=(g,m,x=0,y=0,z=0,p=S,cast=true)=>{const o=G.add(g,m,x,y,z,p,cast);if(!cast)o.receiveShadow=false;return o};
 const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
 // ---- 해 질 녘 하늘, 별, 멀리 늘어선 가게
 add(new T.PlaneGeometry(110,64),glow('#fff',{map:paint(512,512,g=>{const q=g.createLinearGradient(0,0,0,512);[[0,'#4b3f8f'],[.3,'#8a5bb0'],[.52,'#e87f8f'],[.68,'#ffb27a'],[1,'#ffd79a']].forEach(([a,c])=>q.addColorStop(a,c));g.fillStyle=q;g.fillRect(0,0,512,512);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;g.fillStyle='#fff';for(let i=0;i<70;i++){const y=r()*190;g.globalAlpha=(1-y/200)*(.35+r()*.6);g.beginPath();g.arc(r()*512,y,.5+r()*.8,0,7);g.fill()}})}),0,10,-26,S,false);
 const far=paint(1024,256,g=>{let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;for(const[c,h,n]of[['#a9608f',150,9],['#7c4580',105,11]]){let x=-20;for(let i=0;i<n;i++){const w=80+r()*60,H=h*(.7+r()*.5),y=256-H;g.fillStyle=c;g.fillRect(x+6,y,w-12,H);g.beginPath();g.moveTo(x-6,y+4);g.lineTo(x+w*.18,y-24);g.lineTo(x+w*.82,y-24);g.lineTo(x+w+6,y+4);g.fill();g.fillStyle='#ffd98a';for(let k=0;k<2;k++)if(r()<.8)g.fillRect(x+w*(.2+k*.36),y+18,w*.2,20);x+=w*.92}}});
 for(const x of[-47.6,0,47.6])add(new T.PlaneGeometry(47.6,12),glow('#fff',{map:far,transparent:true,depthWrite:false}),x,4.9,-20,S,false);add(new T.CircleGeometry(50,40).rotateX(-Math.PI/2),mat('#b9705c',{roughness:1}),0,-.75,-3,S,false).receiveShadow=true;
 // ---- 등불 줄
 const bulbs=[],cord=mat('#5a2f3a'),lampC=['#ff6a4d','#ffd24a','#ff9d3c'];for(const[x0,y0,x1,y1,z,n]of[[-7.5,15.6,7.5,16.4,-4,9],[-8,18.6,7,17.4,-7,8]]){const at=u=>[x0+(x1-x0)*u,y0+(y1-y0)*u-Math.sin(u*Math.PI)*1.3,z],q=new T.CatmullRomCurve3([...Array(13)].map((_,i)=>new T.Vector3(...at(i/12))));add(new T.TubeGeometry(q,30,.03,5),cord,0,0,0,S,false);
  for(let i=0;i<n;i++){const g=grp(...at((i+.5)/n)),c=lampC[i%3];add(sph(.42,20),glow(c),0,-.55,0,g,false).scale.y=1.12;for(const s of[-1,1])add(cyl(.2,.2,.1,16),'#5a2f3a',0,-.55+s*.46,0,g,false);const h=add(new T.CircleGeometry(1.15,28),glow('#fff',{map:halo(),transparent:true,depthWrite:false,opacity:.5}),0,-.55,-.1,g,false);h.material.color.set(c);bulbs.push({g,h,p:i*1.3+z})}}
 function halo(){return halo.t??=paint(64,64,g=>{const q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'#ffffffcc');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64)})}
 // ---- 가게: 뒤판, 기둥, 줄무늬 차양, 계산대
 const wood=mat('#9a5230',{roughness:.6}),dark=mat('#6d3622',{roughness:.7}),gold=mat('#ffcf5a',{roughness:.3,metalness:.2});
 const back=add(box(8.3,TOPY+1,.3),mat('#fff',{roughness:.85,map:paint(512,512,g=>{g.fillStyle='#8a5048';g.fillRect(0,0,512,512);for(let i=0;i<8;i++){g.fillStyle=i%2?'#8c534b':'#7f4a44';g.fillRect(i*64,0,64,512);g.fillStyle='#653531';g.fillRect(i*64,0,3,512)}})}),0,(TOPY+.6)/2-.2,-.75);back.castShadow=back.receiveShadow=false;
 for(const s of[-1,1]){add(rbox(.34,TOPY+1.4,.6,.12),wood,s*4.24,TOPY/2+.1,-.1);add(rbox(.42,.24,.7,.08),gold,s*4.24,2.15,-.1)}
 const strip=8.96/12;for(let i=0;i<12;i++){const c=mat(i%2?'#fff6e6':'#ea4a37',{roughness:.7}),x=(i-5.5)*strip,a=add(box(strip,.08,1.5),c,x,TOPY+1.0,.1);a.rotation.x=.5;const f=add(cyl(strip/2,strip/2,.07,20),c,x,TOPY+.62,.8);f.rotation.x=Math.PI/2}add(rbox(9.2,.22,.3,.09),wood,0,TOPY+1.42,-.6);
 add(rbox(9.1,.5,2.4,.12),wood,0,-.1,.2);add(rbox(9.3,.16,2.6,.07),dark,0,.2,.2);
 // ---- 넘으면 끝나는 선
 const N=16,line=[...Array(N)].map((_,i)=>{const m=add(rbox(.28,.07,.03,.014),glow('#ffe9b8',{transparent:true}),(i-(N-1)/2)*.5,LINE,-.45,S,false);return m});
 // ---- 도시락 통 두 개
 const boxes=[-1,1].map(s=>{const g=grp(s*BOX,.28,.35),lac=mat('#d9402a',{roughness:.3});add(rbox(1.55,.1,1.05,.045),lac,0,.05,0,g);for(const q of[-1,1]){add(rbox(1.55,.62,.1,.045),lac,0,.34,q*.48,g);add(rbox(.1,.62,1.05,.045),lac,q*.73,.34,0,g);add(rbox(1.59,.07,.12,.03),gold,0,.66,q*.48,g);add(rbox(.12,.07,1.08,.03),gold,q*.73,.66,0,g)}add(box(1.36,.3,.86),mat('#fffaf0',{roughness:.8}),0,.24,0,g);return{g,j:0}});
 // ---- 셰프 두부. 국자로 떠서 던진다
 const root=grp(-1.72,.28,.1),body=grp(0,0,0,root);root.scale.setScalar(.72);const[tofu,look]=character('tofu',!!G.look),bb=new T.Box3().setFromObject(tofu);tofu.position.y-=bb.min.y;tofu.rotation.y=.28;body.add(tofu);tofu.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
 const hat=grp(.02,bb.max.y-bb.min.y-.16,0,body),w=mat('#fff',{roughness:.7});hat.rotation.z=.06;add(cyl(.55,.5,.4,28),w,0,.12,0,hat);for(const[x,z,r,y]of[[0,0,.5,.55],[.38,.1,.35,.45],[-.38,.1,.35,.47],[0,-.36,.35,.45],[.05,.36,.33,.44]])add(sph(r,20),w,x,y,z,hat);
 const arm=grp(.82,.72,.35,body);add(new T.CapsuleGeometry(.13,.42,6,14),mat('#fffdf6',{roughness:.45}),.2,0,0,arm).rotation.z=Math.PI/2;const steel=mat('#dfe6ee',{roughness:.25,metalness:.35});const ladle=grp(.45,0,.05,arm);add(cyl(.05,.05,1.1,12),steel,.45,0,0,ladle).rotation.z=Math.PI/2;const bowl=add(new T.SphereGeometry(.62,24,12,0,6.29,Math.PI*.58,Math.PI*.42),mat('#dfe6ee',{roughness:.25,metalness:.35,side:2}),1.17,.62,0,ladle);bowl.castShadow=true;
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
