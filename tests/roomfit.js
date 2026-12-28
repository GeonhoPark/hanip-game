// 대기실이 여러 화면 크기에서 스크롤 없이 들어가는지. 방장과 손님, 게임 고르기 창을 모두 본다
const{open,party,srv,launch,OUT}=require('./helper.js');const N=+process.env.N||3;
const SIZES=[[393,698],[390,664],[375,553],[360,640],[320,568],[430,800],[844,390],[667,375],[768,1024]].filter(s=>!process.env.SIZE||process.env.SIZE.split(',').includes(s.join('x')));
const look=p=>p.evaluate(()=>{const R=document.getElementById('room'),bad=[],W=innerWidth,H=innerHeight,q=s=>[...document.querySelectorAll(s)];
 if(R.scrollHeight>R.clientHeight+1)bad.push('스크롤 '+(R.scrollHeight-R.clientHeight));
 const L=q('.rback,.rcodebox,#rinv,.yfield,#rsay,.say button,#rpick,#ritem,.rmode button,#rkmap,#rkmine,#rstart,#rready').map(e=>[e.id||e.className||e.textContent,e.getBoundingClientRect(),e]);
 for(const[n,r,e]of L){if(r.left<-.5||r.top<-.5||r.right>W+.5||r.bottom>H+.5)bad.push(n+' 화면 밖');if(e.tagName=='BUTTON'&&r.height<43.5)bad.push(n+' 작음 '+r.height);if(e.tagName=='BUTTON'&&e.scrollWidth>e.clientWidth+1)bad.push(n+' 글자 넘침')}
 L.forEach(([n,a],i)=>L.slice(i+1).forEach(([m,b])=>{if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)bad.push(n+' 겹침 '+m)}));
 const t=q('.rnow b')[0];if(t.scrollWidth>t.clientWidth+1)bad.push('게임 이름 잘림');
 const y=q('.yfield')[0].getBoundingClientRect();for(const e of q('.yard .ytag')){const r=e.getBoundingClientRect();if(r.bottom>y.bottom+1||r.top<y.top)bad.push('이름표 놀이터 밖')}
 return[Math.round(y.height),bad]});
(async()=>{const b=await launch(),o=(...a)=>console.log(...a);try{const{ps}=await party(b,N,'tteok');for(const G of['tteok','kart']){if(G=='kart'){await ps[0].setViewportSize({width:390,height:780});await ps[0].click('#rpick');await ps[0].click('.rgames button:has(img[src*="_kart."])');await Promise.all(ps.map(p=>p.waitForSelector('#rkmine')));o('카트 방')}
 for(const[w,h]of SIZES){const s=w+'x'+h;for(const[i,n]of[[0,'방장'],[1,'손님']]){const p=ps[i];await p.setViewportSize({width:w,height:h});await p.waitForTimeout(350);const[y,bad]=await look(p);o(bad.length?'BAD':'ok',s,n,'놀이터',y,bad.join(', '));await p.screenshot({path:OUT+`room_${s}_${i}${G=='kart'?'k':''}.png`})}
  await ps[0].click('#rpick');const g=await ps[0].evaluate(()=>{const c=document.querySelector('#rgame .card'),r=c.getBoundingClientRect();return c.scrollHeight<=c.clientHeight+1&&r.top>=0&&r.bottom<=innerHeight});o(g?'ok':'BAD',s,'게임 고르기 창');await ps[0].screenshot({path:OUT+`room_${s}_pick.png`});await ps[0].click('.rclose');
  if(G=='kart')for(const[k,q]of[['맵','#rkmap'],['내 카트','#rkmine']]){await ps[0].click(q);await ps[0].waitForTimeout(150);const x=await ps[0].evaluate(()=>{const c=document.querySelector('#login .card'),r=c.getBoundingClientRect();return[c.scrollWidth<=c.clientWidth+1&&r.top>=0&&r.bottom<=innerHeight+.5,[...c.querySelectorAll('button')].filter(b=>b.offsetHeight<43.5||b.scrollWidth>b.clientWidth+1).map(b=>b.textContent)]});o(x[0]&&!x[1].length?'ok':'BAD',s,k+' 고르기 창',x[1].join());await ps[0].screenshot({path:OUT+`room_${s}_${q.slice(1)}.png`});await ps[0].keyboard.press('Escape')}}}
 // 방장이 고른 게임이 손님에게 보이고, 아이템 설명이 열린다
 await ps[0].click('#rpick');await ps[0].click('.rgames button:has(img[src*="_kimbap."])');await ps[1].waitForFunction(()=>/김밥/.test(document.querySelector('#rpick').textContent));await ps[1].click('#ritem');await ps[1].waitForSelector('#guide li');await ps[1].click('#guide .go');
 o('초점',await ps[0].evaluate(()=>document.activeElement.id));o('손님은 못 고름',await ps[1].evaluate(()=>document.querySelector('#rpick').tagName!='BUTTON'&&!document.querySelector('.rmode')));
 const errs=ps.flatMap(p=>p.errs);if(errs.length)o('FAIL',errs.slice(0,2))}catch(e){o('FAIL',e.message.slice(0,400))}await b.close();srv.close()})();
