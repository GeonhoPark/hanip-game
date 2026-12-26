// 손가락과 자판으로 버튼이 듣는지: 돌진!, 썰기! 버튼, 스페이스, 두 번째 손가락. 버튼이 화면 안에 있고 다른 것과 겹치지 않는지
const{open,srv,launch,OUT}=require('./helper.js');(async()=>{const b=await launch();
for(const g of['mandu','chef'])for(const[w,h]of[[390,780],[844,390]]){const p=await open(b,'두부왕','',{viewport:{width:w,height:h},hasTouch:true,isMobile:true});await p.evaluate(g=>{localStorage['tut-'+g]=1;location.hash=g},g);await p.waitForFunction(()=>window.mini);const hid=await p.isHidden('#jump');await p.tap('#play');
 const r=await p.evaluate(async()=>{const{G,g}=mini;let n=0;const f=g.act;g.act=function(){n++;return f.call(g)};const c=document.querySelector('#cv'),j=document.querySelector('#jump'),ev=(e,t,id,x,y)=>e.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true,isPrimary:id==5})),o={};
  const J=j.getBoundingClientRect();o.button=J.right<=innerWidth&&J.bottom<=innerHeight&&J.width>=60;const T=document.querySelector('#tip')?.getBoundingClientRect();
  const mid=document.elementFromPoint(J.x+J.width/2,J.y+J.height/2);o.top=mid==j;
  ev(j,'pointerdown',9,J.x+40,J.y+40);o.tap=n;dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));dispatchEvent(new KeyboardEvent('keyup',{code:'Space'}));o.space=n;
  ev(c,'pointerdown',5,100,innerHeight*.6);ev(window,'pointermove',5,160,innerHeight*.6);await new Promise(r=>setTimeout(r,400));o.stick=+G.ax.toFixed(1);o.one=n;ev(c,'pointerdown',6,250,innerHeight*.5);o.second=n;return o});
 const ok=r.button&&r.top&&r.tap==1&&r.space==2&&r.stick>.5&&r.one==2&&r.second==3&&!p.errs.length;console.log(ok?'ok':'BAD',g,w+'x'+h,'menu hidden',hid,JSON.stringify(r),p.errs.slice(0,2));await p.screenshot({path:OUT+`t_${g}${w}.png`});await p.context().close()}
await b.close();srv.close()})()
