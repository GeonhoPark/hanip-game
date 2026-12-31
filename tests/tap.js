// 화면마다 모든 단추가 실제로 눌리는지 본다. 단추의 가운데와 네 변 안쪽을 짚어서, 투명한 그림이나 다른 단추가 덮고 있으면 실패한다.
// node tap.js [hub|mine|farm|kart|games] 를 붙이면 그 묶음만, 없으면 모두. room은 시험용 서버가 필요해서 test:multi 안에서만 돈다
const{open,party,srv,launch,OUT}=require('./helper.js');const SIZES=[[390,664],[320,568],[740,360]].filter(s=>!process.env.SIZE||process.env.SIZE==s[0]);
const FIND=q=>{const bad=[],seen=[],roots=[...document.querySelectorAll(q)],say=e=>e?(e.id?'#'+e.id:e.tagName.toLowerCase()+(typeof e.className=='string'&&e.className?'.'+e.className.trim().replace(/\s+/g,'.'):''))+(e.closest('button')?'('+e.closest('button').textContent.trim().slice(0,12)+')':''):'없음';
 for(const e of new Set(roots.flatMap(r=>[...r.querySelectorAll('button,a[href],input,select,textarea,summary')]))){
  if(!e.checkVisibility({visibilityProperty:true,opacityProperty:true})||e.disabled||e.closest('[inert]'))continue;
  let r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;
  // 화면 밖에 있으면 손가락으로 밀어서 보는 것처럼 가운데로 가져온다
  if(r.top<0||r.bottom>innerHeight||r.left<0||r.right>innerWidth||e.closest('#center,#login,#ranking,#games')){e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});r=e.getBoundingClientRect()}
  const n=(e.getAttribute('aria-label')||e.textContent||e.id||e.className).trim().slice(0,18),miss=[];seen.push(n);
  // 옆으로 미는 줄에서 잘려 있으면 밀어서 다시 본다
  if(!e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))||[r.left+r.width*.15,r.left+r.width*.85].some(x=>!e.contains(document.elementFromPoint(x,r.top+r.height/2)))){e.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});r=e.getBoundingClientRect()}
  for(const[x,y]of[[.5,.5],[.15,.5],[.85,.5],[.5,.2],[.5,.8]]){const X=r.left+r.width*x,Y=r.top+r.height*y,t=document.elementFromPoint(X,Y);
   if(!t||!(e.contains(t)||t.closest('label')?.contains(e)))miss.push([x,y]+' '+(X<0||Y<0||X>innerWidth||Y>innerHeight?'화면 밖':say(t)))}
  if(miss.length)bad.push(`"${n}" ← ${miss.join(' / ')}`)}
 return{n:seen.length,bad}};
