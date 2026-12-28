import {online} from '../js/rank.js';import {board,TOP} from '../js/rules.js';
const f0=globalThis.fetch;globalThis.fetch=(u,o)=>f0(String(u).replace('https://firestore.googleapis.com','http://127.0.0.1:8080').replace(/https:\/\/(identitytoolkit|securetoken)\.googleapis\.com/,'http://127.0.0.1:9099/$1.googleapis.com'),o);
const mk=()=>{const m={};return{get:k=>m[k]??null,set:(k,v)=>{m[k]=v}}},cfg={apiKey:'fake',projectId:'demo-game'};import {as} from './signed.mjs';const s=mk(),a=online(s,cfg,as('rule-a')),b=online(mk(),cfg,as('rule-b')),anon=online(mk(),cfg);
const t=async(l,f)=>{try{const r=await f();console.log('ok  ',l,r.rank+'/'+r.total,'best',r.best)}catch(e){console.log('deny',l,String(e.message).slice(0,60))}};
await t('old season write',()=>a.submit('kimbap-easy','가나',12000));await t(board('kimbap','easy'),()=>a.submit(board('kimbap','easy'),'가나',300));await t('other joins s2',()=>b.submit(board('kimbap','easy'),'다라',900));await t('old season kept',()=>a.submit('kimbap-easy','가나',1));
for(const g of['mandu','fridge','chef'])await t(board(g,'hard'),()=>a.submit(board(g,'hard'),'가나',700));for(const x of['kimbap-easy-s3','kimbap-easy-s22','x-easy-s2'])await t('must deny '+x,()=>a.submit(x,'가나',5));for(const[g,n]of Object.entries(TOP)){await t('must deny '+g+' '+(n+1),()=>b.submit(g+'-hard','다라',n+1));await t(g+' 한도까지',()=>b.submit(g+'-hard','다라',n))}

await t('must deny anonymous',()=>anon.submit(board('egg','easy'),'익명',5));
// users: 본인만 읽고 쓴다. 정해진 모양이 아니면 거절한다
const R='http://127.0.0.1:8080/v1/projects/demo-game/databases/(default)/documents/users',tk=async n=>(await as(n).token()),A=await tk('rule-a'),B=await tk('rule-b'),F=(x={})=>({fields:{nick:{stringValue:''},farm:{stringValue:'{}'},best:{mapValue:{fields:{}}},...x}});
const u=async(l,want,method,id,who,body)=>{const r=await f0(R+(id[0]=='?'?id:'/'+id),{method,headers:{'content-type':'application/json',...who&&{authorization:'Bearer '+who.token}},...body&&{body:JSON.stringify(body)}});console.log((r.status==200)==want?'ok  ':'FAIL',l,r.status)};
await u('내 것 쓰기',true,'PATCH',A.uid,A,F());await u('내 것 읽기',true,'GET',A.uid,A);await u('남의 것 읽기 거절',false,'GET',A.uid,B);await u('로그인 없이 읽기 거절',false,'GET',A.uid);await u('남의 것 쓰기 거절',false,'PATCH',A.uid,B,F());await u('목록 보기 거절',false,'GET','?pageSize=5',A);
await u('모르는 칸 거절',false,'PATCH',A.uid,A,F({x:{stringValue:'a'}}));await u('너무 큰 한입타운 거절',false,'PATCH',A.uid,A,F({farm:{stringValue:'a'.repeat(30001)}}));await u('남의 것 지우기 거절',false,'DELETE',A.uid,B);await u('내 것 지우기',true,'DELETE',A.uid,A);
