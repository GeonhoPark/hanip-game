// 자동 화질: 느리면 내려가고, 빠르면 그대로고, 낮춰도 소용없으면 되돌아온다
import {readFileSync} from 'fs';
const src=readFileSync(new URL('../js/look.js',import.meta.url),'utf8').replace(/import \* as T.*\n/,'const T={};');
const {createQuality,wants}=await import('data:text/javascript,'+encodeURIComponent(src));
const mk=(init={})=>{const m={...init};return{get:k=>m[k]??null,set:(k,v)=>{m[k]=String(v)},m}},today=new Date().toDateString();
let bad=0;const ok=(n,c,x='')=>{console.log(c?'ok':'FAIL',n,x);if(!c)bad++};
const run=(s,ms,n=2000)=>{const a=[],q=createQuality(s,l=>a.push(l));for(let i=0;i<n;i++)q.frame(ms(q.level,i));return{q,a}};
let s=mk();ok('fast stays full',run(s,()=>16.7).q.level==0&&!s.m['look-q']);
s=mk();ok('one step is enough',run(s,l=>[30,18][l]).q.level==1&&s.m['look-q']=='1|'+today);
s=mk();ok('two steps',run(s,l=>[45,33,20][l]).q.level==2);
s=mk();ok('still slow: basic next time',(run(s,l=>[90,60,45][l]),!wants(s)),s.m['look-q']);
s=mk();ok('30fps cap keeps full',run(s,()=>33.3).q.level==0&&wants(s),s.m['look-q']);
s=mk({'look-q':'3|yesterday'});ok('next day tries again',wants(s)&&run(s,()=>16.7).q.level==0);
s=mk({'look-q':'1|'+today});ok('remembers today',run(s,()=>16.7).a[0]==1);
{const farm=(s,ms)=>{const q=createQuality(s,()=>{},4,40);for(let i=0;i<4000;i++)q.frame(ms(q.level,i));return q.level};ok('farm: low power 30fps stays full',farm(mk(),(l,i)=>i%9?33.3:50)==0);ok('farm: slow phone steps down once',farm(mk(),l=>[60,34][l])==1);ok('farm: very slow reaches the last step',farm(mk(),l=>[120,95,75,60][l])==3)}
s=mk({look:'rich'});ok('fixed',run(s,()=>90).q.level==0);ok('forced basic',!wants(mk({look:'basic'})));
s=mk();ok('tab switch ignored',run(s,(l,i)=>i%50?16.7:9000).q.level==0);
s=mk();{let t=0;const q=createQuality(s,()=>{});while(q.level<2&&t<60000){q.frame(700);t+=700}ok('very slow phone drops within 10s',q.level==2&&t<10000,t+'ms')}
s=mk();ok('noisy but fine',run(s,(l,i)=>i%10?16:60).q.level==0);
console.log('bad',bad);process.exit(bad?1:0);