const W=(p,f)=>p.waitForFunction(f,null,{timeout:40000}),wait=(p,t)=>p.waitForTimeout(t),push=(p,q)=>p.locator(q).first().evaluate(e=>e.click());
const GAMES='tofu mandu chef pang tok bento sushi fruit bung kart kimbap pancake shrimp fridge'.split(' ');
const SETS={
 async hub(p,see){
  await p.evaluate(()=>Object.assign(localStorage,{recent:'kart',skins:JSON.stringify({n:{reap:12,tofu:30}})}));await p.reload();await p.waitForSelector('#home .play');await wait(p,1200);await see('홈','#home,#bar,#tabs');
  await p.tap('#gear');await wait(p,300);await see('설정','#login');await push(p,'.sethelp');await p.waitForSelector('.cgrid');await see('고객센터','#center');
  for(let i=0;i<4;i++){await p.locator('.ctile').nth(i).evaluate(e=>e.click());await wait(p,250);await see('고객센터 '+(i+1),'#center');if(!await p.$('#center .cgrid'))await push(p,'.cback');await wait(p,150)}
  await push(p,'.cback');await wait(p,200);
  await p.tap('#who');await wait(p,300);await see('닉네임','#gate');await push(p,'#ncancel');await wait(p,200);
  await p.tap('.rkbtn');await wait(p,500);await see('전체 순위','#ranking');await p.keyboard.press('Escape');await wait(p,200);
  await p.tap('.todo');await p.waitForSelector('#center');await wait(p,300);const n=await p.locator('#center .ktabs button').count();for(let i=0;i<n;i++){await p.locator('#center .ktabs button').nth(i).evaluate(e=>e.click());await wait(p,200);await see('퀘스트 '+(i+1),'#center')}
  await push(p,'.cback');await wait(p,200);await p.tap('[data-tab=games]');await wait(p,400);await see('게임 탭','#games,#bar,#tabs');await push(p,'.look');await wait(p,150);await see('게임 찾기','#games')},
 async mine(p,see){
  await p.evaluate(()=>localStorage.setItem('skins',JSON.stringify({own:{tofu_king:20000},wear:{tofu:'tofu_king'},n:{reap:12}})));await p.reload();await p.waitForSelector('#home .play');await p.tap('.kbtn');await p.waitForSelector('.ktabs');
  for(const k of['mine','earn']){await push(p,`.ktabs [data-k=${k}]`);await wait(p,1000);await see('내 캐릭터 '+k,'#center')}
  await push(p,'.cback');await wait(p,300);await push(p,'.side .mall');await p.waitForSelector('.kgoods');await wait(p,600);await see('상점','#center');
  await push(p,'[data-k=b-kimbap_cap]');await p.waitForSelector('.ksheet .one');await W(p,()=>!document.querySelector('.ksheet .kcard').getAnimations().length);await see('사는 창','.ksheet');await p.keyboard.press('Escape');
  await push(p,'.cback');await wait(p,300);await push(p,'.kbtn');await p.waitForSelector('.ktabs');await wait(p,300);await push(p,'.kdex');await wait(p,400);await see('도감','#center');await push(p,'[data-k=tofu_bean]');await wait(p,400);await see('스킨 설명','.ksheet');await p.keyboard.press('Escape');await push(p,'.cback');await wait(p,200);
  if(!await p.$('.ktabs'))await push(p,'.kbtn');await p.waitForSelector('.ktabs');
  // 카트마다 그림이 달라도 위쪽 단추를 덮지 않고, 손가락으로 정말 눌린다
  for(const r of['box','pot','banana','donut']){await push(p,'.ktabs [data-k=kart]');await push(p,`[data-k=r-${r}]`);await W(p,()=>document.querySelector('.kstage .off'));await wait(p,400);await see('카트 창 '+r,'#kpop');await push(p,'#kpop .kpx');await see('카트 칸 '+r,'#center')}
  for(const k of['mine','earn']){await push(p,'.ktabs [data-k=kart]');await wait(p,900);const c=await p.locator(`.ktabs [data-k=${k}]`).boundingBox();await p.touchscreen.tap(c.x+c.width/2,c.y+c.height/2);await wait(p,300);see.ok('카트 칸에서 넘어감 '+k,await p.isVisible(`.ktabs [data-k=${k}][aria-current]`))}},
 async farm(p,see){
  await p.tap('#myfarm');await W(p,()=>window.myFarm&&!document.querySelector('#farm .wait'));await wait(p,700);await see('한입타운','#farm,#bar,#tabs');
  await push(p,'.fedit');await wait(p,400);for(const c of await p.$$eval('[data-cat]',l=>l.map(e=>e.dataset.cat))){await push(p,`[data-cat=${c}]`);await wait(p,200);await see('꾸미기 '+c,'#farm')}await push(p,'.fdone');await wait(p,400);
  if(await p.isVisible('.fmenu')){await push(p,'.fmenu');await push(p,'.fport');await wait(p,1200);await see('항구','#farm')}},
 async kart(p,see){
  await p.evaluate(()=>{localStorage.setItem('tut-kart',1);location.hash='kart'});await W(p,()=>window.mini);await wait(p,700);await see('카트 로비','#start');
  await push(p,'#kgear');await wait(p,200);await see('카트 설정','#start');await push(p,'#back');await wait(p,150);await push(p,'.kmapb');await wait(p,200);await see('맵 고르기','#start');await push(p,'#back');await wait(p,150);
  await push(p,'.kpair button');await wait(p,200);for(const t of['who','ride']){await push(p,`#start [data-tab=${t}]`);await wait(p,200);await see('차고 '+t,'#start')}},
 async games(p,see){for(const g of GAMES){
  await p.evaluate(g=>{localStorage.setItem('tut-'+g,1);location.hash=g},g);await W(p,()=>window.mini||window.tofuGame);await p.waitForSelector('#start:not([hidden])');await wait(p,300);await see(g+' 시작','#start');
  await push(p,'#play');await wait(p,500);await see(g+' 게임 중','#hud,#jump');await push(p,'#pause');await wait(p,150);await see(g+' 멈춤','#pausebox');
  await push(p,'#pausebox [data-menu]');await wait(p,100);await push(p,'#lesson');await wait(p,300);await see(g+' 연습','#tut');
  await p.reload();await p.evaluate(()=>location.hash='');await p.waitForSelector('#home .play');await p.reload();await p.waitForSelector('#home .play')}}
};
// 게임이 끝난 화면
SETS.over=async(p,see)=>{await p.evaluate(()=>{localStorage.setItem('tut-mandu',1);location.hash='mandu'});await W(p,()=>window.mini);await p.evaluate(()=>{mini.pick('easy');mini.play();for(let i=0;i<60*240&&document.querySelector('#over').hidden;i++){if(mini.G.lives)mini.G.lives=1;mini.step(1/60)}});await p.waitForSelector('#over:not([hidden])');await wait(p,900);await see('결과','#over')};
// 친구 탭과 방
const ROOM=async(b,seeOf)=>{const p=await open(b,'두부왕');await p.waitForSelector('#home .play');await p.tap('#friends');await p.waitForSelector('#rmake');await wait(p,500);for(const[w,h]of SIZES){await p.setViewportSize({width:w,height:h});await wait(p,300);await seeOf(p,w)('친구 탭','#room,#bar,#tabs')}await p.context().close();
 const{ps}=await party(b,2,'mandu');for(const[w,h]of SIZES){for(const[i,q]of ps.entries()){await q.setViewportSize({width:w,height:h});await wait(q,400);await seeOf(q,w)(i?'방 손님':'방장','#room')}await push(ps[0],'#rpick');await wait(ps[0],300);await seeOf(ps[0],w)('방에서 게임 고르기','#rgame');await ps[0].keyboard.press('Escape');await wait(ps[0],200)}
 await ps[0].evaluate(()=>0);await push(ps[0],'#rpick');await push(ps[0],'.rgames button:has(img[src*="_kart."])');await ps[0].waitForSelector('#rkmap');for(const[w,h]of SIZES){await ps[0].setViewportSize({width:w,height:h});await wait(ps[0],300);await seeOf(ps[0],w)('카트 방','#room');for(const q of['#rkmap','#rkmine']){await push(ps[0],q);await wait(ps[0],250);await seeOf(ps[0],w)('카트 방 '+q.slice(1),'#login');await ps[0].keyboard.press('Escape');await wait(ps[0],150)}}};
