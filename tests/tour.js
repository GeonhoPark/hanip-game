// 처음 온 사람의 안내: 닉네임을 정하면 두부가 나와서, 밝힌 단추를 따라 누르면 끝까지 간다. 건너뛰기와 다시 보기, 출석체크도 함께 본다
const {launch,open,U,srv,OUT}=require('./helper.js'),o=(n,ok,x)=>console.log(ok?'ok  ':'FAIL',n,ok?'':JSON.stringify(x??''));
const SIZES=[['390',{viewport:{width:390,height:780},hasTouch:true,isMobile:true}],['320',{viewport:{width:320,height:568},hasTouch:true,isMobile:true}],['844',{viewport:{width:844,height:390},hasTouch:true,isMobile:true}],['ja',{viewport:{width:375,height:667},hasTouch:true,isMobile:true,locale:'ja-JP'}],['768',{viewport:{width:768,height:1024},hasTouch:true,isMobile:true}]];
const only=process.argv.slice(2);
(async()=>{const b=await launch();await Promise.all(SIZES.filter(s=>!only.length||only.includes(s[0])).map(async([n,opt])=>{const N=n+' ',p=await open(b,'',n=='x'?'':'',opt);
 await p.waitForSelector('#gate:not([hidden])');if(!await p.$('#tour'))o(N+'닉네임을 정하기 전에는 안 나옴',true);await p.fill('#nick','새내기두부');await p.tap('#nok');await p.waitForSelector('#tour:not(.wait)',{timeout:15000});
 let steps=0,bad=[],seen='';for(let k=0;k<30;k++){await p.waitForFunction(s=>!document.querySelector('#tour')||!document.querySelector('#tour.wait')&&document.querySelector('.tour-bub small').textContent!=s,seen,{timeout:30000});if(!await p.$('#tour'))break;await p.waitForTimeout(420);
  const r=await p.evaluate(()=>{const q=s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left,r.top,r.right,r.bottom].map(Math.round)},h=document.querySelector('.tour-hole'),hole=h.classList.contains('none')?null:q('.tour-hole'),bub=q('.tour-say'),skip=q('.tour-skip'),hit=(a,b)=>a&&b&&a[0]<b[2]-2&&b[0]<a[2]-2&&a[1]<b[3]-2&&b[1]<a[3]-2,next=!document.querySelector('.tour-next').hidden,P=document.querySelector('.tour-bub p');
   // 밝힌 자리 밖을 누르면 뒤의 단추가 눌리지 않아야 한다
   const out=[[innerWidth/2,innerHeight/2],[30,30],[innerWidth-30,innerHeight-20]].filter(([x,y])=>!hole||x<hole[0]||x>hole[2]||y<hole[1]||y>hole[3]).every(([x,y])=>document.elementFromPoint(x,y)?.closest('#tour'));
   const mid=hole&&document.elementFromPoint((hole[0]+hole[2])/2,(hole[1]+hole[3])/2);
   return{at:document.querySelector('.tour-bub small').textContent,text:P.textContent.slice(0,14),hole,next,bad:[hit(hole,bub)&&'말풍선이 단추를 가림',hit(bub,skip)&&'말풍선과 건너뛰기가 겹침',(bub[0]<0||bub[1]<0||bub[2]>innerWidth||bub[3]>innerHeight)&&'말풍선이 화면 밖',P.scrollWidth>P.clientWidth+1&&'글이 넘침',!out&&'밖이 눌림',hole&&!next&&mid?.closest('#tour')&&'단추를 누를 수 없음',hit(hole,skip)&&'건너뛰기가 단추를 가림'].filter(Boolean)}});
  if(r.bad.length)bad.push([r.at,r.text,...r.bad,r.hole]);seen=r.at;steps++;await p.screenshot({path:OUT+`tour_${n}_${String(steps).padStart(2,'0')}.png`});
  if(r.next)await p.tap('.tour-next');else await p.touchscreen.tap((r.hole[0]+r.hole[2])/2,(r.hole[1]+r.hole[3])/2)}
 o(N+'끝까지 따라감',steps==21,steps);o(N+'가리거나 넘치는 것 없음',!bad.length,bad);
 const e=await p.evaluate(()=>({tour:localStorage.tour,farm:JSON.parse(localStorage.farm),skins:JSON.parse(localStorage.skins)}));o(N+'콩을 심고 출석도 함',e.farm.items.some(x=>x.k=='field'&&x.c)&&e.skins.stamp[0]==1&&e.tour=='1',e);
 await p.waitForFunction(()=>window.mini||window.tofuGame,null,{timeout:20000}).then(()=>o(N+'마지막에 게임이 열림',true),()=>o(N+'마지막에 게임이 열림',false));
 // 다시 보기와 건너뛰기
 await p.goto(U);await p.waitForSelector('#home .play');await p.waitForTimeout(1100);o(N+'본 사람에게는 다시 안 나옴',!await p.$('#tour'));o(N+'오늘 출석했으면 점이 없음',!await p.$('#home .attend.dot'));await p.tap('#gear');await p.click('#retour');await p.waitForSelector('#tour:not(.wait)');await p.tap('.tour-skip');o(N+'다시 보기와 건너뛰기',!await p.$('#tour')&&await p.evaluate(()=>localStorage.tour)=='1');
 await p.tap('#home .attend');await p.waitForSelector('.kattend');await p.waitForTimeout(300);await p.screenshot({path:OUT+`attend_${n}.png`});o(N+'출석 화면',await p.isDisabled('.kattend .cgo')&&await p.$$eval('.kweek .done',l=>l.length)==1&&await p.evaluate(()=>[...document.querySelectorAll('.kattend *')].every(e=>e.scrollWidth<=e.clientWidth+1||getComputedStyle(e).display=='inline')));
 await p.click('.kattend .kquest button');await p.waitForSelector('[data-k=q-tofu_sleep]');await p.waitForTimeout(300);await p.screenshot({path:OUT+`earn_${n}.png`});o(N+'스킨 얻기의 출석 도전',/1 \/ 7/.test(await p.textContent('.kquest:has([data-k=q-tofu_sleep])')));
 o(N+'오류 없음',!p.errs.length,p.errs.slice(0,3))}));await b.close();srv.close()})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
