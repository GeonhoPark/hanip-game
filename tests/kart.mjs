// 한입 레이스의 길과 점수 시험. 맵마다 같은 것을 본다
import {track,IDS,LEVELS,roll,points,PRIZE,CUT} from '../games/kart/track.js';import {TOP,rules} from '../js/rules.js';import {MAPS,sketch} from '../games/kart/maps.js';import {boards} from '../js/games.js';
import {createMatch} from '../js/match.js';import {follow,createNews,packState,readState,OIL} from '../games/kart/mates.js';import {kartCode,readKart,courseOf,COURSES} from '../games/kart/garage.js';
let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...ok?[]:a)};
for(const id of IDS)for(const lv of LEVELS){const t=track(id,lv),{N,P,HALF,EDGE,PADS,GIFTS,at,dir,spot,locate,CUTS,JUMPS,WARPS,lift,gap}=t,star=COURSES.find(c=>c[0]==id)[3],O=(n,...a)=>o(id+' '+lv+' '+n,...a);if(lv!='easy'){const e=track(id),was=track(id,LEVELS[LEVELS.indexOf(lv)-1]),twist=t=>{let s=0;for(let i=0;i<t.N;i+=10){const a=t.dir(i).h-t.dir(i+10).h;s+=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))}return s},stuff=t=>t.CUTS.length*3+t.JUMPS.length*3+t.ROLL.length+t.slick.length;O('더 길고, 더 구불구불하고, 장치가 많음',t.lv==lv&&N>was.N*1.08&&N>e.N*(lv=='hard'?1.35:1.2)&&twist(t)>twist(was)+.8&&stuff(t)>stuff(was),N,was.N,twist(t),twist(was),stuff(t),stuff(was));O('풍경이 놓일 자리가 차례대로',[.05,.2,.4,.6,.8,.95].every((u,i,l)=>!i||t.mark(u)>t.mark(l[i-1])))}
O('한 바퀴 길이',P.length==N&&(lv!='easy'||(star<4?N>850&&N<1100:star==4?N>1300&&N<1500:N>1650&&N<1850)),N);
O('칸 사이가 고름',P.every((p,i)=>{const q=at(i+1),l=Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z);return l>.9&&l<1.1}));
// 서로 다른 구간이 겹치지 않아야 길을 잘못 찾지 않는다
{let m=1e9,w;for(let i=0;i<N;i+=3)for(let j=i+60;j<N;j+=3)if(N-(j-i)>60&&/* 다리처럼 위아래로 지나는 곳은 괜찮다 */(id!='cloud'&&lv!='easy'||Math.abs(P[i].y-P[j].y)<9)){const d=Math.hypot(P[i].x-P[j].x,P[i].z-P[j].z);if(d<m){m=d;w=[P[i].x|0,P[i].z|0,P[j].x|0,P[j].z|0]}}O('길끼리 떨어져 있음',m>EDGE*2+2,m,w)}
{let r=1e9,w;for(let i=0;i<N;i++){const a=dir(i).h-dir(i+6).h,t=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(t&&6/t<r){r=6/t;w=[P[i].x|0,P[i].z|0]}}O('너무 급한 굽이가 없음',r>EDGE+(id=="picnic"?0:2),r,w);if(process.env.SHOW)console.log(id,N,'굽이',r.toFixed(1),w)}
O('너무 가파르지 않음',P.every((_,i)=>Math.abs(dir(i).up)<.2),Math.max(...P.map((_,i)=>Math.abs(dir(i).up))));
O('자리를 다시 찾음',[0,100,333,N-2].every(i=>[-9,0,6].every(d=>{const q=spot(i,d),l=locate(q.x,q.z,i-3);return l.i==i&&Math.abs(l.d-d)<.3&&Math.abs(l.p-i)<.5})));
{const q=spot(N+4,2),l=locate(q.x,q.z,N-2);O('출발선을 넘어도 거리가 이어짐',l.i==N+4,l.i)}
O('판과 꾸러미가 길 위에 있음',[...PADS,...GIFTS].every(p=>(p.d>CUT/2||Math.abs(p.d)+(p.w||0)<HALF+1.5)&&p.i>=0&&p.i<N));
O('판과 꾸러미가 겹치지 않음',PADS.every(p=>p.d>CUT/2||GIFTS.every(g=>Math.abs(p.i-g.i)>8)));
for(const c of CUTS){O('지름길이 큰길보다 짧고 큰길에 이어짐',c.L<c.b-c.a-25&&c.L>60&&[[0,c.a],[c.L,c.b]].every(([j,i])=>c.at(j).distanceTo(at(i))<HALF),c.L,c.b-c.a);O('지름길이 너무 가파르거나 급하지 않음',c.F.every(f=>Math.abs(f.up)<.25)&&c.F.every((f,j)=>j+6>c.L||Math.abs(Math.atan2(Math.sin(f.h-c.F[j+6].h),Math.cos(f.h-c.F[j+6].h)))<6/(c.half+3)));
 /* 지름길 한가운데를 따라 달리면 들어가서 끝까지 갔다가 큰길로 나오고, 나아간 거리는 줄지 않는다 */let l=locate(...(p=>[p.x,p.z])(spot(c.a-3,0)),c.a-3),in_=0,back=0,was=l.p;for(let j=0;j<=c.L+30;j++){const q=j<=c.L?c.at(j):spot(c.b+j-c.L,0);l=locate(q.x,q.z,l.i,10,18,l.d);if(l.d>CUT/2)in_++;if(l.p<was-2)back++;was=l.p}O('지름길로 들어갔다가 나옴',in_>c.L*.3&&!back&&l.d<CUT/2&&Math.abs(l.p-c.b-30)<12,in_,c.L,back,l.p,c.b);
 const m=Math.round((c.a+c.b)/2),q=spot(m,c.base+2),r=locate(q.x,q.z,m,10,18,c.base);O('지름길 위의 자리를 다시 찾음',Math.abs(r.d-c.base-2)<.3&&Math.abs(r.i-m)<=2,r,m);O('지름길로 새지 않음',(()=>{let l={i:c.a-20,d:0};for(let i=c.a-20;i<c.b+20;i++){const q=spot(i,0);l=locate(q.x,q.z,l.i,10,18,l.d);if(l.d>CUT/2)return false}return true})())}
