// 접속 상태의 보안 규칙: 자기 칸은 자기만 보고, 남의 칸에는 자기 이름으로만 적는다
import {as} from './signed.mjs';
const D='http://127.0.0.1:9000/',NS='?ns=demo-game-default-rtdb',T={'.sv':'timestamp'};let bad=0;
const q=async(m,p,v,t)=>(await fetch(D+p+'.json'+NS+(t?'&auth='+t:''),{method:m,body:v===undefined?undefined:JSON.stringify(v)})).status,ex=async(n,w,...a)=>{const s=await q(...a),ok=(s==200)==w;if(!ok)bad++;console.log(ok?'ok  ':'BAD ',n,s)};
const a=(await as('ona').token()).token,b=(await as('onb').token()).token,anon=(await(await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake',{method:'POST',headers:{'content-type':'application/json'},body:'{"returnSecureToken":true}'})).json());
await ex('친구 칸에 적기',true,'PUT','online/onb/ona',{t:T,d:'pang'},a);await ex('방 번호와 함께',true,'PUT','online/onb/ona',{t:T,d:'room',r:'0123'},a);await ex('나갔다고 적기',true,'PUT','online/onb/ona',{t:T},a);
await ex('여러 친구에게 한 번에',true,'PATCH','',{'online/onb/ona':{t:T,d:'on'},'online/onc/ona':{t:T,d:'on'}},a);
await ex('내 칸 보기',true,'GET','online/onb',undefined,b);await ex('남의 칸 보기',false,'GET','online/onb',undefined,a);await ex('남의 칸의 내 것 보기',false,'GET','online/onb/ona',undefined,a);await ex('로그인 없이 보기',false,'GET','online/onb');await ex('모두 보기',false,'GET','online',undefined,a);
await ex('다른 사람인 척',false,'PUT','online/onc/onb',{t:T,d:'on'},a);await ex('로그인 없이 적기',false,'PUT','online/onb/ona',{t:T,d:'on'});await ex('익명으로 적기',false,'PUT','online/onb/'+anon.localId,{t:T,d:'on'},anon.idToken);await ex('자기 칸에 자기 적기',false,'PUT','online/ona/ona',{t:T,d:'on'},a);
await ex('시각 속이기',false,'PUT','online/onb/ona',{t:5,d:'on'},a);await ex('시각 없이',false,'PUT','online/onb/ona',{d:'on'},a);await ex('이상한 글',false,'PUT','online/onb/ona',{t:T,d:'<b>'},a);await ex('이상한 방 번호',false,'PUT','online/onb/ona',{t:T,d:'room',r:'12a4'},a);await ex('방이 아닌데 방 번호',false,'PUT','online/onb/ona',{t:T,d:'on',r:'1234'},a);await ex('다른 값',false,'PUT','online/onb/ona',{t:T,x:1},a);
await ex('받은 사람이 고치기',false,'PUT','online/onb/ona',{t:T,d:'on'},b);await ex('받은 사람이 지우기',true,'DELETE','online/onb/ona',undefined,b);await ex('보낸 사람이 지우기',true,'DELETE','online/onc/ona',undefined,a);await ex('남의 칸 통째로 지우기',false,'DELETE','online/onb',undefined,a);await ex('내 칸 통째로 지우기',true,'DELETE','online/onb',undefined,b);
console.log('bad',bad);process.exit(bad?1:0);
