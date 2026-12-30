// 어느 게임이든 손가락을 밀면서 해도 깨지지 않는지. 화면을 밀 때 온 값이 시간으로 잘못 들어가면 숫자가 망가진다
const{launch,open,srv}=require('./helper');
const ids='tofu kimbap pancake shrimp mandu fridge chef pang tok bento sushi fruit bung kart'.split(' ');(async()=>{const b=await launch(),q=[...ids];let bad=0;
await Promise.all([0,1,2].map(async()=>{let id;while(id=q.shift()){const p=await open(b,'두부','',{viewport:{width:390,height:844},hasTouch:true,isMobile:true});let w='';try{
 await p.evaluate(id=>{localStorage['tut-'+id]=1;localStorage.look='basic';location.hash=id},id);await p.waitForFunction(()=>window.mini||window.tofuGame,null,{timeout:30000});await p.evaluate(()=>(window.mini||tofuGame).play());
 for(let r=0;r<2;r++){for(let i=0;i<5;i++){const x=90+i*50,y=420+i*40;await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+30,y-60,{steps:4});await p.waitForTimeout(150);await p.mouse.up();await p.waitForTimeout(80)}
  // 레이스처럼 그림이 많은 게임도 같은 방법으로, 화면에 있는 모든 것의 자리가 숫자인지 본다
  w=await p.evaluate(()=>{const m=window.mini;if(!m)return Number.isFinite(tofuGame.state?.score??0)?'':'점수';if(!Number.isFinite(m.G.score)||!Number.isFinite(m.G.t))return'점수나 시간';const n=location.hash=="#kart"?0:m.g.net?.();if(Array.isArray(n)&&n.some(v=>typeof v=='number'&&!Number.isFinite(v)))return'움직임 '+n;let c='';m.G.S?.traverse(o=>{if(!c&&!o.matrixWorld.elements.every(Number.isFinite))c='자리 '+(o.name||o.type)});return c});if(w)break;
  await p.evaluate(()=>{const m=window.mini;if(m&&m.G.mode!='play')m.play()})}
 const e=p.errs.filter(e=>!/Failed to load|online rank|ERR_/.test(e));if(e.length)w+=' '+e[0].slice(0,200)}catch(e){w='멈춤 '+e.message.slice(0,200)}
 if(w)bad++;console.log(w?'FAIL':'ok  ',id+' 밀면서 하기',w);await p.context().close()}}));await b.close();srv.close();process.exit(bad?1:0)})()
