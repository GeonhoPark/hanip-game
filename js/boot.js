// 처음 여는 코드. 예전 주소에서는 이사 안내를, 새 주소에서는 게임을 연다
import(location.hostname.endsWith('.github.io')?'./moved.js':'./app.js').catch(async e=>{console.error(e);
  // 저장해 둔 파일이 잘못됐으면 한 번만 지우고 새로 받는다
  try{if(!navigator.serviceWorker?.controller||!navigator.onLine||sessionStorage.fixed)return;sessionStorage.fixed=1;for(const k of await caches.keys())if(k!='fonts')await caches.delete(k);location.reload()}catch{}});
