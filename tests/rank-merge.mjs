// 난이도를 하나로 합친 게임(js/rules.js의 SINGLE)의 온라인 순위를 합친다: 사람마다 쉬움, 보통, 어려움 가운데 가장 높은 점수 하나만 남기고 나머지는 지운다.
// node rank-merge.mjs        몇 개가 남고 지워지는지 세기만 한다
// node rank-merge.mjs --go   지우기 전 순위를 저장소 밖 ~/projects/hanip-backup에 적어 두고 합친다. 지운 순위는 되돌릴 수 없으니 사용자에게 먼저 묻는다
// 사람마다 쓰기와 지우기를 한 번에 해서, 중간에 멈춰도 점수가 사라지지 않고 다시 돌리면 이어진다. 시즌이 없는 첫 시즌 순위는 건드리지 않는다
import fs from 'fs';import os from 'os';import path from 'path';import {createRequire} from 'module';
import {SINGLE,board} from '../js/rules.js';
const require=createRequire(import.meta.url),emu=process.env.FIRESTORE_EMULATOR_HOST,P=process.env.GCLOUD_PROJECT||'mini-bddfc',KEYS=['one','easy','normal','hard'],wait=ms=>new Promise(r=>setTimeout(r,ms));
const name=`projects/${P}/databases/(default)/documents`,base=(emu?`http://${emu}`:'https://firestore.googleapis.com')+'/v1/';
async function token(){if(emu)return'owner';const L='firebase-tools/lib/',a=require(L+'auth'),o={project:P};a.setActiveAccount(o,a.getGlobalDefaultAccount());await require(L+'requireAuth').requireAuth(o);return require(L+'apiv2').getAccessToken()}
async function list(b){const l=[];let next='';do{const r=await fetch(`${base}${name}/boards/${b}/scores?pageSize=300${next&&'&pageToken='+encodeURIComponent(next)}`),j=await r.json();if(!r.ok)throw new Error(`${b}를 읽지 못했어요: ${j.error?.message||r.status}`);l.push(...j.documents||[]);next=j.nextPageToken||''}while(next);return l}
const score=d=>+d.fields.score.integerValue;
// 게임 하나를 사람마다 묶는다
export async function plan(id){const m=new Map(),lists=await Promise.all(KEYS.map(k=>list(board(id,k))));lists.forEach((l,i)=>l.forEach(d=>{const u=d.name.split('/').pop();if(!m.has(u))m.set(u,{});m.get(u)[KEYS[i]]=d}));
  const people=[...m].map(([uid,at])=>{const all=Object.values(at),old=KEYS.slice(1).map(k=>at[k]).filter(Boolean),top=all.reduce((a,b)=>score(b)>score(a)?b:a);return{uid,at,old,top}});return{id,people,lists,old:people.reduce((n,p)=>n+p.old.length,0)}}
export async function merge(p,t){const to=board(p.id,'one');let n=0;for(const x of p.people){if(!x.old.length)continue;const one=x.at.one,writes=[];
    if(!one||score(one)<score(x.top))writes.push({update:{name:`${name}/boards/${to}/scores/${x.uid}`,fields:{nick:(one||x.top).fields.nick,score:x.top.fields.score}},currentDocument:one?{updateTime:one.updateTime}:{exists:false}});
    // 그 사이에 점수가 바뀌었으면 이 사람은 건너뛰고 다음 번에 다시 센다
    for(const d of x.old)writes.push({delete:d.name,currentDocument:{updateTime:d.updateTime}});
    const r=await fetch(`${base}${name}:commit`,{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+t},body:JSON.stringify({writes})});if(r.ok)n++;else{const j=await r.json();if(!/FAILED_PRECONDITION|ALREADY_EXISTS|ABORTED|NOT_FOUND/.test(j.error?.status))throw new Error(j.error?.message||r.status)}}
  return n}
async function main(){const go=process.argv.includes('--go');let plans=await Promise.all(SINGLE.map(plan));const show=l=>{for(const p of l)console.log(`${p.id.padEnd(8)} 사람 ${p.people.length}명, 지금 기록 ${p.lists.reduce((n,x)=>n+x.length,0)}개 (쉬움 ${p.lists[1].length}, 보통 ${p.lists[2].length}, 어려움 ${p.lists[3].length}, 합친 것 ${p.lists[0].length}) → 남는 기록 ${p.people.length}개, 지우는 기록 ${p.old}개`)};show(plans);
  if(!go){console.log('\n세기만 했어요. 아무것도 바꾸지 않았어요.');return}
  const dir=process.env.BACKUP||path.join(os.homedir(),'projects/hanip-backup');fs.mkdirSync(dir,{recursive:true,mode:0o700});const f=path.join(dir,`ranking-${new Date().toISOString().replace(/[:.]/g,'-')}.json`),data=JSON.stringify(plans.map(p=>({id:p.id,docs:p.lists.flat()})),null,1);fs.writeFileSync(f,data,{mode:0o600,flag:'wx'});if(fs.readFileSync(f,'utf8')!==data)throw new Error('지우기 전 순위를 적어 두지 못해서 멈췄어요');
  console.log('\n지우기 전 순위를 적어 뒀어요: '+f);const want=new Map(plans.flatMap(p=>p.people.map(x=>[p.id+'/'+x.uid,score(x.top)]))),t=await token();
  for(let i=0;i<4&&plans.some(p=>p.old);i++){if(i)await wait(500);await Promise.all(plans.map(p=>merge(p,t)));plans=await Promise.all(SINGLE.map(plan))}
  console.log('\n합친 뒤');show(plans);const have=new Map(plans.flatMap(p=>p.people.map(x=>[p.id+'/'+x.uid,x.at.one?score(x.at.one):-1]))),bad=[...want].filter(([k,v])=>!(have.get(k)>=v)).length;
  if(bad||plans.some(p=>p.old)){console.log(`FAIL 확인이 필요해요: 최고 점수가 맞지 않는 사람 ${bad}명, 남은 옛 기록 ${plans.reduce((n,p)=>n+p.old,0)}개`);process.exitCode=1}else console.log('모든 사람의 가장 높은 점수가 남아 있어요.')}
if(process.argv[1]&&path.resolve(process.argv[1])==new URL(import.meta.url).pathname)main().catch(e=>{console.error('FAIL '+e.message);process.exitCode=1});
