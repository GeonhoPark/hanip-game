import {tr} from '../../js/lang.js';
import {createGame,cl,rnd,seg,ease,T} from '../../js/kit.js';
import {createParts} from '../../js/parts.js';
import {createLiving} from '../../js/living.js';
import {createCrowd} from '../../js/crowd.js';
import {outfit,dressed} from '../../js/suit.js';
const def={id:'pancake',title:tr('팬케이크 탑'),bg:'#f59bb0',ground:'#e0a070',rich:true,film:{foc:[24,60],soft:.6,dark:'#fff0f4',light:'#fffaf0',glow:.55},times:[{at:26,for:16,bg:'#a6dcf5',sun:'#fff6dc',env:1.1,sky:'#d8f0ff'},{at:58,for:18,bg:'#ffb48e',sun:'#ffd0a0',sky:'#ffc8b0'},{at:95,for:20,bg:'#3c3a86',sun:'#cfd6ff',k:.85,sky:'#b8c0ff'}],multi:{limit:75},endLen:4.4,anyKey:true,camSpeed:4,
 how:[tr('화면을 톡 누르면 팬케이크가 쌓여요.'),tr('어긋난 만큼 잘려서 작아져요.'),tr('딱 맞추면 퍼펙트! 연속이면 다시 커져요.')],
 ranks:[[0,tr('한입 팬케이크')],[250,tr('아침 팬케이크')],[600,tr('카페 팬케이크')],[1200,tr('수플레 팬케이크')],[2100,tr('호텔 조식 팬케이크')],[3300,tr('하늘까지 팬케이크')]]};
