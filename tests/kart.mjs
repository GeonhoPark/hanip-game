// 한입 카트의 길과 점수 시험. 맵마다 같은 것을 본다
import {track,IDS,roll,points,PRIZE} from '../games/kart/track.js';import {TOP,rules} from '../js/rules.js';import {MAPS} from '../games/kart/maps.js';import {boards} from '../js/games.js';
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
process.exit(bad?1:0);
