const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
// 시험 도구 공통: 가짜 Firebase 설정으로 게임을 띄우고, 여러 사람이 한 방에 들어간다. 실제 순위와 방에는 닿지 않는다
const W=path.join(__dirname,'..'),OUT=path.join(__dirname,'out')+path.sep,mt={'.webp':'image/webp','.mp4':'video/mp4','.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg'};
fs.mkdirSync(OUT,{recursive:true});
const launch=()=>chromium.launch({args:['--mute-audio','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const LIM=+process.env.LIM||20,PORT=+process.env.PORT||20000+process.pid%20000,U=`http://127.0.0.1:${PORT}/`;
const srv=http.createServer((q,r)=>{const f=W+(q.url.split('?')[0]=='/'?'/index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}
 let b=fs.readFileSync(f);if(f.endsWith('config.js'))b=`export const firebase={apiKey:'fake',projectId:'demo-game',databaseURL:'http://127.0.0.1:9000?ns=demo-game-default-rtdb',authEmulator:'http://127.0.0.1:9099'${process.env.LOGIN?`,firestore:'http://127.0.0.1:8080',login:${process.env.LOGIN}`:''}};`;
 if(f.endsWith('game.js'))b=String(b).replace(/multi:\{limit:(\d+|n=>TURNS\(n\)\*15)/,'multi:{limit:'+LIM).replace(/limit:180/,'limit:'+LIM);
 // 시험용 서버의 주소만 더하고, 나머지 보안 정책(index.html의 Content-Security-Policy)은 실제와 똑같이 지킨다
 if(f.endsWith('.html'))b=String(b).replace("connect-src 'self'","$& http://127.0.0.1:* ws://127.0.0.1:*").replace("script-src 'self'","$& http://127.0.0.1:9000").replace('frame-src ','$&http://127.0.0.1:* ');
 r.writeHead(200,{'content-type':mt[path.extname(f)]||'text/plain'});r.end(b)}).listen(PORT);
const M={viewport:{width:390,height:780},hasTouch:true,isMobile:true};
// LOOK=rich,basic은 첫 사람만 고화질로 연다
let opened=0;
async function open(b,nick,hash='',opt=M){const c=await b.newContext(opt),p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.stack));p.on('console',m=>['error','warning'].includes(m.type())&&!/GPU|GL Driver|fonts|ERR_|WebAuth|emulator/i.test(m.text())&&p.errs.push(m.text()));
 await p.route(u=>!u.host.startsWith('127'),r=>r.fulfill({contentType:'text/css',body:''}));await p.addInitScript(n=>{localStorage.nick||localStorage.setItem('nick',n);/* 처음 안내는 tests/tour.js만 본다 */},nick);if(!/tour\.js$/.test(process.argv[1]))await p.addInitScript(()=>localStorage.setItem('tour','no'));/* 로그인 전 확인은 tests/account.js의 첫 사람만 본다 */await p.addInitScript(()=>{if(!localStorage.agreed&&!localStorage['agree-test'])localStorage.agreed='9'});if(process.env.LOGIN&&!process.env.GATE)/* 처음 로그인하면 전에 쓰던 닉네임이 적힌 창이 뜬다. 그대로 누른다 */await p.addInitScript(()=>setInterval(()=>{const g=document.getElementById('gate'),n=document.getElementById('nick');if(g&&!g.hidden&&!g.dataset.ok&&n?.value&&!g.classList.contains('edit')){g.dataset.ok=1;document.getElementById('nok').click()}},50));if(!process.env.SPLASH)await p.addInitScript(()=>sessionStorage.setItem('opened','1'));/* 첫 그림은 바로 걷는다. tests/splash.js만 켜고 본다 */if(!process.env.REAL)await p.addInitScript(()=>localStorage.setItem('all-games','1'));/* 숨긴 게임도 계속 시험한다 */{const k=(process.env.LOOK||'').split(','),v=k[Math.min(opened++,k.length-1)];if(v)await p.addInitScript(k=>localStorage.setItem('look',k),v)}await p.goto(U+hash);return p}
// 자동 조종. idle이면 가만히 있는다
const auto=(p,idle)=>p.evaluate(idle=>{window.log={};const h=window.mini,t=window.tofuGame;
 if(h&&!idle){const f=h.g.step;h.g.step=function(dt){if(!h.G.out){const b=h.g.bot();h.G.ax=b.x||0;h.G.az=b.z||0;if('hold'in b)h.G.hold=b.hold;if(b.tap)h.g.tap()}return f.call(h.g,dt)}}
 if(t){let k=0;(function r(){const s=t.K.s;if(s&&t.K.ph=='stuck')for(const x of[s,s.b])if(x)log[x.n]=[x.ax,+x.c.toFixed(2),+x.o.toFixed(2),x.track?1:0];if(!idle&&!t.out&&t.state.mode=='play'){const P=t.P,all=s&&s.ty=='chop'?[s,s.b].filter(Boolean):[];t.keys.clear();for(const x of all){const d=(x.ax=='z'?P.x:P.z)-x.c;if(Math.abs(d)<1.2){if(x.ax=='z')t.keys.add((d>0&&P.x<3.8)||P.x<-3.8?'KeyD':'KeyA');else t.keys.add((d>0&&P.z<2.2)||P.z<-2.2?'KeyS':'KeyW')}}if(t.K.ph=='sweep'&&Math.abs(P.x-t.K.x)<2.9)P.buf=.05}if(window.tofuGame==t)requestAnimationFrame(r)})()}},idle);
const pickGame=async(h,id)=>{await h.click('#rpick');await h.click(`.rgames button:has(img[src*="_${id}."])`);await h.waitForSelector('#rgame',{state:'detached'})};
async function party(b,n,game,mode='easy'){const h=await open(b,'방장두부');await h.tap('#friends');await h.tap('#rmake');await h.waitForSelector('.rcodebox b');const code=await h.textContent('.rcodebox b'),ps=[h];
 for(let i=1;i<n;i++){const p=await open(b,['','민지',process.env.NICK||'철수철수철수철수철수','영희','지우','하늘','보리','콩이'][i],'#r'+code);await p.waitForSelector('#rready');ps.push(p)}
 await pickGame(h,game);/* 난이도를 고르지 않는 게임은 단추가 없다 */if(await h.$('.rmode button'))await h.click(`.rmode button:nth-child(${['easy','normal','hard'].indexOf(mode)+1})`);await h.waitForTimeout(400);
 for(const p of ps.slice(1))await p.click('#rready');await h.waitForSelector('#rstart:not([disabled])');return{ps,code}}
const ready=p=>p.waitForFunction(()=>window.mini||window.tofuGame,null,{timeout:+process.env.WAIT||15000});
const world=p=>p.evaluate(()=>{const h=window.mini,t=window.tofuGame;return t?log:h.MP&&{t:+h.G.t.toFixed(3),seed:h.MP.rand()}});
module.exports={launch,OUT,open,pickGame,auto,party,ready,U,M,srv};
if(require.main===module)(async()=>{const b=await launch();
 for(const a of process.argv.slice(2)){const[game,mode]=a.split('/');try{
  const N=+process.env.N||3,{ps}=await party(b,N,game,mode);if(game=='tofu'||process.env.LOBBY)await ps[0].screenshot({path:OUT+`lobby.png`});
  await ps[0].click('#rstart');await Promise.all(ps.map(ready));await ps[1].waitForTimeout(1500);await ps[1].screenshot({path:OUT+`mp_${game}_0.png`});
  await Promise.all(ps.map((p,i)=>auto(p,i==2)));await ps[0].waitForTimeout(5000+LIM*450);await ps[0].screenshot({path:OUT+`mp_${game}_1.png`});await ps[ps.length-1].screenshot({path:OUT+`mp_${game}_2.png`});
  const st=await Promise.all(ps.map(p=>p.$$eval('#riv div',d=>d.map(x=>x.textContent))));
  await Promise.all(ps.map(p=>p.waitForSelector('#over:not([hidden])',{timeout:(LIM+25)*1000})));await ps[0].waitForTimeout(500);await ps[1].screenshot({path:OUT+`mp_${game}_3.png`});
  const res=await Promise.all(ps.map(p=>p.$$eval('#rank li',d=>d.map(x=>x.textContent).join(' | '))));
  let sync;if(game=='tofu'){const L=await Promise.all(ps.map(p=>p.evaluate(()=>log)));let same=0,diff=[];for(const k in L[0])for(const l of L.slice(1))if(l[k]){const x=L[0][k],y=l[k];x[0]==y[0]&&Math.abs(x[1]-y[1])<.02&&Math.abs(x[2]-y[2])<.02?same++:diff.push([k,x,y])}sync={same,diff:diff.slice(0,4),nd:diff.length}}
  else{const r=await Promise.all(ps.map(p=>p.evaluate(()=>{const o=[];return window.mini.G.t.toFixed(2)})));sync=r}
  console.log(a,'\n hud',JSON.stringify(st),'\n results same',new Set(res).size==1,res[0],'\n sync',JSON.stringify(sync));
  await ps[0].tap('#again');await ps[0].waitForSelector('.rcodebox');await ps[1].tap('#again');await ps[1].waitForSelector('#rready');console.log(' back to lobby',await ps[1].textContent('.yard'));
  for(const p of ps){if(p.errs.length)console.log(' ERR',[...new Set(p.errs)].slice(0,3).join('\n').slice(0,900));await p.context().close()}
 }catch(e){console.log('FAIL',a,e.message.slice(0,500));for(const c of b.contexts()){for(const p of c.pages()){if(p.errs?.length)console.log(' ERR',[...new Set(p.errs)].slice(0,3).join('\n').slice(0,900));await p.screenshot({path:OUT+'fail.png'})}await c.close()}}}
 await b.close();srv.close()})();
