// 앱 아이콘과 공유 그림(icons/)을 게임 캐릭터로 다시 그린다. 글꼴을 받으므로 인터넷이 필요하다. node art.js
const{launch,srv,U}=require('./helper.js'),path=require('path'),OUT=path.join(__dirname,'../icons/');
const hills='<svg viewBox="0 0 1200 630" preserveAspectRatio="none"><path d="M0 400Q260 270 600 380T1200 340V630H0z" fill="#b3de7c"/><path d="M0 500Q340 400 700 480T1200 440V630H0z" fill="#8cc956"/></svg>';
const cloud=(x,y,s)=>`<svg class="c" style="left:${x}px;top:${y}px;width:${s}px" viewBox="0 0 94 44" fill="#fff"><circle cx="22" cy="26" r="16"/><circle cx="46" cy="21" r="21"/><circle cx="72" cy="26" r="16"/><rect x="6" y="24" width="82" height="18" rx="9"/></svg>`;
const cv=(id,x,y,s)=>`<canvas data-id="${id}" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px"></canvas>`;
const base='<style>*{margin:0}body{position:relative;overflow:hidden;background:linear-gradient(#7fcdf2,#d3f0f8 65%)}body>*{position:absolute}body>svg:not(.c){inset:0;width:100%;height:100%}h1{font:400 150px "Bagel Fat One";color:#e3301d;-webkit-text-stroke:26px #fff;paint-order:stroke fill;filter:drop-shadow(0 9px 0 #b32212);white-space:nowrap}p{font:46px Jua;color:#5b2a10;background:#fffef8;border-radius:99px;padding:10px 34px;white-space:nowrap}canvas{filter:drop-shadow(0 10px 5px #2b151233)}</style>';
(async()=>{const b=await launch(),p=await(await b.newContext({viewport:{width:1200,height:630}})).newPage();
  const shot=async(w,h,html,file,size=w)=>{const k=size/w;await p.setViewportSize({width:w,height:h});await p.goto(U+'privacy.html');await p.setContent(`<base href="${U}"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bagel+Fat+One&family=Jua&display=block">${base}${html}`,{waitUntil:'networkidle'});
    await p.evaluate(async u=>{await document.fonts.ready;const{actor}=await import(u+'js/chars.js');for(const c of document.querySelectorAll('canvas'))actor(c,c.dataset.id);await new Promise(r=>setTimeout(r,1500))},U);
    if(k!=1){const d=(await p.screenshot()).toString('base64');await p.setViewportSize({width:size,height:size});await p.setContent(`<style>*{margin:0}img{display:block;width:${size}px}</style><img src="data:image/png;base64,${d}">`)}
    await p.screenshot({path:OUT+file,...file.endsWith('jpg')&&{type:'jpeg',quality:86}})};
  const icon=s=>hills+cv('tofu',(600-s)/2,(600-s)/2+18,s);
  for(const n of[512,192,180])await shot(600,600,icon(520),n+'.png',n);await shot(600,600,icon(400),'mask.png',512);
  await shot(1200,630,hills+cloud(60,60,170)+cloud(960,40,200)+cloud(860,190,110)+'<h1 style="left:50%;top:52px;translate:-50% 0">한입 게임</h1><p style="left:50%;top:262px;translate:-50% 0">친구와 함께 하는 3D 미니게임</p>'+['kimbap','egg','tofu','mandu','shrimp'].map((id,i)=>cv(id,40+i*225,335+(i%2?25:0),225)).join(''),'share.jpg');
  await b.close();srv.close()})();
