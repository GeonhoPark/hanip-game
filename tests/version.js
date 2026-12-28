// 버전이 다른 사람은 방에 못 들어가고 안내를 보며, 같은 버전은 들어가는지 확인한다. 초대 버튼이 보내는 링크도 본다
const{open,srv,launch,U}=require('./helper.js'),fs=require('fs'),path=require('path');
(async()=>{const b=await launch(),src=fs.readFileSync(path.join(__dirname,'../js/site.js'),'utf8'),v=+src.match(/TOGETHER=(\d+)/)[1];let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)};
try{const as=async(nick,ver)=>{const p=await open(b,nick);await p.route('**/js/site.js',r=>r.fulfill({contentType:'text/javascript',body:src.replace(/TOGETHER=\d+/,'TOGETHER='+ver)}));await p.reload();return p};
 const make=async p=>{await p.tap('#friends');await p.tap('#rmake');await p.waitForSelector('.rcodebox b');return p.textContent('.rcodebox b')};
 const join=async(p,code)=>{await p.evaluate(c=>{location.hash='r'+c},code);await p.waitForFunction(()=>document.querySelector('#rready')||document.querySelector('.rerr')?.textContent);return await p.$('#rready')?'들어감':p.textContent('.rerr')};
 const h=await open(b,'방장두부'),code=await make(h);await h.evaluate(()=>{navigator.share=async d=>{window.sent=d}});await h.click('#rinv');await h.waitForSelector('.callbox');o('로그인하지 않으면 안내와 링크',/로그인하고 친구를 추가하면/.test(await h.textContent('.rcall')));await h.click('.rlink');const sent=await h.evaluate(()=>window.sent);o('초대 링크',sent?.url==U+'#r'+code,sent?.url);
 const old=await as('예전',v-1);let r=await join(old,code);o('예전 버전은 못 들어감',/새 버전/.test(r),r);
 const now=await open(b,'같은');r=await join(now,code);o('같은 버전은 들어감',r=='들어감',r);await h.waitForFunction(()=>document.querySelectorAll('.yard li').length==2);o('방에는 두 명뿐',true);
 const h2=await as('예전방장',v-1),c2=await make(h2),me=await open(b,'나');r=await join(me,c2);o('예전 버전 방에는 못 들어감',/방장/.test(r),r)}
catch(e){o('시험',false,e.message.slice(0,400))}await b.close();srv.close();process.exit(bad?1:0)})();
