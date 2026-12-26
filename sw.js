// 게임 파일을 휴대폰에 저장해 두고, 두 번째부터는 인터넷을 기다리지 않고 연다. js/update.js가 켠다.
// 파일마다 내용으로 만든 번호가 있어서, 새 버전이 나오면 바뀐 파일만 새로 받는다. 하나라도 어긋나면 예전 버전을 그대로 쓴다.
// 아래 목록은 손으로 고치지 않는다. tests에서 npm run pack이 채운다 (npm run deploy도 먼저 채운다)
const VERSION=/*v*/'da65a037'/*v*/,FILES=/*f*/{"/":"deb5fead49b96b81","/app.css":"32a73be1514ada5a","/farm.css":"5b54497913cf6764","/friends.css":"dd6bc8ac6862e19b","/games/chef/face.webp":"233fb6d0c39125fa","/games/chef/game.js":"71d4da21985696d7","/games/egg/face.webp":"e1d38e4d6949db75","/games/egg/game.js":"488b0463d4582f3b","/games/fridge/face.webp":"1b2fddc0e55c486a","/games/fridge/game.js":"c925849c308fb9b6","/games/kimbap/face.webp":"dc4c2f37400472ee","/games/kimbap/game.js":"1a5240013c6a9583","/games/mandu/face.webp":"140d7e74f799183e","/games/mandu/game.js":"b283ad5e55b502a8","/games/pancake/face.webp":"1da00f60c6e263d8","/games/pancake/game.js":"2b9554e922dbcd77","/games/shrimp/face.webp":"8f59589c8aa268d4","/games/shrimp/game.js":"3d0703f47af50ae8","/games/tofu/face.webp":"5d82042c39c0339a","/games/tofu/game.js":"9b9edadbbf7b057c","/games/tofu/style.css":"533bc6068c67837c","/games/tteok/face.webp":"f29ca4b30542a2ac","/games/tteok/game.js":"6ab8b1165ab156af","/js/account.js":"62315095d7e7a846","/js/app.js":"fb56e1c4cadf3872","/js/badge.js":"8c90b9649c969a34","/js/bake.js":"fea3be6883df8cdd","/js/chars.js":"db3095271794a9fc","/js/cheer.js":"c3cef24a55056660","/js/chef.js":"a46f089ffeedb9cd","/js/config.js":"99e6308880658d9b","/js/farm/farm.js":"9729c0af991f6208","/js/farm/models.js":"32f31618785a25a9","/js/farm/plan.js":"a1a94e133305fa15","/js/friends.js":"dc890c73a786be9a","/js/games.js":"9625e9e20ba763eb","/js/guide.js":"88180b25eeba5a75","/js/home.js":"cbc982f2ebfcecdb","/js/items.js":"78b70f7ebe0ba9e2","/js/kit.js":"f595e42736571557","/js/login.js":"1043ae7233ae9cb7","/js/look.js":"0108c1bfddc16ed3","/js/match.js":"c02d2b9fb0574fc6","/js/net.js":"9045966e401bd9e9","/js/parts.js":"fdd5ec0a2d91115f","/js/prefs.js":"836b44a766c085ee","/js/rank.js":"7c53296382ae05b4","/js/ranking.js":"9e3c26f980b54dd0","/js/report.js":"fe212ae5f1dc1a2e","/js/rival.js":"514c933ea639487e","/js/room.js":"5443df8dcbc56095","/js/rules.js":"c5e864b17661674e","/js/scene.js":"849daf8dfcb8453b","/js/settings.js":"76c6dac6bb4cd58e","/js/site.js":"9660985cbcea5376","/js/social.js":"35b4adf1bb171bdb","/js/tutorial.js":"0cc10ab405b3a7d4","/js/update.js":"bbd650f1c7c6b73b","/js/yard.js":"72116ed54722d924","/login.css":"1f66410c92b96b0f","/scene.css":"92725f81d119534a","/settings.css":"610c9c910df7252c","/theme.css":"360456e85bcd4d6e","/vendor/firebase-app.js":"3e0052ed2ccb0354","/vendor/firebase-auth.js":"30fb43dee388b22f","/vendor/firebase-database.js":"9920ee0c05684f45","/vendor/three.module.min.js":"08fd7545d13d2c7f"}/*f*/;
const NAME='hanip-',CACHE=NAME+VERSION,FONTS='fonts',WAYS=6;
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,16);
const olds=async()=>(await caches.keys()).filter(k=>k.startsWith(NAME)&&k!=CACHE);

async function fill(){const to=await caches.open(CACHE),from=await Promise.all((await olds()).map(k=>caches.open(k))),todo=Object.entries(FILES);
  const one=async(path,hash)=>{for(const c of[to,...from]){const r=await c.match(path);if(r?.headers.get('x-hash')==hash){if(c!=to)await to.put(path,r);return}}
    const r=await fetch(path,{cache:'no-cache'}),b=await r.arrayBuffer();if(!r.ok||hex(await crypto.subtle.digest('SHA-256',b))!=hash)throw new Error('다른 버전의 파일 '+path);
    await to.put(path,new Response(b,{headers:{'content-type':r.headers.get('content-type')||'','x-hash':hash}}))};
  await Promise.all(Array.from({length:WAYS},async()=>{let f;while(f=todo.shift())await one(...f)}))}
addEventListener('install',e=>e.waitUntil(fill()));
addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await olds())await caches.delete(k);await clients.claim()})()));
// 화면이 바꿔도 되는 때를 알려주면 새 버전으로 넘어간다
addEventListener('message',e=>{if(e.data=='go')e.waitUntil(skipWaiting())});

const file=async(path,req)=>await(await caches.open(CACHE)).match(path)||fetch(req);
// 글꼴은 처음 쓴 것을 저장해 두고 계속 쓴다. 글꼴 목록만 뒤에서 새로 받아 둔다
async function font(url){const c=await caches.open(FONTS),had=await c.match(url),get=async()=>{const r=await fetch(url);if(r.ok)await c.put(url,r.clone());return r};
  if(had){if(url.includes('googleapis'))get().catch(()=>{});return had}return get()}
addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET')return;
  if(u.origin==location.origin){const p=u.pathname=='/index.html'?'/':u.pathname;if(Object.hasOwn(FILES,p))e.respondWith(file(p,r))}
  else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.host))e.respondWith(font(r.url))});
