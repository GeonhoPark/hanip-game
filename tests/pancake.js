// 팬케이크 탑: 팬케이크가 탑 위에 없을 때 마구 눌러도 층이 올라가지 않는지, 움직이는 팬케이크가 늘 화면에 보이는지
const{launch,open,srv,OUT}=require('./helper.js');const o=(n,v,x='')=>console.log(v?'ok  ':'FAIL',n,v?'':x);
(async()=>{const b=await launch();await Promise.all([[390,844],[320,568],[844,390]].map(async([w,h])=>{const n=' '+w,p=await open(b,'두부','',{viewport:{width:w,height:h},hasTouch:true,isMobile:true});await p.evaluate(()=>{localStorage['tut-pancake']=1;location.hash='pancake'});await p.waitForFunction(()=>window.mini,null,{timeout:30000});await p.waitForTimeout(600);
 // 첫 등장 장면을 건너뛰려고 누른 것은 쌓기가 아니다
 await p.evaluate(()=>mini.play());await p.waitForTimeout(150);await p.touchscreen.tap(w/2,h/2);await p.waitForTimeout(500);o('등장 장면에서 눌러도 안 끝남'+n,await p.evaluate(()=>mini.G.mode=='play'&&!!mini.g.cur));
 // 시럽이 있어서 잘리지 않을 때도, 끝만 걸친 팬케이크는 쌓이지 않는다
 const mash=await p.evaluate(()=>{const{G,g}=mini,l=[];for(const every of[1,4,8,14]){mini.play();for(let i=0;i<30;i++)mini.step(1/60);let had=0;const use=G.items.use;G.items.use=k=>k=='syrup'?(had++,true):use.call(G.items,k);for(let i=0;i<900&&G.mode=='play';i++){if(i%every==0)g.tap();mini.step(1/60)}G.items.use=use;l.push([every,g.time(),had])}return l});o('마구 눌러서는 안 쌓임'+n,mash.every(x=>x[1]<=2),JSON.stringify(mash));
 // 가운데에서 누르면 쌓이고, 탑이 한쪽으로 치우쳐도 양쪽 끝의 팬케이크가 보인다
 const r=await p.evaluate(async()=>{const{G,g}=mini,cv=document.getElementById('cv');mini.play();const see=[],wait=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));let i=0;
  while(G.mode=='play'&&g.time()<10&&i++<9000){const c=g.cur;if(c&&Math.abs(c.s-.25)<.09)g.tap();mini.step(1/60)}return{n:g.time(),net:g.net()}});o('맞춰 누르면 쌓임'+n,r.n==10,JSON.stringify(r));
 await p.waitForTimeout(3200);const far=[];for(const q of[0,1]){for(const s of[-3.6,3.6]){far.push(await p.evaluate(async s=>{const{G,g}=mini;g.cur.s=s;g.cur.d=0;await new Promise(r=>setTimeout(r,60));const v=g.cur.g.position.clone().project(G.cam);return Math.abs(v.x)<.98&&Math.abs(v.y)<.98?1:[s,v.x,v.y]},s));if(w==390)await p.screenshot({path:OUT+`pancake${q}${s<0?'a':'b'}.png`})}await p.evaluate(()=>{const g=mini.g;g.cur.d=1;g.cur.s=0;g.tap()});await p.waitForTimeout(700)}o('끝에 있어도 보임'+n,far.every(x=>x===1),JSON.stringify(far));
 o('오류 없음'+n,!p.errs.filter(e=>!/Failed to load/.test(e)).length,'');await p.context().close()}));await b.close();srv.close()})();
