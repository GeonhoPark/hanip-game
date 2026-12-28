// 실제 Firebase에서 고객센터가 되는지 확인한다. 점검용 문의 하나를 보냈다가 바로 지운다. npm run check:live
import {firebase as c} from '../js/config.js';globalThis.addEventListener=()=>{};const{createSupport}=await import('../js/support.js');
let bad=0;const o=(l,ok,x='')=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',l,x)},q=async(m,p,v)=>(await fetch(`${c.databaseURL}/${p}.json`,{method:m,body:v&&JSON.stringify(v)})).status;
o('문의 목록은 못 봄',await q('GET','tickets')==401);o('공지는 누구나 봄',await q('GET','notices')==200);o('공지는 관리자만 씀',await q('PUT','notices/1000000000000',{t:'x',x:'x'})==401);o('남의 문의 번호는 못 봄',await q('GET','box/x')==401);
o('접속 상태는 남이 못 봄',await q('GET','online')==401&&await q('GET','online/x')==401);o('접속 상태는 로그인해야 적음',await q('PUT','online/x/y',{t:{'.sv':'timestamp'}})==401);
const m=new Map(),s=createSupport({store:{get:k=>m.get(k)||'',set:(k,v)=>m.set(k,v)},url:c.databaseURL,account:{user:null,now:Date.now},nick:()=>'점검'});let id='';
try{id=await s.send({k:'etc',x:'자동 점검이에요',info:false});const[t]=await s.list();o('문의를 보내고 읽음',t?.id==id&&t.log.m00.x=='자동 점검이에요');await s.more(t,'한 번 더');o('더 적기',Object.keys((await s.list())[0].log).length==2);o('운영자인 척은 막힘',await q('PATCH','tickets/'+id,{'log/m02':{w:'a',x:'x',t:{'.sv':'timestamp'}}})==401)}catch(e){o(e.message,false)}
finally{if(id){await s.remove({id}).catch(()=>{});o('점검용 문의를 지움',!(await s.list()).length&&await(await fetch(`${c.databaseURL}/tickets/${id}.json`)).json()===null)}}process.exit(bad?1:0);
