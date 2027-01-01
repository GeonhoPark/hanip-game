// 관리자 페이지를 연다. 이 브라우저에서 게임을 한 적이 있으면 저장해 둔 예전 게임 파일(sw.js)이 지금 관리자 파일과 섞여
// "불러오는 중이에요"에서 멈춘다. 그래서 저장본을 내주는 일꾼을 먼저 쉬게 하고 한 번 새로 연다. 게임을 다시 열면 일꾼은 저절로 돌아온다
const say=t=>{const d=document.querySelector('#door'),p=document.createElement('p'),b=document.createElement('button');p.textContent=t;b.textContent='다시 열기';b.onclick=()=>location.reload();d.replaceChildren(p,b)};
async function fresh(){const w=navigator.serviceWorker;if(!w?.controller)return sessionStorage.removeItem('admin-fresh');
  // 한 번 새로 열어도 그대로면 더 되풀이하지 않는다
  if(sessionStorage.getItem('admin-fresh'))return;sessionStorage.setItem('admin-fresh',1);
  for(const r of await w.getRegistrations())await r.unregister();location.reload();await new Promise(()=>{})}
try{await fresh()}catch(e){console.warn('fresh',e)}
try{await import('./admin.js?a')}catch(e){console.warn(e);say('관리자 화면을 열지 못했어요: '+e.message)}
