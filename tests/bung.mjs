// 한입 비행대의 규칙 시험: 무리, 대장, 필살기, 아이템
import {createWar,KIND,MAXP,EDGE} from '../games/bung/war.js';
import {STAGES,NAME,LAST} from '../games/bung/stages.js';
import {climb} from '../js/rules.js';
let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...ok?[]:a)},seed=a=>()=>(a=a*16807%2147483647)/2147483647;
const make=(s=1,p=0,from=0)=>createWar(seed(s),()=>climb('bung',p),from),run=(w,n,f)=>{const l=[];for(let i=0;i<n;i++){f?.(i);l.push(...w.step(1/60))}return l};
// react: 몇 장면마다 한 번 판단하는지. 클수록 서툰 사람
export const play=(s,react,sec=600)=>{const w=createWar(seed(s),()=>climb('bung',(w?.stage||0)/(LAST-1)));let lives=3,score=0;w.t=0;for(let i=0;i<60*sec&&lives>0&&!w.won;i++){w.t+=1/60;if(i%react==0){const c=w.bot();if(react<30&&c>5)w.boom()}for(const e of w.step(1/60)){if(e.type=='hurt'&&w.me.inv<=0){lives--;w.knock()}if(e.type=='die')score+=e.f.pts;if(e.type=='score')score+=e.n;if(e.type=='take'){score+=e.k=='bead'?10:100;if(e.k=='milk')lives=Math.min(3,lives+1)}}}return[Math.round(w.t),w.stage,score]};
if(process.argv[2]=='bal'){for(const r of[5,12,20,30,45])console.log(r,...[1,2,3,4].map(s=>play(s,r,360).join('/')));process.exit()}
{const w=make();let boss=0,wave=0;w.me.inv=1e9;for(const e of run(w,60*70,()=>{w.me.inv=9;w.bot()})){boss+=e.type=='boss';wave+=e.type=='die'}o('무리가 이어서 나오고 대장이 나옴',boss>=1&&wave>20,boss,wave)}
{const w=make(3);w.calm=true;w.foe('kettle',0,5,{go:'hover',at:4,leave:99});for(let i=0;i<60;i++)w.shots.push({x:-3+i*.1,y:3,vx:0,vy:0,k:0,r:.15,t:0});o('필살기를 씀',w.boom()&&w.stock==1);const e=run(w,170);o('필살기가 적과 총알을 모두 부숨',!w.foes.length&&!w.shots.length&&e.some(x=>x.type=='die'));w.stock=0;w.sup=0;o('남은 것이 없으면 못 씀',!w.boom())}
{const w=make(4);w.calm=true;w.drop(0,-4,'pow');run(w,120);o('팥을 먹으면 세짐',w.me.pow==2);w.knock();o('맞으면 한 단계 약해지고 잠깐 안 맞음',w.me.pow==1&&w.me.inv>2);w.me.pow=MAXP;w.drop(0,-4,'pow');run(w,120);o('힘의 끝',w.me.pow==MAXP)}
{const w=make(5);w.me.tx=99;w.me.ty=-99;run(w,120);o('화면 밖으로 안 나감',w.me.x<=EDGE+.01&&w.me.y>=w.low)}
{const w=make(6,1);w.me.inv=9;let most=0;run(w,60*150,()=>{w.me.inv=9;w.bot();most=Math.max(most,w.shots.length)});o('총알이 너무 많지 않음',most<=300&&most>20,most)}
{const a=make(8),b=make(8);run(a,4000,()=>a.bot());run(b,4000,()=>b.bot());o('같은 난수면 같은 판',JSON.stringify([a.me,a.foes,a.shots])==JSON.stringify([b.me,b.foes,b.shots]))}
{const good=[1,2,3].map(s=>play(s,5)),poor=[1,2,3].map(s=>play(s,34));o('잘하면 오래, 서툴면 금방',Math.min(...good.map(x=>x[2]))>Math.max(...poor.map(x=>x[2])),good,poor);o('점수 한도 안',Math.max(...good.map(x=>x[2]))<200000,good)}
{const w=make(9);w.me.inv=0;let n=0;run(w,60*90,()=>{if(w.me.inv<=0)n++});const h=createWar(seed(9),()=>climb('bung',0));let l=3,t=0;while(l>0&&t++<60*200)for(const e of h.step(1/60))if(e.type=='hurt'&&h.me.inv<=0){l--;h.knock()}o('가만히 있으면 끝남',l==0&&t<60*150,t/60)}
{const one=['lid','fork','spoon'];let ok=true;for(let st=0;st<LAST;st++)for(const k of one){const w=make(2,st/(LAST-1),st);w.calm=true;w.me.x=w.me.tx=0;w.foe(k,0,3,{go:'hover',at:3,leave:99});w.mine=[{x:0,y:2.9,vx:0,vy:0,d:1,k:0}];const e=w.step(1/60);if(!e.some(x=>x.type=='die'))ok=false}o('기본 적은 어느 스테이지에서나 한 방',ok&&one.every(k=>KIND[k].one))}
{const kinds=new Set(STAGES.map(s=>s.boss));o('스테이지 열 개, 대장이 모두 다름',LAST==10&&kinds.size==10&&[...kinds].every(k=>NAME[k]));const seen=[],most=[];for(let st=0;st<LAST;st++){const w=make(7,st/(LAST-1),st);let b='',n=0,s=0;for(let i=0;i<60*150&&w.stage==st&&!w.won;i++){w.me.inv=9;w.bot();for(const e of w.step(1/60)){if(e.type=='boss')b=w.boss.k}s+=w.boss&&w.shots.length>0;n=Math.max(n,w.shots.length)}seen.push(b==STAGES[st].boss&&s>60&&(w.won||w.stage==st+1));most.push(n);if(st==LAST-1)o('마지막 대장까지 깨면 이김',w.won&&w.stage==LAST-1)}o('스테이지마다 그 대장이 나와 공격하고, 물리치면 다음으로',seen.every(Boolean),seen);o('어느 스테이지도 총알이 너무 많지 않음',Math.max(...most)<=300,most)}
{const hp=[0,4,9].map(st=>{const w=make(7,st/9,st);for(let i=0;i<60*150&&!w.boss;i++){w.me.inv=9;w.bot();w.step(1/60)}return w.boss.max});o('뒤로 갈수록 대장이 단단함',hp[0]<hp[1]&&hp[1]<hp[2],hp)}
o('적 일곱 가지',Object.keys(KIND).length==7,Object.keys(KIND));process.exit(bad?1:0);
