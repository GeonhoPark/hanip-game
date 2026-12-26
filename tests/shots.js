// 각 게임의 아이템/이벤트를 실제로 띄워 찍는다: node fxshot.js game...
const{open,srv,launch,OUT}=require('./helper.js');(async()=>{const b=await launch();
const L={tofu:['ice','dark'],egg:['butter','stomp'],kimbap:['rain'],pancake:['syrup','choco','berry','wind'],tteok:['cheese','boil'],shrimp:['coat','gold'],mandu:['king','sticks'],fridge:['foil','rage'],chef:['bean','rush']};
for(const g of process.argv.slice(2)){try{const p=await open(b,'두부왕','',{viewport:{width:300,height:600},hasTouch:true,isMobile:true});await p.evaluate(g=>{localStorage['tut-'+g]=1;location.hash=g},g);await p.waitForFunction(g=>g=='tofu'?window.tofuGame:window.mini,g);await p.waitForTimeout(500);
 for(const k of L[g]){const r=await p.evaluate(([g,k,L])=>{const T=window.tofuGame,h=T||mini,it=T?T.items:mini.G.items;h.pick('easy');h.play();const out={};let i=0;
  const lives=v=>{if(T){if(T.state.lives<4)T.lives=5}else if(mini.G.lives)mini.G.lives=3};
  const all=T?['ice','bean','dark']:L[g].concat(g=='kimbap'?['oil']:[]);const st=dt=>{for(const a of all)if(a!=k)it.set(a,99);if(T){if(k=='ice'&&!it.active('ice')&&T.drops[0]){T.P.x=T.drops[0].b.position.x;T.P.z=T.drops[0].b.position.z}T.step(dt)}else{const a=mini.g.bot();if(g=='kimbap')mini.g.P.tx+=(a.x||0)*.14;if(g=='egg'){const key=(c,d)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c}));key('KeyW',1);key('KeyA',a.x<-.25);key('KeyD',a.x>.25)}else if('hold'in a)mini.G.hold=a.hold;if(a.tap)mini.g.tap();mini.step(dt)}};
  it.set(k,.5);let on=0,seen=false,s0=0;for(;i<60*25;i++){lives();st(1/60);const act=it.active(k);if(act&&!seen){seen=true;s0=i}
   if(['coat','ice'].includes(k)?act&&i>s0+10:['choco','berry'].includes(k)?(mini.g.cur?.sp==k&&Math.abs(mini.g.cur.s)<2.2):k=='gold'?/슝/.test(document.querySelector('#msg').textContent)&&++on>25:act&&++on>({stomp:42,dark:75,rain:170}[k]||60))break}
  out.i=i;out.active=it.active(k);return out},[g,k,L]);console.log(g,k,JSON.stringify(r),p.errs.slice(0,2));await p.waitForTimeout(60);await p.screenshot({path:OUT+`f_${g}_${k}.png`})}
 await p.context().close()}catch(e){console.log('FAIL',g,e.message.slice(0,300))}}await b.close();srv.close()})()
