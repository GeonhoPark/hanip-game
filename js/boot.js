// 처음 여는 코드. 예전 주소에서는 이사 안내를, 새 주소에서는 게임을 연다
// 첫 그림은 준비가 끝나면 걷는다. 처음 켤 때는 그림을 볼 수 있게 잠깐 머물고, 누르거나 같은 창에서 다시 열면 바로 넘어간다
import {load} from './lang.js';
const cover=document.getElementById('splash'),again=(()=>{try{const a=sessionStorage.opened;sessionStorage.opened=1;return!!a}catch{return true}})();let hurry=()=>{};
const seen=new Promise(r=>{hurry=r;setTimeout(r,again?0:Math.max(300,1900-performance.now()))}),lift=async()=>{if(!cover)return;await seen;cover.classList.add('off');setTimeout(()=>cover.remove(),400)};if(cover)cover.onclick=()=>hurry();
(async()=>{if(location.hostname.endsWith('.github.io'))return import('./moved.js');await load();return import('./app.js')})().catch(async e=>{console.error(e);
  // 저장해 둔 파일이 잘못됐으면 한 번만 지우고 새로 받는다
  try{if(!navigator.serviceWorker?.controller||!navigator.onLine||sessionStorage.fixed)return;sessionStorage.fixed=1;for(const k of await caches.keys())if(k!='fonts')await caches.delete(k);location.reload()}catch{}}).finally(lift);
