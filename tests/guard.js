// 방 지키기: 뒤로 가기는 먼저 묻기, 사람 보기, 가리기, 신고, 내보내기, 다시 못 들어옴, 방을 나오면 연결 끊기. npm run test:multi 안에서 돈다
const{open,party,ready,launch,srv,OUT}=require('./helper.js');(async()=>{const b=await launch();let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)};
const D=p=>fetch(`http://127.0.0.1:9000/${p}.json?ns=demo-game-default-rtdb`,{headers:{authorization:'Bearer owner'}}).then(r=>r.json());
const{ps:[h,m,c],code}=await party(b,3,'shrimp'),at=p=>p.evaluate(()=>location.hash),back=async p=>{await p.goBack().catch(()=>{});await p.waitForTimeout(400)};
await back(h);o('방에서 뒤로 가기는 먼저 물음',await at(h)=='#r'+code&&/나갈까요/.test(await h.textContent('#login')));await h.click('#login .rclose');o('닫으면 그대로',await h.isVisible('.yard')&&(await h.$$('.yard li')).length==3);
await m.fill('#rsay','시발 안녕');await m.click('.say button');await h.waitForFunction(()=>/안녕/.test(document.querySelector('.yardbox .sr').textContent));o('나쁜 말은 별표',/민지: \*\* 안녕/.test(await h.textContent('.yardbox .sr')),await h.textContent('.yardbox .sr'));
await h.click('.rcodebox');await h.waitForSelector('.rpeople');await h.waitForTimeout(300);await h.screenshot({path:OUT+'people.png'});o('방장은 내보내기가 보임',(await h.$$('.rpeople .pout')).length==2&&(await h.$$('.rpeople .prow')).length==3);
const row=n=>`.rpeople .prow:has-text("${n}")`;await h.click(row('민지')+' button:has-text("신고")');o('신고하면 가려짐',/신고했어요/.test(await h.textContent('#login'))&&/가린 사람/.test(await h.textContent('.yard')));
let sent=null;for(let i=0;i<40&&!sent;i++){sent=Object.values(await D('errors')||{}).find(x=>x.k=='report'&&/민지/.test(x.m));await h.waitForTimeout(150)}o('신고가 모임',/한 말: \*\* 안녕/.test(sent?.m),sent?.m);
await m.click('.rcodebox');await m.waitForSelector('.rpeople');o('손님은 내보낼 수 없음',!await m.$('.pout'));await m.click('#login .rclose');
await h.click(row('민지')+' .pout');await h.waitForTimeout(200);await h.click('#login .go');await m.waitForFunction(()=>/내보냈어요/.test(document.querySelector('.rerr')?.textContent),null,{timeout:8000});o('내보내면 나감',true);await h.waitForFunction(()=>document.querySelectorAll('.yard li').length==2);
await m.fill('#rcode',code);await m.click('#rjoin');await m.waitForFunction(()=>/다시 들어갈 수 없어요/.test(document.querySelector('.rerr')?.textContent),null,{timeout:8000});o('다시 못 들어옴',true);
await h.click('#rstart');await Promise.all([h,c].map(ready));await h.waitForTimeout(6500);await back(c);o('경기 중에는 메뉴부터',await at(c)=='#r'+code&&await c.isVisible('#pausebox'));await back(c);await c.waitForSelector('#stage',{state:'hidden'});o('한 번 더 누르면 나감',await at(c)!='#r'+code);
await h.waitForFunction(()=>/나감/.test(document.querySelector('#riv')?.textContent),null,{timeout:14000});await h.waitForSelector('#over:not([hidden])',{timeout:45000});await back(h);await h.waitForSelector('.yfield');o('결과에서 누르면 대기실',await at(h)=='#r'+code);
await h.click('.rback');await h.waitForTimeout(2500);o('나가면 방이 지워짐',!await D('rooms/'+code));await h.tap('#friends');await h.tap('#rmake');await h.waitForSelector('.rcodebox b',{timeout:10000});o('연결을 끊었다가 새 방을 만듦',true);
const e=[h,m,c].flatMap(p=>p.errs).filter(x=>!/PERMISSION_DENIED|permission_denied|dead|fail/i.test(x)&&!/내보|다시 들어/.test(x));o('오류 없음',!e.length,e.slice(0,2));
await b.close();srv.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});
