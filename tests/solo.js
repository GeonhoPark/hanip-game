// 혼자 하기 시험. node solo.js [이름 앞부분...]
const fs=require('fs'),path=require('path'),{launch,OUT:D,srv}=require('./helper.js');srv.close();
const W=path.join(__dirname,'..'),mt={'.webp':'image/webp','.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg'};
async function open(b,opt,hash=''){const c=await b.newContext(opt),p=await c.newPage();p.errs=[];
 p.on('pageerror',e=>p.errs.push(e.stack));p.on('console',m=>m.type()=='error'&&p.errs.push(m.text()));
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.host!='t')return r.fulfill({contentType:'text/css',body:''});const f=W+(u.pathname=='/'?'/index.html':u.pathname);if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({contentType:mt[path.extname(f)]||'text/plain',body:fs.readFileSync(f)})});
 if(!opt.nonick)await p.addInitScript(()=>localStorage.nick||localStorage.setItem('nick','테스터'));if(!opt.fresh)await p.addInitScript(()=>['tofu','egg','kimbap','pancake','tteok','shrimp'].forEach(i=>localStorage.setItem('tut-'+i,'1')));await p.goto('http://t/'+hash);if(hash)await p.waitForFunction(()=>window.tofuGame||window.mini);return p}
const M={viewport:{width:390,height:780},hasTouch:true,isMobile:true},L={viewport:{width:900,height:620}};
const shot=(p,n)=>p.screenshot({path:D+n+'.png'});
const jobs={
 async nav(b){const p=await open(b,M);await p.waitForSelector('#open-tofu');await shot(p,'hub');await p.tap('#open-tofu',{force:true});await p.waitForFunction(()=>window.tofuGame);await p.tap('[data-k=hard]');await p.waitForTimeout(1200);await shot(p,'menu');
  await p.tap('#back');await p.waitForSelector('#open-tofu');const gone=await p.evaluate(()=>!window.tofuGame&&!document.querySelector('canvas'));
  await p.tap('#open-tofu',{force:true});await p.waitForFunction(()=>window.tofuGame);const kept=await p.getAttribute('[data-k=hard]','aria-pressed');await p.tap('#play');await p.waitForTimeout(400);await p.tap('#pause');const paused=await p.isVisible('#pausebox');await p.tap('#pausebox [data-home]');await p.waitForSelector('#open-tofu');console.log('nav',{gone,kept,paused},p.errs)},
 async logic(b){const p=await open(b,L,'#tofu');console.log('logic',await p.evaluate(()=>{const g=tofuGame,o={},run=n=>{for(let i=0;i<n*60;i++)g.step(1/60)};
   const S=(m,q)=>{g.pick(m);g.play();g.strike(q)},z=(c,x)=>({ty:'chop',ax:'z',c,o:0,h:0,aim:.3,track:false,...x});
   S('easy',[z(.3)]);run(.5);o.hit=[g.state.lives,+g.state.vol.toFixed(2)];run(.9);o.regrown=+g.state.vol.toFixed(2);
   S('hard',[z(.1,{b:{ty:'chop',ax:'x',c:.8,o:0,h:1}})]);run(.45);o.crossOneLife=g.state.lives;
   S('hard',[z(-1.3,{b:z(1.3,{h:1})})]);run(.45);o.twinBetween=g.state.lives;
   S('easy',[{ty:'sweep',dir:1,h:0,aim:.3}]);run(1.6);o.sweep=g.state.lives;
   S('easy',[z(.1)]);g.lives=1;run(.5);o.last=g.state.mode;run(6);o.end=[g.state.mode,document.getElementById('dish').textContent];
   g.play();o.again=[g.state.lives,g.state.vol];
   g.lives=2;let i=0;while(!g.state.bean&&i++<60*40&&g.state.mode=='play'){g.P.inv=1;g.step(1/60)}o.beanAt=+g.state.t.toFixed(1);g.P.inv=9;let sc=g.state.score,j=0;while(g.state.bean&&j++<600){g.P.inv=1;const b=g.bean;g.P.x=b.x;g.P.z=b.z;g.P.y=0;g.step(1/60)}o.bean=[g.state.lives,Math.round(g.state.score-sc)];
   return JSON.stringify(o)}),p.errs)},
 ...Object.fromEntries(['easy','normal','hard'].map(m=>['bot_'+m,async b=>{const p=await open(b,{viewport:{width:200,height:200}},'#tofu');console.log('bot',m,await p.evaluate(m=>{const g=tofuGame,r={idle:[],human:[]},ks=['KeyD','KeyA','KeyS','KeyW'],end=performance.now()+15000;
   for(const kind of['idle','human'])for(let n=0;n<(kind=='idle'?4:12)&&performance.now()<end;n++){g.pick(m);g.play();let seen=0,cur=null,mv=null;for(let i=0;i<60*180&&g.state.mode=='play';i++){if(kind=='human'){const K=g.K,P=g.P,s=K.s;
     if(s&&K.ph=='sweep'&&(P.x-K.x)*s.dir<2.9&&(P.x-K.x)*s.dir>0&&P.ground&&!s.j){s.j=1;if(Math.random()<.9)P.buf=.05}
     const live=s&&s.ty=='chop'&&!s.fake&&(K.ph=='drop'||K.ph=='aim'&&(!s.track||s.set));
     if(live){if(cur!==s){cur=s;seen=0;s.rt=.17+Math.random()*.14}seen+=1/60;if(seen>s.rt&&!mv){const all=[s,s.b].filter(Boolean).concat(K.q.filter(q=>q.ty=='chop'&&!q.track));let bs=1e9;for(let a=0;a<8;a++)for(const l of[.8,1.6]){const dx=Math.round(Math.cos(a*.785)),dz=Math.round(Math.sin(a*.785)),h=Math.hypot(dx,dz),X=Math.max(-4.3,Math.min(4.3,P.x+dx/h*l)),Z=Math.max(-2.5,Math.min(2.5,P.z+dz/h*l));let c=l*.1;for(const q of all)c+=Math.max(0,.9-Math.abs((q.ax=='z'?X:Z)-q.c))*5;if(c<bs){bs=c;mv=[dx,dz]}}}}
     else{mv=null}
     g.keys.clear();if(mv){if(mv[0])g.keys.add(mv[0]>0?ks[0]:ks[1]);if(mv[1])g.keys.add(mv[1]>0?ks[2]:ks[3])}}
     g.step(1/60)}r[kind].push(Math.round(g.state.t));g.keys.clear()}return JSON.stringify(r)},m),p.errs)}])),
 async shotsM(b){const p=await open(b,M,'#tofu');const at=(f,a)=>p.evaluate(f,a);
  await at(()=>{const g=tofuGame;g.pick('hard');g.play();g.strike([{ty:'chop',ax:'z',c:.6,o:0,h:0,aim:.5,track:false,b:{ty:'chop',ax:'x',c:.8,o:0,h:1}}]);for(let i=0;i<24;i++)g.step(.016)});await shot(p,'cross');
  await at(()=>{const g=tofuGame;g.play();g.lives=1;g.strike([{ty:'chop',ax:'z',c:.1,o:0,h:0,aim:.1,track:false}]);for(let i=0;i<14;i++)g.step(.016);while(g.C.t<1.9)g.step(.016)});await p.waitForTimeout(300);await shot(p,'cook1');
  await at(()=>{while(tofuGame.C.t<4)tofuGame.step(.016)});await p.waitForTimeout(500);await shot(p,'cook2');
  await at(()=>{while(tofuGame.state.mode=='cook')tofuGame.step(.016)});await p.waitForTimeout(1500);await shot(p,'overM');console.log('shotsM',p.errs)},
 async shotsD(b){const p=await open(b,L,'#tofu');
  await p.evaluate(()=>{const g=tofuGame;g.pick('hard');g.play();g.strike([{ty:'chop',ax:'z',c:-1.3,o:0,h:1,aim:.5,track:false,b:{ty:'chop',ax:'z',c:1.3,o:0,h:0}}]);for(let i=0;i<30;i++)g.step(.016)});await shot(p,'twin');
  await p.evaluate(()=>{const g=tofuGame;g.lives=1;g.P.inv=0;g.strike([{ty:'chop',ax:'z',c:g.P.x+.1,o:0,h:0,aim:.1,track:false}]);for(let i=0;i<14;i++)g.step(.016);while(g.state.mode=='cook')g.step(.016)});await p.waitForTimeout(1500);await shot(p,"overD");console.log('shotsD',p.errs)},
 async anger(b){const p=await open(b,{viewport:{width:420,height:420}},'#tofu');for(const[i,t]of[1,25,37,61].entries()){await p.evaluate(t=>{const g=tofuGame;g.pick('easy');g.play();g.time=t;g.K.tm=9;for(let i=0;i<150;i++){g.K.tm=9;g.step(.016)}},t);await p.addStyleTag({content:'#hud,#msg{display:none!important}'});await shot(p,'ang'+i)}console.log('anger',p.errs)},
 ...Object.fromEntries(['egg','kimbap','pancake','tteok','shrimp'].flatMap(id=>[
 ['play_'+id,async b=>{const p=await open(b,{viewport:{width:240,height:240}},'#'+id);console.log(id,await p.evaluate(()=>{const{G,g,step,pick,play}=mini,out={},key=(c,d)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c}));
   const set={};const hold=(c,d)=>{if(!!set[c]!=d){set[c]=d;key(c,d)}};const end=performance.now()+16000;
   for(const m of['easy','normal','hard'])for(const kind of['idle','bot']){const r=out[m+'_'+kind]=[];for(let n=0;n<(kind=='idle'?2:6)&&performance.now()<end;n++){pick(m);play();for(const c in set)set[c]=false;let ex=0,ez=0;for(let i=0;i<60*150&&G.mode=='play';i++){if(kind=='bot'){const a=g.bot();if(a.x!==undefined){ex+=a.x;const on=Math.abs(ex)>=.5;hold('KeyD',on&&ex>0);hold('KeyA',on&&ex<0);if(on)ex-=Math.sign(ex);}if(a.z!==undefined){ez+=a.z;const on=ez<=-.5;hold('KeyW',on);if(on)ez+=1}if(a.hold!==undefined)hold('Space',a.hold);if(a.tap){key('Space',1);key('Space',0)}}step(1/60)}
     for(const c in set)hold(c,false);r.push([Math.round(G.t),Math.round(G.score)].join('s/'))}}
   play();G.hurt?.('',true);if(G.mode=='play')G.end();for(let i=0;i<400;i++)step(1/60);out.end=[G.mode,document.getElementById('dish').textContent];return JSON.stringify(out)}),p.errs)}],
 ['shot_'+id,async b=>{const p=await open(b,{...M,fresh:1},'#'+id);await p.waitForTimeout(700);await shot(p,id+'0');await p.tap('#play');await p.waitForSelector('#tut');await p.waitForTimeout(500);await shot(p,id+'1');
   await p.tap('#tskip');const st=await p.evaluate(()=>[mini.G.tut,mini.G.mode,localStorage.getItem('tut-'+mini.def.id)]);
   await p.evaluate(()=>{const{G,g,step}=mini,k=(c,d)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c}));let ex=0,ez=0;for(let i=0;i<60*9&&G.mode=='play';i++){const a=g.bot();if(a.x!==undefined){ex+=a.x;k('KeyD',0);k('KeyA',0);if(Math.abs(ex)>=.5){k(ex>0?'KeyD':'KeyA',1);ex-=Math.sign(ex)}}if(a.z!==undefined)k('KeyW',i%4<3);if(a.hold!==undefined)k('Space',a.hold);if(a.tap){k('Space',1);k('Space',0)}step(1/60)}});await p.waitForTimeout(250);await shot(p,id+'2');
   await p.evaluate(()=>{const{G,step}=mini;if(G.mode=='play'){G.hurt('',true);if(G.mode=='play')G.end()}for(let i=0;i<60*20&&G.mode!='over';i++)step(1/60)});await p.waitForTimeout(2600);await shot(p,id+'3');await p.tap('#again');const again=await p.evaluate(()=>mini.G.tut);console.log('shot',id,st,'tutAgain',again,p.errs)}],
 ['tut_'+id,async b=>{const p=await open(b,{viewport:{width:240,height:240},fresh:1},'#'+id);console.log('tut',id,await p.evaluate(()=>{const{G,g,step,learn}=mini,k=(c,d)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c}));learn();let ex=0,log=[],last=-1;for(let i=0;i<60*90&&G.tut;i++){if(mini.tutI!=last){last=mini.tutI;log.push(last+'@'+(i/60).toFixed(1))}
    const a=g.bot(),id=mini.def.id;if(id=='kimbap'&&last==0){k('KeyD',i%240<120);k('KeyA',i%240>=120)}else if(a.x!==undefined){ex+=a.x;k('KeyD',0);k('KeyA',0);if(Math.abs(ex)>=.5){k(ex>0?'KeyD':'KeyA',1);ex-=Math.sign(ex)}}if(a.z!==undefined)k('KeyW',i%4<3);if(id=='tteok')k('Space',last==0||a.hold);if(a.tap){k('Space',1);k('Space',0)}step(1/60)}return JSON.stringify([log,G.tut,G.mode,G.lives])}),p.errs)}]])),
 async online(b){const p=await open(b,M,'#shrimp'),log=[];let down=false;await p.route(/googleapis\.com\/v1/,async r=>{const q=r.request(),u=q.url(),m=q.method(),J=(o,s=200)=>r.fulfill({status:s,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)});if(down)return r.abort();const n='x/scores/';
   if(u.includes('signUp')||u.includes('/token'))return J({localId:'me',idToken:'t',refreshToken:'r',user_id:'me',id_token:'t',refresh_token:'r'});if(u.includes('runQuery'))return J([['a','전국일등',5000],['b','<i>해커</i>',4000],['me','테스터',700]].map(x=>({document:{name:n+x[0],fields:{nick:{stringValue:x[1]},score:{integerValue:''+x[2]}}}})));
   if(u.includes('Aggregation'))return J([{result:{aggregateFields:{n:{integerValue:q.postData().includes('GREATER')?'2':'37'}}}}]);if(m=='PATCH'){log.push(JSON.parse(q.postData()).fields.score.integerValue);return J({name:n+'me'})}return J({},404)});
  const end=async s=>{await p.evaluate(s=>{mini.play();mini.G.score=s;mini.G.hurt('',true);for(let i=0;i<400;i++)mini.step(1/60)},s);await p.waitForTimeout(1500);return(await p.innerText('#rank')).replace(/\s+/g,' ')};
  const o={};down=true;o.offline=await end(700);down=false;o.back=await end(100);await shot(p,'online');console.log('online',o,'sent',log,'tags',await p.evaluate(()=>document.querySelectorAll('#rank span i').length))},
 async nick(b){const p=await open(b,{...M,nonick:1});await p.waitForSelector('#nform');await p.waitForTimeout(300);await shot(p,'gate');const o={};
  await p.fill('#nick',' 가 ');await p.tap('#nok');o.short=await p.textContent('#nerr');await p.evaluate(()=>localStorage.setItem('egg-best-easy-s2','777'));
  await p.fill('#nick','<b>두부왕</b>임');await p.tap('#nok');await p.waitForSelector('#open-tofu');o.who=await p.textContent('#who');
  await p.reload();await p.waitForSelector('#open-tofu');o.kept=await p.isHidden('#gate')&&await p.textContent('#who');
  await p.evaluate(()=>localStorage.setItem('rank-shrimp-easy-s2',JSON.stringify([{nick:'튀김장인',score:900},{nick:'바삭이',score:500},{nick:'새우깡깡깡',score:300},{nick:'꼴찌',score:0}])));
  await p.goto('http://t/#shrimp');await p.reload();await p.waitForFunction(()=>window.mini);o.deep=await p.isHidden('#gate');
  const end=async s=>{await p.evaluate(s=>{mini.play();mini.G.score=s;mini.G.hurt('',true);for(let i=0;i<400;i++)mini.step(1/60)},s);await p.waitForTimeout(1500);return p.innerText('#rank')};
  o.r1=await end(120);await shot(p,'rankM');o.r2=await end(500);o.r3=await end(50);
  o.html=await p.evaluate(()=>document.querySelectorAll('#rank li b').length+'/'+document.querySelectorAll('#rank li span b').length);
  await p.tap('#over [data-home]');await p.tap('#who');await p.fill('#nick','동생');await p.tap('#nok');o.changed=await p.textContent('#who');o.egg=await p.evaluate(()=>localStorage.getItem('rank-egg-easy-s2'));
  await p.goto('http://t/#tofu');await p.waitForFunction(()=>window.tofuGame);await p.evaluate(()=>{const g=tofuGame;g.pick('easy');g.play();g.lives=1;g.strike([{ty:'chop',ax:'z',c:.1,o:0,h:0,aim:.1,track:false}]);for(let i=0;i<900;i++)g.step(1/60)});await p.waitForTimeout(1800);o.tofu=await p.innerText('#rank');await shot(p,'rankT');
  const q=await open(b,{...M,viewport:{width:360,height:600}},'#shrimp');await q.evaluate(()=>{localStorage.setItem('rank-shrimp-easy-s2',JSON.stringify([{nick:'가나다라마바사아자차',score:90000},{nick:'나',score:80000},{nick:'다',score:7000}]));mini.play();mini.G.hurt('',true);for(let i=0;i<400;i++)mini.step(1/60)});await q.waitForTimeout(1200);await shot(q,'rankS');
  console.log('nick',JSON.stringify(o,null,1),p.errs,q.errs)},
 async hub(b){const p=await open(b,M);await p.waitForSelector('#open-shrimp');await p.waitForTimeout(400);console.log('hub',await p.evaluate(()=>[document.querySelectorAll('.game').length,[...document.images].every(i=>i.naturalWidth>0),document.documentElement.scrollWidth]),p.errs);const c=await open(b,{viewport:{width:1000,height:860}});await c.waitForSelector('#open-shrimp');await c.waitForTimeout(600);await shot(c,'hubD')},
 async tut_tofu(b){const p=await open(b,{...M,fresh:1},'#tofu');await p.tap('#play');await p.waitForTimeout(400);await shot(p,'tofu1');console.log('tut tofu',await p.evaluate(()=>{const g=tofuGame,log=[];g.learn();let last=-1;for(let i=0;i<60*60&&g.tutI!==undefined;i++){if(g.tutI!=last){last=g.tutI;log.push(last+'@'+(i/60).toFixed(1))}g.keys.clear();const K=g.K;if(last==0)g.keys.add(i%120<60?'KeyD':'KeyA');if(last==1&&K.s&&K.tm<.5)g.keys.add(K.s.c>0?'KeyA':'KeyD');if(last==2&&K.ph=='sweep'&&i>0&&(g.P.x-K.x)<2.8&&(g.P.x-K.x)>0&&g.P.ground)g.P.buf=.05;g.step(1/60)}return JSON.stringify([log,g.state.mode,g.state.lives,localStorage.getItem('tut-tofu')])}),p.errs)}};
(async()=>{const b=await launch();
const pick=process.argv.slice(2),run=Object.keys(jobs).filter(k=>!pick.length||pick.some(x=>k.startsWith(x)));
const q=[...run];await Promise.all([0,1,2,3].map(async()=>{let k;while(k=q.shift())try{await jobs[k](b)}catch(e){console.log('FAIL',k,e.message.slice(0,600))}}));await b.close()})();
