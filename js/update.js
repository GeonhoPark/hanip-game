// 게임 파일을 휴대폰에 저장하고(내주는 일은 sw.js), 새 버전이 나오면 놀이를 방해하지 않는 때에 바꾼다.
// files.json에 파일마다 내용으로 만든 번호가 있다. 바뀐 파일만 받고, 하나라도 어긋나면 예전 버전을 그대로 쓴다.
// 개발용 미리보기(포트가 있는 주소)에서는 켜지 않는다. 시험은 저장소의 sw-test를 '1'로 두고 켠다
import {korean} from './lang.js';
import {native} from './native.js';
const BOX='hanip',WAYS=6,EVERY=60e3;
// moved: 새 버전으로 바꿔 놓고 화면을 새로 열려던 참이다
let moved=false,gone=false,ask=null,touched=false,boot=true,ready='',last=0,working=null,busy=()=>true;
// 안드로이드와 컴퓨터의 크롬은 "홈 화면에 추가" 창을 띄울 기회를 한 번 준다. 설정 창의 단추가 쓴다
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});addEventListener('appinstalled',()=>{ask=null});
export const app={get on(){return native||matchMedia('(display-mode:standalone)').matches||navigator.standalone===true},get can(){return!!ask},
  async add(){const e=ask;ask=null;if(!e)return false;await e.prompt();return(await e.userChoice).outcome=='accepted'}};
// 앱은 파일을 이미 담고 있고, 새 버전은 플레이스토어에서 받는다
const on=()=>{try{return!native&&'serviceWorker'in navigator&&'caches'in window&&(!location.port||localStorage.getItem('sw-test')=='1')}catch{return false}};
// 지금 쓰는 저장본의 버전
export const version=async()=>{try{return await(await(await caches.open(BOX)).match('/current'))?.text()||''}catch{return''}};
// 이 화면을 열 때의 버전. 바꿔 놓은 뒤 휴대폰이 화면을 재워서 새로 열리지 못하면, 나중에 불러오는 파일만 새 버전이라 앞서 연 파일과 어긋난다
const born=on()?version():null;
// 한입타운이나 게임을 불러오기 전에 본다. 버전이 어긋났으면 화면을 새로 열고 true
export async function stale(){const a=await born;if(!a||!navigator.serviceWorker.controller)return false;const b=await version();if(!b||a==b)return false;location.reload();return true}
// 나중에 불러오는 화면(퀘스트, 게임 같은 것)은 이것으로 부른다. 앞서 연 파일과 버전이 어긋나면 화면을 새로 연다.
// 저장본을 쓰지 않는 브라우저(카카오톡 안의 화면)는 버전을 몰라서, 파일이 서로 맞지 않는다는 오류가 났을 때 한 번만 새로 연다
export async function load(get){const wait=()=>new Promise(()=>{});if(await stale())return wait();
  try{return await get()}catch(e){if(!(e instanceof SyntaxError)||native)throw e;try{if(Date.now()-sessionStorage.getItem('mixed')<6e4)throw e;sessionStorage.setItem('mixed',Date.now())}catch{throw e}location.reload();return wait()}}
const use=async v=>(await caches.open(BOX)).put('/current',new Response(v));
const olds=async v=>(await caches.keys()).filter(k=>k.startsWith(BOX+'-')&&k!=BOX+'-'+v);
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,16);
// no-cache: 브라우저가 예전 파일을 따로 기억해 두었다가 새 버전에 섞어 쓰지 않게 한다
const keepable=(b,r,hash)=>new Response(b,{headers:{'content-type':r.headers.get('content-type')||'','cache-control':'no-cache','x-hash':hash}});
async function fill({v,files}){const from=await Promise.all((await olds(v)).map(k=>caches.open(k))),to=await caches.open(BOX+'-'+v),todo=Object.entries(files);
  const one=async(path,hash)=>{for(const c of[to,...from]){const r=await c.match(path);if(r?.headers.get('x-hash')==hash){if(c!=to)await to.put(path,keepable(await r.arrayBuffer(),r,hash));return}}
    const r=await fetch(path+'?'+hash,{cache:'no-cache'}),b=await r.arrayBuffer();if(!r.ok||hex(await crypto.subtle.digest('SHA-256',b))!=hash)throw new Error(korean`다른 버전의 파일 ${path}`);
    await to.put(path,keepable(b,r,hash))};
  await Promise.all(Array.from({length:WAYS},async()=>{let f;while(f=todo.shift())await one(...f)}))}
// 새 버전이 있는지 보고 받아 둔다. 처음이면 바로 쓰고, 아니면 바꿀 때를 기다린다
const check=()=>working??=(async()=>{last=Date.now();const r=await fetch('files.json',{cache:'no-cache'});if(!r.ok)return;const l=await r.json(),had=await version();
  if(l.v!=had){await fill(l);if(had){ready=l.v;early();return}await use(l.v)}ready='';for(const k of await olds(l.v))await caches.delete(k)})().catch(e=>console.warn('저장',e)).finally(()=>{working=null});
// 새 버전이 준비됐고 게임, 방, 한입타운, 창이 열려 있지 않으면 바꾸고 화면을 새로 연다
export async function freshen(){if(!ready||gone||busy())return;gone=true;try{await use(ready);moved=true;location.reload()}catch(e){gone=false;console.warn('저장',e)}}
// 다른 앱으로 간 것인지, 다른 주소로 떠나는 중인지 잠깐 기다려 가린다. 떠나는 중이면 건드리지 않는다
addEventListener('pagehide',()=>{gone=true});addEventListener('pageshow',()=>{gone=false});
const away=()=>setTimeout(()=>{if(document.hidden)freshen()},400);
// 막 열었고 아직 아무것도 누르지 않았을 때만 저절로 바꾼다. 그 뒤에는 홈으로 돌아오거나 화면을 떠날 때 바꾼다
const early=()=>{if(boot&&!touched)freshen()};
export async function keep(isBusy){if(!on())return;busy=isBusy;const had=await version();
  for(const t of['pointerdown','keydown'])addEventListener(t,()=>{touched=true},{capture:true,once:true});setTimeout(()=>{boot=false},15000);
  addEventListener('visibilitychange',()=>{if(document.hidden)away();else if(moved&&!busy())location.reload();else if(Date.now()-last>EVERY)check()});
  // 처음 온 사람은 화면이 다 열린 다음에 저장을 시작한다
  if(!had)await new Promise(r=>{const go=()=>setTimeout(r,2500);document.readyState=='complete'?go():addEventListener('load',go,{once:true})});
  try{await navigator.serviceWorker.register('sw.js')}catch(e){console.warn('sw',e);return}await check()}
