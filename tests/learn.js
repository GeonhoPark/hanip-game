// 조작 연습: 안내 카드가 손을 대면 사라지고, 다시 볼 수 있고, 성공하면 다음 안내가 나오는지. node learn.js 390|320 [게임]
const{launch,open,srv,OUT}=require('./helper.js');const o=(n,v,x='')=>console.log(v?'ok  ':'FAIL',n,v?'':x),W=+process.argv[2]||390,H=W==320?568:660,ids=(process.argv[3]||'tofu,kimbap,pancake,shrimp,mandu,fridge,chef,pang,tok,kart,bento,sushi,fruit,bung').split(',');
(async()=>{const b=await launch();const q=[...ids];await Promise.all([0,1].map(async()=>{let id;while(id=q.shift()){const p=await open(b,'두부','',{viewport:{width:W,height:H},hasTouch:true,isMobile:true}),n=` ${id} ${W}`;await p.evaluate(id=>{location.hash=id},id);await p.waitForFunction(()=>window.mini||window.tofuGame,null,{timeout:40000});await p.waitForTimeout(300);
 // 성공은 nx로 대신 알린다. 두부는 진짜로 움직여 본다
 const steps=await p.evaluate(()=>{const m=window.mini;if(!m){tofuGame.learn();return 0}window.nx=-1;m.g.tut.forEach((s,i)=>{s.done=()=>window.nx>=i});m.learn();return m.g.tut.length});
 const card=()=>p.evaluate(()=>{const c=getComputedStyle(document.getElementById('tcard')),m=document.getElementById('tmore').getBoundingClientRect(),a=document.getElementById('btns').getBoundingClientRect();return{on:c.visibility=='visible'&&c.opacity>.9,more:m.width>0,apart:!m.width||m.right<=a.left,text:document.getElementById('ttext').textContent}});
 const gone=()=>p.waitForFunction(()=>getComputedStyle(document.getElementById('tcard')).visibility=='hidden',null,{timeout:4000}).then(()=>true,()=>false),back=()=>p.waitForFunction(()=>{const c=getComputedStyle(document.getElementById('tcard'));return c.visibility=='visible'&&c.opacity>.95},null,{timeout:6000}).then(()=>true,()=>false);
 await back();const first=(await card()).text;
 // 카드 위를 눌러도 그 아래 게임을 만진 것이다
 const r=await p.evaluate(()=>{const r=document.getElementById('ttext').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]});await p.touchscreen.tap(...r);o('손을 대면 안내가 사라짐'+n,await gone());const c=await card();o('다시 보는 단추가 있음'+n,c.more&&c.apart,JSON.stringify(c));if(id=='bento'||id=='kart')await p.screenshot({path:OUT+`learn_${id}_${W}.png`});
 await p.tap('#tmore');o('누르면 다시 보임'+n,await back()&&(await card()).text==first);
 if(steps){await p.touchscreen.tap(W/2,H*.6);await gone();await p.evaluate(()=>{window.nx=0});o('성공하면 다음 안내가 나옴'+n,await p.waitForFunction(t=>{const c=getComputedStyle(document.getElementById('tcard')),x=document.getElementById('ttext').textContent;return mini.tutI==1&&x!=t&&c.visibility=='visible'},first,{timeout:9000}).then(()=>true,()=>false));
  if(id=='fridge')o('기다리는 단계는 안내가 저절로 비켜 줌'+n,await gone())}
 o('오류 없음'+n,!p.errs.filter(e=>!/Failed to load/.test(e)).length,p.errs);await p.context().close()}}));await b.close();srv.close()})();
