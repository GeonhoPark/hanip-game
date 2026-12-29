// 한입 도시락, 한입 초밥, 한입 뭉치기: 손가락과 자판, 점수, 끝나는 조건, 화면 크기. node puzzle.js bento|sushi|fruit|bung
const{open,srv,launch}=require('./helper.js'),id=process.argv[2]||'bento';(async()=>{const b=await launch();let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...ok?[]:a)};
await Promise.all([[390,780],[844,390]].map(async([w,h])=>{const p=await open(b,'두부왕','',{viewport:{width:w,height:h},hasTouch:true,isMobile:true}),N=w+' ';await p.evaluate(id=>{localStorage['tut-'+id]=1;location.hash=id},id);await p.waitForFunction(()=>window.mini);await p.tap('#play');await p.waitForTimeout(1500);
 const px=(x,y,z)=>p.evaluate(([x,y,z])=>{const c=mini.G.cam;c.updateMatrixWorld();const v=new mini.G.T.Vector3(x,y,z).project(c);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]},[x,y,z]),inside=(...l)=>l.every(([x,y])=>x>=-1&&y>=-1&&x<=w+1&&y<=h+1),drag=async(a,c)=>{await p.mouse.move(...a);await p.mouse.down();await p.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,{steps:3});await p.mouse.move(...c,{steps:4});await p.waitForTimeout(60);await p.mouse.up();await p.waitForTimeout(80)};
 if(id=='bento'){
  o(N+'통과 쟁반이 화면 안',inside(...await Promise.all((w<h?[[-3.8,.3,-4.6],[3.8,.3,7.9]]:[[-8,.3,3.4],[8,.3,3.7]]).map(q=>px(...q)))));
  // 풀이대로 손가락으로 끌어 도시락 하나를 채운다. 돌려야 하면 톡 누른다
  const next=()=>p.evaluate(()=>{const B=mini.g.board,s=B.solve();if(!s||!s.length)return null;const q=s[0],m=B.pieces[q.i],[x,,z]=m.p,[X,Z]=(()=>{const k=m.k;m.k=q.k;const c=mini.g.cell(m,q.r,q.c);m.k=k;return c})();return{x,z,X,Z,turn:m.k!=q.k,n:B.pieces.filter(p=>p.at).length}});
  let n=0,q,first=true;while(n++<30&&(q=await next())){const a=await px(q.x,.35,q.z);if(q.turn){await p.mouse.click(...a);await p.waitForTimeout(260);continue}await drag(a,await px(q.X,.35,q.Z));if(first){first=false;const m=await p.evaluate(()=>mini.g.board.pieces.filter(p=>p.at).length);o(N+'끌어다 놓으면 담김',m==1,m)}}
  o(N+'다 채우면 점수',await p.evaluate(()=>mini.G.score)>0);await p.waitForFunction(()=>mini.g.made==1&&!mini.g.busy,null,{timeout:4000}).then(()=>o(N+'새 도시락이 나옴',true),()=>o(N+'새 도시락이 나옴',false));o(N+'모은 도시락이 남음',await p.evaluate(()=>localStorage['bento-box'])=='1');
  const t=await p.evaluate(()=>{const m=mini.g.board.pieces[0],k=m.k;return[m.p[0],m.p[2],k]});await p.touchscreen.tap(...await px(t[0],.35,t[1]));await p.waitForTimeout(250);o(N+'톡 누르면 돌아감',await p.evaluate(()=>mini.g.board.pieces[0].k)==(t[2]+1)%4);
 }
 if(id=='sushi'){
  o(N+'나무판과 벨트가 화면 안',inside(...await Promise.all((w<h?[[-3.8,.3,5.4],[3.8,.3,5.4]]:[[-7.4,.3,3.4],[7.4,.3,3.4]]).map(q=>px(...q)))));
  const a=await p.evaluate(()=>{const s=mini.g.shop;s.hold=true;const q=s.lanes.flat().filter(q=>Math.abs(q.x)<2.5&&!q.off)[0];return[q.x,q.l,q.k,q.id]});await p.touchscreen.tap(...await px(a[0],.8,[-1.75,.35][a[1]]));await p.waitForTimeout(120);const t=await p.evaluate(()=>mini.g.shop.trays.map(q=>q.n).join());o(N+'누르면 나무판에 올라감',t=='1,0,0,0',t);
  await p.waitForTimeout(500);const s=await p.evaluate(()=>mini.g.slot(0,1));await p.touchscreen.tap(...await px(...s));await p.waitForTimeout(100);o(N+'나무판을 누르면 치워짐',await p.evaluate(()=>mini.g.shop.trays[0].n)==0);
 }
 if(id=='fruit'){
  o(N+'유리 통이 화면 안',inside(...await Promise.all([[-3.9,8.5,0],[3.9,8.5,0],[-3,-.6,3],[0,11.6,0]].map(q=>px(...q)))));
  const lab=()=>p.evaluate(()=>mini.g.lab([[1,-1.2]],1,2));await lab();const a=await px(1.5,6,0),c=await px(-1.2,6,0);await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...c,{steps:4});await p.waitForTimeout(60);await p.mouse.up();await p.waitForFunction(()=>mini.G.score>0,null,{timeout:4000}).then(()=>o(N+'끌어서 놓으면 합쳐짐',true),()=>o(N+'끌어서 놓으면 합쳐짐',false));o(N+'미트볼이 됨',await p.evaluate(()=>mini.g.board.list.some(b=>b.k==2)));
 }
 if(id=='bung'){const war=f=>p.evaluate(f);
  await p.mouse.move(w*.4,h*.7);await p.mouse.down();await p.mouse.move(w*.4+60,h*.7-40,{steps:4});await p.waitForTimeout(250);const q=await war(()=>[mini.g.war.me.x,mini.g.war.me.y,mini.g.war.low]);await p.mouse.up();o(N+'끄는 만큼 날아감',q[0]>.8&&q[1]>q[2]+4.7,q);
  o(N+'양옆 끝까지 화면 안',inside(...await Promise.all([[-4.6,q[2]+1.5,0],[4.6,q[2]+1.5,0],[-4.6,9,0],[4.6,9,0]].map(v=>px(...v)).filter((_,i)=>w<h||i<2))));
  await war(()=>{const v=mini.g.war;v.shots.push({x:3,y:5,vx:0,vy:-.1,k:0,r:.15,t:0});for(let i=0;i<9;i++)v.foe('lid',(i%5-2)*1.6,3+i%3,{go:'hover',at:4,leave:99})});await p.tap('#boom');await p.waitForFunction(()=>mini.g.war.sup<=0,null,{timeout:9000});o(N+'필살기 단추로 모두 부숨',await war(()=>mini.g.war.stock==1&&mini.G.score>250&&document.querySelector('#boom b').textContent=='1'));
  const hit=await war(()=>{const r=e=>document.querySelector(e).getBoundingClientRect(),b=r('#boom'),m=r('#top');return b.right<=innerWidth&&b.bottom<=innerHeight&&b.top>m.bottom});o(N+'단추가 화면 안',hit)}
 if(w==390){
  if(id=='sushi'){const n=await p.evaluate(()=>mini.g.shop.trays.reduce((a,q)=>a+q.n,0));await p.keyboard.press('ArrowLeft');await p.keyboard.press('Space');await p.waitForTimeout(80);o('자판으로 집기',await p.evaluate(()=>mini.g.shop.trays.reduce((a,q)=>a+q.n,0))==n+1)}
  if(id=='fruit'){await p.waitForTimeout(500);const n=await p.evaluate(()=>mini.g.drops);await p.keyboard.down('ArrowRight');await p.waitForTimeout(200);await p.keyboard.up('ArrowRight');await p.keyboard.press('Space');await p.waitForTimeout(60);o('자판으로 떨어뜨리기',await p.evaluate(()=>mini.g.drops)==n+1)}
  const r=await p.evaluate(id=>{const{G,g,step,play}=mini,o={},run=(n,f)=>{for(let i=0;i<n&&G.mode=='play';i++){f?.();step(1/60)}},set=(k,s)=>G.items.set(k,s);
   play();run(60*150);o.idle=[G.mode,Math.round(G.t),G.score];
   play();run(60*90,()=>g.bot());o.play=[G.mode,Math.round(G.t),G.score];
   if(id=='bento'){const one=x=>{play();set('rush',x?.01:999);run(130);set('rush',999);g.made=0;run(40);const s=G.score;while(!g.board.done){const q=g.board.solve()[0],m=g.board.pieces[q.i];while(m.k!=q.k)g.spin(m);g.drop(m,q.r,q.c)}return(G.score-s)/g.board.size};o.twice=one(true)/one(false);play();set('rush',999);for(let i=0;i<3;i++){run(50);let s;while(s=g.board.solve(),s?.length){const m=g.board.pieces[s[0].i];while(m.k!=s[0].k)g.spin(m);g.drop(m,s[0].r,s[0].c)}run(120)}run(40);o.gift=g.made==3&&g.board.pieces.filter(p=>p.at).length==1}
   if(id=='sushi'){play();set('tea',.01);run(60*6);o.tea=g.shop.lanes.flat().some(p=>p.k=='tea');play();const l=G.lives;run(60*40);o.lost=G.lives<l;
    const one=x=>{play();set('full',x?.01:999);run(130);set('full',999);const s=g.shop;for(let i=0;i<3;i++)s.seats[i]=null;s.hold=true;s.come(0,[1]);run(40);s.trays[0].k=1;s.trays[0].n=3;const a=G.score;run(3);return G.score-a};o.twice=one(true)/one(false)}
   if(id=='fruit'){const one=x=>{play();set('sweet',x?.01:999);run(130);set('sweet',999);g.lab([[2,0]],2);run(20);g.x=0;const a=G.score;g.drop();run(90);return G.score-a};o.twice=one(true)/one(false);play();set('sweet',999);g.lab([[2,0]],2);run(20);g.x=0;g.drop();run(12);{const b=g.board.list.find(b=>b.y<3);b.chain=2;b.age=.2}run(60);o.star=g.next=='star'||g.load=='star';play();g.lab([[8,0]],'star');run(30);g.x=0;g.drop();run(100);o.dessert=g.big==9;
    play();let n=0;while(G.mode=='play'&&n++<400){g.x=(n%2?-1:1)*.4;g.drop();run(30)}o.full=[G.mode,n]}
   if(id=='bung'){const one=x=>{play();set('rain',x?.01:999);run(130);set('rain',999);const v=g.war;v.calm=true;v.items=[];const f=v.foe('mill',0,7,{go:'hover',at:4,leave:99});v.items=[];const a=G.score;f.hp=0;v.mine=[{x:f.x,y:f.y,vx:0,vy:0,d:1,k:0}];step(1/60);return G.score-a};o.twice=one(true)/one(false);
    play();run(60*200,()=>{G.lives=3;g.bot()});o.stage=g.war.stage;play();const v=g.war;v.me.inv=0;v.shots.push({x:v.me.x,y:v.me.y,vx:0,vy:0,k:0,r:.15,t:0});run(2);o.hurt=[G.lives,v.me.inv>1];G.lives=1;v.me.inv=0;v.shots.push({x:v.me.x,y:v.me.y,vx:0,vy:0,k:0,r:.15,t:0});step(1/60);o.over=G.mode}
   return o},id);
  o('이벤트 동안 점수 두 배',Math.abs(r.twice-2)<.25,r.twice);o('잘하면 점수가 쌓이고 한도 안',r.play[2]>800&&r.play[2]<200000,r.play);
  if(id=='bento'){o('가만히 있으면 0점으로 끝',r.idle[0]!='play'&&r.idle[1]<70&&!r.idle[2],r.idle);o('번개 포장 세 번이면 셰프가 하나 담아 줌',r.gift)}
  if(id=='sushi'){o('가만히 있으면 끝',r.idle[0]!='play'&&!r.idle[2],r.idle);o('찻잔이 벨트에 나옴',r.tea);o('기다리다 가면 목숨이 줄어듦',r.lost)}
  if(id=='bung'){o('가만히 있으면 끝',r.idle[0]!='play'&&r.idle[1]<150,r.idle);o('대장을 물리치고 다음 단계로',r.stage>=2,r.stage);o('맞으면 목숨이 줄고 잠깐 안 맞음',r.hurt[0]==2&&r.hurt[1],r.hurt);o('목숨이 다하면 끝',r.over=='end',r.over)}
  if(id=='fruit'){o('이어 합치면 별사탕',r.star);o('끝까지 뭉치면 특대 도시락',r.dessert);o('넘치면 끝',r.full[0]!='play',r.full)}}
 const e=p.errs.filter(x=>!/Failed to load|online rank/.test(x));o(N+'오류 없음',!e.length,e);await p.context().close()}));
await b.close();srv.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
