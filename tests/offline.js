// 휴대폰에 저장해 두고 열기(sw.js, js/update.js), 앱 정보, 오류 모으기(js/report.js)를 확인한다. 실제 서버에는 닿지 않는다
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{pack,hash}=require('./pack.js'),W=path.join(__dirname,'..');
const part=process.argv[2]||'';let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)};
const mt={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.mp4':'video/mp4','.png':'image/png','.jpg':'image/jpeg','.webmanifest':'application/manifest+json'};
// 버전을 바꿔 가며 보여주는 서버. change에 적은 파일만 다르게 준다
let change={},broken=false,hits=[],got=[],refuse=false;const P=pack();
const body=u=>u=='/js/config.js'?`export const firebase={apiKey:'fake',projectId:'demo',databaseURL:'http://127.0.0.1:${srv.address().port}/db'};`:(u=='/'?P.html:fs.readFileSync(W+u))+(change[u]||'');
const list=()=>{const l={...P.list};for(const u of['/js/config.js',...Object.keys(change)])l[u]=hash(Buffer.from(body(u)));return JSON.stringify({v:'t'+hash(JSON.stringify(l)).slice(0,6),files:l})};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];hits.push(u);if(u.startsWith('/db/')){let b='';q.on('data',d=>b+=d);q.on('end',()=>{if(!refuse)got.push([u,JSON.parse(b)]);r.writeHead(refuse?401:200);r.end('{}')});return}
  const f=W+(u=='/'?'/index.html':u);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mt[path.extname(f)]||'text/plain','cache-control':'no-store'});r.end(u=='/files.json'?list():broken&&u=='/js/site.js'?'망가짐':/\.(png|jpg|webp)$/.test(u)?fs.readFileSync(f):body(u))});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const U=`http://127.0.0.1:${srv.address().port}/`,// 바깥 인터넷은 주소를 못 찾게 해서 막는다. 시험 도구의 route로 막으면 새 버전이 없어도 있다고 잘못 알린다
  b=await chromium.launch({args:['--mute-audio','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await c.addInitScript(()=>{localStorage.nick||=('배고픈두부');localStorage['all-games']='1';localStorage['sw-test']='1';sessionStorage.n=+(sessionStorage.n||0)+1});
  const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));const loads=()=>p.evaluate(()=>+sessionStorage.n),home=()=>p.waitForSelector('#home .hero h2:not(:empty)');
  // 저절로 다시 여는 때와 겹치면 브라우저가 앞의 것을 취소한다
  const again=()=>p.reload().catch(e=>{if(!/ABORTED|interrupted/.test(e.message))throw e});
  // 저장을 마쳤는지, 새 버전을 받아 두었는지, 다른 앱에 갔다가 2분 뒤에 돌아온 것처럼 하기
  const vers=()=>p.evaluate(async()=>(await caches.keys()).filter(k=>k.startsWith('hanip-')).length),saved=async()=>{for(let i=0;i<150;i++){if(await p.evaluate(async()=>!!navigator.serviceWorker.controller&&!!await(await caches.open('hanip')).match('/current')))return;await p.waitForTimeout(200)}throw new Error('저장이 끝나지 않음')},back=()=>p.evaluate(()=>{const d=Date.now;Date.now=()=>d()+12e4;document.dispatchEvent(new Event('visibilitychange',{bubbles:true}))});
  await p.goto(U);await home();await saved();o('첫 방문 뒤에 저장을 마침, 화면은 다시 열지 않음',await loads()==1);
  if(part!='b'){hits=[];await again();await home();o('두 번째는 저장한 것으로 염',!hits.some(u=>/^\/(js|vendor|games)\/|css$|^\/$/.test(u)),hits.join(' '));
  await c.setOffline(true);await again();await home();o('인터넷 없이 홈',true);
  await p.goto(U+'#farm');await p.waitForFunction(()=>window.myFarm,null,{timeout:30000});o('인터넷 없이 한입타운',true);
  for(const g of['egg','tofu']){await p.goto(U+'#'+g);await p.waitForSelector('#start',{timeout:30000});o('인터넷 없이 '+g,true)}
  await c.setOffline(false);await p.goto(U+'#');await home();
  // 새 버전: 막 열었을 때는 저절로, 노는 중에는 홈으로 돌아올 때
  change={'/js/app.js':'\nwindow.ver=2;'};hits=[];await again();await p.waitForFunction(()=>window.ver==2,null,{timeout:20000});o('열자마자 새 버전으로 바뀜',true);const down=hits.filter(u=>/^\/(js|vendor|games)\//.test(u));o('바뀐 파일만 받음',down.length==1,down.join(' '));
  await p.goto(U+'#egg');await p.waitForSelector('#start');await p.waitForTimeout(800);change={'/js/app.js':'\nwindow.ver=3;'};await back();for(let i=0;i<50&&await vers()<2;i++)await p.waitForTimeout(100);await p.waitForTimeout(800);o('게임 중에는 그대로',await p.evaluate(()=>window.ver)==2);
  await p.evaluate(()=>{location.hash=''});await p.waitForFunction(()=>window.ver==3,null,{timeout:20000});o('홈으로 돌아오면 바뀜',true);await p.waitForTimeout(1000);o('예전 저장본은 지움',await vers()==1);
  // 게임을 열었다가 돌아오는 것을 되풀이해도 늘 바로 바뀐다 (일꾼을 바꾸던 때는 가끔 멈췄다)
  let slow=0;for(const[k,g]of['tofu','farm','kimbap','egg'].entries()){const v=30+k;await p.goto(U+'#'+g);await p.waitForSelector(g=='farm'?'#fview':'#start');change={'/js/app.js':`\nwindow.ver=${v};`};await back();for(let i=0;i<50&&await vers()<2;i++)await p.waitForTimeout(100);await p.waitForTimeout(500);const t=Date.now();await p.evaluate(()=>{location.hash='games'});await p.waitForFunction(v=>window.ver==v,v,{timeout:20000});slow=Math.max(slow,Date.now()-t);await p.waitForTimeout(700)}o('되풀이해도 바로 바뀜',slow<2500,slow+'ms');await p.goto(U+'#');
  // 새 버전으로 바꿔 놓고 화면이 새로 열리지 못한 채 한입타운이나 게임을 열어도 두 버전이 섞이지 않는다 (아이폰이 화면을 재우면 생긴다)
  for(const[k,g]of['farm','출석','egg'].entries()){const v=49+k,q=g=='출석'?'':'#'+g;await p.waitForTimeout(500);await p.mouse.click(2,300);change={'/js/app.js':`\nwindow.ver=${v};`};await back();for(let i=0;i<50&&await vers()<2;i++)await p.waitForTimeout(100);await p.waitForTimeout(500);const was=await p.evaluate(()=>window.ver);
   await p.evaluate(async()=>{const h=await caches.open('hanip'),had=await(await h.match('/current')).text(),k=(await caches.keys()).find(k=>k.startsWith('hanip-')&&k!='hanip-'+had);await h.put('/current',new Response(k.slice(6)))});await p.evaluate(q=>{q?location.hash=q:document.querySelector('.side .attend').click()},q);await p.waitForFunction(([v,q])=>window.ver==v&&document.querySelector(q?'#fview,#start':'#home .play'),[v,q],{timeout:20000}).then(()=>o('버전이 섞이지 않음 '+g,was!=v,was),()=>o('버전이 섞이지 않음 '+g,false));await p.evaluate(()=>{location.hash=''});await home()}
  await again();await home();
  // 올리는 중이라 파일이 어긋나면 예전 버전을 쓴다
  change={'/js/app.js':'\nwindow.ver=4;','/js/site.js':'\n//4'};broken=true;await again();await home();await p.waitForTimeout(2500);o('어긋난 새 버전은 쓰지 않음',await p.evaluate(()=>window.ver)==51);broken=false;
  await again();await p.waitForFunction(()=>window.ver==4,null,{timeout:20000});o('다음에 제대로 받음',true);
  }if(part!='a'){if(part){change={'/js/app.js':'\nwindow.ver=4;'};await again();await p.waitForFunction(()=>window.ver==4,null,{timeout:20000});await p.waitForTimeout(500)}
  // 저장본이 망가졌으면 지우고 새로 연다
  await p.evaluate(async()=>{const k=(await caches.keys()).find(k=>k.startsWith('hanip-')),h=await caches.open(k);await h.put('/js/app.js',new Response('이건 코드가 아니에요(',{headers:{'content-type':'text/javascript'}}))});await again();await p.waitForFunction(()=>window.ver==4,null,{timeout:20000});o('망가진 저장본에서 살아남',true);
  o('오류 없음',!errs.filter(e=>!/이건|Unexpected|Invalid/.test(e)).length,errs.join(' | '));
  // 오류 모으기
  await p.waitForTimeout(1500);  await p.evaluate(()=>{location.hash='#r1234'});await p.waitForTimeout(300);got=[];refuse=true;await p.evaluate(()=>{for(let i=0;i<3;i++)setTimeout(()=>{throw new TypeError('펑 https://x.com/a?token=abc me@x.com '+'k'.repeat(40)+' visit-abcdef')});Promise.reject(new DOMException('그만','AbortError'))});await p.waitForTimeout(700);
  const kept=await p.evaluate(()=>JSON.parse(localStorage.errs));o('못 보내면 하나만 저장해 둠',kept.length==1,JSON.stringify(kept.map(x=>x.d.m)));refuse=false;await p.evaluate(()=>dispatchEvent(new Event('online')));await p.waitForTimeout(500);const d=got[0]?.[1]||{};
  o('다시 연결되면 보냄',got.length==1&&/^\/db\/errors\/[0-9a-f]{3}\.json$/.test(got[0][0])&&await p.evaluate(()=>localStorage.errs)=='[]',got[0]?.[0]);o('비밀이 될 만한 것은 빠짐',/펑/.test(d.m)&&!/token|abc|me@|kkkk|x\.com/.test(JSON.stringify(d))&&!/두부|1234/.test(JSON.stringify(d))&&d.p=='room',JSON.stringify(d));
  // 앱 정보와 공유 그림
  const m=JSON.parse(fs.readFileSync(W+'/manifest.webmanifest')),size=f=>{const x=fs.readFileSync(W+'/'+f);return x.readUInt32BE(16)+'x'+x.readUInt32BE(20)};o('아이콘 크기',m.icons.every(i=>size(i.src)==i.sizes)&&size('icons/180.png')=='180x180');
  const cdp=await c.newCDPSession(p),{errors}=await cdp.send('Page.getAppManifest'),{installabilityErrors:i}=await cdp.send('Page.getInstallabilityErrors');o('앱으로 추가할 수 있음',!errors.length&&!i.filter(x=>x.errorId!='in-incognito').length,JSON.stringify(i));
  o('공유 그림',/og:image" content="https:\/\/mini-bddfc\.web\.app\/icons\/share\.jpg/.test(P.html)&&fs.statSync(W+'/icons/share.jpg').size<3e5);
  await p.goto(U+'#');await p.waitForTimeout(3500);await p.goto(U+'#games');await p.waitForTimeout(3000);const n0=await loads();await p.goto(U+'#games');await p.goto(U+'#');await p.waitForTimeout(2000);o('저절로 계속 다시 열지 않음',await loads()==n0);
  // 해와 달은 단추에 가리지 않는다
  for(const[n,w]of[['검토',390],['배고픈두부',390],['배고픈두부맛있는두부',390],['배고픈두부',320],['배고픈두부',740]]){await p.setViewportSize({width:w,height:844});for(const h of['']){await p.evaluate(n=>{localStorage.nick=n},n);await p.goto(U+'#'+h);await again();await p.waitForTimeout(700);const r=await p.evaluate(()=>{const s=document.querySelector('.sun'),a=s.getBoundingClientRect();return[...document.querySelectorAll('#bar button,.side button')].filter(x=>x.offsetParent).every(x=>{const r=x.getBoundingClientRect();return r.left>=a.right||r.right<=a.left||r.bottom<=a.top+2||r.top>=a.bottom})&&a.right<innerWidth?'보임':'가림'});o(`달 ${n} ${w} ${h||'home'}`,r!='가림',r)}}
  }o('마지막까지 오류 없음',!errs.filter(e=>!/이건|Unexpected|Invalid|펑|그만/.test(e)).length,errs.join(' | '));await b.close();srv.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message.slice(0,700),e.stack.split('\n').slice(-3).join());process.exit(1)});
