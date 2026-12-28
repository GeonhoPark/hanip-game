// 대기실 놀이터. 바닥을 누르면 내 캐릭터가 걸어가고, 나를 누르면 점프, 친구를 누르면 콕 찌른다. 채팅은 말풍선으로 뜬다.
// 풍경과 캐릭터는 square.js가 3D로 그리고, 여기 있는 칸(li)은 그 위의 이름표와 말풍선, 누르는 자리다. 3D를 못 쓰면 얼굴 그림이 대신 나온다.
// 경기 때 위치를 보내는 live/<자리> 칸을 같이 쓴다. 움직이는 내내 보내지 않고 갈 곳만 보내서 데이터를 거의 쓰지 않는다.
//   L,x,y,점프 시각,찌른 시각,찌른 자리,말한 시각,말   (x,y는 0~1. 'L'로 시작해서 match.js는 이 글을 무시한다)
import {tr,later} from './lang.js';
import {COLORS} from './match.js';
import {tidy} from './words.js';
import {known,artOf} from './skins.js';
// 대표 캐릭터를 정하지 않은 사람은 자리마다 정해진 캐릭터로 나온다
const SEAT=['tofu','egg','kimbap','tteok','pancake','shrimp','mandu','tok'];
const SPEED=190,SAY=5000,MAX=30,GAP=140,R=50,LOW=44,HELLO=tr('바닥을 누르면 걷고, 나를 누르면 점프!');
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),home=s=>[s%4/3,s<4?.85:.08];
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
export const cleanSay=s=>tidy([...String(s??'').normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu,' ').replace(/\s+/g,' ').trim()].slice(0,MAX).join('').trim());
// 모르는 사람과 만나는 빠른 시작 방에서는 정해진 말만 주고받는다. 다른 말은 받아도 보여주지 않는다
export const CALLS=[later('안녕하세요!'),later('반가워요!'),later('잘 부탁해요!'),later('잘했어요!'),later('아깝다!'),later('한 판 더 해요!')];
export function createYard(room){const calm=!!room.meta?.quick;
  const el=h('div','yardbox'),ul=h('ul','yard'),form=h('form','say'),input=h('input'),ok=h('button','',tr('보내기')),hint=h('p','yhint'),field=h('div','yfield'),log=h('div','sr'),bg=h('div','ybg');
  // hushed: 내가 가린 사람. said: 신고할 때 함께 보낼 마지막 말
  const hushed=new Set(),said={},nameOf=p=>hushed.has(p.uid)?tr('가린 사람'):p.nick;
  const who={};let active=false,raf=0,last=0,sent=0,timer=0,talked=0,nth=0,me={hop:0,poke:0,to:0,say:0,text:''};
  ul.tabIndex=0;ul.setAttribute('aria-label',tr('놀이터. 화살표 키로 움직이고 스페이스로 점프해요'));input.id='rsay';input.maxLength=60;input.autocomplete='off';input.enterKeyHint='send';input.placeholder=tr('친구에게 한마디');input.setAttribute('aria-label',tr('채팅'));log.setAttribute('role','log');log.setAttribute('aria-label',tr('채팅 기록'));
  if(calm){form.classList.add('calls');for(const t of CALLS){const b=h('button','',tr(t));b.type='button';b.onclick=()=>talk(t);form.append(b)}}else form.append(input,ok);hint.setAttribute('role','status');field.append(ul,hint);el.append(field,form,log);
  // 놀이터 위쪽 한 줄 안내. 처음 움직이면 사라진다
  let hid=0;const note=(t,ms=4000)=>{clearTimeout(hid);hint.textContent=t;hint.hidden=false;hid=setTimeout(()=>hint.hidden=true,ms)};note(HELLO,8000);
  // 여럿이 좁은 놀이터에 모이면 캐릭터가 작아지고 위쪽까지 쓴다
  let TOP=88,BIG=78;const fit=()=>{const m=ul.classList.contains('many'),H=ul.clientHeight,W=ul.clientWidth,low=m&&H<240;ul.classList.toggle('low',low);TOP=low?58:Math.max(88,H*.42);BIG=low?50:m?cl(Math.min(W*.18,H*.21),50,92):cl(Math.min(W*.25,H*.28),62,116)};
  // 3D 광장. 늦게 열려도 그때 캐릭터를 세운다
  let sq=null;const where=()=>{const a=ul.getBoundingClientRect(),b=bg.getBoundingClientRect();return a.width?{x:a.left-b.left+a.width/2,back:a.top-b.top+TOP,top:a.top-b.top+12}:null};
  const dress=p=>{if(!sq||p.act)return;p.act=sq.seat(p.s,p.face);p.act.onlift=v=>p.body.style.transform=v?`translateY(${-v}px)`:'';sq.show(p.act,true);place(p)};
  import('./square.js').then(m=>{const q=m.square();if(room.closed)return;bg.append(q.cv);fit();q.use(where);sq=q;el.classList.add('live');Object.values(who).forEach(dress)}).catch(e=>console.warn('square',e));
  const mine=()=>who[room.slot];
  // 혼자 까딱거리던 중이어도 바로 뛴다
  const leap=p=>{if(p?.act){p.act.h=-1;p.act.hop(1.1)}};
  // ---- 보내기: 너무 자주 보내지 않도록 모아서 마지막 상태를 보낸다
  function flush(){timer=0;const p=mine();if(!active||!p||room.closed||!el.isConnected)return;sent=performance.now();room.send(['L',p.tx.toFixed(3),p.ty.toFixed(3),me.hop,me.poke,me.to,me.say,me.text].join(','))}
  const push=()=>{if(!timer)timer=setTimeout(flush,Math.max(0,GAP-(performance.now()-sent)))};
  const stamp=()=>Math.round(room.now()),fresh=(t,ms)=>Math.abs(room.now()-t)<ms;
  function walk(x,y){const p=mine();if(!p)return;if(hint.textContent==HELLO)hint.hidden=true;p.tx=cl(x);p.ty=cl(y);wake();push()}
  function jump(){me.hop=stamp();leap(mine());push()}
  function poke(s){me.poke=stamp();me.to=s;who[s]?.act?.poke();push()}
  function talk(s){const t=cleanSay(s),n=performance.now();if(!t||n-talked<600)return false;talked=n;me.say=stamp();me.text=t;bubble(room.slot,t);push();return true}
  // ---- 받기
  function hear(s,v){const p=who[s];if(!p||!v.startsWith('L,'))return;const a=v.split(','),n=a.slice(1,7).map(Number);if(n.length<6||n.some(x=>!Number.isFinite(x)))return;
    p.tx=cl(n[0]);p.ty=cl(n[1]);if(!p.seen){p.seen=true;p.x=p.tx;p.y=p.ty}
    if(n[2]!=p.hop){p.hop=n[2];if(fresh(n[2],2500))leap(p)}
    if(n[3]!=p.poke){p.poke=n[3];if(fresh(n[3],2500))who[n[4]]?.act?.poke()}
    if(n[5]!=p.say){p.say=n[5];const t=cleanSay(a.slice(7).join(','));if(t&&(!calm||CALLS.includes(t))&&fresh(n[5],SAY))bubble(+s,t)}wake()}
  // 다른 사람이 쓴 글자라서 textContent로만 넣는다
  function bubble(s,t){const p=who[s];if(!p)return;if(CALLS.includes(t))t=tr(t);said[p.uid]=t;if(hushed.has(p.uid))return;clearTimeout(p.off);p.nth=++nth;p.say1.textContent=t;p.say1.hidden=false;p.say1.style.animation='none';void p.say1.offsetWidth;p.say1.style.animation='';p.act?.hop(.5);place(p);const l=h('p','',`${p.nick}: ${t}`);log.append(l);while(log.children.length>20)log.firstChild.remove();p.off=setTimeout(()=>{p.say1.hidden=true;place(p)},SAY)}
  // ---- 그리기
  function place(p){const W=ul.clientWidth,H=ul.clientHeight;if(!W)return;const x=R+p.x*(W-2*R),y=TOP+p.y*(H-TOP-LOW);p.li.style.transform=`translate(${x}px,${y}px)`;p.li.style.zIndex=p.say1.hidden?Math.round(y):1000+p.nth;
    const big=BIG*(.8+p.y*.26);p.li.style.setProperty('--b',big+'px');if(p.act){const r=ul.getBoundingClientRect(),b=bg.getBoundingClientRect();sq.put(p.act,r.left-b.left+x,r.top-b.top+y,big,p.dir)}if(!p.say1.hidden){const w=p.say1.offsetWidth/2,d=cl(x,w+4,Math.max(w+4,W-w-4))-x;p.say1.style.setProperty('--dx',d+'px')}}
  function wake(){if(!raf&&active&&el.isConnected)raf=requestAnimationFrame(tick)}
  function tick(n){raf=0;const dt=Math.min(.05,(n-last)/1000||0);last=n;let busy=false;const W=ul.clientWidth-2*R,H=ul.clientHeight-TOP-LOW;
    for(const p of Object.values(who)){const dx=(p.tx-p.x)*W,dy=(p.ty-p.y)*H,d=Math.hypot(dx,dy),k=d?Math.min(1,SPEED*dt/d):1;if(d<.5){p.x=p.tx;p.y=p.ty;p.dir=0}else{p.dir=Math.atan2(dx,Math.max(dy,0)+Math.abs(dx)*.35+20)*(dy<0?1.15:1);p.x+=(p.tx-p.x)*k;p.y+=(p.ty-p.y)*k;busy=true;p.act?.hop(.32)}place(p)}
    if(busy&&active)raf=requestAnimationFrame(tick)}
  new ResizeObserver(()=>{fit();sq?.size();if(active)Object.values(who).forEach(place)}).observe(ul);
  // ---- 손가락과 키보드
  const spot=e=>{const r=ul.getBoundingClientRect();return[(e.clientX-r.left-R)/(r.width-2*R),(e.clientY-r.top-TOP+12)/(r.height-TOP-LOW)]};let drag=null;
  ul.onpointerdown=e=>{if(e.button)return;const li=e.target.closest?.('li');if(li){const s=+li.dataset.s;s==room.slot?jump():poke(s);if(s!=room.slot)return}else walk(...spot(e));drag=[e.pointerId,e.clientX,e.clientY,!li];try{ul.setPointerCapture(e.pointerId)}catch{}};
  ul.onpointermove=e=>{if(drag?.[0]!=e.pointerId)return;if(!drag[3]&&Math.hypot(e.clientX-drag[1],e.clientY-drag[2])<14)return;drag[3]=true;walk(...spot(e))};
  ul.onpointerup=ul.onpointercancel=()=>drag=null;
  ul.onkeydown=e=>{const p=mine(),d={ArrowLeft:[-.09,0],ArrowRight:[.09,0],ArrowUp:[0,-.16],ArrowDown:[0,.16]}[e.key];if(!p)return;if(d){e.preventDefault();walk(p.tx+d[0],p.ty+d[1])}else if(e.key==' '){e.preventDefault();jump()}};
  // 보내기를 눌러도 휴대폰 자판이 닫히지 않게 한다
  ok.onpointerdown=e=>e.preventDefault();form.onsubmit=e=>{e.preventDefault();if(talk(input.value))input.value=''};
  function join(s,p){const li=h('li'),body=h('div','ybody'),tag=h('div','ytag'),say1=h('p','bubble'),[x,y]=home(s),o={s,uid:p.uid,dir:0,nick:p.nick,face:known(p.face)||SEAT[s],li,body,say1,x,y,tx:x,ty:y,seen:s==room.slot,act:null,was:''};
    li.dataset.s=s;li.style.setProperty('--c',COLORS[s]);if(s==room.slot)li.className='me';body.style.backgroundImage=`url(${artOf(o.face)})`;say1.hidden=true;tag.append(h('b'),h('small'));li.append(say1,body,tag);ul.append(li);who[s]=o;dress(o);if(room.last[s])hear(s,room.last[s]);return o}
  function part(s){clearTimeout(who[s].off);if(who[s].act)sq.show(who[s].act,false);who[s].li.remove();delete who[s]}
  return{el,bg,note,said,hushed:u=>hushed.has(u),
    hush(u,on){on?hushed.add(u):hushed.delete(u);for(const p of Object.values(who))if(p.uid==u){p.say1.hidden=true;p.li.querySelector('b').textContent=nameOf(p)}},
    update(){const ps=room.players;const many=Object.keys(ps).length>4;ul.classList.toggle('many',many);fit();for(const s in who)if(ps[s]?.uid!=who[s].uid)part(s);
      for(const s in ps){const p=ps[s],o=who[s]||join(+s,p),host=p.uid==room.meta.host,k=host||p.ready;o.nick=p.nick;o.li.querySelector('b').textContent=nameOf(p);const t=o.li.querySelector('small');t.textContent=(+s==room.slot?tr('나, '):'')+(host?tr('방장'):p.ready?(many?tr('준비!'):tr('준비 완료!')):many?tr('대기 중'):tr('기다리는 중'));t.className=k?'ok':'';if(k&&o.was===false)o.act?.hop();o.was=!!k;place(o)}
      if(!active){active=true;room.onLive=hear;for(const s in room.last)if(s!=room.slot)hear(s,room.last[s]);push();wake()}},
    // 경기가 시작되면 live 칸을 경기에 넘긴다
    stop(){active=false;drag=null;clearTimeout(timer);timer=0;cancelAnimationFrame(raf);raf=0;input.blur()},
    who}}
