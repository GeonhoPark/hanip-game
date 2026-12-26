// 같은 방에서 한 명은 가만히, 한 명은 자동 조종. 공격과 지형이 같은지 비교 (가짜 시계로 빨리 돌린다)
const T=require('./helper.js'),{launch}=T;
(async()=>{const b=await launch();
 const run=async(game,mode,bot)=>{const p=await T.open(b,'t','',{viewport:{width:120,height:120}});const r=await p.evaluate(async([game,mode,bot])=>{
  const{createMatch}=await import('/js/match.js'),m=await import(`/games/${game}/game.js`);let now=-100;const L=[];
  const st=document.getElementById('stage');document.getElementById('hub').hidden=true;st.hidden=false;
  const room={now:()=>now,meta:{round:1,seed:12345,startAt:0,mode,state:'play',roster:{0:'a',1:'b'}},slot:bot?1:0,players:{0:{},1:{}},send(){},lock(){},result(){},setup:async()=>{}};
  const inst=m.mount(st,{home(){},store:{get:()=>null,set(){}},rank:{},back(){},leave(){},match:(lim,by)=>{if(lim&&typeof lim=='object'){by=lim.byTime;lim=lim.limit}return createMatch(room,180,by)}});
  const h=window.mini,t=window.tofuGame;let X=0;
  if(h){const G=h.G,a=G.rnd,c=G.rand;const w=v=>{L.push((['egg','shrimp'].includes(game)?'':G.t.toFixed(2)+':')+v.toFixed(6));return v};G.rand=()=>w(c());G.rnd=(x,y)=>x+G.rand()*(y-x);
   if(game=='chef'){L.push('order '+h.g.order().join());const k=G.fork;G.fork=n=>{const q=k(n);return()=>{const v=q();L.push(n+' '+v.toFixed(6));return v}}}const f=h.g.step;h.g.step=function(dt){if(bot&&!G.out){const q=h.g.bot();G.ax=q.x||0;G.az=q.z||0;if('hold'in q)G.hold=q.hold;if(q.tap)h.g.tap()}return f.call(h.g,dt)}}
  const t0=performance.now();while(now<178e3&&performance.now()-t0<50000){now+=t?100:400;if(t){t.keys.clear();if(bot)t.keys.add(['KeyA','KeyD','KeyW','KeyS'][Math.floor(now/700)%4])}
   room.onLive(bot?0:1,[1,(now/1000).toFixed(2),5,3,0,0,0,0,0,(['egg','shrimp'].includes(game)?-now/1000*4:0),1,1,1].join(','));await new Promise(requestAnimationFrame);
   if(t){const K=t.K,s=K.s;L.push([t.state.t.toFixed(2),K.ph,K.tm.toFixed(4),s?.ty,s?.ax,s?.n,s?.b?.n,s?.b?.ax,s?.track===false?s.c.toFixed(4):'',K.ph=='sweep'?K.x.toFixed(3):'',t.state.bean?t.bean.x.toFixed(4):'',t.state.level].join())}}
  return{L,now,out:h?h.G.out:t.out,score:h?h.G.score:t.state.score}},[game,mode,bot]);const e=p.errs;await p.context().close();return{...r,e}};
 for(const g of process.argv.slice(2)){const[n,mode='hard']=g.split('/');const[x,y]=await Promise.all([run(n,mode,false),run(n,mode,true)]);const N=Math.min(x.L.length,y.L.length);let i=0;while(i<N&&x.L[i]==y.L[i])i++;
  console.log(n,mode,i==N?'SAME':'DIFF at '+i+'\n '+x.L[i]+'\n '+y.L[i],'compared',N,'of',x.L.length,y.L.length,'simulated s',x.now/1e3|0,y.now/1e3|0,'out',x.out,y.out,[...x.e,...y.e].slice(0,2))}
 await b.close();T.srv.close()})();