export const mount=(root,env)=>createGame(root,env,def,G=>{
const {S,add,group,mat,box,cyl,sph,rbox,sfx,look:L}=G,H=.46,R0=2;
const WH=44,TOPW=9.6;let wall,tbl,mug,syM,side,tops,topGeo,crust,topBerry;if(L)rich();else{
wall=add(new T.PlaneGeometry(200,WH),mat('#fff',{map:G.tiles('#ffb3c4','#f7a3b6','#ffc9d5',44,WH*58/260)}),0,TOPW-WH/2,-16,S,false);
tbl=add(cyl(9,9,.5,60),'#fff3e2',0,-.75,0);G.plate(3.3).position.y=-.46;
mug=group(-5,-.5,-2.5);add(cyl(.9,.8,1.7),'#1f4fd8',0,.85,0,mug);add(cyl(.78,.78,.05),'#5a2f1a',0,1.66,0,mug);const ear=add(new T.TorusGeometry(.5,.14,10,20),'#1f4fd8',-.95,.9,0,mug);
const berry=[[4.6,-1.5],[5.3,-.6],[4.3,-.3]].map(([x,z])=>{const b=add(new T.ConeGeometry(.42,.8,16),'#e0232e',x,-.15,z);b.rotation.x=Math.PI;add(cyl(.3,.1,.12,6),'#4f9438',x,.27,z);return b})}
// 식탁 다리와 바닥. 높은 탑을 멀리서 볼 때 보인다
{const Y=-9.5,wood=c=>L?L.food({color:c,roughness:.6}):mat(c),still=m=>{m.receiveShadow=false;return m},pts=q=>q.map(p=>new T.Vector2(...p));
 const planks=G.tex(512,512,g=>{for(let i=0;i<8;i++){g.fillStyle=['#e3b684','#dba974','#e8bf90','#d6a26c'][i%4];g.fillRect(0,i*64,512,64);g.fillStyle='#8a552e55';g.fillRect(0,i*64,512,3);g.fillRect((i*197)%512,i*64,3,64);for(let k=0;k<5;k++){g.fillStyle='#a8683a22';g.fillRect(0,i*64+8+k*11,512,2)}}},12,8);
 const fl=still(add(new T.PlaneGeometry(240,160),L?L.food({map:planks,roughness:.7}):mat('#fff',{map:planks}),0,Y,64,S,false));fl.rotation.x=-Math.PI/2;
 still(add(box(240,1.6,.5),wood('#fff3ea'),0,Y+.8,-15.8,S,false));
 // 바깥으로 살짝 벌어진 다리 네 개
 const leg=new T.LatheGeometry(pts([[0,0],[.42,0],[.5,.12],[.46,.5],[.62,3.6],[.74,6.6],[.8,8.4]]),24),lw=wood('#a9673c');for(let i=0;i<4;i++){const a=i*Math.PI/2+.55,x=Math.cos(a),z=Math.sin(a),m=still(add(leg,lw,x*8.5,Y,z*8.5,S,false));m.rotation.set(-z*.17,0,x*.17);if(L)L.shade(x*8.5,Y+.03,z*8.5,1.5,.75)}
 still(add(cyl(8.3,8.1,.8,60),wood('#955a34'),0,-1.35,0,S,false));if(L)L.shade(0,Y+.02,0,13,.75)}
syM??=mat('#a34a0c',{roughness:.12});const leaves=[...Array(12)].map((_,i)=>{const m=add(sph(.16,8),['#7fc65a','#fff','#ffd1dc'][i%3],0,-50,0,S,false);m.scale.set(1.6,.3,.8);return m});
side??=mat('#ffe0a0');tops??=['#c9772b','#d58535','#bf6c24'].map(c=>mat(c));
// 고화질: 구운 자국, 천의 짜임, 윤기 나는 그릇
function rich(){const{paint,food,gloss,shade,noise,mix,st,rgb,blend}=L,n1=noise(7,6),n2=noise(91,24),n3=noise(33,8,2),V=q=>q.map(p=>new T.Vector2(...p));
 const cream=rgb('#f8dc9c'),gold=rgb('#dc9a45'),brown=rgb('#a95718'),dark=rgb('#7c3a0e'),pale=rgb('#f0bd68');
 // 옆면: 가운데는 뽀얗고 위아래 가장자리는 노릇하다
 const sd=(u,v)=>{const w=(n3(u,v)-.5)*.2,a=st(.7+w,.98+w,v),b=1-st(.03-w,.3-w,v),p=st(.6,.82,n2(u*2,v*.5,2));let c=blend(cream,gold,Math.max(a,b*.9)*.95);c=blend(c,brown,st(.93,1.02,v+w)*.5);c=blend(c,gold,p*.3);return c.map(x=>x*mix(.55,1,st(0,.16,v)))};
 side=food({map:paint(512,96,sd,4,1),bumpMap:paint(256,64,(u,v)=>.6-st(.55,.85,n2(u*2,v*.5,2))*.45+n3(u,v)*.35,4,1,false),bumpScale:1.3,roughness:.82});
 crust=food({map:side.map,bumpMap:side.bumpMap,bumpScale:1.3,roughness:.82});
 // 윗면: 얼룩덜룩 구운 색, 밝은 테두리
 const tp=(u,v)=>{const x=u-.5,y=v-.5,d=Math.hypot(x,y)*2,m=n1(u,v,5),f=n2(u,v,3);let c=blend(gold,brown,st(.3,.62,m)*.95);c=blend(c,dark,st(.6,.8,m)*.55+st(.72,.86,d+(m-.5)*.2)*(1-st(.88,.95,d))*.35);c=blend(c,pale,st(.88,.99,d+(m-.5)*.1)*.9);return blend(c,pale,st(.68,.8,f)*.45)},tm=paint(512,512,tp),tb=paint(256,256,(u,v)=>.5+(n1(u,v,5)-.5)*.7-st(.64,.8,n2(u,v,3))*.5,1,1,false);
 tops=['#ffffff','#fff0d8','#f7e2cc'].map(c=>food({color:c,map:tm,bumpMap:tb,bumpScale:2.2,roughness:.58}));
 topGeo=(r,lo)=>{const g=new T.LatheGeometry(V([[r,-.06],[r*.985,0],[r*.93,.022],[r*.6,.034],[0,.038]]),lo?32:60),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/r/2.02,.5+p.getZ(i)/r/2.02);g.computeVertexNormals();return g};
 syM=gloss('#8a3204',{roughness:.12,clearcoatRoughness:.02,envMapIntensity:1.7,emissive:'#5a1a00',emissiveIntensity:.35});syM.defines.JELLY='';
 // 벽: 유약 바른 타일
 const A=[rgb('#ffc4d0'),rgb('#ffb3c3')],gr=rgb('#fff0f3'),cell=(u,v)=>{const x=u*2%1,y=v*2%1,e=Math.min(x,1-x,y,1-y);return[e,(Math.floor(u*2)+Math.floor(v*2))%2]},w1=noise(5,3);
 wall=add(new T.PlaneGeometry(200,WH),gloss('#fff',{map:paint(512,512,(u,v)=>{const[e,k]=cell(u,v);return blend(gr,blend(A[k],[255,255,255],(w1(u,v)-.5)*.22+.04),st(.018,.034,e))},44,WH*58/260),bumpMap:paint(256,256,(u,v)=>st(.012,.07,cell(u,v)[0]),44,WH*58/260,false),bumpScale:3,roughness:.4,clearcoat:.7,envMapIntensity:.8}),0,TOPW-WH/2,-16,S,false);
 // 식탁보: 체크무늬와 실의 짜임
 const cl1=rgb('#fff6ea'),cl2=rgb('#fbd3cf'),cl3=rgb('#f3a9ab'),fold=noise(17,3);
 tbl=add(cyl(9,9,.5,90),food({map:paint(512,512,(u,v)=>{const a=u%1<.5,b=v%1<.5,k=(Math.sin(u*804)*Math.sin(v*804))*.02+.99;return(a&&b?cl3:a||b?cl2:cl1).map(x=>x*k)},14,14),bumpMap:paint(256,256,(u,v)=>.5+Math.sin(u*402)*.22+Math.sin(v*402)*.22,14,14,false),bumpScale:.35,roughness:.95}),0,-.75,0);
 // 접시와 컵
 const pl=add(new T.LatheGeometry(V([[0,0],[2.05,0],[2.2,.03],[2.6,.13],[3.1,.3],[3.3,.37],[3.36,.42],[3.33,.47],[3.24,.46],[2.7,.27],[2.35,.17],[2.15,.13],[0,.12]]),72),gloss('#fffaf2',{side:2,roughness:.22}),0,-.49,0);pl.geometry.computeVertexNormals();
 const line=add(new T.TorusGeometry(3.02,.028,5,90),gloss('#e2607a'),0,-.105,0,S,false);line.rotation.x=Math.PI/2;shade(0,-.492,0,4.3,.62);
 mug=group(-5,-.5,-2.5);const cb=gloss('#2f62e6',{roughness:.25}),mg=add(new T.LatheGeometry(V([[0,0],[.68,0],[.76,.05],[.82,.4],[.9,1.6],[.93,1.72],[.88,1.77],[.82,1.7],[.76,1.45],[0,1.4]]),56),cb,0,0,0,mug);cb.side=2;
 add(cyl(.8,.8,.03,48),gloss('#4a2210',{roughness:.15}),0,1.5,0,mug,false);const foam=add(cyl(.5,.5,.03,32),food({color:'#d9a874',roughness:.6}),.08,1.51,.05,mug,false);foam.scale.z=.7;const ear=add(new T.TorusGeometry(.48,.13,18,40),cb,-.95,.9,0,mug);ear.scale.y=1.15;shade(-5,-.485,-2.5,1.8,.7);
 // 딸기: 볼록한 모양과 씨
 const red=gloss('#e01c2c',{roughness:.32,clearcoat:.8,emissive:'#5a0008',emissiveIntensity:.25}),seed=food({color:'#ffd98a'}),leaf=food({color:'#4f9a38',roughness:.6}),bg=new T.LatheGeometry(V([[0,0],[.13,.03],[.27,.18],[.38,.42],[.42,.62],[.38,.78],[.24,.86],[0,.88]]),32),sg=sph(.026,5),seeds=[];topBerry=[red,bg.clone().scale(.46,.42,.46).translate(0,-.36,0)];for(let i=0;i<46;i++){const y=.1+(i+.5)/46*.68,a=i*2.4,q=bg.parameters.points,k=q.findIndex(p=>p.y>=y),p0=q[k-1],p1=q[k],rr=mix(p0.x,p1.x,(y-p0.y)/(p1.y-p0.y));seeds.push([Math.cos(a)*rr,y,Math.sin(a)*rr])}
 // 과일에 맺힌 물방울
 const dg=sph(.026,10),dm=gloss('#ffffff',{transparent:true,opacity:.42,roughness:.03,envMapIntensity:2}),dew=(p,l)=>{const im=new T.InstancedMesh(dg,dm,l.length),m=new T.Matrix4();l.forEach((s,i)=>im.setMatrixAt(i,m.makeScale(1,1.2,1).setPosition(s[0]*1.05,s[1],s[2]*1.05)));p.add(im)};
 for(const[x,z,rx,rz,k]of[[4.7,-1.5,.15,-.1,1],[5.55,-.75,1.25,.6,.92],[4.45,-.35,1.4,-.7,.86]]){const b=group(x,rx>1?-.13:-.5,z);b.scale.setScalar(k);b.rotation.set(rx,0,rz);add(bg,red,0,0,0,b);const im=new T.InstancedMesh(sg,seed,46),m=new T.Matrix4();seeds.forEach((s,i)=>im.setMatrixAt(i,m.makeScale(1,1.7,1).setPosition(...s)));b.add(im);dew(b,seeds.filter((_,i)=>i%7==2),k);for(let i=0;i<7;i++){const a=i*.9,l=add(new T.ConeGeometry(.075,.34,6),leaf,Math.cos(a)*.17,.88,Math.sin(a)*.17,b);l.scale.z=.3;l.rotation.set(0,-a,-1.35,'YXZ')}add(cyl(.035,.045,.22,8),leaf,0,.98,0,b);shade(x,-.484,z,.85,.7)}
 for(const[x,z]of[[3.75,.55],[4.15,.95],[-4.1,-.2]]){dew(add(sph(.21,20),gloss('#3a3f8f',{roughness:.5,clearcoat:.35}),x,-.3,z),[[.08,.16,.09],[-.1,.14,.1]]);shade(x,-.482,z,.42,.7)}}
{const K=createParts(G,'pancake'),V=createLiving(G,K),{food,wet,steel,lathe,bake}=K,cup=group();G.live=dt=>{V.live(dt);cup.visible=mug.visible;up(dt)};
 V.steam(cup,-5,1.3,-2.5,{n:7,r:.7,h:2.8,o:.5,w:.22});
 // 벽: 아래부터 창문, 선반, 시계, 액자가 번갈아 걸린다
 const Z=-15.85,pic=(x,y,w,h,draw,c)=>{add(rbox(w+.5,h+.5,.25,.08),wet(c,.35,.6),x,y,Z+.05);add(new T.PlaneGeometry(w,h),food('#fff',{roughness:.7,map:G.tex(256,256,draw)}),x,y,Z+.19,S,false)};
 const cakes=g=>{g.fillStyle='#fff3d6';g.fillRect(0,0,256,256);for(let i=0;i<4;i++){g.fillStyle='#d58a3a';g.beginPath();g.roundRect(48,176-i*30,160,26,13);g.fill();g.fillStyle='#f6d08c';g.fillRect(58,184-i*30,140,9)}g.fillStyle='#8a3a0c';g.beginPath();g.ellipse(128,84,74,13,0,0,7);g.fill();g.fillRect(90,84,14,44);g.fillStyle='#ffe27a';g.beginPath();g.roundRect(108,58,42,24,5);g.fill()},berry=g=>{g.fillStyle='#d8f0f2';g.fillRect(0,0,256,256);g.fillStyle='#e8344a';g.beginPath();g.moveTo(128,212);g.bezierCurveTo(20,150,50,60,128,84);g.bezierCurveTo(206,60,236,150,128,212);g.fill();g.fillStyle='#ffe08a';for(let i=0;i<14;i++){g.beginPath();g.ellipse(84+i*37%92,104+i*23%72,3,5,0,0,7);g.fill()}g.fillStyle='#4f9a38';for(let i=0;i<5;i++){g.beginPath();g.ellipse(128+(i-2)*18,80-Math.abs(i-2)*-4,8,20,(i-2)*.5,0,7);g.fill()}},cof=g=>{g.fillStyle='#ffe7c2';g.fillRect(0,0,256,256);g.fillStyle='#2f62e6';g.beginPath();g.roundRect(70,108,104,88,18);g.fill();g.lineWidth=12;g.strokeStyle='#2f62e6';g.beginPath();g.arc(180,146,24,-1.3,1.3);g.stroke();g.strokeStyle='#b58a5c';g.lineWidth=7;for(const x of[96,122,148]){g.beginPath();g.moveTo(x,92);g.bezierCurveTo(x-14,74,x+14,62,x,42);g.stroke()}};
 V.pane(S,-9.6,5.2,Z,{w:6,h:6.2,frame:'#fff6ea',dot:'#ff8fa6'});V.clock(S,-2.6,7.2,Z,1.25,'#e2607a');pic(-15.6,6.2,2.6,2.6,berry,'#f2b632');V.shelf(S,3.8,6.4,Z+.7,5.4,[['jar',-1.8,'#f2d9a4',tr('밀')],['jar',-.5,'#8a4a24',tr('코코아')],['plant',1.4,.85,'#fffaf0',1]]);
 for(let i=0;i<0;i++){const y=14+i*11;V.shelf(S,-9.8,y,Z+.7,7,i%2?[['plant',-2.4,.95,'#4f86d8'],['book',-1],['jar',1,'#ff9ab0',tr('딸기')],['jar',2.3,'#fff3d0',tr('설탕')]]:[['jar',-2.5,'#c98a3a',tr('꿀')],['bowl',-1,'#2f62e6'],['plant',.8,1,'#ffcf4a',1],['jar',2.5,'#5a3a8f',tr('블루')]]);pic(-13.4,y+6.2,2.7,2.7,[cakes,cof,berry,cakes][i],['#2f62e6','#e2607a','#f2b632','#5fae6a'][i]);pic(-7,y+5.7,2.2,2.2,[cof,berry,cakes,cof][i],['#fffaf0','#a9673c','#fffaf0','#e2607a'][i]);if(i%2)V.pane(S,-1.6,y+5,Z,{w:3.8,h:4,frame:'#fff6ea',dot:'#8fb8ff'});else V.clock(S,-2,y+5.5,Z,1,'#2f62e6')}
 const up=sky(K,V);
 // 식탁: 냅킨 위의 포크와 나이프, 버터, 시럽 병, 꽃병
 V.towel(S,-3.7,-.5,4.3,{ry:.95,c:'#7fa8e8',s:.92});{const g=group(-3.7,-.14,4.3);g.rotation.y=.95+Math.PI/2;const m=steel(.18);for(const s of[-1,1]){const c=group(s*.34,0,0,g);add(rbox(.13,.06,1.7,.03),m,0,.03,.4,c);if(s<0){add(rbox(.34,.06,.36,.03),m,0,.03,-.55,c);for(let i=0;i<4;i++)add(rbox(.055,.05,.5,.02),m,(i-1.5)*.092,.03,-.9,c)}else add(rbox(.24,.045,1.15,.022),m,.03,.03,-.85,c)}bake(g)}
 {const g=group(1.9,-.5,5.6);K.dish(1.05,g,'#e2607a');const b=wet('#ffe07a',.3,.5);add(rbox(.95,.42,.62,.06),b,-.08,.34,0,g);const c=add(rbox(.12,.42,.62,.04),b,.55,.32,.04,g);c.rotation.z=-.35;bake(g);V.shade(1.9,-.488,5.6,1.5,.6,S)}
 {const g=group(5.7,-.5,2.3),gl=wet('#8a3a0c',.05,1);add(lathe([[0,0],[.62,0],[.7,.08],[.72,.9],[.5,1.35],[.34,1.6],[.36,1.85],[0,1.85]],36),gl,0,0,0,g);add(lathe([[.74,.5],[.745,.52],[.745,.95],[.74,.97]],36),food('#fff6e2',{side:2,map:null}),0,0,0,g,false);const h=add(new T.TorusGeometry(.36,.075,10,24),gl,.72,1.08,0,g);h.scale.y=1.2;add(cyl(.24,.3,.26,20),M0('#b9793f'),0,1.95,0,g);bake(g);V.shade(5.7,-.488,2.3,1.35,.65,S)}
 function M0(c){return K.M.wood(c,.6)}
 {const g=group(-1.7,-.5,-5.6);add(lathe([[0,0],[.42,0],[.62,.35],[.6,.8],[.3,1.35],[.36,1.6],[.3,1.6],[.24,1.35],[0,1.3]],32),wet('#fffaf2',.15,1,{side:2}),0,0,0,g);const b=group(0,1.5,0,g),pc=[wet('#ff7f9c',.5,.3),wet('#ffd24a',.5,.3),wet('#fffdf6',.5,.3)],yo=food('#ffb01f');for(let i=0;i<5;i++){const a=i*1.257,x=Math.cos(a)*(.35+i%2*.3),z=Math.sin(a)*(.35+i%2*.3),y=.7+i%3*.35;add(K.stalk([[0,-.2,0],[x*.4,y*.5,z*.4],[x,y,z]],.035,()=>1,10,6),K.green,0,0,0,b);const f=group(x,y,z,b);f.rotation.set(z*.7+.35,0,-x*.7);for(let k=0;k<7;k++){const p=add(sph(.15,10),pc[i%3],Math.cos(k*.898)*.2,0,Math.sin(k*.898)*.2,f);p.scale.set(1.25,.35,.75);p.rotation.y=-k*.898}add(sph(.12,12),yo,0,.05,0,f)}bake(b);V.add(t=>{b.rotation.z=Math.sin(t*1.1)*.03;b.rotation.x=Math.cos(t*.9)*.025});V.shade(-1.7,-.488,-5.6,1.2,.6,S)}
 V.motes(S,-2,5,-2,[14,10,12],24)}
// 담장 너머 풍경: 탑이 높아질수록 마을 지붕, 구름과 새, 노을, 별밤이 차례로 보인다
function sky(K,V){const{food,wet,bake}=K,glow=G.glow,C=T.Color,stop=[[-60,'#7cc08a'],[-24,'#a8dba0'],[-17,'#e4f6ff'],[0,'#a6dcf5'],[9,'#8fcaf0'],[17,'#ffd9b0'],[26,'#ff9f8e'],[38,'#8a62b8'],[52,'#2c2f78'],[220,'#1a1c50']];
 const bd=add(new T.PlaneGeometry(260,280,1,140),new T.MeshBasicMaterial({vertexColors:true}),0,80,-46,S,false);bd.receiveShadow=false;{const p=bd.geometry.attributes.position,c=[],a=new C(),b=new C();for(let i=0;i<p.count;i++){const y=p.getY(i)+80;let k=1;while(k<stop.length-1&&stop[k][0]<y)k++;const u=cl((y-stop[k-1][0])/(stop[k][0]-stop[k-1][0]),0,1);a.set(stop[k-1][1]).lerp(b.set(stop[k][1]),u);c.push(a.r,a.g,a.b)}bd.geometry.setAttribute('color',new T.Float32BufferAttribute(c,3))}
 add(rbox(200,.5,1.1,.12),K.M.wood('#c98a55',.6),0,TOPW+.2,-15.9,S,false);
 // 마을: 언덕과 알록달록한 지붕
 const town=group(0,0,0),ws=['#fff6e6','#ffe3d0','#fff0c8','#e4f0ff'].map(c=>food(c,{roughness:.8})),rs=['#e8685a','#4f86d8','#f2a83a','#5fae6a','#c67ab8'].map(c=>food(c,{roughness:.7})),roof=new T.ConeGeometry(1,1,4,1).rotateY(Math.PI/4),grass=food('#8fcf78',{roughness:.9});for(let i=0;i<9;i++)add(sph(9,20),grass,(i-4)*9,-19+Math.sin(i*2.3)*1.5,-36-i%2*3,town,false).scale.set(1,.5,.5);
 for(let i=0;i<26;i++){const x=(i-12.5)*2.7,z=-24-(i*7%5)*2.2,h=2.2+i%3*.8,y=-15+(i*3%4)*.7;add(box(2.1,h,2.1),ws[i%4],x,y+h/2,z,town,false);add(roof,rs[i%5],x,y+h+.75,z,town,false).scale.set(1.9,1.5,1.9)}town.traverse(o=>o.receiveShadow=false);bake(town);
 // 폭신한 구름
 const cm=food('#ffffff',{roughness:1,emissive:'#dfe8ff',emissiveIntensity:.28}),cs=[];const puff=(x,y,z,k)=>{const g=group(x,y,z);g.scale.setScalar(k);for(const[a,b,c,r]of[[0,0,0,1],[1.05,-.15,.1,.78],[-1.05,-.12,0,.82],[1.85,-.32,0,.5],[-1.9,-.32,.1,.52],[.4,.5,-.1,.72],[-.5,.42,.1,.66]])add(sph(r,18),cm,a,b,c,g,false).receiveShadow=false;bake(g);cs.push({g,x,z,y,v:.12+Math.abs(x*7%3)*.05});return g};
 for(let i=0;i<30;i++)puff((i*5.7%26)-13,8+i*2.9+(i%3),-19-i%4*4,1+i%3*.45);
 // 별과 달
 const st=new T.InstancedMesh(new T.OctahedronGeometry(.14),glow('#fff3c0'),90),m=new T.Matrix4();for(let i=0;i<90;i++){const k=.5+i%4*.35;st.setMatrixAt(i,m.makeScale(k,k,k).setPosition((i*13.7%64)-32,34+i*.9%80,-40))}S.add(st);add(sph(3,36),glow('#fff2c4'),-7,50,-36,S,false);
 // 탑 둘레를 맴도는 작은 새
 const birds=['#5fa8f0','#ffcf3a','#ff8f9c','#7fd07a'].map((c,i)=>{const g=group(),b=wet(c,.45,.4),w=wet('#fffdf6',.5,.3);add(sph(.34,18),b,0,0,0,g,false).scale.set(1,.95,1.2);add(sph(.2,14),w,0,-.1,.12,g,false).scale.set(1.1,.9,1.2);add(new T.ConeGeometry(.09,.22,10),wet('#ff9d2e',.4),0,.02,.48,g,false).rotation.x=Math.PI/2;for(const s of[-1,1])add(sph(.055,10),glow('#2b1512'),s*.17,.11,.32,g,false);add(rbox(.2,.05,.36,.02),b,0,.04,-.46,g,false);const wing=[-1,1].map(s=>{const h=group(s*.26,.06,0,g);add(sph(.3,12),b,s*.24,0,-.02,h,false).scale.set(1,.16,.62);return h});g.traverse(o=>o.receiveShadow=false);return{g,wing,i}});
 // 친구들이 탄 열기구. 탑이 창문보다 높아지면 떠올라 옆에서 구경한다
 const air=group(0,-40,0);{const r=wet('#ff6f61',.4,.6),q=wet('#fff4dc',.4,.6);for(let i=0;i<12;i++)add(new T.SphereGeometry(2.1,8,24,i/12*6.2832,6.2832/12,0,2.5),i%2?r:q,0,4.5,0,air,false);add(lathe0([[.95,0],[1.05,.1],[1.12,.95],[1.2,1.05],[1.08,1.05],[1,.2],[0,.15]]),food('#b9793f',{roughness:.8,side:2}),0,0,0,air,false);for(let i=0;i<4;i++){const a=i*1.571+.78,l=add(cyl(.03,.03,1.9,6),'#7a4a2a',Math.cos(a)*1.1,1.9,Math.sin(a)*1.1,air,false);l.rotation.set(Math.sin(a)*-.06,0,Math.cos(a)*.06)}air.traverse(o=>o.receiveShadow=false);bake(air)}
 function lathe0(q){return new T.LatheGeometry(q.map(p=>new T.Vector2(...p)),36)}
 const A=createCrowd(G,[['egg',-.42,.55,.25,.5,.62],['tofu',.5,.5,.2,.4,.55]],{p:air,shadow:false}),B=G.mp?null:createCrowd(G,[['tteok',3.1,-.5,-4.6,-.5,.72],['mandu',-4,-.5,2,.9,.6],['kimbap',4.9,-.5,-3.6,-.8,.62]],{shadow:!!L});
 G.crowd={cheer(k){A.cheer(k);B?.cheer(k)},gasp(){A.gasp();B?.gasp()},live(dt){A.live(dt);B?.live(dt)}};let ay=-40;
 return dt=>{const t=G.calm?0:G.clock,y=H0(),on=y>4.5&&G.mode=='play';for(const c of cs)c.g.position.x=((c.x+t*c.v+18)%36+36)%36-18;birds.forEach(({g,wing},i)=>{const a=t*(.45+i*.06)+i*1.7,R=5.2+i*.9;g.position.set(Math.cos(a)*R-1.5,Math.max(7.5,y)+1.2+i*.7+Math.sin(t*2+i)*.35,-6+Math.sin(a)*R*.55);g.rotation.y=-a;g.visible=y>3.2;const f=Math.sin(t*13+i*2)*.75;wing[0].rotation.z=-f;wing[1].rotation.z=f});ay+=((on?y-2.6:-14)-ay)*Math.min(1,dt*1.1);air.visible=ay>-12;air.position.set(-4.9+Math.sin(t*.5)*.25,ay+Math.sin(t*1.2)*.18,-5.2);air.rotation.y=.25+Math.sin(t*.4)*.12}}
const pancakeGeo=(r,lo)=>{if(L){const N=lo?6:9;const e=Math.min(.2,r*.3),q=[[0,0]];for(let i=0;i<=N;i++){const a=(i/N-.5)*Math.PI;q.push([r-e+e*Math.pow(Math.cos(a),.75),H/2+H/2*Math.sin(a)])}q[q.length-1][1]=H;const g=new T.LatheGeometry(q.map(p=>new T.Vector2(Math.max(0,p[0]||0),p[1])),lo?32:60),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setY(i,Math.min(.995,p.getY(i)/H));return g}const e=Math.min(.14,r*.3);return new T.LatheGeometry([[0,0],[r-e,0],[r-.03,.07],[r,H*.5],[r-.03,H-.08],[r-e,H],[0,H]].map(p=>new T.Vector2(...p)),44)};
// 스킨의 색: 옆면, 잘린 면, 윗면 세 가지, 시럽. 구운 무늬는 빼고 결만 남긴다
const paintOf=id=>{const o=outfit(id,false),c=o&&((m,k)=>{if(!m)return;m=m.clone();m.map=null;m.color.set(k);m.emissive.set('#000');return m}),a=o&&o.dye('#ffdf9c');return a?{side:c(side,a),crust:c(crust,a),tops:[o.dye('#cc7c30'),a,o.dye('#cc7c30')].map((k,i)=>c(tops[i],k)),sauce:c(syM,o.dye('#a34a0c'))}:{side,crust,tops,sauce:syM}};
const worn=dressed('pancake'),mine=paintOf(worn),candle=outfit(worn);if(candle){S.add(candle.root);candle.head.position.y=-.32}
function cake(r,i,lo,M=mine){const{side,tops}=M,g=group(),m=add(pancakeGeo(r,lo),side,0,0,0,g);const t=add(L?topGeo(Math.max(.05,r-Math.min(.2,r*.3)*.55),lo):cyl(Math.max(.05,r-.07),Math.max(.05,r-.07),.03,44),tops[i%3],0,L?H-.004:H,0,g,false);if(L){t.receiveShadow=true;t.rotation.y=i*2.1;m.rotation.y=i*1.3}return g}
const free=g=>{S.remove(g);g.traverse(o=>o.geometry?.dispose())};
let jobs=[],gust=[];
let st=[],cur=null,r=R0,cx=0,cz=0,axis=0,phase=0,combo=0,n=0,perf=0,bits=[],lost=null,sq=0,dropLock=0;
const fc=G.face(S,0,1.15);
const H0=()=>st.length*H-.34;
// 특별한 장: 다음에 나올 팬케이크 한 장에 얹혀서 나온다
const choc=L?L.gloss('#4a2412',{roughness:.35,clearcoat:.6}):mat('#4a2412'),bery=topBerry?.[0]||mat('#ff3d52',{roughness:.3}),chipG=new T.ConeGeometry(.13,.2,10),beryG=topBerry?.[1]||new T.ConeGeometry(.2,.34,12);
function next(){const g=cake(r,n);axis=n%2;phase=-1;cur={g,s:-3.7,d:1,sp:G.tut?null:jobs.shift()};const k=cur.sp;if(!k)return;const b=cur.b=G.badge(k,1.5);b.position.y=1.75;g.add(b);top3(g,k)}
function top3(g,k){for(let i=0;i<7;i++){const a=i*2.4,q=Math.sqrt(i/7)*r*.75,p=[Math.cos(a)*q,H+.08,Math.sin(a)*q];if(k=='choco')add(chipG,choc,...p,g);if(k=='berry')add(beryG,bery,...p,g).rotation.x=Math.PI;}if(k=='syrup')add(cyl(r*.8,r*.8,.05,40),syM,0,H+.02,0,g)}
// 특별한 장을 무사히 쌓았다
function bonus(k,y){if(k=='choco'){G.score+=50;G.say(tr('초코칩! +50'))}if(k=='berry'){r=Math.min(R0,r+.45);G.say(tr('탑이 커졌다!'))}G.spray(cx,y+.5,cz,16,k=='choco'?'#5a2f1a':k=='berry'?'#ff4d5e':'#ffd34d',5,y);G.items.take(k)}
function place(){if(!cur||dropLock>0)return;const p=axis?'z':'x',c=axis?cz:cx,off=cur.s,d=Math.abs(off),tol=G.tut?.3:.14/Math.sqrt(G.D.sp),y=H0();
 // 팬케이크의 가운데가 탑 밖으로 나가 있으면 떨어진다. 끝만 살짝 걸친 것은 쌓이지 않는다(시럽이 있어도 같다). 화면 밖에서 마구 눌러 쌓는 일을 막는다
 if(d>=r*1.15||r-d/2<.28){if(G.tut){free(cur.g);G.failed=true;next();return}lost=cur;lost.vy=0;lost.y=y;cur=null;sfx.bad();G.shake=.4;setMiss=.7;return}
 const sp=cur.sp,glue=d>=tol&&!G.tut&&G.items.use('syrup');free(cur.g);n++;const old=r;
 if(glue){G.say(tr('착! +20'));sfx.plop();G.score+=20;G.spray(cx,y+.3,cz,12,'#a34a0c',4,y)}
 else if(d<tol){combo++;perf++;if(combo>=3)r=Math.min(R0,r+.13);G.say(combo>1?tr`퍼펙트 x${combo}`:tr('퍼펙트!'));sfx.good();if(!G.tut)G.score+=20+Math.min(combo,8)*10;G.spray(cx,y+.3,cz,12,'#ffe08a',5,y)}
 else{combo=0;r=old-d/2;const nc=c+off/2;
  // 새 팬케이크에서 겹친 원을 뺀 초승달 조각이 떨어진다
  const s=new T.Shape();s.absarc(0,0,old,0,6.2831,false);const h=new T.Path(),m=-off/2;h.absarc(axis?0:m,axis?-m:0,r*.992,0,6.2831,true);s.holes.push(h);
  const b=add(new T.ExtrudeGeometry(s,{depth:H*.9,bevelEnabled:false,curveSegments:30}),L?[mine.tops[n%3],mine.crust]:mine.tops[n%3],axis?cx:c+off,y,axis?c+off:cz);b.rotation.x=-Math.PI/2;if(L){const p=b.geometry.attributes.position,u=b.geometry.attributes.uv,N=b.geometry.attributes.normal;for(let i=0;i<p.count;i++)Math.abs(N.getZ(i))>.5?u.setXY(i,.5+p.getX(i)/old/2.02,.5+p.getY(i)/old/2.02):u.setXY(i,Math.atan2(p.getY(i),p.getX(i))/6.2832,p.getZ(i)/H)}bits.push({m:b,v:0,s:Math.sign(off),a:axis,l:2});
  if(axis)cz=nc;else cx=nc;sfx.thud();if(!G.tut)G.score+=10}
 if(sp)bonus(sp,y);
 const g=cake(r,n);if(sp=='choco'||sp=='berry')top3(g,sp);g.position.set(cx,y,cz);st.push(g);sq=.3;dropLock=.12;next()}
let setMiss=0;
// 엔딩: 버터와 시럽
const butter=add(rbox(.8,.35,.8,.1),L?L.gloss('#ffe25e',{roughness:.35,clearcoat:.5,emissive:'#b88400',emissiveIntensity:.4}):mat('#ffe45c',{roughness:.3})),pool=add(L?poolGeo():cyl(1,1,.07,40),mine.sauce),drips=[...Array(9)].map((_,i)=>{const g=group(),w=L?.75+i*5%4*.16:1;add(L?cyl(.19*w,.1*w,1,20):cyl(.12,.12,1,12),mine.sauce,0,-.5,0,g);const b=add(sph(L?.155*w:.17,L?24:14),mine.sauce,0,-1,0,g);if(L){b.scale.y=1.35;add(sph(.2*w,20),mine.sauce,-.02,0,0,g).scale.set(1.1,.45,1.1);g.scale.x=.62;g.rotation.y=-(i/9*6.283+.25)}g.userData.b=b;return g});
let topR=1,topY=0;
// 가장자리가 동그랗게 맺힌 시럽 웅덩이
function poolGeo(){const g=new T.LatheGeometry([[1,-.01],[1.02,.02],[1,.055],[.95,.075],[.85,.08],[0,.08]].map(q=>new T.Vector2(...q)),96),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x),k=1-.035*(1-Math.cos((a-.25)*9));p.setX(i,x*k);p.setZ(i,z*k)}g.computeVertexNormals();return g}
// 친구의 탑은 뒤쪽에 작게 쌓인다
const K=.5;G.ghosts((p,i)=>{const s=[-2.4,2.4,0,-1.2,1.2,3.6,-3.6][i],b=[0,0,0,2.4,2.4,2.4,2.4][i],g=group(-3.3+s*.84-b*.54,0,-5.2-s*.54-b*.84);g.scale.set(K,1,K);mug.visible=false;G.plate(3.3,p.color,g).position.y=-.46;let L=[],mv=null,mr=0;const tint=G.look?G.look.food({color:new T.Color('#fff').lerp(new T.Color(p.color),.35),map:side.map}):mat(new T.Color('#ffe0a0').lerp(new T.Color(p.color),.3)),look=paintOf(p.suit('pancake')),mk=(r,k)=>{const c=cake(r,k,true,look);if(look.side==side)c.children[0].material=tint;g.add(c);return c};
 for(let k=0;k<2;k++){const c=mk(R0,k);c.position.y=k*H-.34;L.push(c)}
 return{g,solid:true,stay:true,v0:[0,R0,0,0,-3.7],get h(){return L.length*H-.34},tag(t){t.position.set(g.position.x,Math.max(this.r.h+1.3,(G.out?0:H0())-1.5),g.position.z)},
  draw(v){const n=Math.floor(v[0]+.01);while(L.length-2<n){const c=mk(v[1],L.length);c.position.set(v[2],L.length*H-.34,v[3]);L.push(c)}
   if(mr!=n+1){if(mv){g.remove(mv);mv.traverse(o=>o.geometry?.dispose())}mr=n+1;mv=mk(v[1],n)}const z=n%2;mv.visible=!G.mp.isOut(p.slot);mv.position.set(v[2]+(z?0:v[4]),L.length*H-.22,v[3]+(z?v[4]:0))}}},1.1);
