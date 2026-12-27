// 난이도별 칭호 기준과, 한도를 넘는 점수를 한도로 맞춰 올리는지 시험
import {titleOf,rules,TOP} from '../js/rules.js';
import {online} from '../js/rank.js';
const o=(n,ok,...a)=>console.log(ok?'ok  ':'FAIL',n,...a);
const R=[[0,'a'],[600,'b'],[1500,'c'],[3000,'d'],[5000,'e'],[8000,'f']],at=(k,s)=>titleOf('chef',k,R,s);
o('0점도 칭호가 있다',['easy','normal','hard'].every(k=>at(k,0)=='a'));
o('어려울수록 같은 점수에 높은 칭호',at('easy',2000)<=at('normal',2000)&&at('normal',2000)<=at('hard',2000)&&at('easy',2000)<at('hard',2000));
o('배수가 없는 게임은 적힌 그대로',titleOf('egg','hard',R,599)=='a'&&titleOf('egg','hard',R,600)=='b');
for(const k of['easy','normal','hard']){o('pancake slide '+k,rules('pancake')[k].slide.from>0&&rules('pancake')[k].slide.grow>0);o('shrimp late '+k,['from','thin','fast'].every(x=>rules('shrimp')[k].late[x]>0));o('mandu wind '+k,rules('mandu')[k].wind>.3);o('chef flee '+k,rules('chef')[k].flee>0&&rules('chef')[k].react>0)}
const sent=[];globalThis.fetch=async(u,q={})=>{const b=q.body&&JSON.parse(q.body);if(q.method=='PATCH')sent.push(+b.fields.score.integerValue);const J=x=>({ok:true,status:200,json:async()=>x});if(!q.method||q.method=='GET')return{ok:false,status:404};return J(/Aggregation/.test(u)?[{result:{aggregateFields:{n:{integerValue:'0'}}}}]:/runQuery/.test(u)?[]:{})};
const net=online({get:()=>null,set(){}},{apiKey:'k',projectId:'p'},{enabled:true,token:async()=>({uid:'me',token:'t'})});
await net.submit('shrimp-easy-s2','가나',TOP.shrimp+5000);await net.submit('shrimp-easy-s2','가나',700);o('한도를 넘으면 한도로, 아니면 그대로',sent.join()==TOP.shrimp+',700',sent);
