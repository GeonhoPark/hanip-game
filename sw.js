// 휴대폰에 저장해 둔 게임 파일을 내준다. 저장하고 버전을 바꾸는 일은 js/update.js가 한다.
// 새 버전이 나와도 이 파일은 바뀌지 않는다. 브라우저가 이 일꾼을 바꾸는 동안 화면을 새로 열면 멈출 때가 있어서, 어느 저장본을 쓸지(/current)만 바꾼다
const BOX='hanip',FONTS='fonts';let now;
const current=async()=>{const r=await(await caches.open(BOX)).match('/current');return r?r.text():''};
addEventListener('activate',e=>e.waitUntil(clients.claim()));
// 파일 목록을 이 파일에 적던 첫 버전에서 넘어올 때 한 번만 쓴다
addEventListener('message',e=>{if(e.data=='go')skipWaiting()});
// 화면을 새로 열 때 버전을 정하고, 그 화면이 쓰는 파일은 같은 버전에서 준다
async function file(path,req){if(req.mode=='navigate')now=await current();else now??=await current();
  if(now){const n=BOX+'-'+now;if(await caches.has(n)){const r=await(await caches.open(n)).match(path);if(r)return r}}return fetch(req)}
// 글꼴은 처음 쓴 것을 저장해 두고 계속 쓴다. 글꼴 목록만 뒤에서 새로 받아 둔다
async function font(url){const c=await caches.open(FONTS),had=await c.match(url),get=async()=>{const r=await fetch(url);if(r.ok)await c.put(url,r.clone());return r};
  if(had){if(url.includes('googleapis'))get().catch(()=>{});return had}return get()}
// 물음표가 붙은 주소는 update.js가 새 파일을 받는 것이라 건드리지 않는다
addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET')return;
  if(u.origin==location.origin){if(r.mode=='navigate'?/^\/(index\.html)?$/.test(u.pathname):!u.search&&/\.(js|css|webp)$/.test(u.pathname))e.respondWith(file(r.mode=='navigate'?'/':u.pathname,r))}
  else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.host))e.respondWith(font(r.url))});
