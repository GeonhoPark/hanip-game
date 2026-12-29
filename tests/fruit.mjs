// 한입 뭉치기의 움직임과 합치기 시험
import {createBoard,FOODS,LAST,HIGH,wide} from '../games/fruit/board.js';
let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...ok?[]:a)},seed=a=>()=>(a=a*16807%2147483647)/2147483647,run=(b,s)=>{const l=[];for(let i=0;i<s*60;i++)l.push(...b.step(1/60));return l};
o('점점 커짐',FOODS.every((f,i)=>!i||f.r>FOODS[i-1].r));
{const b=createBoard();b.add(0,0,9);b.add(0,.1,10.5);const l=run(b,3);o('같은 음식 둘이 합쳐짐',l.length==1&&l[0].next==1&&b.list.length==1&&b.list[0].k==1,l);o('바닥에 멈춤',b.still&&Math.abs(b.list[0].y-FOODS[1].r)<.03,b.list[0].y)}
{const b=createBoard();b.add(2,-1,9);b.add(3,1,9);o('다른 음식은 안 합쳐짐',!run(b,3).length&&b.list.length==2)}
{const b=createBoard();b.add(4,0,3);run(b,2);b.add('star',0,8);const l=run(b,2);o('별사탕은 한 단계 키움',l.length==1&&l[0].star&&b.list.length==1&&b.list[0].k==5,l)}
{const b=createBoard();b.add(LAST,-1.5,3);b.add(LAST,1.5,3);b.add(LAST,0,7);const l=run(b,3);o('특대 도시락 둘은 함께 사라짐',l.some(e=>e.next==-1)&&b.list.length==1,l.length,b.list.length)}
{const b=createBoard();b.add(2,.3,2);b.add(0,-2,1);b.add(1,2,1);b.add(0,-1.9,3);const l=run(b,4);o('이어 합치면 연속이 늘어남',l.some(e=>e.chain>=2)||l.length==1,l.map(e=>e.chain))}
{const b=createBoard();b.add(2,0,HIGH-.6,0,9);let up=0;for(let i=0;i<200;i++){b.step(1/60);const q=b.list[0];q.age=Math.max(q.age,1);if(q.y+q.r*.55>HIGH)up++;/* 떨어질 때마다 다시 쳐 올린다 */if(q.y<HIGH-.5)q.py=q.y-.055}o('위로 튀는 동안은 넘친 것으로 안 셈',up>40&&b.over<.2,up,b.over)}
{let hi=0,end=0;for(let s=1;s<=6;s++){const b=createBoard(),r=seed(s*313);let n=0;while(b.over<1.7&&n++<400){const k=Math.floor(r()*4),m=wide(HIGH)-FOODS[k].r-.05,full=b.top>HIGH-1;b.add(k,(r()*2-1)*m,HIGH+1.4,0,-3);for(let i=0;i<36&&b.over<1.7;i++){b.step(1/60);if(!full&&n%2)for(const q of b.list)if(q.age>.8)hi=Math.max(hi,q.y)}}if(b.over>=1.7)end++}o('합쳐져도 멀리 튀어 오르지 않음',hi<HIGH+1.6,hi);o('가득 쌓이면 꼭 끝남',end==6,end)}
let out=0,jit=0,sink=0,slow=0,most=0,ends=0;for(let s=1;s<=6;s++){const r=seed(s*991),b=createBoard();for(let n=0;n<160&&b.over<1.5&&(s%2||b.top<HIGH-1.2);n++){const k=Math.floor(r()*4),x=(r()*2-1)*(wide(HIGH)-FOODS[k].r-.05);b.add(k,x,HIGH+1.4,0,-4);const t=performance.now();run(b,.55);slow=Math.max(slow,(performance.now()-t)/33);most=Math.max(most,b.list.length);for(const q of b.list){if(Math.abs(q.x)>wide(q.y)-q.r*.8||q.y<q.r*.9)out++}}
  if(b.over>=1.5)ends++;if(!(s%2))run(b,5);const p=b.list.map(q=>[q.id,q.x,q.y]);if(run(b,1).length||s%2)continue;for(const[i,x,y]of p){const q=b.list.find(q=>q.id==i);if(q)jit=Math.max(jit,Math.hypot(q.x-x,q.y-y))}for(const a of b.list)for(const c of b.list)if(a.id<c.id)sink=Math.max(sink,(a.r+c.r-Math.hypot(a.x-c.x,a.y-c.y))/Math.min(a.r,c.r))}
o('그릇 밖으로 안 나감',!out,out);o('쌓이면 가만히 있음',jit<.3,jit);o('서로 파고들지 않음',sink<.16,sink);o('가볍게 돎(1/60초에 2ms 아래)',slow<2,slow);o('마구 놓으면 언젠가 넘침',ends>=3,ends,most);
{const f=()=>{const r=seed(5),b=createBoard();for(let n=0;n<40;n++){b.add(Math.floor(r()*3),(r()*2-1)*2.5,9);run(b,.4)}return b.list.map(q=>[q.k,q.x,q.y].join()).join('|')};o('같은 순서로 놓으면 같은 결과',f()==f())}
process.exit(bad?1:0);
