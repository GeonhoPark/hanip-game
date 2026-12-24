import {createGame,cl,rnd,seg,ease,T} from '../../js/kit.js';
const def={id:'kimbap',title:'김밥 말이 런',bg:'#0f6e63',ground:'#c9b070',multi:{limit:90},lives:3,life:['#fffdf5','#d9e6cf','50%'],endLen:4.6,camSpeed:9,bass:[110,0,110,165,0,147,0,131],
 how:['좌우로 움직여 재료를 모아요.','다섯 가지를 다 모으면 김밥 한 줄!','고추, 와사비, 칼은 피하세요.'],
 ranks:[[0,'꼬마김밥'],[800,'야채김밥'],[2200,'참치김밥'],[4500,'돈가스김밥'],[8000,'왕김밥'],[13000,'전설의 김밥 장인']]};
const KIND=[['당근','#ff8a2b'],['단무지','#ffdc3a'],['시금치','#3f9b3f'],['햄','#ff9aa8'],['우엉','#a8703c']];
export const mount=(root,env)=>createGame(root,env,def,G=>{
const {S,add,group,mat,box,cyl,sph,rbox,tex,sfx}=G;
const mt=tex(256,256,g=>{g.fillStyle='#d9b765';g.fillRect(0,0,256,256);for(let i=0;i<8;i++){g.fillStyle=i%2?'#e6c879':'#dcbc69';g.fillRect(0,i*32+2,256,27);g.fillStyle='#fff3';g.fillRect(0,i*32+5,256,4)}g.fillStyle='#8a5b2a';g.fillRect(58,0,5,256);g.fillRect(193,0,5,256)},1,14);
const road=add(new T.PlaneGeometry(7,60),mat('#fff',{map:mt}),0,0,-20,S,false);road.rotation.x=-Math.PI/2;add(box(7.3,.5,60),'#a9793a',0,-.27,-20,S,false);
const tb=add(new T.PlaneGeometry(120,90),'#12897a',0,-.6,-30,S,false);tb.rotation.x=-Math.PI/2;
// 양옆을 지나가는 접시와 잔
const side=[...Array(10)].map((_,i)=>{const g=group((i%2?1:-1)*rnd(5.6,7.5),-.55,-i*6);if(i%3==0){add(cyl(.9,.7,1.3),'#fffaf0',0,.65,0,g);add(cyl(.8,.8,.05),'#c98a2e',0,1.28,0,g)}else{const p=G.plate(1.5,i%3==1?'#fffaf0':'#ffc62e',g);for(let k=0;k<3;k++){const c=add(cyl(.42,.42,.4),['#1d3527','#fff','#fff'][0],Math.cos(k*2.1)*.55,.35,Math.sin(k*2.1)*.55,g);add(cyl(.34,.34,.42),'#fffdf5',c.position.x,.36,c.position.z,g);add(cyl(.12,.12,.44),KIND[(i+k)%5][1],c.position.x,.37,c.position.z,g)}}return g});
let got=[],all=[],rolls=0,n=0;
const cap=tex(256,256,()=>{});
function draw(list){cap.redraw(g=>{g.fillStyle='#16291d';g.fillRect(0,0,256,256);g.fillStyle='#fffdf5';g.beginPath();g.arc(128,128,112,0,7);g.fill();g.fillStyle='#e9e2d0';for(let i=0;i<46;i++){const a=i*2.4,r=18+i*2;g.beginPath();g.ellipse(128+Math.cos(a)*r,128+Math.sin(a)*r,8,4,a,0,7);g.fill()}
 const L=list.slice(-9);L.forEach((k,i)=>{const a=i/L.length*6.283,r=L.length<2?0:L.length>5?52:38;g.fillStyle=KIND[k][1];g.strokeStyle='#2b151255';g.lineWidth=4;g.beginPath();g.roundRect(128+Math.cos(a)*r-21,128+Math.sin(a)*r-21,42,42,k==2?20:9);g.fill();g.stroke()})})}
const gold=new T.Color('#ffc53d'),nori=mat('#1d3527',{roughness:.5}),capM=mat('#fff',{map:cap}),roll=(r,h)=>{const c=cyl(r,r,h,36);c.rotateZ(Math.PI/2);return c};
const me=group(0,.6,0),spin=group(0,0,0,me),body=add(roll(.6,1.5),[nori,capM,capM],0,0,0,spin);
[-.35,0,.35].forEach(x=>{const b=add(roll(.612,.05),'#35553f',x,0,0,spin,false)});add(box(1.5,.05,.12),'#35553f',0,.6,0,spin,false);
const fc=G.face(me,.62,.85,.05);
const P={x:0,tx:0,inv:0,sq:0};
// 참기름 질주: dash 0~1로 부드럽게 붙고 떨어진다. 함께 하기에서는 길이 모두 같아야 해서 실제 속도 대신 느낌만 빨라진다
let dash=0,broke=0,gift=[],puff=0,traps=0,mid=0,gap=8,big=false;const lines=[...Array(16)].map((_,i)=>{const m=add(box(.07,.07,3.2),G.glow('#fff3c4',{transparent:true,opacity:0}),(i%2?1:-1)*rnd(1.2,4.6),rnd(.3,3.4),-i*3.4,S,false);m.visible=false;return m});
let obs=[],dist=0,nextD=0,speed=8,tutSpawn=null;
const geoS=rbox(1.3,.34,.34,.08),leaf=sph(.3,12),chil=new T.ConeGeometry(.36,1.5,14),wasG=sph(.7,18);
const bl=(()=>{const s=new T.Shape([[-1.05,0],[1.05,0],[1.05,1.3],[-1.05,1.3]].map(p=>new T.Vector2(...p)));return new T.ExtrudeGeometry(s,{depth:.09,bevelEnabled:false})})();
const M={};['#d3271a','#4f9438','#8cc63f','#cfd6de','#2b1512',...KIND.map(k=>k[1])].forEach(c=>M[c]=mat(c,{roughness:.4}));
// 참기름 병
const oil=(()=>{const g=new T.Group(),gl=mat('#a4540f',{roughness:.15,emissive:'#7a3a00',emissiveIntensity:.45}),lab=tex(256,128,g=>{g.fillStyle='#fff0c9';g.fillRect(0,0,256,128);g.fillStyle='#e3301d';g.font='54px Jua,sans-serif';g.textAlign='center';g.fillText('참기름',128,84)});
 add(new T.LatheGeometry([[0,0],[.42,0],[.46,.06],[.46,.85],[.4,1.02],[.17,1.2],[.15,1.5],[0,1.5]].map(p=>new T.Vector2(...p)),28),gl,0,0,0,g);const l=add(cyl(.472,.472,.5,32),mat('#fff',{map:lab}),0,.5,0,g,false);l.rotation.y=Math.PI;add(cyl(.2,.2,.24,20),'#ffcf33',0,1.55,0,g);g.scale.setScalar(1.15);return g})();
const shine=new T.CircleGeometry(1.15,36),shineM=G.glow('#ffd75e',{transparent:true,opacity:.6,depthWrite:false});
function spawn(ty,x,k,z=-46){const g=group(x,0,z),o={ty,x,k,g,z,done:false};
 if(ty=='oil'){o.b=oil.clone();g.add(o.b);const s=add(shine,shineM,0,.03,0,g,false);s.rotation.x=-Math.PI/2}
 if(ty=='food'){const c=M[KIND[k][1]];if(k==2)for(let i=0;i<5;i++){const l=add(leaf,c,(i-2)*.27,.65+(i%2)*.12,0,g);l.scale.set(.8,.6,1)}else add(geoS,c,0,.7,0,g)}
 if(ty=='chili')for(let i=0;i<3;i++){const c=add(chil,M['#d3271a'],(i-1)*.5,.72,(i%2)*.2,g);c.rotation.z=(1-i)*.2;add(cyl(.1,.14,.25,8),M['#4f9438'],(i-1)*.5,.02,(i%2)*.2,g)}
 if(ty=='was'){const w=add(wasG,M['#8cc63f'],0,.35,0,g);w.scale.set(1.15,.9,1);add(sph(.4,14),M['#8cc63f'],.1,.95,0,g)}
 if(ty=='gift'){o.b=G.badge(k,1.9);o.b.position.y=1.1;g.add(o.b)}
 // 큰 칼: 두 칸을 막고 계속 내리친다
 if(ty=='big'){o.b=group(0,2,0,g);const q=add(bl,M['#cfd6de'],0,0,0,o.b);q.scale.set(1.9,1.7,1.6);const h=add(cyl(.2,.24,1.5,10),M['#2b1512'],Math.sign(x)*2.7,1.7,.05,o.b);h.rotation.z=Math.PI/2;add(box(4,.02,.35),G.glow('#ff1f0f'),0,.02,0,g,false);o.ph=0}
 if(ty=='knife'){o.b=group(0,2,0,g);add(bl,M['#cfd6de'],0,0,0,o.b);const h=add(cyl(.14,.16,1.1,10),M['#2b1512'],1.6,1.1,.05,o.b);h.rotation.z=Math.PI/2;o.ph=G.rnd(0,3);const mk=add(box(2.1,.02,.2),G.glow('#ff1f0f'),0,.02,0,g,false)}
 obs.push(o);return o}
const nice=o=>o.ty=='food'||o.ty=='oil'||o.ty=='gift';
const kill=o=>S.remove(o.g);
let rowN=0;
function row(){gap=Math.max(8,7+speed*.28);mid=1;
 if(G.items.active('rain')){gap=3.6;mid=0;for(const x of[-2.1,0,2.1])spawn('food',x,Math.floor(G.rnd(0,5)));return}
 if(big){big=false;gap=11;mid=0;const s=G.rand()<.5?1:-1;spawn('big',s*1.1,0);spawn('food',-s*2.1,Math.floor(G.rnd(0,5)));return}
 const L=[-2.1,0,2.1];for(let i=2;i;i--){const j=Math.floor(G.rand()*(i+1));[L[i],L[j]]=[L[j],L[i]]}const h=G.t<6?1:G.rand()<Math.min(.7,.25+G.t*.008)?2:1,miss=G.mp?[rowN++%5]:[0,1,2,3,4].filter(k=>!got.includes(k)),r=G.rand();
 const k=miss.length&&G.rand()<.6?miss[Math.floor(G.rand()*miss.length)]:Math.floor(G.rnd(0,5));const it=gift.shift();if(it=='oil')spawn('oil',L[0],0);else if(it)spawn('gift',L[0],it);else spawn('food',L[0],k);
 for(let i=0;i<h;i++)if(i||r<.85)spawn(G.t>15&&G.rand()<.35?'knife':G.rand()<.5?'chili':'was',L[i+1])}
const glowUp=k=>{nori.emissive.set('#ffb21f').multiplyScalar(k*.75);nori.color.set('#1d3527').lerp(gold,k);lines.forEach(l=>{l.visible=k>.05;l.material.opacity=k*.75})};
const smash=o=>{o.done=true;broke++;const p=Math.min(50,5+broke*5);if(!G.tut)G.score+=p;G.say('+'+p);o.fly={x:(o.x-P.x||rnd(-1,1))*3+rnd(-2,2),y:rnd(8,12),z:-rnd(10,20),r:rnd(-9,9)};G.shake=Math.max(G.shake,.22);sfx.thud();G.tone(300+Math.min(broke,10)*70,700+Math.min(broke,10)*90,.14,.25,'triangle');G.spray(o.x,.8,0,14,o.ty=='was'?'#8cc63f':o.ty=='chili'?'#ff5a3d':'#ffe08a',7)};
const slots=()=>G.extra('<div class="slots">'+KIND.map((k,i)=>`<b style="--c:${k[1]}"${got.includes(i)?' class="on"':''}>${k[0]}</b>`).join('')+'</div>');
// 엔딩
const fin=group(),board=add(rbox(8,.4,4.4,.15),'#e2ad64',0,.2,0,fin),dish=G.plate(3.1,'#fffaf0',fin);dish.position.y=.42;
const sl=[...Array(7)].map((_,i)=>add(roll(.95,.5),[nori,capM,capM],0,0,0,fin));
const kn=group(0,0,0,fin);{const b=add(bl,'#cfd6de',0,0,0,kn);b.rotation.y=Math.PI/2;b.scale.set(1.5,1.2,1);const h=add(cyl(.17,.2,1.5,12),'#2b1512',.05,1.2,2.2,kn);h.rotation.x=Math.PI/2}
let cuts=0;
G.ghosts((p,i)=>{const g=group(0,.6,0),s=group(0,0,0,g);add(roll(.6,1.5),[mat('#1d3527',{roughness:.5}),mat('#fffdf5'),mat('#fffdf5')],0,0,0,s);add(box(1.5,.05,.12),'#35553f',0,.6,0,s);G.face(g,.62,.85,.05);const skin=s.children[0];let x=0,base;return{g,top:1.35+i%4*.45,v0:[0,0,0],draw(v,dt){const q=cl(v[2]||0,0,1);const sk=skin.material[0];base??=sk.color.clone();sk.emissive.set('#ffb21f').multiplyScalar(q*.8);sk.color.copy(base).lerp(gold,q);const k=(1+Math.min(v[1],20)*.012)*(.97-i*.012);g.scale.setScalar(k);g.position.set(v[0],.6*k,0);g.rotation.z=cl((x-v[0])*1.6,-.4,.4);x=v[0];if(G.mp.time()>0)s.rotation.x-=speed*dt/.6}}},.8);
return{
 reset(){obs.forEach(kill);obs=[];got=[];all=[];rolls=n=0;dist=0;nextD=0;speed=8*G.D.sp;Object.assign(P,{x:0,tx:0,inv:0,sq:0});draw([]);slots();dash=broke=traps=0;gift=[];big=false;glowUp(0);me.visible=true;me.scale.setScalar(1);fin.visible=false;road.visible=true;tutSpawn=null},
 idle(dt){this.scroll(5*dt);P.x=Math.sin(G.clock)*1.4;me.position.set(P.x,.6,0);spin.rotation.x-=8*dt;fc.mood(0)},
 scroll(d){mt.offset.y=(mt.offset.y+d*14/60)%1;side.forEach(g=>{g.position.z+=d;if(g.position.z>10)g.position.z-=60})},
 net:()=>[P.x,n,dash],
 items:{rain:{start(){nextD=Math.min(nextD,2)},end(){big=true;if(!G.out)G.say('큰 칼 조심!')}},trap:{spawn(){gift.push('trap')},start(){traps=3}},oil:{spawn(){gift.push('oil')},start(){broke=0;P.sq=.4},end(){P.inv=Math.max(P.inv,1.1)}}},
 step(dt){if(G.out){P.inv=9;const v=G.mp.sample(G.mp.leader());if(v)P.tx=v[0]}speed=G.tut?7:Math.min(20,(8.5+G.t*.085)*G.D.sp);const D=G.items.active('oil');dash+=((D?1:0)-dash)*Math.min(1,dt*(D?9:5));if(dash<.01)dash=0;glowUp(dash*(.8+.2*Math.sin(G.clock*22)));if(!G.mp)speed*=1+dash*.8;const d=speed*dt;dist+=d;this.scroll(d);P.inv-=dt;
  if(dash){for(const l of lines){l.position.z+=(speed+26)*dt;if(l.position.z>8){l.position.z-=54;l.position.x=P.x+(Math.random()<.5?-1:1)*rnd(1.3,4.6)}}if(D&&(puff-=dt)<0){puff=.045;G.spray(P.x+rnd(-.6,.6),.3,.7,2,'#ffd34d',3)}}
  if(!G.out)P.tx=cl(P.tx+G.mx*9+G.ax*8.5*dt,-2.6,2.6);G.mx=0;const px=P.x;P.x+=(P.tx-P.x)*Math.min(1,dt*16);
  if(!G.tut&&(nextD-=d)<=0){row();nextD=gap}
  // 친구가 보낸 와사비는 줄과 줄 사이, 지금 내가 있는 칸에 떨어진다
  if(traps&&mid&&!G.out&&nextD<gap/2){mid=0;traps--;spawn('was',[-2.1,0,2.1].sort((a,b)=>Math.abs(a-P.x)-Math.abs(b-P.x))[0],0)}
  const grow=1+Math.min(n,20)*.012;P.sq*=Math.exp(-dt*7);me.scale.set(grow*(1+P.sq),grow*(1-P.sq),grow);me.position.set(P.x,.6*grow,0);me.rotation.z=(px-P.x)*1.6;me.rotation.y=-(P.x-px)*2.5;spin.rotation.x-=d/.6;me.visible=!G.out&&!(P.inv>0&&!D&&Math.sin(G.clock*38)<-.2);
  let near=false;
  for(const o of obs){if(o.fly){const f=o.fly,p=o.g.position;f.y-=26*dt;p.x+=f.x*dt;p.y+=f.y*dt;p.z+=f.z*dt;o.g.rotation.x+=f.r*dt;o.g.rotation.z+=f.r*dt;o.z=p.y<-4?99:0;continue}
   o.z+=d;o.g.position.z=o.z;if(o.ty=='gift')o.b.position.y=1.1+Math.sin(G.clock*5)*.12;if(o.ty=='oil'){o.b.rotation.y=Math.sin(G.clock*2.5)*.5;o.b.position.y=.25+Math.sin(G.clock*5)*.12}
   if(D&&!G.out&&!o.done&&!nice(o)&&Math.abs(o.z)<1.1+d&&Math.abs(o.x-P.x)<(o.ty=='big'?4:2.4)){smash(o);continue}if(o.ty=='food'){o.g.rotation.y+=dt*2.5;o.g.position.y=Math.sin(G.clock*5+o.x)*.1}
   if(o.ty=='knife'||o.ty=='big'){const u=(G.clock*1.1*G.D.sp+o.ph)%1.5;o.b.position.y=u<.8?2.1:u<.9?2.1*(1-(u-.8)*10):u<1.1?0:2.1*(u-1.1)/.4}
   if(o.z>-9&&!nice(o)&&Math.abs(o.x-P.x)<1.5&&o.z<0)near=true;
   if(!G.out&&!o.done&&Math.abs(o.z)<.75&&Math.abs(o.x-P.x)<(nice(o)?D?2.4:1.35:o.ty=='big'?2:o.ty=='knife'?1.45:1.2)){
    if(o.ty=='oil'||o.ty=='gift'){o.done=true;o.g.visible=false;G.spray(P.x,.9,-.3,18,'#ffd34d',6);G.items.take(o.k||'oil')}
    else if(o.ty=='food'){o.done=true;o.g.visible=false;n++;all.push(o.k);P.sq=.25;sfx.good();G.spray(P.x,.8,-.3,7,KIND[o.k][1],3);const nw=!got.includes(o.k);if(!G.tut)G.score+=nw?20:10;if(nw)got.push(o.k);draw(got);if(got.length==5){rolls++;G.score+=150;G.say('김밥 한 줄! +150');sfx.win();got=[]}slots()}
    else if(P.inv<=0&&(o.ty!='knife'||o.b.position.y<.9)){o.done=true;P.inv=1.3;G.spray(P.x,.7,0,16,'#fffdf5',5);if(G.hurt(o.ty=='chili'?'매워!':o.ty=='was'?'코가 찡!':'싹둑!'))return;if(got.length)got.pop();draw(got);slots()}}
  }
  obs=obs.filter(o=>o.z<8||(kill(o),false));fc.mood(D?2:near||P.inv>0?1:0);if(!G.tut&&!G.out)G.score+=dt*(D?10:5)},
 endStart(){dash=0;glowUp(0);obs.forEach(kill);obs=[];const L=all.slice(-5);draw(L);cuts=0;fin.visible=true;me.visible=false;road.visible=true;G.say('도마 위로!')},
 ending(t){fin.position.set(0,0,-1);dish.visible=t>2.15;dish.scale.setScalar(Math.max(.01,ease(seg(t,2.1,2.4))));
  const c=Math.floor(cl((t-.7)/.2,0,6));sl.forEach((m,i)=>{const x0=(i-3)*.5+(i-3)*.09*seg(t,.7+i*.2,.9+i*.2),u=ease(seg(t,2.3+i*.09,2.9+i*.09)),a=(i-1)/6*6.283,R=i==0?0:1.72;
   m.position.set(x0*(1-u)+Math.cos(a)*R*u,1.38+Math.sin(u*3.14)*1.6-u*.5,Math.sin(a)*R*u);m.rotation.set(0,0,u*Math.PI/2)});
  if(c>cuts){cuts=c;sfx.thud();G.spray((c-3.5)*.55,1.4,-1,5,'#fffdf5',3)}
  const q=((t-.7)/.2)%1;kn.visible=t<2.1;kn.position.set((cl(c,0,5)-2.5)*.55,t>.5?.5+Math.abs(Math.cos(q*3.14))*1.5:3,0);
  if(t>3.1&&this.w!=G.t){this.w=G.t;sfx.win();G.say('김밥 완성!')}},
 camera(m){const w=G.wide;if(m=='end'||m=='over'){const k=Math.min(w,1.6);return[0,6.4*k,-1+4.6*k,0,.7,-1]}if(m=='menu')return[0,3.4*w,3.6*w,0,.3,-.6];return[P.x*.35,(4.6-dash*1.1)*w,2.4+(5.2+dash*.7)*w,P.x*.35,.4,-4-dash*2]},
 status:()=>`김밥 ${rolls}줄`,stat:()=>`김밥 ${rolls}줄, 재료 ${n}개`,P,
 bot(){const T0=obs.filter(o=>o.z<.6&&o.z>-9&&!o.done);let bx=P.x,bs=1e9;for(let x=-2.4;x<=2.4;x+=.3){let c=Math.abs(x-P.x)*.3;for(const o of T0){const w=1/(1+Math.abs(o.z)*.3);if(o.ty=='oil'||o.ty=='gift')c-=Math.max(0,1.3-Math.abs(x-o.x))*6*w;else if(G.items.active('oil'))c-=Math.max(0,2-Math.abs(x-o.x))*2*w;else if(o.ty=='food')c-=Math.max(0,1.3-Math.abs(x-o.x))*2*w;else c+=Math.max(0,1.75-Math.abs(x-o.x))*7*w}if(c<bs){bs=c;bx=x}}return{x:cl((bx-P.tx)*3,-1,1)}},
 tut:[{text:'손가락을 좌우로 밀어서(또는 좌우 방향키로) 김밥을 움직여 보세요.',hand:'side',begin(){this.l=this.r=false},done(){if(P.x<-1.2)this.l=true;if(P.x>1.2)this.r=true;return this.l&&this.r}},
  {text:'굴러오는 재료를 먹어 보세요. 다섯 가지를 모으면 김밥 한 줄이에요.',hand:'side',begin(){this.n=n;this.i=0},done(){if(!obs.some(o=>o.ty=='food'&&!o.done&&o.z<1))spawn('food',[2.1,-2.1,0][this.i%3],this.i++%5,-24);return n-this.n>=2}},
  {text:'고추에 부딪히면 목숨이 줄어요. 옆으로 피하세요!',hand:'side',begin(){obs.forEach(kill);obs=[];this.o=spawn('chili',cl(P.x,-2.1,2.1),0,-26)},done(){return G.failed?'retry':this.o.z>1.5}}]};
});
