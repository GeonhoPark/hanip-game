// 아이템이 나오는 시각과 효과 시간 시험
import {rules,numbers} from '../js/rules.js';
import {createItems,ITEMS} from '../js/items.js';
const ok=(n,c)=>console.log(c?'ok  ':'FAIL',n);
const mk=(id,multi,D,seed=1)=>{let a=seed,L=[],t=0;const h=k=>({spawn:()=>L.push([k+' spawn',+t.toFixed(1)]),start:()=>L.push([k+' start',+t.toFixed(1)]),end:()=>L.push([k+' end',+t.toFixed(1)])});const mp=!multi?null:{slot:0,roster:[{slot:0},{slot:1}],behind:()=>false,prank(){},fork:()=>()=>(a=a*16807%2147483647)/2147483647};if(!multi)Math.random=()=>(a=a*16807%2147483647)/2147483647;const I=createItems({id,mp,hooks:{oil:h('oil'),bean:h('bean'),ev:h('ev')}});I.reset(D);return{I,L,run(s){for(let i=0;i<s*60;i++){t+=1/60;I.step(1/60)}}}};
for(const m of['easy','normal','hard']){const x=mk('kimbap',false,rules('kimbap')[m]);x.run(120);console.log(m,JSON.stringify(x.L))}
let x=mk('kimbap',false,rules('kimbap').easy);x.run(9.1);x.I.take('oil');ok('active',x.I.active('oil'));x.run(5.8);ok('still',x.I.active('oil'));x.run(.3);ok('ended once',!x.I.active('oil')&&x.L.filter(l=>l[0]=='oil end').length==1);
const p=mk('kimbap',true,rules('kimbap').hard),q=mk('kimbap',true,rules('kimbap').hard);p.run(17);p.I.take('oil');p.run(100);q.run(117);ok('multi: same times whoever takes it',JSON.stringify(p.L.filter(l=>/spawn/.test(l[0])))==JSON.stringify(q.L.filter(l=>/spawn/.test(l[0]))));
x=mk('kimbap',true,rules('kimbap').easy);x.run(9.1);x.I.take('oil');x.I.out();ok('out ends effect',!x.I.active('oil'));const n=x.L.length;x.run(40);ok('schedule goes on after out',x.L.length>n);
x=mk('kimbap',false,rules('kimbap').easy);x.run(9.1);x.I.take('oil');x.I.reset(rules('kimbap').easy);ok('reset ends effect',!x.I.active('oil'));
const b=numbers(rules('tofu').easy,ITEMS.tofu.find(i=>i.id=='bean'));ok('bean first 10.8, every 22±4, life 7',b.first==10.8&&b.every==22&&b.spread==4&&b.life==7);x=mk('tofu',false,rules('tofu').easy);x.run(200);const g=x.L.map(l=>l[1]).map((v,i,a)=>i?v-a[i-1]:22+7);ok('bean gaps 25..33',g.every(v=>v>=24.9&&v<=33.1));
ITEMS.kimbap.push({id:'ev',kind:'event',name:'시험'});x=mk('kimbap',false,rules('kimbap').easy);x.run(60);console.log('event',JSON.stringify(x.L.filter(l=>/ev/.test(l[0]))));

const F=(id,k,multi,behind)=>{const L=[],mp=!multi?null:{slot:0,roster:[{slot:0,nick:'a'},{slot:1,nick:'b'}],behind:()=>behind,sent:0,prank(){this.sent++},fork:()=>Math.random};const I=createItems({id,mp,hooks:Object.fromEntries(ITEMS[id].map(i=>[i.id,{spawn(){},start:()=>L.push('start '+i.id),end:()=>L.push('end '+i.id),aim:(t,a)=>L.push('aim '+t)}]))});I.reset(rules(id).easy);return{I,L,mp}};
let f=F('pancake','syrup',null);f.I.take('syrup');ok('syrup 3 uses then ends',f.I.use('syrup')&&f.I.use('syrup')&&f.I.use('syrup')&&!f.I.use('syrup')&&f.L.join()=='start syrup,end syrup');
f=F('pancake','syrup',true,true);f.I.take('syrup');let u=0;while(f.I.use('syrup'))u++;ok('behind gets 4',u==4);
{const go=(n,f)=>{for(let i=0;i<n*60;i++)f.I.step(1/60)};
f=F('tofu','ice',null);f.I.take('ice');go(9.8,f);const a=f.I.active('ice');go(.3,f);ok('ice ends after 10 s',a&&!f.I.active('ice'));
f=F('tofu','ice',null);f.I.take('ice');f.I.take('ice');f.I.take('ice');ok('ice does not stack: one hit',f.I.use('ice')&&!f.I.use('ice'));
f=F('tofu','ice',null);f.I.take('ice');go(6,f);f.I.take('ice');ok('eating again: back to 10 s, not more',Math.abs(f.I.left('ice')-10)<.01);go(10.1,f);ok('and then ends',!f.I.active('ice'));
f=F('tofu','ice',true,true);f.I.take('ice');ok('behind: still 10 s and one hit',f.I.left('ice')==10&&f.I.use('ice')&&!f.I.use('ice'));
f=F('pancake','syrup',null);f.I.take('syrup');go(60,f);ok('syrup has no time limit',f.I.active('syrup'))}
f=F('egg','grease',true,false);f.I.take('grease');ok('prank is sent, not applied to me',f.mp.sent==1&&!f.I.active('grease'));f.mp.onPrank(1,0,1);for(let i=0;i<50;i++)f.I.step(1/60);const early=f.I.active('grease');for(let i=0;i<20;i++)f.I.step(1/60);ok('victim: starts at the agreed second',!early&&f.I.active('grease'));for(let i=0;i<310;i++)f.I.step(1/60);ok('victim: ends after 5 s',!f.I.active('grease'));f.mp.onPrank(0,1,9);for(let i=0;i<400;i++)f.I.step(1/60);ok('others untouched',!f.I.active('grease'));
const s0=F('egg','grease',null);ok('no prank when alone',!ITEMS.egg.filter(i=>i.multi).some(i=>{try{s0.I.life(i.id);return true}catch{return false}}));