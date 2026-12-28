// 별사탕의 셈: 묶음과 값, 덤부터 쓰기, 모자람, 두 번 못 삼, 망가진 저장
import {readFileSync,existsSync} from 'node:fs';import {PACKS,PRICES,clean,spend,createTrial} from '../js/candy.js';import {skin,PAID,howOf} from '../js/skins.js';
let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)},box=(m={})=>({m,get:k=>m[k]??null,set:(k,v)=>{m[k]=String(v)}});
o('1개에 100원, 많이 살수록 덤',PACKS.every((p,i)=>p.won==p.n*100&&(!i||p.more/p.n>PACKS[i-1].more/PACKS[i-1].n))&&PACKS.every(p=>existsSync(new URL(`../art/i_${p.id}.webp`,import.meta.url))));
o('파는 스킨이 있음',Object.entries(PRICES).every(([k,n])=>skin(k)&&n>0&&n<=100));o('아직 문을 열지 않음',!Object.keys(PAID).length);o('값 적기',howOf(skin('tofu_king'),{tofu_king:20})=='상점에서 별사탕 20개');
const st=box(),w=createTrial(st,()=>5);o('처음에는 0개',w.total==0&&/20개 모자라요/.test(w.buy('tofu_king')));w.charge('candy2');o('충전',w.data.paid==30&&w.data.free==3&&w.total==33);o('덤부터 씀',w.buy('tofu_king')==''&&w.data.free==0&&w.data.paid==13&&w.has('tofu_king'));
o('두 번 못 삼',w.buy('tofu_king')!=''&&w.total==13);o('모자라면 그대로',/17개 모자라요/.test(w.buy('tofu_space'))&&w.total==13&&!w.has('tofu_space'));o('없는 것',!w.charge('x')&&!w.charge('__proto__')&&w.buy('__proto__')!=''&&w.buy('tofu_bee')!=''&&w.total==13);o('내역',w.data.log.map(x=>x.n).join()=='-20,33'&&w.data.log.every(x=>x.at==5));o('진짜 스킨은 그대로',!st.m.skins&&!st.m.farm);w.reset();o('처음부터',w.total==0&&!w.data.log.length);
o('이상한 값은 못 씀',[0,-5,1.5,NaN,'3'].every(n=>spend({paid:9,free:9},n)===null));for(const v of['{{{','null','[]','{"paid":-3,"free":"9","own":["<b>","tofu_king","tofu_king"],"log":[null,{"id":"<img>","n":1},{"id":"candy1","n":"x"}]}'])o('망가진 저장 '+v.slice(0,12),(d=>d.paid==0&&d.free==0&&!d.log.length&&d.own.length<2)(createTrial(box({'candy-trial':v})).data));
process.exit(bad?1:0);
