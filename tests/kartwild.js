// 한입 레이스의 별 넷, 별 다섯 맵: 끝까지 달리기, 지름길, 점프대, 빨려 들어가는 굴과 바뀌는 하늘
const{open,srv,launch,OUT}=require('./helper.js');(async()=>{const b=await launch();let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...ok?[]:a)};
await Promise.all([['volcano',390,780],['cloud',844,390],['galaxy',390,780],['sea',320,568]].map(async([m,w,h])=>{const p=await open(b,'두부왕','',{viewport:{width:w,height:h},hasTouch:true,isMobile:true}),N=m+' ';await p.evaluate(m=>{localStorage['tut-kart']=1;localStorage['kart-map']=m;location.hash='kart'},m);await p.waitForFunction(()=>window.mini,null,{timeout:40000});await p.waitForTimeout(400);await p.screenshot({path:OUT+`wild_${m}.png`});
 const r=await p.evaluate(async()=>{const{G,g,step,play,pick}=mini,{track}=await import('./games/kart/track.js'),t=track(g.lobby.set.map),o={},go=()=>{pick('easy');play();g.skipWait();for(let i=0;i<30;i++)step(1/60);for(const k of g.K)if(!k.me)g.at(k,700,0)};
  // 지름길을 손으로: 길이 도와주기만으로도 지름길을 끝까지 간다
  const c=t.CUTS[0];go();g.at(g.me,c.a+Math.round((c.b-c.a)*.35),c.base);let on=0,i=0;while(g.me.p<c.b+15&&i++<900){step(1/60);if(g.me.d>500)on++}o.cut=[on,i,g.me.d,g.me.p>=c.b+15];
  // 점프대: 떠오르고, 다시 길 위로 내려온다. 떠 있는 동안 아래의 기름에 맞지 않는다
  const j=t.JUMPS[0];go();g.at(g.me,j.i-25,0);let top=0;for(let i=0;i<260;i++){step(1/60);top=Math.max(top,g.me.air)}o.jump=[top,g.me.air,g.me.p>j.i+j.len];
  // 굴: 빨라지고 하늘이 바뀐다
  if(t.WARPS.length){go();const[a,b]=t.WARPS[0],sky=()=>G.S.fog.color.getHexString(),s0=sky();g.at(g.me,a-10,0);let fast=0;for(let i=0;i<60;i++){step(1/60);fast=Math.max(fast,g.me.v)}o.fast=fast;g.at(g.me,b+30,0);step(1/60);const s1=sky();g.at(g.me,t.WARPS[1][1]+30,0);step(1/60);o.sky=[s0,s1,sky()]}
  for(const k of['easy','hard']){pick(k);play();let i=0;while(G.mode=='play'&&i++<60*260){g.bot();step(1/60)}o[k]=[G.mode,g.rank.indexOf(g.me)+1,+g.me.end.toFixed(1),Math.floor(G.score)];for(let i=0;i<400;i++)step(1/60)}
  return o});
 o(N+'지름길을 끝까지 달려 큰길로 나옴',r.cut[0]>30&&r.cut[3]&&r.cut[2]<500,r.cut);o(N+'점프대에서 날아올랐다가 내려옴',r.jump[0]>4&&r.jump[1]==0&&r.jump[2],r.jump);if(r.sky)o(N+'굴에서 빨라지고 하늘이 바뀌었다가 돌아옴',r.fast>36&&r.sky[0]!=r.sky[1]&&r.sky[0]==r.sky[2],r.sky,r.fast);
 for(const k of['easy','hard'])o(N+k+' 완주',r[k][0]!='play'&&r[k][2]>60&&r[k][2]<190&&r[k][3]<20000,r[k]);console.log('    ',m,r.easy.join(),r.hard.join());o(N+'기록은 맵마다 따로',await p.evaluate(m=>+localStorage[`kart${m}-best-easy-s2`]>0,m));
 const e=p.errs.filter(x=>!/Failed to load|online rank/.test(x));o(N+'오류 없음',!e.length,e.slice(0,2));await p.context().close()}));
await b.close();srv.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.stack.slice(0,900));process.exit(1)});
