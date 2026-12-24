import {online} from '../js/rank.js';import {board} from '../js/rules.js';
const f0=globalThis.fetch;globalThis.fetch=(u,o)=>f0(String(u).replace('https://firestore.googleapis.com','http://127.0.0.1:8080').replace(/https:\/\/(identitytoolkit|securetoken)\.googleapis\.com/,'http://127.0.0.1:9099/$1.googleapis.com'),o);
const mk=()=>{const m={};return{get:k=>m[k]??null,set:(k,v)=>{m[k]=v}}},cfg={apiKey:'fake',projectId:'demo-game'};const s=mk(),a=online(s,cfg),b=online(mk(),cfg);
const t=async(l,f)=>{try{const r=await f();console.log('ok  ',l,r.rank+'/'+r.total,'best',r.best)}catch(e){console.log('deny',l,String(e.message).slice(0,60))}};
await t('old season write',()=>a.submit('kimbap-easy','가나',12000));await t(board('kimbap','easy'),()=>a.submit(board('kimbap','easy'),'가나',300));await t('other joins s2',()=>b.submit(board('kimbap','easy'),'다라',900));await t('old season kept',()=>a.submit('kimbap-easy','가나',1));
for(const x of['kimbap-easy-s3','kimbap-easy-s22','x-easy-s2'])await t('must deny '+x,()=>a.submit(x,'가나',5));await t('must deny 200001',()=>a.submit(board('egg','hard'),'가나',200001));
