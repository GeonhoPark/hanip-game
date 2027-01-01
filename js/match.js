// 한 판의 동기화. 모든 기기가 같은 시작 시각과 같은 난수로 1/60초씩 똑같이 진행하고, 상대는 0.2초 전 위치를 이어서 그린다.
import {tr} from './lang.js';
import {wornBy} from './skins.js';
import {courseOf,readKart} from '../games/kart/garage.js';
export const COLORS=['#d93a26','#1f4fd8','#2f9e4f','#8a3fd1','#c96a00','#0b8585','#c2318a','#5f4a3a'];
const STEP=1/60,GONE=6;
const stream=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// race: 경주. 끝까지 간 사람(점수가 같음)은 먼저 들어온 차례, 나머지는 많이 간 차례로 세운다
export function createMatch(room,limit,byTime,race){
  const{round,seed,startAt,mode,roster:ros}=room.meta,roster=Object.entries(ros).filter(x=>x[1]).map(([s,nick])=>({slot:+s,nick,color:COLORS[s],suit:c=>wornBy(room.players[s],c),kart:readKart(room.players[s]?.kart)}));
  // 다섯 명부터는 위치를 조금 덜 자주 보내서 데이터 사용량을 줄인다
  const crowd=roster.length>4,EVERY=crowd?150:98,LAG=crowd?.3:.2;
  let pr=[0,0,0],ran=0,sent=0,mineDone=null,overAt=0,timed=false;let soft=0;const locks={},st={};
  for(const p of roster)st[p.slot]={buf:[],pn:0,gone:0,score:0,lives:null,res:null};
  // 사람 수에 따라 길이가 다른 게임은 limit을 함수로 준다
  if(typeof limit=='function')limit=limit(roster.length);
  const time=()=>(room.now()-startAt)/1000;
  const res=()=>{for(const p of roster){const r=room.players[p.slot]?.res?.split(',').map(Number);if(r&&r[0]==round&&!st[p.slot].res)st[p.slot].res={score:r[1],t:r[2]}}};
  const presence=()=>{for(const p of roster){const s=st[p.slot];if(p.slot==room.slot)continue;const here=!!room.players[p.slot]&&(time()<GONE+4||time()-(s.seen||0)<GONE);s.gone=here?0:s.gone||time()}};
  room.onLive=(slot,v)=>{const s=st[slot],n=v.split(',').map(Number);if(!s||n[0]!=round||n.some(x=>!Number.isFinite(x)))return;const T=n[1];if(s.buf.length&&T<=s.buf.at(-1).T)return;s.seen=time();s.score=n[2];s.lives=n[3];if(n[4]>s.pn){s.pn=n[4];m.onPrank?.(slot,n[5],n[6])}const w=n.slice(7);s.buf.push({T,v:w});m.onMove?.(slot,w);if(s.buf.length>14)s.buf.shift()};
  room.onLock=(slot,v)=>{const n=v.split(',').map(Number);if(n[0]==round&&!n.some(x=>!Number.isFinite(x)))locks[n[1]]=[n[2],n[3]]};
  const ahead=(x,y)=>st[y].score-st[x].score||(st[x].res?.t??1e9)-(st[y].res?.t??1e9)||x-y;
  const m={slot:room.slot,mode,limit,roster,course:courseOf(room.meta)?.[0],way:room.meta.way=='speed'?'speed':'item',lag:LAG,res:slot=>st[slot]?.res,gone:slot=>!!st[slot]?.gone,
    // 경주 결과를 글로 바꾸는 함수(게임이 정한다)
    label:null,
    // 경주에서 끝까지 못 간 점수인지. 게임이 정한다
    retired:()=>false,
    // 게임이 화면에서 보는 등수 차례(자리 번호). 없으면 받은 점수로 정한다
    rank:null,others:roster.filter(p=>p.slot!=room.slot),time,away:false,
    // rand: 공격과 지형. fork: 순서가 서로 섞이면 안 되는 곳(아이템)에 쓰는 별도의 난수
    rand:stream(seed>>>0),fork:k=>stream((seed^Math.imul(k,0x9E3779B1))>>>0),
    // 점수로 본 순서와, 내가 뒤쪽 절반인지
    order:()=>m.rank?.()||roster.map(p=>p.slot).sort(race?ahead:(x,y)=>m.isOut(x)-m.isOut(y)||st[y].score-st[x].score),
    behind:()=>roster.length>1&&m.order().indexOf(room.slot)>=roster.length/2,
    // 방해: 살아 있는 친구 중 1등에게 보낸다. 위치와 함께 계속 실어 보내서 놓치지 않고, 모두 같은 시각(at)에 적용한다
    onPrank:null,prank(){const to=m.order().find(s=>s!=room.slot&&!m.isOut(s));if(to==null)return;pr=[pr[0]+1,to,+(time()+1).toFixed(2)];sent=0;m.onPrank?.(room.slot,to,pr[2])},
    // 이번 화면에서 진행할 1/60초의 수
    steps(){const T=Math.min(time(),limit);if(T<0)return 0;const n=Math.floor(T/STEP)-ran;if(ran&&n>GONE*60)m.away=true;if(n>0)ran+=n;return Math.max(0,n)},
    // 마지막 1/60초에서 다음 1/60초까지 얼마나 왔는지(0~1). 화면을 그 사이로 그리면 덜컹거리지 않는다. 시계가 조금씩 흔들리는 것은 눌러 준다
    part(dt){const T=Math.min(time(),limit);soft+=dt;soft=Math.abs(T-soft)>.08?T:soft+(T-soft)*.1;return Math.max(0,Math.min(1,soft/STEP-ran))},
    // 한 번에 이보다 크게 바뀐 값은 사이를 이어 그리지 않는다(레이스의 지름길처럼 자리 번호가 바뀌는 것)
    leap:1e9,
    timeUp:()=>time()>=limit,
    // 부딪침처럼 급한 소식. push는 다음 장면에 바로 보내고, onMove(자리,값)는 받은 값을 섞지 않고 그대로 알려준다
    onMove:null,push(){sent=0},raw:slot=>st[slot]?.buf.at(-1)?.v,
    send(score,lives,v){st[room.slot].score=score;const n=performance.now();if(mineDone||time()<0||n-sent<EVERY)return;sent=n;room.send([round,(ran*STEP).toFixed(2),Math.floor(score),lives,...pr,...v.map(x=>+(+x).toFixed(2))].join(','))},
    sample(slot,lag=LAG){const s=st[slot],b=s?.buf;if(!b?.length)return null;const T=ran*STEP-lag;let i=b.length-1;while(i>0&&b[i-1].T>=T)i--;const q=b[i],p=b[i-1];
      if(!p)return q.v;const k=Math.max(0,Math.min(1+.12/(q.T-p.T),(T-p.T)/(q.T-p.T)));return q.v.map((x,j)=>Math.abs(x-p.v[j])>m.leap?(k<.5?p.v[j]:x):p.v[j]+(x-p.v[j])*k)},
    isOut:slot=>slot==room.slot?!!mineDone:!!(st[slot].res||st[slot].gone&&time()-st[slot].gone>GONE/3||st[slot].lives===0),
    alive:()=>roster.filter(p=>!m.isOut(p.slot)).map(p=>p.slot),
    // 버티기 게임에서 나만 남았는지
    won:()=>!!byTime&&m.others.length>0&&m.others.every(p=>m.isOut(p.slot)),left:()=>Math.max(0,limit-Math.max(0,time())),
    leader(){return m.others.filter(p=>!m.isOut(p.slot)&&st[p.slot].buf.length).sort((x,y)=>st[y.slot].score-st[x.slot].score)[0]?.slot},
    lock(n,c,o){locks[n]=[c,o];room.lock([round,n,c.toFixed(3),o.toFixed(3)].join(','))},locked:n=>locks[n],
    finish(score,t){if(mineDone)return;t=+t.toFixed(2);mineDone={score:Math.floor(score),t};st[room.slot].res=mineDone;st[room.slot].score=mineDone.score;room.result(mineDone.score,t)},
    // 모두 끝났는지. 나간 사람은 기다리지 않는다
    over(){if(!mineDone)return false;res();presence();const ok=roster.every(p=>st[p.slot].res||st[p.slot].gone)||time()>limit+8;if(!ok)overAt=0;else overAt||=performance.now();return ok&&performance.now()-overAt>900},
    table(){return roster.map(p=>({...p,me:p.slot==room.slot,score:st[p.slot].res?.score??st[p.slot].score,t:st[p.slot].res?.t??st[p.slot].buf.at(-1)?.T??0,left:!st[p.slot].res})).sort((x,y)=>x.left-y.left||(byTime?Math.round((y.t-x.t)*4):0)||y.score-x.score||(race?x.t-y.t||x.slot-y.slot:0))},
    close(){if(room.host&&!room.closed&&room.meta.round==round&&room.meta.state=='play')room.setup({state:'lobby'}).catch(()=>{})},
    // 화면: 카운트다운과 상대 현황
    hud(root,how){let el=root.querySelector('#riv'),c=root.querySelector('#count');
      if(!el){el=document.createElement('div');el.id='riv';for(const p of m.others){const r=document.createElement('div'),i=document.createElement('i'),n=document.createElement('span'),b=document.createElement('b');i.style.background=p.color;n.textContent=p.nick;r.append(i,n,b);el.append(r)}root.querySelector('#top').firstElementChild.append(el);
        c=document.createElement('div');c.id='count';c.innerHTML='<b></b><div></div>';for(const h of how){const p=document.createElement('p');p.textContent=h;c.lastChild.append(p)}root.append(c)}
      const T=time();c.hidden=T>=0;if(T<0){/* 게임이 count를 정하면 그 수부터 센다 */const s=Math.ceil(-T),far=s>(m.count||3),x=far?tr('준비'):String(s);c.classList.toggle('far',far);if(c.firstChild.textContent!=x)c.firstChild.textContent=x}
      if(performance.now()-(m.h||0)<200)return;m.h=performance.now();res();presence();
      // 친구가 많으면 앞선 세 명과 내 순위만 보여준다
      const many=m.others.length>3,top=many?m.order().filter(s=>s!=room.slot).slice(0,3):null;
      m.others.forEach((p,i)=>{const r=el.children[i],s=st[p.slot],out=m.isOut(p.slot);r.className=out?'out':'';r.hidden=many&&!top.includes(p.slot);if(many)r.style.order=top.indexOf(p.slot);const x=(race?s.res?m.label(s.res.score,s.res.t):tr`${m.order().indexOf(p.slot)+1}등`:(s.res?.score??s.score).toLocaleString())+(s.gone?tr(' 나감'):out?race?'':tr(' 탈락'):s.lives>0?' ♥'+s.lives:'');if(r.lastChild.textContent!=x)r.lastChild.textContent=x});
      if(many){let e=el.querySelector('.sum');if(!e){e=document.createElement('p');e.className='sum';el.append(e)}const x=tr`나 ${m.order().indexOf(room.slot)+1}등, ${m.alive().length}명 ${race?tr('달리는 중'):tr('남음')}`;if(e.textContent!=x)e.textContent=x}},
    // 결과 카드 채우기
    results(root){m.close();const q=s=>root.querySelector(s),r=m.table(),me=r.findIndex(x=>x.me),out=x=>race&&m.retired(x.score);q('#dish').textContent=out(r[0])?tr('아무도 완주하지 못했어요'):me==0?tr('내가 1등!'):tr`${r[0].nick} 님이 1등!`;q('#final').textContent=race?m.label(r[me].score,r[me].t):r[me].score.toLocaleString();q('#stats').textContent=out(r[me])?tr('다음에는 꼭 결승선까지!'):tr`${r.length}명 중 ${me+1}등`;
      const ol=document.createElement('ol');r.forEach((x,i)=>{const li=document.createElement('li');if(x.me)li.className='me';const b=document.createElement('b'),n=document.createElement('span'),s=document.createElement('i');b.className='p'+(out(x)?9:i+1);b.textContent=out(x)?'-':i+1;n.textContent=x.nick;s.textContent=x.left?tr('나감'):race?m.label(x.score,x.t):(byTime?tr`${Math.floor(x.t)}초, `:'')+x.score.toLocaleString();li.append(b,n,s);ol.append(li)});q('#rank').replaceChildren(ol);const win=me==0&&!out(r[0]);return{first:win,party:win,last:me>0&&me==r.length-1}}};
  return m;
}
