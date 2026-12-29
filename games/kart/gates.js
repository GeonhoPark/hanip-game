// 출발이자 결승인 문. 맵마다 그 나라에서 나는 것으로 짓는다. 길 위로 지나가는 것은 모두 높이 11.6보다 위에 둔다(tests/kartview.js)
import * as T from '../../vendor/three.module.min.js';
import {put,sp,cy,tor,cap,turn,brick,lump,fuse} from './clay.js';
const TAU=6.28319,cone=(r,h,n=20)=>new T.ConeGeometry(r,h,n);
// 문마다: posts는 기둥(양쪽 s=-1,1), top은 길 위, glow는 스스로 빛나는 것, sign은 글씨판, tiles는 바둑판 띠의 두 색
const leafy=(x,y,z,s,a)=>put(put(sp(.5,10,8),.5,0,0,{s:[1.4,.2,.8]}),x,y,z,{y:a,z:.4,s,order:'YXZ'});
const bloom=(L,x,y,z,s,c,face=1)=>{for(let i=0;i<6;i++){const a=i/6*TAU;L.push([put(sp(.5,12,9),x+Math.cos(a)*.62*s,y+Math.sin(a)*.62*s,z,{s:[s,s,.42*s]}),c])}L.push([put(sp(.42,12,9),x,y,z+.2*face*s,{s:[s,s,.8*s]}),'#ffcf3f'])};
const star5=(R,r,d)=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i/10*TAU+TAU/4,q=i%2?r:R;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.14,bevelSize:.14,bevelSegments:3});g.translate(0,0,-d/2);return g};
const wood=(x,y,z)=>{const k=Math.sin(x*1.3+Math.sin(y*3+x*.4)*1.2)*Math.sin(y*7+x*.3);return k>.35?'#a9682f':k<-.4?'#c98a48':'#b97a3b'};
const GATE={
 // 소풍: 통나무 기둥을 덩굴이 감고 꽃이 핀 문
 picnic(W){const P=[],L=[],r=(i,k)=>{const x=Math.sin(i*91.7+k*13.3)*4375.5;return x-Math.floor(x)};for(const s of[-1,1]){P.push([put(turn([[0,0],[1.25,0],[.95,1.2],[.82,8],[.86,17],[0,17.1]],22),s*W,-.2,0),(x,y,z)=>Math.sin(Math.atan2(z,x-s*W)*9+Math.sin(y*1.7)*.8)>.55?'#7a4a24':'#9a6233'],[put(cy(.7,.7,.12,22),s*W,16.95,0),'#e6bd84']);
   for(let i=0;i<46;i++){const u=i/46,a=u*TAU*3.2,q=1.02;P.push([leafy(s*W+Math.cos(a)*q,1+u*15.2,Math.sin(a)*q,.9+r(i,s)*.5,-a+r(i,2)),['#4f9a35','#6bb544','#3f8530'][i%3]]);if(i%6==3)bloom(P,s*W+Math.cos(a)*1.3,1+u*15.2,Math.sin(a)*1.3+.25,.62,['#ff8fb4','#fff6ec','#ffb13d'][i%4%3])}}
  for(let i=0;i<=30;i++){const x=(i/30*2-1)*W,y=17+Math.sin(i/30*Math.PI)*1.9;L.push([put(lump(.95+r(i,1)*.35,2,.2,3,i),x,y,(r(i,3)-.5)*.6),i%3?'#5aa63d':'#74bd4c']);if(i%3==1)for(const f of[-1,1])bloom(L,x,y+.1,f*1.05,.86,['#ff8fb4','#fffaf2','#ffc23d','#b79bff'][(i/3|0)%4],f)}
  return{P,L,sign:{w:1.5,color:wood,tint:['#fff3d6','#5a3214'],hang:'#8a5a2c'},tiles:['#e8503f','#fff6e6']}},
 // 빙수: 얼음 결정 기둥과 고드름, 아이스크림
 ice(W){const P=[],L=[],G=[];for(const s of[-1,1]){for(const[x,z,r,h,t]of[[0,0,1.15,16.4,0],[.95,.5,.7,10,.09],[-.9,.4,.62,7.4,-.1],[.2,-1,.66,8.6,.02],[-.5,1,.45,4.6,-.05]]){P.push([put(cy(r*.82,r,h,6),s*W+x,h/2-.3,z,{z:-t,y:x}),(a,b)=>b/16>.7?'#f2fcff':b%3>1.6?'#bfe8fb':'#a5dcf7'],[put(cy(.02,r*.82,r*1.3,6),s*W+x+Math.sin(t)*h/2,h+r*.6-.32,z,{z:-t,y:x}),'#ffffff'])}
   P.push([put(cone(1.5,3.2,26),s*W,17.4,0,{x:Math.PI}),(x,y)=>(Math.floor(x*2.2+y*2)+Math.floor(x*2.2-y*2))%2?'#d9964a':'#eeb469'],[put(lump(1.7,3,.07,3),s*W,19.6,0),s<0?'#ff9fc0':'#a6e6d2'],[put(lump(1.25,3,.07,3,3),s*W,21.5,0),'#fffaf0'],[put(sp(.42,14,10),s*W,22.9,0),'#ee2f47'])}
  for(let i=0;i<=22;i++){const x=(i/22*2-1)*W;L.push([put(lump(.9+(i%3)*.18,2,.12,3,i),x,17.1+Math.sin(i/22*Math.PI)*1.2,0),i%2?'#ffffff':'#e6f6ff']);if(i%2)L.push([put(cone(.3,1.2+i*7%5*.3,7),x,15.7+Math.sin(i/22*Math.PI)*1.2,0,{x:Math.PI}),'#c9effd'])}
  return{P,L,G,sign:{w:1.5,color:(x,y)=>y>.9?'#ffffff':Math.sin(x*2.1+y*3)>.4?'#8fd2f4':'#7cc4ee',tint:['#ffffff','#1c5f9e'],snow:true},tiles:['#3f9ade','#ffffff']}},
 // 주방: 거대한 포크와 국자가 도마를 들고 있다
 kitchen(W){const P=[],L=[],G=[],m='#d5dce8',e='#f4f7fc';P.push([put(cap(.52,9,16),-W,5,0),'#c8452e'],[put(tor(.56,.12,TAU,22,8),-W,9.6,0,{x:Math.PI/2}),'#ffd257'],[put(cy(.3,.42,5,14),-W,12,0),m],[put(turn([[0,0],[.9,.1],[1.9,.7],[2.2,1.7],[1.9,2.2]],28),-W,14.3,0,{s:[1,1,.42]}),e]);for(let i=0;i<4;i++)P.push([put(cap(.24,4.2,10),-W+(i-1.5)*1.1,18.4,0,{s:[1,1,.8]}),e]);
  P.push([put(cap(.52,9,16),W,5,0),'#2f8f86'],[put(tor(.56,.12,TAU,22,8),W,9.6,0,{x:Math.PI/2}),'#ffd257'],[put(cy(.3,.42,6,14),W,12.5,0),m],[put(sp(2.3,30,22),W,18,0,{s:[1,1.35,.4]}),e],[put(sp(1.8,26,18),W,18.1,.42,{s:[1,1.35,.34]}),'#aeb9cb']);for(const s of[-1,1])P.push([put(turn([[0,0],[1.9,0],[1.9,.4],[1.2,.9],[0,.9]],28),s*W,-.1,0),'#fff3dc']);
  L.push([put(cy(.2,.2,W*2,12),0,16.9,0,{z:Math.PI/2}),'#c98c4a']);for(let i=0;i<9;i++){const x=(i/8*2-1)*(W-2.4),y=17.7+Math.sin(i/8*Math.PI)*.9;L.push([put(cy(.2,.26,.36,10),x,y+.55,0),'#4a3a34']);G.push([put(sp(.46,14,10),x,y,0,{s:[1,1.15,1]}),['#ffe08a','#ffb87a'][i%2]])}
  return{P,L,G,sign:{w:1.6,color:(x,y)=>Math.sin(y*6+Math.sin(x*.5)*1.4)>.35?'#d39a58':'#e2b271',tint:['#5c2d10','#f6d8a6'],hole:true,hang:'#b9c3d3'},tiles:['#2f8f86','#fff3dc']}},
 // 화산: 용암이 갈라진 바위와 불꽃
 volcano(W){const P=[],L=[],G=[];for(const s of[-1,1]){for(let i=0;i<7;i++)P.push([put(lump(1.75-i*.1,3,.22,2.4,i*3+s),s*W+Math.sin(i*2.3)*.28,1+i*2.45,Math.cos(i*1.9)*.25,{s:[1,.92,1],y:i}),(x,y,z,n)=>n>.6?'#6a4a48':'#40292c']);for(let i=0;i<6;i++)G.push([put(tor(1.36-i*.09,.13,TAU,26,6),s*W+Math.sin(i*2.3+1)*.2,2.25+i*2.45,0,{x:Math.PI/2+.12*Math.sin(i)}),'#ff6a1a']);
   for(const[r,h,c]of[[1.35,4.4,'#ff5a14'],[.95,3.2,'#ffa02a'],[.55,2,'#ffe37a']])G.push([put(turn([[0,-.2],[r*.75,.1],[r,h*.24],[r*.72,h*.5],[r*.3,h*.78],[0,h]],16),s*W,17.4,c=='#ffe37a'?.6:c=='#ffa02a'?.3:0),c])}
  for(let i=0;i<=16;i++){const x=(i/16*2-1)*(W-1),y=17.1+Math.sin(i/16*Math.PI)*1.5;L.push([put(lump(1.25+(i%3)*.2,2,.24,2.6,i),x,y,0),i%2?'#4b3133':'#5d4040']);if(i%2)G.push([put(cone(.34,1.5,8),x,y+1.6,0),'#ff8a24'])}
  return{P,L,G,sign:{w:1.6,color:(x,y)=>Math.sin(x*1.9+y*2.7)*Math.sin(y*3.1-x)>.3?'#5b3e3d':'#42292b',tint:['#ffd25a','#ff4a10'],fire:true},tiles:['#ff7a1f','#3a2326']}},
 // 솜사탕 하늘: 구름 기둥, 풍선, 젤리 무지개
 cloud(W){const P=[],L=[];for(const s of[-1,1]){for(let i=0;i<9;i++)P.push([put(lump(1.5-Math.abs(i-4)*.04+(i%2)*.22,3,.07,2,i),s*W+Math.sin(i*2.1)*.35,.6+i*1.95,Math.cos(i*1.7)*.35),i%3==1?'#ffd9ec':i%3?'#fff':'#e6e0ff']);['#ff8fbd','#8fd0ff','#ffd76a'].forEach((c,i)=>{const x=s*(W+(i-1)*1.7),y=20.4+(i==1?1.5:0);P.push([put(sp(1.15,22,18),x,y,0,{s:[1,1.18,1]}),c],[put(cone(.22,.35,8),x,y-1.45,0),c],[put(sp(.26,10,8),x-.42,y+.5,.86,{s:[1,1.5,.5]}),'#ffffff'],[put(cy(.03,.03,3.2,5),(x+s*W)/2,y-2.9,0,{z:(x-s*W)*.17}),'#ffffff'])})}
  ['#ff86a8','#ffb36b','#ffe07a','#9be39a','#86c8ff','#b79bff'].forEach((c,i)=>{const n=36,C=new T.CatmullRomCurve3([...Array(9)].map((_,k)=>{const u=k/8;return new T.Vector3((u*2-1)*(W-.6),16.9+Math.sin(u*Math.PI)*2.6+(5-i)*.42,0)}));L.push([new T.TubeGeometry(C,n,.25,8),c])});
  return{P,L,sign:{w:1.9,color:(x,y)=>y>.2?'#ffc4df':'#ffaed2',tint:['#ffffff','#d14c8e'],puff:true},tiles:['#ff8fbd','#ffffff']}},
 // 은하: 네온 고리와 별
 galaxy(W){const P=[],L=[],G=[];for(const s of[-1,1]){P.push([put(cy(.62,1.1,16.6,8),s*W,8.2,0),(x,y)=>y%4>3.4?'#8a7bff':'#2b2266'],[put(turn([[0,0],[2.1,0],[1.9,.7],[1.2,1.3],[0,1.3]],8),s*W,-.1,0),'#4a3b9c'],[put(sp(1.25,26,20),s*W,18.1,0),(x,y)=>Math.sin(y*5+Math.sin(x*3)*.5)>0?'#ffb65c':'#ff8f6a']);G.push([put(tor(2,.14,TAU,44,8),s*W,18.1,0,{x:1.25,y:s*.35}),'#8ff2ff']);for(const y of[4,8,12])G.push([put(tor(1.25-y*.03,.1,TAU,8,6),s*W,y,0,{x:Math.PI/2}),y%8?'#ff6ee0':'#6ee8ff'])}
  for(const[o,c]of[[0,'#ff6ee0'],[.75,'#6ee8ff']]){const C=new T.CatmullRomCurve3([...Array(9)].map((_,k)=>{const u=k/8;return new T.Vector3((u*2-1)*(W-.5),16.8+o+Math.sin(u*Math.PI)*1.7,0)}));G.push([new T.TubeGeometry(C,40,.15,8),c])}
  for(let i=0;i<7;i++)G.push([put(star5(i==3?1.25:.72,i==3?.58:.33,.24),(i/6*2-1)*(W-3.4),18.7+Math.sin(i/6*Math.PI)*1.9,0,{z:i}),'#ffe27a']);
  return{P,L,G,sign:{w:1.4,color:()=>'#1d1650',tint:['#ffffff','#ff4fd8'],neon:true},tiles:['#7a5cff','#f2efff']}},
 // 바닷속: 산호 기둥, 큰 조개와 진주
 sea(W){const P=[],L=[],G=[];for(const s of[-1,1]){const c=s<0?['#ff7a68','#ff9c86']:['#ff8fb8','#ffb3cc'];P.push([put(lump(2.2,3,.16,2.2,s),s*W,.4,0,{s:[1,.55,1]}),'#c9a878'],[put(cap(.82,15,14),s*W,8.4,0),(x,y,z)=>Math.sin(x*6)*Math.sin(y*5)*Math.sin(z*6)>.25?c[1]:c[0]]);for(let i=0;i<9;i++){const a=i*2.4,y=2.4+i*1.6,l=1.6+(i%3)*.5;P.push([put(put(cap(.34,l,10),0,l/2,0),s*W+Math.cos(a)*.5,y,Math.sin(a)*.5,{y:-a,z:-.85,order:'YXZ'}),c[i%2]],[put(sp(.46,12,9),s*W+Math.cos(a)*(.5+l*.86),y+l*.76,Math.sin(a)*(.5+l*.86)),'#fff0e6'])}
   bloom(P,s*W,4.2,1.3,.9,'#ffb13d')}
  for(let i=0;i<=20;i++){const u=i/20,x=(u*2-1)*(W-.6);L.push([put(sp(.62+(i%2)*.2,16,12),x,16.9+Math.sin(u*Math.PI)*1.5,0),i%2?'#fdf4ff':'#ffe3ea'])}
  for(let i=0;i<9;i++){const a=(i/8-.5)*2.1;L.push([put(put(cap(.52,2.8,12),0,1.9,0,{s:[1,1,.55]}),0,17.6,0,{z:a}),i%2?'#ffd0dc':'#ff9fb6'])}G.push([put(sp(.95,24,18),0,18.6,.5),'#fffdf6']);
  return{P,L,G,sign:{w:1.6,color:(x,y)=>Math.sin(y*6+Math.sin(x*.6))>.4?'#cfae7a':'#e0c493',tint:['#ffffff','#1682a6'],hang:'#fff0d8'},tiles:['#19a7b8','#fff7e8']}}};
