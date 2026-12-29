// 순위 합치기(rank-merge.mjs)를 시험용 저장소에서 해 본다
import {execFileSync} from 'child_process';import fs from 'fs';import os from 'os';import path from 'path';
const P=process.env.GCLOUD_PROJECT||'demo-game',N=`projects/${P}/databases/(default)/documents`,H='http://127.0.0.1:8080/v1/',o=(n,k,x)=>console.log(k?'ok  ':'FAIL',n,k?'':JSON.stringify(x??'')),A={'content-type':'application/json',authorization:'Bearer owner'};
const put=l=>fetch(`${H}${N}:commit`,{method:'POST',headers:A,body:JSON.stringify({writes:l.map(([b,u,s,n='닉'+u])=>({update:{name:`${N}/boards/${b}/scores/${u}`,fields:{nick:{stringValue:n},score:{integerValue:String(s)}}}}))})}).then(r=>{if(!r.ok)throw new Error('put '+r.status)}),get=async(b,u)=>{const r=await fetch(`${H}${N}/boards/${b}/scores/${u}`,{headers:A});return r.ok?+(await r.json()).fields.score.integerValue:null};
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rank-')),run=(...a)=>execFileSync(process.execPath,[new URL('rank-merge.mjs',import.meta.url).pathname,...a],{env:{...process.env,FIRESTORE_EMULATOR_HOST:'127.0.0.1:8080',GCLOUD_PROJECT:P,BACKUP:dir,NODE_OPTIONS:''},encoding:'utf8'});
await put([['tofu-easy-s2','ma',10],['tofu-normal-s2','ma',90],['tofu-hard-s2','ma',50],['tofu-hard-s2','mb',7],['tofu-one-s2','mc',500],['tofu-easy-s2','mc',400],['tofu-one-s2','md',5],['tofu-easy-s2','md',60],['tofu-easy','ma',3],['mandu-easy-s2','ma',11],['kart-hard-s2','ma',12]]);
await put(Array.from({length:310},(_,i)=>['tok-easy-s2','p'+i,i]));
const dry=run();o('세기만 하면 그대로',/세기만/.test(dry)&&await get('tofu-easy-s2','ma')==10&&await get('tofu-one-s2','ma')==null&&!fs.readdirSync(dir).length,dry);
const out=run('--go');o('끝까지 확인함',/모든 사람의 가장 높은 점수/.test(out),out);
o('가장 높은 것만 남음',await get('tofu-one-s2','ma')==90&&await get('tofu-one-s2','mb')==7&&await get('tofu-one-s2','mc')==500&&await get('tofu-one-s2','md')==60);
o('옛 기록은 지움',(await Promise.all(['easy','normal','hard'].map(k=>get(`tofu-${k}-s2`,'ma')))).every(x=>x==null));
o('300명이 넘어도 모두',await get('tok-one-s2','p309')==309&&await get('tok-one-s2','p0')==0&&await get('tok-easy-s2','p309')==null);
o('다른 게임과 첫 시즌은 그대로',await get('mandu-easy-s2','ma')==11&&await get('kart-hard-s2','ma')==12&&await get('tofu-easy','ma')==3);
o('지우기 전 것을 적어 둠',fs.readdirSync(dir).length==1&&JSON.parse(fs.readFileSync(path.join(dir,fs.readdirSync(dir)[0]))).find(x=>x.id=='tofu').docs.length==8);
o('한 번 더 해도 같음',/모든 사람의/.test(run('--go'))&&await get('tofu-one-s2','ma')==90);fs.rmSync(dir,{recursive:true});
