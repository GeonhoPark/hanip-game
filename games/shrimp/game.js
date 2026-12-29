import {tr} from '../../js/lang.js';
import {createGame,cl,rnd,seg,ease,T} from '../../js/kit.js';
import {createParts,st,rgb,blend} from '../../js/parts.js';
import {createLiving} from '../../js/living.js';
import {createCrowd} from '../../js/crowd.js';
import {outfit,dressed} from '../../js/suit.js';
const def={id:'shrimp',title:tr('새우튀김 점프'),bg:'#24386e',ground:'#d08a1c',rich:true,film:{foc:[22,60],soft:.7,dark:'#f4f0ff',light:'#fff6ea',glow:.6},times:[{at:45,bg:'#5a3a78',sun:'#ffc9a0',k:1,sky:'#ffc0e0'},{at:90,bg:'#f0a77e',sun:'#fff0c8',k:1.08,env:1.1,sky:'#ffe6c8'}],multi:{limit:90},lives:3,life:['#ff9a6b','#ff7a48','50%'],anyKey:true,endLen:4.2,camSpeed:5,
 how:[tr('톡 누르면 앞으로 폴짝 뛰어요.'),tr('움직이는 튀김 조각에 맞춰 착지하세요.'),tr('오래 서 있으면 기름에 가라앉아요!')],
 ranks:[[0,tr('새우깡')],[250,tr('분식집 새우튀김')],[650,tr('바삭한 새우튀김')],[1400,tr('왕새우튀김')],[2400,tr('일식집 텐동')],[3600,tr('바다로 돌아간 새우')]]};
