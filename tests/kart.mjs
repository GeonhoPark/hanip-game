// 한입 카트의 길과 점수 시험
import {N,P,HALF,EDGE,PADS,GIFTS,at,dir,spot,locate,points,PRIZE} from '../games/kart/track.js';import {TOP,rules} from '../js/rules.js';
let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...ok?[]:a)};
o('한 바퀴 길이',N>850&&N<1100&&P.length==N,N);
o('칸 사이가 고름',P.every((p,i)=>{const q=at(i+1),l=Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z);return l>.9&&l<1.1}));
// 서로 다른 구간이 겹치지 않아야 길을 잘못 찾지 않는다
{let m=1e9;for(let i=0;i<N;i+=3)for(let j=i+60;j<N;j+=3)if(N-(j-i)>60)m=Math.min(m,Math.hypot(P[i].x-P[j].x,P[i].z-P[j].z));o('길끼리 떨어져 있음',m>EDGE*2+2,m)}
{let r=1e9;for(let i=0;i<N;i++){const a=dir(i).h-dir(i+6).h,t=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(t)r=Math.min(r,6/t)}o('너무 급한 굽이가 없음',r>EDGE,r)}
o('자리를 다시 찾음',[0,100,333,N-2].every(i=>[-9,0,6].every(d=>{const q=spot(i,d),l=locate(q.x,q.z,i-3);return l.i==i&&Math.abs(l.d-d)<.3&&Math.abs(l.p-i)<.5})));
{const q=spot(N+4,2),l=locate(q.x,q.z,N-2);o('출발선을 넘어도 거리가 이어짐',l.i==N+4,l.i)}
o('판과 꾸러미가 길 위에 있음',[...PADS,...GIFTS].every(p=>Math.abs(p.d)<HALF-1&&p.i>=0&&p.i<N));
o('빠르고 등수가 높을수록 점수가 큼',points(0,50,2,3)>points(1,50,2,3)&&points(0,45,2,3)>points(0,50,2,3)&&points(5,999,2,0)==PRIZE[5]);
o('가장 큰 점수가 한도 안',3*N+points(0,55,3,60)<TOP.kart,3*N+points(0,55,3,60));
o('난이도마다 빨라짐',(r=>r.easy.top<r.normal.top&&r.normal.top<r.hard.top&&r.easy.foe<r.hard.foe&&r.hard.laps==3)(rules('kart')));
process.exit(bad?1:0);
