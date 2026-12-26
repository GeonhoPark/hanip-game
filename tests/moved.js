// 옛 주소에서는 이사 안내만, 다른 주소에서는 게임이 나오는지 확인한다. 실제 사이트에는 닿지 않는다
const{chromium}=require('playwright'),fs=require('fs'),path=require('path'),W=path.join(__dirname,'..'),OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
const mt={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg'},OLD='https://geonhopark.github.io/hanip-game/',NEW='https://mini-bddfc.web.app/';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)};
const open=async(url,viewport={width:390,height:780})=>{const p=await b.newPage({viewport,hasTouch:true});p.got=[];p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
 await p.route('**',r=>{const u=r.request().url(),base=[OLD,NEW].find(x=>u.startsWith(x));if(!base)return r.fulfill({contentType:'text/css',body:''});const f=u.slice(base.length).split(/[?#]/)[0]||'index.html';p.got.push(f);const x=path.join(W,f);if(!fs.existsSync(x))return r.fulfill({status:404,body:''});return r.fulfill({contentType:mt[path.extname(f)]||'text/plain',body:fs.readFileSync(x)})});
 await p.goto(url);return p};
for(const[h,want]of[['',''],['#tofu','#tofu'],['#r1234','#r1234'],['#multi','#multi'],['#"><b>x','']]){const p=await open(OLD+h);await p.waitForSelector('#newhome');const href=await p.getAttribute('#newhome','href');
 o('옛 주소 '+(h||'(첫 화면)'),href==NEW+want&&!await p.isVisible('#hub')&&!p.got.includes('js/app.js')&&!p.errs.length,href,p.errs);await p.screenshot({path:path.join(OUT,'moved'+(h=='#r1234'?'_room':'')+'.png')});
 if(h=='#r1234'){await p.click('#newhome');await p.waitForURL(NEW+'#r1234');await p.waitForSelector('#nform');o('버튼을 누르면 새 주소에서 게임이 열림',p.got.includes('js/app.js')&&!await p.$('#newhome'),p.url())}await p.close()}
for(const[w,h]of[[320,480],[740,340]]){const p=await open(OLD+'#r1234',{width:w,height:h});await p.waitForSelector('#newhome');const r=await p.evaluate(()=>{const g=document.getElementById('gate'),a=document.getElementById('newhome');a.scrollIntoView();const x=a.getBoundingClientRect();return{fit:g.scrollWidth<=g.clientWidth&&a.scrollWidth<=a.clientWidth,see:x.top>=0&&x.bottom<=innerHeight}});o(`작은 화면 ${w}x${h}`,r.fit&&r.see);await p.close()}
{const p=await open(NEW);await p.waitForSelector('#nform');o('새 주소는 게임',p.got.includes('js/app.js')&&!p.got.includes('js/moved.js')&&!p.errs.length,p.errs);await p.close()}
await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
