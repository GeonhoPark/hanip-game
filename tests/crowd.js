// N명(기본 8)이 한 방에서: GAME, 방해 아이템 강제, 결과 비교. 작은 화면으로 부하를 줄인다
const{open,party,ready,auto,srv,launch,OUT}=require('./helper.js');const N=+process.env.N||8;(async()=>{const b=await launch();
for(const a of process.argv.slice(2)){const[g,m='easy']=a.split('/');try{const{ps}=await party(b,N,g,m);if(process.env.SHOT)await ps[0].screenshot({path:OUT+'n_lobby.png',fullPage:true});for(const p of ps.slice(1))await p.setViewportSize({width:110,height:200});
await ps[0].evaluate(()=>document.querySelector('#rstart').click());await Promise.all(ps.map(ready));await Promise.all(ps.map(p=>p.evaluate(()=>{const M=(window.mini?.MP||window.tofuGame.MP),f=M.onPrank;window.pk=[];M.onPrank=(a,b,t)=>{pk.push(a+'>'+b+'@'+t);f(a,b,t)};if(window.mini)mini.G.hurt=()=>false;else setInterval(()=>{if(tofuGame.state.lives<5&&!tofuGame.out)tofuGame.lives=5},50)})));
await Promise.all(ps.map(p=>auto(p,false)));const T=()=>ps[0].evaluate(()=>(window.mini?.MP||tofuGame.MP).time());while(await T()<3.5)await ps[0].waitForTimeout(300);
await ps[1].evaluate(()=>{const M=window.mini?.MP||tofuGame.MP;M.prank()});await ps[0].waitForTimeout(1900);await ps[0].screenshot({path:OUT+`n_${g}.png`});
const act=await Promise.all(ps.map(p=>p.evaluate(()=>{const it=window.mini?mini.G.items:tofuGame.items;return['chili','grease','trap','powder','pepper','salt','oil','banana','glue'].some(k=>it.active(k))?1:0})));
await Promise.all(ps.map(p=>p.waitForSelector('#over:not([hidden])',{timeout:60000})));await ps[0].waitForTimeout(700);await ps[0].screenshot({path:OUT+`n_${g}_over.png`});
const res=await Promise.all(ps.map(p=>p.$$eval('#rank li',d=>d.map(x=>x.textContent).join('|')))),pk=await Promise.all(ps.map(p=>p.evaluate(()=>pk.join())));
let sync='';if(g=='tofu'){const L=await Promise.all(ps.map(p=>p.evaluate(()=>log)));let s=0,d=[];for(const k in L[0])for(const l of L.slice(1))if(l[k])JSON.stringify(l[k])==JSON.stringify(L[0][k])?s++:d.push([k,L[0][k],l[k]]);sync=JSON.stringify({s,d:d.slice(0,3)})}
console.log(g,'same result',new Set(res).size==1,'| same pranks',new Set(pk).size==1,pk[0],'| victims active',act.join(''),sync,'\n ',res[0],'errs',JSON.stringify([...new Set(ps.flatMap(p=>p.errs))]).slice(0,600));
for(const p of ps)await p.context().close()}catch(e){console.log('FAIL',a,e.message.slice(0,400));for(const c of b.contexts())await c.close()}}
await b.close();srv.close()})()