for(const j of JUMPS){const M=Math.max(...Array.from({length:j.len},(_,k)=>lift(j.i+k)));O('점프대: 날아올랐다가 내려오고, 길이 끊긴 곳에서는 늘 떠 있음',M>3&&lift(j.i+j.len+1)==0&&Array.from({length:j.len-4},(_,k)=>k+1).every(k=>lift(j.i+k)>.3)&&lift(j.i+5)==lift(j.i+5+N)&&gap(j.i+5));O('점프대 둘레에는 판, 꾸러미, 구르는 것이 없음',[...PADS,...GIFTS,...t.ROLL].every(p=>p.i<j.i-8||p.i>j.i+j.len))}
if(star==5)O('굴 두 개 사이가 다른 세상',WARPS.length==2&&t.other(Math.round((WARPS[0][1]+WARPS[1][0])/2))&&!t.other(0)&&!t.other(WARPS[1][1]+5));
O('구르는 것은 울타리 안에서, 시각이 같으면 같은 자리',t.ROLL.every(r=>[0,3.3,77].every(s=>Math.abs(roll(t,r,s).d)<EDGE-2&&roll(t,r,s).d==roll(t,r,s).d)));
for(const k of['kart','kartspeed']){const b=k+(id=='picnic'?'':id);O(b+' 순위와 한도가 있음',boards.includes(b)&&3*N+points(0,N*3/52,3,60,N)<TOP[b]*.95,TOP[b])}}
o('빠르고 등수가 높을수록 점수가 큼',points(0,50,2,3)>points(1,50,2,3)&&points(0,45,2,3)>points(0,50,2,3)&&points(5,999,2,0)==PRIZE[5]);
o('난이도마다 빨라짐',(r=>r.easy.top<r.normal.top&&r.normal.top<r.hard.top&&r.easy.foe<r.hard.foe&&r.hard.laps==3)(rules('kart')));
o('고르기 화면의 맵이 길과 같음',MAPS.map(m=>m.id).join()==IDS.join()&&MAPS.every(m=>new Set(LEVELS.map(l=>sketch(m.id,l).path)).size==3&&LEVELS.every(l=>/^M.*Z$/.test(sketch(m.id,l).path))));
// 함께 달리기: 인터넷이 느리고(0.1~0.3초) 소식이 가끔 빠져도 친구 카트가 부드럽고 제자리에 보인다
{let now=0;const start=1000,room={meta:{round:4000001,seed:7,startAt:start,mode:'easy',game:'kart',roster:{0:'나',1:'친구'}},players:{0:{},1:{kart:'shrimp,donut,3'}},slot:0,now:()=>now,send(){},result(){}},m=createMatch(room,240,false,true),k={fresh:true},q=[],tp=t=>40*t+6*Math.sin(t*.7),td=t=>6*Math.sin(t*.8),r=m.rand;let last=null,err=0,side=0,jump=0,n=0;
 for(let f=0;f<60*30;f++){const t=f/60;now=start+t*1000;if(f%6==0&&r()>.08)q.push({at:t+.1+r()*.2,s:[4000001,t.toFixed(2),0,-1,0,0,0,tp(t).toFixed(2),td(t).toFixed(2),0,(40+4.2*Math.cos(t*.7)).toFixed(2),0,0].join()});q.sort((a,b)=>a.at-b.at);while(q[0]?.at<=t)room.onLive(1,q.shift().s);m.steps();const s=m.sample(1);if(!s)continue;follow(k,s,m.lag,1/60);if(t>2){err=Math.max(err,Math.abs(k.p-tp(t)));side=Math.max(side,Math.abs(k.d-td(t)));if(last!=null)jump=Math.max(jump,Math.abs(k.p-last-tp(t)+tp(t-1/60)));n++}last=k.p}
 o('느린 인터넷에서도 제자리',n>1500&&err<4&&side<3.5,err.toFixed(2),side.toFixed(2));o('뚝뚝 끊기지 않음',jump<.35,jump.toFixed(2));o('친구의 카트를 읽음',m.roster[1].kart.ride=='donut'&&m.roster[1].kart.who=='shrimp'&&m.roster[0].kart.ride=='box');
 room.players[0].res='4000001,1946,61.20';room.players[1].res='4000001,1946,60.90';m.over();m.finish(1946,61.2);m.over();o('먼저 들어온 사람이 1등',m.table().map(x=>x.slot).join()=='1,0')}
{const got=[],a=createNews(()=>{}),b=createNews((s,e)=>got.push(e.id));for(let i=0;i<5;i++)a.tell(OIL,i,0,0,1);const v=[0,0,0,0,0,0,...a.list()];b.read(1,v);b.read(1,v);o('소식은 한 번씩만',got.join()=='3,4,5',got.join())}
o('상태를 숫자로 줄였다가 되살림',(x=>x.boost&&x.spinning&&!x.guard&&x.drift==-1&&x.charge>1.5)(readState(packState({boost:1,spin:1,guard:0,hot:0,drift:-1,charge:2}))));
o('카트 글을 되읽고, 이상한 글은 기본으로',(k=>k.who=='mandu'&&k.ride=='banana'&&k.color=='#ffd02e')(readKart(kartCode({who:'mandu',ride:'banana'})))&&readKart('mandu,pot,5').color=='#2f8cf0'&&readKart('<b>,x,99').ride=='box'&&readKart().who=='tofu');
o('카트 겉모습을 방에 알림',readKart(kartCode({who:'mandu',ride:'pot',look:'cake'})).look=='cake'&&readKart('mandu,pot,0').look==''&&['5','99','-1','x','constructor'].every(n=>readKart('mandu,pot,'+n).look==='')&&/^[a-z]{2,10},[a-z]{2,10},[0-9]{1,2}$/.test(kartCode({who:'mandu',ride:'pot',look:'cake'})));
o('맵 이름이 길과 같음',COURSES.map(c=>c[0]).join()==IDS.join()&&courseOf({quick:true,seed:8})[0]=='ice'&&courseOf({quick:true})==null&&courseOf({map:'x'})[0]=='picnic');
o('별 하나부터 다섯까지 맵이 있고, 넷과 다섯은 두 개씩',[1,2,3,4,5].map(n=>COURSES.filter(c=>c[3]==n).length).join()=='1,1,1,2,2');
process.exit(bad?1:0);
