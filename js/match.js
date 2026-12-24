// 한 판의 동기화. 모든 기기가 같은 시작 시각과 같은 난수로 1/60초씩 똑같이 진행하고, 상대는 0.2초 전 위치를 이어서 그린다.
export const COLORS=['#d93a26','#1f4fd8','#2f9e4f','#8a3fd1'];
const STEP=1/60,LAG=.2,GONE=6;
export function createMatch(room,limit,byTime){
  const{round,seed,startAt,mode,roster:ros}=room.meta,roster=Object.entries(ros).filter(x=>x[1]).map(([s,nick])=>({slot:+s,nick,color:COLORS[s]}));
  let a=seed>>>0,ran=0,sent=0,mineDone=null,overAt=0,timed=false;const locks={},st={};
  for(const p of roster)st[p.slot]={buf:[],gone:0,score:0,lives:null,res:null};
  const time=()=>(room.now()-startAt)/1000;
  const res=()=>{for(const p of roster){const r=room.players[p.slot]?.res?.split(',').map(Number);if(r&&r[0]==round&&!st[p.slot].res)st[p.slot].res={score:r[1],t:r[2]}}};
  const presence=()=>{for(const p of roster){const s=st[p.slot];if(p.slot==room.slot)continue;const here=!!room.players[p.slot]&&(time()<GONE+4||time()-(s.seen||0)<GONE);s.gone=here?0:s.gone||time()}};
  room.onLive=(slot,v)=>{const s=st[slot],n=v.split(',').map(Number);if(!s||n[0]!=round||n.some(x=>!Number.isFinite(x)))return;const T=n[1];if(s.buf.length&&T<=s.buf.at(-1).T)return;s.seen=time();s.score=n[2];s.lives=n[3];s.buf.push({T,v:n.slice(4)});if(s.buf.length>14)s.buf.shift()};
  room.onLock=(slot,v)=>{const n=v.split(',').map(Number);if(n[0]==round&&!n.some(x=>!Number.isFinite(x)))locks[n[1]]=[n[2],n[3]]};
  const m={slot:room.slot,mode,limit,roster,others:roster.filter(p=>p.slot!=room.slot),time,away:false,
    rand(){a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},
    // 이번 화면에서 진행할 1/60초의 수
    steps(){const T=Math.min(time(),limit);if(T<0)return 0;const n=Math.floor(T/STEP)-ran;if(ran&&n>GONE*60)m.away=true;if(n>0)ran+=n;return Math.max(0,n)},
    timeUp:()=>time()>=limit,
    send(score,lives,v){const n=performance.now();if(mineDone||time()<0||n-sent<98)return;sent=n;room.send([round,(ran*STEP).toFixed(2),Math.floor(score),lives,...v.map(x=>+(+x).toFixed(2))].join(','))},
    sample(slot,lag=LAG){const s=st[slot],b=s?.buf;if(!b?.length)return null;const T=ran*STEP-lag;let i=b.length-1;while(i>0&&b[i-1].T>=T)i--;const q=b[i],p=b[i-1];
      if(!p)return q.v;const k=Math.max(0,Math.min(1+.12/(q.T-p.T),(T-p.T)/(q.T-p.T)));return q.v.map((x,j)=>p.v[j]+(x-p.v[j])*k)},
    isOut:slot=>slot==room.slot?!!mineDone:!!(st[slot].res||st[slot].gone&&time()-st[slot].gone>GONE/3||st[slot].lives===0),
    alive:()=>roster.filter(p=>!m.isOut(p.slot)).map(p=>p.slot),
    // 버티기 게임에서 나만 남았는지
    won:()=>!!byTime&&m.others.length>0&&m.others.every(p=>m.isOut(p.slot)),left:()=>Math.max(0,limit-Math.max(0,time())),
    leader(){return m.others.filter(p=>!m.isOut(p.slot)&&st[p.slot].buf.length).sort((x,y)=>st[y.slot].score-st[x.slot].score)[0]?.slot},
    lock(n,c,o){locks[n]=[c,o];room.lock([round,n,c.toFixed(3),o.toFixed(3)].join(','))},locked:n=>locks[n],
    finish(score,t){if(mineDone)return;t=+t.toFixed(2);mineDone={score:Math.floor(score),t};st[room.slot].res=mineDone;st[room.slot].score=mineDone.score;room.result(mineDone.score,t)},
    // 모두 끝났는지. 나간 사람은 기다리지 않는다
    over(){if(!mineDone)return false;res();presence();const ok=roster.every(p=>st[p.slot].res||st[p.slot].gone)||time()>limit+8;if(!ok)overAt=0;else overAt||=performance.now();return ok&&performance.now()-overAt>900},
    table(){return roster.map(p=>({...p,me:p.slot==room.slot,score:st[p.slot].res?.score??st[p.slot].score,t:st[p.slot].res?.t??st[p.slot].buf.at(-1)?.T??0,left:!st[p.slot].res})).sort((x,y)=>x.left-y.left||(byTime?Math.round((y.t-x.t)*4):0)||y.score-x.score)},
    close(){if(room.host&&!room.closed&&room.meta.round==round&&room.meta.state=='play')room.setup({state:'lobby'}).catch(()=>{})},
    // 화면: 카운트다운과 상대 현황
    hud(root,how){let el=root.querySelector('#riv'),c=root.querySelector('#count');
      if(!el){el=document.createElement('div');el.id='riv';for(const p of m.others){const r=document.createElement('div'),i=document.createElement('i'),n=document.createElement('span'),b=document.createElement('b');i.style.background=p.color;n.textContent=p.nick;r.append(i,n,b);el.append(r)}root.querySelector('#top').firstElementChild.append(el);
        c=document.createElement('div');c.id='count';c.innerHTML='<b></b><div></div>';for(const h of how){const p=document.createElement('p');p.textContent=h;c.lastChild.append(p)}root.append(c)}
      const T=time();c.hidden=T>=0;if(T<0){const s=Math.ceil(-T),x=s>3?'준비':String(s);if(c.firstChild.textContent!=x)c.firstChild.textContent=x}
      if(performance.now()-(m.h||0)<200)return;m.h=performance.now();res();presence();
      m.others.forEach((p,i)=>{const r=el.children[i],s=st[p.slot],out=m.isOut(p.slot);r.className=out?'out':'';const x=(s.res?.score??s.score).toLocaleString()+(s.gone?' 나감':out?' 탈락':s.lives>0?' ♥'+s.lives:'');if(r.lastChild.textContent!=x)r.lastChild.textContent=x})},
    // 결과 카드 채우기
    results(root){m.close();const q=s=>root.querySelector(s),r=m.table(),me=r.findIndex(x=>x.me);q('#dish').textContent=me==0?'내가 1등!':r[0].nick+' 님이 1등!';q('#final').textContent=r[me].score.toLocaleString();q('#stats').textContent=`${r.length}명 중 ${me+1}등`;
      const ol=document.createElement('ol');r.forEach((x,i)=>{const li=document.createElement('li');if(x.me)li.className='me';const b=document.createElement('b'),n=document.createElement('span'),s=document.createElement('i');b.className='p'+(i+1);b.textContent=i+1;n.textContent=x.nick;s.textContent=x.left?'나감':(byTime?Math.floor(x.t)+'초, ':'')+x.score.toLocaleString();li.append(b,n,s);ol.append(li)});q('#rank').replaceChildren(ol);return{first:me==0,party:me==0,last:me>0&&me==r.length-1}}};
  return m;
}
