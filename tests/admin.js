// 관리자 페이지와 방문 세기, 그 보안 규칙: 시험용 Firebase로 처음부터 끝까지. npm run test:multi 안에서 돈다
process.env.LOGIN='{google:true}';const{open,srv,launch,OUT,U}=require('./helper.js');
const R='http://127.0.0.1:9000/',NS='?ns=demo-game-default-rtdb',F='http://127.0.0.1:8080/v1/projects/demo-game/databases/(default)/documents/',H={authorization:'Bearer owner','content-type':'application/json'};
let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)},rt=async(m,p,v,h)=>{const r=await fetch(R+p+'.json'+NS+(h?'&auth='+h:''),{method:m,headers:h===undefined?{}:{},body:v===undefined?undefined:JSON.stringify(v)});return{s:r.status,b:await r.json()}},own=async(m,p,v)=>(await fetch(R+p+'.json'+NS,{method:m,headers:H,body:v===undefined?undefined:JSON.stringify(v)})).json(),doc=(p,f)=>fetch(F+p,{method:'PATCH',headers:H,body:JSON.stringify({fields:f})}),s=v=>({stringValue:v});
(async()=>{const{as}=await import('./signed.mjs'),{dayOf}=await import('../js/stats.js'),day=dayOf(Date.now()),N={'.sv':{increment:1}},tag='adm'+process.pid;
// 세는 규칙
await own('DELETE','stats');o('세기',(await rt('PATCH','stats/'+day,{visit:N,'p-tofu':N})).s==200&&(await rt('PATCH','stats/'+day,{visit:N})).s==200&&(await own('GET','stats/'+day)).visit==2);
const no=async(...a)=>(await rt(...a)).s==401;o('속여서 못 셈',await no('PATCH','stats/'+day,{visit:99})&&await no('PATCH','stats/'+(day-1),{visit:N})&&await no('PATCH','stats/'+day,{'p-none':N})&&await no('PATCH','stats/'+day,{'p-egg':5})&&await no('DELETE','stats/'+day)&&await no('DELETE','stats/'+day+'/visit')&&await no('PUT','stats/abc/visit',1));
const guest=as(tag),{token:T}=await guest.token(),list=async t=>(await fetch(F+'users?pageSize=5',{headers:{authorization:'Bearer '+t}})).status;
o('관리자가 아니면 못 봄',await no('GET','stats')&&await no('GET','stats',undefined,T)&&await no('GET','errors',undefined,T)&&await no('GET','rooms',undefined,T)&&await no('GET','admins',undefined,T)&&await list(T)==403);
o('스스로 관리자가 될 수 없음',await no('PUT','admins/'+tag,true,T)&&(await fetch(F+'admins/'+tag,{method:'PATCH',headers:{authorization:'Bearer '+T,'content-type':'application/json'},body:'{"fields":{}}'})).status==403);
const b=await launch(),p=await open(b,'관리두부','admin.html',{viewport:{width:390,height:844}});await p.waitForSelector('#door .btn');o('로그인하지 않으면 막음',/로그인/.test(await p.textContent('#door'))&&await p.isHidden('#body'));
const uid=await p.evaluate(async()=>{const[a,u]=await Promise.all([import('/vendor/firebase-app.js'),import('/vendor/firebase-auth.js')]);return(await u.signInWithCredential(u.getAuth(a.getApp('account')),u.GoogleAuthProvider.credential('{"sub":"adm1","email":"adm@example.com","email_verified":true}'))).user.uid});
await p.reload();await p.waitForSelector('#door .btn');o('다른 계정도 막음',/볼 수 없는/.test(await p.textContent('#door'))&&await p.isHidden('#body'));
// 관리자로 적고 자료를 채운다
await own('PUT','admins/'+uid,true);await doc('admins/'+uid,{});for(let i=1;i<9;i++)await own('PUT','stats/'+(day-i),{visit:i==1?3:20+i,new:2,'p-egg':i*3,'p-tofu':9,multi:1});
const XSS='<img src=x onerror=window.hacked=1>';await own('PATCH','errors',{'0a1':{k:'report',m:'나쁜두부 '+XSS,n:1,t:Date.now()-5e3,p:'room',v:'x',b:'iPhone 18'},'0a2':{k:'error',m:'펑 '+XSS,s:'at app.js:1',n:14,t:Date.now()-9e3,p:'farm',v:'y',b:'Android 15'}});
await own('PUT','rooms/7301',{meta:{host:'h',game:'egg',mode:'easy',state:'lobby',round:1000001,created:Date.now()-7*36e5},players:{0:{uid:'h',nick:'방장'},1:{uid:'i',nick:'둘'}}});
await doc('users/k'+'a'.repeat(32),{nick:s('부자두부'),farm:s('{"v":2,"coins":77777,"items":[]}'),best:{mapValue:{fields:{}}}});await doc('boards/shrimp-hard-s2/scores/zz1',{nick:s(XSS.slice(0,20)),score:{integerValue:'29000'}});
await p.reload();await p.waitForSelector('.alerts',{timeout:30000});const text=()=>p.textContent('#view'),A=await p.textContent('.alerts');
o('이상 징후',/신고가 \d+건/.test(A)&&/10번 넘게 난 오류/.test(A)&&/29,000점은 너무 높아요/.test(A)&&/부자두부 님의 동전이 77,777개/.test(A)&&/남아 있는 방/.test(A)&&/크게 줄었어요/.test(A),A);
o('오늘 숫자',await p.$$eval('.tiles b',l=>l.map(x=>x.textContent)).then(l=>+l[0]>=2&&+l[1]>=1&&+l[2]>=1&&+l[3]>=1));o('모든 자료를 불러옴',!/불러오지 못했어요/.test(await text()));await p.screenshot({path:OUT+'admin_home.png',fullPage:true});
await p.click('.day:nth-child(13)');o('막대를 누르면 숫자',/방문 3, 플레이 12/.test(await p.textContent('.box [role=status]')));
const fits=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);let wide=await fits();
for(const[t,re]of[['errors',/나쁜두부[^]*Android 15/],['boards',/두부 살려|난이도별/],['people',/부자두부[^]*카카오/],['set',/얼음[^]*사과나무 20[^]*3,000/]]){await p.click(`nav [data-t=${t}]`);o(t+' 화면',re.test(await text()));wide=await fits()&&wide;await p.screenshot({path:OUT+`admin_${t}.png`})}
await p.click('.pick button:nth-child(3)');o('설정에서 게임 고르기',/참기름/.test(await text()));o('화면 밖으로 넘치지 않음',wide);o('다른 사람 글은 글자로만',!await p.evaluate(()=>window.hacked)&&!await p.$('#view img'));
o('새로 고침',await p.click('#again').then(()=>p.waitForSelector('#again:not([disabled])')).then(()=>true));await p.setViewportSize({width:1200,height:850});await p.click('nav [data-t=home]');await p.screenshot({path:OUT+'admin_wide.png'});
// 게임이 방문과 한 판을 센다
// 같이 도는 다른 시험도 세므로, 이 화면이 보낸 것만 본다
const q=await open(b,''),sent=[];q.on('request',r=>/\/stats\//.test(r.url())&&sent.push(r.postData()));const n0=(await own('GET','stats/'+day)||{});await q.evaluate(()=>localStorage.clear());await q.reload();const until=async f=>{for(let i=0;i<50;i++){if(await f())return true;await new Promise(r=>setTimeout(r,150))}return false},st=async()=>await own('GET','stats/'+day)||{};
o('처음 온 기기를 셈',await until(async()=>sent.some(x=>/visit.*new/.test(x))&&(await st()).visit>n0.visit&&await q.evaluate(()=>!!localStorage['seen-day'])),await st());sent.length=0;await q.evaluate(()=>{localStorage.nick='두부'});await q.reload();await q.waitForSelector('.strip');await q.waitForTimeout(500);o('하루에 한 번만 셈',!sent.length,sent);
await q.evaluate(()=>{localStorage['tut-egg']=1;location.hash='egg'});await q.waitForFunction(()=>window.mini);await q.evaluate(()=>{mini.play();mini.G.hurt('',true);for(let i=0;i<400;i++)mini.step(1/60)});o('한 판을 셈',await until(async()=>sent.length==1&&/p-egg/.test(sent[0])&&(await st())['p-egg']>=1),sent);
o('오류 없음',!p.errs.filter(e=>!/admin 401|Failed to load/.test(e)).length,p.errs);
// 다른 시험에 남지 않게 치운다
for(const x of['admins','stats','errors/0a1','errors/0a2','rooms/7301'])await own('DELETE',x);for(const x of['admins/'+uid,'users/k'+'a'.repeat(32),'boards/shrimp-hard-s2/scores/zz1'])await fetch(F+x,{method:'DELETE',headers:H});await b.close();srv.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack.slice(0,900));process.exit(1)});