export const mount=(root,env)=>createGame(root,env,def,G=>{
const {S,add,group,mat,box,cyl,sph,rbox,sfx}=G,GAP=2.7,K=createParts(G,'shrimp'),{L,food,wet,steel,lathe,lump,stalk,many,proto,M,prop}=K;L?.reach(1.5);S.fog=new T.Fog(def.bg,26,52);const V=createLiving(G,K);G.live=dt=>V.live(dt);
// 끓는 기름: 금빛 물결이 천천히 흐른다
const OP=9,oilM=K.pic(512,512,(u,v)=>{const a=K.n1(u,v,4),r=1-Math.abs(K.n1(u+a*.1,v+.37,4)-.5)*2;return blend(blend(blend(rgb('#dc9420'),rgb('#a9600a'),st(.28,.72,a)),rgb('#f0b63e'),st(.5,.8,K.n1(u+.4,v+.1,4))*.6),rgb('#ffe08a'),st(.9,.99,r)*.3)},13/OP,150/OP),oilB=K.bump(512,512,(u,v)=>K.n1(u*2,v*2,5),13/OP,150/OP),oil=add(new T.PlaneGeometry(13,150),wet('#fff',.1,1,{map:oilM,bumpMap:oilB,bumpScale:2.6}),0,0,0,S,false);oil.rotation.x=-Math.PI/2;if(L)oil.material.defines.MIRROR='.5';
// 기름 위에 어른거리는 빛 그물. 바탕과 다른 쪽으로 천천히 흐른다
const netM=V.pic('net',512,512,(u,v)=>{const a=K.n1(u,v,2),r=(k,s)=>st(.9,.995,1-Math.abs(K.n1(u+a*.16+k,v+s,3)-.5)*2);return[255,238,170,255*Math.min(1,(r(0,0)+r(.4,.27))*.5)]},13/6.5,150/6.5),net=add(new T.PlaneGeometry(13,150),G.glow('#fff',{map:netM,transparent:true,opacity:.17,depthWrite:false,blending:T.AdditiveBlending}),0,.014,0,S,false);net.rotation.x=-Math.PI/2;net.receiveShadow=false;
// 착지할 때 퍼지는 물결
const ripG=new T.RingGeometry(.86,1,48).rotateX(-Math.PI/2),rip=[0,1,2].map(()=>{const m=add(ripG,G.glow('#fff0b8',{transparent:true,opacity:0,depthWrite:false}),0,.03,0,S,false);m.userData.l=0;m.receiveShadow=false;return m});let ri=0;const wave=(x,z)=>{if(G.calm)return;const m=rip[ri=(ri+1)%3];m.userData.l=1;m.position.set(x,.03,z)};V.add(()=>rip.forEach(m=>{const l=m.userData.l=Math.max(0,m.userData.l-.028);m.visible=l>0;m.scale.setScalar(1.1+(1-l)*2.4);m.material.opacity=l*.6}));
// 튀김 냄비의 벽과 바깥 조리대
const wallM=steel(.24),rims=[-1,1].map(s=>{const g=group(s*6,0,0);add(rbox(.5,1.9,150,.12),wallM,0,.05,0,g,false);add(rbox(.95,.22,150,.1),wallM,s*.12,1,0,g,false);return g});
// 냄비 가장자리에 걸터앉은 친구들과, 양파링 튜브를 타고 떠다니는 친구들. 냄비에 걸쳐 둔 커다란 튀김 젓가락
const RW=['egg','kimbap','tok','tofu','tteok','mandu','pang','chef'],crowd=G.crowd=createCrowd(G,RW.map((id,i)=>[id,(i%2?1:-1)*(i%4<2?6:4.4),i%4<2?1.12:.02,0,(i%2?-1:1)*1.15,i%4<2?.8:.62]),{shadow:!!L}),ringM=M.fried('#ffe2b0');
crowd.all.forEach((f,i)=>{f.z=-i*4.2;if(i%4>1){const t=add(lump(new T.TorusGeometry(1.15,.36,10,30),.07,9,i),ringM,0,.18,0,f.g);t.rotation.x=-Math.PI/2}});
const sticks=[0,1].map(i=>{const g=group(0,0,0);for(const q of[-1,1]){const c=add(cyl(.17,.09,9.4,14),wet(i?'#b3352a':'#2b2f38',.25),0,0,q*.3,g);c.rotation.set(q*.03,0,Math.PI/2-.28);add(cyl(.18,.18,.3,14),wet('#ffcf4a',.2),3.6,1.08,q*.3,g).rotation.z=Math.PI/2-.28}g.position.x=i?9.4:-9.4;g.rotation.y=i?.25:Math.PI-.3;return g});
// 튀어 오르는 기름방울
const dropN=26,dropO=new T.Object3D(),dropI=new T.InstancedMesh(sph(.075,8),wet('#ffd873',.05,1,{emissive:'#b86a00',emissiveIntensity:.35}),dropN);dropI.frustumCulled=false;S.add(dropI);V.add(t=>{const z0=-idx*GAP;for(let i=0;i<dropN;i++){const u=(t*(.75+i%5*.09)+i*.381)%1,n=Math.floor(t*(.75+i%5*.09)+i*.381),a=(n*7+i*3)%11/11,v=(n*5+i*2)%13/13,x=(i%2?1:-1)*(3.4+a*1.9);dropO.position.set(x+(u-.5)*(a-.5)*1.4,4*u*(1-u)*(.7+v*1.1),z0+4-(i/dropN)*22-v*2);dropO.scale.set(1,1+Math.abs(u-.5)*1.4,1);dropO.updateMatrix();dropI.setMatrixAt(i,dropO.matrix)}dropI.instanceMatrix.needsUpdate=true;if(G.film){G.film.haze=1;G.film.wave=1}});
const TP=4,ftM=M.tile('#33508f','#2a437d','#4a67a6',90/TP,150/TP),ft=add(new T.PlaneGeometry(90,150),ftM,0,-1,0,S,false);ft.rotation.x=-Math.PI/2;
const deco=[...Array(12)].map((_,i)=>{const g=prop[['flour','sauce','eggs','bowls','fruit','sauce'][(i+(i>>1))%6]]();g.position.set((i%2?1:-1)*(8.7+i%3*.4),-1,0);g.rotation.y=(i%2?-1:1)*(.4+i%3*.3);g.scale.setScalar(1.25);S.add(g);if(L)L.shade(0,.012,0,2,.6,g);return g});
const crust=M.fried(),crumbG=lump(sph(.175,8).scale(1,.78,1),.2,9),BL=GAP*10,bits=group();many(lump(sph(.1,8),.25,14),crust,[...Array(150)].map((_,i)=>[(i*.618%1-.5)*12.2,.02,6-i*BL*3/150,i,i*2,i*3,.45+i%5*.3]),bits,false);{const leaf=wet('#3f8f34',.35,.6,{side:2});many(sph(.13,8).scale(1.5,.18,.8),leaf,[...Array(36)].map((_,i)=>[(i*.382%1-.5)*11.6,.04,5-i*BL*3/36,i%3*.2,i*2.4,.2,.7+i%3*.25]),bits,false)}
const bubA=wet('#ffc84a',.06),bubB=wet('#fff0b0',.06),bub=[...Array(56)].map((_,i)=>add(sph(.2,10),i%3?bubA:bubB,0,0,0,S,false));
// 새우
// 마디가 있는 몸통, 부채꼴 꼬리, 다리와 수염
// 스킨마다 몸 색이 다르다. 기름과 헷갈리지 않게 마디 줄은 진하게 한다. 같은 색은 한 번만 만든다
const bodies={},bodyOf=id=>bodies[id||'']??=(o=>{const c=(k,no)=>o?.dye(k)||no,red=wet(c('#e8452a','#e8452a'),.25,.8);return proto(b=>{const q=[[0,.36,.74]];for(let i=0;i<6;i++)q.push([0,.42+Math.sin(i*.36)*.62-(i>3?(i-3)*.03:0),.45-i*.24]);
 const k=u=>Math.sqrt(Math.min(1,u*7+.02))*(1.02-u*.52)*(1+.05*(1-(u*7)%1)),skin=wet('#fff',.24,.8,{map:K.pic(256,64,(u,v)=>{const w=(u*7)%1;return blend(blend(rgb(c('#ffd2b8','#ffdcc4')),rgb(c('#ff8a5c','#ff8250')),st(.25,.7,w)+(K.n1(u,v,3)-.5)*.3),rgb(o?'#cf4a10':'#ef5a2c'),st(.86,.97,w)*.8)}),bumpMap:K.bump(256,32,(u,v)=>1-st(0,.12,1-(u*7)%1)*.0-((u*7)%1)*.7),bumpScale:2});
 add(stalk(q,.37,k,42,18),skin,0,0,0,b);const tail=group(0,1.0,-.82,b);tail.rotation.x=.7;[-2,-1,0,1,2].forEach(s=>{const f=add(sph(.24,16),red,s*.11,.05-Math.abs(s)*.02,-.18+Math.abs(s)*.04,tail);f.scale.set(.42,.13,1.15);f.rotation.y=-s*.38});add(sph(.13,14),red,0,.02,.02,tail);
 [-1,1].forEach(s=>{add(stalk([[s*.12,.62,.7],[s*.22,.95,.95],[s*.42,1.15,.75],[s*.62,1.1,.35]],.022,u=>1-u*.6,16,6),red,0,0,0,b,false);for(let i=0;i<5;i++)add(stalk([[s*.16,.2,.5-i*.2],[s*.3,.1,.52-i*.2],[s*.27,-.02,.58-i*.2]],.034,u=>1-u*.5,6,6),red,0,0,0,b,false)})})})(outfit(id,false));
function shrimp(p,bare,id){const g=group(0,0,0,p),b=group(0,0,0,g),o=outfit(id);b.add(bodyOf(o?.id)());if(o){o.root.scale.setScalar(.66);o.root.position.set(.41,.7,.42);b.add(o.root)}
 const coat=bare?[]:[0,1].map(k=>{const c=group(0,0,0,b),at=[];for(let i=0;i<(k?120:34);i++){const u=(i*.618)%1*4.4,a=i*1.73,R=.37-u*.032;at.push([Math.cos(a)*R,.42+Math.sin(u*.36)*.62+Math.sin(a)*R,.45-u*.24,i,i*2,i*3,.75+i*7%5*.12])}many(crumbG,crust,at,c);return c});
 return{g,b,coat}}
const mine=dressed('shrimp'),me=shrimp(S,false,mine);me.b.rotation.y=Math.PI;const fh=group(0,0,0,me.g);
// 뒤돌아 있어도 표정이 보이도록 눈을 머리 위쪽에 단다
const eyes=[-1,1].map(s=>{const e=add(sph(.14,20),wet('#fff',.15),s*.2,.76,-.42,fh,false);const p=add(sph(.08,14),wet('#2b1512',.1),0,.06,.085,e,false);add(sph(.025,8),G.glow('#fff'),.025,.05,.055,p,false);return e});
let ps=[],idx=0,nextI=0,J=null,stand=0,combo=0,hops=0,inv=0,pit=null,sq=0;const P={x:0,z:0,y:0};
const flagG=(()=>{const g=new T.PlaneGeometry(.78,.46,8,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+.39;p.setXYZ(i,x,p.getY(i),Math.sin(x*7)*.05)}g.computeVertexNormals();return g})(),flagM=food('#d93a26',{side:2,roughness:.6});
const LIM=()=>Math.max(2.2,Math.max(3.4,6.8-hops*.04)-Math.max(0,hops-G.D.late.from)*.006)/Math.sqrt(G.D.sp)/(G.items?.active('salt')?1.9:1);
// 앞쪽 조각에 아이템 방울을 올린다. 황금 조각은 조각 자체가 금색이 된다
const goldM=wet('#ffcf33',.18,1,{emissive:'#a86a00',emissiveIntensity:.55,});
function seat1(k){let i=idx+3;while(get(i)?.it)i++;const p=get(i);if(!p)return;p.it=k;p.b=G.badge(k,k=='gold'?1.5:1.7);p.b.position.y=k=='gold'?2.1:1.6;p.g.add(p.b);if(k=='gold')p.g.traverse(m=>{if(m.material==crust)m.material=goldM})}
const coats=()=>{const c=G.items.active('coat');me.coat[0].visible=c||G.lives<=2;me.coat[1].visible=c||G.lives<=1};
// 튀김 조각 네 가지. 둘레에 잔거품이 인다
const chipT=[0,1,2,3].map(v=>proto(g=>{const q=lathe([[0,-.16],[.5,-.17],[.86,-.15],[1,-.03],[.98,.08],[.88,.16],[.6,.185],[.3,.19],[0,.19]],40),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x),d=Math.hypot(x,z),k=1+(Math.sin(a*3+v*2)*.035+Math.sin(a*7+v)*.03)*d;p.setXYZ(i,x*k,p.getY(i)+Math.sin(x*9+v)*Math.cos(z*8)*.022,z*k)}q.computeVertexNormals();K.flat(q,.45);add(q,crust,0,.05,0,g);
 for(let i=0;i<30;i++){const a=i*2.4,e=i<18,d=e?.9:.2+(i*.618%1)*.6,m=add(crumbG,crust,Math.cos(a)*d,e?.08+Math.sin(i*5)*.06:.2,Math.sin(a)*d,g);m.rotation.set(i,i*2,i*3);m.scale.setScalar(e?1.05+i%3*.2:.42+i%3*.14)}
 for(let i=0;i<22;i++){const a=i*.2856+v,d=1.09+Math.sin(i*4)*.05;add(sph(.055+i%3*.02,8),bubB,Math.cos(a)*d,0,Math.sin(a)*d,g,false)}}));