// 글씨판에 그리는 그림. 바탕은 비우고 글씨와 양쪽의 바둑판 깃발만 그린다
function letter(x,w,h,font,D,[t1,t2]){const go=()=>{x.clearRect(0,0,w,h);const[a,b]=D.tint,s=h*.76,fl=(cx,d)=>{x.save();x.translate(cx,h*.52);x.rotate(d*.1);const q=h*.15;x.fillStyle=b;x.fillRect(-q*2.3,-q*2.3,q*4.6,q*4.6);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?t1:t2;x.fillRect((i-2)*q,(j-2)*q,q,q)}x.restore()};
  x.font=`${s}px ${font},"Noto Sans KR",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';const W=[...'FINISH'],gap=s*.16,L=W.map(c=>x.measureText(c).width),sum=L.reduce((a,b)=>a+b+gap,-gap);if(D.neon||D.fire){x.shadowColor=b;x.shadowBlur=h*.16}
  for(const pass of[0,1]){let p=w/2-sum/2;W.forEach((c,i)=>{const X=p+L[i]/2,Y=h*.54;p+=L[i]+gap;if(!pass){x.lineWidth=h*.15;x.strokeStyle=b;x.strokeText(c,X,Y+h*.02)}else{const g=x.createLinearGradient(0,h*.2,0,h*.85);g.addColorStop(0,'#ffffff');g.addColorStop(.35,a);g.addColorStop(1,a);x.fillStyle=g;x.fillText(c,X,Y)}})}
  x.shadowBlur=0;fl(w/2-sum/2-h*.58,-1);fl(w/2+sum/2+h*.58,1)};go();return go}
// W: 길 가운데에서 기둥까지. 돌려주는 veil은 카메라 앞에서 투명해질 재질이다
export function buildGate(id,{W,G,add,glossy,SIGN,rich}){const D=GATE[id](W),z=D.sign,w=W*z.w*.82,h=4.5,y=13.9,see=glossy.clone(),glow=new T.MeshBasicMaterial({vertexColors:true,fog:false}),L=D.L;if(rich)glow.color.setScalar(1.55);
 // 글씨판과 매다는 줄, 위아래의 바둑판 띠
 L.push([put(brick(w,h,.62,.5,4),0,y,0),(a,b,c)=>z.color(a,b-y,c)]);for(const s of[-1,1])if(z.hang)L.push([put(cy(.13,.13,2.1,8),s*w*.36,y+h/2+.8,0),z.hang]);
 if(z.snow)for(let i=0;i<15;i++)L.push([put(lump(.52+(i%3)*.13,2,.1,3,i),(i/14*2-1)*(w/2-.4),y+h/2,0,{s:[1.3,.7,1]}),'#ffffff']);
 if(z.puff)for(let i=0;i<26;i++){const a=i/26*TAU,c=Math.cos(a),s=Math.sin(a);L.push([put(lump(.72+(i%3)*.1,2,.07,2,i),Math.sign(c)*Math.abs(c)**.5*w/2,y+Math.sign(s)*Math.abs(s)**.5*h*.42,-.1),i%2?'#ffffff':'#ffe6f2'])}
 if(z.neon)for(const f of[-1,1])for(const s of[-1,1])D.G.push([put(cap(.12,w-.6,8),0,y+s*h*.5,f*.34,{z:Math.PI/2}),'#6ee8ff'],[put(cap(.12,h-.6,8),s*w*.5,y,f*.34),'#6ee8ff']);
 const n=Math.floor(w/.62);for(let i=0;i<n;i++)for(let j=0;j<2;j++)L.push([put(brick(.6,.3,.72,.07,1),(i-(n-1)/2)*.62,y-h/2+.2+j*.3,0),D.tiles[(i+j)%2]]);
 add(fuse(D.P),glossy);add(fuse(L),see);if(D.G?.length)add(fuse(D.G),glow,false);
 const H=256,Wd=Math.round(H*w/(h-.7)),paint=G.tex(Wd,H,x=>{const go=letter(x,Wd,H,SIGN,z,D.tiles);document.fonts?.load?.(`160px ${SIGN}`,'FINISH').then(()=>{go();paint.needsUpdate=true}).catch(()=>{})}),ink=z.neon||z.fire?new T.MeshBasicMaterial({map:paint,transparent:true,depthWrite:false}):new T.MeshStandardMaterial({map:paint,transparent:true,depthWrite:false,roughness:.6});if(rich&&(z.neon||z.fire))ink.color.setScalar(1.3);
 for(const f of[0,1]){const o=add(new T.PlaneGeometry(w,h-.7),ink,false);o.position.set(0,y+.3,f?-.33:.33);o.rotation.y=f*Math.PI}
 return{veil:[see,glow,ink],tiles:D.tiles}}
