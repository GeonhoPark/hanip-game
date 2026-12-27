// 플레이스토어에 올릴 화면 그림(1080x1920)과 대표 그림(1024x500)을 만든다. 먼저 app에서 npm run www를 한다. node store/shots.js
// 앱에 담은 파일만 쓰고 바깥 서버에는 닿지 않는다
const fs=require('fs'),path=require('path'),{chromium}=require('../../tests/node_modules/playwright'),W=path.join(__dirname,'../www'),OUT=__dirname+path.sep,U='https://mini-bddfc.web.app/';
const mt={'.webp':'image/webp','.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.png':'image/png','.json':'application/json'};
(async()=>{const b=await chromium.launch({args:['--mute-audio']});
  const page=async(o,keys={})=>{const c=await b.newContext({serviceWorkers:'block',...o}),p=await c.newPage();
    await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin+'/'!=U)return u.protocol=='https:'?r.abort():r.continue();const f=path.join(W,u.pathname=='/'?'index.html':u.pathname);return fs.existsSync(f)?r.fulfill({contentType:mt[path.extname(f)]||'text/plain',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
    await p.addInitScript(k=>{for(const[a,v]of Object.entries(k))localStorage.setItem(a,v)},{nick:'두부왕',look:'rich','set-sky':'day','tofu-mute':'1',...keys});return p};
  const phone={viewport:{width:360,height:640},deviceScaleFactor:3,isMobile:true,hasTouch:true};
  const shot=async(file,hash,wait,act)=>{const p=await page(phone);await p.goto(U+hash);await p.waitForTimeout(wait);await act?.(p);await p.screenshot({path:OUT+file+'.png'});await p.context().close();console.log(file)};
  const play=t=>async p=>{await p.click('#start .go');await p.waitForTimeout(900);const s=p.locator('#tskip');if(await s.isVisible().catch(()=>false))await s.click();await p.waitForTimeout(t)};
  const jobs=[['1-home','',5000],['2-chef','#chef',4000,play(5200)],['3-tofu','#tofu',4000,play(4200)],['4-pang','#pang',4000,play(3000)],['5-farm','#farm',8000],['6-tok','#tok',4000,play(3000)],['7-kimbap','#kimbap',4000,play(4000)],['8-games','#games',4000]];
  await Promise.all([0,1].map(async()=>{let j;while(j=jobs.shift())await shot(...j)}));
  // 대표 그림. 스토어가 가장자리를 자를 수 있어서 글자와 캐릭터를 가운데로 모은다
  const p=await page({viewport:{width:1024,height:500}});await p.goto(U+'privacy.html');
  await p.setContent(`<base href="${U}"><link rel="stylesheet" href="fonts/fonts.css"><style>*{margin:0}body{position:relative;overflow:hidden;height:500px;background:linear-gradient(#7fcdf2,#d3f0f8 65%)}body>*{position:absolute}svg{inset:0;width:100%;height:100%}h1{left:50%;top:44px;translate:-50% 0;font:400 124px "Black Han Sans";color:#fff;-webkit-text-stroke:22px #5b2a10;paint-order:stroke fill;filter:drop-shadow(0 8px 0 #43200f);white-space:nowrap;padding:0 20px}canvas{filter:drop-shadow(0 10px 5px #2b151233)}</style><svg viewBox="0 0 1200 630" preserveAspectRatio="none"><path d="M0 400Q260 270 600 380T1200 340V630H0z" fill="#b3de7c"/><path d="M0 500Q340 400 700 480T1200 440V630H0z" fill="#8cc956"/></svg><h1>한입 게임</h1>${['kimbap','egg','tofu','mandu','shrimp'].map((id,i)=>`<canvas data-id="${id}" style="left:${97+i*170}px;top:${240+(i%2?22:0)}px;width:190px;height:190px"></canvas>`).join('')}`);
  await p.evaluate(async u=>{await document.fonts.load('124px "Black Han Sans"','한입 게임');const{actor}=await import(u+'js/chars.js');for(const c of document.querySelectorAll('canvas'))actor(c,c.dataset.id);await new Promise(r=>setTimeout(r,2000))},U);
  await p.screenshot({path:OUT+'feature.png'});fs.copyFileSync(path.join(__dirname,'../../icons/512.png'),OUT+'icon.png');console.log('feature');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