function make(i){const Q=G.D.late,more=Math.max(0,i-Q.from),w=i==0?1.5:Math.max(.42,Math.max(.72,1.2-i*.008)-more*Q.thin)*(G.D.sp>1?.92:1),g=group(0,0,-i*GAP),amp=i==0?0:G.rnd(1.2,Math.min(3.6,1.8+i*.06)),sp=G.rnd(.9,1.3)*Math.min(3.6,Math.min(2.2,1+i*.014)+more*Q.fast)*G.D.sp*(G.tut?.7:1);
 const m=chipT[i%4]();m.scale.set(w,1,w);g.add(m);if(L)L.shade(0,.012,0,w*1.5,.42,g);
 if(i&&i%10==0){const f=add(flagG,flagM,w*.64,1.15,0,g);f.rotation.y=-i;add(cyl(.035,.035,1.35,8),'#fff3dc',w*.62,.8,0,g)}
 ps.push({i,g,w,amp,sp,ph:G.rnd(0,6),x:0,sink:0})}
const kill=p=>{p.g.remove(p.b);K.free(p.g)},get=i=>ps.find(p=>p.i==i);
function world(){while(nextI<idx+14)make(nextI++);if(G.mp)ps.forEach(p=>p.g.visible=p.i>idx-7&&p.i<idx+15);else while(ps[0].i<idx-3)kill(ps.shift());const z=-idx*GAP;oil.position.z=ft.position.z=z-30;net.position.z=z-30;netM.offset.y=-(z-30)/6.5%1;for(const t of[oilM,oilB])t&&(t.offset.y=-(z-30)/OP%1);for(const t of[ftM.map,ftM.bumpMap])t&&(t.offset.y=-(z-30)/TP%1);rims.forEach(r=>r.position.z=z-30);bits.position.z=-Math.floor(idx/10)*BL;crowd.all.forEach(f=>f.g.position.z=f.z+33.6*Math.ceil((z-28-f.z)/33.6));sticks.forEach((g,i)=>{const b=-8-i*17;g.position.z=b+34*Math.ceil((z-26-b)/34)});deco.forEach((g,i)=>{const b=-i*5.5;g.position.z=b+66*Math.ceil((z-56-b)/66)})}
function plats(){netM.offset.x=-Math.sin(G.clock*.21)*.12;oilM.offset.x=Math.sin(G.clock*.15)*.06;if(oilB)oilB.offset.x=G.clock*.03;for(const p of ps){p.x=p.amp*Math.sin(G.clock*p.sp+p.ph);p.g.position.set(p.x,-p.sink*.55+Math.sin(G.clock*2+p.i)*.04,-p.i*GAP);p.g.rotation.y=p.i}
 bub.forEach((b,i)=>{const k=(G.clock*(.7+i%4*.2)+i*.37)%1,z=-idx*GAP+5-(i*1.7)%26,s=(k<.8?Math.sin(k/.8*1.57):Math.max(0,1-(k-.8)*8))*(.35+i%5*.24)+.01;b.position.set(((i*5.3)%12)-6,k*.05-.02,z);b.scale.set(s,s*.72,s)})}
