import {createGame,cl,rnd,seg,ease,T} from '../../js/kit.js';
const def={id:'pancake',title:'팬케이크 탑',bg:'#f59bb0',ground:'#e0a070',multi:{limit:75},endLen:4.4,anyKey:true,camSpeed:4,bass:[131,0,196,0,165,0,196,220],
 how:['화면을 톡 누르면 팬케이크가 쌓여요.','어긋난 만큼 잘려서 작아져요.','딱 맞추면 퍼펙트! 연속이면 다시 커져요.'],
 ranks:[[0,'한입 팬케이크'],[250,'아침 팬케이크'],[600,'카페 팬케이크'],[1200,'수플레 팬케이크'],[2100,'호텔 조식 팬케이크'],[3300,'하늘까지 팬케이크']]};
export const mount=(root,env)=>createGame(root,env,def,G=>{
const {S,add,group,mat,box,cyl,sph,rbox,sfx}=G,H=.46,R0=2;
const wall=add(new T.PlaneGeometry(200,260),mat('#fff',{map:G.tiles('#ffb3c4','#f7a3b6','#ffc9d5',44,58)}),0,90,-16,S,false);
const tbl=add(cyl(9,9,.5,60),'#fff3e2',0,-.75,0);G.plate(3.3).position.y=-.46;
const mug=group(-5,-.5,-2.5);add(cyl(.9,.8,1.7),'#1f4fd8',0,.85,0,mug);add(cyl(.78,.78,.05),'#5a2f1a',0,1.66,0,mug);const ear=add(new T.TorusGeometry(.5,.14,10,20),'#1f4fd8',-.95,.9,0,mug);
const berry=[[4.6,-1.5],[5.3,-.6],[4.3,-.3]].map(([x,z])=>{const b=add(new T.ConeGeometry(.42,.8,16),'#e0232e',x,-.15,z);b.rotation.x=Math.PI;add(cyl(.3,.1,.12,6),'#4f9438',x,.27,z);return b});
const syM=mat('#a34a0c',{roughness:.12}),leaves=[...Array(12)].map((_,i)=>{const m=add(sph(.16,8),['#7fc65a','#fff','#ffd1dc'][i%3],0,-50,0,S,false);m.scale.set(1.6,.3,.8);return m});
const side=mat('#ffe0a0'),tops=['#c9772b','#d58535','#bf6c24'].map(c=>mat(c));
const pancakeGeo=(r)=>{const e=Math.min(.14,r*.3);return new T.LatheGeometry([[0,0],[r-e,0],[r-.03,.07],[r,H*.5],[r-.03,H-.08],[r-e,H],[0,H]].map(p=>new T.Vector2(...p)),44)};
function cake(r,i){const g=group(),m=add(pancakeGeo(r),side,0,0,0,g);const t=add(cyl(Math.max(.05,r-.07),Math.max(.05,r-.07),.03,44),tops[i%3],0,H,0,g,false);return g}
const free=g=>{S.remove(g);g.traverse(o=>o.geometry?.dispose())};
let jobs=[],gust=[];
let st=[],cur=null,r=R0,cx=0,cz=0,axis=0,phase=0,combo=0,n=0,perf=0,bits=[],lost=null,sq=0,dropLock=0;
const fc=G.face(S,0,1.15);
const H0=()=>st.length*H-.34;
// 특별한 장: 다음에 나올 팬케이크 한 장에 얹혀서 나온다
const choc=mat('#4a2412'),bery=mat('#ff3d52',{roughness:.3}),chipG=new T.ConeGeometry(.13,.2,10),beryG=new T.ConeGeometry(.2,.34,12);
function next(){const g=cake(r,n);axis=n%2;phase=-1;cur={g,s:-3.7,d:1,sp:G.tut?null:jobs.shift()};const k=cur.sp;if(!k)return;const b=cur.b=G.badge(k,1.5);b.position.y=1.75;g.add(b);top3(g,k)}
function top3(g,k){for(let i=0;i<7;i++){const a=i*2.4,q=Math.sqrt(i/7)*r*.75,p=[Math.cos(a)*q,H+.08,Math.sin(a)*q];if(k=='choco')add(chipG,choc,...p,g);if(k=='berry')add(beryG,bery,...p,g).rotation.x=Math.PI;}if(k=='syrup')add(cyl(r*.8,r*.8,.05,40),syM,0,H+.02,0,g)}
// 특별한 장을 무사히 쌓았다
function bonus(k,y){if(k=='choco'){G.score+=50;G.say('초코칩! +50')}if(k=='berry'){r=Math.min(R0,r+.45);G.say('탑이 커졌다!')}G.spray(cx,y+.5,cz,16,k=='choco'?'#5a2f1a':k=='berry'?'#ff4d5e':'#ffd34d',5,y);G.items.take(k)}
function place(){if(!cur||dropLock>0)return;const p=axis?'z':'x',c=axis?cz:cx,off=cur.s,d=Math.abs(off),tol=G.tut?.3:.14/Math.sqrt(G.D.sp),y=H0();
 if(d>=r*1.7||r-d/2<.28){if(G.tut){free(cur.g);G.failed=true;next();return}lost=cur;lost.vy=0;lost.y=y;cur=null;sfx.bad();G.shake=.4;setMiss=.7;return}
 const sp=cur.sp,glue=d>=tol&&!G.tut&&G.items.use('syrup');free(cur.g);n++;const old=r;
 if(glue){G.say('착! +20');sfx.plop();G.score+=20;G.spray(cx,y+.3,cz,12,'#a34a0c',4,y)}
 else if(d<tol){combo++;perf++;if(combo>=3)r=Math.min(R0,r+.13);G.say(combo>1?`퍼펙트 x${combo}`:'퍼펙트!');sfx.good();if(!G.tut)G.score+=20+Math.min(combo,8)*10;G.spray(cx,y+.3,cz,12,'#ffe08a',5,y)}
 else{combo=0;r=old-d/2;const nc=c+off/2;
  // 새 팬케이크에서 겹친 원을 뺀 초승달 조각이 떨어진다
  const s=new T.Shape();s.absarc(0,0,old,0,6.2831,false);const h=new T.Path(),m=-off/2;h.absarc(axis?0:m,axis?-m:0,r*.992,0,6.2831,true);s.holes.push(h);
  const b=add(new T.ExtrudeGeometry(s,{depth:H*.9,bevelEnabled:false,curveSegments:30}),tops[n%3],axis?cx:c+off,y,axis?c+off:cz);b.rotation.x=-Math.PI/2;bits.push({m:b,v:0,s:Math.sign(off),a:axis,l:2});
  if(axis)cz=nc;else cx=nc;sfx.thud();if(!G.tut)G.score+=10}
 if(sp)bonus(sp,y);
 const g=cake(r,n);if(sp=='choco'||sp=='berry')top3(g,sp);g.position.set(cx,y,cz);st.push(g);sq=.3;dropLock=.12;next()}
let setMiss=0;
// 엔딩: 버터와 시럽
const butter=add(rbox(.8,.35,.8,.1),mat('#ffe45c',{roughness:.3})),pool=add(cyl(1,1,.07,40),syM),drips=[...Array(9)].map((_,i)=>{const g=group();add(cyl(.12,.12,1,12),syM,0,-.5,0,g);const b=add(sph(.17,14),syM,0,-1,0,g);g.userData.b=b;return g});
let topR=1,topY=0;
// 친구의 탑은 뒤쪽에 작게 쌓인다
const K=.5;G.ghosts((p,i)=>{const s=[-2.4,2.4,0,-1.2,1.2,3.6,-3.6][i],b=[0,0,0,2.4,2.4,2.4,2.4][i],g=group(-3.3+s*.84-b*.54,0,-5.2-s*.54-b*.84);g.scale.set(K,1,K);mug.visible=false;G.plate(3.3,p.color,g).position.y=-.46;let L=[],mv=null,mr=0;const tint=mat(new T.Color('#ffe0a0').lerp(new T.Color(p.color),.3)),mk=(r,k)=>{const c=cake(r,k);c.children[0].material=tint;g.add(c);return c};
 for(let k=0;k<2;k++){const c=mk(R0,k);c.position.y=k*H-.34;L.push(c)}
 return{g,solid:true,stay:true,v0:[0,R0,0,0,-3.7],get h(){return L.length*H-.34},tag(t){t.position.set(g.position.x,Math.max(this.r.h+1.3,(G.out?0:H0())-1.5),g.position.z)},
  draw(v){const n=Math.floor(v[0]+.01);while(L.length-2<n){const c=mk(v[1],L.length);c.position.set(v[2],L.length*H-.34,v[3]);L.push(c)}
   if(mr!=n+1){if(mv){g.remove(mv);mv.traverse(o=>o.geometry?.dispose())}mr=n+1;mv=mk(v[1],n)}const z=n%2;mv.visible=!G.mp.isOut(p.slot);mv.position.set(v[2]+(z?0:v[4]),L.length*H-.22,v[3]+(z?v[4]:0))}}},1.1);
const seat=()=>{const l=G.out&&G.rivals.of(G.mp.leader());return l?[l.g.position.x,l.r.h,l.g.position.z]:null};
return{
 items:Object.fromEntries([...['syrup','choco','berry','powder'].map(k=>[k,{spawn(){jobs.push(k)}}]),['wind',{start(){leaves.forEach((m,i)=>m.userData.x=-9-i*1.6)},end(){leaves.forEach(m=>m.position.y=-50)}}]]),
 reset(){jobs=[];st.forEach(free);st=[];bits.forEach(b=>S.remove(b.m));bits=[];if(cur)free(cur.g);if(lost)free(lost.g);cur=lost=null;r=R0;cx=cz=0;n=combo=perf=0;setMiss=0;sq=dropLock=0;[butter,pool,...drips].forEach(m=>m.visible=false);for(let i=0;i<2;i++){const g=cake(R0,i);g.position.y=H0();st.push(g)}next();fc.g.visible=true;this.move(0)},
 move(dt){if(cur){const v=(G.tut?2.2:Math.min(8.5,(3+n*.11)*G.D.sp))*(G.items?.active('wind')?1+.6*Math.sin(G.clock*4.2):1)*(G.items?.active('powder')?1.7:1);if(cur.b)cur.b.position.y=1.75+Math.sin(G.clock*5)*.1;cur.s+=cur.d*v*dt;if(cur.s>3.7){cur.s=3.7;cur.d=-1}if(cur.s<-3.7){cur.s=-3.7;cur.d=1}cur.g.position.set(cx+(axis?0:cur.s),H0()+.12,cz+(axis?cur.s:0))}
  if(G.items?.active('wind')){const y=H0();leaves.forEach((m,i)=>{m.userData.x+=dt*(9+Math.sin(G.clock*4.2)*6);if(m.userData.x>9)m.userData.x-=19;m.position.set(m.userData.x,y+.6+i%5*.7+Math.sin(G.clock*3+i)*.3,(i%4-1)*1.6);m.rotation.set(G.clock*4+i,G.clock*3,i)})}
  sq*=Math.exp(-dt*9);dropLock-=dt;st.slice(-4).forEach((g,i,a)=>g.scale.y=1-sq*.5*(i+1)/a.length*Math.cos(sq*20));
  const f=st.length-1,g=st[f];fc.g.position.set(cx,g.position.y+H*.5+.02,cz+r+.0);fc.g.scale.setScalar(cl(r*.55,.25,1));fc.mood(cur&&Math.abs(cur.s)<1.3?1:0);
  for(const b of bits){b.v-=18*dt;b.m.position.y+=b.v*dt;b.m.position[b.a?'z':'x']+=b.s*1.8*dt;b.m.rotation[b.a?'x':'y']+=b.s*1.6*dt;b.l-=dt;if(b.l<=0){S.remove(b.m);b.m.geometry.dispose()}}bits=bits.filter(b=>b.l>0);
  if(lost){lost.vy-=18*dt;lost.g.position.y+=lost.vy*dt;lost.g.rotation[axis?'x':'z']+=2*dt*(axis?1:-1)*Math.sign(lost.s)}},
 idle(dt){this.move(dt*.6)},tap(){if(G.mode=='play')place()},
 net:()=>[n,r,cx,cz,cur?cur.s:0],
 step(dt){this.move(dt);if(setMiss>0&&(setMiss-=dt)<=0)G.end()},
 endStart(){if(cur){free(cur.g);cur=null}topR=r;topY=H0();G.say('버터 올리고...')},
 ending(t,dt){this.move(dt);fc.mood(t>1.6?2:1);const u=seg(t,.7,1.15),b=ease(seg(t,1.3,2));butter.visible=t>.7;butter.scale.setScalar(cl(topR*.75,.3,1));butter.position.set(cx,topY+.24+(1-u*u)*5,cz);butter.rotation.y=.5;
  pool.visible=b>0;pool.scale.set(topR*.92*b+.01,1,topR*.92*b+.01);pool.position.set(cx,topY+.05,cz);
  drips.forEach((g,i)=>{const a=i/9*6.283+.25,l=ease(seg(t,1.8+i%3*.12,3.1))*Math.min(topY*.75+.3,(.7+(i*7%5)*.42)*(1+topY*.12));g.visible=l>.02;g.position.set(cx+Math.cos(a)*(topR+.02),topY+.06,cz+Math.sin(a)*(topR+.02));g.children[0].scale.y=l;g.children[0].position.y=-l/2;g.userData.b.position.y=-l});
  if(t>1.15&&this.b!=G.t){this.b=G.t;sfx.plop();sq=.25}if(t>2.9&&this.w!=G.t){this.w=G.t;sfx.win();G.say(`팬케이크 ${n}층 완성!`)}},
 camera(m){const w=G.wide,y=H0();if(m=='end'||m=='over'){const d=Math.max(5.6,topY*1.15+3.6)*Math.min(w,1.7);return[d*.45,topY*.55+d*.42,d*.95,0,topY*.5,0]}const q=seat();if(q)return[q[0]+3.2*w,q[1]+3.4*w,q[2]+5*w,q[0],q[1]-.8,q[2]];return[4.2*w,y+4.3*w,6.6*w,0,y-.9,0]},
 status:()=>n+'층',stat:()=>`${n}층, 퍼펙트 ${perf}번`,get cur(){return cur},
 bot(){return{tap:cur&&dropLock<=0&&Math.abs(cur.s+cur.d*rnd(-.42,.42))<.1}},
 tut:[{text:'움직이는 팬케이크가 탑 위에 왔을 때 화면을 톡(또는 스페이스) 눌러 보세요.',hand:'tap',begin(){this.n=n},done(){return G.failed?'retry':n>this.n}},
  {text:'어긋나면 잘려서 작아져요. 정확히 맞춰서 두 번 더 쌓아 보세요.',hand:'tap',begin(){this.n=n},done(){return G.failed?'retry':n>=this.n+2}}]};
});
