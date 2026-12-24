import {createGame,cl,rnd,seg,ease,T} from '../../js/kit.js';
const def={id:'shrimp',title:'새우튀김 점프',bg:'#24386e',ground:'#d08a1c',multi:{limit:90},lives:3,life:['#ff9a6b','#ff7a48','50%'],anyKey:true,endLen:4.2,camSpeed:5,bass:[123,0,0,147,0,185,0,147],
 how:['톡 누르면 앞으로 폴짝 뛰어요.','움직이는 튀김 조각에 맞춰 착지하세요.','오래 서 있으면 기름에 가라앉아요!'],
 ranks:[[0,'새우깡'],[250,'분식집 새우튀김'],[650,'바삭한 새우튀김'],[1400,'왕새우튀김'],[2400,'일식집 텐동'],[3600,'바다로 돌아간 새우']]};
export const mount=(root,env)=>createGame(root,env,def,G=>{
const {S,add,group,mat,box,cyl,sph,rbox,sfx}=G,GAP=2.7;
const oil=add(new T.PlaneGeometry(13,150),mat('#bd6a0c',{roughness:.15,metalness:.1}),0,0,0,S,false);oil.rotation.x=-Math.PI/2;
const rims=[-1,1].map(s=>add(box(.7,1.8,150),mat('#c4ccd4',{metalness:.35,roughness:.3}),s*6.8,.1,0,S,false));
const bub=[...Array(34)].map((_,i)=>add(sph(.2,12),mat(i%3?'#ffd05a':'#fff0b0',{roughness:.15}),0,0,0,S,false));
// 새우
const coral=mat('#ff8a5c',{roughness:.4}),pale=mat('#ffd2b8',{roughness:.4}),crust=mat('#f4c878',{roughness:.95});
function shrimp(p,bare){const g=group(0,0,0,p),b=group(0,0,0,g);for(let i=0;i<6;i++){const a=i*.36,m=add(sph(.36-i*.032,18),i%2?pale:coral,0,.42+Math.sin(a)*.62-(i>3?(i-3)*.03:0),.45-i*.24,b);m.scale.x=1.05}
 const tail=group(0,1.02,-.95,b);[-1,0,1].forEach(s=>{const f=add(sph(.2,12),'#e8452a',s*.17,.1,-.1,tail);f.scale.set(.5,.2,1.1);f.rotation.y=-s*.6});tail.rotation.x=.7;
 [-1,1].forEach(s=>{const w=add(cyl(.02,.03,.9,6),'#e8452a',s*.16,.85,.75,b,false);w.rotation.set(.9,0,-s*.4)});[-1,1].forEach(s=>[0,1,2].forEach(i=>{const l=add(cyl(.035,.03,.28,6),'#e8452a',s*.2,.16,.4-i*.24,b,false)}));
 const coat=bare?[]:[0,1].map(k=>{const c=group(0,0,0,b);for(let i=0;i<(k?95:30);i++){const u=(i*.618)%1*4.4,a=i*1.73,R=.37-u*.032,m=add(rbox(.27,.2,.27,.07),crust,Math.cos(a)*R,.42+Math.sin(u*.36)*.62+Math.sin(a)*R,.45-u*.24,c);m.rotation.set(i,i*2,i*3)}return c});
 return{g,b,coat}}
const me=shrimp(S);me.b.rotation.y=Math.PI;const fh=group(0,0,0,me.g);
// 뒤돌아 있어도 표정이 보이도록 눈을 머리 위쪽에 단다
const eyes=[-1,1].map(s=>{const e=add(sph(.13,14),'#fff',s*.2,.74,-.42,fh,false);const p=add(sph(.07,10),'#2b1512',0,.06,.09,e,false);return e});
let ps=[],idx=0,nextI=0,J=null,stand=0,combo=0,hops=0,inv=0,pit=null,sq=0;const P={x:0,z:0,y:0};
const chunk=[.9,.6,.7,.55];
const LIM=()=>Math.max(1.7,3.4-hops*.02)/Math.sqrt(G.D.sp)/(G.items?.active('salt')?1.9:1);
// 앞쪽 조각에 아이템 방울을 올린다. 황금 조각은 조각 자체가 금색이 된다
const goldM=mat('#ffcf33',{roughness:.25,emissive:'#a86a00',emissiveIntensity:.6});
function seat1(k){let i=idx+3;while(get(i)?.it)i++;const p=get(i);if(!p)return;p.it=k;p.b=G.badge(k,k=='gold'?1.5:1.7);p.b.position.y=k=='gold'?2.1:1.6;p.g.add(p.b);if(k=='gold')p.g.children.forEach(m=>{if(m.material==crust)m.material=goldM})}
const coats=()=>{const c=G.items.active('coat');me.coat[0].visible=c||G.lives<=2;me.coat[1].visible=c||G.lives<=1};
function make(i){const w=i==0?1.5:Math.max(.72,1.2-i*.008)*(G.D.sp>1?.92:1),g=group(0,0,-i*GAP),amp=i==0?0:G.rnd(1.2,Math.min(3.6,1.8+i*.06)),sp=G.rnd(.9,1.3)*Math.min(2.2,1+i*.014)*G.D.sp*(G.tut?.7:1);
 const m=add(cyl(w,w*.92,.34,18),crust,0,.05,0,g);for(let k=0;k<9;k++){const a=k*.7,b=add(rbox(.42,.34,.42,.1),crust,Math.cos(a)*w*.92,.08+rnd(-.05,.06),Math.sin(a)*w*.92,g);b.rotation.set(k,k*2,k)}
 if(i&&i%10==0){const f=add(new T.ConeGeometry(.3,.5,3),'#d93a26',w*.75,1.15,0,g);f.rotation.z=-Math.PI/2;add(cyl(.04,.04,1.3,8),'#fffaf0',w*.62,.8,0,g)}
 ps.push({i,g,w,amp,sp,ph:G.rnd(0,6),x:0,sink:0})}
const kill=p=>{S.remove(p.g);p.g.traverse(o=>o.geometry?.dispose())},get=i=>ps.find(p=>p.i==i);
function world(){while(nextI<idx+14)make(nextI++);if(G.mp)ps.forEach(p=>p.g.visible=p.i>idx-7&&p.i<idx+15);else while(ps[0].i<idx-3)kill(ps.shift());const z=-idx*GAP;oil.position.z=z-30;rims.forEach(r=>r.position.z=z-30)}
function plats(){for(const p of ps){p.x=p.amp*Math.sin(G.clock*p.sp+p.ph);p.g.position.set(p.x,-p.sink*.55+Math.sin(G.clock*2+p.i)*.04,-p.i*GAP);p.g.rotation.y=p.i}
 bub.forEach((b,i)=>{const k=(G.clock*(.7+i%4*.2)+i*.37)%1,z=-idx*GAP+5-(i*1.7)%26;b.position.set(((i*5.3)%12)-6,k*.12-.04,z);b.scale.setScalar(Math.sin(k*3.14)*(.6+i%3*.5)+.01)})}
function jump(){if(J||pit||G.mode!='play')return;const p=get(idx);J={t:0,x:P.x,y:P.y,z:P.z,n:1,d:.42,h:1.6};sfx.hop();sq=-.25;p.sink=0}
// 저절로 정확히 앉는 점프: 황금 조각의 비행과 튀김옷의 되튀기
const fly=(n,d,h)=>{J={t:0,x:P.x,y:P.y,z:P.z,n,d,h,sure:true};stand=0;sq=-.3;sfx.hop()};
function land(){const k=J.n,sure=J.sure;J=null;const n=get(idx+k),d=sure?0:Math.abs(P.x-n.x);
 if(sure){idx+=k;hops+=k;stand=0;P.off=0;sq=.4;sfx.thud();if(k>1){if(!G.tut)G.score+=k*20;G.say(`+${k*20}`);sfx.good()}G.spray(P.x,.3,-idx*GAP,14,'#ffd98a',5);world();pick1(n,0);return}
 if(d<n.w+.22){idx++;hops++;stand=0;P.off=P.x-n.x;sq=.35;sfx.thud();if(d<.28){combo++;G.say(combo>1?`정중앙 x${combo}`:'정중앙!');sfx.good();if(!G.tut)G.score+=10+Math.min(combo,6)*10}else{combo=0;if(!G.tut)G.score+=10}G.spray(P.x,.3,-idx*GAP,6,'#ffd98a',3);if(!G.tut&&hops%10==0)G.say(hops+'칸 돌파!');world();pick1(n,d)}
 else fall()}
function pick1(p,d){const k=p.it;if(!k)return;if(k=='gold'&&d>.45){G.say('아깝다! 가운데!');return}p.it=null;p.g.remove(p.b);G.spray(P.x,1,P.z,18,'#ffd34d',6);G.items.take(k);if(k=='gold')fly(5,1.25,3.6)}
function fall(){if(!G.out&&!G.tut&&G.items.use('coat')){G.say('바삭! 살았다');G.spray(P.x,.2,P.z,24,'#f4c878',7);sfx.sizzle();combo=0;P.y=.05;fly(1,.6,2.4);return}pit={t:0};combo=0;G.spray(P.x,.2,P.z,22,'#ffd05a',6);sfx.sizzle();G.hiss(3000,1500,.4,.7)}
G.ghosts((p,i)=>{const s=shrimp(S,true);s.b.rotation.y=Math.PI;[-1,1].forEach(k=>{const e=add(sph(.13,14),'#fff',k*.2,.74,-.42,s.g,false);add(sph(.07,10),'#2b1512',0,.06,.09,e,false)});return{g:s.g,top:1.8,v0:[[-.9,.9,0,-1.7,1.7,-.9,.9][i],.25,[0,0,.6,.6,.6,1.3,1.3][i]],draw(v){const u=-v[2]/GAP;s.g.position.set(v[0],v[1],v[2]);s.g.rotation.x=u<0?0:-(u-Math.floor(u+.02))*6.283}}});
// 엔딩
const fin=group(),rack=group(0,0,0,fin);G.plate(3,'#fffaf0',rack);for(let i=0;i<9;i++){const a=add(cyl(.05,.05,4,8),mat('#aab3bb',{metalness:.4}),(i-4)*.42,.5,0,rack);a.rotation.x=Math.PI/2;a.scale.y=Math.sqrt(1-((i-4)/5.2)**2)}
const sauce=group(2.9,.05,1.6,fin);add(cyl(.95,.7,.7),'#1f4fd8',0,.35,0,sauce);add(cyl(.84,.84,.04),'#4a220f',0,.7,0,sauce);
const lemon=add(cyl(.5,.5,.16,24),'#ffe04a',-2.2,.55,1.5,fin);lemon.rotation.set(1.1,0,.3);
const tem=shrimp(fin);const ff=G.face(tem.g,1,.8);ff.g.position.set(0,.5,.9);
return{
 reset(){ps.forEach(kill);ps=[];idx=nextI=hops=combo=0;J=pit=null;stand=inv=sq=0;Object.assign(P,{x:0,y:.25,z:0,off:0});world();plats();fin.visible=false;me.g.visible=true;me.coat.forEach(c=>c.visible=false);me.g.rotation.set(0,0,0)},
 pose(){const s=1-sq*.6;me.g.position.set(P.x,P.y,P.z);me.g.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));eyes.forEach(e=>e.scale.setScalar(stand>LIM()*.6||pit?1.35:1))},
 items:{coat:{spawn:()=>seat1('coat'),start:()=>coats(),end:()=>coats()},gold:{spawn:()=>seat1('gold')},salt:{spawn:()=>seat1('salt'),start(){G.spray(P.x,.6,P.z,18,'#fff',4)}}},
 idle(){plats();P.x=0;P.y=.25+Math.abs(Math.sin(G.clock*3))*.25;this.pose()},tap:jump,
 net:()=>[P.x,P.y,P.z],
 step(dt){plats();if(G.out){me.g.visible=false;const v=G.mp.sample(G.mp.leader());if(v){const k=1-Math.exp(-dt*6);P.x+=(v[0]-P.x)*k;P.z+=(v[2]-P.z)*k;const i=Math.max(0,Math.round(-P.z/GAP));if(i!=idx){idx=i;world()}}return}inv-=dt;sq*=Math.exp(-dt*8);const p=get(idx);
  if(pit){pit.t+=dt;P.y=.2-Math.min(1.4,pit.t*3)+0;if(pit.t>.75){pit=null;J=null;stand=0;p.sink=0;P.off=0;P.x=p.x;P.z=-idx*GAP;P.y=.25;inv=1.2;const e=G.hurt('앗 뜨거!');coats();if(e)return}}
  else if(J){J.t+=dt/J.d;const u=Math.min(1,J.t);P.x=J.sure?J.x+(get(idx+J.n).x-J.x)*u:J.x;P.z=J.z+(-(idx+J.n)*GAP-J.z)*u;P.y=.25+4*u*(1-u)*J.h;me.g.rotation.x=-u*6.283*(J.n>1?3:1);if(J.n>1&&Math.random()<.5)G.spray(P.x,P.y+.3,P.z+.4,1,'#ffd34d',2);if(u>=1){me.g.rotation.x=0;land()}}
  else{if(!(G.tut&&idx==0))stand+=dt;const k=stand/LIM();p.sink=cl((k-.35)/.65,0,1);P.x=p.x+P.off;P.y=.25+p.g.position.y;P.z=-idx*GAP;if(k>=1){fall()}}
  this.pose();me.g.visible=!(inv>0&&Math.sin(G.clock*38)<-.2)},
 endStart(){me.g.visible=false;fin.visible=true;tem.coat.forEach(c=>c.visible=true);G.say('치이익!')},
 ending(t){plats();const z=-idx*GAP;fin.position.set(0,.6,z);const u=ease(seg(t,.3,1)),k=seg(t,1,1.6);rack.position.y=sauce.position.y=(1-u)*-4;lemon.position.y=.55-(1-u)*4;
  if(t<1&&Math.random()<.4){G.spray(rnd(-1,1),.2,z+rnd(-1,1),2,'#ffd05a',5)}if(t<1&&Math.floor(t*4)!=this.k){this.k=Math.floor(t*4);sfx.sizzle()}
  tem.g.visible=t>1;tem.g.scale.setScalar(1.55);tem.g.position.set(0,k<1?-1.4+Math.sin(k*2.2)*4.6*(1-k*.05)-k*1.75:.55,0);if(k<1)tem.g.position.y=.55*k+Math.sin(k*3.14)*3.4-(1-k)*1.4;tem.g.rotation.set(-(1-k)*6.283,.55,0);ff.mood(t>1.8?2:1);
  if(t>1.6&&this.b!=G.t){this.b=G.t;sfx.thud();G.spray(0,1.2,z,14,'#f5c25c',4,.6)}if(t>2.6&&this.w!=G.t){this.w=G.t;sfx.win();G.say('새우튀김 완성!')}},
 camera(m){const w=G.wide,z=-idx*GAP;if(m=='end'||m=='over'){const k=Math.min(w,1.6);return[0,1+4.6*k,z+6*k,0,1.4,z]}return[0,5.6*w,P.z+5.6*w,0,.2,P.z-2.6]},
 focus:()=>-idx*GAP-3,status:()=>hops+'칸',stat:()=>`${hops}칸 점프`,P,
 bot(){if(J||pit)return{};const n=get(idx+1),e=.42+rnd(-.07,.07),x=n.amp*Math.sin((G.clock+e)*n.sp+n.ph);return{tap:Math.abs(P.x-x)<n.w*.55&&(stand>.2||idx==0)}},
 tut:[{text:'화면을 톡(또는 스페이스) 눌러서 앞 조각으로 뛰어 보세요.',hand:'tap',begin(){this.n=hops},done(){return hops>this.n}},
  {text:'조각이 바로 앞에 올 때 뛰면 돼요. 가라앉기 전에 세 번 더!',hand:'tap',begin(){this.n=this.n??hops;this.s=hops},done(){return hops>=this.s+3}}]};
});
