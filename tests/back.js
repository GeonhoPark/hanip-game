// 뒤로 가기: 혼자 하는 게임은 먼저 멈춘다. npm test 안에서 돈다
const{open,launch,srv}=require('./helper.js');(async()=>{const b=await launch();let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)};
const p=await open(b,'두부','',{viewport:{width:390,height:844},hasTouch:true,isMobile:true});await p.waitForSelector('#home .play');await p.evaluate(()=>{localStorage['tut-egg']=localStorage['tut-tofu']=1});
const at=()=>p.evaluate(()=>location.hash),back=async()=>{await p.goBack().catch(()=>{});await p.waitForTimeout(350)};
for(const g of['egg','tofu']){await p.evaluate(g=>{location.hash=g},g);await p.waitForSelector('#play:visible',{timeout:20000});await p.click('#play');await p.waitForTimeout(400);await back();o(g+' 처음에는 멈춤',await at()=='#'+g&&await p.isVisible('#pausebox'));
 await p.click('#resume');await p.waitForTimeout(200);await back();o(g+' 계속하다 눌러도 다시 멈춤',await at()=='#'+g&&await p.isVisible('#pausebox'));await back();o(g+' 한 번 더 누르면 나감',await at()==''&&await p.isVisible('#hub')&&!await p.$('#pausebox'));
 await p.evaluate(g=>{location.hash=g},g);await p.waitForSelector('#play:visible');await back();o(g+' 시작 전에는 바로 나감',await at()=='');
 await p.evaluate(g=>{location.hash=g},g);await p.waitForSelector('#play:visible');await p.click('#play');await p.waitForTimeout(300);await p.click('#pause');await p.click('#pausebox [data-home]');await p.waitForSelector('#hub:visible');o(g+' 나가기 단추',true)}
// 불러오는 도중에 같은 주소 소식이 또 와도 멈추지 않는다
{const q=await open(b,'두부','',{viewport:{width:390,height:844},hasTouch:true,isMobile:true});await q.waitForSelector('#home .play');await q.route(/games\/shrimp\/game\.js/,async r=>{await new Promise(f=>setTimeout(f,600));await r.continue()});await q.evaluate(()=>{location.hash='shrimp';setTimeout(()=>dispatchEvent(new HashChangeEvent('hashchange')),250)});o('불러오는 중에 멈추지 않음',await q.waitForSelector('#play:visible',{timeout:6000}).then(()=>true,()=>false));await q.context().close()}
o('오류 없음',!p.errs.filter(e=>!/online rank|Failed to load/.test(e)).length,p.errs.slice(0,2));
{const q=await open(b,'','');await q.waitForSelector('#nform:visible');await q.fill('#nick','씨발왕');await q.click('#nok');o('나쁜 말 닉네임은 거절',/다른 이름/.test(await q.textContent('#nerr'))&&await q.isVisible('#gate'));await q.fill('#nick','착한두부');await q.click('#nok');await q.waitForSelector('#home .play')}
await b.close();srv.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)});