function jump(){if(J||pit||G.mode!='play')return;const p=get(idx);J={t:0,x:P.x,y:P.y,z:P.z,n:1,d:.42,h:1.6};sfx.hop();sq=-.25;p.sink=0}
// 저절로 정확히 앉는 점프: 황금 조각의 비행과 튀김옷의 되튀기
const fly=(n,d,h)=>{J={t:0,x:P.x,y:P.y,z:P.z,n,d,h,sure:true};stand=0;sq=-.3;sfx.hop()};
function land(){const k=J.n,sure=J.sure;J=null;const n=get(idx+k),d=sure?0:Math.abs(P.x-n.x);
 if(sure){idx+=k;hops+=k;stand=0;P.off=0;sq=.4;sfx.thud();if(k>1){if(!G.tut)G.score+=k*20;G.say(`+${k*20}`);sfx.good()}G.spray(P.x,.3,-idx*GAP,14,'#ffd98a',5);world();pick1(n,0);return}
 if(d<n.w+.22){idx++;hops++;stand=0;P.off=P.x-n.x;sq=.35;sfx.thud();if(d<.28){combo++;G.say(combo>1?tr`정중앙 x${combo}`:tr('정중앙!'));sfx.good();if(!G.tut)G.score+=10+Math.min(combo,6)*10}else{combo=0;if(!G.tut)G.score+=10}G.spray(P.x,.3,-idx*GAP,6,'#ffd98a',3);if(!G.tut&&hops%10==0)G.say(tr`${hops}칸 돌파!`);wave(P.x,-idx*GAP);V.poof(P.x,.15,-idx*GAP,'#ffe9b0',3,.6,.4);world();pick1(n,d)}
 else fall()}
