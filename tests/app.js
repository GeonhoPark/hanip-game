// 안드로이드 앱에서만 켜지는 연결(js/native.js)을 가짜 앱으로 확인한다
const{launch,open,srv,U,M}=require('./helper.js');let bad=0;const o=(n,k)=>{console.log((k?'ok   ':'FAIL ')+n);if(!k)bad=1};
(async()=>{const b=await launch(),c=await b.newContext(M),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(u=>!u.host.startsWith('127'),r=>r.fulfill({contentType:'text/css',body:''}));
  await p.addInitScript(()=>{localStorage.setItem('nick','앱두부');localStorage.setItem('sw-test','1');window.calls=[];window.answer={};window.Capacitor={isNativePlatform:()=>true,nativePromise:async(a,m,x)=>{calls.push([a,m,x]);const r=answer[m];if(r?.fail)throw r.fail;return r||{}},addListener:(a,e,f)=>{window['on_'+e]=f}}});
  const back=async()=>{await p.evaluate(()=>window.on_backButton());await p.waitForTimeout(300)},last=()=>p.evaluate(()=>calls.at(-1)),hash=()=>p.evaluate(()=>location.hash);
  await p.goto(U);await p.waitForSelector('#tabs');await p.waitForFunction(()=>window.on_backButton);await p.waitForTimeout(3500);
  o('앱에서는 웹 저장(서비스 워커)을 켜지 않음',await p.evaluate(async()=>!(await navigator.serviceWorker.getRegistrations()).length));
  await p.click('#gear');await p.waitForSelector('[role=dialog]');o('설정에 홈 화면 추가 안내가 없음',!(await p.textContent('[role=dialog]')).includes('앱처럼 쓰기'));
  await back();o('뒤로 가기로 창 닫기',!await p.$('[role=dialog]'));
  await p.click('#allgames');await p.waitForTimeout(200);await back();o('뒤로 가기로 홈',await hash()=='');
  await back();o('홈에서 뒤로 가면 앱 내리기',(await last())?.[1]=='minimizeApp');
  await p.evaluate(()=>navigator.share({title:'가',text:'나',url:'https://a.b/'}));const s=await last();o('공유는 휴대폰 창으로',s[0]=='Share'&&s[2].text=='나'&&s[2].url=='https://a.b/');
  o('공유를 그만두면 조용히',await p.evaluate(()=>{answer.share={fail:{message:'Share canceled'}};return navigator.share({}).then(()=>'',e=>e.name)})=='AbortError');
  const g=await p.evaluate(async()=>{const{googleToken:t}=await import('./js/native.js');answer.signIn={idToken:'표'};const a=await t('번호');answer.signIn={fail:{code:'SIGN_IN_CANCELED'}};const b=await t('번호');answer.signIn={fail:{code:'OTHER'}};const c=await t('번호').catch(e=>e.code);return[a,b,c,calls.filter(x=>x[1]=='initialize').map(x=>x[2].clientId)]});
  o('구글 표 받기, 그만두기, 실패',JSON.stringify(g)==JSON.stringify(['표',null,'OTHER',['번호']]));
  o('오류 없음',!errs.length);if(errs.length)console.log(errs);
  const w=await open(b,'웹두부');await w.goto(U);await w.waitForSelector('#tabs');o('웹에서는 꺼져 있음',await w.evaluate(async()=>!(await import('./js/native.js')).native));
  await b.close();srv.close();process.exit(bad)})().catch(e=>{console.log('FAIL',e);process.exit(1)});
