const{open,auto,party,ready,U,srv,launch,OUT}=require('./helper.js');
(async()=>{const b=await launch();const w=process.argv[2],o=(...a)=>console.log(...a);
 try{if(w=='lobby'){
  const x=await open(b,'손님','#r9999');await x.waitForSelector('#rcode');await x.waitForFunction(()=>document.querySelector('.rerr').textContent);o('missing room:',await x.textContent('.rerr'),await x.evaluate(()=>location.hash));await x.screenshot({path:OUT+'entry.png'});
  const{ps,code}=await party(b,8,'pancake');o('8 in',(await ps[7].$$('.yard li')).length);await ps[0].screenshot({path:OUT+'lobby.png',fullPage:true});await ps[1].screenshot({path:OUT+'lobby2.png'});
  await x.fill('#rcode',code);await x.click('#rjoin');await x.waitForFunction(()=>/꽉/.test(document.querySelector('.rerr')?.textContent));o('ninth:',await x.textContent('.rerr'));
  await ps[7].click('.rback');await ps[7].waitForSelector('#home .play');await ps[0].waitForFunction(()=>document.querySelectorAll('.yard li').length==7);o('left -> 7');
  await x.click('#rjoin');await x.waitForSelector('#rready');o('ninth now joins');
  await ps[0].context().close();await ps[1].waitForSelector('#rstart',{timeout:15000});o('host closed tab -> new host sees start button');
  await ps[2].goBack().catch(()=>{});await ps[2].waitForSelector('#login');await ps[2].goBack().catch(()=>{});await ps[1].waitForFunction(()=>document.querySelectorAll('.yard li').length==6,null,{timeout:9000});o('back button leaves room');
  for(const p of[x,...ps.slice(1)])if(p.errs.length)o('ERR',p.errs.slice(0,3))}
 if(w=='drop'){const{ps}=await party(b,3,'shrimp');await ps[0].click('#rstart');await Promise.all(ps.map(ready));await ps[0].waitForTimeout(8500);
  await ps[1].context().setOffline(true);await ps[0].context().close();o('host closed, one offline');await ps[2].waitForFunction(()=>[...document.querySelectorAll('#riv div')].filter(x=>/나감/.test(x.textContent)).length>=1,null,{timeout:14000});o(await ps[2].$$eval('#riv div',d=>d.map(x=>x.textContent)));
  await ps[1].context().setOffline(false);await ps[2].waitForSelector('#over:not([hidden])',{timeout:35000});o('finish',await ps[2].$$eval('#rank li',d=>d.map(x=>x.textContent)));await ps[2].screenshot({path:OUT+'dropover.png'});
  await ps[2].tap('#again');await ps[2].waitForSelector('.rcodebox');await ps[2].waitForTimeout(2500);o('lobby',await ps[2].textContent('.yard'),!!await ps[2].$('#rstart'));if(ps[2].errs.length)o('ERR',ps[2].errs.slice(0,3))}
 }catch(e){o('FAIL',w,e.message.slice(0,400));for(const c of b.contexts())for(const p of c.pages())o(await p.evaluate(()=>document.getElementById('room').innerText.slice(0,200)).catch(()=>''),p.errs?.slice(0,2))}
 await b.close();srv.close()})();
