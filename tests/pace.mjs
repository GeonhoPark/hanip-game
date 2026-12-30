// 1초에 60번까지만 그리는지: 화면이 60, 90, 120, 144번 바뀌는 휴대폰
import {createPace} from '../js/pace.js';let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)};
const run=(hz,jit=0,s=10)=>{const p=createPace();let n=0,gap=0,last=0,seed=7;for(let i=0;i<hz*s;i++){seed=seed*16807%2147483647;const t=5000+i*1000/hz+(seed/2147483647-.5)*2*jit;if(p(t)){n++;if(last)gap=Math.max(gap,t-last);last=t}}return[n/s,gap]};
for(const hz of[30,59.94,60,60.1]){const[n]=run(hz,2.5);o(hz+'번 화면은 한 장도 안 거름',Math.abs(n-hz)<.2,n)}for(const hz of[90,120,144,165]){const[n,g]=run(hz,.5);o(hz+'번 화면은 60번쯤',n>50&&n<63&&g<26,n,g.toFixed(1))}
{const p=createPace();p(9e6);o('시계가 뒤로 가도 멈추지 않음',p(5))}process.exit(bad?1:0);
