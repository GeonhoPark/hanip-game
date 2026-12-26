// 게임 파일을 휴대폰에 저장하는 일(sw.js)을 켜고, 새 버전이 나오면 놀이를 방해하지 않는 때에 바꾼다.
// 개발용 미리보기(포트가 있는 주소)에서는 켜지 않는다. 시험은 저장소의 sw-test를 '1'로 두고 켠다
let gone=false,ask=null,touched=false,boot=true,asked=false,stale=false,reg=null,busy=()=>true;
// 안드로이드와 컴퓨터의 크롬은 "홈 화면에 추가" 창을 띄울 기회를 한 번 준다. 설정 창의 단추가 쓴다
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});addEventListener('appinstalled',()=>{ask=null});
export const app={get on(){return matchMedia('(display-mode:standalone)').matches||navigator.standalone===true},get can(){return!!ask},
  async add(){const e=ask;ask=null;if(!e)return false;await e.prompt();return(await e.userChoice).outcome=='accepted'}};
const on=()=>{try{return'serviceWorker'in navigator&&(!location.port||localStorage.getItem('sw-test')=='1')}catch{return false}};
// 새 버전이 준비됐고 게임, 방, 농장, 창이 열려 있지 않으면 바꾼다. 바뀌면 화면을 새로 연다
export function freshen(){if(gone||busy())return;if(stale){gone=true;location.reload();return}if(reg?.waiting&&!asked){asked=true;reg.waiting.postMessage('go');setTimeout(swap,1500)}}
// 넘어가라고 했는데 예전 것이 일을 붙잡고 있으면 바뀌었다는 소식이 안 온다. 그래도 화면을 새로 열면 넘어간다. 그사이 놀기 시작했으면 다음 기회로 미룬다
const swap=()=>{stale=true;freshen()};
// 다른 앱으로 간 것인지, 다른 주소로 떠나는 중인지 잠깐 기다려 가린다. 떠나는 중이면 건드리지 않는다
addEventListener('pagehide',()=>{gone=true});addEventListener('pageshow',()=>{gone=false});
const away=()=>{if(document.hidden)setTimeout(()=>{if(document.hidden)freshen()},400)};
// 막 열었고 아직 아무것도 누르지 않았을 때만 저절로 바꾼다. 그 뒤에는 홈으로 돌아오거나 화면을 떠날 때 바꾼다
const early=()=>{if(boot&&!touched)freshen()};
export async function keep(isBusy){if(!on())return;busy=isBusy;const sw=navigator.serviceWorker,had=!!sw.controller;
  for(const t of['pointerdown','keydown'])addEventListener(t,()=>{touched=true},{capture:true,once:true});setTimeout(()=>{boot=false},15000);
  sw.addEventListener('controllerchange',()=>{if(!had)return;stale=true;if(asked)freshen();else away()});
  addEventListener('visibilitychange',()=>{if(document.hidden)away();else reg?.update().catch(()=>{})});
  // 처음 온 사람은 화면이 다 열린 다음에 저장을 시작한다
  if(!had)await new Promise(r=>{const go=()=>setTimeout(r,2500);document.readyState=='complete'?go():addEventListener('load',go,{once:true})});
  try{reg=await sw.register('sw.js');if(!had)return;early();const watch=w=>w?.addEventListener('statechange',()=>{if(w.state=='installed')early()});watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing))}catch(e){console.warn('sw',e)}}