// 좁은 화면에서는 더 물러나서, 끝에서 끝까지 움직이는 팬케이크가 늘 보인다
const away=()=>cl(1.15*innerHeight/innerWidth,1,2.3);const seat=()=>{const l=G.out&&G.rivals.of(G.mp.leader());return l?[l.g.position.x,l.r.h,l.g.position.z]:null};
fc.mine=true;return{far:()=>n/25,time:()=>n,hero:()=>[cx,H0()-.3,cz+.6,.25,5],
 items:Object.fromEntries([...['syrup','choco','berry','powder'].map(k=>[k,{spawn(){jobs.push(k)}}]),['wind',{start(){leaves.forEach((m,i)=>m.userData.x=-9-i*1.6)},end(){leaves.forEach(m=>m.position.y=-50)}}]]),
 reset(){jobs=[];st.forEach(free);st=[];bits.forEach(b=>S.remove(b.m));bits=[];if(cur)free(cur.g);if(lost)free(lost.g);cur=lost=null;r=R0;cx=cz=0;n=combo=perf=0;setMiss=0;sq=0;dropLock=.35;[butter,pool,...drips].forEach(m=>m.visible=false);for(let i=0;i<2;i++){const g=cake(R0,i);g.position.y=H0();st.push(g)}next();fc.g.visible=true;this.sway(0)},
 sway(dt){{const e=G.mode=='end'||G.mode=='over',y=H0();G.lift=y*(e?.5:1);L?.reach(e?Math.max(1.25,y*.075+.5):1)}if(cur){const v=(G.tut?2.2:Math.min(8.5,G.D.slide.from+n*G.D.slide.grow))*(G.items?.active('wind')?1+.6*Math.sin(G.clock*4.2):1)*(G.items?.active('powder')?1.7:1);if(cur.b)cur.b.position.y=1.75+Math.sin(G.clock*5)*.1;cur.s+=cur.d*v*dt;if(cur.s>3.7){cur.s=3.7;cur.d=-1}if(cur.s<-3.7){cur.s=-3.7;cur.d=1}cur.g.position.set(cx+(axis?0:cur.s),H0()+.12,cz+(axis?cur.s:0))}
  if(G.items?.active('wind')){const y=H0();leaves.forEach((m,i)=>{m.userData.x+=dt*(9+Math.sin(G.clock*4.2)*6);if(m.userData.x>9)m.userData.x-=19;m.position.set(m.userData.x,y+.6+i%5*.7+Math.sin(G.clock*3+i)*.3,(i%4-1)*1.6);m.rotation.set(G.clock*4+i,G.clock*3,i)})}
  sq*=Math.exp(-dt*9);dropLock-=dt;st.slice(-4).forEach((g,i,a)=>g.scale.y=1-sq*.5*(i+1)/a.length*Math.cos(sq*20));
  const f=st.length-1,g=st[f];fc.g.position.set(cx,g.position.y+H*.5+.02,cz+r+.0);fc.g.scale.setScalar(cl(r*.55,.25,1));fc.mood(cur&&Math.abs(cur.s)<1.3?1:0);
  // 생일 초는 늘 맨 위에 꽂혀 있다
  if(candle){const a=cur?.g||g,k=cl(r/1.15,.3,1.3);candle.root.visible=a.visible!==false&&!cur?.sp;candle.root.position.set(a.position.x,a.position.y+H,a.position.z);candle.root.scale.setScalar(k)}
  for(const b of bits){b.v-=18*dt;b.m.position.y+=b.v*dt;b.m.position[b.a?'z':'x']+=b.s*1.8*dt;b.m.rotation[b.a?'x':'y']+=b.s*1.6*dt;b.l-=dt;if(b.l<=0){S.remove(b.m);b.m.geometry.dispose()}}bits=bits.filter(b=>b.l>0);
  if(lost){lost.vy-=18*dt;lost.g.position.y+=lost.vy*dt;lost.g.rotation[axis?'x':'z']+=2*dt*(axis?1:-1)*Math.sign(lost.s)}},
 idle(dt){this.sway(dt*.6)},tap(){if(G.mode=='play')place()},
 net:()=>[n,r,cx,cz,cur?cur.s:0],
 step(dt){this.sway(dt);if(setMiss>0&&(setMiss-=dt)<=0)G.end()},
 endStart(){if(cur){free(cur.g);cur=null}topR=r;topY=H0();G.say(tr('버터 올리고...'))},
 ending(t,dt){this.sway(dt);fc.mood(t>1.6?2:1);const u=seg(t,.7,1.15),b=ease(seg(t,1.3,2));butter.visible=t>.7;butter.scale.setScalar(cl(topR*.75,.3,1));butter.position.set(cx,topY+.24+(1-u*u)*5,cz);butter.rotation.y=.5;
  pool.visible=b>0;pool.scale.set(topR*.92*b+.01,1,topR*.92*b+.01);pool.position.set(cx,topY+.05,cz);
  drips.forEach((g,i)=>{const a=i/9*6.283+.25,s=cl(topR/1.5,.3,1),l=ease(seg(t,1.8+i%3*.12,3.1))*Math.min(topY*.75+.3,(.7+(i*7%5)*.42)*(1+Math.min(topY,7)*.12)*(.35+s*.65));g.visible=l>.02&&(topR>.8||i%2==0);g.scale.set((L?.62:1)*s,1,s);g.position.set(cx+Math.cos(a)*(topR+.02),topY+.06,cz+Math.sin(a)*(topR+.02));g.children[0].scale.y=l;g.children[0].position.y=-l/2;g.userData.b.position.y=-l;g.userData.b.scale.y=(L?1.35:1)*s});
  if(t>1.15&&this.b!=G.t){this.b=G.t;sfx.plop();sq=.25}if(t>2.9&&this.w!=G.t){this.w=G.t;sfx.win();G.say(tr`팬케이크 ${n}층 완성!`)}},
 camera(m){const w=G.wide,y=H0();if(m=='end'||m=='over'){const d=Math.max(5.6,topY*1.15+3.6)*Math.min(w,1.7);return[d*.45,topY*.55+d*.42,d*.95,0,topY*.5+(m=='over'&&innerWidth<800?Math.max(0,topY-6)*.3:0),0]}const q=seat();if(q)return[q[0]+3.2*w,q[1]+3.4*w,q[2]+5*w,q[0],q[1]-.8,q[2]];if(m=='play'||m=='pause'){const k=away();return[cx+4.2*k,y+4.3*k,cz+6.6*k,cx,y-.9,cz]}return[4.2*w,y+4.3*w,6.6*w,0,y-.9,0]},
 status:()=>tr`${n}층`,stat:()=>tr`${n}층, 퍼펙트 ${perf}번`,get cur(){return cur},
 bot(){return{tap:cur&&dropLock<=0&&Math.abs(cur.s+cur.d*rnd(-.42,.42))<.1}},
 tut:[{text:tr('움직이는 팬케이크가 탑 위에 왔을 때 화면을 톡(또는 스페이스) 눌러 보세요.'),hand:'tap',begin(){this.n=n},done(){return G.failed?'retry':n>this.n}},
  {text:tr('어긋나면 잘려서 작아져요. 정확히 맞춰서 두 번 더 쌓아 보세요.'),hand:'tap',begin(){this.n=n},done(){return G.failed?'retry':n>=this.n+2}}]};
});
