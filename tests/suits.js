// 함께 하는 게임에서 내 스킨과 친구의 스킨이 보이는지. node suits.js 게임들. SHOT=1이면 사진도 남긴다
const{party,launch,ready,srv,OUT,open}=require('./helper.js');const PAIR={tofu:['tofu_king','tofu_bee'],mandu:['mandu_kim',''],chef:['tofu_straw','tofu_sleep'],kimbap:['','kimbap_cap'],pancake:['pancake_day',''],shrimp:['shrimp_sun','']};
(async()=>{const b=await launch();let bad=0;const o=(n,ok,...a)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,...a)};
 for(const game of process.argv.slice(2))try{const want=PAIR[game];let i=0;
  // party가 여는 창마다 다른 스킨을 입힌다
  const dress=async c=>{const id=want[i++%2],ctx=await old.call(b,c);await ctx.addInitScript(id=>{localStorage.skins=JSON.stringify({own:id?{[id]:20000}:{},wear:id?{[id.split('_')[0]]:id}:{}})},id);return ctx},old=b.newContext;b.newContext=dress;const{ps}=await party(b,2,game);b.newContext=old;
  await ps[0].click('#rstart');await Promise.all(ps.map(ready));await ps[0].waitForTimeout(4200);
  for(const[k,p]of ps.entries()){const got=await p.evaluate(()=>{const S=(window.mini?.G||window.tofuGame).S,l=[];S.traverse(o=>o.name.startsWith('suit-')&&l.push(o.name.slice(5)));return[...new Set(l)].sort().join()});o(`${game} ${k+1}번 화면에 두 사람 스킨`,got==(game=='pancake'&&k?'':want.filter(Boolean).sort().join())/* 친구의 팬케이크는 색만 바뀌고 초는 없다 */,got);if(process.env.SHOT)await p.screenshot({path:OUT+`suit_${game}_${k}.png`});o(`${game} ${k+1}번 오류 없음`,!p.errs.filter(e=>!/Failed to load/.test(e)).length,p.errs)}
  for(const p of ps)await p.context().close()}catch(e){o(game,false,e.message.slice(0,300),...(b.contexts().flatMap(c=>c.pages().map(p=>p.errs))))}
 // 서버 규칙이 옷을 받아 주지 않아도 방에는 들어간다
 const p=await open(b,'두부'),r=await p.evaluate(async()=>{const{openRoom}=await import('/js/net.js'),go=async wear=>{const r=await openRoom({nick:'두부',wear,onChange(){}});for(let i=0;i<40&&!r.players[r.slot];i++)await new Promise(f=>setTimeout(f,50));const v=[r.slot,r.players[r.slot]?.wear||''];await r.leave?.();return v};return[await go('나쁜 글'),await go('tofu_king,mandu')]});o('옷이 거절되어도 들어감',r[0].join()=='0,'&&r[1].join()=='0,tofu_king,mandu',JSON.stringify(r));
 await b.close();srv.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