let bad=0,count=0;
(async()=>{const b=await launch(),only=process.argv.slice(2),seeOf=(p,w,k='room')=>async(n,q)=>{const r=await p.evaluate(FIND,q),ok=r.n>0&&!r.bad.length;count+=r.n;if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,w,`단추 ${r.n}개`,r.bad.join('\n      '));if(!ok)await p.screenshot({path:OUT+`tap_${k}${w}_${n.replace(/\s/g,'_')}.png`})},L=Object.keys(SETS).filter(k=>!only.length||only.includes(k)).reverse().flatMap(k=>SIZES.map(s=>[k,s]));
 await Promise.all([0,1,2,3].map(async()=>{let x;while(x=L.shift()){const[k,[w,h]]=x,p=await open(b,'두부왕','',{viewport:{width:w,height:h},hasTouch:true,isMobile:true});
  const see=seeOf(p,w,k);
  see.ok=(n,v)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,w)};
  try{await p.waitForSelector('#home .play');await SETS[k](p,see)}catch(e){bad++;console.log('FAIL',k,w,e.message.slice(0,500));await p.screenshot({path:OUT+`tap_${k}${w}.png`}).catch(()=>{})}await p.context().close()}}));
 if(only.includes('room'))await ROOM(b,seeOf).catch(e=>{bad++;console.log('FAIL room',e.message.slice(0,500))});
 console.log('살펴본 단추',count);await b.close();srv.close();process.exit(bad?1:0)})();