function pick1(p,d){const k=p.it;if(!k)return;if(k=='gold'&&d>.45){G.say(tr('아깝다! 가운데!'));return}p.it=null;p.g.remove(p.b);G.spray(P.x,1,P.z,18,'#ffd34d',6);G.items.take(k);if(k=='gold')fly(5,1.25,3.6)}
function fall(){if(!G.out&&!G.tut&&G.items.use('coat')){G.say(tr('바삭! 살았다'));G.spray(P.x,.2,P.z,24,'#f4c878',7);sfx.sizzle();combo=0;P.y=.05;fly(1,.6,2.4);return}pit={t:0};wave(P.x,P.z);V.poof(P.x,.3,P.z,'#fff3cf',8,1.1,.6);combo=0;G.spray(P.x,.2,P.z,22,'#ffd05a',6);sfx.sizzle();G.hiss(3000,1500,.4,.7)}
G.ghosts((p,i)=>{const s=shrimp(S,true,p.suit('shrimp'));s.b.rotation.y=Math.PI;[-1,1].forEach(k=>{const e=add(sph(.14,14),'#fff',k*.2,.76,-.42,s.g,false);add(sph(.08,10),'#2b1512',0,.06,.085,e,false)});return{g:s.g,top:1.8,v0:[[-.9,.9,0,-1.7,1.7,-.9,.9][i],.25,[0,0,.6,.6,.6,1.3,1.3][i]],draw(v){const u=-v[2]/GAP;s.g.position.set(v[0],v[1],v[2]);s.g.rotation.x=u<0?0:-(u-Math.floor(u+.02))*6.283}}});
// 엔딩
const fin=group(),rack=group(0,0,0,fin);K.dish(3,rack);{const p=add(new T.PlaneGeometry(3.9,3.9),food('#fffdf8',{side:2,roughness:.9}),0,.3,0,rack);p.rotation.set(-Math.PI/2,0,.5)}for(let i=0;i<9;i++){const a=add(cyl(.05,.05,4,8),steel(.2),(i-4)*.42,.5,0,rack);a.rotation.x=Math.PI/2;a.scale.y=Math.sqrt(1-((i-4)/5.2)**2)}
const lemM=wet('#fff',.25,.8,{map:K.pic(128,128,(u,v)=>{const x=u-.5,y=v-.5,q=Math.hypot(x,y)*2,a=(Math.atan2(y,x)/6.2832*9+9)%1;return blend(rgb('#ffe03a'),rgb('#fffbe0'),Math.max(st(.8,.86,q)*(1-st(.92,.96,q)),(1-st(.02,.07,Math.min(a,1-a)))*(q<.86?1:0),1-st(.05,.12,q)))})});
const sauce=group(2.9,.05,1.6,fin);{const g=prop.sauce();g.scale.setScalar(1.2);sauce.add(g)}
const lemon=add(cyl(.55,.55,.18,36),[wet('#ffd928',.35),...[0,1].map(()=>lemM)],-2.2,.55,1.5,fin);lemon.rotation.set(1.1,0,.3);
const tem=shrimp(fin,false,mine);const ff=G.face(tem.g,1,.8);ff.g.position.set(0,.5,.9);
return{far:()=>hops/60,hero:()=>[P.x,P.y+.7,P.z,Math.PI*.72,4.4],
 reset(){ps.forEach(kill);ps=[];idx=nextI=hops=combo=0;J=pit=null;stand=inv=sq=0;Object.assign(P,{x:0,y:.25,z:0,off:0});world();plats();fin.visible=false;me.g.visible=true;me.coat.forEach(c=>c.visible=false);me.g.rotation.set(0,0,0)},
 pose(){const s=1-sq*.6;me.g.position.set(P.x,P.y,P.z);me.g.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));eyes.forEach(e=>e.scale.setScalar(stand>LIM()*.6||pit?1.35:1))},
 items:{coat:{spawn:()=>seat1('coat'),start:()=>coats(),end:()=>coats()},gold:{spawn:()=>seat1('gold')},salt:{spawn:()=>seat1('salt'),start(){G.spray(P.x,.6,P.z,18,'#fff',4)}}},
 idle(){plats();P.x=0;P.y=.25+Math.abs(Math.sin(G.clock*3))*.25;this.pose()},tap:jump,
 net:()=>[P.x,P.y,P.z],
 step(dt){plats();if(G.out){me.g.visible=false;const v=G.mp.sample(G.mp.leader());if(v){const k=1-Math.exp(-dt*6);P.x+=(v[0]-P.x)*k;P.z+=(v[2]-P.z)*k;const i=Math.max(0,Math.round(-P.z/GAP));if(i!=idx){idx=i;world()}}return}inv-=dt;sq*=Math.exp(-dt*8);const p=get(idx);
  if(pit){pit.t+=dt;P.y=.2-Math.min(1.4,pit.t*3)+0;if(pit.t>.75){pit=null;J=null;stand=0;p.sink=0;P.off=0;P.x=p.x;P.z=-idx*GAP;P.y=.25;inv=1.2;const e=G.hurt(tr('앗 뜨거!'));coats();if(e)return}}
  else if(J){J.t+=dt/J.d;const u=Math.min(1,J.t);P.x=J.sure?J.x+(get(idx+J.n).x-J.x)*u:J.x;P.z=J.z+(-(idx+J.n)*GAP-J.z)*u;P.y=.25+4*u*(1-u)*J.h;me.g.rotation.x=-u*6.283*(J.n>1?3:1);if(J.n>1&&Math.random()<.5)G.spray(P.x,P.y+.3,P.z+.4,1,'#ffd34d',2);if(u>=1){me.g.rotation.x=0;land()}}
  else{if(!(G.tut&&idx==0))stand+=dt;const k=stand/LIM();p.sink=cl((k-.35)/.65,0,1);P.x=p.x+P.off;P.y=.25+p.g.position.y;P.z=-idx*GAP;if(k>=1){fall()}}
  this.pose();me.g.visible=!(inv>0&&Math.sin(G.clock*38)<-.2)},
 endStart(){me.g.visible=false;fin.visible=true;tem.coat.forEach(c=>c.visible=true);G.say(tr('치이익!'))},
 ending(t){plats();const z=-idx*GAP;fin.position.set(0,.6,z);const u=ease(seg(t,.3,1)),k=seg(t,1,1.6);rack.position.y=sauce.position.y=(1-u)*-4;lemon.position.y=.55-(1-u)*4;
  if(t<1&&Math.random()<.4){G.spray(rnd(-1,1),.2,z+rnd(-1,1),2,'#ffd05a',5)}if(t<1&&Math.floor(t*4)!=this.k){this.k=Math.floor(t*4);sfx.sizzle()}
  tem.g.visible=t>1;tem.g.scale.setScalar(1.55);tem.g.position.set(0,k<1?-1.4+Math.sin(k*2.2)*4.6*(1-k*.05)-k*1.75:.55,0);if(k<1)tem.g.position.y=.55*k+Math.sin(k*3.14)*3.4-(1-k)*1.4;tem.g.rotation.set(-(1-k)*6.283,.55,0);ff.mood(t>1.8?2:1);
  if(t>1.6&&this.b!=G.t){this.b=G.t;sfx.thud();G.spray(0,1.2,z,14,'#f5c25c',4,.6)}if(t>2.6&&this.w!=G.t){this.w=G.t;sfx.win();G.say(tr('새우튀김 완성!'))}},
 camera(m){const w=G.wide,z=-idx*GAP;if(m=='end'||m=='over'){const k=Math.min(w,1.6);return[0,1+4.6*k,z+6*k,0,1.4,z]}return[0,5.6*w,P.z+5.6*w,0,.2,P.z-2.6]},
 focus:()=>-idx*GAP-3,status:()=>tr`${hops}칸`,stat:()=>tr`${hops}칸 점프`,P,
 bot(){if(J||pit)return{};const n=get(idx+1),e=.42+rnd(-.07,.07),x=n.amp*Math.sin((G.clock+e)*n.sp+n.ph);return{tap:Math.abs(P.x-x)<n.w*.55&&(stand>.2||idx==0)}},
 tut:[{text:tr('화면을 톡(또는 스페이스) 눌러서 앞 조각으로 뛰어 보세요.'),hand:'tap',begin(){this.n=hops},done(){return hops>this.n}},
  {text:tr('조각이 바로 앞에 올 때 뛰면 돼요. 가라앉기 전에 세 번 더!'),hand:'tap',begin(){this.n=this.n??hops;this.s=hops},done(){return hops>=this.s+3}}]};
});
