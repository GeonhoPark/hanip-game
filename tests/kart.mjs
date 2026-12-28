// 한입 카트의 길과 점수 시험. 맵마다 같은 것을 본다
import {track,IDS,roll,points,PRIZE} from '../games/kart/track.js';import {TOP,rules} from '../js/rules.js';import {MAPS} from '../games/kart/maps.js';import {boards} from '../js/games.js';
import {createMatch} from '../js/match.js';import {follow,createNews,packState,readState,OIL} from '../games/kart/mates.js';import {kartCode,readKart,courseOf,COURSES} from '../games/kart/garage.js';
let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...ok?[]:a)};
for(const id of IDS){const t=track(id),{N,P,HALF,EDGE,PADS,GIFTS,at,dir,spot,locate}=t,O=(n,...a)=>o(id+' '+n,...a);
O('한 바퀴 길이',N>850&&N<1100&&P.length==N,N);
O('칸 사이가 고름',P.every((p,i)=>{const q=at(i+1),l=Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z);return l>.9&&l<1.1}));
// 서로 다른 구간이 겹치지 않아야 길을 잘못 찾지 않는다
{let m=1e9,w;for(let i=0;i<N;i+=3)for(let j=i+60;j<N;j+=3)if(N-(j-i)>60){const d=Math.hypot(P[i].x-P[j].x,P[i].z-P[j].z);if(d<m){m=d;w=[P[i].x|0,P[i].z|0,P[j].x|0,P[j].z|0]}}O('길끼리 떨어져 있음',m>EDGE*2+2,m,w)}
{let r=1e9,w;for(let i=0;i<N;i++){const a=dir(i).h-dir(i+6).h,t=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(t&&6/t<r){r=6/t;w=[P[i].x|0,P[i].z|0]}}O('너무 급한 굽이가 없음',r>EDGE+(id=="picnic"?0:2),r,w);if(process.env.SHOW)console.log(id,N,'굽이',r.toFixed(1),w)}
O('너무 가파르지 않음',P.every((_,i)=>Math.abs(dir(i).up)<.2),Math.max(...P.map((_,i)=>Math.abs(dir(i).up))));
O('자리를 다시 찾음',[0,100,333,N-2].every(i=>[-9,0,6].every(d=>{const q=spot(i,d),l=locate(q.x,q.z,i-3);return l.i==i&&Math.abs(l.d-d)<.3&&Math.abs(l.p-i)<.5})));
{const q=spot(N+4,2),l=locate(q.x,q.z,N-2);O('출발선을 넘어도 거리가 이어짐',l.i==N+4,l.i)}
O('판과 꾸러미가 길 위에 있음',[...PADS,...GIFTS].every(p=>Math.abs(p.d)<HALF-1&&p.i>=0&&p.i<N));
O('판과 꾸러미가 겹치지 않음',PADS.every(p=>GIFTS.every(g=>Math.abs(p.i-g.i)>8)));
O('구르는 것은 울타리 안에서, 시각이 같으면 같은 자리',t.ROLL.every(r=>[0,3.3,77].every(s=>Math.abs(roll(t,r,s).d)<EDGE-2&&roll(t,r,s).d==roll(t,r,s).d)));
for(const k of['kart','kartspeed']){const b=k+(id=='picnic'?'':id);O(b+' 순위와 한도가 있음',boards.includes(b)&&3*N+points(0,55,3,60)<TOP[b],TOP[b])}}
o('빠르고 등수가 높을수록 점수가 큼',points(0,50,2,3)>points(1,50,2,3)&&points(0,45,2,3)>points(0,50,2,3)&&points(5,999,2,0)==PRIZE[5]);
o('난이도마다 빨라짐',(r=>r.easy.top<r.normal.top&&r.normal.top<r.hard.top&&r.easy.foe<r.hard.foe&&r.hard.laps==3)(rules('kart')));
o('고르기 화면의 맵이 길과 같음',MAPS.map(m=>m.id).join()==IDS.join()&&MAPS.every(m=>/^M.*Z$/.test(m.path)));
// 함께 달리기: 인터넷이 느리고(0.1~0.3초) 소식이 가끔 빠져도 친구 카트가 부드럽고 제자리에 보인다
{let now=0;const start=1000,room={meta:{round:4000001,seed:7,startAt:start,mode:'easy',game:'kart',roster:{0:'나',1:'친구'}},players:{0:{},1:{kart:'shrimp,donut,3'}},slot:0,now:()=>now,send(){},result(){}},m=createMatch(room,240,false,true),k={fresh:true},q=[],tp=t=>40*t+6*Math.sin(t*.7),td=t=>6*Math.sin(t*.8),r=m.rand;let last=null,err=0,side=0,jump=0,n=0;
 for(let f=0;f<60*30;f++){const t=f/60;now=start+t*1000;if(f%6==0&&r()>.08)q.push({at:t+.1+r()*.2,s:[4000001,t.toFixed(2),0,-1,0,0,0,tp(t).toFixed(2),td(t).toFixed(2),0,(40+4.2*Math.cos(t*.7)).toFixed(2),0,0].join()});q.sort((a,b)=>a.at-b.at);while(q[0]?.at<=t)room.onLive(1,q.shift().s);m.steps();const s=m.sample(1);if(!s)continue;follow(k,s,m.lag,1/60);if(t>2){err=Math.max(err,Math.abs(k.p-tp(t)));side=Math.max(side,Math.abs(k.d-td(t)));if(last!=null)jump=Math.max(jump,Math.abs(k.p-last-tp(t)+tp(t-1/60)));n++}last=k.p}
 o('느린 인터넷에서도 제자리',n>1500&&err<4&&side<3.5,err.toFixed(2),side.toFixed(2));o('뚝뚝 끊기지 않음',jump<.35,jump.toFixed(2));o('친구의 카트를 읽음',m.roster[1].kart.ride=='donut'&&m.roster[1].kart.who=='shrimp'&&m.roster[0].kart.ride=='box');
 room.players[0].res='4000001,1946,61.20';room.players[1].res='4000001,1946,60.90';m.over();m.finish(1946,61.2);m.over();o('먼저 들어온 사람이 1등',m.table().map(x=>x.slot).join()=='1,0')}
{const got=[],a=createNews(()=>{}),b=createNews((s,e)=>got.push(e.id));for(let i=0;i<5;i++)a.tell(OIL,i,0,0,1);const v=[0,0,0,0,0,0,...a.list()];b.read(1,v);b.read(1,v);o('소식은 한 번씩만',got.join()=='3,4,5',got.join())}
o('상태를 숫자로 줄였다가 되살림',(x=>x.boost&&x.spinning&&!x.guard&&x.drift==-1&&x.charge>1.5)(readState(packState({boost:1,spin:1,guard:0,hot:0,drift:-1,charge:2}))));
o('카트 글을 되읽고, 이상한 글은 기본으로',(k=>k.ride=='banana'&&k.paint)(readKart(kartCode({who:'mandu',ride:'banana',paint:'#2f8cf0'})))=='#2f8cf0'&&readKart('<b>,x,99').ride=='box'&&readKart().who=='tofu');
o('맵 이름이 길과 같음',COURSES.map(c=>c[0]).join()==IDS.join()&&courseOf({quick:true,seed:4})[0]=='ice'&&courseOf({quick:true})==null&&courseOf({map:'x'})[0]=='picnic');
process.exit(bad?1:0);
