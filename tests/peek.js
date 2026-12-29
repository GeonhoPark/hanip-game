// 게임 탭의 창(js/peek.js): 게임마다 그림과 영상이 있고, 영상을 한 번만 받고, 준비 화면을 알맞게 거친다. npm test 안에서 돈다
const fs=require('fs'),path=require('path'),{launch,open,srv}=require('./helper.js'),A=path.join(__dirname,'../art/');
(async()=>{const b=await launch();let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)};
const src=fs.readFileSync(__dirname+'/../js/games.js','utf8'),on=[...src.matchAll(/^  g\('(\w+)'.*$/gm)].filter(m=>!/off:true/.test(m[0])),ids=on.map(m=>m[1]);
o('그림과 영상이 모두 있음',ids.length==14&&ids.every(i=>['s_#.webp','p_#.webp','f_#.webp','v_#.mp4'].every(f=>fs.existsSync(A+f.replace('#',i)))),ids.length);o('조작 설명이 모두 있음',on.every(m=>/hand:tr\(/.test(m[0])));
o('영상은 3MB 아래',ids.every(i=>fs.statSync(`${A}v_${i}.mp4`).size<3e6));o('영상은 미리 받는 목록에 없음',!/\.mp4/.test(fs.readFileSync(__dirname+'/../files.json','utf8')));
const p=await open(b,'두부');await p.waitForSelector('#home .play');await p.tap('#allgames');let got=0;p.on('request',r=>{if(/\.mp4/.test(r.url()))got++});await p.waitForSelector('#open-kart');o('목록만 볼 때는 영상을 안 받음',!got);
const show=id=>p.evaluate(id=>document.getElementById('open-'+id).click(),id),kept=n=>p.waitForFunction(async n=>(await(await caches.open('films')).keys()).length>=n,n);
await p.focus('#open-kart');await show('kart');await p.waitForSelector('#peek .pk');await kept(1);await p.keyboard.press('Escape');o('Esc로 닫기',!await p.$('#peek'));o('초점이 카드로 돌아옴',await p.evaluate(()=>document.activeElement.id)=='open-kart');await show('kart');await p.waitForTimeout(500);o('같은 영상은 한 번만 받음',got==1,got);
await p.mouse.click(5,5);o('바깥을 눌러 닫기',!await p.$('#peek'));
await show('pancake');o('순위 단추',await p.locator('#peek .sub button').count()==2);await p.click('#peek .sub button:last-child');await p.waitForSelector('#ranking');await p.keyboard.press('Escape');o('순위를 닫으면 창은 그대로',!await p.$('#ranking')&&await p.isVisible('#peek'));
await p.goBack();await p.waitForSelector('#home .play');o('뒤로 가면 창도 닫힘',!await p.$('#peek'));await p.tap('#allgames');await p.waitForSelector('#open-kart');
await show('kart');o('맵을 고르는 게임에는 연습 단추가 없음',!await p.locator('#peek .sub').count());await p.click('#peek .play');await p.waitForSelector('#play:visible',{timeout:25000});o('레이스는 준비 화면부터',await p.evaluate(()=>mini.G.mode)=='menu');
await p.evaluate(()=>{location.hash='games'});await p.waitForSelector('#open-pancake');await show('pancake');await p.click('#peek .play');await p.waitForFunction(()=>window.mini?.def.id=='pancake',null,{timeout:25000});o('처음 하는 게임은 연습부터',await p.evaluate(()=>mini.G.tut));
// 다른 길로 같은 게임을 다시 열면 준비 화면이 나온다
await p.evaluate(()=>{localStorage['tut-pancake']='1';history.replaceState(null,'','#games');dispatchEvent(new HashChangeEvent('hashchange'))});await p.waitForTimeout(300);if(await p.isVisible('#pausebox'))await p.click('#pausebox [data-home]');await p.waitForSelector('#open-pancake');await p.evaluate(()=>{location.hash='pancake'});await p.waitForSelector('#play:visible',{timeout:25000});o('주소로 열면 준비 화면',await p.evaluate(()=>mini.G.mode)=='menu');
o('오류 없음',!p.errs.filter(e=>!/online rank|Failed to load/.test(e)).length,p.errs.slice(0,2));
// 움직임을 줄인 사람에게는 영상을 받지 않는다
{const c=await b.newContext({reducedMotion:'reduce'}),q=await c.newPage();let n=0;q.on('request',r=>{if(/\.mp4/.test(r.url()))n++});await q.addInitScript(()=>{localStorage.nick='두부';localStorage.tour='no';sessionStorage.opened='1'});await q.goto(p.url().split('#')[0]+'#games');await q.waitForSelector('#open-kart');await q.evaluate(()=>document.getElementById('open-kart').click());await q.waitForTimeout(600);o('움직임 줄이기에서는 그림만',!n&&!await q.$('#peek video')&&await q.isVisible('#peek .play'));await c.close()}
await b.close();srv.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)});
